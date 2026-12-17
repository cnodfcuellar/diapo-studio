/* ============================================================
   Serialization — Diapo Studio (Semana 6)
   Convierte el estado de la escena a JSON y viceversa.
   ============================================================ */
import { getTemplate } from './templates.js';

export const FORMAT_VERSION = 1;

export function serializeScene(scene3d, sequence, presentation) {
  const deck = [];
  scene3d.nodes.forEach((n, id) => {
    const d = n.data;
    if (d.type === 'slide') {
      deck.push({ id: d.id, type: 'slide', template: d.template || 'title+subtitle', name: d.name, title: d.title, subtitle: d.subtitle, paragraph: d.paragraph, item1: d.item1, item2: d.item2, item3: d.item3, position: { x: d.position.x, y: d.position.y, z: d.position.z }, rotationY: d.rotationY, color: d.color });
    } else if (d.type === 'box') {
      deck.push({ id: d.id, type: 'box', name: d.name, position: { x: d.position.x, y: d.position.y, z: d.position.z }, rotationY: d.rotationY, color: typeof d.color === 'number' ? '#' + d.color.toString(16).padStart(6, '0') : d.color });
    }
  });
  const cam = scene3d.camera.position;
  const tgt = scene3d.controls.target;
  const seq = Array.isArray(sequence) ? sequence : Array.from(scene3d.nodes.entries()).filter(([_, n]) => n.kind === 'slide').map(([id]) => id);
  const result = { version: FORMAT_VERSION, deck, sequence: seq, camera: { position: { x: cam.x, y: cam.y, z: cam.z }, target: { x: tgt.x, y: tgt.y, z: tgt.z } } };
  if (presentation && typeof presentation === 'object') {
    result.presentation = { autoPlayInterval: presentation.autoPlayInterval ?? 3000, fadeTransition: presentation.fadeTransition ?? true, loop: presentation.loop ?? false, autoPlayOnEnter: presentation.autoPlayOnEnter ?? false };
  }
  return result;
}

export function deserializeScene(scene3d, json) {
  if (!json || typeof json !== 'object') throw new Error('JSON inválido');
  if (!Array.isArray(json.deck)) throw new Error('El JSON no tiene .deck');
  scene3d.nodes.forEach((n, id) => { scene3d.removeNode(id); });
  json.deck.forEach((entry) => {
    if (entry.type === 'slide') {
      scene3d.addSlideNode({ id: entry.id, name: entry.name, template: entry.template || 'title+subtitle', title: entry.title, subtitle: entry.subtitle, paragraph: entry.paragraph, item1: entry.item1, item2: entry.item2, item3: entry.item3, position: entry.position, rotationY: entry.rotationY, color: entry.color, width: getTemplate(entry.template).width, height: getTemplate(entry.template).height });
    } else if (entry.type === 'box') {
      const colorNum = typeof entry.color === 'string' && entry.color.startsWith('#') ? parseInt(entry.color.slice(1), 16) : (entry.color ?? 0x7c9cff);
      scene3d.addDemoNode({ id: entry.id, name: entry.name, type: 'box', position: entry.position, rotationY: entry.rotationY, color: colorNum });
    }
  });
  if (json.camera) {
    if (json.camera.position) scene3d.camera.position.set(json.camera.position.x, json.camera.position.y, json.camera.position.z);
    if (json.camera.target) scene3d.controls.target.set(json.camera.target.x, json.camera.target.y, json.camera.target.z);
    scene3d.controls.update();
    scene3d._notifyCameraChange();
  }
  let seq;
  if (Array.isArray(json.sequence)) {
    seq = json.sequence.filter(id => { const n = scene3d.nodes.get(id); return n && n.kind === 'slide'; });
  } else {
    seq = Array.from(scene3d.nodes.entries()).filter(([_, n]) => n.kind === 'slide').map(([id]) => id);
  }
  let presentation = null;
  if (json.presentation && typeof json.presentation === 'object') {
    presentation = { autoPlayInterval: json.presentation.autoPlayInterval ?? 3000, fadeTransition: json.presentation.fadeTransition ?? true, loop: json.presentation.loop ?? false, autoPlayOnEnter: json.presentation.autoPlayOnEnter ?? false };
  }
  return { sequence: seq, presentation };
}

export function serializeToString(scene3d, sequence, presentation) {
  return JSON.stringify(serializeScene(scene3d, sequence, presentation), null, 2);
}

export function deserializeFromString(scene3d, str) {
  const json = JSON.parse(str);
  return deserializeScene(scene3d, json);
}
