<template>
  <div>
    <!-- Barra superior flotante no intrusiva -->
    <div
      v-if="authReady"
      class="showbeat-topbar row items-center justify-between q-px-md q-py-xs"
    >
      <!-- Estado izquierdo: Perfil o Modo Offline -->
      <div class="row items-center q-gutter-sm">
        <template v-if="currentUser">
          <q-avatar
            size="24px"
            color="primary"
            text-color="white"
            class="text-weight-bold"
          >
            {{ magicianInitial }}
          </q-avatar>
          <span class="text-white text-weight-medium" style="font-size: 13px">
            {{ magicianDisplayName }}
          </span>
          <span class="text-grey-5 gt-xs" style="font-size: 11px">
            ({{ currentUser.email }})
          </span>
        </template>
        <template v-else>
          <q-icon name="cloud_off" color="amber-5" size="18px" />
          <span class="text-amber-2" style="font-size: 12px">
            Modo local sin respaldo en la nube
          </span>
        </template>
      </div>

      <!-- Estado central / derecho: Progreso de subida y acciones -->
      <div class="row items-center q-gutter-sm">
        <template v-if="currentUser">
          <!-- Indicador de progreso activo (no bloquea la app) -->
          <div
            v-if="syncState.isSyncing"
            class="row items-center q-gutter-xs bg-blue-10 text-blue-2 q-px-sm q-py-xs rounded-borders"
            style="border: 1px solid rgba(66, 165, 245, 0.35)"
          >
            <q-spinner-rings color="light-blue-4" size="18px" />
            <span style="font-size: 11px">
              {{ syncState.currentLabel || "Subiendo..." }}
              <strong>{{ syncProgressPercent }}%</strong>
            </span>
          </div>

          <!-- Confirmación cuando terminó de subir -->
          <div
            v-else-if="
              syncState.status === 'completed' && syncState.lastCompletedAt
            "
            class="row items-center q-gutter-xs bg-green-10 text-green-2 q-px-sm q-py-xs rounded-borders"
            style="border: 1px solid rgba(102, 187, 106, 0.35); font-size: 11px"
          >
            <q-icon name="cloud_done" color="light-green-4" size="16px" />
            <span>Todo el show está en la nube</span>
          </div>

          <!-- Aviso si hubo algún error de red -->
          <div
            v-else-if="syncState.status === 'error'"
            class="row items-center q-gutter-xs bg-red-10 text-red-2 q-px-sm q-py-xs rounded-borders"
            style="font-size: 11px"
          >
            <q-icon name="cloud_alert" color="red-4" size="16px" />
            <span
              class="ellipsis"
              style="max-width: 260px"
              :title="syncState.lastError"
            >
              {{ syncState.lastError || "Pendiente de reintento" }}
            </span>
          </div>

          <!-- Botón principal: Subir todo el show -->
          <q-btn
            dense
            unelevated
            size="sm"
            color="light-blue-7"
            text-color="white"
            icon="cloud_upload"
            :label="syncState.isSyncing ? 'Subiendo...' : 'Subir todo el show'"
            :loading="syncState.isSyncing"
            class="q-px-sm text-weight-medium"
            @click="uploadEntireShow"
          >
            <template #loading>
              <q-spinner-dots size="16px" class="q-mr-xs" />
              Subiendo {{ syncProgressPercent }}%
            </template>
          </q-btn>

          <q-btn
            flat
            dense
            round
            size="sm"
            color="grey-4"
            icon="manage_accounts"
            @click="openEditProfile"
          >
            <q-tooltip>Editar nombre de Mago</q-tooltip>
          </q-btn>

          <q-btn
            flat
            dense
            round
            size="sm"
            color="grey-5"
            icon="logout"
            @click="logout"
          >
            <q-tooltip>Cerrar sesión</q-tooltip>
          </q-btn>
        </template>

        <template v-else>
          <q-btn
            dense
            unelevated
            size="sm"
            color="primary"
            icon="cloud_sync"
            label="Conectar cuenta / Respaldar"
            class="q-px-md text-weight-bold"
            @click="openAuthDialog('login')"
          />
        </template>
      </div>
    </div>

    <!-- Barra lineal ultradelgada de progreso mientras sube en segundo plano -->
    <q-linear-progress
      v-if="syncState.isSyncing"
      :value="syncProgressRatio"
      color="light-blue-4"
      track-color="blue-grey-10"
      size="3px"
      style="position: sticky; top: 38px; z-index: 9998"
    />

    <!-- Modal estético de Autenticación y Recuperación -->
    <q-dialog v-model="showAuthDialog" backdrop-filter="blur(6px)">
      <q-card class="showbeat-auth-card text-white">
        <!-- Cabecera visual -->
        <q-card-section
          class="showbeat-auth-header row items-center justify-between"
        >
          <div class="row items-center q-gutter-sm">
            <q-avatar
              size="38px"
              color="light-blue-8"
              text-color="white"
              icon="graphic_eq"
            />
            <div>
              <div
                class="text-subtitle1 text-weight-bold"
                style="line-height: 1.2"
              >
                {{
                  authMode === "register"
                    ? "Crear cuenta en ShowBeat"
                    : authMode === "reset"
                      ? "Recuperar contraseña"
                      : authMode === "profile"
                        ? "Perfil del Mago"
                        : "Bienvenido a ShowBeat"
                }}
              </div>
              <div class="text-caption text-blue-2">
                {{
                  authMode === "reset"
                    ? "Te enviaremos un enlace seguro a tu correo"
                    : "Respalda tus shows y audios en la nube"
                }}
              </div>
            </div>
          </div>
          <q-btn icon="close" flat round dense color="blue-2" v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-md q-gutter-md">
          <!-- Mensajes internos claros -->
          <q-banner
            v-if="feedbackError"
            dense
            rounded
            class="bg-red-10 text-red-1"
            style="border: 1px solid rgba(239, 83, 80, 0.4)"
          >
            <template #avatar>
              <q-icon name="error_outline" color="red-3" />
            </template>
            <span style="font-size: 12px">{{ feedbackError }}</span>
          </q-banner>

          <q-banner
            v-if="feedbackSuccess"
            dense
            rounded
            class="bg-green-10 text-green-1"
            style="border: 1px solid rgba(102, 187, 106, 0.4)"
          >
            <template #avatar>
              <q-icon name="check_circle" color="light-green-3" />
            </template>
            <span style="font-size: 12px">{{ feedbackSuccess }}</span>
          </q-banner>

          <!-- Botón estético de Google (solo en login / register) -->
          <div v-if="authMode === 'login' || authMode === 'register'">
            <q-btn
              unelevated
              no-caps
              class="full-width google-btn"
              :loading="googleLoading"
              @click="loginWithGoogle"
            >
              <div
                class="row items-center justify-center q-gutter-sm full-width"
              >
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span class="text-weight-medium">Continuar con Google</span>
              </div>
            </q-btn>

            <div class="row items-center q-my-md">
              <q-separator dark class="col" />
              <span class="q-px-sm text-grey-5" style="font-size: 11px"
                >o con tu correo</span
              >
              <q-separator dark class="col" />
            </div>
          </div>

          <!-- Formulario -->
          <div class="q-gutter-sm">
            <q-input
              v-if="authMode === 'register' || authMode === 'profile'"
              v-model="magicianName"
              label="Nombre de Mago (ej. Mago Kike)"
              dark
              outlined
              dense
              color="light-blue-4"
            >
              <template #prepend>
                <q-icon name="auto_fix_high" color="light-blue-3" />
              </template>
            </q-input>

            <q-input
              v-if="authMode !== 'profile'"
              v-model="email"
              type="email"
              label="Correo electrónico"
              dark
              outlined
              dense
              color="light-blue-4"
            >
              <template #prepend>
                <q-icon name="mail" color="grey-5" />
              </template>
            </q-input>

            <q-input
              v-if="authMode === 'login' || authMode === 'register'"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              label="Contraseña (mín. 6 caracteres)"
              dark
              outlined
              dense
              color="light-blue-4"
              @keyup.enter="handleAuthSubmit"
            >
              <template #prepend>
                <q-icon name="lock" color="grey-5" />
              </template>
              <template #append>
                <q-icon
                  :name="showPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  color="grey-5"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <!-- Enlace de recuperación de contraseña -->
            <div v-if="authMode === 'login'" class="row justify-end">
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="light-blue-3"
                label="¿Olvidaste tu contraseña?"
                @click="switchMode('reset')"
              />
            </div>
          </div>
        </q-card-section>

        <!-- Botones inferiores -->
        <q-card-actions
          class="q-px-md q-pb-md row items-center justify-between"
        >
          <div>
            <q-btn
              v-if="authMode === 'login'"
              flat
              dense
              no-caps
              size="sm"
              color="blue-2"
              label="¿No tienes cuenta? Regístrate"
              @click="switchMode('register')"
            />
            <q-btn
              v-else-if="authMode === 'register' || authMode === 'reset'"
              flat
              dense
              no-caps
              size="sm"
              color="blue-2"
              label="Volver a iniciar sesión"
              @click="switchMode('login')"
            />
          </div>

          <q-btn
            unelevated
            no-caps
            color="light-blue-7"
            text-color="white"
            class="q-px-md text-weight-bold"
            :label="
              authMode === 'register'
                ? 'Crear cuenta'
                : authMode === 'reset'
                  ? 'Enviar enlace'
                  : authMode === 'profile'
                    ? 'Guardar nombre'
                    : 'Entrar'
            "
            :loading="loading"
            @click="handleAuthSubmit"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <router-view />
    <div
      class="portrait-lock-overlay"
      :class="{ 'force-rotated': forceLandscapeCss }"
    >
      <div class="portrait-lock-card">
        <div class="rotate-phone-icon">📱↻</div>
        <div class="text-h6 text-weight-bold text-white q-mt-sm"
          >Gira tu dispositivo</div
        >
        <div class="text-body2 text-blue-2 q-mt-xs q-mb-md">
          ShowBeat está diseñado para usarse en modo horizontal (landscape).
        </div>
        <q-btn
          color="primary"
          unelevated
          rounded
          icon="screen_rotation"
          label="Girar pantalla ahora"
          @click="activateLandscapeMode"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  type User
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { getSafeAuth, getSafeFirestore } from "./services/firebaseApp";
import {
  syncState,
  initAutoSyncListeners,
  processSyncQueue,
  refreshPendingCount
} from "./services/syncEngine";
import { queueAndUploadAllLocalShows } from "./services/showbeatBridge";
import { pullAllUserShowsFromCloud } from "./services/cloudRestore";

const currentUser = ref<User | null>(null);
const authReady = ref(false);
const loading = ref(false);
const googleLoading = ref(false);
const showPassword = ref(false);

const showAuthDialog = ref(false);
const authMode = ref<"login" | "register" | "reset" | "profile">("login");
const magicianName = ref(
  localStorage.getItem("showbeat_magician_name") || "Mago Kike"
);
const email = ref("");
const password = ref("");
const feedbackError = ref("");
const feedbackSuccess = ref("");

// Overlay "Gira tu dispositivo": si el navegador no deja bloquear la orientación
// (iPhone/Safari), se rota la app por CSS.
const forceLandscapeCss = ref(false);

async function activateLandscapeMode() {
  try {
    if (
      !document.fullscreenElement &&
      document.documentElement.requestFullscreen
    ) {
      await document.documentElement.requestFullscreen();
    }
    if (window.screen?.orientation?.lock) {
      await window.screen.orientation.lock("landscape");
      forceLandscapeCss.value = false;
      return;
    }
    forceLandscapeCss.value = true;
  } catch {
    forceLandscapeCss.value = true;
  }
}

const magicianDisplayName = computed(() => {
  return (
    currentUser.value?.displayName ||
    magicianName.value ||
    localStorage.getItem("showbeat_magician_name") ||
    "Mago"
  );
});

const magicianInitial = computed(() => {
  return magicianDisplayName.value.charAt(0).toUpperCase();
});

const syncProgressRatio = computed(() => {
  if (!syncState.totalTasks) return 0;
  return Math.min(1, syncState.completedTasks / syncState.totalTasks);
});

const syncProgressPercent = computed(() => {
  return Math.round(syncProgressRatio.value * 100);
});

function switchMode(mode: "login" | "register" | "reset" | "profile") {
  authMode.value = mode;
  feedbackError.value = "";
  feedbackSuccess.value = "";
}

function openAuthDialog(mode: "login" | "register") {
  switchMode(mode);
  showAuthDialog.value = true;
}

function openEditProfile() {
  magicianName.value = magicianDisplayName.value;
  switchMode("profile");
  showAuthDialog.value = true;
}

async function saveMagicianProfileToCloud(user: User, nameToSave: string) {
  const cleanName = nameToSave.trim() || "Mago";

  if (user.displayName !== cleanName) {
    await updateProfile(user, { displayName: cleanName });
  }

  const firestore = getSafeFirestore();
  if (firestore) {
    const userRef = doc(firestore, "users", user.uid);
    await setDoc(
      userRef,
      {
        uid: user.uid,
        email: user.email || "",
        magicianName: cleanName,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  }

  magicianName.value = cleanName;
  localStorage.setItem("showbeat_magician_name", cleanName);
}

async function loadMagicianProfileFromCloud(user: User) {
  const firestore = getSafeFirestore();
  if (!firestore) return;

  try {
    const userRef = doc(firestore, "users", user.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.magicianName) {
        magicianName.value = data.magicianName;
        localStorage.setItem("showbeat_magician_name", data.magicianName);
        if (user.displayName !== data.magicianName) {
          await updateProfile(user, { displayName: data.magicianName });
        }
        return;
      }
    }
    await saveMagicianProfileToCloud(
      user,
      user.displayName || magicianName.value || "Mago"
    );
  } catch (err) {
    console.warn(
      "[ShowBeat] No se pudo cargar el perfil desde Firestore:",
      err
    );
  }
}

async function loginWithGoogle() {
  const auth = getSafeAuth();
  if (!auth) return;

  feedbackError.value = "";
  feedbackSuccess.value = "";
  googleLoading.value = true;

  try {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    await loadMagicianProfileFromCloud(cred.user);
    showAuthDialog.value = false;
    void processSyncQueue();
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || "";
    if (code === "auth/internal-error" || code === "auth/popup-blocked") {
      feedbackError.value =
        "Tu navegador o extensión bloqueó la ventana de Google (apis.google.com). Desactiva el bloqueador para este sitio o entra con tu correo abajo.";
    } else if (code !== "auth/popup-closed-by-user") {
      const msg = err instanceof Error ? err.message : String(err);
      feedbackError.value = `No se pudo entrar con Google: ${msg}`;
    }
  } finally {
    googleLoading.value = false;
  }
}

async function handleAuthSubmit() {
  const auth = getSafeAuth();
  if (!auth) {
    feedbackError.value = "Firebase Auth no está disponible.";
    return;
  }

  feedbackError.value = "";
  feedbackSuccess.value = "";
  loading.value = true;

  try {
    if (authMode.value === "profile" && auth.currentUser) {
      await saveMagicianProfileToCloud(auth.currentUser, magicianName.value);
      showAuthDialog.value = false;
      void processSyncQueue();
      return;
    }

    if (authMode.value === "reset") {
      if (!email.value.trim()) {
        feedbackError.value = "Escribe el correo electrónico de tu cuenta.";
        return;
      }
      await sendPasswordResetEmail(auth, email.value.trim());
      feedbackSuccess.value =
        "Listo. Revisa tu bandeja de entrada (o spam) para restablecer tu contraseña.";
      return;
    }

    if (!email.value.trim() || password.value.length < 6) {
      feedbackError.value =
        "Ingresa un correo válido y una contraseña de al menos 6 caracteres.";
      return;
    }

    if (authMode.value === "register") {
      if (!magicianName.value.trim()) {
        feedbackError.value = "Escribe tu Nombre de Mago.";
        return;
      }
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.value.trim(),
        password.value
      );
      await saveMagicianProfileToCloud(cred.user, magicianName.value);
      currentUser.value = cred.user;
    } else {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.value.trim(),
        password.value
      );
      await loadMagicianProfileFromCloud(cred.user);
      currentUser.value = cred.user;
    }

    showAuthDialog.value = false;
    void processSyncQueue();
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
      feedbackError.value = "Correo o contraseña incorrectos.";
    } else if (code === "auth/email-already-in-use") {
      feedbackError.value = "Ese correo ya está registrado. Inicia sesión.";
    } else if (code === "auth/user-not-found") {
      feedbackError.value = "No existe ninguna cuenta con ese correo.";
    } else {
      const msg = err instanceof Error ? err.message : String(err);
      feedbackError.value = `Error (${code}): ${msg}`;
    }
  } finally {
    loading.value = false;
  }
}

async function uploadEntireShow() {
  // Se ejecuta de forma asíncrona sin bloquear la mesa de sonido
  void queueAndUploadAllLocalShows();
}

async function logout() {
  const auth = getSafeAuth();
  if (!auth) return;
  await signOut(auth);
}

onMounted(async () => {
  try {
    const auth = getSafeAuth();
    if (auth) {
      auth.onAuthStateChanged(async user => {
        currentUser.value = user;
        authReady.value = true;
        if (user) {
          await loadMagicianProfileFromCloud(user);
          await pullAllUserShowsFromCloud();
        }
      });
    } else {
      authReady.value = true;
    }

    if (typeof window !== "undefined") {
      window.addEventListener("vite:preloadError", () => {
        window.location.reload();
      });
    }
    initAutoSyncListeners();
    if (typeof window !== "undefined") {
      const tryLockLandscape = () => {
        if (window.screen?.orientation?.lock) {
          window.screen.orientation.lock("landscape").catch(() => {});
        }
      };
      window.addEventListener("click", tryLockLandscape, { once: true });
    }
    await refreshPendingCount();
  } catch (err) {
    console.warn("[ShowBeat] Error iniciando listeners:", err);
    authReady.value = true;
  }

  if (navigator.storage?.persist) {
    try {
      await navigator.storage.persist();
    } catch (err) {
      console.warn("No se pudo solicitar persistencia de almacenamiento:", err);
    }
  }

  if (navigator.onLine) {
    void processSyncQueue();
  }
});
</script>

<style scoped>
.showbeat-topbar {
  position: sticky;
  top: 0;
  z-index: 9999;
  min-height: 38px;
  background: linear-gradient(90deg, #091322 0%, #0d213d 50%, #091322 100%);
  border-bottom: 1px solid rgba(66, 165, 245, 0.25);
  backdrop-filter: blur(8px);
  padding-top: env(safe-area-inset-top);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

.showbeat-auth-card {
  width: 400px;
  max-width: 94vw;
  background: #0c1829;
  border: 1px solid rgba(66, 165, 245, 0.3);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
}

.showbeat-auth-header {
  background: linear-gradient(135deg, #0d2b52 0%, #091a33 100%);
  border-bottom: 1px solid rgba(66, 165, 245, 0.2);
}

.google-btn {
  background: #ffffff;
  color: #1f1f1f;
  border-radius: 10px;
  height: 42px;
  font-size: 14px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  transition:
    transform 0.12s ease,
    box-shadow 0.12s ease;
}

.google-btn:hover {
  background: #f5f7fa;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
}

@media (max-width: 640px) {
  .showbeat-topbar {
    flex-wrap: wrap;
    padding: 6px 8px !important;
    gap: 6px;
  }
  .showbeat-topbar .text-caption {
    display: none;
  }
}

.portrait-lock-overlay {
  display: none;
}

@media screen and (orientation: portrait) and (max-width: 700px) {
  .portrait-lock-overlay {
    position: fixed;
    inset: 0;
    z-index: 999999;
    background: radial-gradient(circle at center, #0d213d 0%, #060d18 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    text-align: center;
  }
  .portrait-lock-card {
    max-width: 340px;
    padding: 28px 22px;
    border-radius: 20px;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(66, 165, 245, 0.35);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
  }
  .rotate-phone-icon {
    font-size: 52px;
    animation: tiltPhone 1.8s ease-in-out infinite;
  }
}

@keyframes tiltPhone {
  0%,
  100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(-90deg);
  }
}

@media (max-height: 540px) {
  .showbeat-topbar .gt-xs {
    display: none !important;
  }
  .showbeat-topbar {
    height: 34px;
    box-sizing: border-box;
    overflow: hidden;
    min-height: 28px !important;
    padding: 2px 10px !important;
    font-size: 0.75rem !important;
  }
  .showbeat-topbar .q-btn {
    min-height: 22px !important;
    padding: 2px 8px !important;
    font-size: 0.7rem !important;
  }
}

.portrait-lock-overlay.force-rotated {
  display: none !important;
}

@media screen and (orientation: portrait) and (max-width: 700px) {
  body:has(.portrait-lock-overlay.force-rotated) #q-app {
    position: fixed;
    top: 0;
    left: 100vw;
    width: 100vh;
    height: 100vw;
    transform: rotate(90deg);
    transform-origin: top left;
    overflow: hidden;
  }
}

/* ===== Tablet / PC horizontal: barra superior de 40px exactos en una línea ===== */
@media (min-width: 700px) and (min-height: 470px) {
  .showbeat-topbar {
    height: 40px !important;
    min-height: 40px !important;
    box-sizing: border-box;
    flex-wrap: nowrap !important;
    overflow: hidden;
    padding-top: env(safe-area-inset-top);
    padding-bottom: 0 !important;
    font-size: 0.8rem !important;
  }
  .showbeat-topbar .gt-xs {
    display: inline !important;
  }
  .showbeat-topbar .q-btn {
    min-height: 28px !important;
    padding: 2px 10px !important;
    font-size: 0.72rem !important;
  }
}
@media (min-width: 700px) and (max-width: 899px) and (min-height: 470px) {
  .showbeat-topbar .gt-xs {
    display: none !important;
  }
}
</style>
