/* ============================================================
   Storage — Diapo Studio (Semana 11)
   Capa fina sobre localStorage para persistir múltiples proyectos.
   Cada proyecto se guarda como un JSON completo (el mismo formato
   que produce serialization.js, con deck + sequence + presentation +
   camera). Un registro aparte guarda el listado de metadatos.

   Claves en localStorage:
     - "diapo-studio:projects"  → JSON array de metadatos [{id,name,updatedAt,slidesCount}]
     - "diapo-studio:project:<id>"  → JSON completo del proyecto
     - "diapo-studio:active"  → id del proyecto activo (string)

   Todas las funciones son sincronas (localStorage es sincrono).
   Manejan cuota excedida y JSON corrupto devolviendo null/[]/false.
   ============================================================ */

const KEY_PROJECTS = 'diapo-studio:projects';
const KEY_PROJECT = (id) => `diapo-studio:project:${id}`;
const KEY_ACTIVE = 'diapo-studio:active';

/** Genera un ID único corto para un proyecto nuevo. */
export function generateProjectId() {
  return 'proj-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

/** Devuelve el timestamp actual en formato ISO. */
function now() {
  return new Date().toISOString();
}

/**
 * Lista de proyectos guardados (solo metadatos).
 * @returns {Array<{id:string,name:string,updatedAt:string,slidesCount:number}>}
 */
export function listProjects() {
  try {
    const raw = localStorage.getItem(KEY_PROJECTS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch (e) {
    console.error('[storage] listProjects: JSON corrupto', e);
    return [];
  }
}

/**
 * Carga un proyecto completo por id.
 * @param {string} id
 * @returns {Object|null} JSON del proyecto o null si no existe / corrupto
 */
export function loadProject(id) {
  try {
    const raw = localStorage.getItem(KEY_PROJECT(id));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('[storage] loadProject: JSON corrupto para', id, e);
    return null;
  }
}

/**
 * Guarda un proyecto completo. Actualiza o inserta en el índice de metadatos.
 * @param {string} id
 * @param {string} name
 * @param {Object} json  Deck completo (deck + sequence + presentation + camera)
 * @returns {boolean} true si se guardó, false si cuota excedida
 */
export function saveProject(id, name, json) {
  try {
    localStorage.setItem(KEY_PROJECT(id), JSON.stringify(json));

    // Actualizar índice de metadatos
    const projects = listProjects();
    const slidesCount = Array.isArray(json?.deck)
      ? json.deck.filter(d => d.type === 'slide').length
      : 0;
    const idx = projects.findIndex(p => p.id === id);
    const meta = { id, name, updatedAt: now(), slidesCount };
    if (idx >= 0) projects[idx] = meta;
    else projects.push(meta);
    localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.error('[storage] saveProject: cuota excedida', e);
      return false;
    }
    console.error('[storage] saveProject: error', e);
    return false;
  }
}

/**
 * Elimina un proyecto (metadato + JSON).
 * @param {string} id
 */
export function deleteProject(id) {
  try {
    localStorage.removeItem(KEY_PROJECT(id));
    const projects = listProjects().filter(p => p.id !== id);
    localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
    // Si era el activo, limpiar
    if (getActiveProjectId() === id) setActiveProjectId(null);
    return true;
  } catch (e) {
    console.error('[storage] deleteProject: error', e);
    return false;
  }
}

/**
 * Renombra un proyecto (sin tocar el contenido).
 * @param {string} id
 * @param {string} newName
 */
export function renameProject(id, newName) {
  try {
    const projects = listProjects();
    const idx = projects.findIndex(p => p.id === id);
    if (idx < 0) return false;
    projects[idx].name = String(newName).slice(0, 100);
    projects[idx].updatedAt = now();
    localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
    return true;
  } catch (e) {
    console.error('[storage] renameProject: error', e);
    return false;
  }
}

/** Devuelve el id del proyecto activo, o null. */
export function getActiveProjectId() {
  try {
    return localStorage.getItem(KEY_ACTIVE) || null;
  } catch (e) {
    return null;
  }
}

/** Establece el proyecto activo. null para desactivar. */
export function setActiveProjectId(id) {
  try {
    if (id) localStorage.setItem(KEY_ACTIVE, id);
    else localStorage.removeItem(KEY_ACTIVE);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Crea un nuevo proyecto vacío.
 * @param {string} name
 * @returns {{ id: string, json: Object }} id + JSON inicial del nuevo proyecto
 */
export function createProject(name = 'Nuevo proyecto') {
  const id = generateProjectId();
  const json = {
    version: 1,
    deck: [],
    sequence: [],
    presentation: {
      autoPlayInterval: 3000,
      fadeTransition: true,
      loop: false,
      autoPlayOnEnter: false
    },
    camera: {
      position: { x: 10, y: 7, z: 14 },
      target: { x: 0, y: 0, z: 0 }
    }
  };
  saveProject(id, name, json);
  return { id, json };
}

/**
 * Duplica un proyecto existente.
 * @param {string} id
 * @param {string} [newName]  Por defecto: "<original> (copia)"
 * @returns {{ id: string, json: Object } | null}
 */
export function duplicateProject(id, newName) {
  const original = loadProject(id);
  if (!original) return null;
  const projects = listProjects();
  const orig = projects.find(p => p.id === id);
  const finalName = newName || ((orig?.name || 'Sin nombre') + ' (copia)');
  const newId = generateProjectId();
  saveProject(newId, finalName, original);
  return { id: newId, json: original };
}

/** Vacía TODOS los proyectos (debug, peligroso). */
export function clearAllProjects() {
  try {
    const projects = listProjects();
    projects.forEach(p => localStorage.removeItem(KEY_PROJECT(p.id)));
    localStorage.removeItem(KEY_PROJECTS);
    localStorage.removeItem(KEY_ACTIVE);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Valida que un JSON tiene la estructura mínima de un proyecto.
 * @param {Object} json
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateProjectJSON(json) {
  const errors = [];
  if (!json || typeof json !== 'object') {
    return { valid: false, errors: ['No es un objeto JSON.'] };
  }
  if (typeof json.version !== 'number') errors.push('Falta "version" (número).');
  if (!Array.isArray(json.deck)) errors.push('"deck" debe ser un array.');
  else {
    json.deck.forEach((entry, i) => {
      if (!entry || typeof entry !== 'object') errors.push(`deck[${i}] no es un objeto.`);
      else if (!entry.id) errors.push(`deck[${i}].id falta.`);
      else if (!entry.type) errors.push(`deck[${i}].type falta.`);
      else if (!['slide', 'box'].includes(entry.type)) errors.push(`deck[${i}].type "${entry.type}" desconocido.`);
    });
  }
  if (json.sequence !== undefined && !Array.isArray(json.sequence)) {
    errors.push('"sequence" debe ser un array si está presente.');
  }
  if (json.camera !== undefined && typeof json.camera !== 'object') {
    errors.push('"camera" debe ser un objeto si está presente.');
  }
  if (json.presentation !== undefined && typeof json.presentation !== 'object') {
    errors.push('"presentation" debe ser un objeto si está presente.');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Migra un JSON viejo: rellena defaults si faltan sequence o presentation.
 * @param {Object} json
 * @returns {Object} json migrado (muta el original)
 */
export function migrateProjectJSON(json) {
  if (!json || typeof json !== 'object') return json;
  if (!Array.isArray(json.sequence)) json.sequence = [];
  if (!json.presentation || typeof json.presentation !== 'object') {
    json.presentation = { autoPlayInterval: 3000, fadeTransition: true, loop: false, autoPlayOnEnter: false };
  } else {
    // Rellenar campos que falten con defaults
    const defaults = { autoPlayInterval: 3000, fadeTransition: true, loop: false, autoPlayOnEnter: false };
    Object.keys(defaults).forEach(k => {
      if (json.presentation[k] === undefined) json.presentation[k] = defaults[k];
    });
  }
  if (!json.camera) {
    json.camera = { position: { x: 10, y: 7, z: 14 }, target: { x: 0, y: 0, z: 0 } };
  }
  return json;
}
