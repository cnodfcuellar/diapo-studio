/* ============================================================
   Input — átomo
   Campo de entrada. Variantes: text, number, search.
   ============================================================ */
import './input.css';

export function Input(props = {}) {
  const { type = 'text', value = '', placeholder = '', disabled = false, min = null, max = null, step = null, onChange, onCommit } = props;
  const el = document.createElement('input');
  el.className = `input input--${type}`;
  el.type = type;
  el.value = value;
  el.placeholder = placeholder;
  el.disabled = disabled;
  if (type === 'number') {
    if (min !== null) el.min = min;
    if (max !== null) el.max = max;
    if (step !== null) el.step = step;
  }
  if (typeof onChange === 'function') el.addEventListener('input', () => onChange(el.value));
  if (typeof onCommit === 'function') {
    el.addEventListener('blur', () => onCommit(el.value));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    });
  }
  return el;
}
