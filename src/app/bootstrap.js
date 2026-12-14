/* ============================================================
   Bootstrap — Diapo Studio
   Punto de entrada. Módulo cargado por index.html.
   ============================================================ */
import { App } from './app.js';

const root = document.getElementById('app');
const app = new App(root);

// Arrancar cuando el DOM esté listo.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.mount());
} else {
  app.mount();
}

// Exponer para debugging en consola (solo dev).
if (import.meta.env?.DEV) {
  window.__diapo = { app };
}
