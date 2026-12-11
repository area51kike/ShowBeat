import { reactive } from "vue";
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../db/showbeatDb";
import { uploadAudioToR2, deleteAudioFromR2 } from "./r2Storage";
import { getSafeAuth, getSafeFirestore } from "./firebaseApp";

const MAX_RETRIES = 5;
let listenersInitialized = false;

export const syncState = reactive({
  isSyncing: false,
  totalTasks: 0,
  completedTasks: 0,
  failedTasks: 0,
  currentLabel: "",
  lastError: "",
  lastCompletedAt: null,
  status: "idle"
});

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
  await deleteDoc(doc(firestore, "users", user.uid, "shows", showId));
}

export async function processSyncQueue() {
  if (syncState.isSyncing) return;
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  const auth = getSafeAuth();
  if (!auth?.currentUser) return;

  syncState.isSyncing = true;
  syncState.status = "syncing";
  syncState.failedTasks = 0;

  try {
    await db.syncQueue.where("status").equals("done").delete();
    const queueItems = await db.syncQueue
      .where("status")
      .anyOf(["pending", "error"])
      .and(item => (item.retries || 0) < MAX_RETRIES)
      .sortBy("createdAt");

    syncState.totalTasks = queueItems.length;
    syncState.completedTasks = 0;

    if (queueItems.length === 0) {
      syncState.status = "completed";
      syncState.lastCompletedAt = Date.now();
      return;
    }

    const touchedShowIds = new Set();
    for (const item of queueItems) {
      try {
        if (item.type === "upload_audio") {
          syncState.currentLabel = `Subiendo audio (${syncState.completedTasks + 1}/${syncState.totalTasks})...`;
          await uploadAudioToR2(item.hash);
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
        syncState.completedTasks += 1;
      } catch (err) {
        const nextRetries = (item.retries || 0) + 1;
        syncState.failedTasks += 1;
        await db.syncQueue.update(item.id, {
          status: nextRetries >= MAX_RETRIES ? "failed_permanent" : "error",
          retries: nextRetries,
          lastError: err?.message || String(err),
          lastAttemptAt: Date.now()
        });
      }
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
