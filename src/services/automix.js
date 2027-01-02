/* Automix (crossfade) y unión de dos canciones */
export const MIX_SEC = 6;

// Curva de potencia constante: el volumen total no "se hunde" a mitad de mezcla
const curve = (up, level = 1) =>
  Float32Array.from({ length: 64 }, (_, i) => {
    const x = ((i / 63) * Math.PI) / 2;
    return (up ? Math.sin(x) : Math.cos(x)) * level;
  });

export const fadeInNode = (ctx, node, sec) =>
  node.gain.setValueCurveAtTime(curve(true), ctx.currentTime, sec);

// La canción que sale sigue sonando aparte mientras baja
export function playTail(ctx, out, { buffer, from, rate, level, sec }) {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.setValueCurveAtTime(curve(false, level), ctx.currentTime, sec);
  source.connect(gain);
  gain.connect(out);
  source.start(0, Math.min(from, buffer.duration));
  source.stop(ctx.currentTime + sec);
  return source;
}

/* Programa A y B en un contexto (vista previa o archivo final).
   offset: segundo de A en el que entra B. mode: fade | both | alt */
export function scheduleMix(ctx, a, b, { offset, mode, step }) {
  const len = t => (t.end - t.start) / t.rate;
  const t0 = ctx.currentTime;
  const over = Math.max(0, Math.min(len(a), offset + len(b)) - offset);
  const sources = [a, b].map((t, i) => {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const g = gain.gain;
    const at = t0 + (i ? offset : 0);
    source.buffer = t.buffer;
    source.playbackRate.value = t.rate;
    g.value = t.volume;
    if (over > 0.1 && mode === "fade")
      g.setValueCurveAtTime(curve(i === 1, t.volume), t0 + offset, over);
    if (over > 0.1 && mode === "alt") {
      // se turnan cada `step` segundos: primero A, luego B
      for (let k = 0, x = 0; x < over; k++, x += step)
        g.setTargetAtTime(k % 2 === i ? t.volume : 0, t0 + offset + x, 0.015);
      g.setTargetAtTime(t.volume, t0 + offset + over, 0.015);
    }
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(at, t.start, t.end - t.start);
    return source;
  });
  return { sources, total: Math.max(len(a), offset + len(b)) };
}

export async function renderBuffer(a, b, opts) {
  const len = t => (t.end - t.start) / t.rate;
  const sr = a.buffer.sampleRate;
  const total = Math.max(len(a), opts.offset + len(b));
  const ctx = new OfflineAudioContext(2, Math.ceil(total * sr), sr);
  scheduleMix(ctx, a, b, opts);
  return ctx.startRendering();
}

export const renderMix = async (a, b, opts, name) =>
  toWav(await renderBuffer(a, b, opts), name);

function toWav(buf, name) {
  const bytes = buf.length * 4;
  const view = new DataView(new ArrayBuffer(44 + bytes));
  const text = (pos, s) =>
    [...s].forEach((c, i) => view.setUint8(pos + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, buf.sampleRate, true);
  view.setUint32(28, buf.sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, bytes, true);
  const ch = [buf.getChannelData(0), buf.getChannelData(1)];
  for (let i = 0, p = 44; i < buf.length; i++)
    for (const data of ch) {
      view.setInt16(p, Math.max(-1, Math.min(1, data[i])) * 32767, true);
      p += 2;
    }
  return new File([view], `${name.replace(/[\\/:*?"<>|]/g, "-")}.wav`, {
    type: "audio/wav"
  });
}
