<template>
  <div class="merge" role="dialog" aria-modal="true" aria-label="Unir canciones">
    <div class="panel">
      <header>
        <h2>Unir canciones</h2>
        <button @click="close">Cerrar</button>
      </header>

      <div class="wave">
        <canvas ref="canvas" width="900" height="220" @pointerdown="down"
          @pointermove="move" @pointerup="up" @pointercancel="up" />
        <div class="head" :style="{ left: `${(pos / total) * 100}%` }" />
      </div>
      <input type="range" aria-label="Posición en la mezcla" min="0" step="0.05"
        :max="total" :value="pos" @input="seek(+$event.target.value)" />
      <div class="row">
        <button @click="toggle">{{ playing ? "⏸ Pausa" : "▶ Escuchar" }}</button>
        <button @click="seek(pos - 5)">−5 s</button>
        <button @click="seek(pos + 5)">+5 s</button>
        <button title="Escuchar desde poco antes del cruce" @click="hearCross">Oír el cruce</button>
        <span>{{ clock(pos) }} / {{ clock(total) }}</span>
      </div>
      <p>
        Arrastra los bordes blancos para recortar y el centro naranja para mover B.
        Toca la franja de arriba para saltar a un punto.
      </p>

      <fieldset v-for="(t, i) in parts" :key="i" :style="{ borderColor: COLORS[i] }">
        <legend :style="{ color: COLORS[i] }">{{ i ? "B" : "A" }}: {{ t.name }}</legend>
        <div class="row">
          <button @click="cutHere(i, 'start')">Empieza aquí</button>
          <button @click="cutHere(i, 'end')">Termina aquí</button>
          <button v-if="i" @click="offset = clamp(pos, 0, lenA)">B entra aquí</button>
          <button @click="restore(i)">Quitar recorte</button>
          <span>{{ len(t).toFixed(1) }} s</span>
        </div>
      </fieldset>

      <label>
        Cuando se cruzan
        <select v-model="mode">
          <option value="fade">Fundido suave</option>
          <option value="both">Suenan juntas</option>
          <option value="alt">Entrelazadas (se turnan)</option>
        </select>
      </label>
      <label v-if="mode === 'alt'">
        Cambiar cada {{ step }} s
        <input v-model.number="step" type="range" min="0.5" max="16" step="0.5" />
      </label>

      <label>Nombre <input v-model="name" type="text" /></label>
      <label>
        Guardar en
        <select v-model.number="desk" @change="slot = firstFree()">
          <option v-for="(d, i) in desks" :key="i" :value="i">{{ d.label }}</option>
        </select>
      </label>
      <label>
        Botón
        <select v-model.number="slot">
          <option v-for="n in 16" :key="n" :value="n - 1"
            :disabled="desks[desk].used.includes(n - 1)">
            {{ n }}{{ desks[desk].used.includes(n - 1) ? " (ocupado)" : "" }}
          </option>
        </select>
      </label>

      <footer>
        <button :disabled="slot < 0 || saving" @click="save">
          {{ saving ? "Guardando…" : "Guardar" }}
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { MIX_SEC, renderBuffer, renderMix } from "../services/automix";

const props = defineProps({
  tracks: { type: Array, required: true },
  desks: { type: Array, required: true },
  current: { type: Number, default: 0 },
  context: { type: Object, required: true }
});
const emit = defineEmits(["close", "save"]);
const COLORS = ["#35d0ff", "#ff9f1c"];

const parts = ref(props.tracks.map(t => ({ ...t })));
const len = t => (t.end - t.start) / t.rate;
const lenA = computed(() => len(parts.value[0]));
const offset = ref(Math.max(0, lenA.value - MIX_SEC));
const mode = ref("fade");
const step = ref(4);
const name = ref(`${props.tracks[0].name} + ${props.tracks[1].name}`);
const desk = ref(props.current);
const firstFree = () => {
  for (let i = 0; i < 16; i++)
    if (!props.desks[desk.value].used.includes(i)) return i;
  return -1;
};
const slot = ref(firstFree());
const saving = ref(false);
const playing = ref(false);
const canvas = ref(null);
let source = null;
let frame = 0;
let startedAt = 0;
let token = 0;
let cache = null; // mezcla ya calculada, para saltar sin esperar
let dragging = null;
const pos = ref(0);

const opts = () => ({
  offset: Math.min(offset.value, lenA.value),
  mode: mode.value,
  step: step.value
});
const total = computed(() =>
  Math.max(lenA.value, opts().offset + len(parts.value[1]))
);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const clock = s =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Durante un arrastre la escala se congela para que la onda no salte
const view = () => dragging?.view || { span: total.value, shift: 0 };
const startOf = i => (i ? opts().offset : 0) + view().shift;

// Regla arriba, A en medio y B abajo, sobre la misma línea de tiempo
function draw() {
  const c = canvas.value.getContext("2d");
  const px = 900 / view().span;
  c.clearRect(0, 0, 900, 220);
  c.fillStyle = "#262d38";
  c.fillRect(0, 0, 900, 20);
  parts.value.forEach((t, i) => {
    const data = t.buffer.getChannelData(0);
    const x0 = startOf(i) * px;
    const w = Math.max(1, Math.round(len(t) * px));
    const from = t.start * t.buffer.sampleRate;
    const size = ((t.end - t.start) * t.buffer.sampleRate) / w;
    c.fillStyle = COLORS[i];
    for (let x = 0; x < w; x++) {
      let max = 0;
      const first = Math.floor(from + x * size);
      for (let s = first; s < first + size && s < data.length; s += 32)
        max = Math.max(max, Math.abs(data[s]));
      const h = Math.max(1, max * 90);
      c.fillRect(x0 + x, 70 + i * 100 - h / 2, 1, h);
    }
    c.fillStyle = "#fff";
    for (const x of [x0, x0 + w - 6]) c.fillRect(x, 22 + i * 100, 6, 96);
  });
}

function point(e) {
  const r = canvas.value.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * view().span,
    y: ((e.clientY - r.top) / r.height) * 220,
    grab: (18 / r.width) * view().span
  };
}

function down(e) {
  const { x, y, grab } = point(e);
  canvas.value.setPointerCapture(e.pointerId);
  if (y < 20) {
    dragging = { type: "seek" };
    return seek(x);
  }
  const i = y < 120 ? 0 : 1;
  const t = parts.value[i];
  const left = startOf(i);
  let type = null;
  if (Math.abs(x - left) < grab) type = "start";
  else if (Math.abs(x - left - len(t)) < grab) type = "end";
  else if (i && x > left && x < left + len(t)) type = "move";
  if (!type) return;
  stop();
  dragging = {
    type, i, x,
    t: { start: t.start, end: t.end },
    offset: opts().offset,
    view: { span: total.value, shift: 0 }
  };
}

function move(e) {
  if (!dragging) return;
  const { x } = point(e);
  const d = dragging;
  if (d.type === "seek") return seek(x);
  const t = parts.value[d.i];
  const delta = x - d.x;
  if (d.type === "move") offset.value = clamp(d.offset + delta, 0, lenA.value);
  if (d.type === "end")
    t.end = clamp(d.t.end + delta * t.rate, t.start + 1, t.buffer.duration);
  if (d.type === "start") {
    t.start = clamp(d.t.start + delta * t.rate, 0, t.end - 1);
    const moved = (t.start - d.t.start) / t.rate;
    // el resto del audio se queda en su sitio respecto a la otra canción
    if (d.i) offset.value = clamp(d.offset + moved, 0, lenA.value);
    else {
      offset.value = clamp(d.offset - moved, 0, lenA.value);
      d.view.shift = moved;
    }
  }
}

function up() {
  dragging = null;
  draw();
}

// Recorta en el punto donde está la barra
function cutHere(i, edge) {
  const t = parts.value[i];
  const at = t.start + (pos.value - (i ? opts().offset : 0)) * t.rate;
  if (edge === "end") t.end = clamp(at, t.start + 1, t.buffer.duration);
  else {
    const old = t.start;
    t.start = clamp(at, 0, t.end - 1);
    const moved = (t.start - old) / t.rate;
    offset.value = clamp(offset.value + (i ? moved : -moved), 0, lenA.value);
    if (!i) pos.value = 0;
  }
}

function restore(i) {
  const t = parts.value[i];
  t.start = 0;
  t.end = t.buffer.duration;
}

function halt() {
  token++;
  cancelAnimationFrame(frame);
  source?.stop();
  source = null;
}

function stop() {
  halt();
  playing.value = false;
}

async function play() {
  halt();
  playing.value = true;
  const mine = token;
  const ctx = props.context;
  void ctx.resume();
  const buffer = cache || (await renderBuffer(...parts.value, opts()));
  if (mine !== token) return;
  cache = buffer;
  if (pos.value >= buffer.duration - 0.05) pos.value = 0;
  source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(0, pos.value);
  startedAt = ctx.currentTime - pos.value;
  const tick = () => {
    pos.value = Math.min(ctx.currentTime - startedAt, buffer.duration);
    if (pos.value >= buffer.duration) stop();
    else frame = requestAnimationFrame(tick);
  };
  tick();
}

const toggle = () => (playing.value ? stop() : play());

function seek(sec) {
  pos.value = clamp(sec, 0, total.value);
  if (playing.value) void play();
}

function hearCross() {
  pos.value = Math.max(0, opts().offset - 3);
  void play();
}

function close() {
  stop();
  emit("close");
}

async function save() {
  stop();
  saving.value = true;
  try {
    const title = name.value.trim() || "Unión";
    const file = await renderMix(...parts.value, opts(), title);
    emit("save", { file, name: title, desk: desk.value, slot: slot.value });
  } finally {
    saving.value = false;
  }
}

watch([parts, offset, mode, step], () => {
  stop();
  cache = null;
  pos.value = Math.min(pos.value, total.value);
  draw();
}, { deep: true });
onMounted(draw);
onBeforeUnmount(stop);
</script>

<style scoped>
.merge { position: fixed; inset: 0; z-index: 3000; overflow-y: auto; padding: 16px; background: rgba(0, 0, 0, 0.85); }
.panel { max-width: 900px; margin: auto; display: grid; gap: 12px; padding: 16px; border-radius: 12px; background: #14181f; color: #fff; }
header, footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
h2 { margin: 0; font-size: 1.2rem; line-height: 1.3; }
p { margin: 0; opacity: 0.7; }
.wave { position: relative; }
.head { position: absolute; top: 0; bottom: 0; width: 2px; background: #ff3b5c; pointer-events: none; }
canvas { display: block; width: 100%; height: 220px; background: #090b0f; touch-action: none; cursor: ew-resize; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
fieldset { border: 2px solid; border-radius: 8px; min-width: 0; }
label { display: grid; gap: 4px; }
input, select, button { font: inherit; min-height: 36px; }
input[type="text"], select, button { background: #262d38; color: #fff; border: 1px solid #4a5568; border-radius: 6px; padding: 4px 12px; }
button:disabled { opacity: 0.5; }
</style>
