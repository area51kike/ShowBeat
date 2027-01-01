import { db, getAudioHash, enqueueUniqueTask } from "../db/showbeatDb";
import { getAudioBlob } from "./r2Storage";
import { processSyncQueue, refreshPendingCount, syncState } from "./syncEngine";

export async function registerAudioForSync(fileOrBlob, showId) {
  const hash = await getAudioHash(fileOrBlob);
  const mimeType = fileOrBlob.type || "audio/mpeg";
  const existing = await db.audios.get(hash);
  await db.audios.put({
    hash,
    mimeType,
    size: fileOrBlob.size,
    blob: fileOrBlob,
    uploaded: Boolean(existing?.uploaded),
    uploadedAt: existing?.uploadedAt || null
  });
  if (!existing?.uploaded) {
    await enqueueUniqueTask({
      type: "upload_audio",
      targetId: showId,
      hash,
      contentType: mimeType
    });
  }
  await refreshPendingCount();
  return hash;
}

export async function saveShowSnapshotForSync(showId, showPayload) {
  await db.shows.put({
    id: showId,
    ...showPayload,
    updatedAt: Date.now(),
    syncStatus: "pending"
  });
  await enqueueUniqueTask({ type: "save_show_meta", targetId: showId });
  await refreshPendingCount();
  if (typeof navigator !== "undefined" && navigator.onLine)
    void processSyncQueue();
}

export async function queueAndUploadAllLocalShows() {
  await db.syncQueue
    .where("status")
    .equals("failed_permanent")
    .modify({ status: "pending", retries: 0 });

  // Asegurar que los shows guardados en localStorage también estén en db.shows
  try {
    const raw = localStorage.getItem("showbeat_state_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.profiles)) {
        for (const p of parsed.profiles) {
          if (p?.profile?.id) {
            await db.shows.put({
              id: p.profile.id,
              title: p.profile.name || "Show sin título",
              profile: p.profile,
              desks: p.desks || [],
              updatedAt: Date.now(),
              syncStatus: "pending"
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn("[ShowBeat] Error leyendo shows de localStorage:", err);
  }

  const allAudios = await db.audios.toArray();
  const allShows = await db.shows.toArray();

  if (allAudios.length === 0 && allShows.length === 0) {
    syncState.status = "idle";
    syncState.currentLabel = "";
    alert("Aún no hay shows ni audios cargados localmente.");
    return;
  }

  for (const audio of allAudios) {
    if (audio.hash && !audio.uploaded) {
      await enqueueUniqueTask({
        type: "upload_audio",
        targetId: allShows[0]?.id || "global",
        hash: audio.hash,
        contentType: audio.mimeType || "audio/mpeg"
      });
    }
  }
  for (const show of allShows) {
    await enqueueUniqueTask({ type: "save_show_meta", targetId: show.id });
  }
  await refreshPendingCount();
  void processSyncQueue();
}

export async function resolveAudioFile({ filename, hash, audioFilesMap }) {
  if (filename && audioFilesMap.has(filename))
    return audioFilesMap.get(filename);
  if (!hash) return null;
  const blob = await getAudioBlob(hash);
  const file = new File([blob], filename || `${hash}.mp3`, {
    type: blob.type?.startsWith("audio/") ? blob.type : "audio/mpeg"
  });
  if (filename) audioFilesMap.set(filename, file);
  return file;
}

export async function hydrateAudioMapFromDexie(audioFilesMap) {
  const shows = await db.shows.toArray();
  for (const show of shows) {
    const allTapers = [
      ...(show.profile?.statics || []),
      ...(show.profile?.samplers || []),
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
              type: local.mimeType?.startsWith("audio/")
                ? local.mimeType
                : "audio/mpeg"
            })
          );
        }
      }
    }
  }
}

function hashesOfShow(show) {
  const out = new Set();
  const statics = show?.profile?.statics || [];
  const desks = show?.desks || [];
  statics.forEach(t => t?.file?.hash && out.add(t.file.hash));
  (show?.profile?.samplers || []).forEach(
    t => t?.file?.hash && out.add(t.file.hash)
  );
  desks.forEach(d =>
    (d?.tapers || []).forEach(t => t?.file?.hash && out.add(t.file.hash))
  );
  return Array.from(out);
}

export async function deleteShowEverywhere(show, remainingProfiles = []) {
  const showId = show?.profile?.id;
  if (!showId) return;

  // audios que otro show todavía usa NO se borran
  const stillUsed = new Set();
  remainingProfiles.forEach(p =>
    hashesOfShow(p).forEach(h => stillUsed.add(h))
  );
  const others = await db.shows.toArray();
  others
    .filter(s => s.id !== showId)
    .forEach(s => hashesOfShow(s).forEach(h => stillUsed.add(h)));
  const orphanHashes = hashesOfShow(show).filter(h => !stillUsed.has(h));
  // Audios de shows compartidos o importados no se borran de la nube:
  // otro mago podría estar usándolos
  const keepInCloud = show.profile.sharedFrom || show.profile.wasShared;

  await db.shows.delete(showId);
  await db.syncQueue
    .where("targetId")
    .equals(showId)
    .and(
      t =>
        t.type === "save_show_meta" ||
        (t.type === "upload_audio" && orphanHashes.includes(t.hash))
    )
    .delete();
  if (orphanHashes.length) await db.audios.bulkDelete(orphanHashes);

  await enqueueUniqueTask({
    type: "delete_show",
    targetId: showId,
    hashes: keepInCloud ? [] : orphanHashes
  });
  await refreshPendingCount();
  if (typeof navigator !== "undefined" && navigator.onLine) {
    void processSyncQueue();
  }
}

export async function syncShowNow(show) {
  const id = show?.profile?.id;
  if (!id) return;
  for (const h of hashesOfShow(show)) {
    const a = await db.audios.get(h);
    if (a && !a.uploaded) {
      await enqueueUniqueTask({
        type: "upload_audio",
        targetId: id,
        hash: h,
        contentType: a.mimeType || "audio/mpeg"
      });
    }
  }
  await saveShowSnapshotForSync(id, {
    title: show.profile.name,
    profile: show.profile,
    desks: show.desks
  });
}

export async function getShowsSyncInfo(profiles) {
  const info = {};
  for (const p of profiles) {
    const id = p?.profile?.id;
    if (!id) continue;
    const rec = await db.shows.get(id);
    const hashes = hashesOfShow(p);
    let bytes = 0;
    for (const h of hashes) {
      const a = await db.audios.get(h);
      if (a) bytes += a.size || 0;
    }
    info[id] = {
      status: rec?.syncStatus || "local",
      audios: hashes.length,
      bytes
    };
  }
  return info;
}
