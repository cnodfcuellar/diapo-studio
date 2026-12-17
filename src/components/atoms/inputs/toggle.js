/* ============================================================
   Toggle — átomo (Semana 10)
   Switch estilizado (checkbox + label a la derecha).
   ============================================================ */
import './toggle.css';

export function Toggle(props = {}) {
  const { label = '', helper, checked = false, disabled = false, onChange } = props;
  const el = document.createElement('label');
  el.className = 'toggle' + (disabled ? ' toggle--disabled' : '');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'toggle__input';
  input.checked = !!checked;
  input.disabled = disabled;
  if (typeof onChange === 'function') input.addEventListener('change', () => onChange(input.checked));
  const track = document.createElement('span');
  track.className = 'toggle__track';
  const thumb = document.createElement('span');
  thumb.className = 'toggle__thumb';
  track.appendChild(thumb);
  el.appendChild(input);
  el.appendChild(track);
  if (label || helper) {
    const text = document.createElement('span');
    text.className = 'toggle__text';
    if (label) {
      const l = document.createElement('span');
      l.className = 'toggle__label';
      l.textContent = label;
      text.appendChild(l);
    }
    if (helper) {
      const h = document.createElement('span');
      h.className = 'toggle__helper';
      h.textContent = helper;
      text.appendChild(h);
    }
    el.appendChild(text);
  }
  el.setChecked = function (c) { input.checked = !!c; };
  return el;
}
