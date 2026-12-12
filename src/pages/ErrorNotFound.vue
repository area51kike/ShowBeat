<template>
  <div class="not-found">
    <div class="card" aria-hidden="true">🎩</div>
    <h1>Esta página desapareció</h1>
    <p>La dirección no existe. Vuelve a tus shows.</p>
    <q-btn
      unelevated
      no-caps
      class="back"
      icon="arrow_back"
      label="Ir al inicio"
      to="/"
    />
  </div>
</template>

<script setup lang="ts">
//
</script>

<style scoped>
.not-found {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  text-align: center;
}
.card {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 90px;
  height: 124px;
  border-radius: 12px;
  background: var(--sb-ivory);
  font-size: 3rem;
  transform: rotate(-6deg);
}
h1 {
  margin: 8px 0 0;
  font: 800 1.8rem var(--sb-display);
}
p {
  margin: 0;
  color: var(--sb-muted);
}
.back {
  background: var(--sb-gold);
  color: var(--sb-ink);
}
</style>
