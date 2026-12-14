/* ============================================================
   Event Bus — Diapo Studio
   Pub/sub mínimo para comunicación entre capas sin acoplamiento.
   ============================================================ */
const listeners = new Map();

export const eventBus = {
  on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => listeners.get(event)?.delete(handler);
  },
  emit(event, payload) {
    listeners.get(event)?.forEach(h => {
      try { h(payload); } catch (e) { console.error('[eventBus]', event, e); }
    });
  },
  off(event, handler) {
    listeners.get(event)?.delete(handler);
  }
};
