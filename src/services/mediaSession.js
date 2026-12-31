// Controles remotos: reloj, audífonos Bluetooth, carro y pantalla de bloqueo
// (Media Session API).
//
// Android muestra la notificación multimedia con solo tener un <audio> sonando
// y por eso el reloj ya podía pausar. Pero "Siguiente" y "Anterior" (y "Play"
// con una canción cargada sin haber sonado) solo le llegan a la página si aquí
// se registran sus manejadores. La pausa también se registra: recién cargada una canción, el reloj puede
// mostrar ⏸ por error y ese toque debe reproducirla.

const ACTIONS = ["play", "pause", "previoustrack", "nexttrack"];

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

// Al cargar una canción sin reproducirla el <audio> se reinicia y no suena
// nada: Android da por terminada la sesión y el reloj la pierde. Un audio
// silencioso (de 10 s, que es lo bastante largo para que Android lo cuente como
// reproductor) queda pausado y mantiene viva la sesión hasta que la canción
// empiece a sonar.
// En iPhone/iPad no hace falta (ya lo cubre silentMode.js).
const isApple =
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

let holder = null;
let holderUrl = "";

function silentWavUrl(seconds = 10) {
  const rate = 8000;
  const n = rate * seconds;
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const text = (offset, str) => {
    for (let i = 0; i < str.length; i++)
      v.setUint8(offset + i, str.charCodeAt(i));
  };
  text(0, "RIFF");
  v.setUint32(4, 36 + n, true);
  text(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true); // 8 bits
  text(36, "data");
  v.setUint32(40, n, true);
  new Uint8Array(buf, 44).fill(128); // silencio
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

let holdWanted = false;
let holdTimer = null;

/* true: mantiene la sesión viva con audio silencioso; false: lo suelta */
export function holdMediaSession(hold) {
  if (isApple || typeof Audio === "undefined") return;
  holdWanted = hold;
  clearTimeout(holdTimer);
  if (!hold) {
    holder?.pause();
    return;
  }
  if (!holder) {
    holderUrl = silentWavUrl();
    holder = new Audio(holderUrl);
    holder.loop = true;
    holder.setAttribute("playsinline", "");
  }
  holder
    .play()
    .then(() => {
      if (!holdWanted) return;
      clearTimeout(holdTimer);
      // Se deja sonar un momento para que Android registre la sesión
      holdTimer = setTimeout(() => {
        holder?.pause();
        // Se cambia el estado y se regresa: obliga al reloj a redibujar ▶
        setMediaSessionPlaying(true);
        holdTimer = setTimeout(() => setMediaSessionPlaying(false), 150);
      }, 600);
    })
    .catch(() => {});
}

/* handlers: { play, pause, previoustrack, nexttrack } (funciones sin argumentos) */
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
  holdWanted = false;
  clearTimeout(holdTimer);
  holder?.pause();
  holder = null;
  if (holderUrl) URL.revokeObjectURL(holderUrl);
  holderUrl = "";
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
