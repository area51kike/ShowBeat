<template>
  <div class="palette">
    <div class="palette-row">
      <button
        v-for="c in BASE_COLORS"
        :key="c"
        type="button"
        class="sw"
        :class="{ selected: isSelected(c), none: c === '#ffffff' }"
        :style="{ backgroundColor: c }"
        :title="c === '#ffffff' ? 'Sin color (predeterminado)' : c"
        :aria-label="c === '#ffffff' ? 'Sin color' : `Color ${c}`"
        @click="pick(c)"
      >
        <q-icon v-if="c === '#ffffff'" name="block" class="sw-none-icon" />
      </button>
      <label class="sw sw-custom" title="Otro color" aria-label="Otro color">
        <input
          type="color"
          :value="safeValue"
          @input="pick($event.target.value)"
        />
      </label>
    </div>

    <div v-if="recent.length" class="palette-row palette-recent">
      <span class="palette-label">Recientes</span>
      <button
        v-for="c in recent"
        :key="`recent-${c}`"
        type="button"
        class="sw"
        :class="{ selected: isSelected(c) }"
        :style="{ backgroundColor: c }"
        :title="c"
        :aria-label="`Color reciente ${c}`"
        @click="pick(c)"
      ></button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { BASE_COLORS } from "../services/themes";

const props = defineProps({
  modelValue: { type: String, default: "#ffffff" },
  recent: { type: Array, default: () => [] }
});
const emit = defineEmits(["update:modelValue"]);

const norm = c => String(c || "").toLowerCase();
const isSelected = c => norm(c) === norm(props.modelValue);
const safeValue = computed(() =>
  /^#[0-9a-f]{6}$/i.test(props.modelValue) ? props.modelValue : "#ffffff"
);

function pick(color) {
  emit("update:modelValue", norm(color));
}
</script>

<style scoped>
.palette {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.palette-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.palette-label {
  font-size: 0.8rem;
  font-weight: 700;
  opacity: 0.75;
}
.sw {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 2px solid rgba(128, 128, 128, 0.55);
  border-radius: 50%;
  cursor: pointer;
  overflow: hidden;
}
.sw.selected {
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 5px #14201f;
}
.sw-none-icon {
  color: #94a3b8;
  font-size: 1.2rem;
}
.sw-custom {
  background: conic-gradient(
    #ef4444,
    #facc15,
    #22c55e,
    #06b6d4,
    #6366f1,
    #d946ef,
    #ef4444
  );
}
.sw-custom input {
  position: absolute;
  inset: -6px;
  width: 44px;
  height: 44px;
  opacity: 0;
  cursor: pointer;
}
</style>
