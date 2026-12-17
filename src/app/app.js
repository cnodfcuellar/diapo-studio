/* ============================================================
   App — Diapo Studio
   Orquesta pantallas y motores. Punto de entrada de la aplicación.
   Semana 2: HUD de posición de cámara en vivo + property-field.
   Semana 3: molécula zoom-control + atajos de teclado +/-/0.
   Semana 4: organismo properties-panel + selección de nodos 3D.
   Semana 5: diapositivas HTML (CSS3DRenderer) + edición inline.
   Semana 6: plantillas de contenido + serialización JSON.
   Semana 7: modo presentación con recorrido cinematográfico.
   ============================================================ */
import { appState } from './app-state.js';
import { eventBus } from './event-bus.js';
import { Button } from '../components/atoms/button/button.js';
import { Badge } from '../components/atoms/badge/badge.js';
import { Icon } from '../components/atoms/icon/icon.js';
import { SaveIndicator } from '../components/atoms/save-indicator/save-indicator.js';
import { showToast } from '../components/atoms/toast/toast.js';
import { PropertiesPanel } from '../components/organisms/properties-panel/properties-panel.js';
import { SequencePanel } from '../components/organisms/sequence-panel/sequence-panel.js';
import { PresentationSettings } from '../components/organisms/presentation-settings/presentation-settings.js';
import { HomeScreen } from '../components/organisms/home-screen/home-screen.js';
import { ZoomControl } from '../components/molecules/zoom-control/zoom-control.js';
import { ProjectSelector } from '../components/molecules/project-selector/project-selector.js';
import { promptModal, confirmModal } from '../components/atoms/modal/modal.js';
import { Scene3D } from '../engines/scene3d/index.js';
import { serializeToString, deserializeFromString } from '../data/serialization.js';
import { defaultSequence } from '../data/sequence.js';
import * as storage from '../data/storage.js';
import { getDemoDeck } from '../data/demos.js';

export class App {
  constructor(rootEl) {
    this.root = rootEl;
    this.scene3d = null;
    this.camHud = null;
    this.propsPanel = null;
    this.seqPanel = null;
    this.settingsPanel = null;
    this.homeScreen = null;
    this.projectSelector = null;
    this.selectedId = null;
    // Modo presentación / pantalla
    this.mode = 'editor'; // 'editor' | 'presentation'
    this.screen = 'home'; // 'home' | 'editor' (presentation es un submodo de editor)
    this.sequence = [];
    this.currentSlideIndex = 0;
    this.savedCameraState = null;
    this.presentationHud = null;
    this.editorHudElements = [];
    // Visibilidad panel de secuencia
    this.seqPanelVisible = false;
    // Visibilidad panel de ajustes
    this.settingsPanelVisible = false;
    // Auto-play (Semana 9)
    this.autoPlayTimer = null;
    this.autoPlayProgressRaf = null;
    this.autoPlayStartTime = 0;
    // Persistencia (Semana 11)
    this.activeProjectId = null;
    this.activeProjectName = 'Sin nombre';
    this.autoSaveTimer = null;
    this.editorShell = null; // referencia al shell del editor para ocultarlo en Home
  }

  mount() {
    this.root.innerHTML = '';

    // Detectar proyecto activo al iniciar (Semana 11)
    this.activeProjectId = storage.getActiveProjectId();
    const activeJSON = this.activeProjectId ? storage.loadProject(this.activeProjectId) : null;
    const hasActiveProject = !!this.activeProjectId && !!activeJSON;

    // Si hay proyecto activo, cargarlo y abrir el editor; si no, ir a Home
    if (hasActiveProject) {
      const meta = storage.listProjects().find(p => p.id === this.activeProjectId);
      this.activeProjectName = meta?.name || 'Sin nombre';
      this._mountEditor({ loadFromJSON: activeJSON, projectName: this.activeProjectName });
    } else {
      this._mountHome();
    }
  }

  /** Añade un separador visual entre grupos de botones del topbar. */
  _addTopbarSep(topbar) {
    const sep = document.createElement('div');
    sep.className = 'app-topbar__sep';
    topbar.appendChild(sep);
  }

  /* ============================================================
     Pantalla Home (Semana 11)
     ============================================================ */
  _mountHome() {
    this.screen = 'home';
    appState.screen = 'home';

    this.homeScreen = HomeScreen({
      onOpenProject: (id) => this._openProject(id),
      onNewProject: () => this._newProject(),
      onImportJSON: () => this._importJSON(),
      onLoadDemo: (demoId) => this._loadDemo(demoId)
    });
    this.root.innerHTML = '';
    this.root.appendChild(this.homeScreen);
    this.homeScreen.refresh();
  }

  /** Crea un proyecto nuevo (vacío) y abre el editor con él. */
  _newProject() {
    const modal = promptModal({
      title: 'Nuevo proyecto',
      value: '',
      placeholder: 'Nombre del proyecto',
      acceptLabel: 'Crear',
      onAccept: (name) => {
        const { id, json } = storage.createProject(name);
        storage.setActiveProjectId(id);
        this.activeProjectId = id;
        this.activeProjectName = name;
        this.root.innerHTML = '';
        this.homeScreen = null;
        this._mountEditorWithJSON(json, name);
        // Toast de guía (FASE 4)
        setTimeout(() => {
          showToast({
            text: 'Proyecto creado. Pulsa "Secuencia" → "+ Añadir diapositiva" para empezar.',
            type: 'info',
            duration: 5000,
            iconName: 'plus'
          });
          // Abrir panel de secuencia automáticamente
          this._toggleSequencePanel();
        }, 1500);
      }
    });
    document.body.appendChild(modal);
    setTimeout(() => {
      const input = modal.querySelector('input');
      if (input) input.focus();
    }, 50);
  }

  /** Carga una demo desde Home y crea un proyecto nuevo con ella. */
  _loadDemo(demoId) {
    const deck = getDemoDeck(demoId);
    if (!deck) {
      console.warn('[Diapo Studio] Demo no encontrada:', demoId);
      return;
    }
    // Encontrar el nombre de la demo
    const demoMeta = ['startup-pitch','masterclass-intro','checklist','roadmap','case-study',
      'comparativa','faq','onboarding','reporte-financiero','storytelling',
      'curso-5min','manifiesto','estado-proyecto','pitch-personal','resumen-ejecutivo',
      'demo-producto','lecciones','plan-marketing','retrospectiva','creativa'
    ].find(id => id === demoId);
    const name = 'Demo: ' + demoId.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
    // Crear un proyecto nuevo con el deck de la demo
    const { id } = storage.createProject(name);
    storage.saveProject(id, name, deck);
    storage.setActiveProjectId(id);
    this.activeProjectId = id;
    this.activeProjectName = name;
    // Limpiar el root y montar el editor con el deck de la demo
    this.root.innerHTML = '';
    this.homeScreen = null;
    this._mountEditor({ loadFromJSON: deck, projectName: name });
    // Toast de confirmación (FASE 4)
    setTimeout(() => {
      showToast({
        text: `Demo cargada: ${deck.deck.length} slides listos. Pulsa "Presentar" para verla en acción.`,
        type: 'success',
        duration: 5000,
        iconName: 'play'
      });
    }, 2000);
  }

  /** Abre un proyecto existente desde Home. */
  _openProject(id) {
    const json = storage.loadProject(id);
    if (!json) {
      const modal = confirmModal({
        title: 'Proyecto no disponible',
        body: 'No se pudo cargar el proyecto (puede estar corrupto o fue eliminado).',
        acceptLabel: 'Cerrar',
        showCancel: false
      });
      document.body.appendChild(modal);
      return;
    }
    storage.setActiveProjectId(id);
    this.activeProjectId = id;
    const meta = storage.listProjects().find(p => p.id === id);
    this.activeProjectName = meta?.name || 'Sin nombre';
    // Limpiar el root antes de montar el editor (eliminar HomeScreen)
    this.root.innerHTML = '';
    this.homeScreen = null;
    this._mountEditorWithJSON(json, this.activeProjectName);
  }

  /* ============================================================
     Pantalla Editor (montaje completo)
     ============================================================ */
  _mountEditorWithJSON(projectJSON, projectName) {
    // Crear el editor como antes, pero cargando el deck del JSON en vez de
    // los 4 slides demo por defecto.
    this._mountEditor({ loadFromJSON: projectJSON, projectName });
  }

  _mountEditor(opts = {}) {
    this.screen = 'editor';
    appState.screen = 'editor';

    const shell = document.createElement('div');
    shell.className = 'app-shell';
    this.editorShell = shell;

    // Topbar
    const topbar = document.createElement('header');
    topbar.className = 'app-topbar';
    topbar.innerHTML = '<div class="app-topbar__brand">Diapo <span>Studio</span></div>';
    topbar.appendChild(Badge({ text: 'Semana 12', tone: 'accent' }));

    // ProjectSelector (Semana 11)
    this.projectSelector = ProjectSelector({
      activeId: this.activeProjectId,
      onHome: () => this._goHome(),
      onNew: () => this._newProject(),
      onOpen: (id) => this._switchProject(id),
      onRename: () => this._renameActiveProject(),
      onDelete: () => this._deleteActiveProject()
    });
    topbar.appendChild(this.projectSelector);

    // SaveIndicator (Semana 12)
    this.saveIndicator = SaveIndicator({ state: 'idle' });
    topbar.appendChild(this.saveIndicator);

    // --- Separador 1: proyecto vs acciones ---
    this._addTopbarSep(topbar);

    // Botones de exportar / importar JSON (Semana 6)
    const exportBtn = Button({
      label: 'Exportar',
      variant: 'ghost',
      size: 'sm',
      title: 'Exportar el proyecto a un archivo JSON',
      onClick: () => this._exportJSON()
    });
    topbar.appendChild(exportBtn);

    const importBtn = Button({
      label: 'Importar',
      variant: 'ghost',
      size: 'sm',
      title: 'Importar un proyecto desde un archivo JSON',
      onClick: () => this._importJSON()
    });
    topbar.appendChild(importBtn);

    // --- Separador 2: archivos vs presentación ---
    this._addTopbarSep(topbar);

    // Botón Presentar (Semana 7)
    topbar.appendChild(Button({
      label: 'Presentar',
      variant: 'primary',
      size: 'sm',
      title: 'Iniciar modo presentación (←/→ para navegar, P para auto-play, Esc para salir)',
      onClick: () => this._enterPresentation()
    }));

    // --- Separador 3: presentación vs paneles ---
    this._addTopbarSep(topbar);

    // Botón Secuencia (Semana 8) — toggle del panel lateral
    topbar.appendChild(Button({
      label: 'Secuencia',
      variant: 'ghost',
      size: 'sm',
      title: 'Mostrar/ocultar el panel de secuencia de diapositivas',
      onClick: () => this._toggleSequencePanel()
    }));

    // Botón Ajustes (Semana 10) — toggle del panel de ajustes de presentación
    topbar.appendChild(Button({
      label: 'Ajustes',
      variant: 'ghost',
      size: 'sm',
      onClick: () => this._toggleSettingsPanel()
    }));

    topbar.appendChild(Button({
      label: 'Galería de componentes',
      variant: 'ghost',
      size: 'sm',
      onClick: () => location.href = '/gallery.html'
    }));
    shell.appendChild(topbar);

    // Main — escena 3D
    const main = document.createElement('main');
    main.className = 'app-main';

    // HUD superior izquierda: título de la semana
    const hudTL = document.createElement('div');
    hudTL.className = 'hud hud--tl editor-only';
    hudTL.innerHTML = `<strong>Semana 12</strong> · Pulido + release 1.0.0<br>
                       Modales · indicador guardado · iconos nuevos · troika`;

    // HUD debajo del título (izquierda): posición de cámara EN VIVO
    const hudCam = document.createElement('div');
    hudCam.className = 'hud editor-only';
    hudCam.id = 'camera-hud';
    hudCam.style.cssText = 'top:90px;left:var(--space-3);';
    hudCam.innerHTML = `
      <strong>Cámara (en vivo)</strong><br>
      <span class="cam-pos">
        x <strong class="cx">—</strong> ·
        y <strong class="cy">—</strong> ·
        z <strong class="cz">—</strong>
      </span><br>
      <span style="font-size:10px;color:var(--color-text-dim)">
        target x <strong class="tx">—</strong> · y <strong class="ty">—</strong> · z <strong class="tz">—</strong>
      </span>`;
    this.camHud = hudCam;

    // HUD inferior izquierda: controles
    const hudBL = document.createElement('div');
    hudBL.className = 'hud hud--bl editor-only';
    hudBL.innerHTML = `<kbd>WASD</kbd> mover · <kbd>Q/E</kbd> subir/bajar · <kbd>+/-</kbd> zoom · <kbd>1-4</kbd> vistas · <kbd>Clic</kbd> encuadra · <kbd>Doble clic</kbd> edita`;

    // HUD inferior derecha: versión
    const hudBR = document.createElement('div');
    hudBR.className = 'hud hud--br editor-only';
    hudBR.innerHTML = `Diapo Studio · Demo 1.0.0`;

    main.appendChild(hudTL);
    main.appendChild(hudCam);
    main.appendChild(hudBL);
    main.appendChild(hudBR);

    // ZoomControl — molécula Semana 3 (centro inferior)
    const zoomWrap = document.createElement('div');
    zoomWrap.className = 'hud hud--bc zoom-control-wrap editor-only';
    zoomWrap.appendChild(ZoomControl({
      percent: 100,
      onZoomIn:  () => this.scene3d.zoomIn(),
      onZoomOut: () => this.scene3d.zoomOut(),
      onReset:   () => this.scene3d.zoomReset()
    }));
    main.appendChild(zoomWrap);
    this.zoomCtl = zoomWrap.querySelector('.zoom-control');

    // HUD de presentación (oculto por defecto)
    this.presentationHud = this._buildPresentationHud();
    this.presentationHud.style.display = 'none';
    main.appendChild(this.presentationHud);

    // Guardar referencias de elementos editor-only para ocultarlos en presentación
    this.editorHudElements = [hudTL, hudCam, hudBL, hudBR, zoomWrap];

    shell.appendChild(main);
    this.root.appendChild(shell);

    // Init 3D
    this.scene3d = new Scene3D(main);

    // Cargar deck desde el JSON del proyecto (Semana 11), o crear 4 slides demo
    // si no hay JSON (proyecto nuevo o primera vez).
    if (opts.loadFromJSON) {
      const result = deserializeFromString(this.scene3d, JSON.stringify(opts.loadFromJSON));
      this.sequence = this._sanitizeSequence(result.sequence);
      if (result.presentation) {
        appState.presentation = { ...appState.presentation, ...result.presentation };
      }
      this.activeProjectName = opts.projectName || 'Sin nombre';
    } else {
      // Sin proyecto activo: crear los 4 slides demo y guardarlos como
      // proyecto "Demo Diapo Studio" automáticamente para no perder trabajo.
      this.scene3d.addSlideNode({
        id: 'slide-1',
        name: 'Núcleo del Sistema',
        template: 'title+subtitle',
        title: 'Núcleo del Sistema',
        subtitle: 'La propuesta central que vertebra toda la presentación.',
        position: { x: -6, y: 1.5, z: 3 },
        rotationY: 15,
        color: '#7c9cff'
      });
      this.scene3d.addSlideNode({
        id: 'slide-2',
        name: 'Visión Estratégica',
        template: 'title+paragraph',
        title: 'Visión Estratégica',
        paragraph: 'En los próximos 12 meses queremos consolidar el producto, abrir la beta a 50 equipos y publicar el primer caso de éxito medible.',
        position: { x: 6, y: 1.5, z: -3 },
        rotationY: -15,
        color: '#ff7c9c'
      });
      this.scene3d.addSlideNode({
        id: 'slide-3',
        name: 'Puntos Clave',
        template: 'title+list',
        title: 'Puntos clave',
        item1: 'Cuatro plantillas de contenido',
        item2: 'Edición bidireccional panel ↔ escena',
        item3: 'Serialización a JSON',
        position: { x: -2, y: 1.5, z: -5 },
        rotationY: 0,
        color: '#3fb950'
      });
      this.scene3d.addSlideNode({
        id: 'slide-4',
        name: 'Portada',
        template: 'title',
        title: 'Diapo Studio',
        position: { x: 4, y: 1.5, z: 5 },
        rotationY: -25,
        color: '#d29922'
      });
      // Si no hay proyecto activo, crear uno automáticamente llamado "Demo Diapo Studio"
      if (!this.activeProjectId) {
        const { id } = storage.createProject('Demo Diapo Studio');
        storage.setActiveProjectId(id);
        this.activeProjectId = id;
        this.activeProjectName = 'Demo Diapo Studio';
      }
      this.sequence = defaultSequence(this.scene3d);
    }
    this.currentSlideIndex = 0;

    // Sincronizar appState.deck al inicio
    this._syncAppStateFromScene();

    // Organismo PropertiesPanel
    this.propsPanel = PropertiesPanel({
      onPropCommit: (prop, value) => this._handlePropCommit(prop, value),
      onClose: () => this.scene3d.clearSelection(),
      onEditContent: () => {
        if (this.selectedId) this.scene3d.enableInlineEdit(this.selectedId);
      }
    });
    this.propsPanel.classList.add('editor-only');
    main.appendChild(this.propsPanel);

    // Organismo SequencePanel (Semana 8) — oculto por defecto
    this.seqPanel = SequencePanel({
      onReorder: (newOrder) => this._handleReorder(newOrder),
      onRemove: (id) => this._handleRemoveFromSequence(id),
      onSelect: (id) => this._handleSelectFromSequence(id),
      onAdd: () => this._handleAddSlide(),
      onClose: () => this._toggleSequencePanel()
    });
    this.seqPanel.style.display = 'none';
    this.seqPanel.classList.add('editor-only');
    main.appendChild(this.seqPanel);

    // Organismo PresentationSettings (Semana 10) — oculto por defecto
    this.settingsPanel = PresentationSettings({
      onChange: (key, value) => this._handleSettingsChange(key, value),
      onClose: () => this._toggleSettingsPanel()
    });
    this.settingsPanel.style.display = 'none';
    this.settingsPanel.classList.add('editor-only');
    // Cargar configuración inicial
    this.settingsPanel.setSettings({
      autoPlayInterval: appState.presentation.autoPlayInterval,
      loop: appState.presentation.loop,
      autoPlayOnEnter: appState.presentation.autoPlayOnEnter,
      fadeTransition: appState.presentation.fadeTransition
    });
    main.appendChild(this.settingsPanel);

    // Selección → panel
    this.scene3d.onNodeSelect((nodeData) => {
      if (this.mode === 'presentation') return; // en modo presentación ignoramos selección
      if (nodeData) {
        this.selectedId = nodeData.id;
        appState.selection = [nodeData.id];
        this.propsPanel.setNode(nodeData);
        // Sincronizar active en el panel de secuencia (solo si es un slide)
        const isSlide = this.scene3d.nodes.get(nodeData.id)?.kind === 'slide';
        if (this.seqPanelVisible && isSlide) {
          this.seqPanel.setActive(nodeData.id);
        }
        eventBus.emit('selection:change', appState.selection);
      } else {
        this.selectedId = null;
        appState.selection = [];
        this.propsPanel.clear();
        if (this.seqPanelVisible) this.seqPanel.setActive(null);
        eventBus.emit('selection:change', appState.selection);
      }
    });

    // Sincronización HUD de cámara en vivo
    const updateCamHud = (camera, target) => {
      const p = camera.position;
      if (this.camHud && this.camHud.isConnected) {
        this.camHud.querySelector('.cx').textContent = p.x.toFixed(2);
        this.camHud.querySelector('.cy').textContent = p.y.toFixed(2);
        this.camHud.querySelector('.cz').textContent = p.z.toFixed(2);
        this.camHud.querySelector('.tx').textContent = target.x.toFixed(2);
        this.camHud.querySelector('.ty').textContent = target.y.toFixed(2);
        this.camHud.querySelector('.tz').textContent = target.z.toFixed(2);
      }
      appState.camera = { x: p.x, y: p.y, z: p.z, target: { x: target.x, y: target.y, z: target.z } };
      if (this.zoomCtl) this.zoomCtl.setPercent(this.scene3d.zoomPercent());
    };
    this.scene3d.onCameraChange(updateCamHud);
    updateCamHud(this.scene3d.camera, this.scene3d.controls.target);
    this.scene3d.start();

    // Atajos de teclado
    this._onKey = (e) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' ||
                         document.activeElement?.isContentEditable;
      if (isEditable && e.key !== 'Escape') return;

      // Modo presentación
      if (this.mode === 'presentation') {
        if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
          e.preventDefault();
          this._nextSlide();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          this._prevSlide();
        } else if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this._toggleAutoPlay();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this._exitPresentation();
        }
        return;
      }

      // Modo editor
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        this.scene3d.zoomCameraKey(-1);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        this.scene3d.zoomCameraKey(1);
      } else if (e.key === '0') {
        e.preventDefault();
        this.scene3d.flyToPreset('3/4');
      } else if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.scene3d.panCamera(0, 1);
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.scene3d.panCamera(0, -1);
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.scene3d.panCamera(-1, 0);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.scene3d.panCamera(1, 0);
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        this.scene3d.panCameraY(1);
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        this.scene3d.panCameraY(-1);
      } else if (e.key === '1') {
        e.preventDefault();
        this.scene3d.flyToPreset('front');
      } else if (e.key === '2') {
        e.preventDefault();
        this.scene3d.flyToPreset('top');
      } else if (e.key === '3') {
        e.preventDefault();
        this.scene3d.flyToPreset('side');
      } else if (e.key === '4') {
        e.preventDefault();
        this.scene3d.flyToPreset('3/4');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (this.selectedId && this.scene3d.isInlineEditing(this.selectedId)) {
          this.scene3d.disableInlineEdit(this.selectedId);
          const updated = this.scene3d.getNode(this.selectedId);
          if (updated) this.propsPanel.setNode(updated);
          this._syncAppStateFromScene();
        } else {
          this.scene3d.clearSelection();
        }
      }
    };
    window.addEventListener('keydown', this._onKey);
  }

  /* ============================================================
     Modo presentación — Semana 7
     ============================================================ */

  /** Construye el HUD de presentación: contador + botones ←/→ + play/pause + salir. */
  _buildPresentationHud() {
    const hud = document.createElement('div');
    hud.className = 'hud hud--bc presentation-hud';
    hud.setAttribute('aria-label', 'Modo presentación');

    // Botón anterior
    const prevBtn = Button({
      variant: 'icon', size: 'md', title: 'Anterior (←)',
      onClick: () => this._prevSlide()
    });
    prevBtn.appendChild(Icon({ name: 'prev', size: 'md' }));
    hud.appendChild(prevBtn);

    // Botón play/pause (Semana 9)
    const playBtn = Button({
      variant: 'icon', size: 'md', title: 'Reproducir / Pausar (P)',
      onClick: () => this._toggleAutoPlay()
    });
    playBtn.appendChild(Icon({ name: 'play', size: 'md' }));
    playBtn.classList.add('presentation-hud__play');
    hud.appendChild(playBtn);
    this.playBtn = playBtn;

    // Contador "1 / 4"
    const counter = document.createElement('span');
    counter.className = 'presentation-hud__counter';
    counter.textContent = '1 / 1';
    hud.appendChild(counter);

    // Botón siguiente
    const nextBtn = Button({
      variant: 'icon', size: 'md', title: 'Siguiente (→)',
      onClick: () => this._nextSlide()
    });
    nextBtn.appendChild(Icon({ name: 'next', size: 'md' }));
    hud.appendChild(nextBtn);

    // Barra de progreso (Semana 9) — se llena durante el auto-play
    const progress = document.createElement('div');
    progress.className = 'presentation-hud__progress';
    const progressFill = document.createElement('div');
    progressFill.className = 'presentation-hud__progress-fill';
    progress.appendChild(progressFill);
    hud.appendChild(progress);
    this.progressFill = progressFill;

    // Botón salir
    const exitBtn = Button({
      variant: 'ghost', size: 'sm', title: 'Salir (Esc)',
      onClick: () => this._exitPresentation()
    });
    exitBtn.textContent = 'Salir';
    hud.appendChild(exitBtn);

    hud.querySelector('span.presentation-hud__counter');
    return hud;
  }

  _enterPresentation() {
    if (this.mode === 'presentation') return;
    // Refrescar secuencia por si el deck cambió (import / edición)
    // Conserva la secuencia personalizada del usuario si la había
    this.sequence = this._sanitizeSequence(this.sequence);
    if (!this.sequence.length) {
      alert('No hay diapositivas en la secuencia para presentar.');
      return;
    }

    this.mode = 'presentation';
    appState.screen = 'presentation';

    // Guardar estado de cámara para restaurarlo al salir
    this.savedCameraState = this.scene3d.cameraEngine.getState();

    // Ocultar elementos editor-only (incluye el panel de secuencia)
    this.editorHudElements.forEach(el => { el.style.display = 'none'; });
    if (this.propsPanel) this.propsPanel.style.display = 'none';
    if (this.seqPanel) this.seqPanel.style.display = 'none';
    if (this.settingsPanel) this.settingsPanel.style.display = 'none';

    // Deseleccionar todo
    this.scene3d.clearSelection();
    this.scene3d.cancelCameraFly();
    // Ocultar referencias espaciales (grid + ejes + labels) durante la presentación
    this.scene3d.hideSpatialReferences();

    // Mostrar HUD de presentación
    this.currentSlideIndex = 0;
    this._updatePresentationHud();
    this.presentationHud.style.display = '';

    // Volar al primer slide
    this._flyToCurrentSlide(1400);

    // Si autoPlayOnEnter, iniciar auto-play tras el vuelo inicial (Semana 10)
    if (appState.presentation.autoPlayOnEnter) {
      // Esperar a que termine el vuelo (1400ms + 200ms de margen) y luego arrancar
      setTimeout(() => {
        // Solo si todavía estamos en modo presentación (no salió)
        if (this.mode === 'presentation' && !appState.presentation.autoPlay) {
          this._startAutoPlay();
        }
      }, 1600);
    }

    eventBus.emit('mode:change', 'presentation');
  }

  _exitPresentation() {
    if (this.mode !== 'presentation') return;
    this.mode = 'editor';
    appState.screen = 'editor';

    // Detener auto-play (Semana 9)
    this._stopAutoPlay();
    // Limpiar slide activo
    this.scene3d.clearActiveSlide();
    // Restaurar referencias espaciales (grid + ejes + labels)
    this.scene3d.showSpatialReferences();

    // Cancelar cualquier vuelo en curso
    this.scene3d.cancelCameraFly();

    // Ocultar HUD de presentación
    this.presentationHud.style.display = 'none';

    // Restaurar elementos editor-only
    this.editorHudElements.forEach(el => { el.style.display = ''; });
    if (this.propsPanel) this.propsPanel.style.display = '';
    // Restaurar el panel de secuencia solo si estaba visible antes
    if (this.seqPanel && this.seqPanelVisible) this.seqPanel.style.display = '';
    // Restaurar el panel de ajustes solo si estaba visible antes
    if (this.settingsPanel && this.settingsPanelVisible) this.settingsPanel.style.display = '';

    // Restaurar cámara al estado guardado
    if (this.savedCameraState) {
      this.scene3d.cameraEngine.flyTo(this.savedCameraState, 1000);
    }

    eventBus.emit('mode:change', 'editor');
  }

  _nextSlide() {
    if (this.currentSlideIndex < this.sequence.length - 1) {
      this.currentSlideIndex++;
      this._flyToCurrentSlide(1000);
      this._updatePresentationHud();
    }
  }

  _prevSlide() {
    if (this.currentSlideIndex > 0) {
      this.currentSlideIndex--;
      this._flyToCurrentSlide(1000);
      this._updatePresentationHud();
    }
  }

  _flyToCurrentSlide(durationMs) {
    const id = this.sequence[this.currentSlideIndex];
    if (!id) return;
    // Resaltar el slide activo (Semana 9) — solo si fadeTransition está activo (Semana 10)
    if (appState.presentation.fadeTransition) {
      this.scene3d.setActiveSlide(id);
    } else {
      this.scene3d.clearActiveSlide();
    }
    this.scene3d.flyToSlide(id, durationMs);
    // Si auto-play está activo, reiniciar el timer al cambiar de slide
    if (appState.presentation.autoPlay) {
      this._startAutoPlayTimer();
    }
  }

  _updatePresentationHud() {
    const counter = this.presentationHud.querySelector('.presentation-hud__counter');
    if (counter) {
      const total = this.sequence.length;
      const i = this.currentSlideIndex + 1;
      counter.textContent = `${i} / ${total}`;
    }
  }

  /* ============================================================
     Auto-play — Semana 9
     Reproducción automática con tiempo configurable entre slides.
     El progreso se muestra en la barra del HUD.
     ============================================================ */

  /** Alterna entre play y pause. */
  _toggleAutoPlay() {
    if (this.mode !== 'presentation') return;
    if (appState.presentation.autoPlay) {
      this._stopAutoPlay();
    } else {
      this._startAutoPlay();
    }
  }

  /** Inicia la reproducción automática. */
  _startAutoPlay() {
    appState.presentation.autoPlay = true;
    this.presentationHud.classList.add('presentation-hud--playing');
    // Cambiar el icono del botón a pause
    if (this.playBtn) {
      this.playBtn.innerHTML = '';
      this.playBtn.appendChild(Icon({ name: 'pause', size: 'md' }));
    }
    this._startAutoPlayTimer();
    eventBus.emit('autoplay:change', true);
  }

  /** Detiene la reproducción automática. */
  _stopAutoPlay() {
    appState.presentation.autoPlay = false;
    this.presentationHud.classList.remove('presentation-hud--playing');
    if (this.autoPlayTimer) {
      clearTimeout(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
    if (this.autoPlayProgressRaf) {
      cancelAnimationFrame(this.autoPlayProgressRaf);
      this.autoPlayProgressRaf = null;
    }
    // Resetear barra de progreso
    if (this.progressFill) {
      this.progressFill.style.width = '0%';
    }
    // Cambiar el icono del botón a play
    if (this.playBtn) {
      this.playBtn.innerHTML = '';
      this.playBtn.appendChild(Icon({ name: 'play', size: 'md' }));
    }
    eventBus.emit('autoplay:change', false);
  }

  /** Inicia el timer del slide actual (auto-play). Cancela el anterior. */
  _startAutoPlayTimer() {
    if (this.autoPlayTimer) clearTimeout(this.autoPlayTimer);
    if (this.autoPlayProgressRaf) cancelAnimationFrame(this.autoPlayProgressRaf);

    const interval = appState.presentation.autoPlayInterval;
    this.autoPlayStartTime = performance.now();

    // Animar la barra de progreso con requestAnimationFrame
    const tick = () => {
      if (!appState.presentation.autoPlay) return;
      const elapsed = performance.now() - this.autoPlayStartTime;
      const pct = Math.min(100, (elapsed / interval) * 100);
      if (this.progressFill) {
        this.progressFill.style.width = pct + '%';
      }
      if (elapsed < interval) {
        this.autoPlayProgressRaf = requestAnimationFrame(tick);
      }
    };
    this.autoPlayProgressRaf = requestAnimationFrame(tick);

    // Timer que avanza al siguiente slide
    this.autoPlayTimer = setTimeout(() => {
      // Si es el último slide:
      //   - con loop=true → volver al primero (Semana 10)
      //   - con loop=false → detener auto-play (comportamiento Semana 9)
      if (this.currentSlideIndex >= this.sequence.length - 1) {
        if (appState.presentation.loop) {
          this.currentSlideIndex = 0;
          this._flyToCurrentSlide(1000);
          this._updatePresentationHud();
        } else {
          this._stopAutoPlay();
        }
      } else {
        this._nextSlide();
      }
    }, interval);
  }

  /* ============================================================
     Panel de secuencia — Semana 8
     ============================================================ */

  /** Muestra/oculta el panel de secuencia. */
  _toggleSequencePanel() {
    if (this.mode === 'presentation') return; // no toggle en modo presentación
    this.seqPanelVisible = !this.seqPanelVisible;
    if (this.seqPanel) {
      this.seqPanel.style.display = this.seqPanelVisible ? '' : 'none';
      if (this.seqPanelVisible) this._refreshSequencePanel();
    }
  }

  /** Reconstruye la lista de slides que se pasa al SequencePanel. */
  _refreshSequencePanel() {
    if (!this.seqPanel) return;
    const slides = this.sequence.map(id => {
      const n = this.scene3d.nodes.get(id);
      if (!n) return null;
      return {
        id: n.data.id,
        name: n.data.name,
        template: n.data.template,
        color: n.data.color
      };
    }).filter(Boolean);
    this.seqPanel.setSlides(slides, this.selectedId);
  }

  /** Sanitiza la secuencia: solo IDs de slide que existen. */
  _sanitizeSequence(seq) {
    if (!Array.isArray(seq) || !seq.length) {
      return defaultSequence(this.scene3d);
    }
    const valid = seq.filter(id => {
      const n = this.scene3d.nodes.get(id);
      return n && n.kind === 'slide';
    });
    // Añadir slides nuevos que no están en la secuencia
    const allSlideIds = Array.from(this.scene3d.nodes.entries())
      .filter(([_, n]) => n.kind === 'slide')
      .map(([id]) => id);
    const missing = allSlideIds.filter(id => !valid.includes(id));
    return [...valid, ...missing];
  }

  /** Reordenar la secuencia (callback del SequencePanel). */
  _handleReorder(newOrder) {
    this.sequence = this._sanitizeSequence(newOrder);
    appState.sequence = this.sequence;
    this._refreshSequencePanel();
    eventBus.emit('sequence:change', this.sequence);
  }

  /** Eliminar un slide de la secuencia (no de la escena). */
  _handleRemoveFromSequence(id) {
    this.sequence = this.sequence.filter(x => x !== id);
    appState.sequence = this.sequence;
    this._refreshSequencePanel();
    eventBus.emit('sequence:change', this.sequence);
  }

  /** Al hacer clic en un item del SequencePanel, seleccionar ese slide. */
  _handleSelectFromSequence(id) {
    this.scene3d.selectNode(id);
    // Volar a él para verlo
    this.scene3d.flyToSlide(id, 800);
  }

  /** Añadir una nueva diapositiva a la escena y a la secuencia. */
  _handleAddSlide() {
    const id = 'slide-' + (this.scene3d.nodes.size + 1) + '-' + Date.now().toString(36);
    // Posición: cerca del origen, ligeramente desplazada para no tapar otros
    const offset = (this.scene3d.nodes.size % 6) * 0.7;
    this.scene3d.addSlideNode({
      id,
      name: 'Nueva diapositiva',
      template: 'title+subtitle',
      title: 'Nueva diapositiva',
      subtitle: 'Doble clic para editar el contenido.',
      position: { x: offset, y: 1.5, z: -8 },
      rotationY: 0,
      color: '#7c9cff'
    });
    this.sequence.push(id);
    appState.sequence = this.sequence;
    this._refreshSequencePanel();
    this._syncAppStateFromScene();
    // Seleccionar el nuevo slide
    this.scene3d.selectNode(id);
    eventBus.emit('sequence:change', this.sequence);
  }

  /* ============================================================
     Panel de ajustes de presentación — Semana 10
     ============================================================ */

  /** Muestra/oculta el panel de ajustes. */
  _toggleSettingsPanel() {
    if (this.mode === 'presentation') return;
    this.settingsPanelVisible = !this.settingsPanelVisible;
    if (this.settingsPanel) {
      this.settingsPanel.style.display = this.settingsPanelVisible ? '' : 'none';
      if (this.settingsPanelVisible) {
        // Refrescar los controles con el estado actual
        this.settingsPanel.setSettings({
          autoPlayInterval: appState.presentation.autoPlayInterval,
          loop: appState.presentation.loop,
          autoPlayOnEnter: appState.presentation.autoPlayOnEnter,
          fadeTransition: appState.presentation.fadeTransition
        });
      }
    }
  }

  /** Aplica un cambio de ajuste al estado. */
  _handleSettingsChange(key, value) {
    appState.presentation[key] = value;
    eventBus.emit('settings:change', { key, value });
    // Si cambia fadeTransition en medio de presentación, aplicar inmediatamente
    if (this.mode === 'presentation' && key === 'fadeTransition') {
      const id = this.sequence[this.currentSlideIndex];
      if (value) this.scene3d.setActiveSlide(id);
      else this.scene3d.clearActiveSlide();
    }
    // Auto-save (Semana 11)
    this._syncAppStateFromScene();
  }

  /* ============================================================
     Operaciones de proyecto (Semana 11)
     ============================================================ */

  /** Vuelve a la pantalla Home (guardando el proyecto actual). */
  _goHome() {
    this._saveNow();
    // Destruir el editor actual
    this.scene3d?.destroy();
    this.scene3d = null;
    this.root.innerHTML = '';
    this._mountHome();
  }

  /** Cambia a otro proyecto desde el dropdown del topbar. */
  _switchProject(id) {
    if (id === this.activeProjectId) return;
    this._saveNow();
    const json = storage.loadProject(id);
    if (!json) {
      const modal = confirmModal({
        title: 'Proyecto no disponible',
        body: 'No se pudo cargar el proyecto.',
        acceptLabel: 'Cerrar',
        showCancel: false
      });
      document.body.appendChild(modal);
      return;
    }
    storage.setActiveProjectId(id);
    this.activeProjectId = id;
    const meta = storage.listProjects().find(p => p.id === id);
    this.activeProjectName = meta?.name || 'Sin nombre';
    // Destruir el editor actual y montar de nuevo con el nuevo JSON
    this.scene3d?.destroy();
    this.scene3d = null;
    this.root.innerHTML = '';
    this._mountEditor({ loadFromJSON: json, projectName: this.activeProjectName });
  }

  /** Renombra el proyecto activo. */
  _renameActiveProject() {
    if (!this.activeProjectId) return;
    const modal = promptModal({
      title: 'Renombrar proyecto',
      value: this.activeProjectName,
      placeholder: 'Nuevo nombre',
      acceptLabel: 'Guardar',
      onAccept: (newName) => {
        storage.renameProject(this.activeProjectId, newName);
        this.activeProjectName = newName;
        if (this.projectSelector) this.projectSelector.refresh();
      }
    });
    document.body.appendChild(modal);
    setTimeout(() => modal.querySelector('input')?.focus(), 50);
  }

  /** Elimina el proyecto activo y vuelve a Home. */
  _deleteActiveProject() {
    if (!this.activeProjectId) return;
    const modal = confirmModal({
      title: 'Eliminar proyecto',
      body: `¿Eliminar el proyecto "${this.activeProjectName}"? Esta acción no se puede deshacer.`,
      acceptLabel: 'Eliminar',
      destructive: true,
      onAccept: () => {
        storage.deleteProject(this.activeProjectId);
        this.activeProjectId = null;
        this.activeProjectName = 'Sin nombre';
        storage.setActiveProjectId(null);
        // Volver a Home
        this.scene3d?.destroy();
        this.scene3d = null;
        this.root.innerHTML = '';
        this._mountHome();
      }
    });
    document.body.appendChild(modal);
  }

  /* ============================================================
     Helpers de serialización y estado (Semana 6)
     ============================================================ */

  /** Sincroniza appState.deck con el estado actual de la escena. */
  _syncAppStateFromScene() {
    const json = serializeToString(this.scene3d, this.sequence, appState.presentation);
    const parsed = JSON.parse(json);
    appState.deck = parsed.deck;
    appState.sequence = parsed.sequence;
    appState.camera = parsed.camera;
    if (parsed.presentation) appState.presentation = { ...appState.presentation, ...parsed.presentation };
    eventBus.emit('deck:change', appState.deck);
    // Auto-save al proyecto activo (Semana 11) — debounced 300ms
    this._scheduleAutoSave(json);
  }

  /** Programa un auto-save debounced (300ms). Cancela el anterior. */
  _scheduleAutoSave(json) {
    if (!this.activeProjectId) return;
    if (this.autoSaveTimer) clearTimeout(this.autoSaveTimer);
    if (this.saveIndicator) this.saveIndicator.setState('saving');
    this.autoSaveTimer = setTimeout(() => {
      const ok = storage.saveProject(this.activeProjectId, this.activeProjectName, JSON.parse(json));
      if (this.saveIndicator) this.saveIndicator.setState(ok ? 'saved' : 'idle');
      if (!ok) console.warn('[Diapo Studio] Auto-save falló (¿cuota excedida?)');
      // Refrescar el selector de proyectos para actualizar el "updatedAt"
      if (this.projectSelector) this.projectSelector.refresh();
    }, 300);
  }

  /** Guarda el proyecto inmediatamente (sin debounce). Útil antes de salir. */
  _saveNow() {
    if (!this.activeProjectId) return;
    const json = serializeToString(this.scene3d, this.sequence, appState.presentation);
    const ok = storage.saveProject(this.activeProjectId, this.activeProjectName, JSON.parse(json));
    if (this.saveIndicator) this.saveIndicator.setState(ok ? 'saved' : 'idle');
    if (this.projectSelector) this.projectSelector.refresh();
  }

  /** Aplica un cambio de propiedad del nodo seleccionado al motor. */
  _handlePropCommit(prop, value) {
    if (!this.selectedId) return;
    this.scene3d.updateNodeProp(this.selectedId, prop, value);
    const updated = this.scene3d.getNode(this.selectedId);
    if (updated) this.propsPanel.setNode(updated);
    this._syncAppStateFromScene();
  }

  /** Exporta el deck actual a un archivo JSON descargable. */
  _exportJSON() {
    const json = serializeToString(this.scene3d, this.sequence, appState.presentation);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diapo-studio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /** Importa un archivo JSON y crea un NUEVO proyecto a partir de él. */
  _importJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          let parsed = JSON.parse(String(reader.result));
          // Validar (Semana 11)
          const validation = storage.validateProjectJSON(parsed);
          if (!validation.valid) {
            const modal = confirmModal({
              title: 'JSON inválido',
              body: 'El JSON no tiene la estructura esperada:\n' + validation.errors.join('\n'),
              acceptLabel: 'Cerrar',
              showCancel: false
            });
            document.body.appendChild(modal);
            return;
          }
          // Migrar (rellenar defaults si faltan sequence/presentation)
          parsed = storage.migrateProjectJSON(parsed);
          // Crear un nuevo proyecto con el nombre del archivo
          const baseName = file.name.replace(/\.json$/i, '');
          // Si estamos en Home, montar el editor directamente
          if (this.screen === 'home') {
            const { id } = storage.createProject(baseName);
            storage.saveProject(id, baseName, parsed);
            storage.setActiveProjectId(id);
            this.activeProjectId = id;
            this.activeProjectName = baseName;
            this._mountEditor({ loadFromJSON: parsed, projectName: baseName });
          } else {
            // Estamos en el editor: guardar el actual y crear uno nuevo
            this._saveNow();
            const { id } = storage.createProject(baseName);
            storage.saveProject(id, baseName, parsed);
            storage.setActiveProjectId(id);
            this.activeProjectId = id;
            this.activeProjectName = baseName;
            // Destruir y remontar con el nuevo JSON
            this.scene3d?.destroy();
            this.scene3d = null;
            this.root.innerHTML = '';
            this._mountEditor({ loadFromJSON: parsed, projectName: baseName });
          }
          console.log('[Diapo Studio] JSON importado como nuevo proyecto:', baseName);
        } catch (err) {
          console.error('[Diapo Studio] Error al importar:', err);
          alert('No se pudo importar el JSON: ' + err.message);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  destroy() {
    if (this._onKey) window.removeEventListener('keydown', this._onKey);
    // Guardar antes de destruir (Semana 11)
    this._saveNow();
    this.scene3d?.destroy();
    this.root.innerHTML = '';
  }
}
