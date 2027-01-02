<template>
  <div class="pick" role="status">
    <strong :style="{ color: items.length ? '#ff9f1c' : '#35d0ff' }">
      {{ busy ? "Abriendo…" : `Toca el botón de la canción ${items.length ? "B (naranja)" : "A (azul)"}` }}
    </strong>
    <span v-if="items.length">A: {{ items[0].taper.name }}</span>
    <span v-if="error" role="alert" style="color: #ff8a8a">{{ error }}</span>
    <div>
      <label>
        Importar
        <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus"
          :disabled="busy" @change="add" />
      </label>
      <button v-if="items.length" :disabled="busy" @click="$emit('undo')">Cambiar A</button>
      <button @click="$emit('close')">Cancelar</button>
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
.pick { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 2500; width: min(520px, calc(100% - 16px)); display: grid; gap: 6px; justify-items: center; text-align: center; padding: 12px; border: 2px solid #4a5568; border-radius: 12px; background: #14181f; color: #fff; }
div { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
label, button { display: inline-flex; align-items: center; min-height: 40px; padding: 4px 16px; font: inherit; background: #262d38; color: #fff; border: 1px solid #4a5568; border-radius: 6px; cursor: pointer; }
label { position: relative; }
input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
</style>
