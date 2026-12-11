<template>
  <q-page class="showbeat-page">
    <iframe
      :src="appUrl"
      class="showbeat-frame"
      allow="autoplay; fullscreen"
      title="ShowBeat"
    />
  </q-page>
</template>

<script setup lang="ts">
const appUrl = `${import.meta.env.BASE_URL}showbeat/index.html`;
</script>

<style scoped>
.showbeat-page {
  padding: 0;
  min-height: 100vh;
}
.showbeat-frame {
  display: block;
  width: 100%;
  height: 100vh;
  border: 0;
}
</style>
