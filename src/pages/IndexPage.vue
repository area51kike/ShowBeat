<template>
  <q-page class="showbeat-host">
    <input
      ref="zipImportInputRef"
      type="file"
      accept=".zip,application/zip"
      style="display: none"
      @change="onZipImportChange"
    />
    <input
      ref="singleAudioInputRef"
      type="file"
      accept="audio/*"
      style="display: none"
      @change="onSingleAudioChange"
    />

    <div class="toast-box" :class="{ show: toastVisible }">{{ toastText }}</div>

    <div class="app-shell">
      <!-- 1. PANTALLA DE INICIO / SELECCIÓN DE SHOW -->
      <section
        class="view-screen home-screen"
        :class="{ active: activeScreen === 'homeScreen' }"
      >
        <div class="row-between full-w">
          <div style="width: 56px"></div>
          <div class="magic-logo-badge">
            <div class="logo-title font-display">
              <svg
                width="26"
                height="26"
                viewBox="0 0 26 26"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="10"
                  width="4"
                  height="10"
                  rx="2"
                  fill="#0077ff"
                />
                <rect x="8" y="4" width="4" height="22" rx="2" fill="#ef4444" />
                <rect
                  x="14"
                  y="8"
                  width="4"
                  height="14"
                  rx="2"
                  fill="#0077ff"
                />
                <rect
                  x="20"
                  y="12"
                  width="4"
                  height="8"
                  rx="2"
                  fill="#ef4444"
                />
              </svg>
              <span>Show<span class="text-blue">Beat</span></span>
            </div>
            <div class="logo-sub">MESA DE SONIDO</div>
          </div>
          <button
            class="round-nav-btn"
            title="Perfil y Cuenta"
            @click="
              activeScreen = 'settingsScreen';
              settingsSubView = 'account';
            "
          >
            <span style="font-size: 1.5rem">👤</span>
          </button>
        </div>

        <div class="show-selector-card">
          <h1 class="font-display home-greeting text-outline-blue">
            {{ t.greeting.replace("{name}", appState.magicianName) }}
          </h1>
          <p class="font-display home-question text-outline-blue">
            {{ t.question }}
          </p>

          <div class="show-carousel-tray">
            <div
              v-for="(pObj, idx) in appState.profiles"
              :key="idx"
              class="show-item-card"
              @click="selectShow(idx)"
            >
              <div
                class="show-circle-avatar"
                :style="{ backgroundColor: pObj.profile.color || '#fde047' }"
              >
                <span>{{ pObj.profile.icon || "🎩" }}</span>
              </div>
              <span class="font-display show-item-label">
                {{ pObj.profile.name }}
              </span>
            </div>

            <div class="show-item-card" @click="openNewShowModal">
              <div class="show-circle-avatar add-avatar">+</div>
              <span class="font-display show-item-label">Nuevo Show</span>
            </div>
          </div>
        </div>

        <div class="row-between full-w" style="padding-top: 8px">
          <div class="row-gap">
            <button
              class="round-nav-btn"
              title="Ajustes"
              @click="
                settingsSubView = null;
                activeScreen = 'settingsScreen';
              "
            >
              <span style="font-size: 1.5rem">⚙️</span>
            </button>
            <button class="quick-load-btn" @click="zipImportInputRef?.click()">
              📁 <span>{{ t.loadFolderShort }}</span>
            </button>
          </div>

          <div class="home-storage-info">
            Offline-First · Sincronización automática con R2 y Firestore
          </div>

          <button
            class="round-nav-btn"
            title="Guía rápida"
            @click="
              showToast(
                'Selecciona un Show y activa Modo Edición para asignar audios a cada botón.'
              )
            "
          >
            <span style="font-size: 1.5rem; font-weight: 900; color: #dc2626"
              >!</span
            >
          </button>
        </div>
      </section>

      <!-- 2. PANTALLA DE AJUSTES -->
      <section
        class="view-screen settings-screen"
        :class="{ active: activeScreen === 'settingsScreen' }"
      >
        <div class="settings-header">
          <button
            class="circle-back-btn"
            @click="
              settingsSubView = null;
              activeScreen = 'homeScreen';
            "
          >
            &lt;
          </button>
          <h2 class="font-display settings-title">{{ t.settingsTitle }}</h2>
          <div style="width: 44px"></div>
        </div>

        <div class="settings-body">
          <div class="settings-grid">
            <button
              class="settings-pill-btn"
              @click="settingsSubView = 'account'"
            >
              <span>👤 {{ t.optAccount }}</span>
              <span>&gt;</span>
            </button>

            <button class="settings-pill-btn" @click="toggleLanguage">
              <span>
                🌐
                {{
                  appState.language === "es"
                    ? "Idioma: Español"
                    : "Language: English"
                }}
              </span>
              <span>&gt;</span>
            </button>

            <button
              class="settings-pill-btn"
              @click="settingsSubView = 'restore'"
            >
              <span>🕒 {{ t.optRestore }}</span>
              <span>&gt;</span>
            </button>

            <button
              class="settings-pill-btn"
              @click="settingsSubView = 'importExport'"
            >
              <span>💾 {{ t.optImportExport }}</span>
              <span>&gt;</span>
            </button>

            <button class="settings-pill-btn" @click="openManage">
              <span>🗂️ Administrar shows y nube</span>
              <span>&gt;</span>
            </button>

            <button
              class="settings-pill-btn span-2"
              @click="zipImportInputRef?.click()"
            >
              <span>📂 {{ t.optFromFile }}</span>
              <span>&gt;</span>
            </button>
          </div>

          <!-- Subpaneles -->
          <div v-if="settingsSubView === 'account'" class="settings-subpanel">
            <h3 class="font-display subpanel-title blue">👤 Perfil del Mago</h3>
            <div class="row-gap">
              <input
                v-model="accountNameDraft"
                type="text"
                class="subpanel-input"
                placeholder="Tu nombre artístico"
              />
              <button class="subpanel-btn green" @click="saveAccountName">
                Guardar Nombre
              </button>
            </div>
          </div>

          <div v-if="settingsSubView === 'restore'" class="settings-subpanel">
            <h3 class="font-display subpanel-title red"
              >⚠️ Restaurar Valores de Fábrica</h3
            >
            <p class="subpanel-desc">
              Esto limpiará los shows personalizados guardados en este navegador
              y restaurará los shows predeterminados.
            </p>
            <button class="subpanel-btn red" @click="restoreFactoryDefaults">
              Sí, restaurar proyecto limpio
            </button>
          </div>

          <div
            v-if="settingsSubView === 'importExport'"
            class="settings-subpanel"
          >
            <h3 class="font-display subpanel-title blue"
              >💾 Importar / Exportar Show (.zip)</h3
            >
            <p class="subpanel-desc">
              El ZIP contiene <b>project.json</b> y la carpeta <b>files/</b> con
              los audios.
            </p>
            <div class="row-gap">
              <button class="subpanel-btn blue" @click="exportShowZip"
                >⬇️ Exportar ZIP</button
              >
              <button
                class="subpanel-btn amber"
                @click="zipImportInputRef?.click()"
              >
                ⬆️ Importar ZIP
              </button>
            </div>
          </div>

          <div v-if="settingsSubView === 'manage'" class="settings-subpanel">
            <h3 class="font-display subpanel-title blue"
              >🗂️ Administrar shows y nube</h3
            >
            <p class="subpanel-desc">
              Al borrar un show también se elimina de la nube.
            </p>
            <p v-if="!appState.profiles.length" class="subpanel-desc">
              No hay shows.
            </p>
            <div
              v-for="(pObj, idx) in appState.profiles"
              :key="pObj.profile.id || idx"
              style="
                display: flex;
                align-items: center;
                gap: 10px;
                flex-wrap: wrap;
                padding: 8px 0;
                border-top: 1px solid rgba(0, 0, 0, 0.1);
              "
            >
              <span style="font-size: 1.4rem">{{
                pObj.profile.icon || "🎩"
              }}</span>
              <div style="flex: 1; min-width: 150px">
                <div style="font-weight: 800">{{ pObj.profile.name }}</div>
                <div style="font-size: 0.8rem; opacity: 0.75">{{
                  cloudLabel(pObj)
                }}</div>
              </div>
              <button class="subpanel-btn blue" @click="syncShowToCloud(idx)"
                >☁️ Subir</button
              >
              <button class="subpanel-btn red" @click="deleteShow(idx)"
                >🗑️ Borrar</button
              >
            </div>
          </div>
        </div>

        <div class="settings-footer"
          >ShowBeat Web Edition · Almacenamiento local + nube activo</div
        >
      </section>

      <!-- 3. PANTALLA PRINCIPAL: MESA DE SONIDO -->
      <section
        class="view-screen desk-screen"
        :class="{ active: activeScreen === 'deskScreen' }"
      >
        <div class="top-bar">
          <div class="top-group">
            <button
              class="pill-btn btn-back"
              title="Volver a Inicio"
              @click="activeScreen = 'homeScreen'"
            >
              &lt;
            </button>
            <button
              class="pill-btn btn-reset"
              title="Reiniciar pista actual"
              @click="resetCurrentAudio"
            >
              ↺
            </button>
            <button
              class="pill-btn btn-timer"
              :class="{
                armed: timerPresetSeconds > 0 && !countdownInterval,
                counting: Boolean(countdownInterval)
              }"
              title="Programar cuenta regresiva"
              @click="cycleTimer"
            >
              {{ timerButtonLabel }}
            </button>
            <button
              class="pill-btn btn-edit-mode"
              :class="{ active: editMode }"
              title="Activar/Desactivar edición de botones"
              @click="toggleEditMode"
            >
              ✏️ <span>{{ t.editMode }}</span>
            </button>
          </div>

          <div class="top-group">
            <div class="vol-slider-wrap" title="Volumen general">
              <button
                class="vol-icon-btn"
                title="Silenciar / Activar sonido"
                @click="toggleMute"
              >
                {{ volumeIcon }}
              </button>
              <input
                v-model.number="masterVolumePct"
                type="range"
                class="vol-slider"
                min="0"
                max="150"
                step="1"
                :style="{ '--pct': `${(masterVolumePct / 150) * 100}%` }"
                aria-label="Volumen general"
                @input="onMasterVolumeInput"
              />
              <span class="vol-percent">{{ masterVolumePct }}%</span>
            </div>

            <div class="transport-pill">
              <button title="Reproducir / Pausar" @click="togglePlayPause">
                {{ isPlaying ? "⏸" : "▶" }}
              </button>
              <button title="Detener todo" @click="stopAllAudio">⏹</button>
            </div>

            <div
              class="profile-pill-info"
              title="Cambiar de Show"
              @click="cycleProfile"
            >
              <span style="font-size: 1.1rem">{{
                currentProfile?.profile.icon || "🎩"
              }}</span>
              <span>{{ currentProfile?.profile.name || "Show" }}</span>
            </div>
          </div>
        </div>

        <!-- CUERPO CENTRAL -->
        <div class="main-grid" :class="{ 'edit-mode-active': editMode }">
          <!-- Cuadrícula izquierda 4x4 (16 botones) -->
          <div class="left-pad-grid">
            <button
              v-for="i in 16"
              :key="`L-${i - 1}`"
              class="pad-btn"
              :class="{
                'empty-slot': !getTaperAtSlot('left', i - 1)?.name,
                playing: isSlotPlaying('left', i - 1),
                scheduled: isSlotScheduled('left', i - 1)
              }"
              :style="getSlotCustomStyle(getTaperAtSlot('left', i - 1))"
              @click="onSlotClick('left', i - 1)"
              @contextmenu.prevent="openButtonEditorModal('left', i - 1)"
            >
              <template v-if="getTaperAtSlot('left', i - 1)?.name">
                <span v-if="editMode" class="edit-pencil-tag">✏️</span>
                <span class="pad-title">{{
                  getTaperAtSlot("left", i - 1).name
                }}</span>
                <span v-if="isSlotPlaying('left', i - 1)" class="playing-badge"
                  >🔊 Sonando</span
                >
                <span
                  v-else-if="isSlotScheduled('left', i - 1)"
                  class="playing-badge"
                >
                  ⏳ En espera
                </span>
              </template>
              <template v-else-if="editMode">
                <span class="empty-plus">+</span>
              </template>
            </button>
          </div>

          <!-- Panel derecho -->
          <div class="right-panel">
            <div class="progress-card">
              <div class="now-playing-banner">{{ bannerText }}</div>
              <div
                ref="progressTrackRef"
                class="progress-track"
                @click="seekProgress"
              >
                <div
                  class="progress-fill"
                  :style="{ width: `${progressPct}%` }"
                ></div>
                <div class="cue-markers-layer">
                  <div
                    v-for="pin in cueMarkers"
                    :key="pin.idx"
                    class="cue-track-pin"
                    :style="{
                      left: `${pin.pct}%`,
                      backgroundColor: pin.color,
                      width: '4px',
                      height: '18px',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      border: '1.5px solid #ffffff',
                      borderRadius: '3px',
                      boxShadow: '0 0 6px rgba(0,0,0,0.65)',
                      zIndex: 5
                    }"
                  ></div>
                </div>
                <div
                  class="progress-thumb"
                  :style="{ left: `${progressPct}%` }"
                ></div>
              </div>
              <div class="time-row">
                <span>{{ currentTimeDisplay }}</span>
                <span>{{ durationTimeDisplay }}</span>
              </div>
            </div>

            <!-- 6 Botones Permanentes (3x2) -->
            <div class="right-blue-grid">
              <button
                v-for="i in 6"
                :key="`R-${i - 1}`"
                class="blue-slot-btn"
                :class="{
                  playing: isSlotPlaying('right', i - 1),
                  scheduled: isSlotScheduled('right', i - 1)
                }"
                :style="getSlotCustomStyle(getTaperAtSlot('right', i - 1))"
                @click="onSlotClick('right', i - 1)"
                @contextmenu.prevent="openButtonEditorModal('right', i - 1)"
              >
                <template v-if="getTaperAtSlot('right', i - 1)?.name">
                  <span v-if="editMode" class="edit-pencil-tag">✏️</span>
                  <span class="pad-title">{{
                    getTaperAtSlot("right", i - 1).name
                  }}</span>
                  <span
                    v-if="isSlotPlaying('right', i - 1)"
                    class="playing-badge"
                    >🔊 Sonando</span
                  >
                  <span
                    v-else-if="isSlotScheduled('right', i - 1)"
                    class="playing-badge"
                  >
                    ⏳ En espera
                  </span>
                </template>
                <template v-else-if="editMode">
                  <span class="empty-plus light">+</span>
                </template>
              </button>
            </div>

            <!-- Fila de 5 Hot Cues -->
            <div class="hot-cue-row">
              <button
                v-for="i in 5"
                :key="`cue-${i - 1}`"
                type="button"
                class="hot-cue-btn"
                :class="[
                  `cue-${i - 1}`,
                  { assigned: typeof activeHotCues[i - 1] === 'number' }
                ]"
                @click="onHotCueClick(i - 1)"
                @contextmenu.prevent="clearHotCue(i - 1)"
              >
                <span
                  v-if="typeof activeHotCues[i - 1] === 'number'"
                  class="hot-cue-clear-x"
                  title="Borrar Hot Cue"
                  @click.stop="clearHotCue(i - 1)"
                >
                  ×
                </span>
                <span class="hot-cue-badge">CUE</span>
                <span class="hot-cue-number">{{ i }}</span>
                <span class="hot-cue-time">
                  {{
                    typeof activeHotCues[i - 1] === "number"
                      ? formatCueShortTime(activeHotCues[i - 1])
                      : "VACÍO"
                  }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- BARRA INFERIOR -->
        <div class="bottom-bar">
          <div class="desk-selector">
            <button
              v-for="(desk, idx) in currentProfile?.desks || []"
              :key="idx"
              class="desk-page-btn"
              :class="{ active: idx === currentDeskIndex }"
              :title="desk.name || `Mesa ${idx + 1}`"
              @click="currentDeskIndex = idx"
            >
              {{ idx + 1 }}
            </button>
            <button
              class="desk-page-btn"
              title="Añadir página de mesa"
              @click="addDeskPage"
            >
              +
            </button>
          </div>

          <div class="bottom-right-controls">
            <button
              class="skip-2s-btn"
              title="Retroceder 2 segundos"
              @click="skipBack2s"
            >
              ←<br />2s
            </button>
            <div class="bottom-transport">
              <button title="Pista anterior" @click="playPrevTrack"
                >|&lt;</button
              >
              <button
                :class="{ 'active-mode': autoplayEnabled }"
                title="Reproducción continua"
                @click="autoplayEnabled = !autoplayEnabled"
              >
                ☰▶
              </button>
              <button
                :class="{ 'active-mode': loopEnabled }"
                title="Repetir pista (Loop)"
                @click="toggleLoop"
              >
                🔁
              </button>
              <button title="Siguiente pista" @click="playNextTrack"
                >&gt;|</button
              >
            </div>
          </div>
        </div>
      </section>

      <!-- 4. PANTALLA MAGIC STUDIO -->
      <section
        class="view-screen studio-screen"
        :class="{ active: activeScreen === 'studioScreen' }"
      >
        <div class="studio-topbar">
          <div class="row-gap">
            <button class="studio-back-btn" @click="closeStudioBack"
              >&larr;</button
            >
            <span class="studio-title">{{ studioTrackTitle }}</span>
          </div>

          <div class="row-gap">
            <button class="studio-pill" @click="studioRemoveInner"
              >✂️ Remove Interior</button
            >
            <button class="studio-pill" @click="studioRemoveOuter"
              >📐 Remover Exterior</button
            >
            <button class="studio-pill save-red" @click="studioSaveChanges"
              >💾 Guardar</button
            >
          </div>
        </div>

        <div class="studio-main">
          <div class="studio-workarea">
            <div class="studio-wave-box">
              <canvas
                ref="studioWaveCanvasRef"
                class="studio-canvas"
                @pointerdown="onStudioPointerDown"
                @pointermove="onStudioPointerMove"
                @pointerup="studioDraggingHandle = null"
              ></canvas>
            </div>

            <div class="studio-overview-box">
              <canvas
                ref="studioOverviewCanvasRef"
                class="studio-canvas"
              ></canvas>
            </div>

            <div v-if="studioActiveTool === 'levels'" class="studio-subtoolbar">
              <button class="studio-pill" @click="applyStudioFade(true)"
                >📈 Fade In (1.5s)</button
              >
              <button class="studio-pill" @click="applyStudioFade(false)">
                📉 Fade Out (1.5s)
              </button>
            </div>

            <div v-if="studioActiveTool === 'eq'" class="studio-subtoolbar">
              <label class="studio-slider-lbl">
                Graves
                <input
                  v-model.number="studioEqValues.low"
                  type="range"
                  min="-12"
                  max="12"
                />
              </label>
              <label class="studio-slider-lbl">
                Medios
                <input
                  v-model.number="studioEqValues.mid"
                  type="range"
                  min="-12"
                  max="12"
                />
              </label>
              <label class="studio-slider-lbl">
                Agudos
                <input
                  v-model.number="studioEqValues.high"
                  type="range"
                  min="-12"
                  max="12"
                />
              </label>
            </div>

            <div v-if="studioActiveTool === 'vol'" class="studio-subtoolbar">
              <label class="studio-slider-lbl">
                Volumen del clip:
                <input
                  v-model.number="studioEqValues.gain"
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                />
                <span>{{ Math.round(studioEqValues.gain * 100) }}%</span>
              </label>
            </div>

            <div class="row-between">
              <button
                class="studio-round-btn"
                title="Restaurar audio"
                @click="studioUndo"
              >
                ↩
              </button>

              <div class="studio-hint-pill">
                <span
                  >Arrastra los bordes rojos para elegir qué parte se
                  queda.</span
                >
                <span class="studio-readout">
                  {{ formatTimeMs(studioStartSec * 1000) }} -
                  {{ formatTimeMs(studioEndSec * 1000) }}
                </span>
              </div>

              <button class="studio-play-btn" @click="toggleStudioPlayback">
                {{ studioIsPlaying ? "⏸" : "▶" }}
              </button>
            </div>
          </div>

          <div class="studio-sidebar">
            <button
              class="studio-tool-btn"
              :class="{ active: studioLoop }"
              @click="studioLoop = !studioLoop"
            >
              <span>🔁</span>
              <span>Repetir</span>
            </button>
            <button
              class="studio-tool-btn"
              :class="{ active: studioActiveTool === 'trim' }"
              @click="studioActiveTool = 'trim'"
            >
              <span>✂️</span>
              <span>Recortar</span>
            </button>
            <button
              class="studio-tool-btn"
              :class="{ active: studioActiveTool === 'levels' }"
              @click="studioActiveTool = 'levels'"
            >
              <span>📈</span>
              <span>Niveles</span>
            </button>
            <button
              class="studio-tool-btn"
              :class="{ active: studioActiveTool === 'eq' }"
              @click="studioActiveTool = 'eq'"
            >
              <span>🎚️</span>
              <span>Ecualizador</span>
            </button>
            <button
              class="studio-tool-btn"
              :class="{ active: studioActiveTool === 'vol' }"
              @click="studioActiveTool = 'vol'"
            >
              <span>🔊</span>
              <span>Volumen</span>
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- MODAL DE EDICIÓN DE BOTÓN -->
    <div class="modal-backdrop" :class="{ open: editorModalOpen }">
      <div v-if="modalTempData" class="button-editor-card">
        <button class="close-x-circle" title="Cerrar" @click="closeEditorModal"
          >✕</button
        >

        <div class="editor-grid">
          <div class="editor-col">
            <button class="ed-btn green" @click="singleAudioInputRef?.click()">
              Cambiar archivo
            </button>

            <input
              v-model="modalTempData.name"
              type="text"
              placeholder="Nombre del botón (ej. Inicio)"
              class="ed-name-input"
            />

            <div class="ed-color-bar">
              <span>Seleccionar color</span>
              <div class="row-gap-sm">
                <button
                  v-for="c in [
                    '#ffffff',
                    '#38bdf8',
                    '#4ade80',
                    '#facc15',
                    '#f472b6'
                  ]"
                  :key="c"
                  type="button"
                  class="color-swatch"
                  :style="{ backgroundColor: c }"
                  @click="modalTempData.color = c"
                ></button>
                <input
                  v-model="modalTempData.color"
                  type="color"
                  class="color-picker-native"
                />
              </div>
            </div>

            <div class="editor-two-col">
              <select v-model="modalTempData.effect" class="ed-select">
                <option value="none">Efectos: Ninguno</option>
                <option value="echo">Efecto: Eco Mágico</option>
                <option value="hall">Efecto: Teatro / Sala</option>
                <option value="radio">Efecto: Radio Retro</option>
              </select>

              <button
                class="ed-btn green ed-sm"
                @click="removeSilenceFromModal"
              >
                Remover silencio
              </button>
            </div>

            <div class="ed-delay-row">
              <label
                class="row-gap-sm"
                style="font-weight: 700; color: #475569; cursor: pointer"
              >
                <input v-model="modalDelayEnabled" type="checkbox" />
                <span>Retraso (seg)</span>
              </label>
              <div class="ed-delay-pill">
                <input
                  v-model.number="modalTempData.delaySec"
                  type="number"
                  min="0"
                  max="120"
                  class="ed-delay-input"
                />
                <span>s</span>
              </div>
            </div>

            <button class="ed-btn orange" @click="openMagicStudio"
              >Magic Studio ✂️</button
            >
          </div>

          <div class="editor-col">
            <div class="ed-file-bar">
              <span class="truncate">
                {{
                  modalTempData.file
                    ? modalTempData.file.originalName ||
                      modalTempData.file.filename
                    : "Sin archivo seleccionado"
                }}
              </span>
              <button class="ed-preview-btn" @click="toggleModalPreview">
                {{ modalPreviewPlaying ? "⏸" : "▶" }}
              </button>
            </div>

            <div class="ed-wave-box">
              <canvas
                ref="modalMiniWaveCanvasRef"
                class="ed-wave-canvas"
                @pointerdown="onModalWavePointerDown"
                @pointermove="onModalWavePointerMove"
                @pointerup="modalDraggingHandle = null"
              ></canvas>
            </div>

            <div class="editor-two-col">
              <div class="ed-time-badge">
                {{ formatTimeMs(modalTempData.duration?.start || 0) }}
              </div>
              <div class="ed-time-badge">
                {{ formatTimeMs(modalTempData.duration?.end || 0) }}
              </div>
            </div>

            <div>
              <div class="ed-slider-hdr">
                <span>Volumen de reproducción</span>
                <span
                  >{{ Math.round((modalTempData.volume ?? 1) * 100) }}%</span
                >
              </div>
              <div class="ed-green-track">
                <input
                  v-model.number="modalVolPct"
                  type="range"
                  min="0"
                  max="150"
                  class="full-w"
                  @input="onModalVolInput"
                />
              </div>
            </div>

            <div>
              <div class="ed-slider-hdr">
                <span>Velocidad de reproducción</span>
              </div>
              <div class="row-gap-sm">
                <div class="ed-green-track" style="flex: 1">
                  <input
                    v-model.number="modalTempData.speed"
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    class="full-w"
                    @input="onModalSpeedInput"
                  />
                </div>
                <div class="ed-time-badge" style="width: 64px">
                  {{ Number(modalTempData.speed ?? 1).toFixed(1) }}x
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="editor-footer-actions">
          <button class="ed-footer-btn blue" @click="clearEditingSlot"
            >Limpiar</button
          >
          <button class="ed-footer-btn orange" @click="saveEditingSlot"
            >Guardar</button
          >
        </div>
      </div>
    </div>

    <!-- MODAL NUEVO SHOW -->
    <div class="modal-backdrop" :class="{ open: newShowModalOpen }">
      <div class="new-show-card">
        <h3 class="font-display new-show-title">Nuevo Show</h3>
        <div class="editor-col">
          <input
            v-model="newShowName"
            type="text"
            placeholder="Nombre del show (ej. Cumpleaños)"
            class="subpanel-input"
          />
          <div class="row-between">
            <span style="font-weight: 700; font-size: 0.88rem; color: #475569"
              >Icono:</span
            >
            <div class="row-gap-sm">
              <button
                v-for="ic in ['🎩', '🧸', '🎄', '🎃', '💃', '🃏']"
                :key="ic"
                type="button"
                class="icon-opt"
                :class="{ selected: newShowIcon === ic }"
                @click="newShowIcon = ic"
              >
                {{ ic }}
              </button>
            </div>
          </div>
          <div class="row-between">
            <span style="font-weight: 700; font-size: 0.88rem; color: #475569">
              Color de fondo:
            </span>
            <input
              v-model="newShowColor"
              type="color"
              class="color-picker-native"
            />
          </div>
          <div class="row-end" style="margin-top: 10px">
            <button class="subpanel-btn gray" @click="newShowModalOpen = false"
              >Cancelar</button
            >
            <button class="subpanel-btn blue" @click="confirmCreateShow"
              >Crear Show</button
            >
          </div>
        </div>
      </div>
    </div>

    <audio
      ref="audioRef"
      crossorigin="anonymous"
      @timeupdate="onAudioTimeUpdate"
      @ended="onAudioEnded"
      @play="isPlaying = true"
      @pause="isPlaying = false"
    ></audio>
    <audio
      ref="previewAudioRef"
      crossorigin="anonymous"
      @timeupdate="onPreviewTimeUpdate"
      @ended="modalPreviewPlaying = false"
    ></audio>
  </q-page>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick
} from "vue";
import JSZip from "jszip";
import {
  registerAudioForSync,
  saveShowSnapshotForSync,
  resolveAudioFile,
  hydrateAudioMapFromDexie,
  deleteShowEverywhere,
  syncShowNow,
  getShowsSyncInfo
} from "../services/showbeatBridge";

const STORAGE_KEY = "showbeat_state_v1";
const HOT_CUE_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4"];
const AUDIO_RE = /\.(m4a|mp3|wav|ogg|aac|flac|opus)$/i;

const I18N = {
  es: {
    greeting: "Hola, {name} 👋",
    question: "¿Cuál es el show del día de hoy?",
    loadFolderShort: "Cargar Carpeta",
    settingsTitle: "Ajustes",
    optAccount: "Cuenta",
    optRestore: "Restaurar",
    optImportExport: "Importar / Exportar",
    optFromFile: "Importar Show desde ZIP",
    editMode: "Modo Edición"
  },
  en: {
    greeting: "Hello, {name} 👋",
    question: "What is today's show?",
    loadFolderShort: "Load Folder",
    settingsTitle: "Settings",
    optAccount: "Account",
    optRestore: "Restore",
    optImportExport: "Import / Export",
    optFromFile: "Import Show from ZIP",
    editMode: "Edit Mode"
  }
};

const appState = reactive({
  magicianName: "Mago Kike",
  language: "es",
  profiles: []
});

const audioFilesMap = new Map();
const audioBuffersCache = new Map();

const activeScreen = ref("homeScreen");
const settingsSubView = ref(null);
const accountNameDraft = ref("Mago Kike");

const currentProfileIndex = ref(0);
const currentDeskIndex = ref(0);
const editMode = ref(false);

const toastText = ref("");
const toastVisible = ref(false);
let toastTimer = null;

function showToast(msg) {
  toastText.value = msg;
  toastVisible.value = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastVisible.value = false;
  }, 2800);
}

const t = computed(() => I18N[appState.language] || I18N.es);
const currentProfile = computed(
  () => appState.profiles[currentProfileIndex.value] || null
);

// Referencias DOM
const audioRef = ref(null);
const previewAudioRef = ref(null);
const progressTrackRef = ref(null);
const zipImportInputRef = ref(null);
const singleAudioInputRef = ref(null);
const modalMiniWaveCanvasRef = ref(null);
const studioWaveCanvasRef = ref(null);
const studioOverviewCanvasRef = ref(null);

// Estado de reproducción
const isPlaying = ref(false);
const activeTrackId = ref(null);
const activeTaperRef = ref(null);
const scheduledTrackId = ref(null);
const loopEnabled = ref(false);
const autoplayEnabled = ref(false);
const activeTrackBounds = reactive({ start: 0, end: null });
const bannerText = ref("Listo para reproducir");
const progressPct = ref(0);
const currentTimeDisplay = ref("00:00");
const durationTimeDisplay = ref("00:00");
let currentObjectUrl = null;

// Volumen y Web Audio
const masterVolumePct = ref(100);
let lastNonZeroVolume = 1.0;
let currentTrackVol = 1.0;
let audioCtx = null;
let gainNode = null;
let delayNode = null;
let delayFeedbackNode = null;
let delayWetNode = null;
let filterNode = null;
let mediaSourceConnected = false;

const volumeIcon = computed(() =>
  masterVolumePct.value === 0 ? "🔇" : masterVolumePct.value < 50 ? "🔉" : "🔊"
);

// Timer
const timerPresetSeconds = ref(0);
const timerRemainingSeconds = ref(0);
let countdownInterval = null;
let pendingTrack = null;

const timerButtonLabel = computed(() => {
  if (countdownInterval) return `⏳ ${formatTime(timerRemainingSeconds.value)}`;
  if (timerPresetSeconds.value > 0)
    return `🕒 Listo (${timerPresetSeconds.value}s)`;
  return "🕒 Timer";
});

// Modal Nuevo Show
const newShowModalOpen = ref(false);
const newShowName = ref("");
const newShowIcon = ref("🎩");
const newShowColor = ref("#fde047");

// Modal Editor de Botón
const editorModalOpen = ref(false);
const editingSlotInfo = ref(null);
const modalTempData = ref(null);
const modalDelayEnabled = ref(false);
const modalVolPct = ref(100);
const modalPreviewPlaying = ref(false);
const modalDraggingHandle = ref(null);
let modalTempFile = null;
let modalTempBuffer = null;

// Magic Studio
const studioTrackTitle = ref("Magic Studio");
const studioStartSec = ref(0);
const studioEndSec = ref(0);
const studioDraggingHandle = ref(null);
const studioIsPlaying = ref(false);
const studioLoop = ref(false);
const studioActiveTool = ref("trim");
const studioEqValues = reactive({ low: 0, mid: 0, high: 0, gain: 1.0 });
let studioBuffer = null;
let studioSourceNode = null;
let studioGainNode = null;
let studioEqLow = null;
let studioEqMid = null;
let studioEqHigh = null;
let studioPlayStartCtxTime = 0;
let studioPlayOffsetSec = 0;
let studioAnimFrame = null;

/* ================= UTILIDADES DE ESTADO ================= */
function createEmptyDesks() {
  return [1, 2, 3, 4, 5].map(num => ({
    name: `Mesa ${num}`,
    tapers: []
  }));
}

function getDefaultProfiles() {
  return [
    {
      profile: {
        id: "show-infantil",
        name: "Infantil",
        icon: "🧸",
        color: "#fde047",
        statics: []
      },
      desks: createEmptyDesks()
    },
    {
      profile: {
        id: "show-navidad",
        name: "Show de Navidad",
        icon: "🎄",
        color: "#bbf7d0",
        statics: []
      },
      desks: createEmptyDesks()
    },
    {
      profile: {
        id: "show-adultos",
        name: "Show de Adultos",
        icon: "🍸",
        color: "#cbd5e1",
        statics: []
      },
      desks: createEmptyDesks()
    },
    {
      profile: {
        id: "show-halloween",
        name: "Halloween",
        icon: "🎃",
        color: "#fed7aa",
        statics: []
      },
      desks: createEmptyDesks()
    },
    {
      profile: {
        id: "show-fiesta",
        name: "Fiesta Bailable",
        icon: "💃",
        color: "#f5d0fe",
        statics: []
      },
      desks: createEmptyDesks()
    }
  ];
}

function normalizeHotCues(cues) {
  const arr = Array.isArray(cues) ? cues.slice(0, 5) : [];
  while (arr.length < 5) arr.push(null);
  return arr.map(v =>
    typeof v === "number" && isFinite(v) && v >= 0 ? v : null
  );
}

function sanitizeTaper(taper) {
  return {
    id: taper.id,
    index: taper.index,
    name: taper.name,
    color: taper.color || "#ffffff",
    volume: taper.volume ?? 1.0,
    speed: taper.speed ?? 1.0,
    loop: Boolean(taper.loop),
    delaySec: taper.delaySec || 0,
    effect: taper.effect || "none",
    eq: taper.eq || { low: 0, mid: 0, high: 0 },
    duration: taper.duration || { start: 0, end: 0 },
    hotCues: normalizeHotCues(taper.hotCues),
    file: taper.file
      ? {
          filename: taper.file.filename,
          originalName: taper.file.originalName || taper.file.filename,
          hash: taper.file.hash || null
        }
      : null
  };
}

function getCurrentShowId() {
  const p = currentProfile.value;
  if (!p) return `show-${currentProfileIndex.value}`;
  if (!p.profile.id) {
    p.profile.id = `show-${currentProfileIndex.value}-${p.profile.name.toLowerCase().replace(/\s+/g, "-")}`;
  }
  return p.profile.id;
}

function persistState(syncCurrentShow = false) {
  try {
    const cleanProfiles = appState.profiles.map((p, idx) => ({
      profile: {
        id: p.profile.id || `show-${idx}`,
        name: p.profile.name,
        icon: p.profile.icon || "🎩",
        color: p.profile.color || "#fde047",
        statics: (p.profile.statics || []).map(sanitizeTaper)
      },
      desks: (p.desks || []).map(d => ({
        name: d.name,
        tapers: (d.tapers || []).map(sanitizeTaper)
      }))
    }));

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        magicianName: appState.magicianName,
        language: appState.language,
        profiles: cleanProfiles
      })
    );

    if (syncCurrentShow && cleanProfiles[currentProfileIndex.value]) {
      const target = cleanProfiles[currentProfileIndex.value];
      void saveShowSnapshotForSync(target.profile.id, {
        title: target.profile.name,
        profile: target.profile,
        desks: target.desks
      });
    }
  } catch (e) {
    console.warn("Error guardando estado:", e);
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.profiles) &&
        parsed.profiles.length >= 0
      ) {
        appState.magicianName = parsed.magicianName || "Mago Kike";
        appState.language = parsed.language || "es";
        appState.profiles = parsed.profiles;
        accountNameDraft.value = appState.magicianName;
        return;
      }
    }
  } catch (e) {
    console.warn("Error leyendo estado:", e);
  }
  appState.profiles = getDefaultProfiles();
}

/* ================= HOME Y AJUSTES ================= */
function selectShow(idx) {
  currentProfileIndex.value = idx;
  currentDeskIndex.value = 0;
  activeScreen.value = "deskScreen";
}

function openNewShowModal() {
  newShowName.value = "";
  newShowIcon.value = "🎩";
  newShowColor.value = "#fde047";
  newShowModalOpen.value = true;
}

function confirmCreateShow() {
  const name = newShowName.value.trim() || "Show Mágico";
  const id = `show-${Date.now()}`;
  appState.profiles.push({
    profile: {
      id,
      name,
      icon: newShowIcon.value,
      color: newShowColor.value,
      statics: []
    },
    desks: createEmptyDesks()
  });
  currentProfileIndex.value = appState.profiles.length - 1;
  persistState(true);
  newShowModalOpen.value = false;
  showToast(`✨ Show "${name}" creado`);
}

function saveAccountName() {
  const val = accountNameDraft.value.trim();
  if (!val) return;
  appState.magicianName = val;
  persistState(false);
  showToast("✅ Nombre actualizado");
}

function toggleLanguage() {
  appState.language = appState.language === "es" ? "en" : "es";
  persistState(false);
}

function restoreFactoryDefaults() {
  localStorage.removeItem(STORAGE_KEY);
  audioFilesMap.clear();
  audioBuffersCache.clear();
  appState.profiles = getDefaultProfiles();
  currentProfileIndex.value = 0;
  currentDeskIndex.value = 0;
  persistState(false);
  settingsSubView.value = null;
  showToast("🔄 Proyecto restaurado");
}

/* ================= ADMINISTRAR SHOWS Y NUBE ================= */
const manageInfo = ref({});

async function refreshManageInfo() {
  try {
    manageInfo.value = await getShowsSyncInfo(appState.profiles);
  } catch (e) {
    console.warn(e);
  }
}

function openManage() {
  settingsSubView.value = "manage";
  void refreshManageInfo();
}

function cloudLabel(pObj) {
  const i = manageInfo.value[pObj.profile.id];
  if (!i) return "…";
  const estado =
    i.status === "synced"
      ? "☁️ En la nube"
      : i.status === "pending"
        ? "⏳ Pendiente de subir"
        : "📱 Solo en este dispositivo";
  return `${estado} · ${i.audios} audios · ${(i.bytes / 1048576).toFixed(1)} MB`;
}

async function syncShowToCloud(idx) {
  const pObj = appState.profiles[idx];
  if (!pObj) return;
  if (!pObj.profile.id) pObj.profile.id = `show-${Date.now()}-${idx}`;
  persistState(false);
  await syncShowNow(JSON.parse(JSON.stringify(pObj)));
  showToast(`☁️ Subiendo "${pObj.profile.name}"...`);
  setTimeout(refreshManageInfo, 1500);
}

async function deleteShow(idx) {
  const pObj = appState.profiles[idx];
  if (!pObj) return;
  const name = pObj.profile.name;
  if (
    !window.confirm(
      `¿Borrar "${name}"?\n\nSe eliminará de este dispositivo y de la nube (y sus audios si ningún otro show los usa). No se puede deshacer.`
    )
  )
    return;

  if (!pObj.profile.id) pObj.profile.id = `show-${Date.now()}-${idx}`;
  const snapshot = JSON.parse(JSON.stringify(pObj));

  appState.profiles.splice(idx, 1);
  if (currentProfileIndex.value >= appState.profiles.length) {
    currentProfileIndex.value = Math.max(0, appState.profiles.length - 1);
  }
  currentDeskIndex.value = 0;
  persistState(false);

  await deleteShowEverywhere(snapshot, appState.profiles);
  await refreshManageInfo();
  showToast(`🗑️ Show "${name}" borrado`);
}

/* ================= ZIP IMPORT / EXPORT ================= */
function mimeFromName(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  return (
    {
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
      m4a: "audio/mp4",
      aac: "audio/aac",
      flac: "audio/flac",
      opus: "audio/ogg"
    }[ext] || "audio/mpeg"
  );
}

function collectTapers(profiles) {
  const list = [];
  profiles.forEach(p => {
    (p.profile.statics || []).forEach(taper => list.push(taper));
    (p.desks || []).forEach(d =>
      (d.tapers || []).forEach(taper => list.push(taper))
    );
  });
  return list;
}

async function onZipImportChange(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;

  try {
    showToast("⏳ Leyendo ZIP...");
    const zip = await JSZip.loadAsync(file);
    const jsonEntry = Object.values(zip.files).find(
      f => !f.dir && /(^|\/)project\.json$/i.test(f.name)
    );
    if (!jsonEntry) {
      showToast("❌ El ZIP no tiene project.json");
      return;
    }

    const parsed = JSON.parse(await jsonEntry.async("string"));
    if (!parsed || !Array.isArray(parsed.profiles)) {
      showToast("❌ project.json inválido");
      return;
    }

    const stamp = Date.now();
    const usedNames = new Set(
      appState.profiles.map(p => (p.profile.name || "").toLowerCase())
    );
    const newProfiles = parsed.profiles.map((p, i) => {
      const base = p.profile?.name || `Show ${i + 1}`;
      let name = base;
      let n = 2;
      while (usedNames.has(name.toLowerCase())) name = `${base} (${n++})`;
      usedNames.add(name.toLowerCase());
      return {
        profile: {
          id: `show-${stamp}-${i}`, // id nuevo: nunca pisa otro show
          name,
          icon: p.profile?.icon || "🎩",
          color: p.profile?.color || "#fde047",
          statics: p.profile?.statics || []
        },
        desks: p.desks && p.desks.length ? p.desks : createEmptyDesks()
      };
    });

    const audioEntries = new Map();
    Object.values(zip.files).forEach(f => {
      if (f.dir || !AUDIO_RE.test(f.name)) return;
      audioEntries.set(f.name.split("/").pop(), f);
    });

    const cache = new Map(); // nombre original -> { finalName, hash }
    let loaded = 0;
    let missing = 0;
    let step = 0;
    for (const pObj of newProfiles) {
      for (const taper of collectTapers([pObj])) {
        const fname = taper.file?.filename;
        if (!fname) continue;
        if (!cache.has(fname)) {
          const entry = audioEntries.get(fname);
          if (!entry) {
            cache.set(fname, null);
            missing++;
            continue;
          }
          step++;
          showToast(`⏳ Cargando audio ${step}...`);
          const blob = await entry.async("blob");
          let finalName = fname;
          const existing = audioFilesMap.get(fname);
          // mismo nombre pero distinto audio: no pisar el anterior
          if (existing && existing.size !== blob.size) {
            finalName = `${stamp}_${step}_${fname}`;
          }
          const audioFile = new File([blob], finalName, {
            type: mimeFromName(fname)
          });
          audioFilesMap.set(finalName, audioFile);
          const hash = await registerAudioForSync(audioFile, pObj.profile.id);
          cache.set(fname, { finalName, hash });
          loaded++;
        }
        const info = cache.get(fname);
        if (!info) continue;
        taper.file.filename = info.finalName;
        taper.file.hash = info.hash;
      }
    }

    appState.profiles = appState.profiles.concat(newProfiles);
    persistState(false);
    for (const pObj of newProfiles) {
      const clean = JSON.parse(JSON.stringify(pObj));
      void saveShowSnapshotForSync(clean.profile.id, {
        title: clean.profile.name,
        profile: clean.profile,
        desks: clean.desks
      });
    }
    showToast(
      `✅ ZIP importado: ${newProfiles.length} show(s) nuevo(s), ${loaded} audios` +
        (missing ? `, faltan ${missing}` : "")
    );
  } catch (err) {
    console.error(err);
    showToast("❌ Error leyendo el ZIP");
  }
}

async function exportShowZip() {
  showToast("⏳ Generando ZIP...");
  const zip = new JSZip();
  zip.file(
    "project.json",
    JSON.stringify({ profiles: appState.profiles }, null, 2)
  );
  const folder = zip.folder("files");
  for (const taper of collectTapers(appState.profiles)) {
    const name = taper.file?.filename;
    if (!name && !taper.file?.hash) continue;
    const fileObj = await resolveAudioFile({
      filename: name || `${taper.file.hash}.mp3`,
      hash: taper.file?.hash,
      audioFilesMap
    });
    if (fileObj) folder.file(name || fileObj.name, fileObj);
  }
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "show-showbeat.zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showToast("⬇️ ZIP exportado");
}

/* ================= MESA DE SONIDO Y MOTOR DE AUDIO ================= */
function getTaperAtSlot(zone, slotIndex) {
  const pObj = currentProfile.value;
  if (!pObj) return null;
  if (zone === "left") {
    const desk = pObj.desks[currentDeskIndex.value];
    return desk?.tapers.find(taper => taper.index === slotIndex) || null;
  }
  return (pObj.profile.statics || []).find(s => s.index === slotIndex) || null;
}

function getSlotUid(zone, slotIndex) {
  return zone === "left"
    ? `p${currentProfileIndex.value}-d${currentDeskIndex.value}-L${slotIndex}`
    : `p${currentProfileIndex.value}-R${slotIndex}`;
}

function isSlotPlaying(zone, slotIndex) {
  return isPlaying.value && activeTrackId.value === getSlotUid(zone, slotIndex);
}

function isSlotScheduled(zone, slotIndex) {
  return scheduledTrackId.value === getSlotUid(zone, slotIndex);
}

function getSlotCustomStyle(taper) {
  if (!taper?.name || !taper.color || taper.color === "#ffffff") return {};
  return {
    backgroundColor: taper.color,
    color: isLightColor(taper.color) ? "#0f172a" : "#ffffff"
  };
}

function toggleEditMode() {
  editMode.value = !editMode.value;
  showToast(
    editMode.value
      ? "✏️ Modo Edición activado: toca cualquier botón para editarlo"
      : "▶️ Modo Show en vivo"
  );
}

function cycleProfile() {
  if (appState.profiles.length <= 1) return;
  currentProfileIndex.value =
    (currentProfileIndex.value + 1) % appState.profiles.length;
  currentDeskIndex.value = 0;
}

function addDeskPage() {
  const pObj = currentProfile.value;
  if (!pObj) return;
  pObj.desks.push({ name: `Mesa ${pObj.desks.length + 1}`, tapers: [] });
  currentDeskIndex.value = pObj.desks.length - 1;
  persistState(true);
  showToast(`➕ Mesa ${pObj.desks.length} añadida`);
}

function ensureAudioContext() {
  const audio = audioRef.value;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    gainNode = audioCtx.createGain();
    gainNode.gain.value = (masterVolumePct.value / 100) * currentTrackVol;

    delayNode = audioCtx.createDelay(2.0);
    delayNode.delayTime.value = 0.28;
    delayFeedbackNode = audioCtx.createGain();
    delayFeedbackNode.gain.value = 0.0;
    delayWetNode = audioCtx.createGain();
    delayWetNode.gain.value = 0.0;

    filterNode = audioCtx.createBiquadFilter();
    filterNode.type = "allpass";

    delayNode.connect(delayFeedbackNode);
    delayFeedbackNode.connect(delayNode);
    delayNode.connect(delayWetNode);
    delayWetNode.connect(gainNode);

    filterNode.connect(gainNode);
    filterNode.connect(delayNode);
    gainNode.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  if (!mediaSourceConnected && audio) {
    const source = audioCtx.createMediaElementSource(audio);
    source.connect(filterNode);
    mediaSourceConnected = true;
  }
}

function updateOutputGain() {
  if (!gainNode || !audioCtx) return;
  gainNode.gain.setTargetAtTime(
    (masterVolumePct.value / 100) * currentTrackVol,
    audioCtx.currentTime,
    0.02
  );
}

function applyRealtimeEffect(effectName) {
  if (!audioCtx || !filterNode || !delayFeedbackNode || !delayWetNode) return;
  filterNode.type = "allpass";
  delayFeedbackNode.gain.value = 0;
  delayWetNode.gain.value = 0;

  if (effectName === "echo") {
    delayNode.delayTime.value = 0.32;
    delayFeedbackNode.gain.value = 0.42;
    delayWetNode.gain.value = 0.6;
  } else if (effectName === "hall") {
    delayNode.delayTime.value = 0.09;
    delayFeedbackNode.gain.value = 0.55;
    delayWetNode.gain.value = 0.5;
  } else if (effectName === "radio") {
    filterNode.type = "bandpass";
    filterNode.frequency.value = 1400;
    filterNode.Q.value = 1.8;
  }
}

async function onSlotClick(zone, slotIndex) {
  const taper = getTaperAtSlot(zone, slotIndex);
  if (editMode.value) {
    await openButtonEditorModal(zone, slotIndex);
    return;
  }
  if (!taper?.name) return;
  await handleTrackSelection(zone, slotIndex, taper);
}

async function handleTrackSelection(zone, slotIndex, taper) {
  ensureAudioContext();
  const uid = getSlotUid(zone, slotIndex);

  let fileObj = null;
  try {
    fileObj = await resolveAudioFile({
      filename: taper.file?.filename,
      hash: taper.file?.hash,
      audioFilesMap
    });
  } catch (err) {
    showToast(err?.message || "Error al descargar audio desde la nube");
    return;
  }

  if (!fileObj) {
    showToast(`⚠️ "${taper.name}" necesita un archivo de audio`);
    await openButtonEditorModal(zone, slotIndex);
    return;
  }

  const delayToUse =
    timerPresetSeconds.value > 0
      ? timerPresetSeconds.value
      : taper.delaySec || 0;
  if (delayToUse > 0) {
    startCountdownForTrack(uid, taper, fileObj, delayToUse);
    return;
  }

  executePlayTrack(uid, taper, fileObj);
}

function startCountdownForTrack(uid, taper, fileObj, seconds) {
  cancelCountdown();
  pendingTrack = { uid, taper, fileObj };
  scheduledTrackId.value = uid;
  timerRemainingSeconds.value = seconds;
  bannerText.value = `⏳ En ${seconds}s: ${taper.name}`;

  countdownInterval = setInterval(() => {
    timerRemainingSeconds.value -= 1;
    if (timerRemainingSeconds.value > 0) {
      bannerText.value = `⏳ En ${timerRemainingSeconds.value}s: ${taper.name}`;
    } else {
      const next = pendingTrack;
      cancelCountdown();
      if (next) executePlayTrack(next.uid, next.taper, next.fileObj);
    }
  }, 1000);
}

function cancelCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  pendingTrack = null;
  scheduledTrackId.value = null;
  timerPresetSeconds.value = 0;
}

function executePlayTrack(uid, taper, fileObj) {
  const audio = audioRef.value;
  if (!audio) return;

  ensureAudioContext();
  applyRealtimeEffect(taper.effect || "none");

  taper.hotCues = normalizeHotCues(taper.hotCues);
  activeTrackId.value = uid;
  activeTaperRef.value = taper;

  audio.pause();
  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  currentObjectUrl = URL.createObjectURL(fileObj);
  audio.src = currentObjectUrl;
  audio.playbackRate = taper.speed ?? 1.0;
  audio.loop = loopEnabled.value || Boolean(taper.loop);

  currentTrackVol = taper.volume ?? 1.0;
  updateOutputGain();

  const startSec = taper.duration?.start ? taper.duration.start / 1000 : 0;
  const endSec = taper.duration?.end > 0 ? taper.duration.end / 1000 : null;
  activeTrackBounds.start = startSec;
  activeTrackBounds.end = endSec;

  audio.currentTime = startSec;
  void audio.play();
  bannerText.value = `🔊 Sonando: ${taper.name}`;
}

function onMasterVolumeInput() {
  ensureAudioContext();
  if (masterVolumePct.value > 0)
    lastNonZeroVolume = masterVolumePct.value / 100;
  updateOutputGain();
}

function toggleMute() {
  ensureAudioContext();
  masterVolumePct.value =
    masterVolumePct.value > 0 ? 0 : Math.round((lastNonZeroVolume || 1) * 100);
  updateOutputGain();
}

function cycleTimer() {
  if (countdownInterval) {
    cancelCountdown();
    showToast("Timer cancelado");
    return;
  }
  timerPresetSeconds.value =
    timerPresetSeconds.value === 0
      ? 5
      : timerPresetSeconds.value === 5
        ? 10
        : timerPresetSeconds.value === 10
          ? 15
          : 0;
  if (timerPresetSeconds.value > 0) {
    showToast(`⏳ Toca un botón para iniciar en ${timerPresetSeconds.value}s`);
  }
}

function resetCurrentAudio() {
  const audio = audioRef.value;
  if (!audio?.src) return;
  ensureAudioContext();
  audio.currentTime = activeTrackBounds.start || 0;
  void audio.play();
}

function togglePlayPause() {
  const audio = audioRef.value;
  if (!audio?.src) return;
  ensureAudioContext();
  if (audio.paused) {
    void audio.play();
  } else {
    audio.pause();
  }
}

function stopAllAudio() {
  const audio = audioRef.value;
  cancelCountdown();
  if (audio) {
    audio.pause();
    audio.currentTime = activeTrackBounds.start || 0;
  }
  bannerText.value = activeTaperRef.value
    ? `⏹ Detenido: ${activeTaperRef.value.name}`
    : "Detenido";
}

function skipBack2s() {
  const audio = audioRef.value;
  if (!audio) return;
  audio.currentTime = Math.max(
    activeTrackBounds.start || 0,
    audio.currentTime - 2
  );
}

function toggleLoop() {
  loopEnabled.value = !loopEnabled.value;
  if (audioRef.value) audioRef.value.loop = loopEnabled.value;
}

function getCurrentPlaylist() {
  const pObj = currentProfile.value;
  if (!pObj) return [];
  const items = [];
  const desk = pObj.desks[currentDeskIndex.value];
  for (let i = 0; i < 16; i++) {
    const tItem = desk?.tapers.find(x => x.index === i);
    if (tItem?.name) items.push({ zone: "left", index: i, taper: tItem });
  }
  for (let i = 0; i < 6; i++) {
    const sItem = (pObj.profile.statics || []).find(x => x.index === i);
    if (sItem?.name) items.push({ zone: "right", index: i, taper: sItem });
  }
  return items;
}

async function playPrevTrack() {
  const list = getCurrentPlaylist();
  if (!list.length) return;
  const curIdx = list.findIndex(
    x => getSlotUid(x.zone, x.index) === activeTrackId.value
  );
  const next = list[curIdx > 0 ? curIdx - 1 : list.length - 1];
  await handleTrackSelection(next.zone, next.index, next.taper);
}

async function playNextTrack() {
  const list = getCurrentPlaylist();
  if (!list.length) return;
  const curIdx = list.findIndex(
    x => getSlotUid(x.zone, x.index) === activeTrackId.value
  );
  const next = list[(curIdx + 1) % list.length];
  await handleTrackSelection(next.zone, next.index, next.taper);
}

function onAudioTimeUpdate() {
  const audio = audioRef.value;
  if (!audio) return;
  const cur = audio.currentTime || 0;
  const endLimit = activeTrackBounds.end || audio.duration || 0;
  const startLimit = activeTrackBounds.start || 0;

  if (activeTrackBounds.end && cur >= activeTrackBounds.end && !audio.paused) {
    if (audio.loop) {
      audio.currentTime = startLimit;
    } else {
      audio.pause();
      void onAudioEnded();
    }
    return;
  }

  const relCur = Math.max(0, cur - startLimit);
  const relDur = Math.max(0.01, endLimit - startLimit);
  currentTimeDisplay.value = formatTime(relCur);
  durationTimeDisplay.value = formatTime(relDur);
  progressPct.value = Math.min(100, Math.max(0, (relCur / relDur) * 100));
}

async function onAudioEnded() {
  if (autoplayEnabled.value) {
    await playNextTrack();
  } else {
    bannerText.value = activeTaperRef.value
      ? `Finalizado: ${activeTaperRef.value.name}`
      : "Finalizado";
  }
}

function seekProgress(e) {
  const audio = audioRef.value;
  const trackEl = progressTrackRef.value;
  if (!audio?.duration || !trackEl) return;
  const rect = trackEl.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  const startLimit = activeTrackBounds.start || 0;
  const endLimit = activeTrackBounds.end || audio.duration;
  audio.currentTime = startLimit + ratio * (endLimit - startLimit);
}

/* ================= 5 HOT CUES ================= */
const activeHotCues = computed(() =>
  activeTaperRef.value
    ? normalizeHotCues(activeTaperRef.value.hotCues)
    : [null, null, null, null, null]
);

const cueMarkers = computed(() => {
  void progressPct.value;
  const audio = audioRef.value;
  if (!activeTaperRef.value || !audio?.duration || Number.isNaN(audio.duration))
    return [];
  const startLimit = activeTrackBounds.start || 0;
  const endLimit = activeTrackBounds.end || audio.duration || 0;
  const span = endLimit - startLimit;
  if (span <= 0.01) return [];

  return activeHotCues.value
    .map((sec, idx) => {
      if (typeof sec !== "number") return null;
      const pct = ((sec - startLimit) / span) * 100;
      if (pct < 0 || pct > 100) return null;
      return { idx, pct, color: HOT_CUE_COLORS[idx] };
    })
    .filter(Boolean);
});

function onHotCueClick(cueIndex) {
  const track = activeTaperRef.value;
  const audio = audioRef.value;
  if (!track || !audio?.src) {
    showToast("⚠️ Reproduce o carga primero una pista para usar Hot Cue");
    return;
  }

  track.hotCues = normalizeHotCues(track.hotCues);
  const savedSec = track.hotCues[cueIndex];

  if (typeof savedSec === "number") {
    if (editMode.value) {
      clearHotCue(cueIndex);
      return;
    }
    ensureAudioContext();
    const startLimit = activeTrackBounds.start || 0;
    const endLimit = activeTrackBounds.end || audio.duration || Infinity;
    audio.currentTime = Math.min(
      Math.max(savedSec, startLimit),
      Math.max(startLimit, endLimit - 0.05)
    );
    void audio.play();
    bannerText.value = `🔊 Sonando: ${track.name} [CUE ${cueIndex + 1}]`;
  } else {
    const currentSec = Math.max(
      activeTrackBounds.start || 0,
      audio.currentTime || 0
    );
    track.hotCues[cueIndex] = Number(currentSec.toFixed(3));
    persistState(true);
    showToast(
      `🎯 Hot Cue ${cueIndex + 1} guardado en ${formatCueShortTime(currentSec)}`
    );
  }
}

function clearHotCue(cueIndex) {
  const track = activeTaperRef.value;
  if (!track) return;
  track.hotCues = normalizeHotCues(track.hotCues);
  if (track.hotCues[cueIndex] === null) return;
  track.hotCues[cueIndex] = null;
  persistState(true);
  showToast(`🗑️ Hot Cue ${cueIndex + 1} borrado`);
}

/* ================= MODAL DE EDICIÓN DE BOTÓN ================= */
async function openButtonEditorModal(zone, slotIndex) {
  const existing = getTaperAtSlot(zone, slotIndex);
  editingSlotInfo.value = { zone, slotIndex };

  modalTempData.value = existing
    ? JSON.parse(JSON.stringify(existing))
    : {
        id: `slot-${Date.now()}`,
        index: slotIndex,
        name: "",
        color: "#ffffff",
        volume: 1.0,
        speed: 1.0,
        loop: false,
        delaySec: 0,
        effect: "none",
        duration: { start: 0, end: 0 },
        hotCues: [null, null, null, null, null],
        file: null
      };

  modalTempData.value.hotCues = normalizeHotCues(modalTempData.value.hotCues);
  modalDelayEnabled.value = (modalTempData.value.delaySec || 0) > 0;
  modalVolPct.value = Math.round((modalTempData.value.volume ?? 1.0) * 100);
  modalPreviewPlaying.value = false;

  modalTempFile = modalTempData.value.file
    ? await resolveAudioFile({
        filename: modalTempData.value.file.filename,
        hash: modalTempData.value.file.hash,
        audioFilesMap
      })
    : null;
  modalTempBuffer = null;

  editorModalOpen.value = true;
  await nextTick();

  if (modalTempFile) {
    modalTempBuffer = await decodeAudioFile(
      modalTempFile,
      modalTempData.value.file.filename
    );
    if (!modalTempData.value.duration.end && modalTempBuffer) {
      modalTempData.value.duration.end = Math.round(
        modalTempBuffer.duration * 1000
      );
    }
  }
  drawModalWaveform();
}

function closeEditorModal() {
  previewAudioRef.value?.pause();
  modalPreviewPlaying.value = false;
  editorModalOpen.value = false;
}

async function decodeAudioFile(fileObj, cacheKey) {
  if (cacheKey && audioBuffersCache.has(cacheKey)) {
    return audioBuffersCache.get(cacheKey);
  }
  try {
    ensureAudioContext();
    const arrayBuf = await fileObj.arrayBuffer();
    const decoded = await audioCtx.decodeAudioData(arrayBuf);
    if (cacheKey) audioBuffersCache.set(cacheKey, decoded);
    return decoded;
  } catch (e) {
    console.warn("Error decodificando audio:", e);
    return null;
  }
}

async function onSingleAudioChange(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file || !modalTempData.value) return;

  const uniqueKey = `${Date.now()}_${file.name}`;
  audioFilesMap.set(uniqueKey, file);
  modalTempFile = file;

  const hash = await registerAudioForSync(file, getCurrentShowId());
  modalTempData.value.file = {
    filename: uniqueKey,
    originalName: file.name,
    hash
  };
  modalTempData.value.hotCues = [null, null, null, null, null];

  if (!modalTempData.value.name.trim()) {
    modalTempData.value.name = file.name.replace(/\.[^/.]+$/, "");
  }

  modalTempBuffer = await decodeAudioFile(file, uniqueKey);
  if (modalTempBuffer) {
    modalTempData.value.duration = {
      start: 0,
      end: Math.round(modalTempBuffer.duration * 1000)
    };
  }
  drawModalWaveform();
}

function drawModalWaveform() {
  const canvas = modalMiniWaveCanvasRef.value;
  if (!canvas || !modalTempData.value) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(260, rect.width);
  canvas.height = Math.max(60, rect.height);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const totalMs = modalTempBuffer
    ? Math.round(modalTempBuffer.duration * 1000)
    : 0;
  if (!modalTempBuffer || totalMs <= 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 12px Inter";
    ctx.textAlign = "center";
    ctx.fillText(
      "Carga un audio para ver y recortar la onda",
      canvas.width / 2,
      canvas.height / 2 + 4
    );
    return;
  }

  const startMs = modalTempData.value.duration?.start || 0;
  const endMs = modalTempData.value.duration?.end || totalMs;
  const padX = 12;
  const usableW = canvas.width - padX * 2;
  const startRatio = Math.min(1, Math.max(0, startMs / totalMs));
  const endRatio = Math.min(1, Math.max(0, endMs / totalMs));
  const xStart = padX + startRatio * usableW;
  const xEnd = padX + endRatio * usableW;

  ctx.fillStyle = "rgba(14, 165, 233, 0.14)";
  ctx.fillRect(xStart, 0, Math.max(2, xEnd - xStart), canvas.height);

  const data = modalTempBuffer.getChannelData(0);
  const bars = 75;
  const step = Math.floor(data.length / bars);
  const barW = usableW / bars;

  for (let i = 0; i < bars; i++) {
    let peak = 0;
    for (let j = 0; j < step; j++) {
      const val = Math.abs(data[i * step + j] || 0);
      if (val > peak) peak = val;
    }
    const ratio = i / bars;
    ctx.fillStyle =
      ratio >= startRatio && ratio <= endRatio ? "#0284c7" : "#cbd5e1";
    const h = Math.max(4, peak * (canvas.height - 14));
    ctx.fillRect(
      padX + i * barW + 1,
      (canvas.height - h) / 2,
      Math.max(2, barW - 2),
      h
    );
  }

  [xStart, xEnd].forEach(hx => {
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(hx - 1.5, 2, 3, canvas.height - 4);
    ctx.beginPath();
    ctx.arc(hx, canvas.height / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#0077ff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  });
}

function getModalWaveMs(clientX) {
  const canvas = modalMiniWaveCanvasRef.value;
  const rect = canvas.getBoundingClientRect();
  const padX = 12;
  const usableW = Math.max(1, rect.width - padX * 2);
  const ratio = Math.min(
    1,
    Math.max(0, (clientX - rect.left - padX) / usableW)
  );
  return Math.round(ratio * modalTempBuffer.duration * 1000);
}

function onModalWavePointerDown(e) {
  if (!modalTempBuffer || !modalTempData.value) return;
  const totalMs = Math.round(modalTempBuffer.duration * 1000);
  const startMs = modalTempData.value.duration?.start || 0;
  const endMs = modalTempData.value.duration?.end || totalMs;
  const clickMs = getModalWaveMs(e.clientX);
  modalDraggingHandle.value =
    Math.abs(clickMs - startMs) <= Math.abs(clickMs - endMs) ? "start" : "end";
  e.currentTarget.setPointerCapture(e.pointerId);
}

function onModalWavePointerMove(e) {
  if (!modalDraggingHandle.value || !modalTempBuffer || !modalTempData.value)
    return;
  const totalMs = Math.round(modalTempBuffer.duration * 1000);
  const currentMs = getModalWaveMs(e.clientX);
  const startMs = modalTempData.value.duration.start || 0;
  const endMs = modalTempData.value.duration.end || totalMs;

  if (modalDraggingHandle.value === "start") {
    modalTempData.value.duration.start = Math.max(
      0,
      Math.min(currentMs, endMs - 150)
    );
  } else {
    modalTempData.value.duration.end = Math.min(
      totalMs,
      Math.max(currentMs, startMs + 150)
    );
  }
  drawModalWaveform();
}

function removeSilenceFromModal() {
  if (!modalTempBuffer || !modalTempData.value) {
    showToast("⚠️ Primero selecciona un archivo de audio");
    return;
  }
  const data = modalTempBuffer.getChannelData(0);
  const sr = modalTempBuffer.sampleRate;
  const threshold = 0.015;
  let firstSample = 0;
  let lastSample = data.length - 1;

  for (let i = 0; i < data.length; i++) {
    if (Math.abs(data[i]) > threshold) {
      firstSample = Math.max(0, i - Math.floor(sr * 0.05));
      break;
    }
  }
  for (let i = data.length - 1; i >= firstSample; i--) {
    if (Math.abs(data[i]) > threshold) {
      lastSample = Math.min(data.length - 1, i + Math.floor(sr * 0.08));
      break;
    }
  }

  modalTempData.value.duration = {
    start: Math.round((firstSample / sr) * 1000),
    end: Math.round((lastSample / sr) * 1000)
  };
  drawModalWaveform();
  showToast("✨ Silencios inicial y final recortados");
}

function toggleModalPreview() {
  const preview = previewAudioRef.value;
  if (!modalTempFile || !preview) {
    showToast("⚠️ Selecciona un audio primero");
    return;
  }
  if (!preview.paused) {
    preview.pause();
    modalPreviewPlaying.value = false;
    return;
  }
  audioRef.value?.pause();
  preview.src = URL.createObjectURL(modalTempFile);
  preview.currentTime = (modalTempData.value.duration?.start || 0) / 1000;
  preview.playbackRate = Number(modalTempData.value.speed ?? 1.0);
  preview.volume = Math.min(1, modalVolPct.value / 100);
  void preview.play();
  modalPreviewPlaying.value = true;
}

function onPreviewTimeUpdate() {
  const preview = previewAudioRef.value;
  const endSec = (modalTempData.value?.duration?.end || 0) / 1000;
  if (
    preview &&
    endSec > 0 &&
    preview.currentTime >= endSec &&
    !preview.paused
  ) {
    preview.pause();
    modalPreviewPlaying.value = false;
  }
}

function onModalVolInput() {
  if (!modalTempData.value) return;
  modalTempData.value.volume = modalVolPct.value / 100;
  if (previewAudioRef.value) {
    previewAudioRef.value.volume = Math.min(1, modalVolPct.value / 100);
  }
}

function onModalSpeedInput() {
  if (previewAudioRef.value && modalTempData.value) {
    previewAudioRef.value.playbackRate = Number(
      modalTempData.value.speed ?? 1.0
    );
  }
}

function clearEditingSlot() {
  previewAudioRef.value?.pause();
  const pObj = currentProfile.value;
  const info = editingSlotInfo.value;
  if (!pObj || !info) return;

  if (info.zone === "left") {
    const desk = pObj.desks[currentDeskIndex.value];
    desk.tapers = desk.tapers.filter(taper => taper.index !== info.slotIndex);
  } else {
    pObj.profile.statics = (pObj.profile.statics || []).filter(
      s => s.index !== info.slotIndex
    );
  }
  persistState(true);
  editorModalOpen.value = false;
  showToast("🧹 Botón limpiado");
}

function saveEditingSlot() {
  previewAudioRef.value?.pause();
  modalPreviewPlaying.value = false;
  const pObj = currentProfile.value;
  const info = editingSlotInfo.value;
  const temp = modalTempData.value;
  if (!pObj || !info || !temp) return;

  const name =
    temp.name.trim() || (temp.file ? temp.file.originalName : "Pista");
  const savedObj = {
    ...temp,
    index: info.slotIndex,
    name,
    delaySec: modalDelayEnabled.value
      ? Math.max(0, Number(temp.delaySec) || 0)
      : 0,
    volume: modalVolPct.value / 100,
    speed: Number(temp.speed ?? 1.0),
    hotCues: normalizeHotCues(temp.hotCues)
  };

  if (info.zone === "left") {
    const desk = pObj.desks[currentDeskIndex.value];
    desk.tapers = desk.tapers.filter(taper => taper.index !== info.slotIndex);
    desk.tapers.push(savedObj);
  } else {
    pObj.profile.statics = (pObj.profile.statics || []).filter(
      s => s.index !== info.slotIndex
    );
    pObj.profile.statics.push(savedObj);
  }

  if (activeTaperRef.value?.id === savedObj.id) {
    activeTaperRef.value = savedObj;
  }

  persistState(true);
  editorModalOpen.value = false;
  showToast(`✅ "${name}" guardado y sincronizando`);
}

/* ================= MAGIC STUDIO ================= */
async function openMagicStudio() {
  if (!modalTempBuffer || !modalTempData.value) {
    showToast("⚠️ Primero carga un archivo de audio para abrir Magic Studio");
    return;
  }
  previewAudioRef.value?.pause();
  audioRef.value?.pause();
  editorModalOpen.value = false;

  studioBuffer = modalTempBuffer;
  studioStartSec.value = (modalTempData.value.duration?.start || 0) / 1000;
  studioEndSec.value =
    modalTempData.value.duration?.end > 0
      ? modalTempData.value.duration.end / 1000
      : studioBuffer.duration;
  studioEqValues.low = 0;
  studioEqValues.mid = 0;
  studioEqValues.high = 0;
  studioEqValues.gain = modalVolPct.value / 100;
  studioTrackTitle.value = modalTempData.value.name.trim() || "Magic Studio";

  activeScreen.value = "studioScreen";
  await nextTick();
  drawStudioWaveforms();
}

function closeStudioBack() {
  stopStudioPlayback();
  activeScreen.value = "deskScreen";
  editorModalOpen.value = true;
}

async function studioSaveChanges() {
  stopStudioPlayback();
  if (!modalTempData.value) return;
  modalTempData.value.duration = {
    start: Math.round(studioStartSec.value * 1000),
    end: Math.round(studioEndSec.value * 1000)
  };
  modalVolPct.value = Math.round(studioEqValues.gain * 100);
  modalTempData.value.volume = studioEqValues.gain;

  activeScreen.value = "deskScreen";
  editorModalOpen.value = true;
  await nextTick();
  drawModalWaveform();
  showToast("✂️ Recorte aplicado al botón");
}

function studioRemoveOuter() {
  if (!studioBuffer) return;
  const sr = studioBuffer.sampleRate;
  const startIdx = Math.floor(studioStartSec.value * sr);
  const endIdx = Math.floor(studioEndSec.value * sr);
  const len = Math.max(Math.floor(sr * 0.1), endIdx - startIdx);
  const out = audioCtx.createBuffer(studioBuffer.numberOfChannels, len, sr);
  for (let ch = 0; ch < studioBuffer.numberOfChannels; ch++) {
    out.copyToChannel(
      studioBuffer.getChannelData(ch).subarray(startIdx, startIdx + len),
      ch
    );
  }
  studioBuffer = out;
  modalTempBuffer = out;
  studioStartSec.value = 0;
  studioEndSec.value = out.duration;
  drawStudioWaveforms();
  showToast("📐 Exterior recortado");
}

function studioRemoveInner() {
  if (!studioBuffer) return;
  const sr = studioBuffer.sampleRate;
  const sIdx = Math.floor(studioStartSec.value * sr);
  const eIdx = Math.floor(studioEndSec.value * sr);
  const newLen = Math.max(
    Math.floor(sr * 0.1),
    sIdx + (studioBuffer.length - eIdx)
  );
  const out = audioCtx.createBuffer(studioBuffer.numberOfChannels, newLen, sr);
  for (let ch = 0; ch < studioBuffer.numberOfChannels; ch++) {
    const src = studioBuffer.getChannelData(ch);
    const dst = out.getChannelData(ch);
    dst.set(src.subarray(0, sIdx), 0);
    dst.set(src.subarray(eIdx), sIdx);
  }
  studioBuffer = out;
  modalTempBuffer = out;
  studioStartSec.value = 0;
  studioEndSec.value = out.duration;
  drawStudioWaveforms();
  showToast("✂️ Sección interior eliminada");
}

async function studioUndo() {
  if (!modalTempFile || !modalTempData.value?.file) return;
  audioBuffersCache.delete(modalTempData.value.file.filename);
  studioBuffer = await decodeAudioFile(
    modalTempFile,
    modalTempData.value.file.filename
  );
  modalTempBuffer = studioBuffer;
  studioStartSec.value = 0;
  studioEndSec.value = studioBuffer.duration;
  drawStudioWaveforms();
  showToast("↩ Audio original restaurado");
}

function applyStudioFade(isFadeIn) {
  if (!studioBuffer) return;
  const sr = studioBuffer.sampleRate;
  const samples = Math.min(studioBuffer.length, Math.floor(sr * 1.5));
  for (let ch = 0; ch < studioBuffer.numberOfChannels; ch++) {
    const data = studioBuffer.getChannelData(ch);
    for (let i = 0; i < samples; i++) {
      const gain = i / samples;
      if (isFadeIn) data[i] *= gain;
      else data[studioBuffer.length - 1 - i] *= gain;
    }
  }
  drawStudioWaveforms();
  showToast(isFadeIn ? "📈 Fade In aplicado" : "📉 Fade Out aplicado");
}

function drawStudioWaveforms(playheadSec = null) {
  const canvas = studioWaveCanvasRef.value;
  if (!canvas || !studioBuffer) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const dur = studioBuffer.duration;
  const data = studioBuffer.getChannelData(0);
  const bars = Math.max(1, Math.floor(w / 4));
  const step = Math.floor(data.length / bars);
  const xStart = (studioStartSec.value / dur) * w;
  const xEnd = (studioEndSec.value / dur) * w;

  ctx.fillStyle = "rgba(240, 101, 83, 0.16)";
  ctx.fillRect(xStart, 24, xEnd - xStart, h - 32);

  for (let i = 0; i < bars; i++) {
    let peak = 0;
    for (let j = 0; j < step; j++) {
      const v = Math.abs(data[i * step + j] || 0);
      if (v > peak) peak = v;
    }
    const x = i * 4;
    ctx.fillStyle = x >= xStart && x <= xEnd ? "#cbd5e1" : "#475569";
    const barH = Math.max(4, peak * (h - 54));
    ctx.fillRect(x, 24 + (h - 32 - barH) / 2, 2.2, barH);
  }

  [xStart, xEnd].forEach(hx => {
    ctx.fillStyle = "#f06553";
    ctx.fillRect(hx - 1.5, 22, 3, h - 28);
    ctx.beginPath();
    ctx.arc(hx, h / 2 + 8, 16, 0, Math.PI * 2);
    ctx.fill();
  });

  if (playheadSec !== null) {
    const px = (playheadSec / dur) * w;
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(px - 1, 20, 2, h - 24);
  }

  const ovCanvas = studioOverviewCanvasRef.value;
  if (ovCanvas) {
    ovCanvas.width = ovCanvas.parentElement.getBoundingClientRect().width;
    ovCanvas.height = ovCanvas.parentElement.getBoundingClientRect().height;
    const octx = ovCanvas.getContext("2d");
    octx.clearRect(0, 0, ovCanvas.width, ovCanvas.height);
    octx.strokeStyle = "#f06553";
    octx.lineWidth = 2;
    octx.strokeRect(
      (studioStartSec.value / dur) * ovCanvas.width,
      2,
      ((studioEndSec.value - studioStartSec.value) / dur) * ovCanvas.width,
      ovCanvas.height - 4
    );
  }
}

function onStudioPointerDown(e) {
  if (!studioBuffer || !studioWaveCanvasRef.value) return;
  const rect = studioWaveCanvasRef.value.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  const sec = ratio * studioBuffer.duration;
  studioDraggingHandle.value =
    Math.abs(sec - studioStartSec.value) <= Math.abs(sec - studioEndSec.value)
      ? "start"
      : "end";
  e.currentTarget.setPointerCapture(e.pointerId);
}

function onStudioPointerMove(e) {
  if (
    !studioDraggingHandle.value ||
    !studioBuffer ||
    !studioWaveCanvasRef.value
  )
    return;
  const rect = studioWaveCanvasRef.value.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  const sec = ratio * studioBuffer.duration;
  if (studioDraggingHandle.value === "start") {
    studioStartSec.value = Math.min(sec, studioEndSec.value - 0.15);
  } else {
    studioEndSec.value = Math.max(sec, studioStartSec.value + 0.15);
  }
  drawStudioWaveforms();
}

function toggleStudioPlayback() {
  if (studioIsPlaying.value) {
    stopStudioPlayback();
    return;
  }
  if (!studioBuffer) return;
  ensureAudioContext();
  stopStudioPlayback();

  studioSourceNode = audioCtx.createBufferSource();
  studioSourceNode.buffer = studioBuffer;

  studioEqLow = audioCtx.createBiquadFilter();
  studioEqLow.type = "lowshelf";
  studioEqLow.frequency.value = 250;
  studioEqLow.gain.value = studioEqValues.low;

  studioEqMid = audioCtx.createBiquadFilter();
  studioEqMid.type = "peaking";
  studioEqMid.frequency.value = 1200;
  studioEqMid.gain.value = studioEqValues.mid;

  studioEqHigh = audioCtx.createBiquadFilter();
  studioEqHigh.type = "highshelf";
  studioEqHigh.frequency.value = 4000;
  studioEqHigh.gain.value = studioEqValues.high;

  studioGainNode = audioCtx.createGain();
  studioGainNode.gain.value = studioEqValues.gain;

  studioSourceNode.connect(studioEqLow);
  studioEqLow.connect(studioEqMid);
  studioEqMid.connect(studioEqHigh);
  studioEqHigh.connect(studioGainNode);
  studioGainNode.connect(audioCtx.destination);

  const dur = Math.max(0.05, studioEndSec.value - studioStartSec.value);
  studioPlayStartCtxTime = audioCtx.currentTime;
  studioPlayOffsetSec = studioStartSec.value;
  const thisSource = studioSourceNode;
  thisSource.start(0, studioStartSec.value, dur);
  studioIsPlaying.value = true;

  thisSource.onended = () => {
    if (thisSource !== studioSourceNode) return;
    if (studioIsPlaying.value && studioLoop.value) toggleStudioPlayback();
    else stopStudioPlayback();
  };

  const animate = () => {
    if (!studioIsPlaying.value) return;
    drawStudioWaveforms(
      studioPlayOffsetSec + (audioCtx.currentTime - studioPlayStartCtxTime)
    );
    studioAnimFrame = requestAnimationFrame(animate);
  };
  studioAnimFrame = requestAnimationFrame(animate);
}

function stopStudioPlayback() {
  studioIsPlaying.value = false;
  cancelAnimationFrame(studioAnimFrame);
  if (studioSourceNode) {
    const old = studioSourceNode;
    studioSourceNode = null;
    try {
      old.stop();
    } catch {
      // ignore
    }
  }
  if (studioBuffer) drawStudioWaveforms();
}

/* ================= FORMATO ================= */
function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatTimeMs(ms) {
  if (!isFinite(ms) || ms < 0) return "00:00.000";
  const totalSec = ms / 1000;
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  const remMs = Math.floor(ms % 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(remMs).padStart(3, "0")}`;
}

function formatCueShortTime(sec) {
  if (typeof sec !== "number" || !isFinite(sec) || sec < 0) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec * 10) % 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${tenths}`;
}

function isLightColor(hex) {
  const c = hex.replace("#", "");
  if (c.length !== 6) return true;
  const r = parseInt(c.substr(0, 2), 16);
  const g = parseInt(c.substr(2, 2), 16);
  const b = parseInt(c.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

onMounted(async () => {
  loadState();
  await hydrateAudioMapFromDexie(audioFilesMap);
});

const handleCloudShowsUpdated = async () => {
  loadState();
  await hydrateAudioMapFromDexie(audioFilesMap);
};
if (typeof window !== "undefined") {
  window.addEventListener(
    "showbeat:cloud-shows-updated",
    handleCloudShowsUpdated
  );
  window.addEventListener(
    "showbeat:cloud-audios-hydrated",
    handleCloudShowsUpdated
  );
}

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener(
      "showbeat:cloud-shows-updated",
      handleCloudShowsUpdated
    );
    window.removeEventListener(
      "showbeat:cloud-audios-hydrated",
      handleCloudShowsUpdated
    );
  }
  stopStudioPlayback();
  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
});
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Inter:wght@500;600;700;800&display=swap");

.showbeat-host {
  --bg-canvas: #0d8fd8;
  --bar-bg: #f4f6f9;
  --btn-white: #ffffff;
  --btn-blue: #0077ff;
  --btn-blue-dark: #1d4ed8;
  --btn-orange: #ff9800;
  --btn-green: #00c805;
  --text-dark: #0f172a;
  --text-light: #ffffff;
  --shadow-soft: 0 4px 0 rgba(0, 0, 0, 0.16);

  background-color: #0b192c;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: max(8px, env(safe-area-inset-top))
    max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom))
    max(8px, env(safe-area-inset-left));
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  user-select: none;
}

.font-display {
  font-family: "Fredoka", "Inter", sans-serif;
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.row-gap {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.row-gap-sm {
  display: flex;
  align-items: center;
  gap: 6px;
}
.row-end {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
.full-w {
  width: 100%;
}
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-shell {
  width: 100%;
  max-width: 1140px;
  min-height: 610px;
  background: linear-gradient(180deg, #1b9ce5 0%, #0d8fd8 100%);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55);
  position: relative;
  display: flex;
  flex-direction: column;
}

.view-screen {
  display: none;
  flex: 1;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.view-screen.active {
  display: flex;
}

/* HOME */
.home-screen {
  background: radial-gradient(circle at 50% 25%, #2ab0f6 0%, #0d8fd8 75%);
  justify-content: space-between;
  padding: 18px 24px 20px;
}
.magic-logo-badge {
  background: #ffffff;
  border: 3px solid #0f172a;
  border-radius: 14px;
  padding: 6px 18px;
  box-shadow: 0 5px 0 rgba(0, 0, 0, 0.22);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  transform: rotate(-1.5deg);
}
.logo-title {
  font-size: 1.7rem;
  font-weight: 800;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
}
.text-blue {
  color: #2563eb;
}
.logo-sub {
  background: #0f172a;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.28em;
  padding: 2px 12px;
  border-radius: 4px;
}
.show-selector-card {
  background: #0066cc;
  border-radius: 28px;
  padding: 20px 24px 24px;
  box-shadow:
    0 10px 0 #004999,
    0 18px 30px rgba(0, 0, 0, 0.25);
  max-width: 840px;
  width: 100%;
  margin: auto;
}
.text-outline-blue {
  text-shadow:
    0 2px 0 #084298,
    -1px -1px 0 #084298,
    1px -1px 0 #084298,
    -1px 1px 0 #084298,
    1px 1px 0 #084298;
}
.home-greeting {
  font-size: 2rem;
  font-weight: 700;
  color: #fff;
  text-align: center;
  margin: 0 0 4px;
}
.home-question {
  font-size: 1.35rem;
  font-weight: 700;
  color: #fff;
  text-align: center;
  margin: 0 0 16px;
}
.show-carousel-tray {
  background: #eef6ff;
  border-radius: 22px;
  padding: 18px 16px;
  box-shadow: inset 0 3px 6px rgba(0, 40, 100, 0.12);
  display: flex;
  align-items: center;
  gap: 14px;
  overflow-x: auto;
}
.show-item-card {
  flex: 0 0 auto;
  min-width: 122px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.show-circle-avatar {
  width: 82px;
  height: 82px;
  border-radius: 50%;
  border: 4px solid #ffffff;
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.3rem;
}
.add-avatar {
  background: #ffffff;
  border: 4px dashed #60a5fa;
  color: #2563eb;
  font-weight: 900;
}
.show-item-label {
  font-weight: 700;
  color: #1e3a8a;
  font-size: 0.88rem;
  max-width: 115px;
  text-align: center;
}
.round-nav-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #f8fafc;
  border: 3px solid #e2e8f0;
  box-shadow: 0 5px 0 rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.quick-load-btn {
  background: #ffffff;
  color: #0f172a;
  font-weight: 700;
  font-size: 0.85rem;
  padding: 10px 16px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
}
.home-storage-info {
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.78rem;
  font-weight: 700;
}

/* AJUSTES */
.settings-screen {
  background: #eaf5ff;
  color: #0f172a;
  padding-bottom: 24px;
}
.settings-header {
  background: #ffffff;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.circle-back-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 1.4rem;
  font-weight: 900;
  cursor: pointer;
}
.settings-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1d4ed8;
  margin: 0;
}
.settings-body {
  flex: 1;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}
.settings-pill-btn {
  background: linear-gradient(180deg, #1d5fd1 0%, #1549a8 100%);
  color: #ffffff;
  border: none;
  border-radius: 999px;
  height: 66px;
  padding: 0 26px;
  font-size: 1.15rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 6px 0 #0d3278;
  cursor: pointer;
}
.settings-pill-btn.span-2 {
  grid-column: span 2;
}
.settings-subpanel {
  margin-top: 22px;
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  border: 2px solid #bfdbfe;
}
.subpanel-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 10px;
}
.subpanel-title.blue {
  color: #1e40af;
}
.subpanel-title.red {
  color: #dc2626;
}
.subpanel-desc {
  font-size: 0.88rem;
  color: #475569;
  margin: 0 0 12px;
}
.subpanel-input {
  flex: 1;
  height: 44px;
  border-radius: 12px;
  border: 2px solid #bfdbfe;
  padding: 0 14px;
  font-weight: 700;
  outline: none;
}
.subpanel-btn {
  height: 44px;
  padding: 0 20px;
  border-radius: 12px;
  border: none;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
}
.subpanel-btn.green {
  background: #16a34a;
}
.subpanel-btn.red {
  background: #dc2626;
}
.subpanel-btn.blue {
  background: #2563eb;
}
.subpanel-btn.amber {
  background: #f59e0b;
}
.subpanel-btn.gray {
  background: #e2e8f0;
  color: #334155;
}
.settings-footer {
  text-align: center;
  font-size: 0.78rem;
  color: #3b82f6;
  font-weight: 600;
}

/* MESA DE SONIDO */
.desk-screen {
  background-color: var(--bg-canvas);
  gap: 12px;
  padding-bottom: 12px;
}
.top-bar {
  background-color: var(--bar-bg);
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom-left-radius: 16px;
  border-bottom-right-radius: 16px;
  flex-wrap: wrap;
}
.top-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pill-btn {
  border: none;
  border-radius: 16px;
  height: 44px;
  padding: 0 14px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: var(--shadow-soft);
}
.btn-back {
  background-color: var(--btn-blue);
  color: #fff;
  width: 54px;
  font-size: 1.35rem;
}
.btn-reset {
  background-color: var(--btn-orange);
  color: #fff;
  width: 52px;
  font-size: 1.25rem;
}
.btn-timer {
  background-color: var(--btn-green);
  color: #fff;
  min-width: 132px;
}
.btn-timer.armed {
  background-color: #f59e0b;
  outline: 3px solid #fff;
}
.btn-timer.counting {
  background-color: #ef4444;
  outline: 3px solid #fff;
}
.btn-edit-mode {
  background-color: #e2e8f0;
  color: #0f172a;
  border: 2px solid #cbd5e1;
}
.btn-edit-mode.active {
  background-color: #facc15;
  border-color: #ca8a04;
}

.vol-slider-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #e9edf3;
  border-radius: 999px;
  padding: 0 14px 0 12px;
  height: 48px;
}
.vol-icon-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
}
.vol-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 160px;
  height: 20px;
  border-radius: 999px;
  background:
    linear-gradient(90deg, #4ee3e3 0%, #4cef4f 100%) 0 0 / var(--pct) 100%
      no-repeat,
    #f1f3f6;
  cursor: pointer;
}
.vol-percent {
  color: #0f172a;
  font-weight: 800;
  font-size: 0.85rem;
  min-width: 44px;
  text-align: right;
}
.transport-pill {
  display: flex;
  background-color: var(--btn-orange);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-soft);
  height: 44px;
}
.transport-pill button {
  background: transparent;
  border: none;
  color: #fff;
  width: 52px;
  font-size: 1.15rem;
  cursor: pointer;
}
.profile-pill-info {
  background: #e2e8f0;
  color: var(--text-dark);
  padding: 6px 12px;
  border-radius: 14px;
  font-size: 0.85rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.main-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 14px;
  padding: 0 14px;
}
.left-pad-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 82px);
  gap: 10px;
}
.pad-btn {
  background-color: var(--btn-white);
  color: var(--text-dark);
  border: none;
  border-radius: 14px;
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}
.pad-btn.empty-slot {
  opacity: 0.88;
}
.edit-mode-active .pad-btn,
.edit-mode-active .blue-slot-btn {
  outline: 2.5px dashed #facc15;
  outline-offset: -3px;
}
.edit-pencil-tag {
  position: absolute;
  top: 4px;
  right: 6px;
  font-size: 0.72rem;
  background: rgba(15, 23, 42, 0.75);
  color: #facc15;
  border-radius: 6px;
  padding: 1px 5px;
}
.pad-btn.playing,
.blue-slot-btn.playing {
  background-color: #16a34a !important;
  color: #ffffff !important;
  outline: 3px solid #fef08a !important;
}
.pad-btn.scheduled,
.blue-slot-btn.scheduled {
  background-color: #f59e0b !important;
  color: #ffffff !important;
}
.pad-title {
  font-weight: 800;
  font-size: 0.92rem;
  line-height: 1.2;
  max-width: 100%;
  word-break: break-word;
}
.playing-badge {
  font-size: 0.66rem;
  font-weight: 800;
  margin-top: 4px;
  background: rgba(0, 0, 0, 0.28);
  color: #fff;
  padding: 2px 7px;
  border-radius: 999px;
}
.empty-plus {
  color: #94a3b8;
  font-weight: 800;
  font-size: 1.3rem;
}
.empty-plus.light {
  color: #bfdbfe;
}

.right-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.progress-card {
  background: linear-gradient(90deg, #b59b2d 0%, #c8ad37 100%);
  border-radius: 14px;
  padding: 8px 14px;
  height: 82px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: var(--shadow-soft);
  color: #fff;
}
.now-playing-banner {
  font-size: 0.85rem;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.progress-track {
  width: 100%;
  height: 7px;
  background: rgba(255, 255, 255, 0.45);
  border-radius: 999px;
  position: relative;
  cursor: pointer;
}
.progress-fill {
  height: 100%;
  background: #ffffff;
  border-radius: 999px;
}
.progress-thumb {
  width: 16px;
  height: 16px;
  background: #ffffff;
  border-radius: 50%;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
}
.cue-markers-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.cue-track-pin {
  position: absolute;
  top: 50%;
  width: 5px;
  height: 13px;
  border-radius: 2px;
  border: 1px solid #fff;
  transform: translate(-50%, -50%);
}
.time-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 700;
}

.right-blue-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(3, 82px);
  gap: 10px;
}
.blue-slot-btn {
  background-color: var(--btn-blue-dark);
  color: var(--text-light);
  border: none;
  border-radius: 14px;
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  padding: 8px 10px;
  font-weight: 800;
  font-size: 0.92rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.hot-cue-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: 82px;
  gap: 8px;
}
.hot-cue-btn {
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  color: #cbd5e1;
  border: 2px solid #334155;
  border-radius: 14px;
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  position: relative;
}
.hot-cue-btn.assigned {
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.85);
}
.hot-cue-btn.cue-0.assigned {
  background: linear-gradient(180deg, #ef4444 0%, #b91c1c 100%);
}
.hot-cue-btn.cue-1.assigned {
  background: linear-gradient(180deg, #f97316 0%, #c2410c 100%);
}
.hot-cue-btn.cue-2.assigned {
  background: linear-gradient(180deg, #eab308 0%, #a16207 100%);
}
.hot-cue-btn.cue-3.assigned {
  background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
}
.hot-cue-btn.cue-4.assigned {
  background: linear-gradient(180deg, #06b6d4 0%, #0e7490 100%);
}
.hot-cue-badge {
  font-size: 0.7rem;
  font-weight: 900;
}
.hot-cue-number {
  font-size: 1.1rem;
  font-weight: 900;
  line-height: 1;
}
.hot-cue-time {
  font-size: 0.65rem;
  font-weight: 800;
  background: rgba(0, 0, 0, 0.28);
  padding: 1px 5px;
  border-radius: 6px;
}
.hot-cue-clear-x {
  position: absolute;
  top: 3px;
  right: 4px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.75);
  color: #fff;
  font-size: 0.7rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bottom-bar {
  padding: 4px 14px 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.desk-selector {
  display: flex;
  align-items: center;
  gap: 8px;
}
.desk-page-btn {
  width: 50px;
  height: 46px;
  border-radius: 14px;
  border: none;
  background-color: var(--btn-white);
  color: var(--text-dark);
  font-size: 1.1rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: var(--shadow-soft);
}
.desk-page-btn.active {
  background-color: var(--btn-blue);
  color: #ffffff;
}
.bottom-right-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}
.skip-2s-btn {
  width: 64px;
  height: 46px;
  border-radius: 14px;
  border: none;
  background-color: var(--btn-blue);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.82rem;
  cursor: pointer;
}
.bottom-transport {
  display: flex;
  background-color: var(--btn-orange);
  border-radius: 14px;
  overflow: hidden;
  height: 46px;
}
.bottom-transport button {
  background: transparent;
  border: none;
  color: #fff;
  width: 58px;
  font-size: 1.15rem;
  cursor: pointer;
}
.bottom-transport button.active-mode {
  background: rgba(0, 0, 0, 0.26);
}

/* MAGIC STUDIO */
.studio-screen {
  background-color: #1f242d;
  color: #f8fafc;
}
.studio-topbar {
  background: #262c36;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid #333b48;
}
.studio-back-btn {
  background: none;
  border: none;
  color: #fff;
  font-size: 1.5rem;
  font-weight: 900;
  cursor: pointer;
}
.studio-title {
  font-weight: 800;
  font-size: 1.05rem;
}
.studio-pill {
  background: #2f3744;
  color: #e2e8f0;
  border: 1px solid #404a59;
  border-radius: 999px;
  padding: 8px 16px;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}
.studio-pill.save-red {
  background: #f06553;
  color: #ffffff;
  border-color: #f06553;
}
.studio-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.studio-workarea {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
  gap: 12px;
}
.studio-wave-box {
  flex: 1;
  min-height: 240px;
  background: #252b36;
  border-radius: 16px;
  border: 1px solid #334155;
  overflow: hidden;
}
.studio-overview-box {
  height: 44px;
  background: #252b36;
  border-radius: 12px;
  border: 1px solid #334155;
  overflow: hidden;
}
.studio-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
}
.studio-subtoolbar {
  background: #282f3c;
  border-radius: 12px;
  padding: 10px 14px;
  border: 1px solid #475569;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 14px;
  flex-wrap: wrap;
}
.studio-slider-lbl {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 700;
}
.studio-round-btn {
  width: 52px;
  height: 44px;
  border-radius: 999px;
  border: 2px solid #f06553;
  background: transparent;
  color: #e2e8f0;
  font-size: 1.1rem;
  cursor: pointer;
}
.studio-hint-pill {
  background: #2c3340;
  color: #cbd5e1;
  font-size: 0.8rem;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid #475569;
  display: flex;
  align-items: center;
  gap: 12px;
}
.studio-readout {
  color: #fcd34d;
  font-weight: 800;
}
.studio-play-btn {
  width: 64px;
  height: 44px;
  border-radius: 999px;
  border: 2px solid #f06553;
  background: #2c3340;
  color: #f06553;
  font-weight: 900;
  font-size: 1.1rem;
  cursor: pointer;
}
.studio-sidebar {
  width: 80px;
  background: #262c36;
  border-left: 1px solid #334155;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
  padding: 12px 4px;
}
.studio-tool-btn {
  width: 68px;
  padding: 10px 4px;
  border-radius: 12px;
  background: transparent;
  border: 1.5px solid transparent;
  color: #cbd5e1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}
.studio-tool-btn.active {
  border-color: #f06553;
  color: #f06553;
  background: rgba(240, 101, 83, 0.1);
}

/* MODALES */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(6, 20, 42, 0.72);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 12px;
}
.modal-backdrop.open {
  display: flex;
}
.button-editor-card {
  background: #ffffff;
  border: 6px solid #0077ff;
  border-radius: 28px;
  width: 100%;
  max-width: 860px;
  padding: 20px 22px 28px;
  position: relative;
  box-shadow: 0 25px 55px rgba(0, 0, 0, 0.55);
  color: #0f172a;
}
.close-x-circle {
  position: absolute;
  top: -18px;
  right: -18px;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #e0f2fe;
  border: 4px solid #ffffff;
  color: #0284c7;
  font-size: 1.4rem;
  font-weight: 900;
  cursor: pointer;
}
.editor-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 22px;
}
.editor-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.editor-two-col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.ed-btn {
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 16px;
  color: #fff;
  font-weight: 800;
  font-size: 1.05rem;
  cursor: pointer;
}
.ed-btn.ed-sm {
  height: 44px;
  font-size: 0.85rem;
}
.ed-btn.green {
  background: #00c805;
  box-shadow: 0 4px 0 #008f04;
}
.ed-btn.orange {
  background: linear-gradient(180deg, #ffb703 0%, #fb8500 100%);
  box-shadow: 0 4px 0 #c96a00;
}
.ed-name-input {
  width: 100%;
  height: 48px;
  border-radius: 16px;
  border: none;
  background: #bae6fd;
  color: #1e293b;
  font-weight: 800;
  text-align: center;
  font-size: 1.05rem;
  outline: none;
}
.ed-color-bar {
  width: 100%;
  height: 48px;
  border-radius: 16px;
  background: #6384ff;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
  font-weight: 800;
}
.color-swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #fff;
  cursor: pointer;
}
.color-picker-native {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  cursor: pointer;
}
.ed-select {
  height: 44px;
  border-radius: 16px;
  border: none;
  background: #0077ff;
  color: #fff;
  font-weight: 800;
  font-size: 0.85rem;
  padding: 0 10px;
}
.ed-delay-row {
  height: 48px;
  border-radius: 16px;
  background: #f0f9ff;
  border: 2px solid #bae6fd;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ed-delay-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #bae6fd;
  padding: 4px 12px;
  border-radius: 999px;
  font-weight: 800;
}
.ed-delay-input {
  width: 44px;
  border: none;
  background: transparent;
  text-align: center;
  font-weight: 800;
  outline: none;
}
.ed-file-bar {
  height: 48px;
  border-radius: 16px;
  background: #8c8c8c;
  padding: 0 6px 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
}
.ed-preview-btn {
  width: 44px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: #00c805;
  color: #fff;
  font-weight: 900;
  cursor: pointer;
}
.ed-wave-box {
  height: 64px;
  border-radius: 16px;
  border: 2px solid #cbd5e1;
  background: #f8fafc;
  overflow: hidden;
}
.ed-wave-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: ew-resize;
}
.ed-time-badge {
  height: 36px;
  border-radius: 999px;
  background: #bae6fd;
  color: #334155;
  font-weight: 800;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ed-slider-hdr {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 800;
  color: #475569;
  margin-bottom: 4px;
}
.ed-green-track {
  height: 36px;
  border-radius: 999px;
  background: #00c805;
  padding: 0 14px;
  display: flex;
  align-items: center;
}
.editor-footer-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
  margin-bottom: -44px;
}
.ed-footer-btn {
  padding: 0 32px;
  height: 44px;
  border-radius: 16px;
  border: none;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
}
.ed-footer-btn.blue {
  background: #0077ff;
  box-shadow: 0 4px 0 #0051b3;
}
.ed-footer-btn.orange {
  background: #ff9800;
  box-shadow: 0 4px 0 #c66900;
}

.new-show-card {
  background: #ffffff;
  border: 4px solid #2563eb;
  border-radius: 24px;
  padding: 24px;
  max-width: 420px;
  width: 100%;
}
.new-show-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1d4ed8;
  text-align: center;
  margin: 0 0 16px;
}
.icon-opt {
  font-size: 1.4rem;
  padding: 6px;
  border-radius: 12px;
  border: 2px solid transparent;
  background: #f1f5f9;
  cursor: pointer;
}
.icon-opt.selected {
  background: #dbeafe;
  border-color: #3b82f6;
}

.toast-box {
  position: fixed;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%) translateY(100px);
  background: #0f172a;
  color: #ffffff;
  border: 2px solid #38bdf8;
  padding: 10px 20px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9rem;
  z-index: 100;
  transition: transform 0.25s ease;
  pointer-events: none;
}
.toast-box.show {
  transform: translateX(-50%) translateY(0);
}

/* ===== DISEÑO RESPONSIVO (PC, TABLET Y TELÉFONO) ===== */
.board-shell,
.top-controls-row,
.bottom-bar {
  max-width: 100%;
  box-sizing: border-box;
}

@media (max-width: 1080px) {
  .main-grid {
    grid-template-columns: 1.15fr 1fr;
    gap: 10px;
    padding: 0 10px;
  }
  .left-pad-grid {
    grid-template-rows: repeat(4, minmax(72px, 1fr));
    gap: 8px;
  }
  .right-blue-grid {
    grid-template-rows: repeat(3, minmax(72px, 1fr));
    gap: 8px;
  }
  .hot-cue-row {
    grid-template-rows: minmax(72px, 1fr);
    gap: 6px;
  }
  .pad-title,
  .blue-slot-btn {
    font-size: 0.84rem;
  }
}

@media (max-width: 860px) {
  .main-grid,
  .editor-grid,
  .settings-grid {
    grid-template-columns: 1fr;
  }
  .settings-pill-btn.span-2 {
    grid-column: span 1;
  }
  .right-panel {
    order: -1;
  }
  .top-controls-row,
  .bottom-bar {
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 10px;
  }
}

@media (max-width: 600px) {
  .board-shell {
    padding: 6px !important;
    border-radius: 14px !important;
  }
  .main-grid {
    padding: 0 4px;
    gap: 10px;
  }
  .left-pad-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(8, minmax(64px, auto));
    gap: 8px;
  }
  .right-blue-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(3, minmax(64px, auto));
    gap: 8px;
  }
  .hot-cue-row {
    grid-template-columns: repeat(5, 1fr);
    grid-template-rows: 68px;
    gap: 5px;
  }
  .hot-cue-badge {
    font-size: 0.62rem;
  }
  .hot-cue-number {
    font-size: 0.95rem;
  }
  .hot-cue-time {
    font-size: 0.58rem;
    padding: 1px 3px;
  }
  .progress-card {
    height: auto;
    min-height: 76px;
    padding: 8px 10px;
  }
  .editor-two-col {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) and (orientation: landscape) {
  .main-grid {
    grid-template-columns: 1.3fr 1fr;
  }
  .right-panel {
    order: 0;
  }
  .left-pad-grid {
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(4, 58px);
    gap: 6px;
  }
  .right-blue-grid {
    grid-template-rows: repeat(3, 58px);
    gap: 6px;
  }
  .hot-cue-row {
    grid-template-rows: 58px;
  }
}

/* ===== OPTIMIZACIÓN PARA CELULAR EN HORIZONTAL (PANTALLA BAJA <= 540px) ===== */
@media (max-height: 540px) {
  /* 1. Pantalla de selección de Show (Inicio) */
  .show-selector-card {
    padding: 8px 12px !important;
    margin: 2px auto !important;
    max-width: 96vw !important;
    border-radius: 16px !important;
  }
  .home-greeting {
    font-size: 1.05rem !important;
    margin: 0 0 2px 0 !important;
    line-height: 1.1 !important;
  }
  .home-question {
    font-size: 0.8rem !important;
    margin: 0 0 6px 0 !important;
    line-height: 1.1 !important;
  }
  .show-carousel-tray {
    padding: 6px 8px !important;
    gap: 10px !important;
    border-radius: 14px !important;
  }
  .show-item-card {
    min-width: 74px !important;
    gap: 3px !important;
  }
  .show-circle-avatar {
    width: 52px !important;
    height: 52px !important;
    font-size: 1.5rem !important;
  }
  .show-item-label {
    font-size: 0.72rem !important;
  }
  .round-nav-btn {
    width: 34px !important;
    height: 34px !important;
    font-size: 0.9rem !important;
  }
  .quick-load-btn {
    height: 32px !important;
    padding: 0 10px !important;
    font-size: 0.75rem !important;
  }

  /* 2. Mesa de sonido en vivo: TODO EN 1 SOLA PANTALLA SIN SCROLL */
  .board-shell {
    padding: 4px 6px !important;
    margin: 2px auto !important;
    border-radius: 12px !important;
    min-height: calc(100dvh - 34px) !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
  }

  /* Barra blanca superior en 1 sola línea compacta */
  .board-top-bar,
  .top-bar,
  .top-controls-row {
    display: flex !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 3px 6px !important;
    margin-bottom: 4px !important;
    border-radius: 12px !important;
    gap: 4px !important;
    min-height: 34px !important;
    overflow-x: auto !important;
  }
  .top-group {
    display: flex !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    gap: 4px !important;
  }
  .pill-btn {
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 9px !important;
    font-size: 0.72rem !important;
    border-radius: 999px !important;
    white-space: nowrap !important;
  }
  .btn-back,
  .btn-reset {
    width: 28px !important;
    padding: 0 !important;
  }
  .vol-slider-wrap {
    height: 28px !important;
    padding: 0 8px !important;
    gap: 4px !important;
  }
  .vol-slider {
    width: 68px !important;
  }
  .vol-percent {
    font-size: 0.7rem !important;
  }
  .transport-pill {
    height: 28px !important;
    padding: 0 6px !important;
    gap: 4px !important;
  }
  .transport-pill button {
    width: 24px !important;
    height: 24px !important;
    font-size: 0.75rem !important;
  }
  .profile-pill-info {
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 0.72rem !important;
    white-space: nowrap !important;
  }

  /* Cuerpo central de pads + derecha */
  .main-grid {
    grid-template-columns: 1.42fr 1fr !important;
    gap: 6px !important;
    padding: 0 2px !important;
    flex: 1 !important;
  }
  .right-panel {
    order: 0 !important;
    gap: 4px !important;
  }
  .left-pad-grid {
    grid-template-columns: repeat(4, 1fr) !important;
    grid-template-rows: repeat(4, minmax(36px, 1fr)) !important;
    gap: 4px !important;
  }
  .right-blue-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    grid-template-rows: repeat(3, minmax(34px, 1fr)) !important;
    gap: 4px !important;
  }
  .progress-card {
    height: 40px !important;
    min-height: 40px !important;
    padding: 3px 8px !important;
    border-radius: 9px !important;
  }
  .now-playing-banner {
    font-size: 0.66rem !important;
    line-height: 1.1 !important;
  }
  .progress-track {
    height: 4px !important;
  }
  .progress-thumb {
    width: 11px !important;
    height: 11px !important;
  }
  .time-row {
    font-size: 0.6rem !important;
  }
  .hot-cue-row {
    grid-template-columns: repeat(5, 1fr) !important;
    grid-template-rows: minmax(36px, 1fr) !important;
    gap: 3px !important;
  }
  .hot-cue-btn {
    border-radius: 8px !important;
    border-width: 1.5px !important;
    gap: 0 !important;
  }
  .hot-cue-badge {
    font-size: 0.5rem !important;
    line-height: 1 !important;
  }
  .hot-cue-number {
    font-size: 0.76rem !important;
    line-height: 1 !important;
  }
  .hot-cue-time {
    display: none !important;
  }
  .pad-btn,
  .blue-slot-btn {
    border-radius: 8px !important;
    padding: 2px 4px !important;
  }
  .pad-title,
  .blue-slot-btn {
    font-size: 0.66rem !important;
    line-height: 1.05 !important;
  }
  .empty-plus {
    font-size: 0.95rem !important;
  }
  .playing-badge {
    display: none !important;
  }

  /* Igualar altura exacta de los 16 pads con el panel derecho en pantalla baja */
  .main-grid {
    align-items: stretch !important;
    min-height: 0 !important;
    overflow: hidden !important;
  }
  .left-pad-grid {
    height: 100% !important;
    min-height: 0 !important;
    grid-template-columns: repeat(4, 1fr) !important;
    grid-template-rows: repeat(4, minmax(0, 1fr)) !important;
    gap: 5px !important;
  }
  .right-panel {
    height: 100% !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    gap: 5px !important;
  }
  .right-blue-grid {
    flex: 1 !important;
    min-height: 0 !important;
    grid-template-columns: repeat(2, 1fr) !important;
    grid-template-rows: repeat(3, minmax(0, 1fr)) !important;
    gap: 5px !important;
  }
  .hot-cue-row {
    height: 44px !important;
    min-height: 44px !important;
    grid-template-rows: 1fr !important;
  }
  .pad-btn,
  .blue-slot-btn,
  .hot-cue-btn {
    aspect-ratio: auto !important;
    height: 100% !important;
    min-height: 0 !important;
    max-height: none !important;
  }

  /* Barra inferior de mesas y transporte en 1 sola línea delgada */
  .bottom-bar {
    padding: 4px 4px 0 4px !important;
    margin-top: 2px !important;
    min-height: 30px !important;
    flex-wrap: nowrap !important;
    gap: 4px !important;
  }
  .desk-page-btn {
    width: 26px !important;
    height: 26px !important;
    font-size: 0.72rem !important;
  }
  .skip-2s-btn,
  .bottom-transport button {
    height: 26px !important;
    min-height: 26px !important;
    padding: 0 7px !important;
    font-size: 0.68rem !important;
  }
}

/* ===== OPTIMIZACIÓN PARA TABLET EN HORIZONTAL (ALTURA 541px - 820px) ===== */
@media (min-height: 541px) and (max-height: 820px) {
  /* 1. Pantalla de selección de Show en Tablet */
  .show-selector-card {
    padding: 18px 24px !important;
    margin: 8px auto !important;
    max-width: 92vw !important;
  }
  .home-greeting {
    font-size: 1.65rem !important;
    margin-bottom: 4px !important;
  }
  .home-question {
    font-size: 1.05rem !important;
    margin-bottom: 14px !important;
  }
  .show-carousel-tray {
    padding: 14px 18px !important;
    gap: 18px !important;
  }
  .show-circle-avatar {
    width: 84px !important;
    height: 84px !important;
    font-size: 2.3rem !important;
  }

  /* 2. Mesa de sonido en vivo en Tablet (aprovecha todo el alto sin scroll) */
  .board-shell {
    padding: 8px 12px !important;
    margin: 4px auto !important;
  }
  .main-grid {
    grid-template-columns: 1.35fr 1fr !important;
    gap: 10px !important;
    padding: 0 8px !important;
  }
  .right-panel {
    order: 0 !important;
    gap: 8px !important;
  }
  .left-pad-grid {
    grid-template-columns: repeat(4, 1fr) !important;
    grid-template-rows: repeat(4, clamp(62px, 11.5vh, 78px)) !important;
    gap: 8px !important;
  }
  .right-blue-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    grid-template-rows: repeat(3, clamp(60px, 11vh, 76px)) !important;
    gap: 8px !important;
  }
  .progress-card {
    height: clamp(66px, 12vh, 80px) !important;
    min-height: 66px !important;
    padding: 6px 12px !important;
  }
  .hot-cue-row {
    grid-template-columns: repeat(5, 1fr) !important;
    grid-template-rows: clamp(60px, 11vh, 76px) !important;
    gap: 6px !important;
  }
  .pad-title,
  .blue-slot-btn {
    font-size: 0.85rem !important;
  }
}

/* PC grande: aprovechar más pantalla */
@media (min-width: 1500px) {
  .app-shell {
    max-width: 1360px;
  }
}

/* ===== Ajuste de altura real: la barra superior (App.vue) ocupa espacio y
   q-page ya no debe medir 100vh completo, o toda la app queda "scrolleable" ===== */
.showbeat-host {
  min-height: calc(100dvh - 38px) !important;
}

/* Celular en horizontal: todo en una sola pantalla, sin scroll de página */
@media (max-height: 540px) {
  .showbeat-host {
    min-height: calc(100dvh - 34px) !important;
    height: calc(100dvh - 34px);
    padding: 2px max(4px, env(safe-area-inset-right)) 2px
      max(4px, env(safe-area-inset-left)) !important;
    justify-content: stretch;
  }
  .app-shell {
    min-height: 0 !important;
    height: 100%;
    border-radius: 12px;
  }
  .view-screen.active {
    min-height: 0;
    overflow-y: auto;
  }
  .board-shell {
    min-height: 0 !important;
    height: 100%;
    margin: 0 auto !important;
  }
}

/* Tablet en horizontal: que el contenedor llene el alto disponible */
@media (min-height: 541px) and (max-height: 820px) {
  .app-shell {
    min-height: calc(100dvh - 54px);
  }
}

/* ===== Celular en horizontal: barra inferior, reproductor y panel de edición ===== */
@media (max-height: 540px) {
  /* Barra inferior: botones centrados y del mismo alto */
  .bottom-right-controls {
    gap: 6px;
    align-items: center;
  }
  .skip-2s-btn {
    width: 46px !important;
    height: 30px !important;
    min-height: 0 !important;
    padding: 0 !important;
    line-height: 1.05 !important;
    font-size: 0.62rem !important;
    white-space: nowrap;
  }
  .bottom-transport {
    height: 30px !important;
    align-items: stretch;
    border-radius: 10px;
  }
  .bottom-transport button {
    height: 100% !important;
    min-height: 0 !important;
    width: 44px;
    padding: 0 !important;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .desk-page-btn {
    min-height: 0 !important;
  }

  /* Reproductor: que el texto no se pise con los marcadores CUE */
  .progress-card {
    height: 50px !important;
    min-height: 50px !important;
    gap: 2px;
  }
  .progress-card .cue-track-pin {
    height: 12px !important;
  }
  .now-playing-banner {
    line-height: 1.2 !important;
  }

  /* Panel de edición del botón: 2 columnas compactas, sin salirse de la pantalla */
  .modal-backdrop {
    padding: 6px;
  }
  .button-editor-card {
    max-width: min(900px, 96vw);
    max-height: calc(100dvh - 12px);
    overflow-y: auto;
    border-width: 4px;
    border-radius: 18px;
    padding: 10px 14px 12px;
  }
  .close-x-circle {
    top: 4px;
    right: 4px;
    width: 30px;
    height: 30px;
    font-size: 1rem;
    border-width: 3px;
    z-index: 2;
  }
  .editor-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .editor-col,
  .editor-two-col {
    gap: 6px;
  }
  .ed-btn,
  .ed-btn.ed-sm,
  .ed-name-input,
  .ed-color-bar,
  .ed-delay-row,
  .ed-file-bar,
  .ed-select {
    height: 34px;
    border-radius: 12px;
    font-size: 0.8rem;
  }
  .ed-btn.ed-sm {
    font-size: 0.7rem;
  }
  .ed-color-bar {
    padding: 0 10px;
    font-size: 0.72rem;
  }
  .ed-delay-row {
    padding: 0 10px;
  }
  .ed-delay-pill {
    padding: 2px 10px;
  }
  .color-swatch {
    width: 18px;
    height: 18px;
  }
  .color-picker-native {
    width: 22px;
    height: 22px;
  }
  .ed-preview-btn {
    width: 36px;
    height: 28px;
    border-radius: 10px;
  }
  .ed-wave-box {
    height: 52px;
    border-radius: 12px;
  }
  .ed-time-badge {
    height: 28px;
    font-size: 0.75rem;
  }
  .ed-slider-hdr {
    font-size: 0.68rem;
    margin-bottom: 2px;
  }
  .ed-green-track {
    height: 28px;
  }
  .editor-footer-actions {
    margin: 8px 0 0;
    gap: 12px;
  }
  .ed-footer-btn {
    height: 34px;
    padding: 0 26px;
    border-radius: 12px;
  }
}

/* ===== Magic Studio en celular horizontal: todo en una sola pantalla ===== */
@media (max-height: 540px) {
  .studio-screen.view-screen.active {
    overflow: hidden;
  }
  .studio-topbar {
    padding: 4px 10px;
    gap: 6px;
    flex-wrap: nowrap;
  }
  .studio-topbar .row-gap {
    gap: 6px;
    flex-wrap: nowrap;
    min-width: 0;
  }
  .studio-back-btn {
    font-size: 1.2rem;
    padding: 0 4px;
    line-height: 1;
  }
  .studio-title {
    font-size: 0.85rem;
    max-width: 22vw;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .studio-pill {
    padding: 4px 10px;
    font-size: 0.7rem;
    white-space: nowrap;
  }
  .studio-main {
    min-height: 0;
  }
  .studio-workarea {
    padding: 6px 8px;
    gap: 6px;
    min-height: 0;
    min-width: 0;
  }
  .studio-wave-box {
    position: relative;
    min-height: 0;
    border-radius: 12px;
  }
  .studio-wave-box .studio-canvas {
    position: absolute;
    inset: 0;
  }
  .studio-overview-box {
    height: 28px;
    flex: none;
    border-radius: 10px;
  }
  .studio-subtoolbar {
    padding: 4px 8px;
    gap: 8px;
    flex: none;
  }
  .studio-slider-lbl {
    font-size: 0.7rem;
    gap: 4px;
  }
  .studio-workarea .row-between {
    flex: none;
    gap: 8px;
  }
  .studio-round-btn {
    width: 40px;
    height: 30px;
    font-size: 0.95rem;
  }
  .studio-hint-pill {
    font-size: 0.66rem;
    padding: 4px 10px;
    gap: 8px;
    min-width: 0;
  }
  .studio-play-btn {
    width: 48px;
    height: 30px;
    font-size: 0.95rem;
  }
  .studio-sidebar {
    width: 64px;
    padding: 4px 2px;
  }
  .studio-tool-btn {
    width: 56px;
    padding: 3px 2px;
    gap: 1px;
    font-size: 0.6rem;
    border-radius: 10px;
  }
  .studio-tool-btn span:first-child {
    font-size: 1rem;
    line-height: 1;
  }
}

/* =====================================================================
   TABLET (Y PC) EN HORIZONTAL  ·  >= 700px de ancho y >= 470px de alto
   Todo se escala con el tamaño real de la pantalla (vh / vw / clamp),
   así que cabe completo sin scroll en cualquier tablet.
   Va al FINAL del <style> para ganar sobre las reglas de celular.
   El celular horizontal (alto < 470px) NO se toca.
   ===================================================================== */
@media (min-width: 700px) and (min-height: 470px) {
  .showbeat-host {
    --tb-h: 40px;
    --gap: 8px;
    --ctl-h: 38px;
    --radius: 12px;
    height: calc(100vh - 40px) !important;
    min-height: 0 !important;
    justify-content: stretch !important;
    padding: 6px 8px !important;
  }
  .app-shell {
    max-width: 1500px !important;
    min-height: 0 !important;
    height: 100% !important;
    border-radius: 16px !important;
  }
  .view-screen.active {
    min-height: 0;
    overflow: hidden;
  }
  .home-screen.active,
  .settings-screen.active {
    overflow-y: auto;
  }
  .home-screen.active {
    padding: 10px 14px !important;
  }
  .logo-title {
    font-size: 1.3rem !important;
  }
  .magic-logo-badge {
    padding: 4px 16px !important;
  }
  .show-selector-card {
    max-width: 94% !important;
    padding: 12px 16px !important;
    margin: auto !important;
    border-radius: 28px !important;
  }
  .home-greeting {
    font-size: 1.5rem !important;
    margin: 0 0 4px !important;
  }
  .home-question {
    font-size: 1rem !important;
    margin: 0 0 8px !important;
  }
  .show-carousel-tray {
    padding: 10px 16px !important;
    gap: 12px !important;
    border-radius: 22px !important;
  }
  .show-item-card {
    min-width: 90px !important;
    gap: 6px !important;
  }
  .show-circle-avatar {
    width: 64px !important;
    height: 64px !important;
    font-size: 1.8rem !important;
  }
  .show-item-label {
    font-size: 0.78rem !important;
    max-width: 130px !important;
  }
  .round-nav-btn {
    width: 44px !important;
    height: 44px !important;
  }
  .quick-load-btn {
    height: auto !important;
    padding: 10px 16px !important;
    font-size: 0.85rem !important;
  }
  .home-storage-info {
    font-size: 0.66rem !important;
    text-align: center;
  }
  .settings-header {
    padding: 8px 14px !important;
  }
  .settings-title {
    font-size: 1.25rem !important;
  }
  .settings-body {
    padding: 10px 14px !important;
    justify-content: flex-start !important;
  }
  .settings-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
  }
  .settings-pill-btn {
    height: 48px !important;
    font-size: 0.95rem !important;
    padding: 0 16px !important;
  }
  .settings-pill-btn.span-2 {
    grid-column: span 2 !important;
  }
  .settings-subpanel {
    margin-top: 12px !important;
    padding: 12px !important;
  }
  .settings-footer {
    padding-top: 8px;
  }
  .desk-screen.active {
    gap: var(--gap) !important;
    padding: 0 0 6px !important;
  }
  .top-bar {
    flex: 0 0 auto !important;
    flex-wrap: nowrap !important;
    gap: 8px !important;
    margin: 0 !important;
    min-height: 0 !important;
    overflow: hidden !important;
    padding: 6px 8px !important;
    border-radius: 0 0 16px 16px !important;
  }
  .top-group {
    flex-wrap: nowrap !important;
    gap: 6px !important;
    min-width: 0;
  }
  .top-group:last-child {
    flex: 0 1 auto;
  }
  .pill-btn {
    height: var(--ctl-h) !important;
    min-height: 0 !important;
    padding: 0 10px !important;
    font-size: 0.8rem !important;
    border-radius: 16px !important;
    white-space: nowrap !important;
  }
  .btn-back,
  .btn-reset {
    width: calc(var(--ctl-h) * 1.15) !important;
    padding: 0 !important;
    font-size: 1.1rem !important;
  }
  .btn-timer {
    min-width: 92px !important;
  }
  .vol-slider-wrap {
    height: var(--ctl-h) !important;
    padding: 0 12px 0 10px !important;
    gap: 8px !important;
    flex: 0 1 auto;
  }
  .vol-slider {
    width: 70px !important;
  }
  .vol-percent {
    font-size: 0.8rem !important;
    min-width: 38px !important;
  }
  .transport-pill {
    height: var(--ctl-h) !important;
    padding: 0 !important;
    gap: 0 !important;
    border-radius: 16px !important;
  }
  .transport-pill button {
    width: calc(var(--ctl-h) * 1.2) !important;
    height: 100% !important;
    font-size: 1rem !important;
  }
  .profile-pill-info {
    height: var(--ctl-h) !important;
    padding: 0 12px !important;
    font-size: 0.76rem !important;
    max-width: 110px;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap !important;
  }
  .profile-pill-info span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .main-grid {
    flex: 1 1 0 !important;
    min-height: 0 !important;
    grid-template-columns: minmax(0, 1.42fr) minmax(0, 1fr) !important;
    grid-template-rows: minmax(0, 1fr) !important;
    gap: var(--gap) !important;
    padding: 0 8px !important;
    align-items: stretch !important;
    overflow: visible !important;
  }
  .left-pad-grid {
    height: 100% !important;
    min-height: 0 !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    grid-template-rows: repeat(4, minmax(0, 1fr)) !important;
    gap: var(--gap) !important;
  }
  .right-panel {
    order: 0 !important;
    height: 100% !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    gap: var(--gap) !important;
  }
  .progress-card {
    flex: 0 0 auto !important;
    height: 62px !important;
    min-height: 0 !important;
    padding: 6px 10px !important;
    border-radius: var(--radius) !important;
  }
  .now-playing-banner {
    font-size: 0.78rem !important;
    line-height: 1.2 !important;
  }
  .progress-track {
    height: 6px !important;
  }
  .progress-thumb {
    width: 14px !important;
    height: 14px !important;
  }
  .progress-card .cue-track-pin {
    height: 12px !important;
  }
  .time-row {
    font-size: 0.7rem !important;
  }
  .right-blue-grid {
    flex: 1 1 0 !important;
    min-height: 0 !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    grid-template-rows: repeat(3, minmax(0, 1fr)) !important;
    gap: var(--gap) !important;
  }
  .hot-cue-row {
    flex: 0 0 auto !important;
    height: 52px !important;
    min-height: 0 !important;
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
    grid-template-rows: minmax(0, 1fr) !important;
    gap: 4px !important;
  }
  .pad-btn,
  .blue-slot-btn,
  .hot-cue-btn {
    height: 100% !important;
    min-height: 0 !important;
    max-height: none !important;
    aspect-ratio: auto !important;
    border-radius: var(--radius) !important;
  }
  .pad-btn,
  .blue-slot-btn {
    padding: 4px 6px !important;
  }
  .pad-title,
  .blue-slot-btn {
    font-size: 0.78rem !important;
    line-height: 1.12 !important;
  }
  .pad-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
  }
  .playing-badge {
    display: inline-block !important;
    font-size: 0.56rem !important;
    margin-top: 3px !important;
    padding: 1px 7px !important;
  }
  .empty-plus {
    font-size: 1.1rem !important;
  }
  .edit-pencil-tag {
    font-size: 0.6rem !important;
  }
  .hot-cue-btn {
    border-width: 2px !important;
    gap: 1px !important;
  }
  .hot-cue-badge {
    font-size: 0.55rem !important;
    line-height: 1 !important;
  }
  .hot-cue-number {
    font-size: 0.9rem !important;
    line-height: 1 !important;
  }
  .hot-cue-time {
    display: inline-block !important;
    font-size: 0.52rem !important;
  }
  .bottom-bar {
    flex: 0 0 auto !important;
    flex-wrap: nowrap !important;
    gap: 10px !important;
    margin: 0 !important;
    min-height: 0 !important;
    padding: 0 10px !important;
  }
  .desk-selector {
    gap: 6px !important;
    min-width: 0;
    overflow-x: auto;
  }
  .desk-page-btn {
    flex: 0 0 auto;
    width: calc(var(--ctl-h) * 1.1) !important;
    height: var(--ctl-h) !important;
    min-height: 0 !important;
    font-size: 0.9rem !important;
    border-radius: 14px !important;
  }
  .bottom-right-controls {
    gap: 8px !important;
    flex: 0 0 auto;
  }
  .skip-2s-btn {
    width: calc(var(--ctl-h) * 1.5) !important;
    height: var(--ctl-h) !important;
    min-height: 0 !important;
    padding: 0 !important;
    line-height: 1.05 !important;
    font-size: 0.7rem !important;
    border-radius: 14px !important;
    white-space: nowrap;
  }
  .bottom-transport {
    height: var(--ctl-h) !important;
    border-radius: 14px !important;
  }
  .bottom-transport button {
    width: calc(var(--ctl-h) * 1.3) !important;
    height: 100% !important;
    min-height: 0 !important;
    padding: 0 !important;
    font-size: 0.95rem !important;
  }
  .studio-screen.view-screen.active {
    overflow: hidden;
  }
  .studio-topbar {
    flex: 0 0 auto;
    flex-wrap: nowrap !important;
    gap: 8px !important;
    padding: 6px 10px !important;
  }
  .studio-topbar .row-gap {
    flex-wrap: nowrap !important;
    gap: 8px !important;
    min-width: 0;
  }
  .studio-back-btn {
    font-size: 1.2rem !important;
    line-height: 1;
  }
  .studio-title {
    font-size: 0.9rem !important;
    max-width: 24vw;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .studio-pill {
    padding: 5px 10px !important;
    font-size: 0.72rem !important;
    white-space: nowrap;
  }
  .studio-main {
    flex: 1 1 0 !important;
    min-height: 0 !important;
  }
  .studio-workarea {
    padding: 8px 10px !important;
    gap: 6px !important;
    min-height: 0 !important;
    min-width: 0 !important;
  }
  .studio-wave-box {
    position: relative;
    flex: 1 1 0 !important;
    min-height: 0 !important;
  }
  .studio-wave-box .studio-canvas {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
  }
  .studio-overview-box {
    flex: none !important;
    height: 30px !important;
  }
  .studio-subtoolbar {
    flex: none;
    padding: 6px 14px !important;
    gap: 12px !important;
  }
  .studio-slider-lbl {
    font-size: 0.72rem !important;
  }
  .studio-workarea .row-between {
    flex: none;
    gap: 10px;
  }
  .studio-round-btn {
    width: 44px !important;
    height: var(--ctl-h) !important;
  }
  .studio-play-btn {
    width: 52px !important;
    height: var(--ctl-h) !important;
  }
  .studio-hint-pill {
    min-width: 0;
    font-size: 0.68rem !important;
    padding: 4px 14px !important;
    gap: 10px !important;
  }
  .studio-sidebar {
    width: 64px !important;
    padding: 8px 4px !important;
  }
  .studio-tool-btn {
    width: 54px !important;
    padding: 5px 4px !important;
    gap: 2px !important;
    font-size: 0.6rem !important;
  }
  .studio-tool-btn span:first-child {
    font-size: 1.05rem !important;
    line-height: 1;
  }
  .modal-backdrop {
    padding: 22px 16px 30px !important;
    align-items: flex-start !important;
    overflow-y: auto !important;
  }
  .button-editor-card,
  .new-show-card {
    margin: auto !important;
  }
  .button-editor-card {
    max-width: 100% !important;
    max-height: none !important;
    overflow: visible !important;
    border-width: 5px !important;
    border-radius: 22px !important;
    padding: 12px 14px 26px !important;
  }
  .close-x-circle {
    top: -16px !important;
    right: -16px !important;
    width: 40px !important;
    height: 40px !important;
    font-size: 1.15rem !important;
    border-width: 3px !important;
    z-index: 3;
  }
  .editor-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px !important;
  }
  .editor-col {
    gap: 6px !important;
    min-width: 0;
  }
  .editor-two-col {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }
  .ed-btn,
  .ed-name-input,
  .ed-color-bar,
  .ed-delay-row,
  .ed-file-bar {
    height: 36px !important;
    border-radius: 14px !important;
    font-size: 0.82rem !important;
  }
  .ed-btn.sm,
  .ed-select {
    height: 36px !important;
    border-radius: 14px !important;
    font-size: 0.7rem !important;
  }
  .ed-color-bar {
    padding: 0 12px !important;
    font-size: 0.72rem !important;
  }
  .ed-delay-row {
    padding: 0 12px !important;
  }
  .ed-delay-pill {
    padding: 2px 10px !important;
  }
  .color-swatch {
    width: 20px !important;
    height: 20px !important;
  }
  .color-picker-native {
    width: 24px !important;
    height: 24px !important;
  }
  .ed-preview-btn {
    width: 44px !important;
    height: 28px !important;
    border-radius: 10px !important;
  }
  .ed-wave-box {
    height: 48px !important;
    border-radius: 14px !important;
  }
  .ed-time-badge {
    height: 28px !important;
    font-size: 0.72rem !important;
  }
  .ed-slider-hdr {
    font-size: 0.66rem !important;
    margin-bottom: 2px !important;
  }
  .ed-green-track {
    height: 30px !important;
  }
  .editor-footer-actions {
    margin: 12px 0 -40px !important;
    gap: 16px !important;
  }
  .ed-footer-btn {
    height: 36px !important;
    padding: 0 26px !important;
    border-radius: 14px !important;
  }
  .new-show-card {
    max-width: 460px !important;
  }
  @supports (height: 100dvh) {
    .showbeat-host {
      height: calc(100dvh - 40px) !important;
    }
  }
  @supports (width: clamp(1px, 2px, 3px)) {
    .showbeat-host {
      --gap: clamp(6px, 1.4vh, 12px);
      --ctl-h: clamp(36px, 6.8vh, 48px);
      --radius: clamp(10px, 1.9vh, 16px);
      padding: clamp(4px, 1vh, 10px)
        max(clamp(6px, 1.2vw, 14px), env(safe-area-inset-right))
        clamp(4px, 1vh, 10px)
        max(clamp(6px, 1.2vw, 14px), env(safe-area-inset-left)) !important;
    }
    .home-screen.active {
      padding: clamp(10px, 2vh, 20px) clamp(14px, 2.4vw, 28px) !important;
    }
    .logo-title {
      font-size: clamp(1.3rem, 3.8vh, 1.75rem) !important;
    }
    .show-selector-card {
      max-width: min(920px, 94%) !important;
      padding: clamp(12px, 2.6vh, 24px) clamp(16px, 2.6vw, 28px) !important;
    }
    .home-greeting {
      font-size: clamp(1.5rem, 4.6vh, 2.2rem) !important;
    }
    .home-question {
      font-size: clamp(1rem, 2.8vh, 1.4rem) !important;
      margin: 0 0 clamp(8px, 2vh, 16px) !important;
    }
    .show-carousel-tray {
      padding: clamp(10px, 2vh, 18px) 16px !important;
      gap: clamp(12px, 2vw, 20px) !important;
    }
    .show-item-card {
      min-width: clamp(90px, 12vw, 124px) !important;
    }
    .show-circle-avatar {
      width: clamp(64px, 14vh, 96px) !important;
      height: clamp(64px, 14vh, 96px) !important;
      font-size: clamp(1.8rem, 5vh, 2.6rem) !important;
    }
    .show-item-label {
      font-size: clamp(0.78rem, 1.8vh, 0.95rem) !important;
    }
    .round-nav-btn {
      width: clamp(44px, 8.4vh, 58px) !important;
      height: clamp(44px, 8.4vh, 58px) !important;
    }
    .home-storage-info {
      font-size: clamp(0.66rem, 1.4vh, 0.78rem) !important;
    }
    .settings-header {
      padding: clamp(8px, 1.6vh, 14px) clamp(14px, 2vw, 24px) !important;
    }
    .settings-title {
      font-size: clamp(1.25rem, 3.6vh, 1.8rem) !important;
    }
    .settings-body {
      padding: clamp(10px, 2vh, 24px) clamp(14px, 2vw, 20px) !important;
    }
    .settings-grid {
      gap: clamp(10px, 1.8vh, 18px) !important;
    }
    .settings-pill-btn {
      height: clamp(48px, 9vh, 66px) !important;
      font-size: clamp(0.95rem, 2.2vh, 1.15rem) !important;
      padding: 0 clamp(16px, 2vw, 26px) !important;
    }
    .settings-subpanel {
      margin-top: clamp(12px, 2vh, 22px) !important;
      padding: clamp(12px, 2vh, 20px) !important;
    }
    .desk-screen.active {
      padding: 0 0 clamp(6px, 1.2vh, 12px) !important;
    }
    .top-bar {
      padding: clamp(6px, 1.1vh, 10px) clamp(8px, 1.2vw, 14px) !important;
    }
    .pill-btn {
      padding: 0 clamp(10px, 1.4vw, 16px) !important;
      font-size: clamp(0.8rem, 1.7vh, 0.95rem) !important;
    }
    .btn-back,
    .btn-reset {
      font-size: clamp(1.1rem, 2.6vh, 1.35rem) !important;
    }
    .btn-timer {
      min-width: clamp(92px, 12vw, 132px) !important;
    }
    .vol-slider {
      width: clamp(70px, 11vw, 170px) !important;
    }
    .transport-pill button {
      font-size: clamp(1rem, 2.4vh, 1.2rem) !important;
    }
    .profile-pill-info {
      font-size: clamp(0.76rem, 1.7vh, 0.88rem) !important;
      max-width: clamp(110px, 18vw, 240px);
    }
    .main-grid {
      padding: 0 clamp(8px, 1.4vw, 16px) !important;
    }
    .progress-card {
      height: clamp(62px, 13vh, 96px) !important;
      padding: clamp(6px, 1.2vh, 10px) clamp(10px, 1.4vw, 16px) !important;
    }
    .now-playing-banner {
      font-size: clamp(0.78rem, 1.7vh, 0.98rem) !important;
    }
    .progress-track {
      height: clamp(6px, 1.2vh, 9px) !important;
    }
    .progress-thumb {
      width: clamp(14px, 2.4vh, 20px) !important;
      height: clamp(14px, 2.4vh, 20px) !important;
    }
    .progress-card .cue-track-pin {
      height: clamp(12px, 2.4vh, 18px) !important;
    }
    .time-row {
      font-size: clamp(0.7rem, 1.5vh, 0.85rem) !important;
    }
    .hot-cue-row {
      height: clamp(52px, 11vh, 84px) !important;
      gap: clamp(4px, 0.9vh, 8px) !important;
    }
    .pad-title,
    .blue-slot-btn {
      font-size: clamp(0.78rem, 0.9vw + 0.9vh, 1.05rem) !important;
    }
    .playing-badge {
      font-size: clamp(0.56rem, 1.3vh, 0.68rem) !important;
    }
    .empty-plus {
      font-size: clamp(1.1rem, 3vh, 1.5rem) !important;
    }
    .edit-pencil-tag {
      font-size: clamp(0.6rem, 1.4vh, 0.74rem) !important;
    }
    .hot-cue-badge {
      font-size: clamp(0.55rem, 1.3vh, 0.7rem) !important;
    }
    .hot-cue-number {
      font-size: clamp(0.9rem, 2.4vh, 1.2rem) !important;
    }
    .hot-cue-time {
      font-size: clamp(0.52rem, 1.2vh, 0.66rem) !important;
    }
    .bottom-bar {
      padding: 0 clamp(10px, 1.6vw, 18px) !important;
    }
    .desk-page-btn {
      font-size: clamp(0.9rem, 2.2vh, 1.1rem) !important;
    }
    .skip-2s-btn {
      font-size: clamp(0.7rem, 1.6vh, 0.82rem) !important;
    }
    .bottom-transport button {
      font-size: clamp(0.95rem, 2.3vh, 1.15rem) !important;
    }
    .studio-topbar {
      padding: clamp(6px, 1.2vh, 10px) clamp(10px, 1.6vw, 16px) !important;
    }
    .studio-back-btn {
      font-size: clamp(1.2rem, 3vh, 1.5rem) !important;
    }
    .studio-title {
      font-size: clamp(0.9rem, 2vh, 1.05rem) !important;
    }
    .studio-pill {
      padding: clamp(5px, 1vh, 8px) clamp(10px, 1.4vw, 16px) !important;
      font-size: clamp(0.72rem, 1.6vh, 0.85rem) !important;
    }
    .studio-workarea {
      padding: clamp(8px, 1.6vh, 16px) clamp(10px, 1.6vw, 16px) !important;
      gap: clamp(6px, 1.2vh, 12px) !important;
    }
    .studio-overview-box {
      height: clamp(30px, 6vh, 44px) !important;
    }
    .studio-subtoolbar {
      padding: clamp(6px, 1.2vh, 10px) 14px !important;
    }
    .studio-slider-lbl {
      font-size: clamp(0.72rem, 1.6vh, 0.82rem) !important;
    }
    .studio-round-btn {
      width: clamp(44px, 7vw, 56px) !important;
    }
    .studio-play-btn {
      width: clamp(52px, 8vw, 68px) !important;
    }
    .studio-hint-pill {
      font-size: clamp(0.68rem, 1.5vh, 0.8rem) !important;
      padding: clamp(4px, 1vh, 8px) 14px !important;
    }
    .studio-sidebar {
      width: clamp(64px, 8vw, 88px) !important;
    }
    .studio-tool-btn {
      width: clamp(54px, 7vw, 72px) !important;
      padding: clamp(5px, 1vh, 10px) 4px !important;
      font-size: clamp(0.6rem, 1.5vh, 0.74rem) !important;
    }
    .studio-tool-btn span:first-child {
      font-size: clamp(1.05rem, 2.8vh, 1.4rem) !important;
    }
    .modal-backdrop {
      padding: 22px clamp(16px, 2.4vw, 28px) 30px !important;
    }
    .button-editor-card {
      max-width: min(980px, 100%) !important;
      padding: clamp(12px, 2.2vh, 20px) clamp(14px, 2vw, 24px) 26px !important;
    }
    .editor-grid {
      gap: clamp(12px, 2vw, 22px) !important;
    }
    .editor-col {
      gap: clamp(6px, 1.2vh, 10px) !important;
    }
    .ed-btn,
    .ed-name-input,
    .ed-color-bar,
    .ed-delay-row,
    .ed-file-bar {
      height: clamp(36px, 6.4vh, 46px) !important;
      font-size: clamp(0.82rem, 1.8vh, 1rem) !important;
    }
    .ed-btn.sm,
    .ed-select {
      height: clamp(36px, 6.4vh, 44px) !important;
      font-size: clamp(0.7rem, 1.5vh, 0.85rem) !important;
    }
    .ed-color-bar {
      font-size: clamp(0.72rem, 1.6vh, 0.88rem) !important;
    }
    .color-swatch {
      width: clamp(20px, 3.4vh, 26px) !important;
      height: clamp(20px, 3.4vh, 26px) !important;
    }
    .color-picker-native {
      width: clamp(24px, 4vh, 30px) !important;
      height: clamp(24px, 4vh, 30px) !important;
    }
    .ed-preview-btn {
      height: clamp(28px, 5vh, 38px) !important;
    }
    .ed-wave-box {
      height: clamp(48px, 9vh, 72px) !important;
    }
    .ed-time-badge {
      height: clamp(28px, 5vh, 36px) !important;
      font-size: clamp(0.72rem, 1.6vh, 0.85rem) !important;
    }
    .ed-slider-hdr {
      font-size: clamp(0.66rem, 1.4vh, 0.76rem) !important;
    }
    .ed-green-track {
      height: clamp(30px, 5.4vh, 38px) !important;
    }
    .ed-footer-btn {
      height: clamp(36px, 6vh, 44px) !important;
      padding: 0 clamp(26px, 4vw, 40px) !important;
    }
  }
}
</style>

<!-- Global (sin scoped): evita que el layout de Quasar agregue scroll extra en tablet -->
<style>
@media (min-width: 700px) and (min-height: 470px) {
  html,
  body {
    overflow: hidden;
    height: 100%;
  }
  .q-layout,
  .q-page-container {
    min-height: 0 !important;
  }
  .q-layout {
    height: calc(100vh - 40px);
    overflow: hidden;
  }
}
@supports (height: 100dvh) {
  @media (min-width: 700px) and (min-height: 470px) {
    .q-layout {
      height: calc(100dvh - 40px);
    }
  }
}
</style>
