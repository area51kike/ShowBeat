import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { db } from "../db/showbeatDb";
import { getSafeAuth, getSafeFirestore } from "./firebaseApp";
import { removeShowLocally } from "./localShows";

function session() {
  const user = getSafeAuth()?.currentUser;
  const fs = getSafeFirestore();
  if (!user || !fs) throw new Error("Inicia sesión para compartir shows.");
  return { user, fs };
}

export const isActive = s =>
  !s.revoked && (!s.expiresAt || s.expiresAt.toMillis() > Date.now());

const expiryFrom = days =>
  days > 0 ? new Date(Date.now() + days * 86400000) : null;

function newCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 signos sin 0/O ni 1/I
  const c = Array.from(
    crypto.getRandomValues(new Uint8Array(10)),
    n => abc[n % 32]
  ).join("");
  return `${c.slice(0, 5)}-${c.slice(5)}`;
}

export async function listMyShares() {
  const { user, fs } = session();
  const snap = await getDocs(
    query(collection(fs, "shares"), where("ownerUid", "==", user.uid))
  );
  return snap.docs.map(d => ({ code: d.id, ...d.data() }));
}

// Ficha pública del mago: nombre y títulos compartidos (nunca las claves)
export async function publishMage(name) {
  const { user, fs } = session();
  const shows = (await listMyShares())
    .filter(isActive)
    .map(s => ({ title: s.title, icon: s.icon, expiresAt: s.expiresAt }));
  name = user.displayName || name || "Mago";
  await setDoc(doc(fs, "mages", user.uid), {
    name,
    nameLower: name.trim().toLowerCase(),
    shows
  });
}

export async function createShare(pObj, ownerName, days) {
  const { user, fs } = session();
  const clean = JSON.parse(JSON.stringify(pObj));
  const { profile, desks } = clean;

  // Sin los audios en la nube, el otro mago no podría descargarlos
  const tapers = [
    ...(profile.statics || []),
    ...(profile.samplers || []),
    ...desks.flatMap(d => d.tapers || [])
  ];
  for (const t of tapers) {
    if (!t.file?.hash) continue;
    const audio = await db.audios.get(t.file.hash);
    if (!audio?.uploaded)
      throw new Error("Primero sube el show a la nube (Shows y nube → Subir).");
  }

  const code = newCode();
  const ref = doc(fs, "shares", code);
  const batch = writeBatch(fs);
  batch.set(ref, {
    ownerUid: user.uid,
    ownerName,
    showId: profile.id,
    title: profile.name,
    icon: profile.icon || "🎩",
    expiresAt: expiryFrom(days),
    revoked: false
  });
  batch.set(doc(ref, "content", "data"), { profile, desks });
  await batch.commit();
  await publishMage(ownerName);
  return code;
}

export async function setShareDays(code, days, ownerName) {
  const { fs } = session();
  await updateDoc(doc(fs, "shares", code), {
    expiresAt: expiryFrom(days),
    revoked: false
  });
  await publishMage(ownerName);
}

export async function revokeShare(code, ownerName) {
  const { fs } = session();
  await updateDoc(doc(fs, "shares", code), { revoked: true });
  await publishMage(ownerName);
}

export async function revokeSharesOfShow(showId) {
  try {
    const mine = await listMyShares();
    const affected = mine.filter(s => s.showId === showId && !s.revoked);
    for (const s of affected) await revokeShare(s.code, s.ownerName);
  } catch (err) {
    // sin las reglas de compartir publicadas no hay nada que retirar
    if (err?.code !== "permission-denied") throw err;
  }
}

export async function listMages() {
  const { user, fs } = session();
  const snap = await getDocs(
    query(collection(fs, "mages"), orderBy("nameLower"), limit(200))
  );
  return snap.docs
    .filter(d => d.id !== user.uid)
    .map(d => ({ uid: d.id, ...d.data() }));
}

export async function openShare(mageUid, rawCode) {
  const { fs } = session();
  const code = rawCode.trim().toUpperCase();
  const ref = doc(fs, "shares", code);
  const meta = (await getDocFromServer(ref)).data();
  if (!meta || meta.ownerUid !== mageUid)
    throw new Error("Esa clave no corresponde a este mago.");
  if (!isActive(meta)) throw new Error("Esa clave venció o fue retirada.");
  const data = (await getDocFromServer(doc(ref, "content", "data"))).data();
  return {
    share: {
      code,
      ownerName: meta.ownerName,
      expiresAt: meta.expiresAt?.toMillis() || null
    },
    data
  };
}

// Cada mago con sesión aparece en la lista (se anuncia una vez por sesión)
let announced = "";
async function announceMage() {
  const user = getSafeAuth()?.currentUser;
  if (!user || announced === user.uid || !navigator.onLine) return;
  announced = user.uid;
  try {
    await publishMage();
  } catch (err) {
    announced = "";
    console.warn("[ShowBeat] No se pudo publicar la ficha del mago:", err);
  }
}

// Quita los shows prestados cuyo permiso terminó. Sin conexión solo puede
// comprobar la fecha de vencimiento guardada.
export async function enforceSharedAccess() {
  void announceMage();
  const state = JSON.parse(
    localStorage.getItem("showbeat_state_v1") || "null"
  );
  const fs = getSafeFirestore();
  for (const p of state?.profiles || []) {
    const from = p?.profile?.sharedFrom;
    if (!from) continue;
    let active = !from.expiresAt || from.expiresAt > Date.now();
    if (fs && getSafeAuth()?.currentUser && navigator.onLine) {
      try {
        const snap = await getDocFromServer(doc(fs, "shares", from.code));
        active = snap.exists() && isActive(snap.data());
      } catch (err) {
        console.warn("[ShowBeat] No se pudo comprobar el préstamo:", err);
      }
    }
    if (!active) await removeShowLocally(p.profile.id);
  }
}
