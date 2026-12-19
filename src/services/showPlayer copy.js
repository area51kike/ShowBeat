/*
 * Reproductor de los botones.
 *
 * Un <audio> conectado a Web Audio se come los primeros milisegundos al
 * arrancar (sobre todo en iPad y celulares). Aquí la canción se decodifica en
 * memoria y suena desde un AudioBufferSourceNode, que empieza exactamente en la
 * primera muestra.
 *
 * Expone lo mismo que se usaba del <audio> (play, pause, currentTime, duration,
 * paused, loop...). El <audio> queda como respaldo para:
 *  - velocidad distinta de 1x (conserva el tono de la voz/música)
 *  - archivos que el navegador no logre decodificar
 *  - Android y PC: ahí se reproduce siempre con el <audio>, que arranca al
 *    instante. El audio solo se decodifica para la onda y el editor
 */
const CACHE_LIMIT = 200 * 1024 * 1024; // audio decodificado en RAM

// iPad se presenta como "Macintosh", pero con pantalla táctil
const isApple =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/* Quita la etiqueta ID3 (título, carátula...) del inicio de un MP3: Safari a
   veces no logra decodificar el archivo por culpa de ella */
function stripId3(data) {
  const b = new Uint8Array(data, 0, Math.min(10, data.byteLength));
  if (b.length < 10 || String.fromCharCode(b[0], b[1], b[2]) !== "ID3")
    return null;
  const size = (b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9];
  const skip = 10 + size + (b[5] & 0x10 ? 10 : 0);
  return skip < data.byteLength ? data.slice(skip) : null;
}

export function createShowPlayer({
  element: initialElement,
  getContext,
  getInput,
  on
}) {
  let element = initialElement; // cambia si se reconstruye el audio (rebind)
  const cache = new Map(); // clave -> AudioBuffer (el primero es el más viejo)
  const pending = new Map(); // clave -> Promise
  let cacheBytes = 0;

  let useElement = false;
  let currentRate = 1;
  let url = "";
  let buffer = null;
  let source = null;
  let offset = 0; // segundos, cuando está en pausa o al arrancar la fuente
  let startedAt = 0; // reloj del contexto al arrancar la fuente
  let loop = false;
  let paused = true;
  let token = 0; // cambia con cada canción: descarta decodificaciones viejas
  let playToken = 0;
  let timer = null;

  const sizeOf = b => b.length * b.numberOfChannels * 4;

  function remember(key, decoded) {
    cache.set(key, decoded);
    cacheBytes += sizeOf(decoded);
    for (const [oldKey, old] of cache) {
      if (cacheBytes <= CACHE_LIMIT || oldKey === key) break;
      cache.delete(oldKey);
      cacheBytes -= sizeOf(old);
    }
  }

  async function decodeFile(file) {
    try {
      return await getContext().decodeAudioData(await file.arrayBuffer());
    } catch (error) {
      // segundo intento: con la memoria libre y sin la etiqueta ID3
      cache.clear();
      cacheBytes = 0;
      const data = await file.arrayBuffer();
      try {
        return await getContext().decodeAudioData(stripId3(data) || data);
      } catch {
        throw error;
      }
    }
  }

  // Safari/iPad se queda sin memoria o falla si decodifica varios audios a la
  // vez: se hacen de uno en uno
  let decodeChain = Promise.resolve();

  function decode(file, key) {
    const hit = cache.get(key);
    if (hit) {
      cache.delete(key); // pasa al final: usado recientemente
      cache.set(key, hit);
      return Promise.resolve(hit);
    }
    if (!pending.has(key)) {
      const run = decodeChain.then(() => decodeFile(file));
      decodeChain = run.catch(() => {});
      const job = run
        .then(decoded => {
          remember(key, decoded);
          return decoded;
        })
        .finally(() => pending.delete(key));
      pending.set(key, job);
    }
    return pending.get(key);
  }

  function position() {
    if (!source) return offset;
    const pos = offset + (getContext().currentTime - startedAt);
    if (!buffer) return pos;
    return loop ? pos % buffer.duration : Math.min(pos, buffer.duration);
  }

  function stopSource() {
    if (!source) return;
    source.onended = null;
    source.stop();
    source.disconnect();
    source = null;
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  function startSource() {
    stopSource();
    const ctx = getContext();
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.loop = loop;
    node.connect(getInput());
    node.onended = () => {
      if (node !== source) return;
      source = null;
      offset = buffer.duration;
      paused = true;
      stopTimer();
      on.pause();
      on.ended();
    };
    if (offset >= buffer.duration - 0.01) offset = 0;
    node.start(0, offset);
    startedAt = ctx.currentTime;
    source = node;
    stopTimer();
    timer = setInterval(() => on.timeupdate(), 50);
  }

  async function startWhenReady() {
    const mine = ++playToken;
    const ctx = getContext();
    if (ctx.state !== "running") {
      // se espera a que el audio despierte, sin quedarse colgado si no puede
      await Promise.race([
        ctx.resume().catch(() => {}),
        new Promise(done => setTimeout(() => done(), 300))
      ]);
    }
    if (mine !== playToken || paused || !buffer || useElement) return;
    startSource();
  }

  function playElement() {
    return element.play().catch(e => console.warn("No se pudo reproducir:", e));
  }

  function fallbackToElement() {
    useElement = true;
    element.src = url;
    element.loop = loop;
    element.currentTime = offset;
    if (!paused) void playElement();
  }

  const player = {
    /* Audio decodificado, compartido con el editor y la onda. No modificarlo */
    decode,

    /* Carga una canción. `rate` distinto de 1 usa el <audio> */
    setSource({ file, url: newUrl, key, rate = 1 }) {
      const mine = ++token;
      player.pause();
      url = newUrl;
      currentRate = rate;
      offset = 0;
      buffer = null;
      useElement = !isApple || rate !== 1;
      if (useElement) {
        element.src = url;
        element.playbackRate = rate;
        element.loop = loop;
        return;
      }
      element.removeAttribute("src");
      element.load();
      decode(file, key).then(
        decoded => {
          if (mine !== token) return;
          buffer = decoded;
          on.loadedmetadata();
          if (!paused) void startWhenReady();
        },
        e => {
          if (mine !== token) return;
          console.warn("No se pudo decodificar, se usa <audio>:", e);
          fallbackToElement();
        }
      );
    },

    /* Deja canciones listas en RAM, sin sacar de memoria las que ya están */
    async preload(file, key) {
      if (isApple && cacheBytes < CACHE_LIMIT * 0.8 && !cache.has(key))
        await decode(file, key);
    },

    clearCache() {
      cache.clear();
      cacheBytes = 0;
    },

    /* true si ya está cargada esa canción con esa velocidad */
    has(newUrl, rate = 1) {
      return url === newUrl && currentRate === rate;
    },

    get src() {
      return url;
    },
    get paused() {
      return useElement ? element.paused : paused;
    },
    get seeking() {
      return useElement ? element.seeking : false;
    },
    get duration() {
      if (useElement) return element.duration;
      return buffer ? buffer.duration : NaN;
    },
    get loop() {
      return loop;
    },
    set loop(value) {
      const pos = position();
      loop = Boolean(value);
      element.loop = loop;
      if (source) {
        offset = pos;
        startedAt = getContext().currentTime;
        source.loop = loop;
      }
    },
    get currentTime() {
      return useElement ? element.currentTime : position();
    },
    set currentTime(value) {
      if (useElement) {
        element.currentTime = value;
        return;
      }
      offset = Math.max(0, value);
      if (buffer) offset = Math.min(offset, buffer.duration);
      if (source) startSource();
      if (buffer) on.timeupdate();
    },

    play() {
      if (useElement) return playElement();
      if (!url) return Promise.resolve();
      if (paused) {
        paused = false;
        on.play();
      }
      return source ? Promise.resolve() : startWhenReady();
    },

    pause() {
      if (useElement) {
        element.pause();
        return;
      }
      if (paused) return;
      offset = position();
      paused = true;
      playToken++;
      stopSource();
      stopTimer();
      on.pause();
    },

    /* Cambia el <audio> de respaldo por uno nuevo, conservando la canción y la
       posición. Se usa al reconstruir el contexto de audio: un <audio> que ya
       se conectó a un contexto no se puede conectar a otro. Deja en pausa. */
    rebind(newElement) {
      const wasElement = useElement;
      const wasPlaying = !player.paused;
      const pos = player.currentTime;
      player.pause();
      if (wasElement && wasPlaying) on.pause(); // el evento del viejo ya no llega
      unbindElement(element);
      element = newElement;
      bindElement(element);
      element.loop = loop;
      if (wasElement && url) {
        element.src = url;
        element.playbackRate = currentRate;
        if (pos > 0) element.currentTime = pos;
      }
    },

    dispose() {
      token++;
      player.pause();
      element.pause();
      player.clearCache();
    }
  };

  const handlers = [
    "play",
    "pause",
    "ended",
    "timeupdate",
    "loadedmetadata"
  ].map(name => [
    name,
    () => {
      if (useElement) on[name]();
    }
  ]);

  function bindElement(el) {
    for (const [name, handler] of handlers) el.addEventListener(name, handler);
  }

  function unbindElement(el) {
    for (const [name, handler] of handlers)
      el.removeEventListener(name, handler);
  }

  bindElement(element);

  return player;
}
