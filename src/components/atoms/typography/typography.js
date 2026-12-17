/* ============================================================
   Typography — átomo
   Helpers de texto: Heading, Text.
   ============================================================ */
import './typography.css';

export function Heading(props = {}) {
  const { level = 'h2', text = '' } = props;
  const tag = level === 'h1' ? 'h1' : level === 'h3' ? 'h3' : 'h2';
  const el = document.createElement(tag);
  el.className = `heading heading--${level}`;
  el.textContent = text;
  return el;
}

export function Text(props = {}) {
  const { text = '', tone } = props;
  const el = document.createElement('p');
  el.className = 'text' + (tone ? ` text--${tone}` : '');
  el.textContent = text;
  return el;
}
