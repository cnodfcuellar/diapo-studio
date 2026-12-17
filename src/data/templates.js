/* ============================================================
   Slide Templates — Diapo Studio (Semana 6)
   Catálogo de plantillas de diapositiva.
   ============================================================ */

export const SLIDE_TEMPLATES = {
  'title': {
    id: 'title',
    label: 'Solo título',
    width: 960,
    height: 540,
    fields: [{ key: 'title', type: 'text', label: 'Título' }],
    defaultContent: { title: 'Título principal' },
    render: (d) => `
      <div class="slide__inner slide__inner--center">
        <div class="slide__badge">Diapositiva</div>
        <div class="slide__title slide__title--xl" data-prop="title" contenteditable="false">${escapeHtml(d.title || '')}</div>
      </div>
    `
  },
  'title+subtitle': {
    id: 'title+subtitle',
    label: 'Título + subtítulo',
    width: 960,
    height: 600,
    fields: [{ key: 'title', type: 'text', label: 'Título' }, { key: 'subtitle', type: 'text', label: 'Subtítulo' }],
    defaultContent: { title: 'Título de la diapositiva', subtitle: 'Subtítulo o descripción corta.' },
    render: (d) => `
      <div class="slide__inner">
        <div class="slide__badge">Diapositiva</div>
        <div class="slide__title" data-prop="title" contenteditable="false">${escapeHtml(d.title || '')}</div>
        <div class="slide__subtitle" data-prop="subtitle" contenteditable="false">${escapeHtml(d.subtitle || '')}</div>
      </div>
    `
  },
  'title+paragraph': {
    id: 'title+paragraph',
    label: 'Título + párrafo',
    width: 1080,
    height: 780,
    fields: [{ key: 'title', type: 'text', label: 'Título' }, { key: 'paragraph', type: 'text', label: 'Párrafo', multiline: true }],
    defaultContent: { title: 'Concepto clave', paragraph: 'Desarrolla aquí la idea en uno o dos párrafos. Concéntrate en un único mensaje por diapositiva.' },
    render: (d) => `
      <div class="slide__inner slide__inner--prose">
        <div class="slide__badge">Diapositiva</div>
        <div class="slide__title" data-prop="title" contenteditable="false">${escapeHtml(d.title || '')}</div>
        <div class="slide__paragraph" data-prop="paragraph" contenteditable="false">${escapeHtml(d.paragraph || '')}</div>
      </div>
    `
  },
  'title+list': {
    id: 'title+list',
    label: 'Título + lista (3 ítems)',
    width: 1080,
    height: 780,
    fields: [{ key: 'title', type: 'text', label: 'Título' }, { key: 'item1', type: 'text', label: 'Ítem 1' }, { key: 'item2', type: 'text', label: 'Ítem 2' }, { key: 'item3', type: 'text', label: 'Ítem 3' }],
    defaultContent: { title: 'Puntos clave', item1: 'Primer punto', item2: 'Segundo punto', item3: 'Tercer punto' },
    render: (d) => `
      <div class="slide__inner slide__inner--list">
        <div class="slide__badge">Diapositiva</div>
        <div class="slide__title" data-prop="title" contenteditable="false">${escapeHtml(d.title || '')}</div>
        <ul class="slide__list">
          <li data-prop="item1" contenteditable="false">${escapeHtml(d.item1 || '')}</li>
          <li data-prop="item2" contenteditable="false">${escapeHtml(d.item2 || '')}</li>
          <li data-prop="item3" contenteditable="false">${escapeHtml(d.item3 || '')}</li>
        </ul>
      </div>
    `
  }
};

export const SLIDE_TEMPLATE_LIST = Object.values(SLIDE_TEMPLATES);

export function getTemplate(id) {
  return SLIDE_TEMPLATES[id] || SLIDE_TEMPLATES['title+subtitle'];
}

export function templateIds() {
  return Object.keys(SLIDE_TEMPLATES);
}

export function templateOptions() {
  return SLIDE_TEMPLATE_LIST.map(t => ({ value: t.id, label: t.label }));
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
