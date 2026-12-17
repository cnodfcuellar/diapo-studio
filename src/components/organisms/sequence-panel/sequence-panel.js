/* ============================================================
   SequencePanel — organismo (Semana 8)
   Panel lateral que muestra la secuencia de diapositivas en orden
   y permite reordenarlas, eliminarlas y añadir nuevas.

   El panel NO conoce la escena ni el motor. Recibe:
     - slides: [{ id, name, template, color }, ...] en orden
     - currentId: id del slide seleccionado (opcional, resaltado)
   Emite callbacks:
     - onReorder(newOrder)  al mover un slide (arrastrar o flechas)
     - onRemove(id)         al pulsar eliminar
     - onSelect(id)         al hacer clic en un item
     - onAdd()              al pulsar "Añadir diapositiva"
     - onClose()           al pulsar cerrar

   API del elemento:
     - el.setSlides(slides, currentId)
     - el.setActive(id)
   ============================================================ */
import { Heading } from '../../atoms/typography/typography.js';
import { Text } from '../../atoms/typography/typography.js';
import { Button } from '../../atoms/button/button.js';
import { Icon } from '../../atoms/icon/icon.js';
import { Badge } from '../../atoms/badge/badge.js';
import './sequence-panel.css';

/**
 * @typedef {Object} SequencePanelProps
 * @property {Function} [onReorder]  (newOrder: string[]) => void
 * @property {Function} [onRemove]   (id: string) => void
 * @property {Function} [onSelect]   (id: string) => void
 * @property {Function} [onAdd]      () => void
 * @property {Function} [onClose]    () => void
 */
export function SequencePanel(props = {}) {
  const { onReorder, onRemove, onSelect, onAdd, onClose } = props;

  const el = document.createElement('aside');
  el.className = 'seq-panel';
  el.setAttribute('aria-label', 'Secuencia de la presentación');

  // --- Header ---
  const header = document.createElement('div');
  header.className = 'seq-panel__header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'seq-panel__title';
  titleWrap.appendChild(Heading({ level: 'h3', text: 'Secuencia' }));
  header.appendChild(titleWrap);

  const closeBtn = Button({
    variant: 'icon',
    size: 'sm',
    title: 'Cerrar panel',
    onClick: () => onClose && onClose()
  });
  closeBtn.appendChild(Icon({ name: 'close', size: 'sm' }));
  header.appendChild(closeBtn);
  el.appendChild(header);

  // --- Body: lista de items ---
  const body = document.createElement('div');
  body.className = 'seq-panel__body';
  el.appendChild(body);

  // --- Footer: botón Añadir ---
  const footer = document.createElement('div');
  footer.className = 'seq-panel__footer';
  const addBtn = Button({
    label: '+ Añadir diapositiva',
    variant: 'ghost',
    size: 'sm',
    onClick: () => onAdd && onAdd()
  });
  footer.appendChild(addBtn);
  el.appendChild(footer);

  // Estado interno
  let _slides = [];
  let _activeId = null;
  let _dragId = null;

  function render() {
    body.innerHTML = '';
    if (!_slides.length) {
      const empty = document.createElement('div');
      empty.className = 'seq-panel__empty';
      empty.appendChild(Text({ text: 'No hay diapositivas en la secuencia.', tone: 'muted' }));
      const hint = document.createElement('div');
      hint.className = 'seq-panel__hint';
      hint.textContent = 'Pulsa "Añadir diapositiva" para crear una.';
      empty.appendChild(hint);
      body.appendChild(empty);
      return;
    }

    _slides.forEach((s, i) => {
      const item = document.createElement('div');
      item.className = 'seq-item' + (s.id === _activeId ? ' seq-item--active' : '');
      item.dataset.id = s.id;
      item.draggable = true;

      // Handle de arrastre
      const handle = document.createElement('span');
      handle.className = 'seq-item__handle';
      handle.title = 'Arrastrar para reordenar';
      handle.textContent = '⋮⋮';
      item.appendChild(handle);

      // Índice
      const index = document.createElement('span');
      index.className = 'seq-item__index';
      index.textContent = String(i + 1);
      item.appendChild(index);

      // Color del slide (banda vertical)
      const swatch = document.createElement('span');
      swatch.className = 'seq-item__swatch';
      swatch.style.background = s.color || '#7c9cff';
      item.appendChild(swatch);

      // Nombre + badge plantilla
      const info = document.createElement('div');
      info.className = 'seq-item__info';
      const name = document.createElement('div');
      name.className = 'seq-item__name';
      name.textContent = s.name || s.id;
      name.title = s.name || s.id;  // tooltip con el nombre completo
      info.appendChild(name);
      info.appendChild(Badge({ text: s.template || 'slide', tone: 'default' }));
      item.appendChild(info);

      // Botones: subir / bajar / eliminar
      const actions = document.createElement('div');
      actions.className = 'seq-item__actions';

      const upBtn = Button({
        variant: 'icon', size: 'sm', title: 'Subir',
        onClick: (e) => {
          e.stopPropagation();
          if (i > 0) {
            const order = _slides.map(s => s.id);
            [order[i - 1], order[i]] = [order[i], order[i - 1]];
            onReorder && onReorder(order);
          }
        }
      });
      upBtn.appendChild(Icon({ name: 'prev', size: 'sm' }));
      upBtn.querySelector('svg').style.transform = 'rotate(90deg)';
      actions.appendChild(upBtn);

      const downBtn = Button({
        variant: 'icon', size: 'sm', title: 'Bajar',
        onClick: (e) => {
          e.stopPropagation();
          if (i < _slides.length - 1) {
            const order = _slides.map(s => s.id);
            [order[i + 1], order[i]] = [order[i], order[i + 1]];
            onReorder && onReorder(order);
          }
        }
      });
      downBtn.appendChild(Icon({ name: 'next', size: 'sm' }));
      downBtn.querySelector('svg').style.transform = 'rotate(90deg)';
      actions.appendChild(downBtn);

      const removeBtn = Button({
        variant: 'icon', size: 'sm', title: 'Quitar de la secuencia',
        onClick: (e) => {
          e.stopPropagation();
          onRemove && onRemove(s.id);
        }
      });
      removeBtn.appendChild(Icon({ name: 'trash', size: 'sm' }));
      actions.appendChild(removeBtn);

      item.appendChild(actions);

      // Clic en el item → onSelect
      item.addEventListener('click', () => {
        onSelect && onSelect(s.id);
      });

      // Drag & drop
      item.addEventListener('dragstart', (e) => {
        _dragId = s.id;
        item.classList.add('seq-item--dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', s.id); } catch (_) {}
      });
      item.addEventListener('dragend', () => {
        item.classList.remove('seq-item--dragging');
        _dragId = null;
        body.querySelectorAll('.seq-item--drop').forEach(n => n.classList.remove('seq-item--drop'));
      });
      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (_dragId && _dragId !== s.id) item.classList.add('seq-item--drop');
      });
      item.addEventListener('dragleave', () => {
        item.classList.remove('seq-item--drop');
      });
      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('seq-item--drop');
        if (!_dragId || _dragId === s.id) return;
        const order = _slides.map(x => x.id);
        const from = order.indexOf(_dragId);
        const to = order.indexOf(s.id);
        if (from < 0 || to < 0 || from === to) return;
        order.splice(from, 1);
        order.splice(to, 0, _dragId);
        onReorder && onReorder(order);
      });

      body.appendChild(item);
    });
  }

  // API pública
  el.setSlides = function (slides, activeId) {
    _slides = Array.isArray(slides) ? slides : [];
    _activeId = activeId ?? _activeId;
    render();
  };
  el.setActive = function (id) {
    _activeId = id;
    render();
  };

  // Render inicial
  render();

  return el;
}
