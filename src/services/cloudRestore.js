import { collection, getDocs } from "firebase/firestore";
import { db } from "../db/showbeatDb";
import { getSafeAuth, getSafeFirestore } from "./firebaseApp";
import { getAudioBlob } from "./r2Storage";
import { removeShowLocally } from "./localShows";
import { enforceSharedAccess } from "./sharing";
import { syncState, runExclusive, setFileProgress } from "./syncEngine";

const STORAGE_KEY = "showbeat_state_v1";

function extractHashesFromShow(show) {
  const hashes = new Set();
  const statics = show?.profile?.statics || [];
  const desks = show?.desks || [];
  for (const t of statics) {
    if (t?.file?.hash) hashes.add(t.file.hash);
  }
  for (const t of show?.profile?.samplers || []) {
    if (t?.file?.hash) hashes.add(t.file.hash);
  }
  for (const d of desks) {
    for (const t of d?.tapers || []) {
      if (t?.file?.hash) hashes.add(t.file.hash);
    }
  }
  return Array.from(hashes);
}

const DOWNLOAD_ATTEMPTS = 3;

// Un audio que falla no debe cancelar la descarga de todos los demás.
async function downloadAudioWithRetry(hash) {
  let lastErr;
  for (let attempt = 1; attempt <= DOWNLOAD_ATTEMPTS; attempt++) {
    try {
      return await getAudioBlob(hash, setFileProgress);
    } catch (err) {
      lastErr = err;
      if (attempt < DOWNLOAD_ATTEMPTS) {
        await new Promise(resolve => setTimeout(resolve, 1500 * attempt));
      }
    }
  }
  throw lastErr;
}

// Al abrir la app se pide desde varios sitios: todos comparten la misma descarga
let pendingPull = null;
export function pullAllUserShowsFromCloud() {
  pendingPull ||= runExclusive(pullNow).finally(() => {
    pendingPull = null;
  });
  return pendingPull;
}

async function pullNow() {
  const auth = getSafeAuth();
  const firestore = getSafeFirestore();
  const user = auth?.currentUser;
  if (!user || !firestore || !navigator.onLine)
    return { showsCount: 0, audiosDownloaded: 0 };

  try {
    await enforceSharedAccess();
    syncState.isSyncing = true;
    syncState.status = "syncing";
    syncState.lastError = "";
    syncState.currentLabel = "Buscando shows en la nube...";
    // sin total todavía: la barra se muestra sin porcentaje
    syncState.totalTasks = 0;
    syncState.completedTasks = 0;
    syncState.currentFraction = 0;

    const showsCol = collection(firestore, "users", user.uid, "shows");
    const snap = await getDocs(showsCol);
    if (snap.empty) {
      syncState.isSyncing = false;
      syncState.status = "completed";
      syncState.currentLabel = "";
      return { showsCount: 0, audiosDownloaded: 0 };
    }

    const pendingDeletes = new Set(
      (await db.syncQueue.where("type").equals("delete_show").toArray()).map(
        i => i.targetId
      )
    );

    const deletedIds = snap.docs.filter(d => d.data().deleted).map(d => d.id);
    for (const id of deletedIds) await removeShowLocally(id);

    const cloudShows = [];
    const allNeededHashes = new Set();

    snap.forEach(docSnap => {
      if (pendingDeletes.has(docSnap.id) || docSnap.data().deleted) return;
      const data = docSnap.data();
      const showObj = {
        id: docSnap.id,
        title: data.title || data.profile?.name || "Show",
        profile: data.profile || {
          id: docSnap.id,
          name: data.title || "Show",
          statics: []
        },
        desks: Array.isArray(data.desks) ? data.desks : [],
        updatedAt: data.updatedAt?.toMillis
          ? data.updatedAt.toMillis()
          : data.updatedAt || Date.now(),
        syncStatus: "synced"
      };
      cloudShows.push(showObj);
      for (const h of extractHashesFromShow(showObj)) {
        allNeededHashes.add(h);
      }
    });

    // Estado local actual (para mezclar con la nube)
    let currentState = {
      magicianName: user.displayName || "Mago",
      language: "es",
      profiles: []
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) currentState = { ...currentState, ...JSON.parse(raw) };
    } catch (err) {
      console.debug("[ShowBeat] localStorage vacío o inválido:", err);
    }

    const localMap = new Map(
      (currentState.profiles || []).map(p => [p?.profile?.id, p])
    );

    // Solo se aplica lo que es nuevo o más reciente que lo local.
    // Nunca se pisa un show con cambios pendientes de subir.
    let changed = false;
    for (const s of cloudShows) {
      const inLocalStorage = localMap.has(s.id);
      const local = await db.shows.get(s.id);

      if (inLocalStorage) {
        if (!local) continue;
        if (local.syncStatus === "pending") continue;
        if ((local.updatedAt || 0) >= s.updatedAt) continue;
      }

      await db.shows.put(s);
      localMap.set(s.id, { profile: s.profile, desks: s.desks });
      changed = true;
    }

    if (changed) {
      currentState.profiles = Array.from(localMap.values());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("showbeat:cloud-shows-updated", {
            detail: currentState
          })
        );
      }
    }

    // Descargar los audios faltantes desde R2 a IndexedDB
    const missingHashes = [];
    for (const hash of allNeededHashes) {
      const exists = await db.audios.get(hash);
      if (!exists?.blob) missingHashes.push(hash);
    }

    let downloaded = 0;
    const failed = [];
    syncState.totalTasks = missingHashes.length;
    syncState.completedTasks = 0;
    syncState.failedTasks = 0;
    for (const hash of missingHashes) {
      syncState.currentLabel = `Descargando audio ${downloaded + failed.length + 1} de ${missingHashes.length}...`;
      try {
        await downloadAudioWithRetry(hash);
        downloaded++;
        if (typeof window !== "undefined") {
          // las ondas pendientes se pueden dibujar sin esperar al último audio
          window.dispatchEvent(
            new CustomEvent("showbeat:cloud-audio-ready", { detail: { hash } })
          );
        }
      } catch (err) {
        console.warn(`[ShowBeat] No se pudo descargar el audio ${hash}:`, err);
        failed.push({ hash, message: err?.message || String(err) });
      }
      syncState.currentFraction = 0;
      syncState.completedTasks = downloaded + failed.length;
      syncState.failedTasks = failed.length;
    }

    if (typeof window !== "undefined" && downloaded > 0) {
      window.dispatchEvent(new CustomEvent("showbeat:cloud-audios-hydrated"));
    }

    syncState.currentLabel = "";
    syncState.totalTasks = 0;
    syncState.completedTasks = 0;
    if (failed.length > 0) {
      syncState.status = "error";
      syncState.lastError = `${failed.length} audio(s) sin descargar: ${failed[0].message}`;
    } else {
      syncState.status = "completed";
      syncState.lastError = "";
      syncState.lastCompletedAt = Date.now();
    }
    return {
      showsCount: cloudShows.length,
      audiosDownloaded: downloaded,
      audiosFailed: failed.length
    };
  } catch (err) {
    console.warn("[ShowBeat] Error descargando shows desde la nube:", err);
    syncState.currentLabel = "";
    syncState.status = "error";
    syncState.lastError = err?.message || String(err);
    return { showsCount: 0, audiosDownloaded: 0 };
  } finally {
    syncState.isSyncing = false;
  }
}
