/* ============================================================
   PropertiesPanel — organismo (Semana 4)
   Primer organismo del proyecto. Compone:
     - Heading (átomo) para el título
     - Badge (átomo) para el tipo de nodo
     - PropertyField (molécula) para cada propiedad editable
     - Button (átomo) para acciones (p. ej. cerrar / borrar)

   El panel NO conoce ni al motor ni al proyecto. Recibe un "nodo"
   (POJO con id, name, position, rotationY) y emite callbacks cuando
   una propiedad cambia. El componente padre (App) es quien aplica
   los cambios al motor 3D.

   API:
     - PropertiesPanel(props) → HTMLElement
     - el.setNode(nodeData)  carga un nodo en el panel
     - el.clear()            vacía el panel (sin selección)
     - props.onPropCommit(prop, value)  al confirmar (Enter / blur)
     - props.onClose()  al pulsar el botón cerrar
   ============================================================ */
import { Heading } from '../../atoms/typography/typography.js';
import { Badge } from '../../atoms/badge/badge.js';
import { Text } from '../../atoms/typography/typography.js';
import { Button } from '../../atoms/button/button.js';
import { Icon } from '../../atoms/icon/icon.js';
import { PropertyField } from '../../molecules/property-field/property-field.js';
import { Select } from '../../atoms/inputs/select.js';
import { Label } from '../../atoms/label/label.js';
import { templateOptions, getTemplate } from '../../../data/templates.js';
import './properties-panel.css';

/**
 * @typedef {Object} PropertiesPanelProps
 * @property {Function} [onPropCommit]  (prop, value) => void
 * @property {Function} [onClose]  () => void
 * @property {Function} [onEditContent]  () => void — abre edición inline del slide
 */
export function PropertiesPanel(props = {}) {
  const { onPropCommit, onClose, onEditContent } = props;

  const el = document.createElement('aside');
  el.className = 'props-panel';
  el.setAttribute('aria-label', 'Panel de propiedades');

  // --- Header ---
  const header = document.createElement('div');
  header.className = 'props-panel__header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'props-panel__title';
  titleWrap.appendChild(Heading({ level: 'h3', text: 'Propiedades' }));
  header.appendChild(titleWrap);

  const closeBtn = Button({
    variant: 'icon',
    size: 'sm',
    title: 'Cerrar panel',
    onClick: () => onClose && onClose()
  });
  closeBtn.appendChild(Icon({ name: 'close', size: 'sm' }));
  closeBtn.classList.add('props-panel__close');
  header.appendChild(closeBtn);
  el.appendChild(header);

  // --- Body ---
  const body = document.createElement('div');
  body.className = 'props-panel__body';
  el.appendChild(body);

  // --- Estado vacío ---
  function renderEmpty() {
    body.innerHTML = '';
    const empty = document.createElement('div');
    empty.className = 'props-panel__empty';
    empty.appendChild(Text({
      text: 'Ningún nodo seleccionado.',
      tone: 'muted'
    }));
    const hint = document.createElement('div');
    hint.className = 'props-panel__hint';
    hint.textContent = 'Clic en un nodo de la escena para editar sus propiedades.';
    empty.appendChild(hint);
    body.appendChild(empty);
  }

  // --- Render de un nodo ---
  function renderNode(node) {
    body.innerHTML = '';

    // Fila de identidad: nombre + badge tipo
    const identity = document.createElement('div');
    identity.className = 'props-panel__identity';

    const nameField = PropertyField({
      label: 'Nombre',
      value: node.name || '',
      onCommit: (v) => onPropCommit && onPropCommit('name', v)
    });
    identity.appendChild(nameField);

    const badgeRow = document.createElement('div');
    badgeRow.className = 'props-panel__badge-row';
    badgeRow.appendChild(Badge({ text: node.type || 'nodo', tone: 'accent' }));
    const idSpan = document.createElement('span');
    idSpan.className = 'props-panel__id';
    idSpan.textContent = `id: ${node.id}`;
    badgeRow.appendChild(idSpan);
    identity.appendChild(badgeRow);
    body.appendChild(identity);

    // Contenido — solo para nodos tipo "slide"
    if (node.type === 'slide') {
      const sepContent = document.createElement('div');
      sepContent.className = 'props-panel__sep';
      sepContent.textContent = 'Contenido';
      body.appendChild(sepContent);

      // Selector de plantilla (Semana 6)
      const templateWrap = document.createElement('div');
      templateWrap.className = 'property-field'; // reutiliza layout de PropertyField
      templateWrap.appendChild(Label({ text: 'Plantilla' }));
      const selWrap = document.createElement('div');
      selWrap.className = 'property-field__row';
      const selectEl = Select({
        value: node.template || 'title+subtitle',
        options: templateOptions(),
        onCommit: (v) => onPropCommit && onPropCommit('template', v)
      });
      selWrap.appendChild(selectEl);
      templateWrap.appendChild(selWrap);
      body.appendChild(templateWrap);

      // Campos dinámicos según plantilla actual
      const tpl = getTemplate(node.template);
      tpl.fields.forEach(field => {
        const pf = PropertyField({
          label: field.label,
          value: node[field.key] ?? '',
          onCommit: (v) => onPropCommit && onPropCommit(field.key, v)
        });
        body.appendChild(pf);
      });

      // Botón para editar inline en la escena
      if (onEditContent) {
        const editBtn = Button({
          label: 'Editar en la escena',
          variant: 'ghost',
          size: 'sm',
          onClick: () => onEditContent()
        });
        editBtn.style.marginTop = '4px';
        body.appendChild(editBtn);
      }
    }

    // Separador
    const sep1 = document.createElement('div');
    sep1.className = 'props-panel__sep';
    sep1.textContent = 'Posición';
    body.appendChild(sep1);

    // Posición X / Y / Z
    const pos = node.position || { x: 0, y: 0, z: 0 };
    ['x', 'y', 'z'].forEach(axis => {
      const pf = PropertyField({
        label: `Posición ${axis.toUpperCase()}`,
        inputType: 'number',
        value: pos[axis] ?? 0,
        step: 0.5,
        onCommit: (v) => {
          const num = parseFloat(v);
          if (!Number.isFinite(num)) return;
          onPropCommit && onPropCommit(`position.${axis}`, num);
        }
      });
      body.appendChild(pf);
    });

    // Separador rotación
    const sep2 = document.createElement('div');
    sep2.className = 'props-panel__sep';
    sep2.textContent = 'Rotación';
    body.appendChild(sep2);

    const rotField = PropertyField({
      label: 'Rotación Y',
      inputType: 'number',
      value: node.rotationY ?? 0,
      step: 15,
      suffix: '°',
      helper: 'Grados alrededor del eje vertical.',
      onCommit: (v) => {
        const num = parseFloat(v);
        if (!Number.isFinite(num)) return;
        onPropCommit && onPropCommit('rotationY', num);
      }
    });
    body.appendChild(rotField);
  }

  // API pública del elemento
  el.setNode = function (node) {
    if (!node) { renderEmpty(); return; }
    renderNode(node);
  };
  el.clear = renderEmpty;

  // Estado inicial
  renderEmpty();

  return el;
}
