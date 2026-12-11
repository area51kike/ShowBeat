import Dexie from "dexie";

export const db = new Dexie("ShowBeatDB");

db.version(1).stores({
  shows: "id, updatedAt, syncStatus",
  audios: "hash, mimeType, size",
  syncQueue: "++id, type, targetId, hash, status, createdAt"
});

db.version(2).stores({
  shows: "id, updatedAt, syncStatus",
  audios: "hash, mimeType, size",
  syncQueue: "++id, type, targetId, hash, status, retries, createdAt, [type+hash], [type+targetId]"
});

export async function getAudioHash(blob) {
  const buffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function enqueueUniqueTask(task) {
  if (task.type === "upload_audio" && task.hash) {
    const existing = await db.syncQueue
      .where("hash")
      .equals(task.hash)
      .and(item => item.type === "upload_audio" && (item.status === "pending" || item.status === "error"))
      .first();

    if (existing) {
      if (existing.status === "error") {
        await db.syncQueue.update(existing.id, { status: "pending", retries: 0 });
      }
      return existing.id;
    }
  }

  if (task.type === "save_show_meta" && task.targetId) {
    const existingMeta = await db.syncQueue
      .where("targetId")
      .equals(task.targetId)
      .and(item => item.type === "save_show_meta" && (item.status === "pending" || item.status === "error"))
      .first();

    if (existingMeta) {
      if (existingMeta.status === "error") {
        await db.syncQueue.update(existingMeta.id, { status: "pending", retries: 0 });
      }
      return existingMeta.id;
    }
  }

  return db.syncQueue.add({
    ...task,
    status: "pending",
    retries: 0,
    createdAt: Date.now()
  });
}

export async function saveShowOffline(showMeta, audioTracks = []) {
  const trackRefs = [];

  for (const track of audioTracks) {
    const hash = await getAudioHash(track.blob);
    await db.audios.put({
      hash,
      mimeType: track.blob.type || "audio/mpeg",
      size: track.blob.size,
      blob: track.blob
    });

    await enqueueUniqueTask({
      type: "upload_audio",
      targetId: showMeta.id,
      hash,
      contentType: track.blob.type || "audio/mpeg"
    });

    trackRefs.push({
      id: track.id,
      name: track.name,
      hash
    });
  }

  const showRecord = {
    ...showMeta,
    tracks: trackRefs,
    updatedAt: Date.now(),
    syncStatus: "pending"
  };

  await db.shows.put(showRecord);
  await enqueueUniqueTask({
    type: "save_show_meta",
    targetId: showMeta.id
  });

  return showRecord;
}
