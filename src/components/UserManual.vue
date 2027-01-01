<template>
  <div class="user-manual">
    <h3>Manual de usuario</h3>
    <button type="button" class="manual-tour-btn" @click="emit('start-tour')">
      <q-icon name="school" />Iniciar tutorial interactivo
    </button>
    <details
      v-for="(section, i) in sections"
      :key="section.title"
      :open="i === 0"
    >
      <summary>{{ section.title }}</summary>
      <ul>
        <li v-for="item in section.items" :key="item">{{ item }}</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
const emit = defineEmits(["start-tour"]);

const sections = [
  {
    title: "1. Primeros pasos",
    items: [
      "En Inicio toca un show para abrir su mesa de sonido, o «Nuevo show» para crear uno.",
      "Activa «Editar», toca una casilla vacía, elige el archivo de audio, ponle nombre y guarda.",
      "Sal de «Editar» y toca la casilla para que suene.",
      "Tu nombre se cambia en Ajustes → Cuenta.",
      "¿Prefieres que te lo enseñemos? En Inicio toca «Tutorial» o usa el botón de arriba: es un recorrido guiado paso a paso."
    ]
  },
  {
    title: "2. Reproducir",
    items: [
      "Toca un botón para reproducir la canción.",
      "Mantenlo presionado (o clic derecho en PC) para cargarla sin que suene.",
      "Si ya suena otra, la que cargas queda como «Siguiente» y entra al terminar la actual o al tocar «Siguiente pista». Mantén presionado otra vez para quitarla.",
      "Abajo tienes: retroceder 2 s, pista anterior, reproducción continua, repetir y siguiente pista.",
      "Arriba tienes: reiniciar pista, temporizador (5, 10 o 15 s), volumen general, pausa, detener todo y cambiar de show."
    ]
  },
  {
    title: "3. Cues",
    items: [
      "Con una canción sonando o en pausa, toca un Cue vacío para guardar ese momento.",
      "En pausa, mueve la barra de progreso al punto que quieras y toca un Cue vacío para guardarlo ahí.",
      "Toca un Cue guardado para saltar a él.",
      "Para borrar un Cue activa «Editar»: solo en ese modo aparece la X del Cue (también funciona el clic derecho). En modo Show en vivo no se puede borrar, así no pierdes un Cue por error.",
      "En modo «Editar», toca un Cue para escribir su tiempo exacto.",
      "Con una canción «Siguiente», tocar uno de sus Cues la inicia desde ahí.",
      "En Ajustes → Reproducción puedes activar «Sonar siempre en Cue 1»."
    ]
  },
  {
    title: "4. Editar un botón",
    items: [
      "Cambia archivo, nombre, color, efecto, inicio y final, volumen, velocidad, fade in y fade out.",
      "También puedes quitar el silencio o poner un retraso antes de que suene.",
      "«Magic Studio» permite recortar, ecualizar y ajustar fades y volumen.",
      "En modo «Editar», carga una canción (manteniendo presionado) para ver su onda."
    ]
  },
  {
    title: "5. Sampler y mesas",
    items: [
      "El Sampler son 6 sonidos cortos que se montan encima de la canción sin detenerla.",
      "Los números de abajo son mesas (páginas). Con «+» añades otra.",
      "En modo «Editar», toca la mesa activa para cambiar su nombre o borrarla."
    ]
  },
  {
    title: "6. Ordenar",
    items: [
      "Activa «Ordenar» y arrastra una canción a otra casilla. Pásala sobre el número de una mesa para cambiar de mesa.",
      "Con los iconos de cada casilla puedes copiar, pegar (con o sin Cues) y borrar.",
      "«Deshacer» revierte los cambios; «Listo» sale del modo."
    ]
  },
  {
    title: "7. Respaldo y nube",
    items: [
      "Sin cuenta, todo se guarda solo en este dispositivo.",
      "Ajustes → Importar / Exportar guarda tus shows y audios en un ZIP.",
      "«Conectar cuenta / Respaldar» te permite subir tus shows y abrirlos en otro dispositivo.",
      "Usa «Subir todo el show» y espera a que indique que está en la nube.",
      "Borrar un show en Ajustes → Shows y nube también lo borra de la nube."
    ]
  },
  {
    title: "8. Compartir shows",
    items: [
      "Primero sube el show a la nube en Ajustes → Shows y nube.",
      "En Ajustes → Compartir shows elige el show y el tiempo, crea la clave y cópiala.",
      "Para usar el show de otro mago, tócalo en la lista y pega su clave.",
      "Puedes cambiar el tiempo o quitar el acceso cuando quieras. El show prestado se quita del otro dispositivo cuando su app vuelve a conectarse.",
      "Un show prestado no se puede exportar ni volver a compartir."
    ]
  },
  {
    title: "9. Antes de un show",
    items: [
      "Abre cada mesa con internet para que se descarguen los audios.",
      "Prueba los botones y el volumen en el equipo de sonido.",
      "Ten un ZIP de respaldo."
    ]
  }
];
</script>

<style scoped>
.user-manual h3 {
  margin-top: 0;
  line-height: 1.2;
  margin-bottom: 10px;
  font-size: 1.4rem;
}
.manual-tour-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  margin-bottom: 12px;
  padding: 0 16px;
  border: 1px solid var(--sb-gold, #f4b63f);
  border-radius: 10px;
  background: var(--sb-gold, #f4b63f);
  color: var(--sb-ink, #14201f);
  font: 700 0.9rem var(--sb-body, system-ui, sans-serif);
  cursor: pointer;
}
.manual-tour-btn .q-icon {
  font-size: 1.3rem;
}
.user-manual details {
  border-top: 1px solid #ddd6c0;
}
.user-manual summary {
  padding: 12px 0;
  font-weight: 700;
  cursor: pointer;
}
.user-manual ul {
  margin: 0 0 14px;
  padding-left: 20px;
  color: #4d5a57;
}
.user-manual li {
  margin-bottom: 6px;
  max-width: 65ch;
  user-select: text;
}
</style>
