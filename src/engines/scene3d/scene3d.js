/* ============================================================
   Engine: Scene 3D — Diapo Studio
   Escena tridimensional con grid, ejes etiquetados X/Y/Z,
   marcadores de plano y renderer WebGL.
   Usa THREE.js. No conoce la interfaz.
   Semana 2: referencias espaciales completas, sin cubo de prueba.
   Semana 5: CSS3DRenderer paralelo para diapositivas HTML editables.
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { getTemplate, templateIds } from '../../data/templates.js';
import { Camera } from '../camera/camera.js';
import { createTextMesh, disposeTextMesh } from './troika-text.js';
import './slide.css';

/* Etiqueta de texto como sprite (canvas → textura). Ligero, solo
   para referencias espaciales de la escena; no es el renderer de
   texto de contenido (esa decisión es CSS3DRenderer / troika). */
function makeTextSprite(text, color = '#8b949e', size = 64) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `bold ${size}px sans-serif`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 16;
  canvas.width = w;
  canvas.height = size + 16;
  const ctx2 = canvas.getContext('2d');
  ctx2.font = font;
  ctx2.fillStyle = color;
  ctx2.textBaseline = 'middle';
  ctx2.fillText(text, 8, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  const scale = 0.9;
  sprite.scale.set((canvas.width / canvas.height) * scale, scale, 1);
  return sprite;
}

export class Scene3D {
  constructor(container, options = {}) {
    this.container = container;
    this.width = container.clientWidth;
    this.height = container.clientHeight;

    // Escena
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(options.bgColor ?? 0x0a0e16);
    this.scene.fog = new THREE.Fog(0x0a0e16, 80, 200);

    // Cámara — PerspectiveCamera (la cámara se mueve, no las diapositivas)
    this.camera = new THREE.PerspectiveCamera(
      50,
      this.width / this.height,
      0.1,
      1000
    );
    this.camera.position.set(10, 7, 14);
    this.camera.lookAt(0, 0, 0);

    // Posición y target iniciales — referencia para reset y porcentaje de zoom (Semana 3)
    this._initialCameraPos = this.camera.position.clone();
    this._initialTarget = new THREE.Vector3(0, 0, 0);
    this._initialDistance = this.camera.position.distanceTo(this._initialTarget);

    // Renderer WebGL
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.classList.add('scene-canvas');

    // CSS3DRenderer — Semana 5: renderiza diapositivas HTML en el espacio 3D.
    // Capa superpuesta al canvas WebGL; pointer-events none salvo en planos
    // individuales cuando están en modo edición.
    this.css3dRenderer = new CSS3DRenderer();
    this.css3dRenderer.setSize(this.width, this.height);
    this.css3dRenderer.domElement.style.position = 'absolute';
    this.css3dRenderer.domElement.style.top = '0';
    this.css3dRenderer.domElement.style.left = '0';
    this.css3dRenderer.domElement.style.pointerEvents = 'none';
    this.css3dRenderer.domElement.classList.add('scene-css3d');
    container.appendChild(this.css3dRenderer.domElement);

    // Controles de órbita con límites
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.04;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 120;
    this.controls.maxPolarAngle = Math.PI * 0.95;

    // Referencias espaciales (Semana 2)
    this._addGrid();
    this._addAxes();
    this._addPlaneMarkers();

    // Luces base
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambient);
    const directional = new THREE.DirectionalLight(0xffffff, 0.6);
    directional.position.set(12, 20, 10);
    this.scene.add(directional);

    // Marcador de origen (punto de referencia 0,0,0)
    const originGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const originMat = new THREE.MeshBasicMaterial({ color: 0xe6edf3 });
    this.origin = new THREE.Mesh(originGeo, originMat);
    this.scene.add(this.origin);

    // Nodos seleccionables — Semana 4
    // Mapa id → { mesh, data }. data es el POJO que se pasa a PropertiesPanel.
    this.nodes = new Map();
    this._selectedId = null;
    this._onNodeSelect = null; // callback (nodeData|null) => void

    // Raycaster para pick por clic
    this._raycaster = new THREE.Raycaster();
    this._pointer = new THREE.Vector2();

    // Track del puntero para distinguir clic de arrastre (órbita)
    this._downPos = null;
    this._downTime = 0;
    const dom = this.renderer.domElement;
    this._onPointerDown = (e) => {
      this._downPos = { x: e.clientX, y: e.clientY };
      this._downTime = performance.now();
    };
    this._onPointerUp = (e) => {
      if (!this._downPos) return;
      const dx = e.clientX - this._downPos.x;
      const dy = e.clientY - this._downPos.y;
      const dist = Math.hypot(dx, dy);
      const dt = performance.now() - this._downTime;
      // Clic = desplazamiento < 5px y < 350ms
      if (dist < 5 && dt < 350) this._handlePick(e);
      this._downPos = null;
    };
    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointerup', this._onPointerUp);
    this._pickHandlers = [dom];

    // Resaltado de selección — contorno brillante
    this._selectionOutline = null;

    // Pick — detección de doble clic (Semana 5)
    this._lastPickId = null;
    this._lastPickTime = 0;

    // Slide activo en presentación (Semana 9)
    this._activeSlideId = null;

    // Motor de animación de cámara (Semana 7)
    this.cameraEngine = new Camera(this);

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);

    this._loop = this._loop.bind(this);
    this._running = false;
    this._onCameraChange = null; // callback para la UI (HUD en vivo)
    this.controls.addEventListener('change', () => {
      if (typeof this._onCameraChange === 'function') this._onCameraChange(this.camera, this.controls.target);
    });
  }

  _addGrid() {
    const size = 40, divisions = 40;
    const grid = new THREE.GridHelper(size, divisions, 0x7c9cff, 0x1a2333);
    grid.material.opacity = 0.35;
    grid.material.transparent = true;
    this.scene.add(grid);

    // Grid secundario más tenue, elevado ligeramente para profundidad
    const gridMinor = new THREE.GridHelper(size, divisions * 2, 0x141d2b, 0x141d2b);
    gridMinor.material.opacity = 0.18;
    gridMinor.material.transparent = true;
    gridMinor.position.y = -0.01;
    this.scene.add(gridMinor);
  }

  _addAxes() {
    // Ejes con colores estándar: X rojo, Y verde, Z azul
    const len = 8;
    const axes = new THREE.AxesHelper(len);
    this.scene.add(axes);

    // Etiquetas X / Y / Z en los extremos
    const xLabel = makeTextSprite('X', '#f85149');
    xLabel.position.set(len + 0.5, 0, 0);
    this.scene.add(xLabel);

    const yLabel = makeTextSprite('Y', '#3fb950');
    yLabel.position.set(0, len + 0.5, 0);
    this.scene.add(yLabel);

    const zLabel = makeTextSprite('Z', '#58a6ff');
    zLabel.position.set(0, 0, len + 0.5);
    this.scene.add(zLabel);

    // Origen
    const oLabel = makeTextSprite('0,0,0', '#6e7681', 48);
    oLabel.position.set(0.5, 0.45, 0.5);
    oLabel.scale.multiplyScalar(0.7);
    this.scene.add(oLabel);
  }

  _addPlaneMarkers() {
    // Marcadores cada 5 unidades en el plano XZ para percepción de escala
    const mat = new THREE.MeshBasicMaterial({ color: 0x30363d });
    const marks = [];
    for (let i = -20; i <= 20; i += 5) {
      if (i === 0) continue;
      marks.push([i, 0], [0, i]);
    }
    marks.forEach(([x, z]) => {
      const geo = new THREE.CircleGeometry(0.06, 12);
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.005, z);
      this.scene.add(m);
    });

    // Etiquetas de coordenadas en los marcadores cardinales
    [[10, 0, 'x=10'], [-10, 0, 'x=-10'], [0, 10, 'z=10'], [0, -10, 'z=-10']].forEach(([x, z, t]) => {
      const lbl = makeTextSprite(t, '#6e7681', 40);
      lbl.position.set(x + 0.4, 0.3, z + 0.4);
      lbl.scale.multiplyScalar(0.75);
      this.scene.add(lbl);
    });
  }

  /** Registra callback para la UI cuando la cámara cambia (HUD en vivo). */
  onCameraChange(cb) {
    this._onCameraChange = cb;
  }

  /* ---- API de zoom — Semana 3 ----
     Todos los métodos mueven la cámara a lo largo de la línea que une
     target → cámara, escalando la distancia por un factor y respetando
     los límites de OrbitControls. La cámara sigue mirando al target. */

  /** Acercar: reduce la distancia cámara–target en 15%. */
  zoomIn(factor = 0.85) {
    const pos = this.camera.position;
    const t = this.controls.target;
    const dir = pos.clone().sub(t);
    const curDist = dir.length();
    const newDist = Math.max(curDist * factor, this.controls.minDistance);
    dir.normalize().multiplyScalar(newDist);
    pos.copy(t).add(dir);
    this.controls.update();
    this._notifyCameraChange();
  }

  /** Alejar: aumenta la distancia cámara–target en 15%. */
  zoomOut(factor = 1.15) {
    const pos = this.camera.position;
    const t = this.controls.target;
    const dir = pos.clone().sub(t);
    const curDist = dir.length();
    const newDist = Math.min(curDist * factor, this.controls.maxDistance);
    dir.normalize().multiplyScalar(newDist);
    pos.copy(t).add(dir);
    this.controls.update();
    this._notifyCameraChange();
  }

  /** Restablecer la cámara a la posición y target iniciales. */
  zoomReset() {
    this.camera.position.copy(this._initialCameraPos);
    this.controls.target.copy(this._initialTarget);
    this.controls.update();
    this._notifyCameraChange();
  }

  /** Porcentaje de zoom: 100% = distancia inicial. >100 alejado, <100 acercado. */
  zoomPercent() {
    const d = this.camera.position.distanceTo(this.controls.target);
    if (this._initialDistance === 0) return 100;
    return (d / this._initialDistance) * 100;
  }

  _notifyCameraChange() {
    if (typeof this._onCameraChange === 'function') {
      this._onCameraChange(this.camera, this.controls.target);
    }
  }

  /* ---- API de selección de nodos — Semana 4 ---- */

  /** Registrar callback para la UI cuando cambia la selección. */
  onNodeSelect(cb) {
    this._onNodeSelect = cb;
  }

  /**
   * Crea un nodo demo tipo "box" (Semana 4). Devuelve el id.
   * @param {Object} opts { id, name, type, position, rotationY, color }
   */
  addDemoNode(opts = {}) {
    return this._addBoxNode(opts);
  }

  _addBoxNode(opts = {}) {
    const id = opts.id ?? ('node-' + (this.nodes.size + 1));
    const name = opts.name ?? ('Nodo ' + (this.nodes.size + 1));
    const type = opts.type ?? 'box';
    const position = opts.position ?? { x: 0, y: 1, z: 0 };
    const rotationY = opts.rotationY ?? 0;
    const color = opts.color ?? 0x7c9cff;

    const geo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.15,
      metalness: 0.2,
      roughness: 0.5
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.y = (rotationY * Math.PI) / 180;
    mesh.userData.nodeId = id;
    this.scene.add(mesh);

    const data = { id, name, type, position: { ...position }, rotationY, color };
    this.nodes.set(id, { group: null, mesh, css3d: null, data, kind: 'box' });
    return id;
  }

  /* ---- Nodos tipo "slide" — Semana 5 / Semana 6 ----
     Una diapositiva es un plano HTML renderizado por CSS3DRenderer.
     Semana 6: la estructura interna del slide la define una plantilla
     (catálogo en data/templates.js). addSlideNode toma `template` y
     datos para los campos de la plantilla.

     El grupo THREE contiene:
       - El CSS3DObject con el div HTML editable
       - Un Mesh "collider" invisible (transparente, pero raycasteable) que
         sirve de objetivo para el pick por clic. Sin este mesh, el raycaster
         no vería el plano (CSS3DObject no es un Mesh). */

  /**
   * Crea un nodo tipo "slide". Devuelve el id.
   * @param {Object} opts { id, name, template, title, subtitle, paragraph,
   *                       item1..3, position, rotationY, color, width, height }
   */
  addSlideNode(opts = {}) {
    const id = opts.id ?? ('slide-' + (this.nodes.size + 1));
    const name = opts.name ?? ('Diapositiva ' + (this.nodes.size + 1));
    const templateId = opts.template ?? 'title+subtitle';
    const template = getTemplate(templateId);
    const type = 'slide';
    const position = opts.position ?? { x: 0, y: 1, z: 0 };
    const rotationY = opts.rotationY ?? 0;
    const color = opts.color ?? '#7c9cff';
    // El tamaño lo dicta la plantilla; se puede sobrescribir con opts
    const cssWidth = opts.width ?? template.width;
    const cssHeight = opts.height ?? template.height;

    // Construir data combinando defaults de plantilla + opts
    const data = {
      id, name, type,
      template: templateId,
      // Campos de plantilla: tomamos defaults y sobrescribimos con opts
      ...template.defaultContent,
      title: opts.title ?? template.defaultContent.title,
      subtitle: opts.subtitle ?? template.defaultContent.subtitle,
      paragraph: opts.paragraph ?? template.defaultContent.paragraph,
      item1: opts.item1 ?? template.defaultContent.item1,
      item2: opts.item2 ?? template.defaultContent.item2,
      item3: opts.item3 ?? template.defaultContent.item3,
      position: { ...position },
      rotationY, color,
      width: cssWidth, height: cssHeight
    };

    // --- Construir el div HTML de la diapositiva ---
    const slideEl = document.createElement('div');
    slideEl.className = `slide slide--editable slide--${templateId}`;
    slideEl.style.width = cssWidth + 'px';
    slideEl.style.height = cssHeight + 'px';
    slideEl.style.setProperty('--slide-accent', color);
    slideEl.dataset.nodeId = id;
    slideEl.dataset.template = templateId;
    slideEl.innerHTML = template.render(data);
    slideEl.style.pointerEvents = 'none'; // (re-aplicado abajo tras new CSS3DObject)

    const css3d = new CSS3DObject(slideEl);
    css3d.scale.set(1/300, 1/300, 1); // 960px → 3.2 unidades three (3x más píxeles)
    // CSS3DObject por defecto fuerza pointer-events:auto; lo restauramos a none
    css3d.element.style.pointerEvents = 'none';

    // --- Collider Mesh invisible para raycaster ---
    const colliderGeo = new THREE.PlaneGeometry(cssWidth / 300, cssHeight / 300);
    const colliderMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const collider = new THREE.Mesh(colliderGeo, colliderMat);
    collider.userData.nodeId = id;

    // --- Grupo que contiene ambos ---
    const group = new THREE.Object3D();
    group.position.set(position.x, position.y, position.z);
    group.rotation.y = (rotationY * Math.PI) / 180;
    group.add(css3d);
    group.add(collider);
    this.scene.add(group);

    this.nodes.set(id, { group, mesh: collider, css3d, data, kind: 'slide' });
    return id;
  }

  /** Cambia la plantilla de un slide existente (Semana 6). */
  setSlideTemplate(id, newTemplateId) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return;
    const template = getTemplate(newTemplateId);
    n.data.template = newTemplateId;
    n.data.width = template.width;
    n.data.height = template.height;
    // Rellenar defaults para los nuevos campos que no existen
    template.fields.forEach(f => {
      if (n.data[f.key] === undefined) n.data[f.key] = template.defaultContent[f.key];
    });
    // Actualizar el div
    const slideEl = n.css3d.element;
    slideEl.className = `slide slide--editable slide--${newTemplateId}`;
    slideEl.style.width = template.width + 'px';
    slideEl.style.height = template.height + 'px';
    slideEl.dataset.template = newTemplateId;
    slideEl.innerHTML = template.render(n.data);
    slideEl.style.pointerEvents = 'none';
    // Actualizar el collider al nuevo tamaño
    n.mesh.geometry.dispose();
    n.mesh.geometry = new THREE.PlaneGeometry(template.width / 300, template.height / 300);
  }

  /** Elimina un nodo (slide o box) de la escena (Semana 6). */
  removeNode(id) {
    const n = this.nodes.get(id);
    if (!n) return;
    if (n.group) {
      // slide
      n.group.parent?.remove(n.group);
      n.mesh.geometry.dispose();
      n.mesh.material.dispose();
      if (n.css3d) n.css3d.element.remove();
    } else {
      // box
      n.mesh.parent?.remove(n.mesh);
      n.mesh.geometry.dispose();
      n.mesh.material.dispose();
    }
    this.nodes.delete(id);
    if (this._selectedId === id) this._selectedId = null;
  }

  /** Devuelve el POJO data del nodo, o null si no existe. */
  getNode(id) {
    return this.nodes.get(id)?.data ?? null;
  }

  /** Devuelve la posición proyectada en pantalla de un nodo (su centro).
   *  Útil para tests E2E. { screenX, screenY } en píxeles del viewport. */
  getNodeScreenPosition(id) {
    const n = this.nodes.get(id);
    if (!n) return null;
    const v = (n.group ?? n.mesh).getWorldPosition(new THREE.Vector3());
    v.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      screenX: (v.x * 0.5 + 0.5) * rect.width + rect.left,
      screenY: (-v.y * 0.5 + 0.5) * rect.height + rect.top,
      visible: v.z < 1 // z>=1 = detrás de la cámara
    };
  }

  /* ---- API de presentación — Semana 7 ----
     El "recorrido ≠ posición": la secuencia define el orden en que
     la cámara vuela entre slides, independientemente de dónde estén
     físicamente. La cámara se posiciona frente al slide, mirando
     hacia su cara frontal (+Z local del grupo). */

  /** Oculta las referencias espaciales (grid + ejes + labels) en modo presentación. */
  hideSpatialReferences() {
    if (this._gridRef) {
      this._gridRef.forEach(obj => { obj.visible = false; });
    } else {
      // Construir la lista de referencias espaciales y ocultarlas
      this._gridRef = [];
      // Grid + gridMinor + axes + sprite labels
      this.scene.children.forEach(child => {
        // Identificar los grids, axes y sprites por tipo
        if (child.isGridHelper || child.isAxesHelper || child.isSprite) {
          // Solo los de referencia espacial (no slides)
          // Los sprites de labels son los de makeTextSprite (X, Y, Z, 0,0,0, x=10, etc.)
          this._gridRef.push(child);
        }
      });
      this._gridRef.forEach(obj => { obj.visible = false; });
      // El marcador de origen (sphere)
      if (this.origin) {
        this._gridRef.push(this.origin);
        this.origin.visible = false;
      }
      // Los marcadores del plano (CircleGeometry)
      this.scene.children.forEach(child => {
        if (child.isMesh && child.geometry?.type === 'CircleGeometry' && !child.userData.nodeId) {
          this._gridRef.push(child);
          child.visible = false;
        }
      });
    }
  }

  /** Restaura las referencias espaciales al salir del modo presentación. */
  showSpatialReferences() {
    if (this._gridRef) {
      this._gridRef.forEach(obj => { obj.visible = true; });
    }
  }

  /** Devuelve los IDs de los nodos tipo slide (en orden de creación). */
  getSlides() {
    const ids = [];
    this.nodes.forEach((n, id) => {
      if (n.kind === 'slide') ids.push(id);
    });
    return ids;
  }

  /**
   * Anima la cámara a una posición óptima frente al slide indicado.
   * El "frente" se calcula en el espacio local del grupo: el slide
   * mira a +Z local, así que la cámara se coloca a una distancia
   * determinada a lo largo del +Z local del grupo, mirando al
   * centro del slide.
   * @param {string} id
   * @param {number} [durationMs=1200]
   * @param {Object} [opts]  { onComplete, distanceFactor }
   */
  flyToSlide(id, durationMs = 1200, opts = {}) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') {
      if (opts.onComplete) opts.onComplete();
      return;
    }
    const group = n.group;
    const data = n.data;

    // Centro del slide en espacio mundo
    const center = group.getWorldPosition(new THREE.Vector3());

    // Vector +Z local del grupo, en espacio mundo
    const localZ = new THREE.Vector3(0, 0, 1).applyQuaternion(group.getWorldQuaternion(new THREE.Quaternion()));

    // Distancia de cámara: relativa al tamaño del slide.
    // El slide mide width/height en píxeles; escalado por 0.01 → unidades three.
    // Distancia óptima: encajar el slide en el FOV con un margen de ~1.4x.
    const slideW = (data.width ?? 960) / 300;
    const slideH = (data.height ?? 600) / 300;
    const aspect = this.width / this.height;
    const fovV = (this.camera.fov * Math.PI) / 180;
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * aspect);
    // Distancia para que el slide encaje tanto en vertical como horizontal
    const distV = (slideH / 2) / Math.tan(fovV / 2);
    const distH = (slideW / 2) / Math.tan(fovH / 2);
    const factor = opts.distanceFactor ?? 1.6; // margen (más alejado para que no se corte)
    const dist = Math.max(distV, distH) * factor;

    // Cámara directamente frente al slide, sin offset Y
    const camPos = center.clone().add(localZ.multiplyScalar(dist));

    this.cameraEngine.flyTo(
      { position: { x: camPos.x, y: camPos.y, z: camPos.z }, lookAt: { x: center.x, y: center.y, z: center.z } },
      durationMs,
      opts
    );
  }

  /** ¿La cámara está volando (animación en curso)? */
  isCameraFlying() { return this.cameraEngine.isFlying; }

  /** Cancela cualquier vuelo de cámara en curso. */
  cancelCameraFly() { this.cameraEngine.cancelFly(); }

  /* ---- Control de cámara con teclado — FASE 2 ---- */

  /**
   * Panea la cámara en el plano horizontal (X/Z) relativo a la dirección
   * en que mira. Mueve también el target para que la vista se desplace.
   * @param {number} dx  desplazamiento en X (derecha positiva)
   * @param {number} dz  desplazamiento en Z (adelante positiva)
   * @param {number} step  magnitud del movimiento en unidades three
   */
  panCamera(dx, dz, step = 0.5) {
    if (this.cameraEngine.isFlying) return;
    // Dirección forward = target - position (normalizada en XZ)
    const fwd = new THREE.Vector3()
      .subVectors(this.controls.target, this.camera.position)
      .normalize();
    fwd.y = 0; // solo horizontal
    fwd.normalize();
    // Right = forward × up
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    // Aplicar movimiento
    const move = new THREE.Vector3();
    move.addScaledVector(right, dx * step);
    move.addScaledVector(fwd, dz * step);
    this.camera.position.add(move);
    this.controls.target.add(move);
    this.controls.update();
    this._notifyCameraChange();
  }

  /** Sube/baja la cámara en Y. */
  panCameraY(dy, step = 0.5) {
    if (this.cameraEngine.isFlying) return;
    this.camera.position.y += dy * step;
    this.controls.target.y += dy * step;
    this.controls.update();
    this._notifyCameraChange();
  }

  /** Zoom por teclado: mueve la cámara hacia/desde el target. */
  zoomCameraKey(direction, step = 0.7) {
    if (this.cameraEngine.isFlying) return;
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const curDist = dir.length();
    const newDist = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, curDist + direction * step));
    dir.normalize().multiplyScalar(newDist);
    this.camera.position.copy(this.controls.target).add(dir);
    this.controls.update();
    this._notifyCameraChange();
  }

  /* ---- Presets de vista — FASE 2 ---- */

  /** Vuelo a una vista preestablecida. */
  flyToPreset(preset, durationMs = 800) {
    const presets = {
      front:  { position: { x: 0, y: 1.5, z: 14 }, lookAt: { x: 0, y: 1.5, z: 0 } },
      top:    { position: { x: 0, y: 20, z: 0.01 }, lookAt: { x: 0, y: 0, z: 0 } },
      side:   { position: { x: 14, y: 1.5, z: 0 }, lookAt: { x: 0, y: 1.5, z: 0 } },
      '3/4':  { position: { x: 10, y: 7, z: 14 }, lookAt: { x: 0, y: 1.5, z: 0 } }
    };
    const target = presets[preset] || presets['3/4'];
    this.cameraEngine.flyTo(target, durationMs);
  }

  /** Seleccionar un nodo por id, o null para deseleccionar. */
  selectNode(id) {
    // Quitar resaltado anterior
    if (this._selectedId && this.nodes.has(this._selectedId)) {
      const prev = this.nodes.get(this._selectedId);
      if (prev.kind === 'box') prev.mesh.material.emissiveIntensity = 0.15;
      else if (prev.kind === 'slide') prev.css3d.element.classList.remove('slide--selected');
    }
    this._selectedId = id;
    if (id && this.nodes.has(id)) {
      const n = this.nodes.get(id);
      if (n.kind === 'box') n.mesh.material.emissiveIntensity = 0.45;
      else if (n.kind === 'slide') n.css3d.element.classList.add('slide--selected');
      if (typeof this._onNodeSelect === 'function') {
        this._onNodeSelect({ ...n.data, position: { ...n.data.position } });
      }
    } else {
      if (typeof this._onNodeSelect === 'function') this._onNodeSelect(null);
    }
  }

  /** Deseleccionar. */
  clearSelection() { this.selectNode(null); }

  /* ---- Slide activo en presentación — Semana 9 ----
     El slide "activo" es el que la cámara está mirando en modo
     presentación. Se resalta con una clase CSS adicional
     (slide--active) para distinguirlo del slide "seleccionado"
     (que es el que se está editando en el panel). */

  /** Marca un slide como activo (resaltado de presentación). */
  setActiveSlide(id) {
    // Quitar resaltado y modo troika del slide anterior
    if (this._activeSlideId && this.nodes.has(this._activeSlideId) && this._activeSlideId !== id) {
      const prev = this.nodes.get(this._activeSlideId);
      if (prev.kind === 'slide') {
        prev.css3d.element.classList.remove('slide--active');
        this.disablePresentationModeForSlide(this._activeSlideId);
      }
    }
    this._activeSlideId = id;
    if (id && this.nodes.has(id)) {
      const n = this.nodes.get(id);
      if (n.kind === 'slide') {
        n.css3d.element.classList.add('slide--active');
        // Activar modo troika para el slide activo (Semana 12)
        this.enablePresentationModeForSlide(id);
      }
    }
  }

  /** Quita el resaltado de slide activo. */
  clearActiveSlide() {
    if (this._activeSlideId && this.nodes.has(this._activeSlideId)) {
      const prev = this.nodes.get(this._activeSlideId);
      if (prev?.kind === 'slide') {
        prev.css3d.element.classList.remove('slide--active');
        // Restaurar opacidad del CSS3DObject (que se puso a 0 al activar troika)
        prev.css3d.element.style.opacity = '';
        this.disablePresentationModeForSlide(this._activeSlideId);
      }
    }
    this._activeSlideId = null;
  }

  /* ---- Modo presentación con troika — Semana 12 ----
     En modo presentación, renderizamos el texto del slide con troika
     (SDF WebGL, 60fps) en lugar de depender del CSS3DRenderer para el
     slide activo. Esto libera el DOM y permite transiciones más fluidas.
     Mantenemos el CSS3DObject para los slides NO activos (se ven como
     planos HTML estáticos) y usamos troika solo para el activo. */

  /** Activa el render con troika del slide activo. */
  enablePresentationModeForSlide(id) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return;
    // Inicializar mapa de textos troika si no existe
    if (!this._troikaTexts) this._troikaTexts = new Map();
    // Si ya hay textos troika para este slide, no recargar
    if (this._troikaTexts.has(id)) return;

    const data = n.data;
    const group = n.group;
    const cssW = (data.width ?? 960) / 300;  // unidades three
    const color = '#e6edf3';

    // Crear textos troika según la plantilla
    const meshes = [];

    // Título siempre
    if (data.title) {
      const titleMesh = createTextMesh({
        text: data.title,
        color,
        fontSize: 0.22,
        maxWidth: cssW * 0.9,
        fontWeight: 'bold',
        anchorX: 'center',
        anchorY: 'top'
      });
      titleMesh.position.set(0, cssW * 0.35, 0.001); // un poco por encima del centro
      group.add(titleMesh);
      meshes.push(titleMesh);
    }

    // Subtítulo / párrafo
    if (data.subtitle) {
      const subMesh = createTextMesh({
        text: data.subtitle,
        color: '#8b949e',
        fontSize: 0.13,
        maxWidth: cssW * 0.9,
        fontWeight: 'normal',
        anchorX: 'center',
        anchorY: 'top'
      });
      subMesh.position.set(0, cssW * 0.18, 0.001);
      group.add(subMesh);
      meshes.push(subMesh);
    } else if (data.paragraph) {
      const paraMesh = createTextMesh({
        text: data.paragraph,
        color: '#8b949e',
        fontSize: 0.12,
        maxWidth: cssW * 0.9,
        fontWeight: 'normal',
        anchorX: 'center',
        anchorY: 'top'
      });
      paraMesh.position.set(0, cssW * 0.18, 0.001);
      group.add(paraMesh);
      meshes.push(paraMesh);
    }

    // Items (title+list)
    if (data.item1 || data.item2 || data.item3) {
      const items = [data.item1, data.item2, data.item3].filter(Boolean);
      items.forEach((text, i) => {
        const m = createTextMesh({
          text: `• ${text}`,
          color: '#8b949e',
          fontSize: 0.12,
          maxWidth: cssW * 0.85,
          fontWeight: 'normal',
          anchorX: 'left',
          anchorY: 'top'
        });
        m.position.set(-cssW * 0.42, cssW * 0.10 - i * 0.16, 0.001);
        group.add(m);
        meshes.push(m);
      });
    }

    this._troikaTexts.set(id, meshes);
    // Ocultar el CSS3DObject del slide activo (los textos troika lo reemplazan)
    n.css3d.element.style.opacity = '0';
  }

  /** Desactiva el modo presentación para un slide (vuelve a CSS3D). */
  disablePresentationModeForSlide(id) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return;
    if (!this._troikaTexts || !this._troikaTexts.has(id)) return;
    const meshes = this._troikaTexts.get(id);
    meshes.forEach(m => {
      m.parent?.remove(m);
      disposeTextMesh(m);
    });
    this._troikaTexts.delete(id);
    // Restaurar opacidad del CSS3DObject
    n.css3d.element.style.opacity = '';
  }

  /**
   * Actualizar una propiedad del nodo desde el panel.
   * @param {string} prop  'name' | 'template' | 'title' | 'subtitle' | 'paragraph' |
   *                       'item1' | 'item2' | 'item3' |
   *                       'position.x' | 'position.y' | 'position.z' | 'rotationY'
   * @param {any} value
   */
  updateNodeProp(id, prop, value) {
    const n = this.nodes.get(id);
    if (!n) return;
    const { group, mesh, css3d, data } = n;

    // Cambio de plantilla (slides)
    if (prop === 'template' && n.kind === 'slide') {
      this.setSlideTemplate(id, String(value));
      return;
    }

    // Posición y rotación (común a slides y boxes)
    if (prop.startsWith('position.')) {
      const axis = prop.split('.')[1];
      data.position[axis] = parseFloat(value);
      if (group) group.position[axis] = data.position[axis];
      else mesh.position[axis] = data.position[axis];
      return;
    }
    if (prop === 'rotationY') {
      data.rotationY = parseFloat(value);
      const rot = (data.rotationY * Math.PI) / 180;
      if (group) group.rotation.y = rot;
      else mesh.rotation.y = rot;
      return;
    }

    // Nombre (común)
    if (prop === 'name') {
      data.name = String(value);
      return;
    }

    // Campos de plantilla (slides): title, subtitle, paragraph, item1..3, etc.
    if (n.kind === 'slide' && css3d) {
      const template = getTemplate(data.template);
      const knownField = template.fields.some(f => f.key === prop);
      if (knownField) {
        data[prop] = String(value);
        const el = css3d.element.querySelector(`[data-prop="${prop}"]`);
        if (el) el.textContent = String(value);
      }
    }
  }

  /* ---- Modo edición inline — Semana 5 ---- */

  /** Activa la edición inline del slide seleccionado. */
  enableInlineEdit(id) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return;
    const el = n.css3d.element;
    el.style.pointerEvents = 'auto';
    el.classList.add('slide--editing');
    // Hacer editables los campos
    el.querySelectorAll('[data-prop]').forEach(field => {
      field.setAttribute('contenteditable', 'true');
    });
    // Foco al título
    const title = el.querySelector('[data-prop="title"]');
    if (title) {
      title.focus();
      // Seleccionar todo el texto
      const range = document.createRange();
      range.selectNodeContents(title);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  /** Desactiva la edición inline del slide (si estaba activa). */
  disableInlineEdit(id) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return;
    const el = n.css3d.element;
    el.style.pointerEvents = 'none';
    el.classList.remove('slide--editing');
    el.querySelectorAll('[data-prop]').forEach(field => {
      field.setAttribute('contenteditable', 'false');
      // Volcar el texto al data
      const prop = field.dataset.prop;
      if (prop && n.data[prop] !== undefined) {
        n.data[prop] = field.textContent;
      }
    });
  }

  /** ¿El nodo está en edición inline? */
  isInlineEditing(id) {
    const n = this.nodes.get(id);
    if (!n || n.kind !== 'slide') return false;
    return n.css3d.element.classList.contains('slide--editing');
  }

  /** Raycaster pick — maneja un click sobre el canvas. */
  _handlePick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointer, this.camera);

    const meshes = Array.from(this.nodes.values()).map(n => n.mesh);
    if (!meshes.length) return;

    const hits = this._raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.nodeId;
      // Doble clic dentro de 350ms sobre el mismo slide → edición inline
      const now = performance.now();
      const isSlide = this.nodes.get(id)?.kind === 'slide';
      if (isSlide && this._lastPickId === id && (now - this._lastPickTime) < 350) {
        this.selectNode(id);
        this.enableInlineEdit(id);
        this._lastPickId = null;
        this._lastPickTime = 0;
      } else {
        this.selectNode(id);
        this._lastPickId = id;
        this._lastPickTime = now;
        // FASE 2: en modo editor, clic simple en un slide = encuadre automático
        if (isSlide && this._encadreenPick !== false) {
          this.flyToSlide(id, 800);
        }
      }
    } else {
      // Click en el vacío deselecciona
      this.selectNode(null);
      this._lastPickId = null;
    }
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._loop();
  }

  stop() { this._running = false; }

  _loop() {
    if (!this._running) return;
    requestAnimationFrame(this._loop);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.css3dRenderer.render(this.scene, this.camera);
  }

  _onResize() {
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.css3dRenderer.setSize(this.width, this.height);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    this._pickHandlers.forEach(dom => {
      dom.removeEventListener('pointerdown', this._onPointerDown);
      dom.removeEventListener('pointerup', this._onPointerUp);
    });
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    if (this.css3dRenderer.domElement.parentNode) {
      this.css3dRenderer.domElement.parentNode.removeChild(this.css3dRenderer.domElement);
    }
  }
}
