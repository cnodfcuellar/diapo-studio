/* ============================================================
   App State — Diapo Studio
   Estado global en memoria. Fuente de verdad.
   El DOM es una proyección, no la fuente.
   ============================================================ */
export const appState = {
  project: null,
  screen: 'editor',
  selection: [],
  camera: { x: 8, y: 6, z: 12, target: { x: 0, y: 0, z: 0 } },
  deck: [],
  sequence: [],
  presentation: {
    autoPlayInterval: 3000,
    autoPlay: false,
    fadeTransition: true,
    loop: false,
    autoPlayOnEnter: false
  }
};
