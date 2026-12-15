import { db } from "../db/showbeatDb";
import { getSafeAuth } from "./firebaseApp";

const WORKER_URL =
  import.meta.env.VITE_SIGNER_WORKER_URL ||
  "https://showbeat-signer.magokike-showbeat.workers.dev";

async function getAuthHeaders(extra = {}) {
  const auth = getSafeAuth();
  const user = auth?.currentUser;
  if (!user) throw new Error("Debes iniciar sesión para sincronizar audios.");
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    ...extra
  };
}

export async function checkAudioExistsInR2(hash) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${WORKER_URL}?hash=${encodeURIComponent(hash)}`, {
      method: "HEAD",
      headers
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function uploadAudioToR2(hash) {
  const localRecord = await db.audios.get(hash);
  if (!localRecord?.blob) {
    throw new Error(`Audio local con hash ${hash} no encontrado en IndexedDB.`);
  }

  // 1. Si ya está marcado localmente como subido, omitir
  if (localRecord.uploaded) return;

  // 2. Verificar en R2 con HEAD (0 bytes) por si otro dispositivo ya lo subió
  const alreadyInCloud = await checkAudioExistsInR2(hash);
  if (alreadyInCloud) {
    await db.audios.update(hash, { uploaded: true, uploadedAt: Date.now() });
    return;
  }

  const contentType = localRecord.mimeType || "audio/mpeg";
  const headers = await getAuthHeaders({
    "Content-Type": contentType,
    "X-Audio-Hash": hash
  });

  const res = await fetch(WORKER_URL, {
    method: "PUT",
    headers,
    body: localRecord.blob
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error subiendo audio a R2 (${res.status}): ${errText}`);
  }

  await db.audios.update(hash, { uploaded: true, uploadedAt: Date.now() });
}

export async function getAudioBlob(hash) {
  const localRecord = await db.audios.get(hash);
  if (localRecord?.blob) return localRecord.blob;

  const headers = await getAuthHeaders();
  const res = await fetch(`${WORKER_URL}?hash=${encodeURIComponent(hash)}`, {
    method: "GET",
    headers
  });

  if (!res.ok) {
    throw new Error(`No se pudo descargar el audio desde R2 (${res.status})`);
  }

  // Se guarda como datos en memoria y con tipo audio/*: Safari/iPad a veces no
  // lee ni reproduce un Blob sin tipo o con application/octet-stream
  const data = await res.arrayBuffer();
  const headerType = res.headers.get("content-type") || "";
  const blob = new Blob([data], {
    type: headerType.startsWith("audio/") ? headerType : "audio/mpeg"
  });
  await db.audios.put({
    hash,
    mimeType: blob.type || "audio/mpeg",
    size: blob.size,
    blob,
    uploaded: true,
    uploadedAt: Date.now()
  });

  return blob;
}

export async function deleteAudioFromR2(hash) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${WORKER_URL}?hash=${encodeURIComponent(hash)}`, {
    method: "DELETE",
    headers
  });
  if (res.ok || res.status === 404) return true;
  if (res.status === 405 || res.status === 501) return false; // el worker aún no soporta DELETE
  throw new Error(`Error borrando audio de R2 (${res.status})`);
}
