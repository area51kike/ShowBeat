import type { App } from "vue";
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.QCLI_FIREBASE_API_KEY || "AIzaSyAQUY7nOfUV3TCZfSJjUMRR3U2MO2EJ0vM",
  authDomain: import.meta.env.QCLI_FIREBASE_AUTH_DOMAIN || "showbeat-c40ff.firebaseapp.com",
  projectId: import.meta.env.QCLI_FIREBASE_PROJECT_ID || "showbeat-c40ff",
  storageBucket: import.meta.env.QCLI_FIREBASE_STORAGE_BUCKET || "showbeat-c40ff.firebasestorage.app",
  messagingSenderId: import.meta.env.QCLI_FIREBASE_MESSAGING_SENDER_ID || "743528327721",
  appId: import.meta.env.QCLI_FIREBASE_APP_ID || "1:743528327721:web:64f3da490ec6f36ba7ca38",
  measurementId: import.meta.env.QCLI_FIREBASE_MEASUREMENT_ID || "G-G6V5RM7XZ1"
};

let firebaseApp: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

try {
  if (firebaseConfig.apiKey) {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : (getApps()[0] ?? null);
    if (firebaseApp) {
      auth = getAuth(firebaseApp);
      db = getFirestore(firebaseApp);
    }
  } else {
    console.warn("[ShowBeat] Faltan credenciales de Firebase. Ejecutando en modo offline.");
  }
} catch (error) {
  console.error("[ShowBeat] Error inicializando Firebase:", error);
}

export default ({ app }: { app: App }) => {
  app.config.globalProperties.$firebaseApp = firebaseApp;
  app.config.globalProperties.$auth = auth;
  app.config.globalProperties.$db = db;
};

export { firebaseApp, auth, db };
