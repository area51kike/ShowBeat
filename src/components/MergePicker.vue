<template>
  <div class="pick" role="status">
    <b :style="{ background: items.length ? '#ff9f1c' : '#35d0ff' }">
      {{ items.length ? "B" : "A" }}
    </b>
    <strong>{{ busy ? "Abriendo…" : "Toca una canción" }}</strong>
    <span v-if="items.length" class="chosen">A: {{ items[0].taper.name }}</span>
    <span v-if="error" role="alert" style="color: #ff8a8a">{{ error }}</span>
    <div>
      <label title="Importar archivo">
        <q-icon name="upload_file" /> Archivo
        <input
          type="file"
          aria-label="Importar archivo"
          accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus"
          :disabled="busy"
          @change="add"
        />
      </label>
      <button
        v-if="items.length"
        :disabled="busy"
        title="Cambiar A"
        aria-label="Cambiar A"
        @click="$emit('undo')"
        ><q-icon name="undo"
      /></button>
      <button title="Cancelar" aria-label="Cancelar" @click="$emit('close')">
        <q-icon name="close" />
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  items: { type: Array, required: true },
  busy: Boolean,
  error: { type: String, default: "" }
});
const emit = defineEmits(["close", "undo", "choose"]);

function add(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  emit("choose", { taper: { name: file.name.replace(/\.[^/.]+$/, "") }, file });
}
</script>

<style scoped>
/* Barra de una sola línea encima de la barra de arriba: no tapa los botones */
.pick {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 42px;
  padding: 0 max(8px, env(safe-area-inset-right)) 0
    max(8px, env(safe-area-inset-left));
  box-sizing: content-box;
  padding-top: env(safe-area-inset-top);
  background: #14181f;
  border-bottom: 2px solid #4a5568;
  color: #fff;
  white-space: nowrap;
}
strong,
span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
b {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #14181f;
}
span {
  flex: 0 1 auto;
  font-size: 0.85rem;
}
div {
  display: flex;
  flex: none;
  gap: 8px;
}
label,
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 40px;
  min-height: 32px;
  padding: 2px 12px;
  font: inherit;
  background: #262d38;
  color: #fff;
  border: 1px solid #4a5568;
  border-radius: 6px;
  cursor: pointer;
}
label {
  position: relative;
}
input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

/* Vertical y angosto (iPad en Split View): dos líneas para que quepa */
@media (max-width: 599px) {
  .pick {
    flex-wrap: wrap;
    height: auto;
    padding-block: 4px;
    gap: 4px 8px;
  }
}
</style>
