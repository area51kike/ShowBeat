<template>
  <div class="share">
    <h3>Compartir shows</h3>
    <p v-if="message" role="status" class="msg">{{ message }}</p>

    <h4>Dar mi show a otro mago</h4>
    <div class="line">
      <select v-model="showId" aria-label="Show">
        <option value="">Elige un show</option>
        <option v-for="p in ownShows" :key="p.profile.id" :value="p.profile.id">
          {{ p.profile.name }}
        </option>
      </select>
      <label>
        Días (0 = indefinido)
        <input v-model.number="days" type="number" min="0" />
      </label>
      <button class="btn btn-gold" :disabled="busy || !showId" @click="share">
        Crear clave
      </button>
    </div>

    <div v-for="s in mine" :key="s.code" class="line item">
      <span>
        <b>{{ s.icon }} {{ s.title }}</b><br />
        <code>{{ s.code }}</code> · {{ status(s) }}
      </span>
      <span class="line">
        <input
          v-model.number="edits[s.code]"
          type="number"
          min="0"
          placeholder="días"
          aria-label="Nuevos días"
        />
        <button class="btn" :disabled="busy" @click="extend(s)">
          {{ isActive(s) ? "Cambiar plazo" : "Reactivar" }}
        </button>
        <button
          v-if="isActive(s)"
          class="btn btn-red"
          :disabled="busy"
          @click="revoke(s)"
        >
          Retirar acceso
        </button>
      </span>
    </div>

    <h4>Importar el show de otro mago</h4>
    <div class="line">
      <input
        v-model="term"
        placeholder="Nombre del mago"
        @keyup.enter="search"
      />
      <button class="btn" :disabled="busy" @click="search">Buscar</button>
    </div>
    <button
      v-for="m in mages"
      :key="m.uid"
      class="btn item"
      :class="{ 'btn-gold': mage?.uid === m.uid }"
      @click="mage = m"
    >
      {{ m.name }} · {{ titles(m) }}
    </button>
    <div v-if="mage" class="line">
      <input v-model="code" placeholder="Clave del show (XXXXX-XXXXX)" />
      <button class="btn btn-gold" :disabled="busy || !code" @click="importIt">
        Importar de {{ mage.name }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import {
  createShare,
  isActive,
  listMyShares,
  openShare,
  revokeShare,
  searchMages,
  setShareDays
} from "../services/sharing";

const props = defineProps({
  profiles: { type: Array, required: true },
  ownerName: { type: String, required: true }
});
const emit = defineEmits(["shared", "import"]);

const showId = ref("");
const days = ref(7);
const mine = ref([]);
const edits = ref({});
const term = ref("");
const mages = ref([]);
const mage = ref(null);
const code = ref("");
const message = ref("");
const busy = ref(false);

// un show prestado no se puede volver a compartir
const ownShows = computed(() =>
  props.profiles.filter(p => p.profile.id && !p.profile.sharedFrom)
);

const status = s =>
  s.revoked
    ? "Retirado"
    : !s.expiresAt
      ? "Indefinido"
      : `${isActive(s) ? "Vence" : "Venció"} el ${s.expiresAt.toDate().toLocaleDateString()}`;

const titles = m =>
  (m.shows || [])
    .filter(s => isActive(s))
    .map(s => s.title)
    .join(", ") || "sin shows activos";

async function run(job) {
  busy.value = true;
  message.value = "";
  try {
    await job();
  } catch (err) {
    message.value =
      err?.code === "permission-denied"
        ? "Sin permiso: publica las reglas de Firestore (firestore.rules)."
        : err?.message || "No se pudo completar.";
  } finally {
    busy.value = false;
  }
}

const refresh = async () => (mine.value = await listMyShares());

const share = () =>
  run(async () => {
    const p = ownShows.value.find(x => x.profile.id === showId.value);
    const newKey = await createShare(p, props.ownerName, days.value);
    emit("shared", showId.value);
    await refresh();
    message.value = `Clave creada: ${newKey}. Dásela al otro mago.`;
  });

const extend = s =>
  run(async () => {
    const n = edits.value[s.code];
    if (typeof n !== "number") throw new Error("Escribe los días (0 = indefinido).");
    await setShareDays(s.code, n, props.ownerName);
    await refresh();
  });

const revoke = s =>
  run(async () => {
    await revokeShare(s.code, props.ownerName);
    await refresh();
  });

const search = () =>
  run(async () => {
    mage.value = null;
    mages.value = await searchMages(term.value);
    if (!mages.value.length) message.value = "No se encontró ese mago.";
  });

const importIt = () =>
  run(async () => {
    emit("import", await openShare(mage.value.uid, code.value));
    code.value = "";
  });

onMounted(() => run(refresh));
</script>

<style scoped>
.share {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.share h4 {
  margin: 6px 0 0;
  font-size: 1rem;
  line-height: 1.3;
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.item {
  justify-content: space-between;
}
input,
select {
  min-height: 40px;
  padding: 6px 10px;
  border: 1px solid #8a9a95;
  border-radius: 8px;
  background: #fff;
  color: #0f172a;
}
input[type="number"] {
  width: 90px;
}
.btn {
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid #8a9a95;
  border-radius: 8px;
  cursor: pointer;
}
.btn-gold {
  background: var(--sb-gold);
  color: var(--sb-ink);
}
.btn-red {
  background: #c92a45;
  color: #fff;
}
.btn:disabled {
  opacity: 0.5;
}
.msg {
  font-weight: 700;
}
</style>
