import { reactive } from "vue";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { removeShowLocally } from "./localShows";
import { revokeSharesOfShow } from "./sharing";
import { db } from "../db/showbeatDb";
import { uploadAudioToR2, deleteAudioFromR2 } from "./r2Storage";
import { getSafeAuth, getSafeFirestore } from "./firebaseApp";

const MAX_RETRIES = 5;
let listenersInitialized = false;

export const syncState = reactive({
  isSyncing: false,
  totalTasks: 0,
  completedTasks: 0,
  currentFraction: 0, // avance (0 a 1) del audio que se está transfiriendo
  failedTasks: 0,
  currentLabel: "",
  lastError: "",
  lastCompletedAt: null,
  status: "idle"
});

// Subidas y descargas comparten el mismo contador de progreso: se ejecutan una
// después de otra para que no se pisen.
let syncChain = Promise.resolve();
export function runExclusive(job) {
  const run = syncChain.then(job, job);
  syncChain = run.catch(() => {});
  return run;
}

export function setFileProgress(fraction) {
  syncState.currentFraction = Math.min(1, Math.max(0, fraction || 0));
}

export async function refreshPendingCount() {
  const pending = await db.syncQueue
    .where("status")
    .anyOf(["pending", "error"])
    .and(item => (item.retries || 0) < MAX_RETRIES)
    .count();

  if (!syncState.isSyncing) {
    syncState.totalTasks = pending;
    syncState.completedTasks = 0;
  }
  return pending;
}

export async function syncShowMetaToFirestore(showId) {
  const auth = getSafeAuth();
  const firestore = getSafeFirestore();
  const user = auth?.currentUser;
  if (!user || !firestore) throw new Error("Usuario no autenticado.");

  const show = await db.shows.get(showId);
  if (!show) return;

  const showRef = doc(firestore, "users", user.uid, "shows", show.id);
  // Si se borró desde otro dispositivo, no se vuelve a subir: se quita aquí
  if ((await getDoc(showRef)).data()?.deleted) {
    await removeShowLocally(show.id);
    return;
  }
  await setDoc(
    showRef,
    {
      id: show.id,
      title: show.title || show.name || "Show sin título",
      artistName: user.displayName || show.artistName || "",
      tracks: Array.isArray(show.tracks) ? show.tracks : [],
      profile: show.profile || null,
      desks: show.desks || null,
      updatedAt: show.updatedAt || Date.now(),
      syncedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function deleteShowFromFirestore(showId) {
  const auth = getSafeAuth();
  const firestore = getSafeFirestore();
  const user = auth?.currentUser;
  if (!user || !firestore) throw new Error("Usuario no autenticado.");
  await revokeSharesOfShow(showId);
  // Queda una marca de "borrado" para que los demás dispositivos lo quiten
  await setDoc(doc(firestore, "users", user.uid, "shows", showId), {
    id: showId,
    deleted: true,
    deletedAt: Date.now()
  });
}

// Varias llamadas seguidas comparten una sola pasada pendiente
let pendingUpload = null;
export function processSyncQueue() {
  if (!pendingUpload) {
    pendingUpload = runExclusive(() => {
      pendingUpload = null;
      return runSyncQueue();
    });
  }
  return pendingUpload;
}

async function runSyncQueue() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  const auth = getSafeAuth();
  if (!auth?.currentUser) return;

  try {
    await db.syncQueue.where("status").equals("done").delete();
    const queueItems = await db.syncQueue
      .where("status")
      .anyOf(["pending", "error"])
      .and(item => (item.retries || 0) < MAX_RETRIES)
      .sortBy("createdAt");

    // sin nada pendiente no se toca el aviso de la última sincronización
    if (queueItems.length === 0) return;

    syncState.isSyncing = true;
    syncState.status = "syncing";
    syncState.lastError = "";
    syncState.currentLabel = "Sincronizando...";
    syncState.totalTasks = queueItems.length;
    syncState.completedTasks = 0;
    syncState.currentFraction = 0;
    syncState.failedTasks = 0;

    const totalAudios = queueItems.filter(
      i => i.type === "upload_audio"
    ).length;
    let audioNumber = 0;
    let firstError = "";
    const touchedShowIds = new Set();
    for (const item of queueItems) {
      try {
        if (item.type === "upload_audio") {
          audioNumber += 1;
          syncState.currentLabel = `Subiendo audio ${audioNumber} de ${totalAudios}`;
          await uploadAudioToR2(item.hash, setFileProgress);
          if (item.targetId) touchedShowIds.add(item.targetId);
        } else if (item.type === "save_show_meta") {
          syncState.currentLabel = "Guardando show en la nube...";
          await syncShowMetaToFirestore(item.targetId);
          if (item.targetId) touchedShowIds.add(item.targetId);
        } else if (item.type === "delete_show") {
          syncState.currentLabel = "Borrando show de la nube...";
          await deleteShowFromFirestore(item.targetId);
          for (const hash of item.hashes || []) {
            try {
              await deleteAudioFromR2(hash);
            } catch (e) {
              console.warn("[ShowBeat] No se pudo borrar audio de R2:", e);
            }
          }
        }
        await db.syncQueue.delete(item.id);
      } catch (err) {
        firstError ||= err?.message || String(err);
        const nextRetries = (item.retries || 0) + 1;
        syncState.failedTasks += 1;
        await db.syncQueue.update(item.id, {
          status: nextRetries >= MAX_RETRIES ? "failed_permanent" : "error",
          retries: nextRetries,
          lastError: err?.message || String(err),
          lastAttemptAt: Date.now()
        });
      }
      // un elemento fallido también cuenta: la barra siempre llega al final
      syncState.currentFraction = 0;
      syncState.completedTasks += 1;
    }

    for (const showId of touchedShowIds) {
      const remaining = await db.syncQueue
        .where("targetId")
        .equals(showId)
        .and(e => e.status === "pending" || e.status === "error")
        .count();
      if (remaining === 0) {
        await db.shows.update(showId, { syncStatus: "synced" });
      }
    }

    syncState.currentLabel = "";
    syncState.status = syncState.failedTasks > 0 ? "error" : "completed";
    if (syncState.failedTasks > 0)
      syncState.lastError = `${syncState.failedTasks} elemento(s) sin subir: ${firstError}`;
    if (syncState.status === "completed")
      syncState.lastCompletedAt = Date.now();
  } finally {
    syncState.isSyncing = false;
  }
}

export function initAutoSyncListeners() {
  if (typeof window === "undefined" || listenersInitialized) return;
  listenersInitialized = true;
  window.addEventListener("online", () => {
    void processSyncQueue();
  });
  const auth = getSafeAuth();
  if (!auth) return;
  auth.onAuthStateChanged(user => {
    if (user && navigator.onLine) void processSyncQueue();
  });
}
