<template>
  <div
    class="merge"
    role="dialog"
    aria-modal="true"
    aria-label="Unir canciones"
  >
    <div class="panel">
      <header>
        <h2><q-icon name="join_full" /> Unir</h2>
        <div class="row">
          <button class="primary" :disabled="slot < 0 || saving" @click="save">
            <q-icon name="check" /> {{ saving ? "Guardando…" : "Guardar" }}
          </button>
          <button
            class="icon"
            title="Cerrar"
            aria-label="Cerrar"
            @click="close"
          >
            <q-icon name="close" />
          </button>
        </div>
      </header>

      <div class="stage">
        <div class="wave">
          <canvas
            ref="canvas"
            width="900"
            height="220"
            @pointerdown="down"
            @pointermove="move"
            @pointerup="up"
            @pointercancel="up"
          />
          <div class="head" :style="{ left: `${(pos / total) * 100}%` }" />
        </div>
        <input
          type="range"
          aria-label="Posición en la mezcla"
          min="0"
          step="0.05"
          :max="total"
          :value="pos"
          @input="seek(+$event.target.value)"
        />
        <div class="transport">
          <button
            class="icon"
            title="Atrasar 5 segundos"
            aria-label="Atrasar 5 segundos"
            @click="seek(pos - 5)"
            ><q-icon name="replay_5"
          /></button>
          <button
            class="play"
            :aria-label="playing ? 'Pausa' : 'Escuchar'"
            @click="toggle"
          >
            <q-icon :name="playing ? 'pause' : 'play_arrow'" />
          </button>
          <button
            class="icon"
            title="Adelantar 5 segundos"
            aria-label="Adelantar 5 segundos"
            @click="seek(pos + 5)"
            ><q-icon name="forward_5"
          /></button>
          <button
            title="Escuchar desde poco antes del cruce"
            @click="hearCross"
          >
            <q-icon name="hearing" /> Cruce
          </button>
          <span class="time">{{ clock(pos) }} / {{ clock(total) }}</span>
        </div>
      </div>

      <div class="options">
        <section
          v-for="(t, i) in parts"
          :key="i"
          class="track"
          :style="{ '--c': COLORS[i] }"
        >
          <div class="track-head">
            <b>{{ i ? "B" : "A" }}</b>
            <span>{{ t.name }}</span>
            <small>{{ len(t).toFixed(1) }} s</small>
          </div>
          <div class="tools">
            <button title="Empieza aquí" @click="cutHere(i, 'start')">
              <q-icon name="first_page" />Inicio
            </button>
            <button title="Termina aquí" @click="cutHere(i, 'end')">
              <q-icon name="last_page" />Fin
            </button>
            <button
              v-if="i"
              title="B entra aquí"
              @click="offset = clamp(pos, 0, lenA)"
            >
              <q-icon name="login" />Entra
            </button>
            <button title="Quitar recorte" @click="restore(i)">
              <q-icon name="restart_alt" />Todo
            </button>
          </div>
        </section>

        <h3>Cruce</h3>
        <div class="modes">
          <button
            v-for="m in MODES"
            :key="m.value"
            :class="{ on: mode === m.value }"
            :aria-pressed="mode === m.value"
            @click="mode = m.value"
          >
            <q-icon :name="m.icon" />{{ m.label }}
          </button>
        </div>
        <label v-if="mode === 'alt'" class="inline">
          Cada {{ step }} s
          <input
            v-model.number="step"
            type="range"
            min="0.5"
            max="16"
            step="0.5"
          />
        </label>

        <h3>Guardar en</h3>
        <input
          v-model="name"
          type="text"
          aria-label="Nombre"
          placeholder="Nombre"
        />
        <select
          v-model.number="desk"
          aria-label="Hoja"
          @change="slot = firstFree()"
        >
          <option v-for="(d, i) in desks" :key="i" :value="i">{{
            d.label
          }}</option>
        </select>
        <div class="slots" role="group" aria-label="Botón">
          <button
            v-for="n in 16"
            :key="n"
            :class="{ on: slot === n - 1 }"
            :aria-pressed="slot === n - 1"
            :aria-label="`Botón ${n}`"
            :disabled="desks[desk].used.includes(n - 1)"
            @click="slot = n - 1"
          >
            {{ n }}
          </button>
        </div>
      </div>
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
const MODES = [
  { value: "fade", label: "Suave", icon: "trending_down" },
  { value: "both", label: "Juntas", icon: "layers" },
  { value: "alt", label: "Turnos", icon: "swap_horiz" }
];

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
  // zona donde las dos suenan a la vez
  const from0 = Math.max(startOf(0), startOf(1));
  const to0 = Math.min(
    startOf(0) + lenA.value,
    startOf(1) + len(parts.value[1])
  );
  if (to0 > from0) {
    c.fillStyle = "rgba(255, 255, 255, 0.14)";
    c.fillRect(from0 * px, 20, (to0 - from0) * px, 200);
  }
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
    for (const x of [x0, x0 + w - 14]) {
      c.fillStyle = "#fff";
      c.fillRect(x, 24 + i * 100, 14, 92);
      c.fillStyle = "#14181f";
      c.fillRect(x + 4, 56 + i * 100, 2, 28);
      c.fillRect(x + 8, 56 + i * 100, 2, 28);
    }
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
    type,
    i,
    x,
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

watch(
  [parts, offset, mode, step],
  () => {
    stop();
    cache = null;
    pos.value = Math.min(pos.value, total.value);
    draw();
  },
  { deep: true }
);
onMounted(draw);
onBeforeUnmount(stop);
</script>

<style scoped>
.merge {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  overflow-y: auto;
  padding: max(8px, env(safe-area-inset-top))
    max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom))
    max(8px, env(safe-area-inset-left));
  background: rgba(0, 0, 0, 0.85);
}
.panel {
  width: 100%;
  max-width: 720px;
  height: max-content;
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  padding: 12px;
  border-radius: 16px;
  background: #14181f;
  color: #fff;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
h2,
h3 {
  margin: 0;
  line-height: 1.3;
  letter-spacing: normal;
}
h2 {
  font-size: 1.2rem;
  font-weight: 700;
}
h3 {
  margin-top: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  opacity: 0.6;
}
.stage,
.options {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 8px;
  min-width: 0;
}
.wave {
  position: relative;
}
.head {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #ff3b5c;
  pointer-events: none;
}
canvas {
  display: block;
  width: 100%;
  height: clamp(140px, 36dvh, 260px);
  border-radius: 8px;
  background: #090b0f;
  touch-action: none;
  cursor: ew-resize;
}
.row,
.transport {
  display: flex;
  align-items: center;
  gap: 8px;
}
.transport {
  flex-wrap: wrap;
  justify-content: center;
}
.time {
  font-variant-numeric: tabular-nums;
  opacity: 0.7;
}
button,
input,
select {
  font: inherit;
  min-width: 0;
  min-height: 40px;
}
button,
select,
input[type="text"] {
  background: #262d38;
  color: #fff;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 4px 12px;
}
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
}
button .q-icon {
  font-size: 1.35em;
}
button.icon {
  width: 40px;
  padding: 0;
}
button.play {
  width: 52px;
  height: 52px;
  padding: 0;
  border-radius: 50%;
  background: #fff;
  color: #14181f;
  font-size: 1.3rem;
}
button.primary,
.slots button.on,
.modes button.on {
  background: #f5b73b;
  color: #14181f;
  font-weight: 700;
}
button:disabled {
  opacity: 0.25;
  cursor: default;
}
.track {
  display: grid;
  gap: 6px;
  padding: 8px;
  border-radius: 12px;
  border-left: 5px solid var(--c);
  background: #1c222c;
}
.track-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.track-head b {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c);
  color: #14181f;
}
.track-head span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.track-head small {
  opacity: 0.6;
}
.tools,
.modes {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 6px;
}
.tools button,
.modes button {
  flex-direction: column;
  gap: 0;
  padding: 4px;
  font-size: 0.8rem;
  line-height: 1.3;
}
.inline {
  display: flex;
  align-items: center;
  gap: 8px;
}
.inline input {
  flex: 1;
}
.slots {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

/* Pantallas anchas (celular e iPad acostados, PC): onda a la izquierda
   siempre visible y opciones a la derecha con su propio desplazamiento */
@media (min-width: 640px) and (orientation: landscape) {
  .merge {
    overflow: hidden;
  }
  .panel {
    max-width: 1100px;
    height: auto;
    max-height: 100%;
    grid-template-columns: minmax(0, 3fr) minmax(250px, 2fr);
    grid-template-rows: auto minmax(0, 1fr);
  }
  header {
    grid-column: 1 / -1;
  }
  .stage,
  .options {
    min-height: 0;
    overflow-y: auto;
  }
  .options {
    overscroll-behavior: contain;
    padding-right: 4px;
  }
}

/* Poca altura (celular acostado) */
@media (max-height: 560px) {
  .panel {
    gap: 6px;
    padding: 8px;
  }
  h2 {
    font-size: 1rem;
  }
  .stage {
    gap: 4px;
  }
  canvas {
    height: clamp(120px, 44dvh, 210px);
  }
}
</style>
