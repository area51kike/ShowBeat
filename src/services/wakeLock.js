// Mantiene la pantalla encendida (Screen Wake Lock) mientras se usa la mesa.
// Si el navegador no lo soporta, no hace nada.

let sentinel = null;
let wanted = false;
let listening = false;

async function request() {
  if (!wanted || sentinel) return;
  if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
  if (document.visibilityState !== "visible") return;
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!wanted) {
      void lock.release().catch(() => {});
      return;
    }
    sentinel = lock;
    lock.addEventListener("release", () => {
      if (sentinel === lock) sentinel = null;
    });
  } catch {
    sentinel = null; // batería baja o permiso negado
  }
}

// El sistema lo suelta al cambiar de app: se vuelve a pedir al regresar
function onVisible() {
  if (wanted) void request();
}

export function setKeepScreenOn(on) {
  wanted = Boolean(on);
  if (wanted) {
    if (!listening) {
      document.addEventListener("visibilitychange", onVisible);
      listening = true;
    }
    void request();
    return;
  }
  const lock = sentinel;
  sentinel = null;
  if (lock) void lock.release().catch(() => {});
}
