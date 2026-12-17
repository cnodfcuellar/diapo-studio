/* ============================================================
   SaveIndicator — átomo (Semana 12)
   Indicador visual del estado de guardado en el topbar.
   ============================================================ */
import { Icon } from '../icon/icon.js';
import './save-indicator.css';

export function SaveIndicator(props = {}) {
  const { state = 'idle' } = props;
  const el = document.createElement('span');
  el.className = `save-indicator save-indicator--${state}`;
  el.title = state === 'saving' ? 'Guardando…' : (state === 'saved' ? 'Guardado' : '');
  el.appendChild(Icon({ name: 'save', size: 'sm' }));
  const label = document.createElement('span');
  label.className = 'save-indicator__label';
  label.textContent = state === 'saving' ? 'Guardando…' : (state === 'saved' ? 'Guardado' : '');
  el.appendChild(label);
  el.setState = function (newState) {
    el.className = `save-indicator save-indicator--${newState}`;
    label.textContent = newState === 'saving' ? 'Guardando…' : (newState === 'saved' ? 'Guardado' : '');
    el.title = newState === 'saving' ? 'Guardando…' : (newState === 'saved' ? 'Guardado' : '');
    if (newState === 'saved') {
      clearTimeout(el._timer);
      el._timer = setTimeout(() => {
        el.className = 'save-indicator save-indicator--idle';
        label.textContent = '';
      }, 2000);
    }
  };
  return el;
}
