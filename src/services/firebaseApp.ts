import { auth, db as firestore, firebaseApp } from "../boot/firebase";

export function getSafeAuth() {
  return auth;
}

export function getSafeFirestore() {
  return firestore;
}

export function getCurrentUser() {
  return auth?.currentUser ?? null;
}

export { firebaseApp, auth, firestore };
