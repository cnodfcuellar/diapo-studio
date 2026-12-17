/* ============================================================
   Slider — átomo (Semana 10)
   Input range nativo con label y valor visible.
   ============================================================ */
import './slider.css';

export function Slider(props = {}) {
  const { label = '', value = 50, min = 0, max = 100, step = 1, disabled = false, onChange, onCommit, suffix = '', format } = props;
  const el = document.createElement('div');
  el.className = 'slider';
  if (label) {
    const lbl = document.createElement('div');
    lbl.className = 'slider__label';
    lbl.textContent = label;
    el.appendChild(lbl);
  }
  const row = document.createElement('div');
  row.className = 'slider__row';
  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'slider__input';
  input.value = String(value);
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.disabled = disabled;
  const valueEl = document.createElement('span');
  valueEl.className = 'slider__value';
  const fmt = typeof format === 'function' ? format : (v) => `${v}${suffix}`;
  valueEl.textContent = fmt(value);
  if (typeof onChange === 'function') {
    input.addEventListener('input', () => {
      const n = parseFloat(input.value);
      valueEl.textContent = fmt(n);
      onChange(n);
    });
  }
  if (typeof onCommit === 'function') input.addEventListener('change', () => onCommit(parseFloat(input.value)));
  row.appendChild(input);
  row.appendChild(valueEl);
  el.appendChild(row);
  el.setValue = function (v) {
    input.value = String(v);
    valueEl.textContent = fmt(v);
  };
  return el;
}
