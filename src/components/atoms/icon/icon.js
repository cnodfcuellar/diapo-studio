/* ============================================================
   Icon — átomo
   Iconos SVG inline. Set mínimo para Semana 1.
   ============================================================ */
import './icon.css';

const ICONS = {
  play:   '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/>',
  pause:  '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>',
  next:   '<polygon points="4 4 16 12 4 20 4 4" fill="currentColor"/><rect x="18" y="4" width="3" height="16" fill="currentColor"/>',
  prev:   '<polygon points="20 4 8 12 20 20 20 4" fill="currentColor"/><rect x="3" y="4" width="3" height="16" fill="currentColor"/>',
  plus:   '<line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" stroke-width="2"/><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2"/>',
  trash:  '<polyline points="3 6 5 6 21 6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 6l-2 14H7L5 6" fill="none" stroke="currentColor" stroke-width="2"/>',
  grid:   '<rect x="3" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2"/><rect x="14" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2"/><rect x="14" y="14" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2"/>',
  zoomOut: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" stroke-width="2"/><line x1="16" y1="16" x2="21" y2="21" stroke="currentColor" stroke-width="2"/>',
  zoomIn: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><line x1="11" y1="8" x2="11" y2="14" stroke="currentColor" stroke-width="2"/><line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" stroke-width="2"/><line x1="16" y1="16" x2="21" y2="21" stroke="currentColor" stroke-width="2"/>',
  target: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" stroke-width="2"/><line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" stroke-width="2"/><line x1="2" y1="12" x2="5" y2="12" stroke="currentColor" stroke-width="2"/><line x1="19" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="2"/>',
  cube:   '<path d="M12 2L22 7v10l-10 5L2 17V7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 7l10 5 10-5M12 12v10" fill="none" stroke="currentColor" stroke-width="2"/>',
  layers: '<polygon points="12 2 22 8 12 14 2 8 12 2" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="2 12 12 18 22 12" fill="none" stroke="currentColor" stroke-width="2"/>',
  close:  '<line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>',
  edit:   '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>',
  save:   '<path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" fill="currentColor"/>',
  copy:   '<rect x="9" y="9" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" fill="none" stroke="currentColor" stroke-width="2"/>'
};

export function Icon(props = {}) {
  const { name = 'cube', size = 'md' } = props;
  const svgNS = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(svgNS, 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('aria-hidden', 'true');
  el.classList.add('icon', `icon--${size}`);
  el.innerHTML = ICONS[name] || ICONS.cube;
  return el;
}

export function iconNames() {
  return Object.keys(ICONS);
}
