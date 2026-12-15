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

// fetch no informa el avance de una subida; XMLHttpRequest sí
function putWithProgress(url, headers, body, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [name, value] of Object.entries(headers))
      xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () =>
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: xhr.responseText
      });
    xhr.onerror = () => reject(new Error("Error de red al subir el audio."));
    xhr.onabort = () => reject(new Error("Subida cancelada."));
    xhr.send(body);
  });
}

// Lee la descarga por partes para informar cuánto va
async function readWithProgress(res, onProgress) {
  const total = Number(res.headers.get("content-length")) || 0;
  if (!onProgress || !total || !res.body?.getReader) return res.arrayBuffer();
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress(Math.min(1, loaded / total));
  }
  return new Blob(chunks).arrayBuffer();
}

export async function uploadAudioToR2(hash, onProgress) {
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

  const res = await putWithProgress(
    WORKER_URL,
    headers,
    localRecord.blob,
    onProgress
  );

  if (!res.ok) {
    throw new Error(`Error subiendo audio a R2 (${res.status}): ${res.text}`);
  }

  await db.audios.update(hash, { uploaded: true, uploadedAt: Date.now() });
}

export async function getAudioBlob(hash, onProgress) {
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
  const data = await readWithProgress(res, onProgress);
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
