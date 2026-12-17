/* ============================================================
   Registry de componentes — Diapo Studio
   Lista centralizada de todos los componentes atómicos disponibles.
   Antes de crear un componente nuevo, consultar este registro.
   ============================================================ */
import { Button } from './atoms/button/button.js';
import { Icon, iconNames } from './atoms/icon/icon.js';
import { Label } from './atoms/label/label.js';
import { Badge } from './atoms/badge/badge.js';
import { Heading, Text } from './atoms/typography/typography.js';
import { Input } from './atoms/inputs/input.js';
import { Select } from './atoms/inputs/select.js';
import { Slider } from './atoms/inputs/slider.js';
import { Toggle } from './atoms/inputs/toggle.js';
import { PropertyField } from './molecules/property-field/property-field.js';
import { ZoomControl } from './molecules/zoom-control/zoom-control.js';
import { PropertiesPanel } from './organisms/properties-panel/properties-panel.js';
import { SequencePanel } from './organisms/sequence-panel/sequence-panel.js';
import { PresentationSettings } from './organisms/presentation-settings/presentation-settings.js';
import { HomeScreen } from './organisms/home-screen/home-screen.js';
import { ProjectSelector } from './molecules/project-selector/project-selector.js';

/**
 * Cada entrada: { name, level, factory, props, description }
 * `factory` recibe props y devuelve HTMLElement.
 * `props` es un array de ejemplos para la galería.
 */
export const registry = [
  {
    name: 'Button',
    level: 'atom',
    description: 'Botón con variantes primary/ghost/icon/danger y tamaños sm/md/lg.',
    factory: Button,
    examples: [
      { label: 'Primario', variant: 'primary' },
      { label: 'Ghost', variant: 'ghost' },
      { label: 'Peligro', variant: 'danger' },
      { label: 'Disabled', variant: 'primary', disabled: true },
      { label: 'Pequeño', variant: 'ghost', size: 'sm' },
      { label: 'Grande', variant: 'primary', size: 'lg' }
    ]
  },
  {
    name: 'Icon',
    level: 'atom',
    description: 'Iconos SVG inline. Set mínimo de 12 iconos para Semana 1.',
    factory: Icon,
    examples: iconNames().map(name => ({ name, size: 'md' }))
  },
  {
    name: 'Label',
    level: 'atom',
    description: 'Etiqueta de campo con helper opcional.',
    factory: Label,
    examples: [
      { text: 'Nombre del proyecto' },
      { text: 'Título', helper: 'Aparece en la cabecera de la diapositiva.' },
      { text: 'Requerido', required: true }
    ]
  },
  {
    name: 'Badge',
    level: 'atom',
    description: 'Etiqueta de estado / categoría con 5 tonos.',
    factory: Badge,
    examples: [
      { text: 'Raíz', tone: 'accent' },
      { text: 'OK', tone: 'success' },
      { text: 'Pendiente', tone: 'warning' },
      { text: 'Error', tone: 'danger' },
      { text: 'Default', tone: 'default' }
    ]
  },
  {
    name: 'Heading',
    level: 'atom',
    description: 'Encabezados h1/h2/h3.',
    factory: Heading,
    examples: [
      { level: 'h1', text: 'Encabezado H1' },
      { level: 'h2', text: 'Encabezado H2' },
      { level: 'h3', text: 'Encabezado H3' }
    ]
  },
  {
    name: 'Text',
    level: 'atom',
    description: 'Texto de párrafo con tonos normal / muted / dim.',
    factory: Text,
    examples: [
      { text: 'Texto de párrafo en color principal.' },
      { text: 'Texto muted, útil para descripciones.', tone: 'muted' },
      { text: 'Texto dim, para detalles secundarios.', tone: 'dim' }
    ]
  },
  {
    name: 'Input',
    level: 'atom',
    description: 'Campo de entrada. Variantes text / number / search.',
    factory: Input,
    examples: [
      { type: 'text', placeholder: 'Nombre del proyecto' },
      { type: 'number', value: 3.5, step: 0.5 },
      { type: 'search', placeholder: 'Buscar elemento...' }
    ]
  },
  {
    name: 'Select',
    level: 'atom',
    description: 'Dropdown nativo. Útil para plantillas y enumeraciones.',
    factory: Select,
    examples: [
      {
        value: 'title+subtitle',
        options: [
          { value: 'title', label: 'Solo título' },
          { value: 'title+subtitle', label: 'Título + subtítulo' },
          { value: 'title+paragraph', label: 'Título + párrafo' },
          { value: 'title+list', label: 'Título + lista' }
        ]
      }
    ]
  },
  {
    name: 'Slider',
    level: 'atom',
    description: 'Input range con label y valor visible. API: setValue(v).',
    factory: Slider,
    examples: [
      { label: 'Intervalo de auto-play', value: 3000, min: 1000, max: 10000, step: 500, suffix: ' ms' },
      { label: 'Volumen', value: 60, min: 0, max: 100, step: 5, suffix: '%' },
      { label: 'Opacidad', value: 0.85, min: 0, max: 1, step: 0.05, format: (v) => v.toFixed(2) }
    ]
  },
  {
    name: 'Toggle',
    level: 'atom',
    description: 'Switch estilizado (checkbox + label + helper). API: setChecked(bool).',
    factory: Toggle,
    examples: [
      { label: 'Auto-play', helper: 'Reproducir automáticamente.', checked: true },
      { label: 'Loop', helper: 'Volver al principio al terminar.', checked: false },
      { label: 'Mostrar grid', checked: true }
    ]
  },
  {
    name: 'PropertyField',
    level: 'molecule',
    description: 'Label + Input compuestos. Reutilizable en cualquier panel de propiedades.',
    factory: PropertyField,
    examples: [
      { label: 'Posición X', inputType: 'number', value: 4, step: 0.5 },
      { label: 'Título', value: 'Núcleo del Sistema' },
      { label: 'Rotación', inputType: 'number', value: 90, step: 15, suffix: '°', helper: 'Grados alrededor del eje Y.' }
    ]
  },
  {
    name: 'ZoomControl',
    level: 'molecule',
    description: 'Botones +/− + porcentaje + reset. Compuesto de Button + Icon. Emite callbacks; el porcentaje se actualiza vía setPercent().',
    factory: ZoomControl,
    examples: [
      { percent: 100 },
      { percent: 65 },
      { percent: 140, showReset: false }
    ]
  },
  {
    name: 'PropertiesPanel',
    level: 'organism',
    description: 'Primer organismo. Compone Heading + Badge + PropertyField + Button. Edita un nodo seleccionado. API: setNode(node) / clear().',
    factory: PropertiesPanel,
    examples: [
      // Ejemplos en galería: se "cargan" tras el montaje usando setNode.
      { node: { id: 'demo-1', name: 'Núcleo del Sistema', type: 'slide', position: { x: -3, y: 1, z: 2 }, rotationY: 0 } },
      { node: null } // estado vacío
    ]
  },
  {
    name: 'SequencePanel',
    level: 'organism',
    description: 'Lista ordenada de diapositivas. Arrastrar para reordenar, botones subir/bajar, eliminar. API: setSlides(list, activeId) / setActive(id).',
    factory: SequencePanel,
    examples: [
      {
        slides: [
          { id: 's1', name: 'Núcleo del Sistema', template: 'title+subtitle', color: '#7c9cff' },
          { id: 's2', name: 'Visión Estratégica', template: 'title+paragraph', color: '#ff7c9c' },
          { id: 's3', name: 'Puntos Clave', template: 'title+list', color: '#3fb950' }
        ],
        activeId: 's2'
      },
      { slides: [] }
    ]
  },
  {
    name: 'PresentationSettings',
    level: 'organism',
    description: 'Ajustes de presentación. Compone Slider + Toggle. API: setSettings(settings).',
    factory: PresentationSettings,
    examples: [
      {
        settings: {
          autoPlayInterval: 3000,
          loop: false,
          autoPlayOnEnter: false,
          fadeTransition: true
        }
      },
      {
        settings: {
          autoPlayInterval: 5000,
          loop: true,
          autoPlayOnEnter: true,
          fadeTransition: false
        }
      }
    ]
  },
  {
    name: 'HomeScreen',
    level: 'organism',
    description: 'Pantalla inicial con la lista de proyectos guardados. API: refresh().',
    factory: HomeScreen,
    examples: [
      {}
    ]
  },
  {
    name: 'ProjectSelector',
    level: 'molecule',
    description: 'Dropdown del topbar para cambiar/crear/eliminar proyecto activo. API: refresh().',
    factory: ProjectSelector,
    examples: [
      { activeId: null },
      { activeId: 'demo' }
    ]
  }
];

/** Listar todos los nombres de componentes — utilidad para revisiones. */
export function listComponents() {
  return registry.map(c => ({ name: c.name, level: c.level }));
}

export function listLevels() {
  return [...new Set(registry.map(c => c.level))];
}

/** Buscar un componente por nombre. */
export function findComponent(name) {
  return registry.find(c => c.name === name);
}
