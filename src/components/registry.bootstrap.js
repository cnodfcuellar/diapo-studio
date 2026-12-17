/* Bootstrap de la galería de componentes — montaje en #app */
import { registry } from './registry.js';
import { Button } from './atoms/button/button.js';
import { Badge } from './atoms/badge/badge.js';
import { Heading, Text } from './atoms/typography/typography.js';

const LEVEL_LABEL = {
  atom: 'Átomos',
  molecule: 'Moléculas',
  organism: 'Organismos',
  template: 'Templates',
  page: 'Pages'
};

function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';

  const gallery = document.createElement('div');
  gallery.className = 'gallery';

  // Header
  const header = document.createElement('div');
  header.className = 'gallery__header';
  header.appendChild(Heading({ level: 'h1', text: 'Diapo Studio · Galería ' }));
  header.appendChild(Text({
    text: 'Biblioteca de componentes reutilizables. Atomic Design — átomos, moléculas y organismos (Semana 12).',
    tone: 'muted'
  }));

  const atomCount = registry.filter(c => c.level === 'atom').length;
  const molCount = registry.filter(c => c.level === 'molecule').length;
  const orgCount = registry.filter(c => c.level === 'organism').length;
  const stats = document.createElement('div');
  stats.className = 'gallery__stats';
  stats.innerHTML = `<span>Átomos: <strong>${atomCount}</strong></span>
                     <span>Moléculas: <strong>${molCount}</strong></span>
                     <span>Organismos: <strong>${orgCount}</strong></span>
                     <span>Semana: <strong>12</strong></span>`;
  header.appendChild(stats);

  header.appendChild(Button({
    label: '← Volver al editor',
    variant: 'ghost',
    size: 'sm',
    onClick: () => location.href = '/'
  }));

  gallery.appendChild(header);

  // Sección por nivel (orden fijo)
  ['atom', 'molecule', 'organism'].forEach(level => {
    const comps = registry.filter(c => c.level === level);
    if (!comps.length) return;

    const section = document.createElement('div');
    section.className = 'gallery__section';

    const sectionHeader = document.createElement('div');
    sectionHeader.className = 'gallery__section-header';
    sectionHeader.appendChild(Heading({ level: 'h2', text: LEVEL_LABEL[level] }));
    sectionHeader.appendChild(Badge({ text: level, tone: 'accent' }));
    section.appendChild(sectionHeader);

    comps.forEach(comp => {
      const card = document.createElement('div');
      card.className = 'gallery__component';

      const cardHeader = document.createElement('div');
      cardHeader.className = 'gallery__component-header';
      cardHeader.innerHTML = `<span class="gallery__component-name">${comp.name}</span>
                              <span class="gallery__component-desc">${comp.description}</span>`;
      card.appendChild(cardHeader);

      const stage = document.createElement('div');
      stage.className = 'gallery__component-stage';
      comp.examples.forEach(ex => {
        const node = ex.node;
        const slides = ex.slides;
        const activeId = ex.activeId;
        const settings = ex.settings;
        const props = { ...ex };
        delete props.node;
        delete props.slides;
        delete props.activeId;
        delete props.settings;
        const instance = comp.factory(props);
        // Si el ejemplo incluye un nodo para un organismo, cargarlo tras montar
        if (node !== undefined && typeof instance.setNode === 'function') {
          instance.setNode(node);
        }
        // Si el ejemplo incluye slides (SequencePanel), cargarlas tras montar
        if (slides !== undefined && typeof instance.setSlides === 'function') {
          instance.setSlides(slides, activeId);
        }
        // Si el ejemplo incluye settings (PresentationSettings), cargarlos tras montar
        if (settings !== undefined && typeof instance.setSettings === 'function') {
          instance.setSettings(settings);
        }
        stage.appendChild(instance);
      });
      card.appendChild(stage);

      section.appendChild(card);
    });

    gallery.appendChild(section);
  });

  // Footer
  const footer = document.createElement('div');
  footer.className = 'gallery__footer';
  footer.textContent = 'Diapo Studio · Demo 1.0.0 · Semana 12 — Átomos, moléculas y organismos. Toda molécula se compone de átomos; todo organismo, de moléculas.';
  gallery.appendChild(footer);

  app.appendChild(gallery);
}

render();
