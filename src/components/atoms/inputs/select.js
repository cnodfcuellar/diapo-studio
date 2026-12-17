/* ============================================================
   Select — átomo (Semana 6)
   Dropdown nativo <select>.
   ============================================================ */
import './select.css';

export function Select(props = {}) {
  const { options = [], value = '', disabled = false, onChange, onCommit } = props;
  const el = document.createElement('select');
  el.className = 'select';
  el.disabled = disabled;
  options.forEach(opt => {
    const o = document.createElement('option');
    o.value = opt.value;
    o.textContent = opt.label;
    if (opt.value === value) o.selected = true;
    el.appendChild(o);
  });
  if (typeof onChange === 'function') el.addEventListener('input', () => onChange(el.value));
  if (typeof onCommit === 'function') el.addEventListener('change', () => onCommit(el.value));
  return el;
}
