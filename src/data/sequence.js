/* ============================================================
   Sequence — Diapo Studio (Semana 7)
   Orden de recorrido de la presentación.
   ============================================================ */

export function defaultSequence(scene3d) {
  const ids = [];
  scene3d.nodes.forEach((n, id) => {
    if (n.kind === 'slide') ids.push(id);
  });
  return ids;
}

export function sanitizeSequence(scene3d, ids) {
  return ids.filter(id => {
    const n = scene3d.nodes.get(id);
    return n && n.kind === 'slide';
  });
}
