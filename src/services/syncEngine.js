import { getAuth } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../db/showbeatDb";
import { uploadAudioToR2 } from "./r2Storage";

let isSyncing = false;

export async function syncShowMetaToFirestore(showId) {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error(
      "Usuario no autenticado para guardar metadatos en Firestore."
    );
  }

  const show = await db.shows.get(showId);
  if (!show) return;

  const firestore = getFirestore();
  const showRef = doc(firestore, "users", user.uid, "shows", show.id);

  const payload = {
    id: show.id,
    title: show.title || "Show sin título",
    artistName: user.displayName || show.artistName || "",
    tracks: Array.isArray(show.tracks) ? show.tracks : [],
    updatedAt: show.updatedAt || Date.now(),
    syncedAt: serverTimestamp()
  };

  await setDoc(showRef, payload, { merge: true });
}

export async function processSyncQueue() {
  if (isSyncing) return;
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  const user = getAuth().currentUser;
  if (!user) return;

  isSyncing = true;

  try {
    const pendingItems = await db.syncQueue
      .where("status")
      .equals("pending")
      .sortBy("createdAt");

    const touchedShowIds = new Set();

    for (const item of pendingItems) {
      try {
        if (item.type === "upload_audio") {
          await uploadAudioToR2(item.hash);
          if (item.targetId) touchedShowIds.add(item.targetId);
        } else if (item.type === "save_show_meta") {
          await syncShowMetaToFirestore(item.targetId);
          if (item.targetId) touchedShowIds.add(item.targetId);
        }

        await db.syncQueue.update(item.id, {
          status: "done",
          syncedAt: Date.now()
        });
      } catch (err) {
        await db.syncQueue.update(item.id, {
          status: "error",
          lastError: err?.message || String(err)
        });
      }
    }

    for (const showId of touchedShowIds) {
      const remaining = await db.syncQueue
        .where("targetId")
        .equals(showId)
        .and(entry => entry.status !== "done")
        .count();

      if (remaining === 0) {
        await db.shows.update(showId, { syncStatus: "synced" });
      }
    }
  } finally {
    isSyncing = false;
  }
}

export function initAutoSyncListeners() {
  if (typeof window === "undefined") return;

  window.addEventListener("online", () => {
    void processSyncQueue();
  });

  getAuth().onAuthStateChanged(user => {
    if (user && navigator.onLine) {
      void processSyncQueue();
    }
  });
}
