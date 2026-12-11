import { db, getAudioHash } from "../db/showbeatDb";
import { getAudioBlob } from "./r2Storage";
import { processSyncQueue } from "./syncEngine";

export async function registerAudioForSync(fileOrBlob, showId) {
  const hash = await getAudioHash(fileOrBlob);
  const mimeType = fileOrBlob.type || "audio/mpeg";

  await db.audios.put({
    hash,
    mimeType,
    size: fileOrBlob.size,
    blob: fileOrBlob
  });

  await db.syncQueue.add({
    type: "upload_audio",
    targetId: showId,
    hash,
    contentType: mimeType,
    status: "pending",
    createdAt: Date.now()
  });

  return hash;
}

export async function saveShowSnapshotForSync(showId, showPayload) {
  await db.shows.put({
    id: showId,
    ...showPayload,
    updatedAt: Date.now(),
    syncStatus: "pending"
  });

  await db.syncQueue.add({
    type: "save_show_meta",
    targetId: showId,
    status: "pending",
    createdAt: Date.now()
  });

  if (typeof navigator !== "undefined" && navigator.onLine) {
    void processSyncQueue();
  }
}

export async function resolveAudioFile({ filename, hash, audioFilesMap }) {
  if (filename && audioFilesMap.has(filename)) {
    return audioFilesMap.get(filename);
  }

  if (!hash) return null;

  const blob = await getAudioBlob(hash);
  const file = new File([blob], filename || `${hash}.mp3`, {
    type: blob.type || "audio/mpeg"
  });

  if (filename) {
    audioFilesMap.set(filename, file);
  }

  return file;
}

export async function hydrateAudioMapFromDexie(audioFilesMap) {
  const shows = await db.shows.toArray();
  for (const show of shows) {
    const allTapers = [
      ...(show.profile?.statics || []),
      ...(show.desks || []).flatMap(d => d.tapers || [])
    ];
    for (const t of allTapers) {
      if (
        t.file?.filename &&
        t.file?.hash &&
        !audioFilesMap.has(t.file.filename)
      ) {
        const local = await db.audios.get(t.file.hash);
        if (local?.blob) {
          audioFilesMap.set(
            t.file.filename,
            new File([local.blob], t.file.originalName || t.file.filename, {
              type: local.mimeType || "audio/mpeg"
            })
          );
        }
      }
    }
  }
}
