import Dexie from "dexie";

export const db = new Dexie("ShowBeatDB");

db.version(1).stores({
  shows: "id, updatedAt, syncStatus",
  audios: "hash, mimeType, size",
  syncQueue: "++id, type, targetId, hash, status, createdAt"
});

export async function getAudioHash(blob) {
  const buffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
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

    await db.syncQueue.add({
      type: "upload_audio",
      targetId: showMeta.id,
      hash,
      contentType: track.blob.type || "audio/mpeg",
      status: "pending",
      createdAt: Date.now()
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
  await db.syncQueue.add({
    type: "save_show_meta",
    targetId: showMeta.id,
    status: "pending",
    createdAt: Date.now()
  });

  return showRecord;
}
