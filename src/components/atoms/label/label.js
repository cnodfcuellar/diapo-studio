/* ============================================================
   Label — átomo
   Etiqueta + helper opcional.
   ============================================================ */
import './label.css';

export function Label(props = {}) {
  const { text = '', helper, required = false } = props;
  const el = document.createElement('label');
  el.className = 'label';
  const span = document.createElement('span');
  span.className = 'label__text';
  span.textContent = text + (required ? ' *' : '');
  el.appendChild(span);
  if (helper) {
    const h = document.createElement('span');
    h.className = 'label__helper';
    h.textContent = helper;
    el.appendChild(h);
  }
  return el;
}
