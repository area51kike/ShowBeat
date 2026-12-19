<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="tour-root"
      role="dialog"
      aria-modal="true"
      :aria-label="current?.title || 'Tutorial'"
    >
      <!-- Tapa la app: mientras dura el tour no se toca nada por error -->
      <div class="tour-blocker" @click.stop @pointerdown.stop></div>

      <!-- Foco: un recuadro con sombra enorme oscurece todo lo demás -->
      <div v-if="hole" class="tour-hole" :style="holeStyle"></div>
      <div v-else class="tour-dim"></div>

      <div
        ref="cardRef"
        class="tour-card"
        :class="{ centered: !hole }"
        :style="cardStyle"
      >
        <div class="tour-count"> {{ index + 1 }} / {{ steps.length }} </div>
        <h3 class="tour-title">{{ current?.title }}</h3>
        <p class="tour-text" aria-live="polite">{{ current?.text }}</p>

        <div class="tour-dots" aria-hidden="true">
          <i
            v-for="(s, i) in steps"
            :key="i"
            :class="{ on: i === index, done: i < index }"
          ></i>
        </div>

        <div class="tour-actions">
          <button type="button" class="tour-btn ghost" @click="close('skip')">
            {{ isLast ? "Cerrar" : "Saltar" }}
          </button>
          <span class="tour-spacer"></span>
          <button v-if="index > 0" type="button" class="tour-btn" @click="prev">
            Anterior
          </button>
          <button
            ref="nextBtnRef"
            type="button"
            class="tour-btn primary"
            @click="next"
          >
            {{ isLast ? "¡Listo!" : "Siguiente" }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
// Tour guiado sin dependencias.
// steps: [{ title, text, target?, placement?, before?, delay? }]
//   target    selector CSS del elemento a resaltar (sin target = tarjeta centrada)
//   placement "auto" | "top" | "bottom" | "left" | "right" (lado preferido)
//   before    función (puede ser async) que se ejecuta antes de mostrar el
//             paso, por ejemplo para cambiar de pantalla
//   delay     milisegundos extra de espera después de before (por defecto 150)
import { ref, computed, watch, nextTick, onBeforeUnmount } from "vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  steps: { type: Array, default: () => [] }
});
const emit = defineEmits(["update:modelValue", "close"]);

const index = ref(0);
const hole = ref(null); // { top, left, width, height } del elemento resaltado
const cardPos = ref({ top: 0, left: 0 });
const cardRef = ref(null);
const nextBtnRef = ref(null);

const GAP = 14; // separación entre el foco y la tarjeta
const MARGIN = 12; // margen mínimo con el borde de la pantalla
const PAD = 6; // aire alrededor del elemento resaltado

let runToken = 0;
let targetEl = null;
let settleTimer = null;

const current = computed(() => props.steps[index.value] || null);
const isLast = computed(() => index.value >= props.steps.length - 1);

const holeStyle = computed(() => ({
  top: `${hole.value.top}px`,
  left: `${hole.value.left}px`,
  width: `${hole.value.width}px`,
  height: `${hole.value.height}px`
}));

const cardStyle = computed(() =>
  hole.value
    ? { top: `${cardPos.value.top}px`, left: `${cardPos.value.left}px` }
    : {}
);

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// Primer elemento visible que coincide con el selector
function findTarget(selector) {
  if (!selector) return null;
  let list;
  try {
    list = document.querySelectorAll(selector);
  } catch {
    return null;
  }
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function measureHole() {
  if (!targetEl || !targetEl.isConnected) {
    hole.value = null;
    return;
  }
  const r = targetEl.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) {
    hole.value = null;
    return;
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(0, r.top - PAD);
  const left = Math.max(0, r.left - PAD);
  const right = Math.min(vw, r.right + PAD);
  const bottom = Math.min(vh, r.bottom + PAD);
  hole.value = {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top)
  };
}

function placeCard() {
  const card = cardRef.value;
  const h = hole.value;
  if (!card || !h) return;
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const space = {
    bottom: vh - (h.top + h.height) - GAP - MARGIN,
    top: h.top - GAP - MARGIN,
    right: vw - (h.left + h.width) - GAP - MARGIN,
    left: h.left - GAP - MARGIN
  };
  const pref = current.value?.placement || "auto";
  const order = ["bottom", "top", "right", "left"];
  if (pref !== "auto")
    (order.splice(order.indexOf(pref), 1), order.unshift(pref));

  const clampX = x => Math.min(Math.max(MARGIN, x), vw - cw - MARGIN);
  const clampY = y => Math.min(Math.max(MARGIN, y), vh - ch - MARGIN);
  const centerX = h.left + h.width / 2 - cw / 2;
  const centerY = h.top + h.height / 2 - ch / 2;

  for (const side of order) {
    if (side === "bottom" && space.bottom >= ch) {
      cardPos.value = { top: h.top + h.height + GAP, left: clampX(centerX) };
      return;
    }
    if (side === "top" && space.top >= ch) {
      cardPos.value = { top: h.top - GAP - ch, left: clampX(centerX) };
      return;
    }
    if (side === "right" && space.right >= cw) {
      cardPos.value = { top: clampY(centerY), left: h.left + h.width + GAP };
      return;
    }
    if (side === "left" && space.left >= cw) {
      cardPos.value = { top: clampY(centerY), left: h.left - GAP - cw };
      return;
    }
  }
  // El elemento ocupa casi toda la pantalla: la tarjeta se ancla arriba o abajo
  const inTopHalf = h.top + h.height / 2 < vh / 2;
  cardPos.value = {
    top: inTopHalf ? vh - ch - MARGIN : MARGIN,
    left: clampX(centerX)
  };
}

async function reflow() {
  measureHole();
  await nextTick();
  placeCard();
}

async function showStep(i) {
  const token = ++runToken;
  clearTimeout(settleTimer);
  index.value = i;
  const step = props.steps[i];
  if (!step) return;

  if (typeof step.before === "function") {
    try {
      await step.before();
    } catch {
      // un paso que falla no debe romper el recorrido
    }
    if (token !== runToken) return;
  }
  await nextTick();
  await wait(step.delay ?? 150);
  if (token !== runToken) return;

  // Espera (hasta ~1 s) a que el elemento exista y esté visible
  targetEl = null;
  if (step.target) {
    const t0 = performance.now();
    while (performance.now() - t0 < 1000) {
      targetEl = findTarget(step.target);
      if (targetEl) break;
      await wait(60);
      if (token !== runToken) return;
    }
  }

  // Si queda fuera de la pantalla, se acerca
  if (targetEl) {
    const r = targetEl.getBoundingClientRect();
    if (
      r.bottom < 0 ||
      r.top > window.innerHeight ||
      r.right < 0 ||
      r.left > window.innerWidth
    ) {
      targetEl.scrollIntoView({ block: "nearest", inline: "nearest" });
      await wait(120);
      if (token !== runToken) return;
    }
  }

  await reflow();
  if (token !== runToken) return;
  nextBtnRef.value?.focus({ preventScroll: true });
  // Segunda medición: por si había una animación de pantalla en curso
  settleTimer = setTimeout(() => {
    if (token === runToken) void reflow();
  }, 350);
}

function next() {
  if (isLast.value) {
    close("finish");
    return;
  }
  void showStep(index.value + 1);
}

function prev() {
  if (index.value > 0) void showStep(index.value - 1);
}

function close(reason) {
  runToken++;
  clearTimeout(settleTimer);
  targetEl = null;
  hole.value = null;
  emit("update:modelValue", false);
  emit("close", reason);
}

function onKeydown(e) {
  if (!props.modelValue) return;
  if (e.key === "Escape") {
    e.preventDefault();
    close("skip");
  } else if (e.key === "ArrowRight" || e.key === "Enter") {
    e.preventDefault();
    next();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    prev();
  }
}

function onResize() {
  if (props.modelValue) void reflow();
}

watch(
  () => props.modelValue,
  open => {
    if (open) {
      window.addEventListener("keydown", onKeydown, true);
      window.addEventListener("resize", onResize);
      window.addEventListener("orientationchange", onResize);
      void showStep(0);
    } else {
      runToken++;
      clearTimeout(settleTimer);
      window.removeEventListener("keydown", onKeydown, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  runToken++;
  clearTimeout(settleTimer);
  window.removeEventListener("keydown", onKeydown, true);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("orientationchange", onResize);
});
</script>

<style scoped>
.tour-root {
  position: fixed;
  inset: 0;
  z-index: 6000;
}
.tour-blocker {
  position: absolute;
  inset: 0;
  touch-action: none;
}
.tour-dim {
  position: absolute;
  inset: 0;
  background: rgba(3, 18, 18, 0.8);
  pointer-events: none;
}
.tour-hole {
  position: absolute;
  box-sizing: border-box;
  border: 2px solid var(--sb-gold, #f4b63f);
  border-radius: 12px;
  box-shadow: 0 0 0 100vmax rgba(3, 18, 18, 0.8);
  pointer-events: none;
  transition:
    top 0.25s ease,
    left 0.25s ease,
    width 0.25s ease,
    height 0.25s ease;
}
.tour-card {
  position: absolute;
  box-sizing: border-box;
  width: min(340px, calc(100vw - 24px));
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  padding: 16px 16px 14px;
  border-radius: 14px;
  background: var(--sb-ivory, #f7f4ea);
  color: var(--sb-ink, #14201f);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5);
  font-family: var(--sb-body, system-ui, sans-serif);
  user-select: none;
  -webkit-user-select: none;
  transition:
    top 0.25s ease,
    left 0.25s ease;
}
.tour-card.centered {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: none;
}
.tour-count {
  margin-bottom: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  opacity: 0.6;
}
.tour-title {
  margin: 0 0 6px;
  font: 800 1.15rem/1.2 var(--sb-display, system-ui, sans-serif);
}
.tour-text {
  margin: 0 0 12px;
  font-size: 0.92rem;
  line-height: 1.45;
  white-space: pre-line;
}
.tour-dots {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 12px;
}
.tour-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(20, 32, 31, 0.2);
}
.tour-dots i.done {
  background: rgba(20, 32, 31, 0.5);
}
.tour-dots i.on {
  width: 18px;
  border-radius: 4px;
  background: var(--sb-gold, #f4b63f);
}
.tour-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.tour-spacer {
  flex: 1;
}
.tour-btn {
  height: 40px;
  padding: 0 14px;
  border: 1px solid rgba(20, 32, 31, 0.25);
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: 700 0.88rem var(--sb-body, system-ui, sans-serif);
  cursor: pointer;
}
.tour-btn.ghost {
  border-color: transparent;
  opacity: 0.7;
}
.tour-btn.primary {
  border-color: var(--sb-gold, #f4b63f);
  background: var(--sb-gold, #f4b63f);
  color: var(--sb-ink, #14201f);
}
.tour-btn:active {
  transform: translateY(1px);
}
</style>
