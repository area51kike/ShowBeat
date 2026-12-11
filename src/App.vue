<template>
  <router-view />
</template>

<script setup>
import { onMounted } from "vue";
import { initAutoSyncListeners, processSyncQueue } from "./services/syncEngine";

onMounted(async () => {
  initAutoSyncListeners();

  if (navigator.storage?.persist) {
    try {
      await navigator.storage.persist();
    } catch (err) {
      console.warn("No se pudo solicitar persistencia de almacenamiento:", err);
    }
  }

  if (navigator.onLine) {
    void processSyncQueue();
  }
});
</script>
