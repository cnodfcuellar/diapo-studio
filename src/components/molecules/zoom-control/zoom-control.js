/* ============================================================
   ZoomControl — molécula (Semana 3)
   Botón zoom-out + porcentaje + botón zoom-in + botón reset.
   ============================================================ */
import { Button } from '../../atoms/button/button.js';
import { Icon } from '../../atoms/icon/icon.js';
import './zoom-control.css';

export function ZoomControl(props = {}) {
  const { onZoomIn, onZoomOut, onReset, percent = 100, showReset = true } = props;
  const el = document.createElement('div');
  el.className = 'zoom-control';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Control de zoom');
  const outBtn = Button({ variant: 'icon', size: 'md', title: 'Alejar (−)', onClick: () => onZoomOut && onZoomOut() });
  outBtn.appendChild(Icon({ name: 'zoomOut', size: 'md' }));
  el.appendChild(outBtn);
  const pct = document.createElement('span');
  pct.className = 'zoom-control__pct';
  pct.textContent = `${Math.round(percent)}%`;
  pct.title = 'Zoom relativo a la vista inicial';
  el.appendChild(pct);
  const inBtn = Button({ variant: 'icon', size: 'md', title: 'Acercar (+)', onClick: () => onZoomIn && onZoomIn() });
  inBtn.appendChild(Icon({ name: 'zoomIn', size: 'md' }));
  el.appendChild(inBtn);
  if (showReset) {
    const resetBtn = Button({ variant: 'icon', size: 'md', title: 'Restablecer vista (0)', onClick: () => onReset && onReset() });
    resetBtn.appendChild(Icon({ name: 'target', size: 'md' }));
    el.appendChild(resetBtn);
  }
  el.setPercent = function (p) { pct.textContent = `${Math.round(p)}%`; };
  return el;
}
