/* ============================================================
   Toast — átomo (FASE 4)
   Notificación flotante temporal.
   ============================================================ */
import { Icon } from '../icon/icon.js';

export function showToast(opts = {}) {
  const { text = '', type = 'info', duration = 4000, iconName = 'play' } = opts;
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  const iconWrap = document.createElement('span');
  iconWrap.className = 'toast__icon';
  iconWrap.appendChild(Icon({ name: iconName, size: 'sm' }));
  el.appendChild(iconWrap);
  const textEl = document.createElement('span');
  textEl.className = 'toast__text';
  textEl.textContent = text;
  el.appendChild(textEl);
  document.body.appendChild(el);
  const timer = setTimeout(() => {
    el.classList.add('toast--leaving');
    setTimeout(() => el.remove(), 300);
  }, duration);
  el.close = () => {
    clearTimeout(timer);
    el.classList.add('toast--leaving');
    setTimeout(() => el.remove(), 300);
  };
  return el;
}
