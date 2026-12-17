/* ============================================================
   Button — átomo
   Factory function. Sin estado global. Reentrante.
   ============================================================ */
import './button.css';

export function Button(props = {}) {
  const { label = '', variant = 'primary', size = 'md', disabled = false, onClick, title } = props;
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `btn btn--${variant} btn--${size}`;
  el.textContent = label;
  if (title) el.title = title;
  if (disabled) { el.disabled = true; el.classList.add('btn--disabled'); }
  if (typeof onClick === 'function') {
    el.addEventListener('click', (e) => { if (!disabled) onClick(e); });
  }
  return el;
}
