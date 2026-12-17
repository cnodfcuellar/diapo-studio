/* ============================================================
   Modal — átomo (Semana 12)
   Modal dialog con overlay, contenido configurable, botones
   de aceptar/cancelar. Reemplaza window.prompt/confirm nativos.
   ============================================================ */
import { Heading } from '../typography/typography.js';
import { Button } from '../button/button.js';
import './modal.css';

export function Modal(props = {}) {
  const { title = '', body, acceptLabel = 'Aceptar', cancelLabel = 'Cancelar', onAccept, onCancel, showCancel = true, destructive = false } = props;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  const modal = document.createElement('div');
  modal.className = 'modal' + (destructive ? ' modal--destructive' : '');
  if (title) {
    const header = document.createElement('div');
    header.className = 'modal__header';
    header.appendChild(Heading({ level: 'h3', text: title }));
    modal.appendChild(header);
  }
  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'modal__body';
  if (typeof body === 'string') bodyWrap.textContent = body;
  else if (body instanceof Node) bodyWrap.appendChild(body);
  modal.appendChild(bodyWrap);
  const footer = document.createElement('div');
  footer.className = 'modal__footer';
  if (showCancel) {
    footer.appendChild(Button({ label: cancelLabel, variant: 'ghost', size: 'md', onClick: () => { if (typeof onCancel === 'function') onCancel(); close(); } }));
  }
  footer.appendChild(Button({ label: acceptLabel, variant: destructive ? 'danger' : 'primary', size: 'md', onClick: () => {
    const result = typeof onAccept === 'function' ? onAccept(bodyWrap) : undefined;
    if (result !== false) close();
  } }));
  modal.appendChild(footer);
  overlay.appendChild(modal);
  function close() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) { if (typeof onCancel === 'function') onCancel(); close(); }
  });
  const onKey = (e) => {
    if (e.key === 'Escape') { if (typeof onCancel === 'function') onCancel(); close(); document.removeEventListener('keydown', onKey); }
  };
  document.addEventListener('keydown', onKey);
  overlay.close = close;
  return overlay;
}

export function promptModal(opts = {}) {
  const { title = 'Introducir valor', value = '', placeholder = '', acceptLabel = 'Aceptar', cancelLabel = 'Cancelar', onAccept } = opts;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  input.placeholder = placeholder;
  input.className = 'modal__input';
  return Modal({
    title, body: input, acceptLabel, cancelLabel,
    onAccept: () => {
      const v = input.value.trim();
      if (!v) { input.focus(); return false; }
      if (typeof onAccept === 'function') onAccept(v);
    }
  });
}

export function confirmModal(opts = {}) {
  const { title = 'Confirmar', body = '¿Estás seguro?', acceptLabel = 'Aceptar', cancelLabel = 'Cancelar', destructive = false, onAccept } = opts;
  return Modal({ title, body, acceptLabel, cancelLabel, destructive, onAccept });
}
