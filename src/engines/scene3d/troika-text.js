/* ============================================================
   TroikaText — wrapper sobre troika-three-text para Diapo Studio
   (Semana 12). Crea una malla THREE con texto renderizado por SDF.
   ============================================================ */
import * as THREE from 'three';
import { Text } from 'troika-three-text';

export function createTextMesh(opts = {}) {
  const { text = '', color = '#e6edf3', fontSize = 0.3, maxWidth = 3, fontWeight = 'bold', anchorX = 'center', anchorY = 'middle' } = opts;
  const t = new Text();
  t.text = text;
  t.color = color;
  t.fontSize = fontSize;
  t.maxWidth = maxWidth;
  t.fontWeight = fontWeight;
  t.anchorX = anchorX;
  t.anchorY = anchorY;
  t.sync();
  return t;
}

export function disposeTextMesh(mesh) {
  if (mesh && typeof mesh.dispose === 'function') mesh.dispose();
}

export function updateTextMesh(mesh, text) {
  if (!mesh) return;
  mesh.text = text;
  mesh.sync();
}
