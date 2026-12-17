// Controles remotos: reloj, audífonos Bluetooth, carro y pantalla de bloqueo
// (Media Session API).
//
// Android muestra la notificación multimedia con solo tener un <audio> sonando
// y por eso el reloj ya podía pausar. Pero "Siguiente" y "Anterior" (y "Play"
// con una canción cargada sin haber sonado) solo le llegan a la página si aquí
// se registran sus manejadores. La pausa se deja al sistema, que ya funciona.

const ACTIONS = ["play", "previoustrack", "nexttrack"];

function session() {
  return typeof navigator !== "undefined" && "mediaSession" in navigator
    ? navigator.mediaSession
    : null;
}

// Ícono que muestra el reloj / pantalla de bloqueo junto al título
function artwork() {
  const base = import.meta.env.BASE_URL || "/";
  return [192, 512].map(size => ({
    src: new URL(`${base}icons/icon-${size}x${size}.png`, document.baseURI)
      .href,
    sizes: `${size}x${size}`,
    type: "image/png"
  }));
}

/* handlers: { play, previoustrack, nexttrack } (funciones sin argumentos) */
export function setupMediaSession(handlers) {
  const s = session();
  if (!s) return;
  for (const action of ACTIONS) {
    const run = handlers[action];
    if (!run) continue;
    try {
      s.setActionHandler(action, () => {
        try {
          Promise.resolve(run()).catch(() => {});
        } catch {
          // un error aquí no debe romper el control del reloj
        }
      });
    } catch {
      // el navegador no soporta esta acción
    }
  }
}

/* info: { title, artist, album } o null para limpiar */
export function updateMediaSessionMetadata(info) {
  const s = session();
  if (!s || typeof MediaMetadata === "undefined") return;
  try {
    s.metadata = info
      ? new MediaMetadata({
          title: info.title || "ShowBeat",
          artist: info.artist || "",
          album: info.album || "",
          artwork: artwork()
        })
      : null;
  } catch {
    // sin metadatos el reloj solo muestra el nombre de la app
  }
}

export function setMediaSessionPlaying(playing) {
  const s = session();
  if (!s) return;
  try {
    s.playbackState = playing ? "playing" : "paused";
  } catch {
    // no soportado
  }
}

export function teardownMediaSession() {
  const s = session();
  if (!s) return;
  for (const action of ACTIONS) {
    try {
      s.setActionHandler(action, null);
    } catch {
      // no soportado
    }
  }
  try {
    s.metadata = null;
    s.playbackState = "none";
  } catch {
    // no soportado
  }
}
