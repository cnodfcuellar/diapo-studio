/* ============================================================
   Badge — átomo
   Etiqueta de estado / categoría.
   ============================================================ */
import './badge.css';

export function Badge(props = {}) {
  const { text = '', tone = 'default' } = props;
  const el = document.createElement('span');
  el.className = `badge badge--${tone}`;
  el.textContent = text;
  return el;
}
