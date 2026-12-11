import { getAuth } from "firebase/auth";
import { db } from "../db/showbeatDb";

const SIGNER_URL = "https://showbeat-signer.magokike-showbeat.workers.dev";

async function requestSignedUrl({ action, hash, contentType }) {
  const user = getAuth().currentUser;
  if (!user) {
    throw new Error(
      "Debes iniciar sesión en Firebase Auth para sincronizar con R2."
    );
  }

  const idToken = await user.getIdToken();
  const res = await fetch(SIGNER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ action, hash, contentType })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error al obtener URL firmada (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.signedUrl;
}

export async function uploadAudioToR2(hash) {
  const audioRecord = await db.audios.get(hash);
  if (!audioRecord?.blob) {
    throw new Error(`No se encontró el audio local con hash ${hash}`);
  }

  const signedUrl = await requestSignedUrl({
    action: "upload",
    hash,
    contentType: audioRecord.mimeType
  });

  const putRes = await fetch(signedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": audioRecord.mimeType
    },
    body: audioRecord.blob
  });

  if (!putRes.ok) {
    throw new Error(`Falló la subida a R2 (${putRes.status})`);
  }
}

export async function getAudioBlob(hash) {
  const local = await db.audios.get(hash);
  if (local?.blob) {
    return local.blob;
  }

  const signedUrl = await requestSignedUrl({
    action: "download",
    hash
  });

  const getRes = await fetch(signedUrl);
  if (!getRes.ok) {
    throw new Error(`Falló la descarga desde R2 (${getRes.status})`);
  }

  const blob = await getRes.blob();
  await db.audios.put({
    hash,
    mimeType: blob.type || "audio/mpeg",
    size: blob.size,
    blob
  });

  return blob;
}
