/* ============================================================
   PropertyField — molécula
   Label (átomo) + Input (átomo). Compuesto reutilizable para el
   futuro panel de propiedades.
   ============================================================ */
import { Label } from '../../atoms/label/label.js';
import { Input } from '../../atoms/inputs/input.js';
import './property-field.css';

export function PropertyField(props = {}) {
  const { label = '', helper, inputType = 'text', value = '', min = null, max = null, step = null, suffix, onChange, onCommit } = props;
  const el = document.createElement('div');
  el.className = 'property-field';
  el.appendChild(Label({ text: label, helper }));
  const row = document.createElement('div');
  row.className = 'property-field__row';
  row.appendChild(Input({ type: inputType, value, min, max, step, onChange, onCommit }));
  if (suffix) {
    const s = document.createElement('span');
    s.className = 'property-field__suffix';
    s.textContent = suffix;
    row.appendChild(s);
  }
  el.appendChild(row);
  return el;
}
