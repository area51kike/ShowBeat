<template>
  <q-page class="showbeat-host">
    <input
      ref="zipImportInputRef"
      type="file"
      hidden
      @change="onZipImportChange"
    />
    <input
      ref="singleAudioInputRef"
      type="file"
      hidden
      @change="onSingleAudioChange"
    />

    <!-- Avisos flotantes: solo fuera de la mesa o con una ventana abierta.
         En la mesa salen dentro del panel "Sonando" y no tapan botones. -->
    <div
      class="toast-box"
      role="status"
      :class="{ show: toastVisible && !toastInCard }"
    >
      {{ toastText }}
    </div>

    <div class="app-shell">
      <!-- 1. INICIO -->
      <section
        class="view-screen home-screen"
        :class="{ active: activeScreen === 'homeScreen' }"
      >
        <header class="home-head">
          <div class="brand">
            <span class="brand-mark" aria-hidden="true">
              <i></i><i></i><i></i><i></i>
            </span>
            <span class="brand-name">ShowBeat</span>
          </div>
          <div class="home-title">
            <h1>{{
              t.greeting.replace("{name}", appState.magicianName || "Mago")
            }}</h1>
            <p>{{ t.question }}</p>
          </div>
        </header>

        <div class="show-fan">
          <button
            v-for="(pObj, idx) in appState.profiles"
            :key="idx"
            type="button"
            class="show-card"
            :style="{ '--show': pObj.profile.color || '#fde047' }"
            @click="selectShow(idx)"
          >
            <span class="show-card-art">{{ pObj.profile.icon || "🎩" }}</span>
            <span class="show-card-name">{{ pObj.profile.name }}</span>
          </button>

          <button
            type="button"
            class="show-card is-new"
            @click="openNewShowModal"
          >
            <span class="show-card-art"><q-icon name="add" /></span>
            <span class="show-card-name">Nuevo show</span>
          </button>
        </div>

        <footer class="home-foot">
          <button
            class="btn"
            @click="
              settingsSubView = null;
              activeScreen = 'settingsScreen';
            "
          >
            <q-icon name="settings" />{{ t.settingsTitle }}
          </button>
          <button class="btn" @click="zipImportInputRef?.click()">
            <q-icon name="folder_zip" />{{ t.loadFolderShort }}
          </button>
          <button
            class="btn"
            @click="
              activeScreen = 'settingsScreen';
              settingsSubView = 'account';
            "
          >
            <q-icon name="person" />{{ t.optAccount }}
          </button>
          <button
            class="btn"
            @click="
              settingsSubView = 'manual';
              activeScreen = 'settingsScreen';
            "
          >
            <q-icon name="help_outline" />Ayuda
          </button>
          <button class="btn" @click="startTour">
            <q-icon name="school" />Tutorial
          </button>
        </footer>
      </section>

      <!-- 2. AJUSTES -->
      <section
        class="view-screen settings-screen"
        :class="{ active: activeScreen === 'settingsScreen' }"
      >
        <header class="screen-head">
          <button
            class="btn btn-icon"
            aria-label="Volver"
            @click="
              settingsSubView = null;
              activeScreen = 'homeScreen';
            "
          >
            <q-icon name="arrow_back" />
          </button>
          <h2>{{ t.settingsTitle }}</h2>
        </header>

        <div class="settings-body">
          <nav class="settings-nav">
            <button
              class="nav-item"
              :class="{ active: settingsView === 'account' }"
              @click="settingsSubView = 'account'"
            >
              <q-icon name="person" />{{ t.optAccount }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'playback' }"
              @click="settingsSubView = 'playback'"
            >
              <q-icon name="play_circle" />{{ t.optPlayback }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'appearance' }"
              @click="settingsSubView = 'appearance'"
            >
              <q-icon name="palette" />{{ t.optAppearance }}
            </button>
            <button class="nav-item" @click="toggleLanguage">
              <q-icon name="language" />{{
                appState.language === "es"
                  ? "Idioma: Español"
                  : "Language: English"
              }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'importExport' }"
              @click="settingsSubView = 'importExport'"
            >
              <q-icon name="swap_vert" />{{ t.optImportExport }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'share' }"
              @click="settingsSubView = 'share'"
            >
              <q-icon name="group" />Compartir shows
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'manage' }"
              @click="openManage"
            >
              <q-icon name="cloud" />Shows y nube
            </button>
            <button class="nav-item" @click="zipImportInputRef?.click()">
              <q-icon name="folder_open" />{{ t.optFromFile }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'restore' }"
              @click="settingsSubView = 'restore'"
            >
              <q-icon name="restart_alt" />{{ t.optRestore }}
            </button>
            <button class="nav-item" @click="startTour">
              <q-icon name="school" />Tutorial interactivo
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'manual' }"
              @click="settingsSubView = 'manual'"
            >
              <q-icon name="menu_book" />{{ t.optManual }}
            </button>
            <button
              class="nav-item"
              :class="{ active: settingsView === 'credits' }"
              @click="settingsSubView = 'credits'"
            >
              <q-icon name="info" />{{ t.optCredits }}
            </button>
          </nav>

          <div class="settings-panel">
            <template v-if="settingsView === 'account'">
              <h3>Perfil del mago</h3>
              <p>
                Este nombre aparece en el saludo de inicio. Se guarda solo en
                este dispositivo; no se sincroniza.
              </p>
              <div class="row-gap">
                <input
                  v-model="accountNameDraft"
                  type="text"
                  class="field"
                  placeholder="Tu nombre artístico"
                />
                <button class="btn btn-gold" @click="saveAccountName">
                  Guardar nombre
                </button>
              </div>
            </template>

            <template v-else-if="settingsView === 'playback'">
              <h3>{{ t.optPlayback }}</h3>
              <p>{{ t.cue1Help }}</p>
              <button
                type="button"
                class="btn"
                :class="{ 'btn-gold': appState.startAtCue1 }"
                :aria-pressed="appState.startAtCue1"
                @click="toggleStartAtCue1"
              >
                <q-icon
                  :name="appState.startAtCue1 ? 'toggle_on' : 'toggle_off'"
                />
                {{ t.cue1Label }}:
                {{ appState.startAtCue1 ? t.on : t.off }}
              </button>

              <p class="settings-sub">{{ t.silentHelp }}</p>
              <button
                type="button"
                class="btn"
                :class="{ 'btn-gold': appState.playInSilent }"
                :aria-pressed="appState.playInSilent"
                @click="togglePlayInSilent"
              >
                <q-icon
                  :name="appState.playInSilent ? 'toggle_on' : 'toggle_off'"
                />
                {{ t.silentLabel }}:
                {{ appState.playInSilent ? t.on : t.off }}
              </button>

              <p class="settings-sub">{{ t.wakeHelp }}</p>
              <button
                type="button"
                class="btn"
                :class="{ 'btn-gold': appState.keepScreenOn }"
                :aria-pressed="appState.keepScreenOn"
                @click="toggleKeepScreenOn"
              >
                <q-icon
                  :name="appState.keepScreenOn ? 'toggle_on' : 'toggle_off'"
                />
                {{ t.wakeLabel }}:
                {{ appState.keepScreenOn ? t.on : t.off }}
              </button>
            </template>

            <template v-else-if="settingsView === 'appearance'">
              <h3>Colores de la app</h3>
              <p
                >Elige cómo se ve ShowBeat. Se guarda solo en este
                dispositivo.</p
              >
              <div class="theme-grid">
                <button
                  v-for="th in THEMES"
                  :key="th.id"
                  type="button"
                  class="theme-card"
                  :class="{ selected: appState.theme === th.id }"
                  :aria-pressed="appState.theme === th.id"
                  @click="setTheme(th.id)"
                >
                  <span
                    class="theme-preview"
                    :style="{ backgroundColor: th.vars.felt }"
                  >
                    <i :style="{ backgroundColor: th.vars.surface }"></i>
                    <i :style="{ backgroundColor: th.vars.ivory }"></i>
                    <i :style="{ backgroundColor: th.vars.red }"></i>
                    <i :style="{ backgroundColor: th.vars.gold }"></i>
                  </span>
                  <span>{{ th.name }}</span>
                </button>
              </div>

              <h3 class="settings-sub">Forma de los botones</h3>
              <div class="theme-grid">
                <button
                  v-for="st in PAD_STYLES"
                  :key="st.id"
                  type="button"
                  class="theme-card"
                  :class="{ selected: appState.padStyle === st.id }"
                  :aria-pressed="appState.padStyle === st.id"
                  @click="setPadStyle(st.id)"
                >
                  <span class="theme-preview shape-preview">
                    <b
                      class="shape-demo"
                      :style="{
                        borderRadius: st.radius,
                        boxShadow: st.flat ? 'none' : '0 3px 0 rgba(0,0,0,.35)'
                      }"
                    ></b>
                  </span>
                  <span>{{ st.name }}</span>
                </button>
              </div>
            </template>

            <template v-else-if="settingsView === 'manual'">
              <UserManual @start-tour="startTour" />
            </template>

            <template v-else-if="settingsView === 'credits'">
              <h3>{{ t.optCredits }}</h3>
              <p><b>ShowBeat</b></p>
              <p>{{ t.creator }}: <b>Mago Kike</b></p>
              <p>{{ t.tester }}: <b>Mago Daniel Vega</b></p>
            </template>

            <template v-else-if="settingsView === 'restore'">
              <h3>Restaurar de fábrica</h3>
              <p>
                Borra los shows personalizados guardados en este navegador y
                vuelve a los shows predeterminados.
              </p>
              <button class="btn btn-red" @click="restoreFactoryDefaults">
                Restaurar proyecto limpio
              </button>
            </template>

            <template v-else-if="settingsView === 'importExport'">
              <h3>Importar y exportar (.zip)</h3>
              <p>
                El ZIP contiene <b>project.json</b> y la carpeta <b>files/</b>
                con los audios.
              </p>
              <p><b>Elige los shows que quieres exportar:</b></p>
              <label
                v-for="(pObj, idx) in appState.profiles"
                :key="pObj.profile.id || idx"
                class="manage-row"
              >
                <input
                  type="checkbox"
                  :checked="isExportSelected(pObj)"
                  :disabled="Boolean(pObj.profile.sharedFrom)"
                  @change="toggleExport(pObj)"
                />
                <span class="manage-icon">{{ pObj.profile.icon || "🎩" }}</span>
                <div class="manage-info">
                  <b>{{ pObj.profile.name }}</b>
                  <small v-if="pObj.profile.sharedFrom">
                    Prestado por {{ pObj.profile.sharedFrom.ownerName }}: no se
                    puede exportar
                  </small>
                </div>
              </label>
              <div class="row-gap">
                <button
                  class="btn btn-gold"
                  :disabled="!showsToExport.length"
                  @click="exportShowZip"
                >
                  <q-icon name="download" />Exportar ZIP ({{
                    showsToExport.length
                  }})
                </button>
                <button class="btn" @click="zipImportInputRef?.click()">
                  <q-icon name="upload" />Importar ZIP
                </button>
              </div>
            </template>

            <ShareShows
              v-else-if="settingsView === 'share'"
              :profiles="appState.profiles"
              :owner-name="appState.magicianName || 'Mago'"
              @shared="markShared"
              @import="importSharedShow"
            />

            <template v-else>
              <h3>Shows y nube</h3>
              <p>Al borrar un show también se elimina de la nube.</p>
              <p v-if="!appState.profiles.length">Todavía no hay shows.</p>
              <div
                v-for="(pObj, idx) in appState.profiles"
                :key="pObj.profile.id || idx"
                class="manage-row"
              >
                <span class="manage-icon">{{ pObj.profile.icon || "🎩" }}</span>
                <div class="manage-info">
                  <b>{{ pObj.profile.name }}</b>
                  <small>{{ cloudLabel(pObj) }}</small>
                </div>
                <button class="btn" @click="syncShowToCloud(idx)">
                  <q-icon name="cloud_upload" />Subir
                </button>
                <button class="btn btn-red" @click="deleteShow(idx)">
                  <q-icon name="delete" />Borrar
                </button>
              </div>
            </template>
          </div>
        </div>
      </section>

      <!-- 3. MESA DE SONIDO -->
      <section
        class="view-screen desk-screen"
        :class="{
          active: activeScreen === 'deskScreen',
          'edit-mode-active': editMode,
          'reorder-mode-active': reorderMode,
          'paint-mode-active': paintMode
        }"
      >
        <div class="top-bar">
          <div class="bar-group">
            <button
              class="btn btn-icon"
              title="Volver a Inicio"
              aria-label="Volver a Inicio"
              @click="leaveDesk"
            >
              <q-icon name="arrow_back" />
            </button>
            <button
              class="btn btn-icon"
              title="Reiniciar pista actual"
              aria-label="Reiniciar pista actual"
              @click="resetCurrentAudio"
            >
              <q-icon name="replay" />
            </button>
            <button
              class="btn btn-timer"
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
              class="btn btn-mode"
              :class="{ on: editMode }"
              :aria-pressed="editMode"
              title="Editar botones"
              @click="toggleEditMode"
            >
              <q-icon name="edit" /><span>{{ t.editMode }}</span>
            </button>
            <button
              class="btn btn-mode"
              :class="{ on: reorderMode }"
              :aria-pressed="reorderMode"
              title="Cambiar canciones de posición"
              @click="toggleReorderMode"
            >
              <q-icon name="open_with" /><span>{{ t.reorderMode }}</span>
            </button>
            <button
              class="btn btn-mode"
              :class="{ on: paintMode }"
              :aria-pressed="paintMode"
              title="Pintar varios botones del mismo color"
              @click="togglePaintMode"
            >
              <q-icon name="palette" /><span>{{ t.paintMode }}</span>
            </button>
          </div>

          <div class="bar-group bar-end">
            <div class="vol-wrap" title="Volumen general">
              <button
                class="vol-btn"
                aria-label="Silenciar o activar sonido"
                @click="toggleMute"
              >
                <q-icon :name="volumeIcon" />
              </button>
              <button
                class="vol-step"
                aria-label="Bajar volumen"
                title="Bajar volumen (mantén presionado)"
                @pointerdown.prevent="startVolHold(-5)"
                @pointerup="stopVolHold"
                @pointerleave="stopVolHold"
                @pointercancel="stopVolHold"
                @contextmenu.prevent
                @keydown.enter.prevent="stepMasterVolume(-5)"
                @keydown.space.prevent="stepMasterVolume(-5)"
              >
                <q-icon name="remove" />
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
              <button
                class="vol-step"
                aria-label="Subir volumen"
                title="Subir volumen (mantén presionado)"
                @pointerdown.prevent="startVolHold(5)"
                @pointerup="stopVolHold"
                @pointerleave="stopVolHold"
                @pointercancel="stopVolHold"
                @contextmenu.prevent
                @keydown.enter.prevent="stepMasterVolume(5)"
                @keydown.space.prevent="stepMasterVolume(5)"
              >
                <q-icon name="add" />
              </button>
              <span class="vol-percent">{{ masterVolumePct }}%</span>
            </div>

            <button
              class="btn btn-gold btn-icon btn-play"
              title="Reproducir / Pausar"
              aria-label="Reproducir o pausar"
              @click="togglePlayPause"
            >
              <q-icon :name="isPlaying ? 'pause' : 'play_arrow'" />
            </button>
            <button
              class="btn btn-red btn-icon"
              title="Detener todo"
              aria-label="Detener todo"
              @click="stopAllAudio"
            >
              <q-icon name="stop" />
            </button>
            <button
              class="btn show-chip"
              title="Cambiar de show"
              @click="cycleProfile"
            >
              <span>{{ currentProfile?.profile.icon || "🎩" }}</span>
              <span class="truncate">{{
                currentProfile?.profile.name || "Show"
              }}</span>
            </button>
          </div>
        </div>

        <!-- BARRA DE PINTAR -->
        <div v-if="paintMode" class="paint-bar">
          <span
            class="paint-current"
            :style="{ backgroundColor: paintColor }"
            aria-hidden="true"
          ></span>
          <ColorPalette
            v-model="paintColor"
            :recent="recentColors"
            class="paint-palette"
          />
          <div class="paint-actions">
            <button
              class="btn"
              :disabled="!paintHistory.length"
              @click="undoPaint"
            >
              <q-icon name="undo" />Deshacer
            </button>
            <button class="btn" @click="paintAll('desk')">
              <q-icon name="format_color_fill" />Toda la mesa
            </button>
            <button class="btn" @click="paintAll('show')">
              <q-icon name="select_all" />Todo el show
            </button>
            <button class="btn btn-gold" @click="togglePaintMode">
              <q-icon name="check" />Listo
            </button>
          </div>
        </div>

        <div class="main-grid">
          <!-- 16 casillas de la mesa -->
          <div
            :key="deskAnimKey"
            class="left-pad-grid"
            :class="deskDir === 'next' ? 'anim-next' : 'anim-prev'"
          >
            <button
              v-for="i in 16"
              :key="`L-${i - 1}`"
              type="button"
              class="pad"
              :class="padClasses('left', i - 1)"
              :style="getSlotCustomStyle(getTaperAtSlot('left', i - 1))"
              data-zone="left"
              :data-paint="`left:${i - 1}`"
              :data-index="i - 1"
              @click="onSlotClick('left', i - 1)"
              @pointerdown="onSlotPointerDown($event, 'left', i - 1)"
              @contextmenu.prevent="onSlotContextMenu('left', i - 1)"
            >
              <span class="pad-num" aria-hidden="true">{{ i }}</span>
              <template v-if="getTaperAtSlot('left', i - 1)?.name">
                <span class="pad-title">{{
                  getTaperAtSlot("left", i - 1).name
                }}</span>
                <span v-if="isSlotPlaying('left', i - 1)" class="pad-state">
                  <span class="eq" aria-hidden="true"
                    ><i></i><i></i><i></i
                  ></span>
                  Sonando
                </span>
                <span v-else-if="isSlotQueued('left', i - 1)" class="pad-state">
                  <q-icon name="skip_next" /> Siguiente
                </span>
                <span v-else-if="isSlotLoaded('left', i - 1)" class="pad-state">
                  Cargada
                </span>
                <span
                  v-else-if="isSlotScheduled('left', i - 1)"
                  class="pad-state"
                >
                  En espera
                </span>
                <q-icon v-if="editMode" name="edit" class="pad-tag" />
              </template>
              <q-icon v-else-if="editMode" name="add" class="pad-empty-icon" />
              <span v-if="reorderMode" class="pad-actions">
                <span
                  v-if="hasSong('left', i - 1)"
                  role="button"
                  class="pad-act"
                  title="Copiar"
                  aria-label="Copiar"
                  @pointerdown.stop
                  @click.stop="copySlot('left', i - 1)"
                >
                  <q-icon name="content_copy" />
                </span>
                <span
                  v-if="clipboard"
                  role="button"
                  class="pad-act paste"
                  title="Pegar aquí"
                  aria-label="Pegar aquí"
                  @pointerdown.stop
                  @click.stop="pasteSlot('left', i - 1)"
                >
                  <q-icon name="content_paste" />
                </span>
                <span
                  v-if="hasSong('left', i - 1)"
                  role="button"
                  class="pad-act danger"
                  title="Borrar"
                  aria-label="Borrar"
                  @pointerdown.stop
                  @click.stop="deleteSlot('left', i - 1)"
                >
                  <q-icon name="close" />
                </span>
              </span>
            </button>
          </div>

          <div class="right-panel">
            <div class="now-card">
              <div
                class="now-title truncate"
                :class="{ 'is-notice': toastVisible && toastInCard }"
                :title="toastVisible && toastInCard ? toastText : bannerText"
                role="status"
              >
                {{ toastVisible && toastInCard ? toastText : bannerText }}
              </div>
              <div
                ref="progressTrackRef"
                class="progress-track"
                :class="{ wave: showWave }"
                @pointerdown="onScrubStart"
                @pointermove="onScrubMove"
                @pointerup="onScrubEnd"
                @pointercancel="onScrubEnd"
                @wheel="onWaveWheel"
              >
                <canvas
                  v-show="showWave"
                  ref="deskWaveCanvasRef"
                  class="desk-wave"
                ></canvas>
                <div class="progress-rail">
                  <div
                    class="progress-fill"
                    :style="{ width: `${progressPct}%` }"
                  ></div>
                </div>
                <div
                  v-for="pin in visiblePins"
                  :key="pin.idx"
                  class="cue-pin"
                  :style="{ left: `${pin.pct}%`, backgroundColor: pin.color }"
                ></div>
                <div
                  v-show="thumbPct >= 0 && thumbPct <= 100"
                  class="progress-thumb"
                  :style="{ left: `${thumbPct}%` }"
                ></div>
              </div>
              <div class="time-row">
                <span>{{ currentTimeDisplay }}</span>
                <span>{{ durationTimeDisplay }}</span>
              </div>
              <div v-if="showWave" class="zoom-row">
                <button
                  type="button"
                  class="zoom-btn"
                  aria-label="Alejar onda"
                  :disabled="waveZoom <= 1"
                  @click="setZoom(waveZoom / 2)"
                >
                  <q-icon name="zoom_out" />
                </button>
                <span class="zoom-value">{{ Math.round(waveZoom) }}x</span>
                <button
                  type="button"
                  class="zoom-btn"
                  aria-label="Acercar onda"
                  :disabled="waveZoom >= MAX_ZOOM"
                  @click="setZoom(waveZoom * 2)"
                >
                  <q-icon name="zoom_in" />
                </button>
                <input
                  v-model.number="waveOffset"
                  type="range"
                  class="zoom-pan"
                  min="0"
                  :max="1 - 1 / waveZoom"
                  step="0.001"
                  :disabled="waveZoom <= 1"
                  aria-label="Mover la onda"
                />
              </div>
            </div>

            <!-- 6 botones fijos -->
            <div class="fixed-grid">
              <button
                v-for="i in 6"
                :key="`R-${i - 1}`"
                type="button"
                class="pad pad-fixed"
                :class="padClasses('right', i - 1)"
                :style="getSlotCustomStyle(getTaperAtSlot('right', i - 1))"
                data-zone="right"
                :data-paint="`right:${i - 1}`"
                :data-index="i - 1"
                @click="onSlotClick('right', i - 1)"
                @pointerdown="onSlotPointerDown($event, 'right', i - 1)"
                @contextmenu.prevent="onSlotContextMenu('right', i - 1)"
              >
                <template v-if="getTaperAtSlot('right', i - 1)?.name">
                  <span class="pad-title">{{
                    getTaperAtSlot("right", i - 1).name
                  }}</span>
                  <span v-if="isSlotPlaying('right', i - 1)" class="pad-state">
                    <span class="eq" aria-hidden="true"
                      ><i></i><i></i><i></i
                    ></span>
                    Sonando
                  </span>
                  <span
                    v-else-if="isSlotQueued('right', i - 1)"
                    class="pad-state"
                  >
                    <q-icon name="skip_next" /> Siguiente
                  </span>
                  <span
                    v-else-if="isSlotLoaded('right', i - 1)"
                    class="pad-state"
                  >
                    Cargada
                  </span>
                  <span
                    v-else-if="isSlotScheduled('right', i - 1)"
                    class="pad-state"
                  >
                    En espera
                  </span>
                  <q-icon v-if="editMode" name="edit" class="pad-tag" />
                </template>
                <q-icon
                  v-else-if="editMode"
                  name="add"
                  class="pad-empty-icon"
                />
                <span v-if="reorderMode" class="pad-actions">
                  <span
                    v-if="hasSong('right', i - 1)"
                    role="button"
                    class="pad-act"
                    title="Copiar"
                    aria-label="Copiar"
                    @pointerdown.stop
                    @click.stop="copySlot('right', i - 1)"
                  >
                    <q-icon name="content_copy" />
                  </span>
                  <span
                    v-if="clipboard"
                    role="button"
                    class="pad-act paste"
                    title="Pegar aquí"
                    aria-label="Pegar aquí"
                    @pointerdown.stop
                    @click.stop="pasteSlot('right', i - 1)"
                  >
                    <q-icon name="content_paste" />
                  </span>
                  <span
                    v-if="hasSong('right', i - 1)"
                    role="button"
                    class="pad-act danger"
                    title="Borrar"
                    aria-label="Borrar"
                    @pointerdown.stop
                    @click.stop="deleteSlot('right', i - 1)"
                  >
                    <q-icon name="close" />
                  </span>
                </span>
              </button>
            </div>

            <!-- Sampler: sonidos que se montan encima de la canción -->
            <div class="sampler-section">
              <div class="sampler-head">
                <span class="sampler-title">
                  <q-icon name="graphic_eq" /> Sampler
                </span>
                <button
                  type="button"
                  class="sampler-stop"
                  title="Detener los samplers"
                  aria-label="Detener los samplers"
                  :disabled="!samplerPlayingCount"
                  @click="stopAllSamplers"
                >
                  <q-icon name="stop" />
                </button>
              </div>
              <div class="sampler-grid">
                <button
                  v-for="i in SAMPLER_COUNT"
                  :key="`S-${i - 1}`"
                  type="button"
                  class="sampler-pad"
                  :data-paint="`sampler:${i - 1}`"
                  :class="{
                    empty: !getTaperAtSlot('sampler', i - 1)?.name,
                    playing: Boolean(samplerActive[i - 1])
                  }"
                  :style="getSlotCustomStyle(getTaperAtSlot('sampler', i - 1))"
                  @pointerdown="onSamplerDown($event)"
                  @click="onSamplerClick(i - 1)"
                  @contextmenu.prevent
                >
                  <template v-if="getTaperAtSlot('sampler', i - 1)?.name">
                    <span class="sampler-name">{{
                      getTaperAtSlot("sampler", i - 1).name
                    }}</span>
                    <span
                      v-if="samplerActive[i - 1]"
                      class="eq"
                      aria-hidden="true"
                      ><i></i><i></i><i></i
                    ></span>
                    <q-icon
                      v-else-if="editMode"
                      name="edit"
                      class="sampler-tag"
                    />
                  </template>
                  <q-icon v-else-if="editMode" name="add" />
                  <span v-else class="sampler-empty">Sampler {{ i }}</span>
                </button>
              </div>
            </div>

            <!-- 5 Hot Cues -->
            <div
              v-if="queuedTrack"
              class="queue-note"
              title="Los Cues inician esta canción"
            >
              <q-icon name="skip_next" />
              <span class="truncate">
                Siguiente: {{ queuedTrack.taper.name }} · los Cues la inician
              </span>
              <button
                type="button"
                style="width: auto; padding: 0 8px"
                title="Unir la canción actual con la siguiente"
                :disabled="joining"
                @click="joinLoaded"
              >
                {{ joining ? "Uniendo…" : "Unir" }}
              </button>
              <button
                type="button"
                aria-label="Quitar la siguiente"
                @click="queuedTrack = null"
              >
                <q-icon name="close" />
              </button>
            </div>
            <div class="hot-cue-row" :class="{ 'for-queued': queuedTrack }">
              <div v-for="i in 5" :key="`cue-${i - 1}`" class="hot-cue-cell">
                <button
                  type="button"
                  class="hot-cue"
                  :class="[
                    `cue-${i - 1}`,
                    { assigned: typeof cueRowCues[i - 1] === 'number' }
                  ]"
                  :title="editMode ? 'Editar el tiempo de este cue' : ''"
                  @click="onHotCueClick(i - 1)"
                  @contextmenu.prevent="onHotCueContext(i - 1)"
                >
                  <b>Cue {{ i }}</b>
                  <small>{{
                    typeof cueRowCues[i - 1] === "number"
                      ? formatCueShortTime(cueRowCues[i - 1] - cueRowStart)
                      : "Vacío"
                  }}</small>
                </button>
                <button
                  v-if="editMode && typeof cueRowCues[i - 1] === 'number'"
                  type="button"
                  class="hot-cue-clear"
                  :aria-label="`Borrar Hot Cue ${i}`"
                  @click="clearHotCue(i - 1)"
                >
                  <q-icon name="close" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-bar">
          <div class="desk-selector">
            <button
              v-for="(desk, idx) in currentProfile?.desks || []"
              :key="idx"
              class="desk-page"
              :class="{ active: idx === currentDeskIndex }"
              :title="desk.name || `Mesa ${idx + 1}`"
              :data-desk="idx"
              @click="onDeskPageClick(idx)"
            >
              <span class="desk-page-label">{{ deskLabel(desk, idx) }}</span>
              <q-icon
                v-if="editMode && idx === currentDeskIndex"
                name="edit"
                class="desk-page-edit"
              />
            </button>
            <button
              class="desk-page"
              title="Añadir mesa"
              aria-label="Añadir mesa"
              @click="addDeskPage"
            >
              <q-icon name="add" />
            </button>
          </div>

          <div v-if="reorderMode" class="reorder-bar" role="status">
            <span class="reorder-hint">{{ reorderHint }}</span>
            <button
              class="btn btn-mode"
              :class="{ on: pasteWithCues }"
              :aria-pressed="pasteWithCues"
              title="Al pegar, copiar también los Cues guardados"
              @click="pasteWithCues = !pasteWithCues"
            >
              <q-icon name="bookmarks" /><span>{{
                pasteWithCues ? "Con cues" : "Sin cues"
              }}</span>
            </button>
            <button class="btn" :disabled="!undoStack.length" @click="undoMove">
              <q-icon name="undo" />Deshacer
            </button>
            <button class="btn btn-gold" @click="toggleReorderMode">
              <q-icon name="check" />Listo
            </button>
          </div>

          <div v-else class="bar-group bar-end">
            <button
              class="btn"
              title="Retroceder 2 segundos"
              @click="skipBack2s"
            >
              <q-icon name="fast_rewind" />2 s
            </button>
            <button
              class="btn btn-icon"
              title="Pista anterior"
              aria-label="Pista anterior"
              @click="playPrevTrack"
            >
              <q-icon name="skip_previous" />
            </button>
            <button
              class="btn btn-icon btn-mode"
              :class="{ on: autoplayEnabled }"
              :aria-pressed="autoplayEnabled"
              title="Reproducción continua"
              aria-label="Reproducción continua"
              @click="autoplayEnabled = !autoplayEnabled"
            >
              <q-icon name="playlist_play" />
            </button>
            <button
              class="btn btn-icon btn-mode"
              :class="{ on: loopEnabled }"
              :aria-pressed="loopEnabled"
              title="Repetir pista"
              aria-label="Repetir pista"
              @click="toggleLoop"
            >
              <q-icon name="repeat" />
            </button>
            <button
              class="btn btn-icon btn-mode"
              :class="{ on: automixEnabled }"
              :aria-pressed="automixEnabled"
              title="Automix"
              aria-label="Automix"
              @click="automixEnabled = !automixEnabled"
            >
              <q-icon name="compare_arrows" />
            </button>
            <button
              class="btn"
              :class="{ on: mergePick }"
              title="Unir dos canciones"
              @click="openMergePicker"
            >
              <q-icon name="join_full" /> Unir
            </button>
            <button
              class="btn btn-icon"
              title="Siguiente pista"
              aria-label="Siguiente pista"
              @click="playNextTrack"
            >
              <q-icon name="skip_next" />
            </button>
          </div>
        </div>
      </section>

      <!-- 4. MAGIC STUDIO -->
      <section
        class="view-screen studio-screen"
        :class="{ active: activeScreen === 'studioScreen' }"
      >
        <header class="screen-head">
          <button
            class="btn btn-icon"
            aria-label="Volver"
            @click="closeStudioBack"
          >
            <q-icon name="arrow_back" />
          </button>
          <h2 class="truncate">{{ studioTrackTitle }}</h2>
          <div class="bar-group bar-end">
            <button class="btn" @click="studioRemoveInner">
              <q-icon name="content_cut" />Quitar interior
            </button>
            <button class="btn" @click="studioRemoveOuter">
              <q-icon name="crop" />Quitar exterior
            </button>
            <button class="btn btn-gold" @click="studioSaveChanges">
              <q-icon name="save" />Guardar
            </button>
          </div>
        </header>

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
              <button
                class="btn"
                :class="{ 'btn-gold': modalTempData?.fadeInSec > 0 }"
                @click="applyStudioFade(true)"
              >
                Fade in ({{ fadeText(modalTempData?.fadeInSec) }})
              </button>
              <button
                class="btn"
                :class="{ 'btn-gold': modalTempData?.fadeOutSec > 0 }"
                @click="applyStudioFade(false)"
              >
                Fade out ({{ fadeText(modalTempData?.fadeOutSec) }})
              </button>
            </div>
            <div v-if="studioActiveTool === 'eq'" class="studio-subtoolbar">
              <label class="studio-slider">
                Graves
                <input
                  v-model.number="studioEqValues.low"
                  type="range"
                  min="-12"
                  max="12"
                />
              </label>
              <label class="studio-slider">
                Medios
                <input
                  v-model.number="studioEqValues.mid"
                  type="range"
                  min="-12"
                  max="12"
                />
              </label>
              <label class="studio-slider">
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
              <label class="studio-slider">
                Volumen del clip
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

            <div class="studio-foot">
              <button
                class="btn btn-icon"
                title="Restaurar audio"
                aria-label="Restaurar audio"
                @click="studioUndo"
              >
                <q-icon name="undo" />
              </button>
              <div class="studio-hint">
                <span>Arrastra los bordes rojos para elegir qué se queda.</span>
                <b>
                  {{ formatTimeMs(studioStartSec * 1000) }} -
                  {{ formatTimeMs(studioEndSec * 1000) }}
                </b>
              </div>
              <button
                class="btn btn-gold btn-icon btn-big"
                aria-label="Reproducir o pausar"
                @click="toggleStudioPlayback"
              >
                <q-icon :name="studioIsPlaying ? 'pause' : 'play_arrow'" />
              </button>
            </div>
          </div>

          <div class="studio-sidebar">
            <button
              class="studio-tool"
              :class="{ active: studioLoop }"
              @click="studioLoop = !studioLoop"
            >
              <q-icon name="repeat" /><span>Repetir</span>
            </button>
            <button
              v-for="tool in [
                ['trim', 'content_cut', 'Recortar'],
                ['levels', 'trending_up', 'Niveles'],
                ['eq', 'tune', 'Ecualizador'],
                ['vol', 'volume_up', 'Volumen']
              ]"
              :key="tool[0]"
              class="studio-tool"
              :class="{ active: studioActiveTool === tool[0] }"
              @click="studioActiveTool = tool[0]"
            >
              <q-icon :name="tool[1]" /><span>{{ tool[2] }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- EDITAR BOTÓN -->
    <div class="modal-backdrop" :class="{ open: editorModalOpen }">
      <div v-if="modalTempData" class="modal-card editor-card">
        <div class="modal-head">
          <h3>Editar botón</h3>
          <button
            class="btn btn-icon btn-ghost"
            aria-label="Cerrar"
            @click="closeEditorModal"
          >
            <q-icon name="close" />
          </button>
        </div>

        <div class="editor-grid">
          <div class="editor-col">
            <button class="btn btn-dark" @click="singleAudioInputRef?.click()">
              <q-icon name="audio_file" />Cambiar archivo
            </button>
            <input
              v-model="modalTempData.name"
              type="text"
              placeholder="Nombre del botón (ej. Inicio)"
              class="field"
            />
            <div class="color-field">
              <span>Color</span>
              <ColorPalette
                v-model="modalTempData.color"
                :recent="recentColors"
              />
            </div>
            <div class="two-col">
              <select v-model="modalTempData.effect" class="field">
                <option value="none">Sin efecto</option>
                <option value="echo">Eco mágico</option>
                <option value="hall">Teatro / Sala</option>
                <option value="radio">Radio retro</option>
              </select>
              <button class="btn" @click="removeSilenceFromModal">
                Quitar silencio
              </button>
            </div>
            <div class="delay-row">
              <label class="row-gap">
                <input v-model="modalDelayEnabled" type="checkbox" />
                <span>Retraso antes de sonar</span>
              </label>
              <span class="row-gap">
                <input
                  v-model.number="modalTempData.delaySec"
                  type="number"
                  min="0"
                  max="120"
                  class="field delay-input"
                />
                s
              </span>
            </div>
            <button class="btn btn-gold" @click="openMagicStudio">
              <q-icon name="auto_fix_high" />Magic Studio
            </button>
          </div>

          <div class="editor-col">
            <div class="file-bar">
              <span class="truncate">
                {{
                  modalTempData.file
                    ? modalTempData.file.originalName ||
                      modalTempData.file.filename
                    : "Sin archivo seleccionado"
                }}
              </span>
              <button
                class="btn btn-icon btn-dark"
                aria-label="Escuchar"
                @click="toggleModalPreview"
              >
                <q-icon :name="modalPreviewPlaying ? 'pause' : 'play_arrow'" />
              </button>
            </div>
            <div class="wave-box">
              <canvas
                ref="modalMiniWaveCanvasRef"
                class="wave-canvas"
                @pointerdown="onModalWavePointerDown"
                @pointermove="onModalWavePointerMove"
                @pointerup="modalDraggingHandle = null"
              ></canvas>
            </div>
            <div class="two-col">
              <button
                type="button"
                class="time-badge time-badge-btn"
                title="Toca para escribir el tiempo de inicio"
                @click="openTimeEditor('trimStart')"
              >
                {{ formatTimeMs(modalTempData.duration?.start || 0) }}
              </button>
              <button
                type="button"
                class="time-badge time-badge-btn"
                title="Toca para escribir el tiempo final"
                @click="openTimeEditor('trimEnd')"
              >
                {{ formatTimeMs(modalTempData.duration?.end || 0) }}
              </button>
            </div>
            <label class="slider-block">
              <span>
                Volumen
                <b>{{ Math.round((modalTempData.volume ?? 1) * 100) }}%</b>
              </span>
              <input
                v-model.number="modalVolPct"
                type="range"
                min="0"
                max="150"
                @input="onModalVolInput"
              />
            </label>
            <label class="slider-block">
              <span>
                Velocidad
                <b>{{ Number(modalTempData.speed ?? 1).toFixed(2) }}x</b>
              </span>
              <input
                v-model.number="modalTempData.speed"
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                @input="onModalSpeedInput"
              />
            </label>
            <label class="slider-block">
              <span>
                Fade in
                <b>{{ fadeText(modalTempData.fadeInSec) }}</b>
              </span>
              <input
                v-model.number="modalTempData.fadeInSec"
                type="range"
                min="0"
                max="10"
                step="0.5"
              />
            </label>
            <label class="slider-block">
              <span>
                Fade out
                <b>{{ fadeText(modalTempData.fadeOutSec) }}</b>
              </span>
              <input
                v-model.number="modalTempData.fadeOutSec"
                type="range"
                min="0"
                max="10"
                step="0.5"
              />
            </label>
          </div>
        </div>

        <div class="modal-foot">
          <button class="btn" @click="clearEditingSlot">Limpiar botón</button>
          <button class="btn btn-gold" @click="saveEditingSlot">Guardar</button>
        </div>
      </div>
    </div>

    <!-- BIENVENIDA: nombre del perfil, solo en este dispositivo -->
    <div
      class="modal-backdrop"
      :class="{ open: welcomeOpen && !appState.magicianName }"
    >
      <div class="modal-card new-show-card">
        <div class="modal-head"><h3>Bienvenido a ShowBeat</h3></div>
        <p>
          ¿Cómo te llamas en el escenario? Se guarda solo en este dispositivo,
          sin cuenta ni sincronización.
        </p>
        <input
          v-model="accountNameDraft"
          class="field"
          maxlength="40"
          placeholder="Tu nombre artístico"
          @keyup.enter="saveAccountName"
        />
        <div class="modal-foot">
          <button class="btn" @click="skipWelcome">Omitir</button>
          <button class="btn btn-gold" @click="saveAccountName">Empezar</button>
        </div>
      </div>
    </div>

    <!-- NUEVO SHOW -->
    <div class="modal-backdrop" :class="{ open: newShowModalOpen }">
      <div class="modal-card new-show-card">
        <div class="modal-head"><h3>Nuevo show</h3></div>
        <input
          v-model="newShowName"
          type="text"
          placeholder="Nombre del show (ej. Cumpleaños)"
          class="field"
        />
        <div class="color-row">
          <span>Icono</span>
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
        <label class="color-row">
          <span>Color de la carta</span>
          <input v-model="newShowColor" type="color" class="color-native" />
        </label>
        <div class="modal-foot">
          <button class="btn" @click="newShowModalOpen = false"
            >Cancelar</button
          >
          <button class="btn btn-gold" @click="confirmCreateShow">
            Crear show
          </button>
        </div>
      </div>
    </div>

    <!-- EDITAR PÁGINA -->
    <div class="modal-backdrop" :class="{ open: deskModalOpen }">
      <div class="modal-card new-show-card">
        <div class="modal-head"><h3>Editar página</h3></div>
        <input
          v-model="deskNameDraft"
          type="text"
          maxlength="24"
          placeholder="Nombre (vacío = solo número)"
          class="field"
          @keyup.enter="saveDeskName"
        />
        <div class="modal-foot">
          <button
            class="btn btn-red btn-push-left"
            :disabled="(currentProfile?.desks.length || 0) <= 1"
            @click="deleteDeskPage"
          >
            <q-icon name="delete" />Borrar
          </button>
          <button class="btn" @click="deskModalOpen = false">Cancelar</button>
          <button class="btn btn-gold" @click="saveDeskName">Guardar</button>
        </div>
      </div>
    </div>

    <!-- EDITAR TIEMPO (minutos : segundos . milésimas) -->
    <div
      class="modal-backdrop"
      :class="{ open: timeModal.open }"
      @click.self="timeModal.open = false"
    >
      <div class="modal-card new-show-card time-card">
        <div class="modal-head">
          <h3>{{ timeModal.title }}</h3>
        </div>
        <div class="time-fields">
          <label class="time-field">
            <input
              v-model.number="timeModal.min"
              type="number"
              min="0"
              max="99"
              inputmode="numeric"
              class="field"
              @focus="$event.target.select()"
              @keyup.enter="saveTimeEditor"
            />
            <span>min</span>
          </label>
          <span class="time-sep">:</span>
          <label class="time-field">
            <input
              v-model.number="timeModal.sec"
              type="number"
              min="0"
              max="59"
              inputmode="numeric"
              class="field"
              @focus="$event.target.select()"
              @keyup.enter="saveTimeEditor"
            />
            <span>seg</span>
          </label>
          <span class="time-sep">.</span>
          <label class="time-field">
            <input
              v-model.number="timeModal.ms"
              type="number"
              min="0"
              max="999"
              inputmode="numeric"
              class="field"
              @focus="$event.target.select()"
              @keyup.enter="saveTimeEditor"
            />
            <span>ms</span>
          </label>
        </div>
        <p class="time-help">{{ timeModal.help }}</p>
        <div class="modal-foot">
          <button
            v-if="timeModal.kind === 'cue' && timeModal.hasValue"
            class="btn btn-red btn-push-left"
            @click="clearCueFromTimeEditor"
          >
            <q-icon name="delete" />Borrar
          </button>
          <button class="btn" @click="timeModal.open = false">Cancelar</button>
          <button class="btn btn-gold" @click="saveTimeEditor">Guardar</button>
        </div>
      </div>
    </div>

    <!-- Carta flotante mientras se arrastra -->
    <Teleport to="body">
      <div
        v-if="drag.active"
        class="drag-ghost"
        :style="{ left: `${drag.x}px`, top: `${drag.y}px` }"
      >
        {{ drag.name }}
      </div>
    </Teleport>

    <audio ref="mediaElRef" preload="auto" crossorigin="anonymous"></audio>
    <audio
      ref="previewAudioRef"
      :key="previewGen"
      crossorigin="anonymous"
      @timeupdate="onPreviewTimeUpdate"
      @ended="modalPreviewPlaying = false"
    ></audio>

    <!-- TUTORIAL INTERACTIVO (tour guiado) -->
    <AppTour v-model="tourOpen" :steps="tourSteps" @close="onTourClose" />
    <MergePicker
      v-if="mergePick"
      :items="mergePick"
      :error="mergeError"
      :busy="joining"
      @close="mergePick = null"
      @undo="mergePick = []"
      @choose="chooseForMerge"
    />
    <MergeStudio
      v-if="mergeData"
      v-bind="mergeData"
      @close="mergeData = null"
      @save="saveMerge"
    />
  </q-page>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch,
  shallowRef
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
import UserManual from "../components/UserManual.vue";
import AppTour from "../components/AppTour.vue";
import ShareShows from "../components/ShareShows.vue";
import { enforceSharedAccess } from "../services/sharing";
import { db } from "../db/showbeatDb";
import { getAudioBlob } from "../services/r2Storage";
import { pullAllUserShowsFromCloud } from "../services/cloudRestore";
import { processSyncQueue } from "../services/syncEngine";
import { createShowPlayer } from "../services/showPlayer";
import { MIX_SEC, fadeInNode, playTail } from "../services/automix";
import MergeStudio from "../components/MergeStudio.vue";
import MergePicker from "../components/MergePicker.vue";
import ColorPalette from "../components/ColorPalette.vue";
import { setKeepScreenOn } from "../services/wakeLock";
import {
  setupMediaSession,
  updateMediaSessionMetadata,
  setMediaSessionPlaying,
  holdMediaSession,
  teardownMediaSession
} from "../services/mediaSession";
import {
  enableSilentModePlayback,
  disableSilentModePlayback
} from "../services/silentMode";
import {
  THEMES,
  PAD_STYLES,
  DEFAULT_THEME,
  DEFAULT_PAD_STYLE,
  isValidTheme,
  isValidPadStyle,
  applyAppearance,
  loadRecentColors,
  pushRecentColor
} from "../services/themes";

const STORAGE_KEY = "showbeat_state_v1";

// Aplica el tema guardado antes de dibujar, para que no parpadee
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  applyAppearance(saved.theme, saved.padStyle);
} catch {
  applyAppearance(DEFAULT_THEME, DEFAULT_PAD_STYLE);
}
const HOT_CUE_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4"];
const AUDIO_RE = /\.(m4a|mp3|wav|ogg|aac|flac|opus)$/i;

const I18N = {
  es: {
    greeting: "Hola, {name} 👋",
    question: "¿Cuál es el show de hoy?",
    loadFolderShort: "Cargar ZIP",
    settingsTitle: "Ajustes",
    optAccount: "Cuenta",
    optRestore: "Restaurar",
    optImportExport: "Importar / Exportar",
    optFromFile: "Importar Show desde ZIP",
    editMode: "Editar",
    reorderMode: "Ordenar",
    paintMode: "Pintar",
    optAppearance: "Apariencia",
    optManual: "Manual de usuario",
    optCredits: "Créditos",
    creator: "Creador",
    tester: "Tester",
    optPlayback: "Reproducción",
    wakeLabel: "Pantalla siempre encendida",
    wakeHelp:
      "Mientras estás en la mesa, la pantalla no se apaga ni se bloquea sola. Gasta más batería: conviene tener el equipo conectado.",
    silentLabel: "Sonar con el modo silencio",
    silentHelp:
      "En iPhone y iPad, la app suena aunque el interruptor de silencio esté activado. El volumen del equipo sí tiene que estar subido.",
    cue1Label: "Sonar siempre en Cue 1",
    cue1Help:
      "Al reproducir una canción, empieza en su Cue 1. Si no tiene Cue 1, empieza desde el inicio.",
    on: "Activado",
    off: "Desactivado"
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
    editMode: "Edit",
    reorderMode: "Reorder",
    paintMode: "Paint",
    optAppearance: "Appearance",
    optManual: "User manual",
    optCredits: "Credits",
    creator: "Creator",
    tester: "Tester",
    optPlayback: "Playback",
    wakeLabel: "Keep screen on",
    wakeHelp:
      "While you are on the desk, the screen will not turn off or lock by itself. It uses more battery, so keep the device plugged in.",
    silentLabel: "Play in silent mode",
    silentHelp:
      "On iPhone and iPad, the app plays even when the silent switch is on. The device volume still has to be up.",
    cue1Label: "Always start at Cue 1",
    cue1Help:
      "When a song plays, it starts at its Cue 1. Songs without a Cue 1 start from the beginning.",
    on: "On",
    off: "Off"
  }
};

const appState = reactive({
  magicianName: "",
  language: "es",
  startAtCue1: false,
  playInSilent: true,
  keepScreenOn: true,
  theme: DEFAULT_THEME,
  padStyle: DEFAULT_PAD_STYLE,
  profiles: []
});

const audioFilesMap = new Map();

const activeScreen = ref("homeScreen");
const settingsSubView = ref(null);
const accountNameDraft = ref("");
const welcomeOpen = ref(false);

const currentProfileIndex = ref(0);
const currentDeskIndex = ref(0);
const editMode = ref(false);

const toastText = ref("");
const toastVisible = ref(false);
const toastInCard = ref(false);
let toastTimer = null;

function showToast(msg) {
  toastText.value = msg;
  toastVisible.value = true;
  // se espera a que Vue actualice la pantalla (p. ej. si se cerró una ventana)
  void nextTick(() => {
    toastInCard.value =
      activeScreen.value === "deskScreen" &&
      !document.querySelector(".modal-backdrop.open");
  });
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
const mediaElRef = ref(null); // <audio> de respaldo
const audioRef = shallowRef(null); // reproductor de los botones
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
const automixEnabled = ref(false);
let mixNode = null;
let tailSource = null;
let mixToken = 0;
let mixing = false;
const activeTrackBounds = reactive({ start: 0, end: null });
const bannerText = ref("Listo para reproducir");
const progressPct = ref(0);
const currentTimeDisplay = ref("00:00");
const durationTimeDisplay = ref("00:00");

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
let fadeNode = null;
let lastFadeValue = 1;
let fadeTimer = null;
let mediaSourceConnected = false;
let mediaEl = null; // <audio> de respaldo vigente (cambia al reconstruir el audio)
const getMediaEl = () => mediaEl || mediaElRef.value;
const previewGen = ref(0); // cambia el <audio> de la vista previa al reconstruir

const volumeIcon = computed(() =>
  masterVolumePct.value === 0
    ? "volume_off"
    : masterVolumePct.value < 50
      ? "volume_down"
      : "volume_up"
);

// Timer
const timerPresetSeconds = ref(0);
const timerRemainingSeconds = ref(0);
let countdownInterval = null;
let pendingTrack = null;

const timerButtonLabel = computed(() => {
  if (timerRemainingSeconds.value > 0 && scheduledTrackId.value)
    return `⏳ ${formatTime(timerRemainingSeconds.value)}`;
  if (timerPresetSeconds.value > 0)
    return `Timer ${timerPresetSeconds.value} s`;
  return "Timer";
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
    fadeInSec: Number(taper.fadeInSec) > 0 ? Number(taper.fadeInSec) : 0,
    fadeOutSec: Number(taper.fadeOutSec) > 0 ? Number(taper.fadeOutSec) : 0,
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

// Los datos de un ZIP pueden traer números como texto, negativos o un
// recorte incoherente: se limpian para que la pista siempre arranque bien.
function normalizeImportedTaper(taper) {
  const num = (v, fallback) => {
    const n = Number(v);
    return isFinite(n) && n >= 0 ? n : fallback;
  };
  let start = num(taper.duration?.start, 0);
  let end = num(taper.duration?.end, 0);
  if (end > 0 && end <= start) {
    start = 0;
    end = 0;
  }
  taper.duration = { start, end };
  taper.volume = num(taper.volume, 1.0);
  taper.speed = Math.min(2, Math.max(0.5, num(taper.speed, 1.0)));
  taper.delaySec = num(taper.delaySec, 0);
  taper.fadeInSec = num(taper.fadeInSec, 0);
  taper.fadeOutSec = num(taper.fadeOutSec, 0);
  taper.hotCues = normalizeHotCues(
    (Array.isArray(taper.hotCues) ? taper.hotCues : []).map(v =>
      v === null || v === undefined || v === "" ? null : Number(v)
    )
  );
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
        statics: (p.profile.statics || []).map(sanitizeTaper),
        samplers: (p.profile.samplers || []).map(sanitizeTaper),
        sharedFrom: p.profile.sharedFrom,
        wasShared: p.profile.wasShared
      },
      desks: (p.desks || []).map(d => ({
        name: d.name,
        tapers: (d.tapers || []).map(sanitizeTaper)
      }))
    }));

    const serialized = JSON.stringify({
      magicianName: appState.magicianName,
      language: appState.language,
      startAtCue1: appState.startAtCue1,
      playInSilent: appState.playInSilent,
      keepScreenOn: appState.keepScreenOn,
      theme: appState.theme,
      padStyle: appState.padStyle,
      profiles: cleanProfiles
    });
    localStorage.setItem(STORAGE_KEY, serialized);

    if (syncCurrentShow && cleanProfiles[currentProfileIndex.value]) {
      // copia plana: IndexedDB no puede guardar los objetos reactivos de Vue
      const target = JSON.parse(serialized).profiles[currentProfileIndex.value];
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
        appState.magicianName = parsed.magicianName || "";
        appState.language = parsed.language || "es";
        appState.startAtCue1 = Boolean(parsed.startAtCue1);
        appState.playInSilent = parsed.playInSilent !== false;
        appState.keepScreenOn = parsed.keepScreenOn !== false;
        if (isValidTheme(parsed.theme)) appState.theme = parsed.theme;
        if (isValidPadStyle(parsed.padStyle))
          appState.padStyle = parsed.padStyle;
        applyAppearance(appState.theme, appState.padStyle);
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
const settingsView = computed(() => settingsSubView.value || "account");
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

function skipWelcome() {
  appState.magicianName = "Mago";
  accountNameDraft.value = appState.magicianName;
  persistState(false);
}

function toggleLanguage() {
  appState.language = appState.language === "es" ? "en" : "es";
  persistState(false);
}

function togglePlayInSilent() {
  appState.playInSilent = !appState.playInSilent;
  if (appState.playInSilent) enableSilentModePlayback();
  else disableSilentModePlayback();
  persistState(false);
}

function toggleKeepScreenOn() {
  appState.keepScreenOn = !appState.keepScreenOn;
  persistState(false);
}

// La pantalla se queda encendida solo mientras se usa la mesa o el estudio
watch(
  [activeScreen, () => appState.keepScreenOn],
  ([screen, enabled]) => {
    setKeepScreenOn(
      enabled && (screen === "deskScreen" || screen === "studioScreen")
    );
  },
  { immediate: true }
);
onBeforeUnmount(() => setKeepScreenOn(false));

function toggleStartAtCue1() {
  appState.startAtCue1 = !appState.startAtCue1;
  persistState(false);
}

function restoreFactoryDefaults() {
  localStorage.removeItem(STORAGE_KEY);
  audioFilesMap.clear();
  audioRef.value?.clearCache();
  warmFiles.clear();
  appState.profiles = getDefaultProfiles();
  appState.startAtCue1 = false;
  currentProfileIndex.value = 0;
  currentDeskIndex.value = 0;
  persistState(false);
  settingsSubView.value = null;
  showToast("🔄 Proyecto restaurado");
}

/* ================= APARIENCIA, COLORES Y PINTAR BOTONES ================= */
function setTheme(id) {
  if (!isValidTheme(id)) return;
  appState.theme = id;
  applyAppearance(appState.theme, appState.padStyle);
  persistState(false);
}

function setPadStyle(id) {
  if (!isValidPadStyle(id)) return;
  appState.padStyle = id;
  applyAppearance(appState.theme, appState.padStyle);
  persistState(false);
}

// Colores usados hace poco (solo en este dispositivo)
const recentColors = ref(loadRecentColors());
function rememberColor(color) {
  recentColors.value = pushRecentColor(color);
}

// Modo Pintar: se elige un color y se pintan varios botones de una vez
const paintMode = ref(false);
const paintColor = ref("#38bdf8");
const paintHistory = shallowRef([]); // cada tanda: [{ taper, prev }]
let paintStroke = null;

const sameColor = (a, b) =>
  String(a || "#ffffff").toLowerCase() === String(b || "#ffffff").toLowerCase();

function togglePaintMode() {
  if (paintMode.value) {
    stopPaintMode();
    return;
  }
  if (reorderMode.value) toggleReorderMode();
  editMode.value = false;
  paintMode.value = true;
  showToast("🎨 Pintar: elige color y toca");
}

function stopPaintMode() {
  endPaintStroke();
  paintMode.value = false;
  paintHistory.value = [];
}

function pushPaintBatch(batch) {
  if (batch.length)
    paintHistory.value = [...paintHistory.value.slice(-29), batch];
}

function undoPaint() {
  const stack = paintHistory.value;
  const batch = stack[stack.length - 1];
  if (!batch) return;
  batch.forEach(({ taper, prev }) => {
    taper.color = prev;
  });
  paintHistory.value = stack.slice(0, -1);
  persistState(true);
  showToast("↩️ Pintura deshecha");
}

function paintSlot(zone, index) {
  const taper = getTaperAtSlot(zone, index);
  if (!taper?.name || sameColor(taper.color, paintColor.value)) return;
  paintStroke.batch.push({ taper, prev: taper.color || "#ffffff" });
  taper.color = paintColor.value;
}

function paintAt(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const pad = el?.closest("[data-paint]");
  if (!pad) return;
  const [zone, index] = pad.dataset.paint.split(":");
  paintSlot(zone, Number(index));
}

function startPaintStroke(e) {
  if (e.button !== 0) return;
  endPaintStroke();
  paintStroke = { pointerId: e.pointerId, batch: [] };
  paintAt(e);
  window.addEventListener("pointermove", onPaintMove);
  window.addEventListener("pointerup", endPaintStroke);
  window.addEventListener("pointercancel", endPaintStroke);
}

function onPaintMove(e) {
  if (!paintStroke || e.pointerId !== paintStroke.pointerId) return;
  paintAt(e);
}

function endPaintStroke() {
  window.removeEventListener("pointermove", onPaintMove);
  window.removeEventListener("pointerup", endPaintStroke);
  window.removeEventListener("pointercancel", endPaintStroke);
  const stroke = paintStroke;
  paintStroke = null;
  if (!stroke?.batch.length) return;
  pushPaintBatch(stroke.batch);
  rememberColor(paintColor.value);
  persistState(true);
}

// scope: "desk" = los botones de esta mesa; "show" = todo el show
function paintAll(scope) {
  const pObj = currentProfile.value;
  if (!pObj) return;
  const batch = [];
  const apply = list =>
    (list || []).forEach(taper => {
      if (!taper?.name || sameColor(taper.color, paintColor.value)) return;
      batch.push({ taper, prev: taper.color || "#ffffff" });
      taper.color = paintColor.value;
    });

  apply(pObj.desks[currentDeskIndex.value]?.tapers);
  if (scope === "show") {
    pObj.desks.forEach((d, i) => {
      if (i !== currentDeskIndex.value) apply(d.tapers);
    });
    apply(pObj.profile.statics);
    apply(pObj.profile.samplers);
  }

  if (!batch.length) {
    showToast("Esos botones ya tienen ese color");
    return;
  }
  pushPaintBatch(batch);
  rememberColor(paintColor.value);
  persistState(true);
  showToast(`🎨 ${batch.length} botones pintados`);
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
    (p.profile.samplers || []).forEach(taper => list.push(taper));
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
          statics: p.profile?.statics || [],
          samplers: p.profile?.samplers || []
        },
        desks: p.desks && p.desks.length ? p.desks : createEmptyDesks()
      };
    });

    // Limpia tiempos de inicio/fin, cues, volumen y velocidad de cada botón
    for (const pObj of newProfiles) {
      collectTapers([pObj]).forEach(normalizeImportedTaper);
    }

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

// Se guardan los desmarcados: así por defecto van todos
const exportSkipped = ref(new Set());
const isExportSelected = p =>
  !p.profile.sharedFrom && !exportSkipped.value.has(p.profile.id || p);
const showsToExport = computed(() =>
  appState.profiles.filter(isExportSelected)
);
function toggleExport(p) {
  const next = new Set(exportSkipped.value);
  const key = p.profile.id || p;
  if (!next.delete(key)) next.add(key);
  exportSkipped.value = next;
}

function markShared(showId) {
  const p = appState.profiles.find(x => x.profile.id === showId);
  if (p) p.profile.wasShared = true;
  persistState(false);
}

async function importSharedShow({ share, data }) {
  if (appState.profiles.some(p => p.profile.sharedFrom?.code === share.code)) {
    showToast("Ya tienes este show cargado");
    return;
  }
  const id = `show-${Date.now()}`;
  const pObj = {
    profile: {
      ...data.profile,
      id,
      name: `${data.profile.name} (de ${share.ownerName})`,
      wasShared: false,
      sharedFrom: {
        code: share.code,
        ownerName: share.ownerName,
        expiresAt: share.expiresAt
      }
    },
    desks: data.desks
  };
  try {
    let n = 0;
    for (const taper of collectTapers([pObj])) {
      const hash = taper.file?.hash;
      if (!hash) continue;
      showToast(`⏳ Descargando audio ${++n}...`);
      const blob = await getAudioBlob(hash);
      // se sube una copia propia (si ya existe en la nube, se omite)
      await db.audios.update(hash, { uploaded: false });
      await registerAudioForSync(blob, id);
    }
    appState.profiles.push(pObj);
    persistState(false);
    const clean = JSON.parse(JSON.stringify(pObj));
    await saveShowSnapshotForSync(id, {
      title: clean.profile.name,
      profile: clean.profile,
      desks: clean.desks
    });
    await hydrateAudioMapFromDexie(audioFilesMap);
    showToast(`✅ Show de ${share.ownerName} importado`);
  } catch (err) {
    console.error(err);
    showToast("❌ No se pudieron descargar los audios del show");
  }
}

async function exportShowZip() {
  showToast("⏳ Generando ZIP...");
  const zip = new JSZip();
  zip.file(
    "project.json",
    JSON.stringify({ profiles: showsToExport.value }, null, 2)
  );
  const folder = zip.folder("files");
  for (const taper of collectTapers(showsToExport.value)) {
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
  if (zone === "sampler") {
    return (
      (pObj.profile.samplers || []).find(s => s.index === slotIndex) || null
    );
  }
  return (pObj.profile.statics || []).find(s => s.index === slotIndex) || null;
}

function getSlotUid(zone, slotIndex) {
  if (zone === "sampler") return `p${currentProfileIndex.value}-S${slotIndex}`;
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
  if (reorderMode.value) toggleReorderMode();
  stopPaintMode();
  editMode.value = !editMode.value;
  showToast(
    editMode.value
      ? "✏️ Editar: toca un botón o un Cue"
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

/* ===== Páginas: nombre, borrar y animación ===== */
const deskModalOpen = ref(false);
const deskNameDraft = ref("");
const deskDir = ref("next");
const deskAnimKey = ref(0);
const DEFAULT_DESK_RE = /^Mesa \d+$/;

const isNamedDesk = d => Boolean(d?.name) && !DEFAULT_DESK_RE.test(d.name);
const deskLabel = (d, idx) => (isNamedDesk(d) ? d.name : idx + 1);

watch(currentDeskIndex, (now, before) => {
  deskDir.value = now >= before ? "next" : "prev";
  deskAnimKey.value++;
});

function onDeskPageClick(idx) {
  // En modo Editar, tocar la página activa abre su editor
  if (editMode.value && idx === currentDeskIndex.value) {
    openDeskModal();
    return;
  }
  currentDeskIndex.value = idx;
}

function openDeskModal() {
  const d = currentProfile.value?.desks[currentDeskIndex.value];
  if (!d) return;
  deskNameDraft.value = isNamedDesk(d) ? d.name : "";
  deskModalOpen.value = true;
}

function saveDeskName() {
  const d = currentProfile.value?.desks[currentDeskIndex.value];
  if (!d) return;
  d.name = deskNameDraft.value.trim() || `Mesa ${currentDeskIndex.value + 1}`;
  persistState(true);
  deskModalOpen.value = false;
}

function deleteDeskPage() {
  const pObj = currentProfile.value;
  if (!pObj) return;
  if (pObj.desks.length <= 1) {
    showToast("⚠️ Debe quedar al menos una página");
    return;
  }
  const idx = currentDeskIndex.value;
  const count = pObj.desks[idx].tapers.length;
  if (
    count &&
    !window.confirm(`Esta página tiene ${count} canción(es). ¿Borrarla?`)
  )
    return;

  // Ajusta los ids de lo que suena o está en espera, porque las mesas se recorren
  const prefix = `p${currentProfileIndex.value}-d`;
  const remap = uid => {
    if (typeof uid !== "string" || !uid.startsWith(prefix)) return uid;
    const m = uid.slice(prefix.length).match(/^(\d+)-L(\d+)$/);
    if (!m) return uid;
    const d = Number(m[1]);
    if (d === idx) return null;
    return d > idx ? `${prefix}${d - 1}-L${m[2]}` : uid;
  };
  if (activeTrackId.value && remap(activeTrackId.value) === null) {
    stopAllAudio();
  }
  if (scheduledTrackId.value && remap(scheduledTrackId.value) === null) {
    cancelCountdown();
  }
  activeTrackId.value = remap(activeTrackId.value);
  scheduledTrackId.value = remap(scheduledTrackId.value);
  if (pendingTrack) pendingTrack.uid = remap(pendingTrack.uid);

  pObj.desks.splice(idx, 1);
  currentDeskIndex.value = Math.min(idx, pObj.desks.length - 1);
  resetReorder();
  persistState(true);
  deskModalOpen.value = false;
  showToast("🗑️ Página borrada");
}

/* ===== Recuperar el audio al volver del segundo plano (iPad / iPhone) =====
   Safari duerme el contexto de audio al salir de la app y a veces no lo
   despierta al volver: queda mudo hasta reiniciar. Si pasa, se construye uno
   nuevo dentro del siguiente toque (ahí iOS sí permite arrancar el audio). */
const isAppleDevice =
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
let audioSuspect = false; // la app salió de primer plano: el audio pudo dormirse
let audioDead = false; // el contexto quedó sin sonido: se reconstruye al tocar
const audioWait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function checkAudioAfterReturn() {
  if (!isAppleDevice || !audioCtx) return;
  audioSuspect = true;
  const ctx = audioCtx;
  try {
    await Promise.race([ctx.resume(), audioWait(500)]);
  } catch {
    // sin permiso fuera de un toque: se reintenta al tocar
  }
  if (ctx !== audioCtx) return;
  if (ctx.state === "closed") {
    audioDead = true;
    return;
  }
  if (ctx.state !== "running") return; // al tocar se reconstruye
  // "running" pero sin avanzar el reloj = contexto zombi (queda mudo)
  const t0 = ctx.currentTime;
  await audioWait(200);
  if (ctx !== audioCtx) return;
  if (ctx.state === "running" && ctx.currentTime > t0) audioSuspect = false;
  else audioDead = true;
}

function onAudioVisibility() {
  if (document.visibilityState === "hidden") {
    if (isAppleDevice) audioSuspect = true;
  } else {
    void checkAudioAfterReturn();
  }
}

function onAudioPageShow() {
  void checkAudioAfterReturn();
}

function makeMediaElement() {
  const el = new Audio();
  el.preload = "auto";
  el.crossOrigin = "anonymous";
  el.setAttribute("playsinline", "");
  return el;
}

function rebuildAudioContext() {
  const oldCtx = audioCtx;
  // Lo que dependa del contexto viejo se detiene (la posición queda guardada)
  try {
    stopAllSamplers();
  } catch {
    // ignore
  }
  try {
    stopStudioPlayback();
  } catch {
    // ignore
  }
  // Un <audio> ya conectado a un contexto no se puede conectar a otro
  const fresh = makeMediaElement();
  audioRef.value?.rebind(fresh);
  mediaEl = fresh;
  if (previewGain) previewGen.value++; // Vue crea un <audio> nuevo para la vista previa

  audioCtx = null;
  gainNode = null;
  delayNode = null;
  delayFeedbackNode = null;
  delayWetNode = null;
  filterNode = null;
  fadeNode = null;
  mixNode = null;
  tailSource = null;
  samplerBus = null;
  previewGain = null;
  mediaSourceConnected = false;
  lastFadeValue = 1;
  audioSuspect = false;
  audioDead = false;
  try {
    void oldCtx?.close()?.catch(() => {});
  } catch {
    // ya estaba cerrado
  }
}

function ensureAudioContext() {
  if (
    audioCtx &&
    (audioCtx.state === "closed" ||
      (isAppleDevice &&
        (audioDead || (audioSuspect && audioCtx.state !== "running"))))
  ) {
    rebuildAudioContext();
  }
  const element = getMediaEl();
  if (appState.playInSilent) enableSilentModePlayback(); // suena con el modo silencio del iPad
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

    // Fade in / fade out: un volumen extra que se mueve mientras suena
    fadeNode = audioCtx.createGain();
    fadeNode.gain.value = 1;
    mixNode = audioCtx.createGain(); // fundido de entrada del automix
    fadeNode.connect(mixNode);
    mixNode.connect(filterNode);
  }
  // en iPad también existe el estado "interrupted" (llamadas, Siri...)
  if (audioCtx.state !== "running") {
    void audioCtx.resume();
  }
  if (!mediaSourceConnected && element) {
    const source = audioCtx.createMediaElementSource(element);
    source.connect(fadeNode);
    mediaSourceConnected = true;
  }
}

/* ===== Fade in / Fade out (se guardan en el botón y suenan en vivo) ===== */
function fadeFactor(pos, start, end, fadeIn, fadeOut) {
  let f = 1;
  if (fadeIn > 0) f = Math.min(f, Math.max(0, (pos - start) / fadeIn));
  if (fadeOut > 0 && end > 0)
    f = Math.min(f, Math.max(0, (end - pos) / fadeOut));
  return Math.sin((f * Math.PI) / 2); // curva suave
}

function fadeText(sec) {
  const n = Number(sec) || 0;
  return n > 0 ? `${n.toFixed(1)} s` : "Sin fade";
}

function fadeTick() {
  const audio = audioRef.value;
  const taper = activeTaperRef.value;
  if (!audio || !fadeNode || !audioCtx || !taper) return;
  const fin = Number(taper.fadeInSec) || 0;
  const fout = Number(taper.fadeOutSec) || 0;
  if (fin <= 0 && fout <= 0) {
    if (lastFadeValue !== 1) {
      fadeNode.gain.cancelScheduledValues(audioCtx.currentTime);
      fadeNode.gain.setValueAtTime(1, audioCtx.currentTime);
      lastFadeValue = 1;
    }
    return;
  }
  const end = activeTrackBounds.end || audio.duration || 0;
  const target = fadeFactor(
    audio.currentTime || 0,
    activeTrackBounds.start || 0,
    end,
    fin,
    fout
  );
  lastFadeValue = target;
  fadeNode.gain.setTargetAtTime(target, audioCtx.currentTime, 0.012);
}

/* Vista previa del editor: pasa por Web Audio para oír el fade (también en iPad) */
let previewGain = null;
function connectPreviewAudio() {
  const el = previewAudioRef.value;
  if (!el || previewGain || !audioCtx) return;
  try {
    const src = audioCtx.createMediaElementSource(el);
    previewGain = audioCtx.createGain();
    src.connect(previewGain);
    previewGain.connect(audioCtx.destination);
  } catch (e) {
    previewGain = null;
    console.warn("No se pudo conectar la vista previa:", e);
  }
}

function applyPreviewGain(immediate = false) {
  const el = previewAudioRef.value;
  const t = modalTempData.value;
  if (!el || !t) return;
  const vol = modalVolPct.value / 100;
  if (!previewGain || !audioCtx) {
    el.volume = Math.min(1, vol);
    return;
  }
  el.volume = 1;
  const endSec = (t.duration?.end || 0) / 1000 || el.duration || 0;
  const f = fadeFactor(
    el.currentTime || 0,
    (t.duration?.start || 0) / 1000,
    endSec,
    Number(t.fadeInSec) || 0,
    Number(t.fadeOutSec) || 0
  );
  if (immediate) {
    previewGain.gain.cancelScheduledValues(audioCtx.currentTime);
    previewGain.gain.setValueAtTime(vol * f, audioCtx.currentTime);
  } else {
    previewGain.gain.setTargetAtTime(vol * f, audioCtx.currentTime, 0.012);
  }
}

function previewFadeTick() {
  if (modalPreviewPlaying.value) applyPreviewGain();
}

function updateOutputGain() {
  if (samplerBus && audioCtx) {
    samplerBus.gain.setTargetAtTime(
      masterVolumePct.value / 100,
      audioCtx.currentTime,
      0.02
    );
  }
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

/* ================= CAMBIAR CANCIONES DE POSICIÓN ================= */
const reorderMode = ref(false);
const picked = ref(null); // canción elegida con un toque
const dropTarget = ref(null); // casilla bajo el dedo al arrastrar
const undoStack = ref([]); // { type: "move" | "set", ... }
const clipboard = ref(null); // canción copiada (copia profunda)
const clipboardShowId = ref(null);
const pasteWithCues = ref(true);
const UNDO_LIMIT = 60;
const drag = reactive({ active: false, from: null, name: "", x: 0, y: 0 });
let dragStart = null;
let suppressClick = false;
let deskHoverTimer = null;
let deskHoverIndex = null;

function slotPos(zone, index) {
  // Los 6 botones fijos son los mismos en todas las mesas
  return { zone, index, desk: zone === "left" ? currentDeskIndex.value : null };
}

function samePos(a, b) {
  return Boolean(
    a && b && a.zone === b.zone && a.index === b.index && a.desk === b.desk
  );
}

function getList(pos) {
  const pObj = currentProfile.value;
  if (pos.zone === "left") return pObj.desks[pos.desk].tapers;
  if (!pObj.profile.statics) pObj.profile.statics = [];
  return pObj.profile.statics;
}

function taperAt(pos) {
  return getList(pos).find(x => x.index === pos.index) || null;
}

function uidOf(pos) {
  return pos.zone === "left"
    ? `p${currentProfileIndex.value}-d${pos.desk}-L${pos.index}`
    : `p${currentProfileIndex.value}-R${pos.index}`;
}

// Mueve la canción; si el destino está ocupado, las dos intercambian lugar
function moveSong(from, to) {
  if (!currentProfile.value || samePos(from, to)) return false;
  const moving = taperAt(from);
  if (!moving?.name) return false;
  const other = taperAt(to);

  const fromList = getList(from);
  fromList.splice(fromList.indexOf(moving), 1);
  const toList = getList(to);
  if (other) toList.splice(toList.indexOf(other), 1);

  moving.index = to.index;
  toList.push(moving);
  if (other) {
    other.index = from.index;
    getList(from).push(other);
  }

  // Lo que está sonando o en espera sigue a su canción
  const fromUid = uidOf(from);
  const toUid = uidOf(to);
  const follow = uid =>
    uid === fromUid ? toUid : uid === toUid ? fromUid : uid;
  activeTrackId.value = follow(activeTrackId.value);
  scheduledTrackId.value = follow(scheduledTrackId.value);
  if (pendingTrack) pendingTrack.uid = follow(pendingTrack.uid);

  persistState(true);
  return true;
}

function pushUndo(entry) {
  undoStack.value.push(entry);
  if (undoStack.value.length > UNDO_LIMIT) undoStack.value.shift();
}

function applyMove(from, to) {
  const name = taperAt(from)?.name;
  const other = taperAt(to)?.name;
  if (!moveSong(from, to)) return;
  pushUndo({ type: "move", from, to });
  showToast(
    other
      ? `↔️ "${name}" y "${other}" cambiaron de lugar`
      : `✅ "${name}" movida`
  );
}

const cloneTaper = taper => JSON.parse(JSON.stringify(taper));
const hasSong = (zone, index) => Boolean(getTaperAtSlot(zone, index)?.name);

// Reemplaza (o vacía, con null) lo que hay en una casilla
function putTaper(pos, taper) {
  const list = getList(pos);
  const i = list.findIndex(x => x.index === pos.index);
  if (i >= 0) list.splice(i, 1);
  if (taper) {
    taper.index = pos.index;
    list.push(taper);
  }
}

// Si la casilla suena o está en espera, se detiene antes de cambiarla
function releasePlayback(pos) {
  const uid = uidOf(pos);
  if (scheduledTrackId.value === uid) cancelCountdown();
  if (activeTrackId.value === uid) {
    stopAllAudio();
    activeTrackId.value = null;
    activeTaperRef.value = null;
    loadedOnly.value = false;
  }
}

function copySlot(zone, index) {
  const taper = taperAt(slotPos(zone, index));
  if (!taper?.name) return;
  clipboard.value = cloneTaper(taper);
  clipboardShowId.value = getCurrentShowId();
  showToast(`📋 "${taper.name}" copiada. Toca pegar en cualquier casilla`);
}

function deleteSlot(zone, index) {
  const pos = slotPos(zone, index);
  const taper = taperAt(pos);
  if (!taper?.name) return;
  const before = cloneTaper(taper);
  releasePlayback(pos);
  putTaper(pos, null);
  pushUndo({ type: "set", pos, before });
  picked.value = null;
  persistState(true);
  showToast(`🗑️ "${before.name}" borrada. Puedes deshacer`);
}

function pasteSlot(zone, index) {
  const src = clipboard.value;
  if (!src) {
    showToast("⚠️ Primero copia una canción");
    return;
  }
  const pos = slotPos(zone, index);
  const current = taperAt(pos);
  const before = current ? cloneTaper(current) : null;

  const copy = cloneTaper(src);
  copy.id = `slot-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;
  if (!pasteWithCues.value) copy.hotCues = [null, null, null, null, null];

  releasePlayback(pos);
  putTaper(pos, copy);
  pushUndo({ type: "set", pos, before });
  picked.value = null;
  persistState(true);

  // Pegada en otro show: se registra su audio también para ese show
  const showId = getCurrentShowId();
  if (copy.file && clipboardShowId.value !== showId) {
    void resolveAudioFile({
      filename: copy.file.filename,
      hash: copy.file.hash,
      audioFilesMap
    })
      .then(file => file && registerAudioForSync(file, showId))
      .catch(() => {});
  }
  showToast(
    `📌 "${copy.name}" pegada ${pasteWithCues.value ? "con" : "sin"} cues` +
      (before?.name ? ` (reemplazó a "${before.name}")` : "")
  );
  void prewarmDesk();
}

function undoMove() {
  const last = undoStack.value.pop();
  if (!last) return;
  picked.value = null;
  if (last.type === "set") {
    releasePlayback(last.pos);
    putTaper(last.pos, last.before ? cloneTaper(last.before) : null);
    persistState(true);
    showToast("↩ Acción deshecha");
    return;
  }
  if (moveSong(last.to, last.from)) showToast("↩ Cambio deshecho");
}

function resetReorder() {
  endDrag();
  picked.value = null;
  undoStack.value = [];
}

// Al salir de Ordenar se conserva el historial: al volver se puede deshacer
function toggleReorderMode() {
  reorderMode.value = !reorderMode.value;
  if (reorderMode.value) {
    editMode.value = false;
    stopPaintMode();
  }
  endDrag();
  picked.value = null;
}

function leaveDesk() {
  stopPaintMode();
  reorderMode.value = false;
  endDrag();
  picked.value = null;
  activeScreen.value = "homeScreen";
}

/* ================= TUTORIAL INTERACTIVO (TOUR) ================= */
const tourOpen = ref(false);
const tourSteps = ref([]);
let tourOrigin = "homeScreen";
let tourProfile = 0;
let tourDesk = 0;
let tourWasEdit = false;

function tourGoHome() {
  settingsSubView.value = null;
  if (activeScreen.value === "deskScreen") leaveDesk();
  else activeScreen.value = "homeScreen";
}

function tourGoDesk() {
  if (activeScreen.value === "deskScreen") return;
  const idx =
    currentProfileIndex.value < appState.profiles.length
      ? currentProfileIndex.value
      : 0;
  selectShow(idx);
}

function tourSetEdit(on) {
  if (editMode.value === on) return;
  toggleEditMode();
  clearTimeout(toastTimer);
  toastVisible.value = false; // el aviso taparía la tarjeta del tour
}

function tourResetModes() {
  stopPaintMode();
  if (reorderMode.value) toggleReorderMode();
  clearTimeout(toastTimer);
  toastVisible.value = false;
}

function tourGoSettings(view) {
  tourResetModes();
  tourSetEdit(false);
  if (activeScreen.value === "deskScreen") leaveDesk();
  activeScreen.value = "settingsScreen";
  if (view === "manage") openManage();
  else settingsSubView.value = view;
}

function buildTourSteps() {
  const onHome = () => {
    tourResetModes();
    tourSetEdit(false);
    tourGoHome();
  };
  const onDesk = () => {
    tourResetModes();
    tourGoDesk();
    tourSetEdit(false);
  };

  const steps = [
    {
      title: "Bienvenido a ShowBeat 🎩",
      text: "Este recorrido te enseña lo básico en un par de minutos. Usa «Siguiente» para avanzar, «Anterior» para volver o «Saltar» para salir. Puedes repetirlo cuando quieras desde Inicio → Tutorial.",
      before: onHome
    },
    {
      target: ".show-fan",
      placement: "bottom",
      title: "Tus shows",
      text: "Cada tarjeta es un show. Tócala para abrir su mesa de sonido. Con «Nuevo show» creas otro.",
      before: onHome
    },
    {
      target: ".home-foot",
      placement: "top",
      title: "Accesos rápidos",
      text: "Ajustes (reproducción, apariencia, respaldo), cargar un ZIP de shows, tu cuenta, la ayuda y este tutorial.",
      before: onHome
    }
  ];

  if (appState.profiles.length) {
    steps.push(
      {
        target: ".left-pad-grid",
        placement: "right",
        title: "Tu mesa de sonido",
        text: "Cada casilla es una canción. Tócala para que suene.\nMantenla presionada (o clic derecho en PC) para cargarla sin que suene. Si ya suena otra, queda como «Siguiente».",
        before: onDesk
      },
      {
        target: ".now-card",
        placement: "left",
        title: "Ahora suena",
        text: "Aquí ves el nombre, el tiempo y la barra de progreso. Toca o arrastra la barra para moverte por la canción, también en pausa.",
        before: onDesk
      },
      {
        target: ".top-bar .bar-end",
        placement: "bottom",
        title: "Volumen y control",
        text: "Volumen general, reproducir/pausar, detener todo y cambiar de show.",
        before: onDesk
      },
      {
        target: ".hot-cue-row",
        placement: "top",
        title: "Los 5 Cues",
        text: "Con la canción sonando o en pausa, toca un Cue vacío para guardar ese punto. Toca un Cue guardado para saltar a él.\nBorrarlos solo se puede en modo «Editar», para no perderlos en pleno show.",
        before: onDesk
      },
      {
        target: ".sampler-section",
        placement: "top",
        title: "Sampler",
        text: "Sonidos cortos que se montan encima de la canción sin detenerla: aplausos, golpes, efectos.",
        before: onDesk
      },
      {
        target: ".top-bar .bar-group",
        placement: "bottom",
        title: "Herramientas",
        text: "Volver a Inicio, reiniciar la pista, temporizador (5, 10 o 15 s) y los modos Editar, Ordenar y Pintar.",
        before: onDesk
      },
      {
        target: ".desk-selector",
        placement: "top",
        title: "Mesas",
        text: "Cada número es una mesa (página) con sus propias casillas. Con «+» añades otra.",
        before: onDesk
      },
      {
        target: '[title="Editar botones"]',
        placement: "bottom",
        title: "Modo Editar",
        text: "Con «Editar» activo tocas una casilla para elegir su canción y ajustes, y tocas un Cue para escribir su tiempo exacto. Solo aquí aparece la X para borrar Cues. Vuelve a tocarlo para volver al modo Show en vivo.",
        before: () => {
          tourGoDesk();
          tourSetEdit(true);
        }
      },
      {
        target: '[title="Cambiar canciones de posición"]',
        placement: "bottom",
        title: "Modo Ordenar",
        text: "Arrastra una canción a otra casilla, o sobre el número de otra mesa para cambiarla de mesa. También puedes copiar, pegar y borrar. Si te equivocas, usa «Deshacer».",
        before: () => {
          onDesk();
          toggleReorderMode();
        }
      },
      {
        target: ".paint-bar",
        placement: "bottom",
        title: "Modo Pintar",
        text: "Elige un color y toca o arrastra sobre los botones. Usa colores para distinguir de un vistazo entradas, fondos y efectos. Al terminar toca «Listo».",
        before: () => {
          onDesk();
          togglePaintMode();
          clearTimeout(toastTimer);
          toastVisible.value = false;
        }
      }
    );
  }

  steps.push(
    {
      target: ".settings-panel",
      placement: "left",
      title: "Compartir shows",
      text: "Presta un show a otro mago: elige el show y cuánto tiempo podrá usarlo, y envíale la clave.\nPara usar uno ajeno, toca al mago en la lista y pega la clave que te dio.",
      before: () => tourGoSettings("share")
    },
    {
      target: ".settings-panel",
      placement: "left",
      title: "Respaldo en ZIP",
      text: "Marca los shows que quieres guardar y toca «Exportar ZIP». Con «Importar ZIP» los recuperas. Los shows que te prestaron no se pueden exportar.",
      before: () => tourGoSettings("importExport")
    },
    {
      target: ".settings-panel",
      placement: "left",
      title: "Shows y nube",
      text: "Aquí ves qué shows ya están en la nube. «Subir» los guarda y «Borrar» los elimina de tu cuenta y de tus dispositivos.",
      before: () => tourGoSettings("manage")
    }
  );

  steps.push({
    title: "¡Listo para el show! ✨",
    text: "Antes de salir a escena: abre cada mesa con internet para que se descarguen los audios y ten un ZIP de respaldo en Ajustes → Importar / Exportar.",
    before: onHome
  });
  return steps;
}

function startTour() {
  if (activeScreen.value === "studioScreen") {
    showToast("Sal de Magic Studio para iniciar el tutorial");
    return;
  }
  tourOrigin =
    activeScreen.value === "deskScreen" ? "deskScreen" : "homeScreen";
  tourProfile = currentProfileIndex.value;
  tourDesk = currentDeskIndex.value;
  tourWasEdit = editMode.value;
  tourSteps.value = buildTourSteps();
  tourOpen.value = true;
}

// Al terminar o saltar: todo vuelve a como estaba al empezar
function onTourClose() {
  tourOpen.value = false;
  tourResetModes();
  settingsSubView.value = null;
  tourSetEdit(tourWasEdit);
  if (tourOrigin === "deskScreen" && tourProfile < appState.profiles.length) {
    if (activeScreen.value !== "deskScreen") {
      currentProfileIndex.value = tourProfile;
      activeScreen.value = "deskScreen";
    }
    currentDeskIndex.value = tourDesk;
  } else {
    tourGoHome();
  }
}

watch(currentProfileIndex, resetReorder);

const reorderHint = computed(() => {
  const name = picked.value ? taperAt(picked.value)?.name : null;
  if (name) return `Toca el lugar nuevo para "${name}"`;
  if (clipboard.value)
    return `Copiada: "${clipboard.value.name}". Toca pegar en una casilla`;
  return "Arrastra para mover. Copia, pega o borra con los botones de cada casilla";
});

function handleReorderTap(zone, index) {
  const pos = slotPos(zone, index);
  if (!picked.value) {
    if (taperAt(pos)?.name) picked.value = pos;
    return;
  }
  const from = picked.value;
  picked.value = null;
  applyMove(from, pos);
}

function onSlotPointerDown(e, zone, index) {
  suppressClick = false;
  if (paintMode.value) {
    startPaintStroke(e);
    return;
  }
  if (!reorderMode.value) {
    startLongPress(e, zone, index);
    return;
  }
  if (e.button !== 0 || dragStart) return;
  const pos = slotPos(zone, index);
  const taper = taperAt(pos);
  if (!taper?.name) return;
  dragStart = { pos, x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  drag.name = taper.name;
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onDragUp);
  window.addEventListener("pointercancel", endDrag);
}

function slotUnder(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const slot = el?.closest("[data-zone]");
  return slot ? slotPos(slot.dataset.zone, Number(slot.dataset.index)) : null;
}

// Al arrastrar sobre el número de otra mesa, se cambia de mesa
function hoverDesk(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const page = el?.closest("[data-desk]");
  const idx = page ? Number(page.dataset.desk) : null;
  if (idx === deskHoverIndex) return;
  deskHoverIndex = idx;
  clearTimeout(deskHoverTimer);
  if (idx === null) return;
  deskHoverTimer = setTimeout(() => {
    currentDeskIndex.value = idx;
  }, 500);
}

function onDragMove(e) {
  if (!dragStart || e.pointerId !== dragStart.pointerId) return;
  if (!drag.active) {
    if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) < 8)
      return;
    drag.active = true;
    drag.from = dragStart.pos;
    picked.value = null;
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
  dropTarget.value = slotUnder(e);
  hoverDesk(e);
}

function onDragUp(e) {
  if (!dragStart || e.pointerId !== dragStart.pointerId) return;
  if (drag.active) {
    const from = drag.from;
    const to = slotUnder(e);
    suppressClick = true;
    endDrag();
    if (to) applyMove(from, to);
    return;
  }
  endDrag();
}

function endDrag() {
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", onDragUp);
  window.removeEventListener("pointercancel", endDrag);
  clearTimeout(deskHoverTimer);
  deskHoverIndex = null;
  dragStart = null;
  drag.active = false;
  drag.from = null;
  dropTarget.value = null;
}

function padClasses(zone, index) {
  const pos = slotPos(zone, index);
  return {
    empty: !getTaperAtSlot(zone, index)?.name,
    playing: isSlotPlaying(zone, index),
    loaded: isSlotLoaded(zone, index),
    queued: isSlotQueued(zone, index),
    scheduled: isSlotScheduled(zone, index),
    picked:
      samePos(picked.value, pos) ||
      Boolean(
        mergePick.value?.some(x => x.taper === getTaperAtSlot(zone, index))
      ),
    "drag-source": drag.active && samePos(drag.from, pos),
    "drop-target": samePos(dropTarget.value, pos)
  };
}

/* ===== Mantener presionado: cargar la canción sin reproducirla ===== */
const LONG_PRESS_MS = 500;
let longPress = null;

function startLongPress(e, zone, index) {
  cancelLongPress();
  if (e.button !== 0) return;
  const taper = getTaperAtSlot(zone, index);
  if (!taper?.name || mergePick.value) return;

  longPress = { x: e.clientX, y: e.clientY, fired: false };
  longPress.timer = setTimeout(() => {
    longPress.fired = true;
    suppressClick = true; // que al soltar no empiece a sonar
    void handleTrackSelection(zone, index, taper, false);
  }, LONG_PRESS_MS);

  window.addEventListener("pointermove", onLongPressMove);
  window.addEventListener("pointerup", onLongPressUp);
  window.addEventListener("pointercancel", cancelLongPress);
}

function onLongPressMove(e) {
  if (!longPress || longPress.fired) return;
  if (Math.hypot(e.clientX - longPress.x, e.clientY - longPress.y) > 10)
    cancelLongPress();
}

function onLongPressUp() {
  // iPad solo activa el audio dentro de un gesto del usuario
  if (longPress?.fired) ensureAudioContext();
  cancelLongPress();
}

function cancelLongPress() {
  if (longPress) clearTimeout(longPress.timer);
  longPress = null;
  window.removeEventListener("pointermove", onLongPressMove);
  window.removeEventListener("pointerup", onLongPressUp);
  window.removeEventListener("pointercancel", cancelLongPress);
}

function onSlotContextMenu(zone, index) {
  // Mantener presionado (o clic derecho en PC) carga la canción
  if (reorderMode.value || paintMode.value || mergePick.value || longPress)
    return;
  const taper = getTaperAtSlot(zone, index); // clic derecho en PC
  if (taper?.name && !suppressClick)
    void handleTrackSelection(zone, index, taper, false);
}

async function onSlotClick(zone, slotIndex) {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  if (paintMode.value) return; // ya se pintó al tocar
  if (mergePick.value) {
    const chosen = getTaperAtSlot(zone, slotIndex);
    if (chosen?.name && chosen.file) chooseForMerge({ taper: chosen });
    else mergeError.value = "Ese botón no tiene audio";
    return;
  }
  if (reorderMode.value) {
    handleReorderTap(zone, slotIndex);
    return;
  }
  const taper = getTaperAtSlot(zone, slotIndex);
  if (editMode.value) {
    await openButtonEditorModal(zone, slotIndex);
    return;
  }
  if (!taper?.name) return;
  await handleTrackSelection(zone, slotIndex, taper);
}

/* ===== Precarga: audios de la mesa en RAM para que arranquen al instante ===== */
const warmFiles = new Map(); // clave -> File en memoria
const blobUrls = new WeakMap(); // File -> objectURL reutilizable
const warming = new Set();

// Tope de las copias en RAM: sin él se acumulan todas las canciones de todas
// las hojas y el iPhone termina cerrando la página
const WARM_LIMIT =
  (/iPhone|iPod/.test(navigator.userAgent) ? 40 : 150) * 1024 * 1024;

// Suelta las copias más viejas hasta que quepan `incoming` bytes más
function trimWarmFiles(incoming) {
  let total = incoming;
  for (const f of warmFiles.values()) total += f.size;
  for (const [key, f] of warmFiles) {
    if (total <= WARM_LIMIT) break;
    const url = blobUrls.get(f);
    if (url && url === audioRef.value?.src) continue; // está sonando o cargada
    if (url) URL.revokeObjectURL(url);
    blobUrls.delete(f);
    warmFiles.delete(key);
    total -= f.size;
  }
}

const fileKeyOf = taper => taper?.file?.hash || taper?.file?.filename || null;

async function warmFile(key, file) {
  if (!key || warmFiles.has(key) || warming.has(key)) return;
  if (file.size > WARM_LIMIT) return;
  warming.add(key);
  try {
    const copy = new File([await file.arrayBuffer()], file.name, {
      type: file.type || mimeFromName(file.name)
    });
    trimWarmFiles(copy.size);
    warmFiles.set(key, copy);
  } catch (e) {
    console.warn("No se pudo precargar:", e);
  } finally {
    warming.delete(key);
  }
}

async function getPlayableFile(taper) {
  const key = fileKeyOf(taper);
  if (key && warmFiles.has(key)) return warmFiles.get(key);
  const file = await resolveAudioFile({
    filename: taper.file?.filename,
    hash: taper.file?.hash,
    audioFilesMap
  });
  if (file) void warmFile(key, file); // la próxima vez será instantáneo
  return file;
}

async function prewarmDesk() {
  if (activeScreen.value !== "deskScreen") return;
  for (const { taper } of getCurrentPlaylist()) {
    if (!taper.file) continue;
    try {
      const file = await resolveAudioFile({
        filename: taper.file.filename,
        hash: taper.file.hash,
        audioFilesMap
      });
      if (!file) continue;
      const key = fileKeyOf(taper);
      await warmFile(key, file);
      if ((taper.speed ?? 1) === 1) {
        ensureAudioContext();
        await audioRef.value?.preload(file, key);
      }
    } catch {
      // se ignora: se resolverá al tocar el botón
    }
  }
}

watch([activeScreen, currentProfileIndex, currentDeskIndex], prewarmDesk);

async function handleTrackSelection(zone, slotIndex, taper, autoplay = true) {
  ensureAudioContext();
  const uid = getSlotUid(zone, slotIndex);

  // Cargar (mantener presionado) mientras otra suena: no la interrumpe,
  // queda como "Siguiente"
  if (!autoplay && isAnotherTrackPlaying(uid)) {
    await queueTrack(zone, slotIndex, taper);
    return;
  }

  let fileObj = null;
  try {
    fileObj = await getPlayableFile(taper);
  } catch (err) {
    showToast(err?.message || "Error al descargar audio desde la nube");
    return;
  }

  if (!fileObj) {
    showToast(`⚠️ "${taper.name}" necesita un archivo de audio`);
    await openButtonEditorModal(zone, slotIndex);
    return;
  }

  if (!autoplay) {
    cancelCountdown();
    executePlayTrack(uid, taper, fileObj, false);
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

// Segundo del Cue 1 si "Sonar siempre en Cue 1" está activado y la canción lo
// tiene dentro de su recorte; si no, null
function cue1StartSec(taper) {
  if (!appState.startAtCue1) return null;
  const cue = normalizeHotCues(taper?.hotCues)[0];
  if (cue === null) return null;
  const start = (taper.duration?.start || 0) / 1000;
  const end = taper.duration?.end > 0 ? taper.duration.end / 1000 : Infinity;
  return cue < end ? Math.max(cue, start) : null;
}

function executePlayTrack(
  uid,
  taper,
  fileObj,
  autoplay = true,
  startAt = null
) {
  const audio = audioRef.value;
  if (!audio) return;
  cancelMix();
  if (queuedTrack.value?.uid === uid) queuedTrack.value = null;
  // un Cue tocado a mano (startAt) manda sobre el Cue 1 automático
  startAt = startAt ?? cue1StartSec(taper);
  pendingStartAt = startAt;

  ensureAudioContext();
  applyRealtimeEffect(taper.effect || "none");

  taper.hotCues = normalizeHotCues(taper.hotCues);
  activeTrackId.value = uid;
  activeTaperRef.value = taper;

  audio.pause();
  // Se reutiliza el mismo URL por archivo: si ya está cargado no se vuelve a leer
  let url = blobUrls.get(fileObj);
  if (!url) {
    url = URL.createObjectURL(fileObj);
    blobUrls.set(fileObj, url);
  }
  const rate = taper.speed ?? 1.0;
  const changed = !audio.has(url, rate);
  loadedOnly.value = false;
  waveFile.value = fileObj;
  if (changed) {
    loadedDuration.value = 0; // fuerza redibujar las marcas de cue
    audio.setSource({
      file: fileObj,
      url,
      key: fileKeyOf(taper) || url,
      rate
    });
  }
  audio.loop = loopEnabled.value || Boolean(taper.loop);

  currentTrackVol = taper.volume ?? 1.0;
  // volumen exacto desde la primera muestra, sin rampa desde la canción anterior
  gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
  gainNode.gain.setValueAtTime(
    (masterVolumePct.value / 100) * currentTrackVol,
    audioCtx.currentTime
  );

  // el fade in arranca desde silencio, sin chasquido
  const startFade = Number(taper.fadeInSec) > 0 && startAt === null ? 0 : 1;
  fadeNode.gain.cancelScheduledValues(audioCtx.currentTime);
  fadeNode.gain.setValueAtTime(startFade, audioCtx.currentTime);
  lastFadeValue = startFade;

  const startSec = taper.duration?.start ? taper.duration.start / 1000 : 0;
  const endSec = taper.duration?.end > 0 ? taper.duration.end / 1000 : null;
  activeTrackBounds.start = startSec;
  activeTrackBounds.end = endSec;

  // Si el audio aún no tiene metadatos, onAudioLoaded vuelve a colocar el
  // inicio; además onAudioTimeUpdate corrige cualquier arranque adelantado.
  try {
    audio.currentTime = startAt ?? startSec;
  } catch {
    // se corrige en onAudioLoaded
  }
  if (autoplay) {
    void audio.play();
    bannerText.value = `🔊 Sonando: ${taper.name}`;
  } else {
    // al cambiar de archivo el evento "pause" se pierde: se marca a mano
    isPlaying.value = false;
    loadedOnly.value = true;
    bannerText.value = `⏸ Cargada: ${taper.name}`;
    progressPct.value = 0;
    currentTimeDisplay.value = "00:00";
    navigator.vibrate?.(30);
  }
}

const loadedOnly = ref(false);

function onAudioPlay() {
  isPlaying.value = true;
  loadedOnly.value = false;
}

function isSlotLoaded(zone, slotIndex) {
  return (
    loadedOnly.value && activeTrackId.value === getSlotUid(zone, slotIndex)
  );
}

/* ===== Forma de onda de la canción cargada (modo Editar) ===== */
const PEAKS_PER_SEC = 100;
const deskWaveCanvasRef = ref(null);
const waveFile = shallowRef(null);
const peaksCache = new WeakMap(); // archivo -> picos
let wavePeaks = null;
let waveFailed = false;
const showWave = computed(() => editMode.value && Boolean(waveFile.value));

async function getPeaks(file) {
  if (peaksCache.has(file)) return peaksCache.get(file);
  ensureAudioContext();
  let buffer = null;
  let lastError = null;
  for (let attempt = 0; attempt < 3 && !buffer; attempt++) {
    try {
      buffer = await audioRef.value.decode(
        file,
        fileKeyOf(activeTaperRef.value) || file.name
      );
    } catch (e) {
      lastError = e;
      await waitMs(600 * (attempt + 1));
    }
  }
  if (!buffer) throw lastError || new Error("No se pudo decodificar");
  const data = buffer.getChannelData(0);
  const size = Math.max(1, Math.floor(buffer.sampleRate / PEAKS_PER_SEC));
  const peaks = new Float32Array(Math.ceil(data.length / size));
  for (let i = 0; i < data.length; i++) {
    const v = Math.abs(data[i]);
    const bin = (i / size) | 0;
    if (v > peaks[bin]) peaks[bin] = v;
  }
  peaksCache.set(file, peaks);
  return peaks;
}

function drawDeskWave() {
  const canvas = deskWaveCanvasRef.value;
  if (!canvas || !showWave.value) return;
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.fillStyle = "#f4b63f";
  if (!wavePeaks) {
    ctx.textAlign = "center";
    ctx.fillText(
      waveFailed
        ? "No se pudo leer la onda, reintentando..."
        : "Cargando onda...",
      width / 2,
      height / 2
    );
    return;
  }
  // mismo tramo que la barra: respeta el recorte de la canción
  const begin = activeTrackBounds.start * PEAKS_PER_SEC;
  const end = activeTrackBounds.end
    ? activeTrackBounds.end * PEAKS_PER_SEC
    : wavePeaks.length;
  const first = begin + viewStart.value * (end - begin);
  const last = first + (end - begin) / viewZoom.value;
  const step = (last - first) / (width / 3);
  for (let x = 0, n = 0; x < width; x += 3, n++) {
    const from = Math.floor(first + n * step);
    const to = Math.max(from + 1, Math.floor(first + (n + 1) * step));
    let peak = 0;
    for (let i = from; i < to && i < wavePeaks.length; i++)
      peak = Math.max(peak, wavePeaks[i]);
    const h = Math.max(2, Math.min(1, peak) * (height - 4));
    ctx.fillRect(x, (height - h) / 2, 2, h);
  }
}

async function loadDeskWave() {
  if (!showWave.value) return;
  const file = waveFile.value;
  wavePeaks = peaksCache.get(file) || null;
  waveFailed = false;
  await nextTick();
  drawDeskWave();
  if (wavePeaks) return;
  try {
    const peaks = await getPeaks(file);
    if (waveFile.value !== file) return; // ya se cargó otra canción
    wavePeaks = peaks;
    drawDeskWave();
  } catch (e) {
    console.warn("No se pudo dibujar la onda:", e);
    if (waveFile.value === file) {
      waveFailed = true;
      drawDeskWave();
    }
  }
}

watch(
  [
    showWave,
    waveFile,
    () => activeTrackBounds.start,
    () => activeTrackBounds.end
  ],
  loadDeskWave
);

// Cada audio que termina de bajar de la nube: reintenta las ondas pendientes
async function onCloudAudioReady() {
  await hydrateAudioMapFromDexie(audioFilesMap);
  if (showWave.value && !wavePeaks) void loadDeskWave();
  if (
    editorModalOpen.value &&
    modalTempData.value?.file &&
    !modalTempBuffer &&
    modalWaveStatus.value !== "loading"
  ) {
    void loadModalBuffer();
  }
}
if (typeof window !== "undefined") {
  window.addEventListener("showbeat:cloud-audio-ready", onCloudAudioReady);
}
onMounted(() => window.addEventListener("resize", drawDeskWave));
onBeforeUnmount(() => window.removeEventListener("resize", drawDeskWave));

/* ===== Zoom de la onda ===== */
const MAX_ZOOM = 32;
const waveZoom = ref(1);
const waveOffset = ref(0); // inicio de la parte visible (0 a 1)
const viewZoom = computed(() => (showWave.value ? waveZoom.value : 1));
const viewStart = computed(() => (showWave.value ? waveOffset.value : 0));
const toView = pct => (pct - viewStart.value * 100) * viewZoom.value;
const thumbPct = computed(() => toView(progressPct.value));
const visiblePins = computed(() =>
  cueMarkers.value
    .map(pin => ({ ...pin, pct: toView(pin.pct) }))
    .filter(pin => pin.pct >= 0 && pin.pct <= 100)
);

function clampOffset(value, zoom = waveZoom.value) {
  return Math.min(1 - 1 / zoom, Math.max(0, value));
}

// Acerca o aleja dejando quieto el punto "anchor" (0 a 1 de la canción)
function setZoom(value, anchor = progressPct.value / 100) {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, value));
  let screen = (anchor - waveOffset.value) * waveZoom.value;
  if (screen < 0 || screen > 1) screen = 0.5;
  waveZoom.value = zoom;
  waveOffset.value = clampOffset(anchor - screen / zoom, zoom);
}

function onWaveWheel(e) {
  if (!showWave.value) return;
  e.preventDefault();
  setZoom(waveZoom.value * (e.deltaY < 0 ? 1.25 : 0.8));
}

watch([waveZoom, waveOffset], drawDeskWave);
watch(waveFile, () => {
  waveZoom.value = 1;
  waveOffset.value = 0;
});

// Si el cursor sale de la parte visible (sonando o por un cue), la onda lo sigue
watch(progressPct, (now, before) => {
  if (viewZoom.value <= 1 || scrubPointers.size) return;
  const visible = pct => toView(pct) >= 0 && toView(pct) <= 100;
  if (visible(now) || (!visible(before) && Math.abs(now - before) < 1)) return;
  waveOffset.value = clampOffset(now / 100 - 0.1 / waveZoom.value);
});

/* ===== Arrastrar la barra (un dedo) y pellizcar para zoom (dos) ===== */
const scrubPointers = new Map();
let pinch = null;

function pinchDistance() {
  const [a, b] = [...scrubPointers.values()];
  return Math.max(10, Math.abs(a - b));
}

function onScrubStart(e) {
  if (e.button !== 0) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  scrubPointers.set(e.pointerId, e.clientX);
  if (scrubPointers.size === 2 && showWave.value) {
    pinch = { distance: pinchDistance(), zoom: waveZoom.value };
    return;
  }
  if (scrubPointers.size === 1) seekProgress(e);
}

function onScrubMove(e) {
  if (!scrubPointers.has(e.pointerId)) return;
  scrubPointers.set(e.pointerId, e.clientX);
  if (pinch) {
    if (scrubPointers.size === 2)
      setZoom((pinch.zoom * pinchDistance()) / pinch.distance);
    return;
  }
  seekProgress(e);
}

function onScrubEnd(e) {
  scrubPointers.delete(e.pointerId);
  if (!scrubPointers.size) pinch = null;
}

// Con la canción cargada (sin sonar) muestra duración y marcas de cue
const loadedDuration = ref(0);
function onAudioLoaded() {
  const audio = audioRef.value;
  if (!audio) return;
  const dur = audio.duration;
  if (isFinite(dur) && dur > 0) {
    // Recortes que no caben en el archivo real (típico al importar): se ajustan
    if (activeTrackBounds.start >= dur - 0.1) activeTrackBounds.start = 0;
    if (activeTrackBounds.end && activeTrackBounds.end > dur)
      activeTrackBounds.end = null;
  }
  if (pendingStartAt !== null) {
    audio.currentTime = pendingStartAt; // arranque desde un Cue
    pendingStartAt = null;
  }
  if (audio.currentTime < activeTrackBounds.start)
    audio.currentTime = activeTrackBounds.start;
  loadedDuration.value = audio.duration;
  onAudioTimeUpdate();
}

function onMasterVolumeInput() {
  ensureAudioContext();
  if (masterVolumePct.value > 0)
    lastNonZeroVolume = masterVolumePct.value / 100;
  updateOutputGain();
}

function stepMasterVolume(delta) {
  ensureAudioContext();
  masterVolumePct.value = Math.min(
    150,
    Math.max(0, Math.round(masterVolumePct.value) + delta)
  );
  onMasterVolumeInput();
}

// Mantener presionado − o + sube/baja de forma continua
let volHoldTimer = null;
let volHoldRepeat = null;
function startVolHold(delta) {
  stopVolHold();
  stepMasterVolume(delta);
  volHoldTimer = setTimeout(() => {
    volHoldRepeat = setInterval(() => stepMasterVolume(delta), 70);
  }, 400);
}
function stopVolHold() {
  clearTimeout(volHoldTimer);
  clearInterval(volHoldRepeat);
  volHoldTimer = null;
  volHoldRepeat = null;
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
  audio.currentTime =
    cue1StartSec(activeTaperRef.value) ?? (activeTrackBounds.start || 0);
  void audio.play();
}

function togglePlayPause() {
  const audio = audioRef.value;
  if (!audio?.src) return;
  ensureAudioContext();
  if (audio.paused) {
    void audio.play();
  } else {
    cancelMix();
    audio.pause();
  }
}

function stopAllAudio() {
  const audio = audioRef.value;
  cancelCountdown();
  cancelMix();
  stopAllSamplers();
  if (audio) {
    audio.pause();
    audio.currentTime =
      cue1StartSec(activeTaperRef.value) ?? (activeTrackBounds.start || 0);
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

function cancelMix() {
  mixToken++;
  mixing = false;
  try {
    tailSource?.stop();
  } catch {
    // ya había terminado
  }
  tailSource = null;
  if (mixNode) {
    mixNode.gain.cancelScheduledValues(0);
    mixNode.gain.value = 1;
  }
}

// Pasa a la siguiente mezclando. false si no hay nada que mezclar
async function mixToNext() {
  const audio = audioRef.value;
  const from = activeTaperRef.value;
  const fromFile = waveFile.value;
  if (!audio || audio.paused || !from || !fromFile) return false;
  if (mixing) return true;

  let next = queuedTrack.value;
  if (!next) {
    const list = getCurrentPlaylist();
    const cur = list.findIndex(
      x => getSlotUid(x.zone, x.index) === activeTrackId.value
    );
    const item = list[(cur + 1) % list.length];
    if (!item) return false;
    next = { ...item, uid: getSlotUid(item.zone, item.index) };
  }
  if (next.uid === activeTrackId.value) return false;

  mixing = true;
  const mine = ++mixToken;
  try {
    ensureAudioContext();
    const fileObj = next.fileObj || (await getPlayableFile(next.taper));
    if (!fileObj) throw new Error("La siguiente no tiene audio");
    const buffer = await audio.decode(fromFile, fileKeyOf(from) || audio.src);
    if ((next.taper.speed ?? 1) === 1)
      await audio.preload(fileObj, fileKeyOf(next.taper));
    // mientras se preparaba, el usuario paró o cambió de canción
    if (mine !== mixToken || audio.paused) return true;

    const pos = audio.currentTime;
    const left = (activeTrackBounds.end || buffer.duration) - pos;
    const sec = Math.max(0.5, Math.min(MIX_SEC, left));
    const level = (from.volume ?? 1) * lastFadeValue;
    executePlayTrack(next.uid, next.taper, fileObj);
    ensureSamplerBus(); // sigue el volumen maestro
    tailSource = playTail(audioCtx, samplerBus, {
      buffer,
      from: pos,
      rate: from.speed ?? 1,
      level,
      sec
    });
    fadeInNode(audioCtx, mixNode, sec);
  } catch (e) {
    console.warn("No se pudo mezclar:", e);
    showToast(e?.message || "No se pudo mezclar");
    return false;
  } finally {
    if (mine === mixToken) mixing = false;
  }
  return true;
}

const joining = ref(false);
const mergeData = shallowRef(null); // { tracks, desks, context }

const mergePick = shallowRef(null); // canciones elegidas (null = no se elige)
const mergeError = ref(""); // en la mesa no se ven los avisos flotantes

// El botón Unir activa (o cancela) la elección tocando los botones
function openMergePicker() {
  if (mergePick.value) {
    mergePick.value = null;
    return;
  }
  editMode.value = false;
  reorderMode.value = false;
  stopPaintMode();
  mergeError.value = "";
  mergePick.value = [];
}

function chooseForMerge(item) {
  if (!mergePick.value || joining.value) return;
  mergeError.value = "";
  const items = [...mergePick.value, item];
  mergePick.value = items.slice(0, 2);
  if (mergePick.value.length === 2) void openMerge(mergePick.value);
}

// Carga las dos elegidas y abre el editor de unión
async function openMerge(items) {
  const pObj = currentProfile.value;
  if (!pObj || joining.value) return;
  joining.value = true;
  try {
    ensureAudioContext();
    const tracks = [];
    for (const item of items) {
      const { taper } = item;
      const file = item.file || (await getPlayableFile(taper));
      if (!file) throw new Error(`"${taper.name}" no tiene audio`);
      const buffer = await audioRef.value.decode(
        file,
        fileKeyOf(taper) || `${file.name}-${file.size}`
      );
      const end = taper.duration?.end / 1000 || buffer.duration;
      tracks.push({
        name: taper.name,
        buffer,
        start: (taper.duration?.start || 0) / 1000,
        end: Math.min(end, buffer.duration),
        rate: taper.speed ?? 1,
        volume: taper.volume ?? 1
      });
    }
    stopAllAudio();
    mergePick.value = null;
    mergeData.value = {
      tracks,
      context: audioCtx,
      desks: pObj.desks.map((d, i) => ({
        label: `Hoja ${deskLabel(d, i)}`,
        used: d.tapers.filter(t => t.name).map(t => t.index)
      })),
      current: currentDeskIndex.value
    };
  } catch (e) {
    console.warn("No se pudieron abrir las canciones:", e);
    showToast(e?.message || "No se pudieron abrir las canciones");
    mergeError.value = `No se pudo abrir: ${e?.message || e?.name || e}`;
    if (mergePick.value) mergePick.value = mergePick.value.slice(0, 1);
  } finally {
    joining.value = false;
  }
}

// El "Unir" de la barra Siguiente abre esas dos directamente
function joinLoaded() {
  const a = activeTaperRef.value;
  const q = queuedTrack.value;
  if (!a || !q || !waveFile.value) return;
  void openMerge([
    { taper: a, file: waveFile.value },
    { taper: q.taper, file: q.fileObj }
  ]);
}

// Guarda la unión en la hoja y botón elegidos
async function saveMerge({ file, name, desk, slot }) {
  const target = currentProfile.value?.desks[desk];
  if (!target) return;
  try {
    const filename = `${Date.now()}_${file.name}`;
    audioFilesMap.set(filename, file);
    const hash = await registerAudioForSync(file, getCurrentShowId());
    const buffer = await audioRef.value.decode(file, hash || filename);
    target.tapers = target.tapers.filter(t => t.index !== slot);
    target.tapers.push({
      id: `slot-${Date.now()}`,
      index: slot,
      name,
      color: "#ffffff",
      volume: 1,
      speed: 1,
      loop: false,
      delaySec: 0,
      fadeInSec: 0,
      fadeOutSec: 0,
      effect: "none",
      duration: { start: 0, end: Math.round(buffer.duration * 1000) },
      hotCues: [null, null, null, null, null],
      file: { filename, originalName: file.name, hash }
    });
    persistState(true);
    mergeData.value = null;
    showToast(`✅ "${name}" guardada`);
    void prewarmDesk();
  } catch (e) {
    console.warn("No se pudo guardar la unión:", e);
    showToast("No se pudo guardar la unión");
  }
}

async function playNextTrack() {
  if (automixEnabled.value && (await mixToNext())) return;
  if (launchQueued()) return;
  const list = getCurrentPlaylist();
  if (!list.length) return;
  const curIdx = list.findIndex(
    x => getSlotUid(x.zone, x.index) === activeTrackId.value
  );
  const next = list[(curIdx + 1) % list.length];
  await handleTrackSelection(next.zone, next.index, next.taper);
}

// ⏮ ⏭ del reloj: solo dejan la canción (o sampler) lista, cargada; el ▶ la
// reproduce. Si otra está sonando, queda como "Siguiente" sin interrumpirla y
// otro toque avanza a la que sigue.
async function stepFromRemote(dir) {
  const list = getCurrentPlaylist();
  if (!list.length) return;
  const refUid = queuedTrack.value?.uid || activeTrackId.value;
  const curIdx = list.findIndex(x => getSlotUid(x.zone, x.index) === refUid);
  const base = curIdx < 0 ? (dir > 0 ? -1 : 0) : curIdx;
  const target = list[(base + dir + list.length) % list.length];
  if (getSlotUid(target.zone, target.index) === refUid) return;
  await handleTrackSelection(target.zone, target.index, target.taper, false);
}

function onAudioTimeUpdate() {
  const audio = audioRef.value;
  if (!audio) return;
  const cur = audio.currentTime || 0;
  const endLimit = activeTrackBounds.end || audio.duration || 0;
  const startLimit = activeTrackBounds.start || 0;

  if (
    automixEnabled.value &&
    !mixing &&
    !audio.paused &&
    !audio.loop &&
    endLimit - startLimit > MIX_SEC * 2 &&
    endLimit - cur <= MIX_SEC + 0.3
  ) {
    void mixToNext();
  }

  if (activeTrackBounds.end && cur >= activeTrackBounds.end && !audio.paused) {
    if (audio.loop) {
      audio.currentTime = startLimit;
    } else {
      audio.pause();
      void onAudioEnded();
    }
    return;
  }

  // Si la pista arrancó antes del inicio configurado (o el loop volvió al 0),
  // se vuelve al punto de inicio.
  if (
    !audio.paused &&
    !audio.seeking &&
    startLimit > 0 &&
    cur < startLimit - 0.3
  ) {
    audio.currentTime = startLimit;
    return;
  }

  const relCur = Math.max(0, cur - startLimit);
  const relDur = Math.max(0.01, endLimit - startLimit);
  currentTimeDisplay.value = formatTime(relCur);
  durationTimeDisplay.value = formatTime(relDur);
  progressPct.value = Math.min(100, Math.max(0, (relCur / relDur) * 100));
}

async function onAudioEnded() {
  cancelMix(); // si la mezcla no llegó a tiempo, se pasa normal
  if (launchQueued()) return; // la que se dejó cargada entra sola
  if (autoplayEnabled.value || automixEnabled.value) {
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
  const pos = viewStart.value + ratio / viewZoom.value;
  audio.currentTime = Math.max(
    startLimit,
    Math.min(endLimit - 0.1, startLimit + pos * (endLimit - startLimit))
  );
}

/* ================= SIGUIENTE (cargar sin interrumpir) ================= */
const queuedTrack = shallowRef(null); // { uid, zone, index, taper, fileObj }
let pendingStartAt = null;

const queuedUid = computed(() => queuedTrack.value?.uid || null);

function isSlotQueued(zone, slotIndex) {
  return queuedUid.value === getSlotUid(zone, slotIndex);
}

function isAnotherTrackPlaying(uid) {
  const audio = audioRef.value;
  return Boolean(
    audio && !audio.paused && activeTrackId.value && activeTrackId.value !== uid
  );
}

async function queueTrack(zone, slotIndex, taper) {
  const uid = getSlotUid(zone, slotIndex);
  if (queuedUid.value === uid) {
    queuedTrack.value = null; // mantener presionado otra vez la quita
    showToast("Siguiente quitada");
    return;
  }
  let fileObj = null;
  try {
    fileObj = await getPlayableFile(taper);
  } catch (err) {
    showToast(err?.message || "Error al descargar audio desde la nube");
    return;
  }
  if (!fileObj) {
    showToast(`⚠️ "${taper.name}" necesita un archivo de audio`);
    return;
  }
  queuedTrack.value = { uid, zone, index: slotIndex, taper, fileObj };
  navigator.vibrate?.(30);
  showToast(`⏭ Siguiente: ${taper.name}`);
  // la deja lista en memoria sin tocar la que suena
  try {
    if ((taper.speed ?? 1) === 1)
      await audioRef.value?.preload(fileObj, fileKeyOf(taper));
  } catch {
    // se decodifica al arrancar
  }
}

// Inicia la canción "Siguiente" (desde un Cue si se indica). false si no hay
function launchQueued(startAt = null) {
  const queued = queuedTrack.value;
  if (!queued) return false;
  queuedTrack.value = null;
  cancelCountdown();
  executePlayTrack(queued.uid, queued.taper, queued.fileObj, true, startAt);
  return true;
}

// Los Cues apuntan a la "Siguiente" si hay una; si no, a la que suena
const cueTarget = computed(
  () => queuedTrack.value?.taper || activeTaperRef.value
);
const cueRowCues = computed(() =>
  cueTarget.value
    ? normalizeHotCues(cueTarget.value.hotCues)
    : [null, null, null, null, null]
);
const cueRowStart = computed(() =>
  queuedTrack.value
    ? (queuedTrack.value.taper.duration?.start || 0) / 1000
    : activeTrackBounds.start || 0
);

/* ================= SAMPLER ================= */
// Sonidos cortos que se montan encima de la canción sin interrumpirla.
// Se editan con el mismo editor de botones (modo Editar).
const SAMPLER_COUNT = 6;
const samplerActive = ref({}); // índice -> true mientras suena
const samplerPlayingCount = computed(
  () => Object.keys(samplerActive.value).length
);
const samplerVoices = new Map(); // índice -> { source, gain }
const samplerBuffers = new Map(); // clave de archivo -> AudioBuffer
let samplerBus = null;

function ensureSamplerBus() {
  ensureAudioContext();
  if (!samplerBus) {
    samplerBus = audioCtx.createGain();
    samplerBus.gain.value = masterVolumePct.value / 100;
    samplerBus.connect(audioCtx.destination);
  }
  return samplerBus;
}

function markSampler(idx, on) {
  const next = { ...samplerActive.value };
  if (on) next[idx] = true;
  else delete next[idx];
  samplerActive.value = next;
}

function startSampler(idx, taper, buffer) {
  const bus = ensureSamplerBus();
  stopSampler(idx, 0.02); // si ya sonaba, vuelve a empezar

  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  const rate = Math.min(2, Math.max(0.5, Number(taper.speed) || 1));
  source.playbackRate.value = rate;

  const startSec = Math.max(0, (taper.duration?.start || 0) / 1000);
  const endRaw = (taper.duration?.end || 0) / 1000;
  const endSec =
    endRaw > startSec ? Math.min(endRaw, buffer.duration) : buffer.duration;
  const span = Math.max(0.02, endSec - startSec);
  const playSecs = span / rate;

  const gain = audioCtx.createGain();
  const vol = taper.volume ?? 1;
  const now = audioCtx.currentTime;
  let fin = Math.max(0, Number(taper.fadeInSec) || 0);
  let fout = taper.loop ? 0 : Math.max(0, Number(taper.fadeOutSec) || 0);
  if (fin + fout > playSecs) {
    const k = playSecs / (fin + fout);
    fin *= k;
    fout *= k;
  }
  if (fin > 0) {
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(vol, now + fin);
  } else {
    gain.gain.setValueAtTime(vol, now);
  }
  if (fout > 0) {
    gain.gain.setValueAtTime(vol, now + playSecs - fout);
    gain.gain.linearRampToValueAtTime(0, now + playSecs);
  }

  source.connect(gain);
  gain.connect(bus);
  if (taper.loop) {
    source.loop = true;
    source.loopStart = startSec;
    source.loopEnd = endSec;
    source.start(0, startSec);
  } else {
    source.start(0, startSec, span);
  }

  const voice = { source, gain };
  samplerVoices.set(idx, voice);
  markSampler(idx, true);
  source.onended = () => {
    if (samplerVoices.get(idx) === voice) {
      samplerVoices.delete(idx);
      markSampler(idx, false);
    }
    try {
      gain.disconnect();
    } catch {
      // ya estaba desconectado
    }
  };
}

function stopSampler(idx, fade = 0.04) {
  const voice = samplerVoices.get(idx);
  if (!voice || !audioCtx) return;
  samplerVoices.delete(idx);
  markSampler(idx, false);
  const t = audioCtx.currentTime;
  try {
    voice.gain.gain.cancelScheduledValues(t);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, t);
    voice.gain.gain.linearRampToValueAtTime(0, t + fade);
    voice.source.stop(t + fade + 0.01);
  } catch {
    // ya había terminado
  }
}

function stopAllSamplers() {
  for (const idx of Array.from(samplerVoices.keys())) stopSampler(idx);
}

// Al tocar se activa el audio del iPad dentro del gesto del usuario
function onSamplerDown(e) {
  if (mergePick.value) return;
  if (paintMode.value) {
    startPaintStroke(e);
    return;
  }
  if (!editMode.value) ensureSamplerBus();
}

async function onSamplerClick(idx) {
  if (mergePick.value) {
    const chosen = getTaperAtSlot("sampler", idx);
    if (chosen?.file) chooseForMerge({ taper: chosen });
    else mergeError.value = "Ese sampler no tiene audio";
    return;
  }
  if (reorderMode.value || paintMode.value) return;
  if (editMode.value) {
    await openButtonEditorModal("sampler", idx);
    return;
  }
  const taper = getTaperAtSlot("sampler", idx);
  if (!taper?.name) return;
  ensureSamplerBus();

  const key = fileKeyOf(taper);
  // en loop, tocar otra vez lo detiene
  if (taper.loop && samplerVoices.has(idx)) {
    stopSampler(idx);
    return;
  }
  let buffer = key ? samplerBuffers.get(key) : null;
  if (!buffer) {
    try {
      const file = await getPlayableFile(taper);
      if (!file) {
        showToast(`⚠️ "${taper.name}" necesita un archivo de audio`);
        return;
      }
      buffer = await audioRef.value.decode(file, key || file.name);
      if (key) samplerBuffers.set(key, buffer);
    } catch (e) {
      console.warn("No se pudo leer el sample:", e);
      showToast("⚠️ No se pudo leer el sample");
      return;
    }
  }
  startSampler(idx, taper, buffer);
}

// Deja los samplers decodificados para que suenen al instante
async function prewarmSamplers() {
  if (activeScreen.value !== "deskScreen") return;
  for (const taper of currentProfile.value?.profile?.samplers || []) {
    const key = fileKeyOf(taper);
    if (!taper?.file || !key || samplerBuffers.has(key)) continue;
    try {
      const file = await getPlayableFile(taper);
      if (!file) continue;
      ensureAudioContext();
      samplerBuffers.set(key, await audioRef.value.decode(file, key));
    } catch {
      // se resolverá al tocar el pad
    }
  }
}
watch([activeScreen, currentProfileIndex], prewarmSamplers);

/* ================= 5 HOT CUES ================= */
const activeHotCues = computed(() =>
  activeTaperRef.value
    ? normalizeHotCues(activeTaperRef.value.hotCues)
    : [null, null, null, null, null]
);

const cueMarkers = computed(() => {
  void progressPct.value;
  void loadedDuration.value;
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
  // Con una canción "Siguiente" cargada, los Cues son su punto de inicio:
  // si el Cue existe la inicia ya; si está vacío no hace nada
  const queued = queuedTrack.value;
  if (queued) {
    if (editMode.value) {
      showToast('Quita la canción "Siguiente" para editar los cues');
      return;
    }
    const sec = normalizeHotCues(queued.taper.hotCues)[cueIndex];
    if (typeof sec === "number") launchQueued(sec);
    return;
  }

  const track = activeTaperRef.value;
  const audio = audioRef.value;
  if (!track || !audio?.src) {
    showToast("⚠️ Reproduce o carga primero una pista para usar Hot Cue");
    return;
  }

  // En modo Editar: se abre la ventana para escribir el tiempo exacto
  if (editMode.value) {
    openTimeEditor("cue", cueIndex);
    return;
  }

  track.hotCues = normalizeHotCues(track.hotCues);
  const savedSec = track.hotCues[cueIndex];

  if (typeof savedSec === "number") {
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
    // Cue vacío: se guarda en la posición actual, sonando o en pausa
    // (en pausa, mueve la barra de progreso al punto que quieras y toca el Cue)
    const startLimit = activeTrackBounds.start || 0;
    const endLimit = activeTrackBounds.end || audio.duration || Infinity;
    const currentSec = Math.min(
      Math.max(startLimit, audio.currentTime || 0),
      Math.max(startLimit, endLimit - 0.05)
    );
    track.hotCues[cueIndex] = Number(currentSec.toFixed(3));
    persistState(true);
    showToast(
      `🎯 Hot Cue ${cueIndex + 1} guardado en ${formatCueShortTime(currentSec - startLimit)}${audio.paused ? " (en pausa)" : ""}`
    );
  }
}

// Clic derecho sobre un Cue: borrar solo funciona en modo Editar
function onHotCueContext(cueIndex) {
  if (!editMode.value) return;
  clearHotCue(cueIndex);
}

function clearHotCue(cueIndex) {
  const track = cueTarget.value;
  if (!track) return;
  track.hotCues = normalizeHotCues(track.hotCues);
  if (track.hotCues[cueIndex] === null) return;
  track.hotCues[cueIndex] = null;
  persistState(true);
  showToast(`🗑️ Hot Cue ${cueIndex + 1} borrado`);
}

/* ================= EDITOR DE TIEMPO (min : seg . ms) ================= */
const timeModal = reactive({
  open: false,
  kind: null, // "trimStart" | "trimEnd" | "cue"
  idx: null,
  title: "",
  help: "",
  min: 0,
  sec: 0,
  ms: 0,
  hasValue: false
});

function setTimeFields(totalMs) {
  const total = Math.max(0, Math.round(totalMs || 0));
  timeModal.min = Math.floor(total / 60000);
  timeModal.sec = Math.floor((total % 60000) / 1000);
  timeModal.ms = total % 1000;
}

function openTimeEditor(kind, idx = null) {
  timeModal.kind = kind;
  timeModal.idx = idx;
  timeModal.hasValue = false;

  if (kind === "cue") {
    const track = activeTaperRef.value;
    const audio = audioRef.value;
    if (!track || !audio?.src) {
      showToast("⚠️ Reproduce o carga primero una pista");
      return;
    }
    const start = activeTrackBounds.start || 0;
    const saved = normalizeHotCues(track.hotCues)[idx];
    timeModal.hasValue = typeof saved === "number";
    const relSec =
      typeof saved === "number"
        ? saved - start
        : Math.max(0, (audio.currentTime || 0) - start);
    timeModal.title = `Tiempo del Cue ${idx + 1}`;
    timeModal.help =
      "Tiempo dentro de la canción, contando desde su inicio recortado.";
    setTimeFields(relSec * 1000);
  } else {
    const d = modalTempData.value;
    if (!d) return;
    const total = modalTempBuffer
      ? Math.round(modalTempBuffer.duration * 1000)
      : 0;
    if (kind === "trimStart") {
      timeModal.title = "Tiempo de inicio";
      timeModal.help = "Desde dónde empieza a sonar la canción.";
      setTimeFields(d.duration?.start || 0);
    } else {
      timeModal.title = "Tiempo final";
      timeModal.help = "Dónde termina la canción.";
      setTimeFields(d.duration?.end || total);
    }
  }
  timeModal.open = true;
}

function applyTrimTime(kind, totalMs) {
  const d = modalTempData.value;
  if (!d) return;
  if (!d.duration) d.duration = { start: 0, end: 0 };
  const fileMs = modalTempBuffer
    ? Math.round(modalTempBuffer.duration * 1000)
    : Infinity;
  const startMs = d.duration.start || 0;
  const endMs = d.duration.end || (isFinite(fileMs) ? fileMs : 0);

  if (kind === "trimStart") {
    const maxStart = endMs > 0 ? endMs - 150 : fileMs;
    d.duration.start = Math.max(0, Math.min(totalMs, maxStart));
  } else {
    d.duration.end = Math.min(fileMs, Math.max(totalMs, startMs + 150));
  }
  drawModalWaveform();
}

function applyCueTime(cueIndex, totalMs) {
  const track = activeTaperRef.value;
  const audio = audioRef.value;
  if (!track) return;
  const start = activeTrackBounds.start || 0;
  const endLimit = activeTrackBounds.end || audio?.duration || 0;
  let abs = start + totalMs / 1000;
  if (endLimit > start) abs = Math.min(abs, endLimit - 0.05);
  track.hotCues = normalizeHotCues(track.hotCues);
  track.hotCues[cueIndex] = Number(Math.max(start, abs).toFixed(3));
  persistState(true);
  showToast(
    `🎯 Cue ${cueIndex + 1} en ${formatCueShortTime(track.hotCues[cueIndex] - start)}`
  );
}

function saveTimeEditor() {
  const total = Math.max(
    0,
    Math.round(
      (Number(timeModal.min) || 0) * 60000 +
        (Number(timeModal.sec) || 0) * 1000 +
        (Number(timeModal.ms) || 0)
    )
  );
  if (timeModal.kind === "cue") applyCueTime(timeModal.idx, total);
  else applyTrimTime(timeModal.kind, total);
  timeModal.open = false;
}

function clearCueFromTimeEditor() {
  if (timeModal.kind === "cue") clearHotCue(timeModal.idx);
  timeModal.open = false;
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
        fadeInSec: 0,
        fadeOutSec: 0,
        effect: "none",
        duration: { start: 0, end: 0 },
        hotCues: [null, null, null, null, null],
        file: null
      };
  modalTempData.value.fadeInSec = Number(modalTempData.value.fadeInSec) || 0;
  modalTempData.value.fadeOutSec = Number(modalTempData.value.fadeOutSec) || 0;

  modalTempData.value.hotCues = normalizeHotCues(modalTempData.value.hotCues);
  modalDelayEnabled.value = (modalTempData.value.delaySec || 0) > 0;
  modalVolPct.value = Math.round((modalTempData.value.volume ?? 1.0) * 100);
  modalPreviewPlaying.value = false;

  modalTempFile = null;
  modalTempBuffer = null;
  modalWaveStatus.value = modalTempData.value.file ? "loading" : "empty";

  editorModalOpen.value = true;
  await nextTick();
  drawModalWaveform(); // "Cargando onda..."
  await loadModalBuffer();
}

function closeEditorModal() {
  previewAudioRef.value?.pause();
  modalPreviewPlaying.value = false;
  editorModalOpen.value = false;
}

// "empty" | "loading" | "error": mensaje del editor cuando no hay onda
const modalWaveStatus = ref("empty");

async function decodeAudioFile(fileObj, cacheKey, silent = false) {
  try {
    ensureAudioContext();
    return await audioRef.value.decode(fileObj, cacheKey || fileObj.name);
  } catch (e) {
    console.warn("Error decodificando audio:", e);
    modalWaveStatus.value = "error";
    if (!silent)
      showToast(`⚠️ No se pudo leer la onda (${e?.name || "error"})`);
    return null;
  }
}

const waitMs = ms => new Promise(resolve => setTimeout(resolve, ms));

/* Busca el archivo y decodifica la onda del editor, con reintentos.
   En el iPad, justo después de iniciar sesión el audio puede estar todavía
   descargándose o la memoria ocupada: se reintenta en vez de quedarse vacío. */
async function loadModalBuffer() {
  const data = modalTempData.value;
  if (!data?.file) return;
  modalWaveStatus.value = "loading";
  drawModalWaveform();

  let buffer = null;
  for (let attempt = 0; attempt < 3 && !buffer; attempt++) {
    if (modalTempData.value !== data) return; // se abrió otro botón
    try {
      if (!modalTempFile) {
        modalTempFile = await resolveAudioFile({
          filename: data.file.filename,
          hash: data.file.hash,
          audioFilesMap
        });
      }
      if (modalTempFile) {
        buffer = await decodeAudioFile(
          modalTempFile,
          fileKeyOf(data),
          attempt < 2
        );
      }
    } catch (e) {
      console.warn("No se pudo cargar el audio del editor:", e);
      modalTempFile = null;
    }
    if (!buffer) await waitMs(700 * (attempt + 1));
  }
  if (modalTempData.value !== data) return;
  if (!buffer) {
    modalWaveStatus.value = "error";
    drawModalWaveform();
    return;
  }
  modalTempBuffer = buffer;
  if (!data.duration) data.duration = { start: 0, end: 0 };
  if (!data.duration.end) {
    data.duration.end = Math.round(buffer.duration * 1000);
  }
  drawModalWaveform();
}

/* Magic Studio modifica las muestras: trabaja sobre una copia */
function cloneBuffer(buffer) {
  const out = audioCtx.createBuffer(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    out.copyToChannel(buffer.getChannelData(ch), ch);
  }
  return out;
}

async function onSingleAudioChange(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file || !modalTempData.value) return;
  if (
    !file.type.startsWith("audio/") &&
    !/\.(mp3|m4a|mp4|wav|ogg|aac|flac|opus)$/i.test(file.name)
  ) {
    showToast("⚠️ Ese archivo no es un audio");
    return;
  }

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

  modalTempBuffer = null;
  modalWaveStatus.value = "loading";
  drawModalWaveform();
  modalTempBuffer = await decodeAudioFile(file, fileKeyOf(modalTempData.value));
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
    ctx.fillStyle = "#6b7773";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      {
        loading: "Cargando onda...",
        error: "No se pudo leer la onda de este audio"
      }[modalWaveStatus.value] || "Carga un audio para ver y recortar la onda",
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

  ctx.fillStyle = "rgba(14, 59, 54, 0.12)";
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
      ratio >= startRatio && ratio <= endRatio ? "#0e3b36" : "#cfc8b4";
    const h = Math.max(4, peak * (canvas.height - 14));
    ctx.fillRect(
      padX + i * barW + 1,
      (canvas.height - h) / 2,
      Math.max(2, barW - 2),
      h
    );
  }

  [xStart, xEnd].forEach(hx => {
    ctx.fillStyle = "#c92a45";
    ctx.fillRect(hx - 1.5, 2, 3, canvas.height - 4);
    ctx.beginPath();
    ctx.arc(hx, canvas.height / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#c92a45";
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
  const previewGenBefore = previewGen.value;
  ensureAudioContext();
  if (previewGen.value !== previewGenBefore) {
    // el audio se reconstruyó: Vue pone un <audio> nuevo y se reintenta
    void nextTick(() => toggleModalPreview());
    return;
  }
  connectPreviewAudio();
  preview.src = URL.createObjectURL(modalTempFile);
  preview.currentTime = (modalTempData.value.duration?.start || 0) / 1000;
  preview.playbackRate = Number(modalTempData.value.speed ?? 1.0);
  applyPreviewGain(true);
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
  applyPreviewGain();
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
  } else if (info.zone === "sampler") {
    stopSampler(info.slotIndex);
    pObj.profile.samplers = (pObj.profile.samplers || []).filter(
      s => s.index !== info.slotIndex
    );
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
    fadeInSec: Math.max(0, Number(temp.fadeInSec) || 0),
    fadeOutSec: Math.max(0, Number(temp.fadeOutSec) || 0),
    hotCues: normalizeHotCues(temp.hotCues)
  };
  rememberColor(savedObj.color);

  if (info.zone === "left") {
    const desk = pObj.desks[currentDeskIndex.value];
    desk.tapers = desk.tapers.filter(taper => taper.index !== info.slotIndex);
    desk.tapers.push(savedObj);
  } else if (info.zone === "sampler") {
    stopSampler(info.slotIndex);
    pObj.profile.samplers = (pObj.profile.samplers || []).filter(
      s => s.index !== info.slotIndex
    );
    pObj.profile.samplers.push(savedObj);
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
  void prewarmDesk();
  void prewarmSamplers();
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

  modalTempBuffer = cloneBuffer(modalTempBuffer);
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
  const original = await decodeAudioFile(
    modalTempFile,
    fileKeyOf(modalTempData.value)
  );
  if (!original) return;
  studioBuffer = cloneBuffer(original);
  modalTempBuffer = studioBuffer;
  studioStartSec.value = 0;
  studioEndSec.value = studioBuffer.duration;
  drawStudioWaveforms();
  showToast("↩ Audio original restaurado");
}

function applyStudioFade(isFadeIn) {
  const t = modalTempData.value;
  if (!t) return;
  const key = isFadeIn ? "fadeInSec" : "fadeOutSec";
  t[key] = Number(t[key]) > 0 ? 0 : 1.5; // toca para activar / quitar
  const on = t[key] > 0;
  showToast(
    isFadeIn
      ? on
        ? "📈 Fade In activado (1.5 s)"
        : "Fade In quitado"
      : on
        ? "📉 Fade Out activado (1.5 s)"
        : "Fade Out quitado"
  );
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

  ctx.fillStyle = "rgba(244, 182, 63, 0.16)";
  ctx.fillRect(xStart, 24, xEnd - xStart, h - 32);

  for (let i = 0; i < bars; i++) {
    let peak = 0;
    for (let j = 0; j < step; j++) {
      const v = Math.abs(data[i * step + j] || 0);
      if (v > peak) peak = v;
    }
    const x = i * 4;
    ctx.fillStyle = x >= xStart && x <= xEnd ? "#f7f4ea" : "#3d5c58";
    const barH = Math.max(4, peak * (h - 54));
    ctx.fillRect(x, 24 + (h - 32 - barH) / 2, 2.2, barH);
  }

  [xStart, xEnd].forEach(hx => {
    ctx.fillStyle = "#c92a45";
    ctx.fillRect(hx - 1.5, 22, 3, h - 28);
    ctx.beginPath();
    ctx.arc(hx, h / 2 + 8, 16, 0, Math.PI * 2);
    ctx.fill();
  });

  if (playheadSec !== null) {
    const px = (playheadSec / dur) * w;
    ctx.fillStyle = "#f4b63f";
    ctx.fillRect(px - 1, 20, 2, h - 24);
  }

  const ovCanvas = studioOverviewCanvasRef.value;
  if (ovCanvas) {
    ovCanvas.width = ovCanvas.parentElement.getBoundingClientRect().width;
    ovCanvas.height = ovCanvas.parentElement.getBoundingClientRect().height;
    const octx = ovCanvas.getContext("2d");
    octx.clearRect(0, 0, ovCanvas.width, ovCanvas.height);
    octx.strokeStyle = "#c92a45";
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

// Al volver a la app, primero sube lo pendiente y luego baja lo nuevo.
// No se hace mientras suena una canción, para no interrumpir el show.
async function refreshFromCloud() {
  if (isPlaying.value || document.visibilityState !== "visible") return;
  await processSyncQueue();
  await pullAllUserShowsFromCloud();
}
const onVisible = () => void refreshFromCloud();

/* ===== Control remoto: reloj, audífonos Bluetooth, pantalla de bloqueo ===== */
// Nombre de la canción y del show en el reloj
watch([activeTaperRef, () => currentProfile.value?.profile.name], () => {
  const taper = activeTaperRef.value;
  updateMediaSessionMetadata(
    taper
      ? {
          title: taper.name,
          artist: appState.magicianName || "ShowBeat",
          album: currentProfile.value?.profile.name || "ShowBeat"
        }
      : null
  );
});
watch(isPlaying, playing => setMediaSessionPlaying(playing));
// Canción cargada sin sonar, o ya terminada: se mantiene la conexión con el
// reloj. En una pausa normal NO se usa el audio silencioso: el <audio> ya
// sostiene la sesión y arrancar otro haría parpadear el ícono ▶/⏸
watch([isPlaying, activeTaperRef, loadedOnly], () =>
  holdMediaSession(
    Boolean(activeTaperRef.value) &&
      !isPlaying.value &&
      (loadedOnly.value || Boolean(getMediaEl()?.ended))
  )
);

onMounted(async () => {
  audioRef.value = createShowPlayer({
    element: mediaElRef.value,
    getContext: () => audioCtx,
    getInput: () => fadeNode,
    on: {
      play: onAudioPlay,
      pause: () => (isPlaying.value = false),
      ended: () => void onAudioEnded(),
      timeupdate: onAudioTimeUpdate,
      loadedmetadata: onAudioLoaded
    }
  });
  // ⏮ ⏭ del reloj solo cargan la anterior / siguiente (sin reproducirla);
  // ▶ arranca la canción cargada aunque todavía no haya sonado.
  setupMediaSession({
    play: () => {
      if (audioRef.value?.paused) togglePlayPause();
    },
    pause: () => {
      if (audioRef.value && !audioRef.value.paused) togglePlayPause();
    },
    previoustrack: () => stepFromRemote(-1),
    nexttrack: () => stepFromRemote(1)
  });
  loadState();
  welcomeOpen.value = !appState.magicianName;
  fadeTimer = setInterval(() => {
    fadeTick();
    previewFadeTick();
  }, 40);
  await hydrateAudioMapFromDexie(audioFilesMap);
  document.addEventListener("visibilitychange", onVisible);
  document.addEventListener("visibilitychange", onAudioVisibility);
  window.addEventListener("pageshow", onAudioPageShow);
  void refreshFromCloud();
});

onMounted(() => void enforceSharedAccess());

const handleCloudShowsUpdated = async () => {
  loadState();
  if (currentProfileIndex.value >= appState.profiles.length) {
    currentProfileIndex.value = 0;
    currentDeskIndex.value = 0;
    if (activeScreen.value === "deskScreen") leaveDesk();
  }
  await hydrateAudioMapFromDexie(audioFilesMap);
  void prewarmDesk();
  void prewarmSamplers();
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
  document.removeEventListener("visibilitychange", onVisible);
  document.removeEventListener("visibilitychange", onAudioVisibility);
  window.removeEventListener("pageshow", onAudioPageShow);
  window.removeEventListener("showbeat:cloud-audio-ready", onCloudAudioReady);
  clearInterval(fadeTimer);
  stopVolHold();
  stopAllSamplers();
  endDrag();
  stopStudioPlayback();
  teardownMediaSession();
  audioRef.value?.dispose();
});
</script>

<style scoped>
/* Evita el menú y la selección de texto de iPad al mantener presionado */
.pad {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}

.showbeat-host {
  display: flex;
  height: 100%;
  min-height: 0 !important;
  user-select: none;
}
.app-shell {
  container: shell / size;
  position: relative;
  flex: 1;
  display: flex;
  min-width: 0;
  min-height: 0;
  padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom)
    env(safe-area-inset-left);
}
.view-screen {
  display: none;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.view-screen.active {
  display: flex;
}
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row-gap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
h1,
h2,
h3 {
  margin: 0;
  font-family: var(--sb-display);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.01em;
}

/* ===== Botones y campos ===== */
.btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--sb-line);
  border-radius: 10px;
  background: var(--sb-surface);
  color: var(--sb-ivory);
  font: 700 0.9rem var(--sb-body);
  white-space: nowrap;
  cursor: pointer;
}
.btn .q-icon {
  font-size: 1.3rem;
}
.btn:hover {
  filter: brightness(1.12);
}
.btn:active {
  transform: translateY(1px);
}
.btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.btn-icon {
  width: 44px;
  padding: 0;
}
.btn-gold {
  background: var(--sb-gold);
  border-color: var(--sb-gold);
  color: var(--sb-ink);
}
.btn-red {
  background: var(--sb-red);
  border-color: var(--sb-red);
  color: #fff;
}
.btn-dark {
  background: var(--sb-ink);
  border-color: var(--sb-ink);
}
.btn-ghost {
  background: transparent;
  border-color: transparent;
  color: inherit;
}
.btn-mode.on {
  background: var(--sb-ivory);
  border-color: var(--sb-ivory);
  color: var(--sb-ink);
}
.btn-big {
  width: 56px;
  height: 56px;
  border-radius: 50%;
}
.btn-push-left {
  margin-right: auto;
}
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid var(--sb-gold);
  outline-offset: 2px;
}
.field {
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  border: 1px solid #c9c2ad;
  border-radius: 10px;
  background: #fff;
  color: var(--sb-ink);
  font: 700 0.9rem var(--sb-body);
}
input[type="range"] {
  accent-color: var(--sb-gold);
}

/* ===== Inicio ===== */
.home-screen {
  justify-content: space-between;
  gap: 20px;
  padding: 24px 28px;
  overflow-y: auto;
}
.home-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-name {
  font: 800 1.3rem var(--sb-display);
}
.brand-mark {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 24px;
}
.brand-mark i {
  width: 4px;
  border-radius: 2px;
  background: var(--sb-gold);
}
.brand-mark i:nth-child(1) {
  height: 10px;
}
.brand-mark i:nth-child(2) {
  height: 24px;
  background: var(--sb-red);
}
.brand-mark i:nth-child(3) {
  height: 16px;
}
.brand-mark i:nth-child(4) {
  height: 8px;
  background: var(--sb-red);
}
.home-title h1 {
  font-size: clamp(1.8rem, 6cqh, 3.2rem);
}
.home-title p {
  margin: 4px 0 0;
  color: var(--sb-muted);
  font-size: 1.05rem;
}
.show-fan {
  display: flex;
  flex-shrink: 0;
  gap: 18px;
  margin: auto 0;
  padding: 14px 4px;
  overflow-x: auto;
}
.show-card {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  width: clamp(120px, 14cqw, 180px);
  height: clamp(160px, 42cqh, 250px);
  padding: 8px;
  border: 0;
  border-radius: 14px;
  background: var(--sb-ivory);
  color: var(--sb-ink);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.show-card:hover,
.show-card:focus-visible {
  transform: translateY(-8px);
}
.show-card-art {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: var(--show);
  font-size: clamp(2.6rem, 13cqh, 4.6rem);
}
.show-card-name {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  font: 800 1rem/1.15 var(--sb-display);
  overflow-wrap: anywhere;
}
.show-card.is-new {
  background: transparent;
  color: var(--sb-ivory);
  border: 2px dashed var(--sb-muted);
  box-shadow: none;
}
.show-card.is-new .show-card-art {
  background: transparent;
}
.home-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* ===== Ajustes ===== */
.screen-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--sb-line);
}
.screen-head h2 {
  font-size: 1.35rem;
  min-width: 0;
}
.screen-head .bar-end {
  margin-left: auto;
}
.settings-body {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(200px, 270px) 1fr;
  gap: 16px;
  min-height: 0;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 16px;
}
.settings-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}
.nav-item {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--sb-ivory);
  font: 700 0.95rem var(--sb-body);
  text-align: left;
  cursor: pointer;
}
.nav-item .q-icon {
  font-size: 1.3rem;
}
.nav-item:hover {
  background: var(--sb-surface);
}
.nav-item.active {
  background: var(--sb-ivory);
  color: var(--sb-ink);
}
.settings-panel {
  overflow-y: auto;
  padding: 20px;
  border-radius: 16px;
  background: var(--sb-ivory);
  color: var(--sb-ink);
}
.settings-panel h3 {
  font-size: 1.4rem;
  margin-bottom: 6px;
}
.settings-panel p {
  max-width: 60ch;
  margin: 0 0 16px;
  color: #4d5a57;
}
.settings-panel .field {
  flex: 1;
}
.settings-panel .btn:not(.btn-gold):not(.btn-red),
.modal-card .btn:not(.btn-gold):not(.btn-red):not(.btn-dark) {
  background: #e9e4d4;
  border-color: #d6cfba;
  color: var(--sb-ink);
}
.manage-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-top: 1px solid #ddd6c0;
}
.manage-icon {
  font-size: 1.6rem;
}
.manage-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 160px;
}

/* ===== Mesa de sonido ===== */
.desk-screen {
  gap: 10px;
  padding: 8px 10px;
}
.top-bar,
.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.bar-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.bar-end {
  justify-content: flex-end;
}
.btn-timer {
  min-width: 118px;
  font-variant-numeric: tabular-nums;
}
.btn-timer.armed {
  background: var(--sb-gold);
  border-color: var(--sb-gold);
  color: var(--sb-ink);
}
.btn-timer.counting {
  background: var(--sb-red);
  border-color: var(--sb-red);
}
.show-chip {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 180px;
}
.vol-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 10px 0 4px;
  border-radius: 10px;
  background: var(--sb-felt-deep);
}
.vol-btn {
  border: 0;
  background: none;
  color: var(--sb-ivory);
  font-size: 1.35rem;
  cursor: pointer;
}
.vol-step {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.14);
  color: var(--sb-ivory);
  font-size: 1.2rem;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
.vol-step:active {
  background: var(--sb-gold);
  color: var(--sb-ink);
}
.vol-slider {
  appearance: none;
  -webkit-appearance: none;
  width: 130px;
  height: 10px;
  border-radius: 99px;
  touch-action: none;
  background: linear-gradient(var(--sb-gold), var(--sb-gold)) 0 0 / var(--pct)
    100% no-repeat rgba(255, 255, 255, 0.2);
  cursor: pointer;
}
.vol-slider::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--sb-ivory);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
}
.vol-slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: var(--sb-ivory);
}
.vol-percent {
  min-width: 4ch;
  text-align: right;
  font-size: 0.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.main-grid {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 14px;
  min-height: 0;
}
.left-pad-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(4, minmax(0, 1fr));
  gap: 8px;
  min-height: 0;
}

/* Animación al cambiar de página */
.left-pad-grid.anim-next {
  animation: deskInNext 0.28s ease-out;
}
.left-pad-grid.anim-prev {
  animation: deskInPrev 0.28s ease-out;
}
@keyframes deskInNext {
  from {
    opacity: 0;
    transform: translateX(36px);
  }
}
@keyframes deskInPrev {
  from {
    opacity: 0;
    transform: translateX(-36px);
  }
}

.right-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}
.fixed-grid {
  flex: 3;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  gap: 8px;
  min-height: 0;
}

/* Las casillas son cartas: marfil, con su número en la esquina */
.pad {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  min-height: 0;
  padding: 4px 8px;
  overflow: hidden;
  border: 0;
  border-radius: 10px;
  background: var(--sb-ivory);
  color: var(--sb-ink);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
  font-family: var(--sb-body);
  cursor: pointer;
}
.pad:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
}
.pad-fixed {
  background: var(--sb-red);
  color: #fff;
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.22),
    0 3px 0 rgba(0, 0, 0, 0.35);
}
.pad.empty {
  background: rgba(0, 0, 0, 0.16);
  color: var(--sb-muted);
  border: 1.5px dashed rgba(247, 244, 234, 0.25);
  box-shadow: none;
}
.pad-num {
  position: absolute;
  top: 3px;
  left: 6px;
  font: 800 0.72rem var(--sb-display);
  opacity: 0.55;
}
.pad-tag {
  position: absolute;
  top: 4px;
  right: 5px;
  font-size: 0.95rem;
  opacity: 0.75;
}
.pad-empty-icon {
  font-size: 1.5rem;
}
.pad-actions {
  position: absolute;
  top: 3px;
  right: 3px;
  z-index: 2;
  display: flex;
  gap: 4px;
}
.pad-act {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.85);
  color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
  cursor: pointer;
}
.pad-act .q-icon {
  font-size: 1.05rem;
}
.pad-act.danger {
  background: var(--sb-red);
}
.pad-act.paste {
  background: #16a34a;
}
.pad-act:active {
  transform: scale(0.9);
}
.pad-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  max-width: 100%;
  font-weight: 700;
  font-size: clamp(0.78rem, 1.6cqw, 1.05rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.pad-state {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.68rem;
  font-weight: 700;
}
.pad.playing {
  background: var(--sb-gold) !important;
  color: var(--sb-ink) !important;
  box-shadow:
    0 0 0 3px #fff,
    0 0 22px rgba(244, 182, 63, 0.75);
}
.pad.scheduled {
  background: #ff8a3d !important;
  color: var(--sb-ink) !important;
  outline: 3px dashed #fff;
  outline-offset: -5px;
}
.eq {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 11px;
}
.eq i {
  width: 3px;
  height: 100%;
  background: currentColor;
  transform-origin: bottom;
  animation: eq 0.7s ease-in-out infinite alternate;
}
.eq i:nth-child(2) {
  animation-delay: -0.45s;
}
.eq i:nth-child(3) {
  animation-delay: -0.2s;
}
@keyframes eq {
  from {
    transform: scaleY(0.25);
  }
}

.edit-mode-active .pad {
  outline: 2px dashed var(--sb-gold);
  outline-offset: -4px;
}
.edit-mode-active .hot-cue {
  outline: 2px dashed var(--sb-gold);
  outline-offset: -3px;
}
.reorder-mode-active .pad {
  touch-action: none;
  cursor: grab;
}
.reorder-mode-active .pad.empty {
  border-color: var(--sb-gold);
}
.pad.picked {
  outline: 4px solid var(--sb-gold);
  outline-offset: -4px;
  transform: scale(0.95);
}
.pad.drop-target {
  outline: 4px solid #fff;
  outline-offset: -4px;
  filter: brightness(1.2);
}
.pad.drag-source {
  opacity: 0.4;
}

.now-card {
  flex: 0 0 auto;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--sb-felt-deep);
}
.now-title {
  font: 800 0.95rem var(--sb-display);
}
.now-title.is-notice {
  color: var(--sb-gold);
}
.progress-track {
  position: relative;
  height: 20px;
  cursor: pointer;
}
.progress-rail {
  position: absolute;
  inset: 7px 0;
  overflow: hidden;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.2);
}
.progress-fill {
  height: 100%;
  background: var(--sb-gold);
}
.progress-thumb,
.cue-pin {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.progress-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--sb-ivory);
}
.cue-pin {
  width: 5px;
  height: 18px;
  border: 1px solid #fff;
  border-radius: 3px;
  z-index: 1;
}
.time-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: var(--sb-muted);
  font-variant-numeric: tabular-nums;
}

.sampler-section {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sampler-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2px;
  color: var(--sb-muted);
  font: 800 0.72rem var(--sb-display);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.sampler-title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.sampler-stop {
  display: grid;
  place-items: center;
  width: 34px;
  height: 22px;
  padding: 0;
  border: 1px solid var(--sb-line);
  border-radius: 7px;
  background: transparent;
  color: var(--sb-ivory);
  cursor: pointer;
}
.sampler-stop:disabled {
  opacity: 0.35;
  cursor: default;
}
/* Botones bajitos (como los de abajo) pero largos */
.sampler-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.sampler-pad {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 42px;
  min-width: 0;
  padding: 0 10px;
  border: 1px solid var(--sb-line);
  border-radius: 10px;
  background: var(--sb-surface);
  color: var(--sb-ivory);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
  font: 700 0.85rem var(--sb-body);
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
.sampler-pad:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
}
.sampler-pad.empty {
  background: rgba(0, 0, 0, 0.16);
  color: var(--sb-muted);
  border: 1.5px dashed rgba(247, 244, 234, 0.25);
  box-shadow: none;
}
.sampler-pad.playing {
  background: var(--sb-gold) !important;
  color: var(--sb-ink) !important;
  box-shadow:
    0 0 0 2px #fff,
    0 0 16px rgba(244, 182, 63, 0.7);
}
.sampler-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sampler-empty {
  font-size: 0.75rem;
  opacity: 0.8;
}
.sampler-tag {
  opacity: 0.7;
  font-size: 1rem;
}
.edit-mode-active .sampler-pad {
  outline: 2px dashed var(--sb-gold);
  outline-offset: -4px;
}
.pad.queued {
  outline: 3px solid #38bdf8;
  outline-offset: -5px;
}
.queue-note {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 3px 8px;
  border-radius: 8px;
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
  font: 700 0.78rem var(--sb-body);
}
.queue-note .truncate {
  flex: 1;
  min-width: 0;
}
.queue-note button {
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}
.hot-cue-row.for-queued .hot-cue {
  outline: 2px solid #38bdf8;
  outline-offset: -3px;
}
.hot-cue-row {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  min-height: 40px;
}
.hot-cue-cell {
  position: relative;
  display: flex;
  min-height: 0;
}
.hot-cue {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  overflow: hidden;
  padding: 2px;
  border: 1px solid var(--sb-line);
  border-radius: 10px;
  background: var(--sb-felt-deep);
  color: var(--sb-muted);
  font: 700 0.78rem var(--sb-body);
  cursor: pointer;
}
.hot-cue small {
  font-size: 0.66rem;
  font-variant-numeric: tabular-nums;
}
.hot-cue.assigned {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.7);
}
.hot-cue.cue-0.assigned {
  background: #c62f2f;
}
.hot-cue.cue-1.assigned {
  background: #c2550c;
}
.hot-cue.cue-2.assigned {
  background: #8f6a04;
}
.hot-cue.cue-3.assigned {
  background: #167a3c;
}
.hot-cue.cue-4.assigned {
  background: #0c7089;
}
.hot-cue-clear {
  position: absolute;
  top: -5px;
  right: -4px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--sb-ivory);
  color: var(--sb-ink);
  cursor: pointer;
}

.desk-selector {
  display: flex;
  flex: 0 1 auto;
  gap: 6px;
  min-width: 0;
  overflow-x: auto;
  padding: 3px;
}
.desk-page {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 40px;
  max-width: 130px;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--sb-line);
  border-radius: 9px;
  background: transparent;
  color: var(--sb-ivory);
  font: 800 0.95rem var(--sb-display);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}
.desk-page.active {
  background: var(--sb-ivory);
  color: var(--sb-ink);
  transform: translateY(-2px);
}
.desk-page-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.desk-page-edit {
  font-size: 0.9rem;
  opacity: 0.7;
}
.reorder-bar {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
}
.reorder-hint {
  color: var(--sb-gold);
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.2;
  text-align: right;
}

/* ===== Magic Studio ===== */
.studio-main {
  flex: 1;
  display: flex;
  gap: 10px;
  min-height: 0;
  padding: 10px;
}
.studio-workarea {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  min-height: 0;
}
.studio-wave-box,
.studio-overview-box {
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  background: #061b1b;
}
.studio-wave-box {
  flex: 1;
  min-height: 80px;
}
.studio-overview-box {
  flex: 0 0 30px;
}
.studio-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
}
.studio-subtoolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.studio-slider {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 160px;
  font-weight: 700;
}
.studio-slider input {
  flex: 1;
  min-width: 0;
}
.studio-foot {
  display: flex;
  align-items: center;
  gap: 12px;
}
.studio-hint {
  flex: 1;
  display: flex;
  flex-direction: column;
  text-align: center;
  color: var(--sb-muted);
  font-size: 0.8rem;
}
.studio-hint b {
  color: var(--sb-ivory);
  font-variant-numeric: tabular-nums;
}
.studio-sidebar {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 92px;
  overflow-y: auto;
}
.studio-tool {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 44px;
  border: 1px solid var(--sb-line);
  border-radius: 10px;
  background: var(--sb-surface);
  color: var(--sb-ivory);
  font: 700 0.72rem var(--sb-body);
  cursor: pointer;
}
.studio-tool .q-icon {
  font-size: 1.3rem;
}
.studio-tool.active {
  background: var(--sb-gold);
  color: var(--sb-ink);
}

/* ===== Ventanas y avisos ===== */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: none;
  padding: 10px;
  overflow-y: auto;
  background: rgba(3, 18, 18, 0.78);
}
.modal-backdrop.open {
  display: flex;
}
.modal-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  margin: auto;
  padding: 16px;
  border-radius: 16px;
  background: var(--sb-ivory);
  color: var(--sb-ink);
}
.editor-card {
  max-width: 760px;
}
.new-show-card {
  max-width: 430px;
}
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.modal-head h3 {
  font-size: 1.3rem;
}
.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.editor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.editor-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.color-row,
.delay-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-weight: 700;
}
.delay-row {
  justify-content: space-between;
}
.delay-input {
  width: 72px;
}
.swatch {
  width: 30px;
  height: 30px;
  border: 2px solid #c9c2ad;
  border-radius: 50%;
  cursor: pointer;
}
.swatch.selected {
  border: 3px solid var(--sb-ink);
}
.color-native {
  width: 40px;
  height: 32px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.file-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-weight: 700;
}
.wave-box {
  height: 76px;
  border-radius: 10px;
  background: #fff;
}
.wave-canvas {
  width: 100%;
  height: 100%;
  touch-action: none;
}
.time-badge {
  padding: 4px;
  border-radius: 8px;
  background: #e9e4d4;
  text-align: center;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.time-badge-btn {
  min-height: 34px;
  border: 1px dashed #b9b196;
  color: var(--sb-ink);
  font-family: var(--sb-body);
  font-size: 0.95rem;
  cursor: pointer;
}
.time-badge-btn:hover {
  background: #ddd6c0;
}

/* Ventana para escribir un tiempo */
.time-fields {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.time-field {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 0.75rem;
  font-weight: 700;
}
.time-field .field {
  width: 78px;
  text-align: center;
  font-size: 1.25rem;
}
.time-sep {
  padding-bottom: 20px;
  font: 800 1.5rem var(--sb-display);
}
.time-help {
  margin: 0;
  text-align: center;
  font-size: 0.82rem;
  color: #4d5a57;
}
.slider-block {
  display: flex;
  flex-direction: column;
  font-weight: 700;
}
.slider-block span {
  display: flex;
  justify-content: space-between;
}
.slider-block input {
  accent-color: var(--sb-felt);
}
.icon-opt {
  width: 40px;
  height: 40px;
  border: 2px solid transparent;
  border-radius: 10px;
  background: #e9e4d4;
  font-size: 1.3rem;
  cursor: pointer;
}
.icon-opt.selected {
  border-color: var(--sb-ink);
  background: #fff;
}
.toast-box {
  position: fixed;
  left: 50%;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 4000;
  max-width: 90vw;
  padding: 9px 18px;
  border-radius: 10px;
  background: var(--sb-ivory);
  color: var(--sb-ink);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  font-weight: 700;
  font-size: 0.88rem;
  text-align: center;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 10px);
  transition: 0.2s ease;
}
.toast-box.show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.drag-ghost {
  position: fixed;
  z-index: 5000;
  max-width: 180px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--sb-gold);
  color: var(--sb-ink);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.45);
  font-weight: 700;
  pointer-events: none;
  transform: translate(-50%, -110%) rotate(-3deg);
}

/* ===== Adaptación al tamaño real disponible ===== */
@container shell (max-width: 980px) {
  .btn-mode span,
  .vol-percent {
    display: none;
  }
  .btn-mode {
    width: 44px;
    padding: 0;
  }
  .vol-slider {
    width: 80px;
  }
  .show-chip {
    max-width: 130px;
  }
}
@container shell (max-width: 700px) {
  .vol-slider {
    display: none;
  }
  .btn-timer {
    min-width: 0;
  }
  .show-chip .truncate {
    display: none;
  }
  .settings-body {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
  .settings-nav {
    flex-direction: row;
    overflow-x: auto;
  }
  .editor-grid {
    grid-template-columns: 1fr;
  }
}
@container shell (max-height: 480px) {
  .home-screen {
    gap: 8px;
    padding: 10px 16px;
  }
  .home-head {
    flex-direction: row-reverse;
    justify-content: space-between;
    align-self: stretch;
  }
  .home-title p {
    margin: 0;
    font-size: 0.9rem;
  }
  .show-fan {
    padding: 8px 4px 4px;
  }
  .desk-screen {
    gap: 6px;
    padding: 5px 8px;
  }
  .btn {
    height: 34px;
    font-size: 0.8rem;
  }
  .btn-icon,
  .btn-mode {
    width: 38px;
  }
  .btn-big {
    width: 44px;
    height: 44px;
  }
  .vol-wrap {
    height: 34px;
  }
  .desk-page {
    min-width: 34px;
    height: 30px;
  }
  .left-pad-grid,
  .right-panel,
  .fixed-grid {
    gap: 5px;
  }
  .now-card {
    padding: 3px 10px;
  }
  .now-title {
    font-size: 0.8rem;
  }
  .progress-track {
    height: 14px;
  }
  .progress-rail {
    inset: 4px 0;
  }
  .time-row {
    font-size: 0.66rem;
  }
  .hot-cue-row {
    min-height: 32px;
  }
  .pad-title {
    font-size: 0.76rem;
  }
  .pad-act {
    width: 24px;
    height: 24px;
  }
  .screen-head {
    padding: 4px 10px;
  }
  .settings-body {
    padding: 8px;
  }
  .nav-item {
    min-height: 38px;
  }
  .studio-main {
    padding: 6px;
    gap: 6px;
  }
  .studio-workarea {
    gap: 5px;
  }
  .studio-overview-box {
    flex-basis: 18px;
  }
  .studio-tool {
    flex-direction: row;
    min-height: 34px;
  }
  .studio-tool span {
    display: none;
  }
  .studio-sidebar {
    width: 46px;
  }
}
@media (max-height: 560px) {
  .modal-card {
    padding: 10px 14px;
    gap: 6px;
  }
  .editor-col {
    gap: 6px;
  }
  .modal-card .btn,
  .modal-card .field {
    height: 32px;
  }
  .wave-box {
    height: 50px;
  }
  .time-field .field {
    height: 40px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .eq i {
    animation: none;
  }
  .show-card,
  .toast-box {
    transition: none;
  }
  .left-pad-grid.anim-next,
  .left-pad-grid.anim-prev {
    animation: none;
  }
}

/* Forma de onda en modo Editar */
.progress-track.wave {
  height: clamp(56px, 16vh, 110px);
  touch-action: none;
}
.progress-track.wave .progress-rail {
  display: none;
}
.desk-wave {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.progress-track.wave .progress-thumb {
  width: 2px;
  height: 100%;
  border-radius: 0;
  z-index: 2;
}
.progress-track.wave .cue-pin {
  width: 3px;
  height: 100%;
}
.pad.loaded {
  outline: 4px solid #38bdf8;
  outline-offset: -3px;
}

/* Barra arrastrable como la del volumen */
.progress-track {
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.progress-track:not(.wave) .progress-thumb {
  width: 20px;
  height: 20px;
}
.zoom-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
.zoom-btn {
  width: 36px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
}
.zoom-btn:disabled,
.zoom-pan:disabled {
  opacity: 0.35;
}
.zoom-value {
  min-width: 2.6em;
  text-align: center;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}
.zoom-pan {
  flex: 1;
  min-width: 0;
  accent-color: var(--sb-gold);
}

/* ===== Celulares acostados (Android / iPhone) =====
   La altura se reparte en partes iguales para que ningún botón se aplaste:
   6 fijos (2 filas) + sampler (2 filas) + cues (1 fila). */
@container shell (max-height: 480px) {
  .fixed-grid {
    flex: 2 1 0;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }

  /* El título "Sampler" se oculta; queda el botón de detener al costado */
  .sampler-section {
    flex: 2 1 0;
    flex-direction: row-reverse;
    min-height: 0;
    gap: 5px;
  }
  .sampler-head {
    flex: 0 0 24px;
    align-items: stretch;
    padding: 0;
  }
  .sampler-title {
    display: none;
  }
  .sampler-stop {
    width: 24px;
    height: 100%;
  }
  .sampler-grid {
    flex: 1;
    min-width: 0;
    grid-template-rows: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }
  .sampler-pad {
    height: auto;
    min-height: 0;
    padding: 0 6px;
    font-size: 0.78rem;
  }

  .hot-cue-row {
    flex: 1 1 0;
    min-height: 30px;
    gap: 5px;
  }

  /* Texto de los botones proporcional a la altura de la pantalla */
  .pad {
    padding: 3px 5px;
    gap: 1px;
  }
  .pad-title {
    font-size: clamp(0.72rem, 4.2cqh, 0.95rem);
  }
  .pad-num {
    top: 2px;
    left: 5px;
    font-size: 0.62rem;
  }

  /* Modo Editar: onda y zoom compactos */
  .progress-track.wave {
    height: 36px;
  }
  .zoom-row {
    margin-top: 2px;
  }
  .zoom-btn {
    width: 32px;
    height: 24px;
  }
}
/* ===== Apariencia (Ajustes) ===== */
.settings-sub {
  margin-top: 22px;
}
.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  margin: 12px 0 4px;
}
.theme-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border: 3px solid transparent;
  border-radius: 12px;
  background: #fff;
  color: var(--sb-ink);
  font: 700 0.9rem var(--sb-body);
  text-align: left;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}
.theme-card.selected {
  border-color: var(--sb-ink);
}
.theme-preview {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 10px;
  border-radius: 8px;
}
.theme-preview i {
  display: block;
  width: 22px;
  height: 22px;
  border-radius: 6px;
}
.shape-preview {
  justify-content: center;
  background: var(--sb-felt);
}
.shape-demo {
  display: block;
  width: 56px;
  height: 28px;
  background: var(--sb-ivory);
}

/* ===== Modo Pintar ===== */
.color-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-weight: 700;
}
.paint-bar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  padding: 8px 12px;
  border: 1px solid var(--sb-line);
  border-radius: 12px;
  background: var(--sb-surface);
  color: var(--sb-ivory);
}
.paint-current {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  border: 3px solid var(--sb-ivory);
  border-radius: 50%;
}
.paint-palette {
  flex: 1 1 320px;
}
.paint-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.paint-mode-active .pad,
.paint-mode-active .sampler-pad {
  touch-action: none;
  cursor: crosshair;
}
</style>
