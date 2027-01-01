<template>
  <div class="share">
    <h3>Compartir shows</h3>
    <p class="help">Presta un show a otro mago o usa uno que te presten.</p>
    <p v-if="message" role="status" class="msg">{{ message }}</p>

    <section class="box">
      <h4>Prestar mi show</h4>
      <label class="field">
        1. ¿Qué show?
        <select v-model="showId">
          <option value="">Elige un show</option>
          <option
            v-for="p in ownShows"
            :key="p.profile.id"
            :value="p.profile.id"
          >
            {{ p.profile.name }}
          </option>
        </select>
      </label>
      <label class="field">
        2. ¿Por cuánto tiempo podrá usarlo?
        <select v-model="duration">
          <option v-for="o in options" :key="o.value" :value="o.value">
            {{ o.label }}
          </option>
        </select>
      </label>
      <label v-if="duration === 'custom'" class="field">
        Número de días
        <input v-model.number="customDays" type="number" min="1" />
      </label>
      <p class="help">{{ explain(duration, customDays) }}</p>
      <button class="btn btn-gold" :disabled="busy || !showId" @click="share">
        Crear clave
      </button>
    </section>

    <section v-if="mine.length" class="box">
      <h4>Mis claves</h4>
      <div v-for="s in mine" :key="s.code" class="item">
        <b>{{ s.icon }} {{ s.title }}</b>
        <span class="help">{{ status(s) }}</span>
        <div class="line">
          <code>{{ s.code }}</code>
          <button class="btn btn-gold" @click="copy(s.code)">
            {{ copied === s.code ? "✅ Copiada" : "📋 Copiar clave" }}
          </button>
        </div>
        <div class="line">
          <select v-model="edits[s.code]" aria-label="Nuevo tiempo">
            <option :value="undefined">Cambiar el tiempo…</option>
            <option v-for="o in presets" :key="o.value" :value="o.value">
              {{ o.label }}
            </option>
          </select>
          <button
            class="btn"
            :disabled="busy || edits[s.code] === undefined"
            @click="extend(s)"
          >
            {{ isActive(s) ? "Guardar" : "Reactivar" }}
          </button>
          <button
            v-if="isActive(s)"
            class="btn btn-red"
            :disabled="busy"
            @click="revoke(s)"
          >
            Quitar acceso
          </button>
        </div>
      </div>
    </section>

    <section class="box">
      <h4>Usar el show de otro mago</h4>
      <input v-model="term" placeholder="Filtrar por nombre" />
      <p v-if="!visibleMages.length" class="help">
        No hay magos para mostrar todavía.
      </p>
      <div class="mages">
        <button
          v-for="m in visibleMages"
          :key="m.uid"
          class="btn mage"
          :class="{ 'btn-gold': mage?.uid === m.uid }"
          @click="mage = m"
        >
          <b>🎩 {{ m.name }}</b>
          <small>{{ titles(m) }}</small>
        </button>
      </div>
      <template v-if="mage">
        <label class="field">
          Pega la clave que te dio {{ mage.name }}
          <input v-model="code" placeholder="XXXXX-XXXXX" />
        </label>
        <button
          class="btn btn-gold"
          :disabled="busy || !code"
          @click="importIt"
        >
          Importar show
        </button>
      </template>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import {
  createShare,
  isActive,
  listMages,
  listMyShares,
  openShare,
  publishMage,
  revokeShare,
  setShareDays
} from "../services/sharing";

const props = defineProps({
  profiles: { type: Array, required: true },
  ownerName: { type: String, required: true }
});
const emit = defineEmits(["shared", "import"]);

const showId = ref("");
const duration = ref(7);
const customDays = ref(15);
const copied = ref("");
const presets = [
  { value: 1, label: "1 día" },
  { value: 7, label: "1 semana" },
  { value: 30, label: "1 mes" },
  { value: 0, label: "Sin fecha límite" }
];
const options = [...presets, { value: "custom", label: "Otro número de días" }];
const mine = ref([]);
const edits = ref({});
const term = ref("");
const mages = ref([]);
const visibleMages = computed(() => {
  const q = term.value.trim().toLowerCase();
  return mages.value.filter(m => m.nameLower.includes(q));
});
const mage = ref(null);
const code = ref("");
const message = ref("");
const busy = ref(false);

// un show prestado no se puede volver a compartir
const ownShows = computed(() =>
  props.profiles.filter(p => p.profile.id && !p.profile.sharedFrom)
);

const dateText = d =>
  d.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

const explain = (value, custom) => {
  const n = value === "custom" ? custom : value;
  if (value === 0)
    return "El otro mago conserva el show hasta que tú pulses «Quitar acceso».";
  if (!(n > 0)) return "Escribe cuántos días.";
  const end = new Date(Date.now() + n * 86400000);
  return `Podrá usarlo hasta el ${dateText(end)}. Después se quita solo de su app.`;
};

const status = s =>
  s.revoked
    ? "Acceso quitado"
    : !s.expiresAt
      ? "Sin fecha límite (hasta que quites el acceso)"
      : `${isActive(s) ? "Disponible hasta" : "Venció"} el ${dateText(s.expiresAt.toDate())}`;

async function copy(key) {
  try {
    await navigator.clipboard.writeText(key);
    copied.value = key;
    setTimeout(() => (copied.value = ""), 2000);
  } catch {
    message.value = `No se pudo copiar. Selecciona la clave a mano: ${key}`;
  }
}

const titles = m =>
  (m.shows || [])
    .filter(s => isActive(s))
    .map(s => s.title)
    .join(", ") || "Sin shows compartidos";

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
    const n = duration.value === "custom" ? customDays.value : duration.value;
    if (duration.value === "custom" && !(n > 0))
      throw new Error("Escribe cuántos días.");
    const newKey = await createShare(p, props.ownerName, n);
    emit("shared", showId.value);
    await refresh();
    message.value = `Clave creada: ${newKey}. Cópiala y envíasela al otro mago.`;
  });

const extend = s =>
  run(async () => {
    await setShareDays(s.code, edits.value[s.code], props.ownerName);
    delete edits.value[s.code];
    await refresh();
  });

const revoke = s =>
  run(async () => {
    await revokeShare(s.code, props.ownerName);
    await refresh();
  });

const importIt = () =>
  run(async () => {
    emit("import", await openShare(mage.value.uid, code.value));
    code.value = "";
  });

onMounted(() =>
  run(async () => {
    await publishMage(props.ownerName);
    await refresh();
    mages.value = await listMages();
  })
);
</script>

<style scoped>
.share,
.box,
.item,
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.share {
  gap: 16px;
}
.share h3 {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.2;
}
.share h4 {
  margin: 0;
  font-size: 1.1rem;
  line-height: 1.3;
}
.share p {
  margin: 0;
}
.box {
  padding: 14px;
  border: 1px solid #c5ccd0;
  border-radius: 12px;
  background: #fff;
  color: #0f172a;
}
.item + .item {
  padding-top: 12px;
  border-top: 1px solid #c5ccd0;
}
.field {
  font-weight: 600;
}
.help {
  font-size: 0.85rem;
  color: #475569;
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
code {
  font-size: 1.25rem;
  font-weight: 700;
  user-select: all;
}
.mages {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 240px;
  overflow-y: auto;
}
.mage {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  text-align: left;
}
input,
select {
  min-height: 42px;
  padding: 6px 10px;
  border: 1px solid #8a9a95;
  border-radius: 8px;
  background: #fff;
  color: #0f172a;
  font-weight: 400;
}
.btn {
  min-height: 42px;
  padding: 6px 14px;
  border: 1px solid #8a9a95;
  border-radius: 8px;
  background: #eef1f2;
  color: #0f172a;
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
  padding: 10px 12px;
  border-radius: 8px;
  background: #fff3cd;
  color: #3d2f00;
  font-weight: 700;
}
</style>
