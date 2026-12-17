/* ============================================================
   HomeScreen — organismo (Semana 11)
   Pantalla inicial con la lista de proyectos guardados en localStorage.
   Permite crear uno nuevo, importar un JSON, abrir un proyecto,
   duplicarlo, eliminarlo o renombrarlo.

   API:
     - HomeScreen(props) → HTMLElement
     - props.onOpenProject(id)        al hacer clic en un proyecto
     - props.onNewProject()           al pulsar "+ Nuevo proyecto"
     - props.onImportJSON()           al pulsar "Importar JSON"
     - el.refresh()                   recarga la lista de proyectos desde storage
   ============================================================ */
import { Heading } from '../../atoms/typography/typography.js';
import { Text } from '../../atoms/typography/typography.js';
import { Button } from '../../atoms/button/button.js';
import { Icon } from '../../atoms/icon/icon.js';
import { Badge } from '../../atoms/badge/badge.js';
import { promptModal, confirmModal } from '../../atoms/modal/modal.js';
import { listProjects, deleteProject, renameProject, duplicateProject } from '../../../data/storage.js';
import { listDemos } from '../../../data/demos.js';
import './home-screen.css';

/**
 * @typedef {Object} HomeScreenProps
 * @property {Function} [onOpenProject]  (id) => void
 * @property {Function} [onNewProject]   () => void
 * @property {Function} [onImportJSON]   () => void
 */
export function HomeScreen(props = {}) {
  const { onOpenProject, onNewProject, onImportJSON, onLoadDemo } = props;

  const el = document.createElement('div');
  el.className = 'home-screen';

  // --- Header ---
  const header = document.createElement('header');
  header.className = 'home-screen__header';
  const brand = document.createElement('div');
  brand.className = 'home-screen__brand';
  brand.innerHTML = 'Diapo <span>Studio</span>';
  header.appendChild(brand);
  el.appendChild(header);

  // --- Hero ---
  const hero = document.createElement('section');
  hero.className = 'home-screen__hero';
  hero.appendChild(Heading({ level: 'h1', text: 'Tus presentaciones espaciales' }));
  hero.appendChild(Text({
    text: 'Edita, organiza y presenta diapositivas en un espacio 3D. Recorrido ≠ posición: define el orden de la presentación sin importar dónde estén los slides.',
    tone: 'muted'
  }));
  const heroActions = document.createElement('div');
  heroActions.className = 'home-screen__hero-actions';
  heroActions.appendChild(Button({
    label: '+ Nuevo proyecto',
    variant: 'primary',
    size: 'md',
    onClick: () => onNewProject && onNewProject()
  }));
  heroActions.appendChild(Button({
    label: 'Importar JSON',
    variant: 'ghost',
    size: 'md',
    onClick: () => onImportJSON && onImportJSON()
  }));
  hero.appendChild(heroActions);
  el.appendChild(hero);

  // --- Lista de proyectos ---
  const listWrap = document.createElement('section');
  listWrap.className = 'home-screen__list';
  const listTitle = document.createElement('div');
  listTitle.className = 'home-screen__list-title';
  listTitle.appendChild(Heading({ level: 'h2', text: 'Proyectos guardados' }));
  listWrap.appendChild(listTitle);

  const grid = document.createElement('div');
  grid.className = 'home-screen__grid';
  listWrap.appendChild(grid);
  el.appendChild(listWrap);

  function renderGrid() {
    grid.innerHTML = '';
    const projects = listProjects();
    if (!projects.length) {
      const empty = document.createElement('div');
      empty.className = 'home-screen__empty';
      empty.appendChild(Text({
        text: 'Aún no tienes proyectos guardados. Crea uno nuevo o importa un JSON.',
        tone: 'muted'
      }));
      grid.appendChild(empty);
      return;
    }

    // Ordenar por updatedAt desc
    projects.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    projects.forEach(p => {
      const card = document.createElement('div');
      card.className = 'home-card';
      card.dataset.id = p.id;

      // Color de acento del card basado en el id (determinístico)
      const hue = (p.id.charCodeAt(p.id.length - 1) * 37) % 360;
      card.style.setProperty('--card-accent', `hsl(${hue}, 70%, 60%)`);

      const cardHeader = document.createElement('div');
      cardHeader.className = 'home-card__header';
      const dot = document.createElement('div');
      dot.className = 'home-card__dot';
      cardHeader.appendChild(dot);
      const name = document.createElement('div');
      name.className = 'home-card__name';
      name.textContent = p.name || 'Sin nombre';
      name.title = p.name || '';
      cardHeader.appendChild(name);
      card.appendChild(cardHeader);

      const cardMeta = document.createElement('div');
      cardMeta.className = 'home-card__meta';
      cardMeta.appendChild(Badge({ text: `${p.slidesCount || 0} slides`, tone: 'default' }));
      const date = document.createElement('span');
      date.className = 'home-card__date';
      try {
        date.textContent = new Date(p.updatedAt).toLocaleString();
      } catch (_) {
        date.textContent = p.updatedAt || '';
      }
      cardMeta.appendChild(date);
      card.appendChild(cardMeta);

      const cardActions = document.createElement('div');
      cardActions.className = 'home-card__actions';

      const openBtn = Button({
        label: 'Abrir',
        variant: 'primary',
        size: 'sm',
        onClick: (e) => {
          e.stopPropagation();
          onOpenProject && onOpenProject(p.id);
        }
      });
      cardActions.appendChild(openBtn);

      const renameBtn = Button({
        variant: 'icon', size: 'sm', title: 'Renombrar',
        onClick: (e) => {
          e.stopPropagation();
          const modal = promptModal({
            title: 'Renombrar proyecto',
            value: p.name || '',
            placeholder: 'Nuevo nombre',
            acceptLabel: 'Guardar',
            onAccept: (newName) => {
              renameProject(p.id, newName);
              renderGrid();
            }
          });
          document.body.appendChild(modal);
          setTimeout(() => modal.querySelector('input')?.focus(), 50);
        }
      });
      renameBtn.appendChild(Icon({ name: 'edit', size: 'sm' }));
      cardActions.appendChild(renameBtn);

      const dupBtn = Button({
        variant: 'icon', size: 'sm', title: 'Duplicar',
        onClick: (e) => {
          e.stopPropagation();
          duplicateProject(p.id);
          renderGrid();
        }
      });
      const dupIcon = Icon({ name: 'copy', size: 'sm' });
      dupBtn.appendChild(dupIcon);
      cardActions.appendChild(dupBtn);

      const delBtn = Button({
        variant: 'icon', size: 'sm', title: 'Eliminar',
        onClick: (e) => {
          e.stopPropagation();
          const modal = confirmModal({
            title: 'Eliminar proyecto',
            body: `¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`,
            acceptLabel: 'Eliminar',
            destructive: true,
            onAccept: () => {
              deleteProject(p.id);
              renderGrid();
            }
          });
          document.body.appendChild(modal);
        }
      });
      delBtn.appendChild(Icon({ name: 'trash', size: 'sm' }));
      cardActions.appendChild(delBtn);

      card.appendChild(cardActions);

      // Clic en el card → abrir
      card.addEventListener('click', () => onOpenProject && onOpenProject(p.id));

      grid.appendChild(card);
    });
  }

  // --- Sección de demos (FASE 3) ---
  const demosWrap = document.createElement('section');
  demosWrap.className = 'home-screen__list';
  const demosTitle = document.createElement('div');
  demosTitle.className = 'home-screen__list-title';
  demosTitle.appendChild(Heading({ level: 'h2', text: 'Demos para empezar' }));
  demosTitle.appendChild(Text({
    text: 'Carga una presentación de ejemplo y edítala como punto de partida.',
    tone: 'muted'
  }));
  demosWrap.appendChild(demosTitle);

  const demosGrid = document.createElement('div');
  demosGrid.className = 'home-screen__grid home-screen__grid--demos';
  const demos = listDemos();
  demos.forEach(d => {
    const card = document.createElement('div');
    card.className = 'demo-card';
    const hue = (d.id.charCodeAt(d.id.length - 1) * 37 + 120) % 360;
    card.style.setProperty('--card-accent', `hsl(${hue}, 70%, 60%)`);

    const header = document.createElement('div');
    header.className = 'home-card__header';
    const dot = document.createElement('div');
    dot.className = 'home-card__dot';
    header.appendChild(dot);
    const name = document.createElement('div');
    name.className = 'home-card__name';
    name.textContent = d.name;
    header.appendChild(name);
    card.appendChild(header);

    const desc = document.createElement('div');
    desc.className = 'demo-card__desc';
    desc.textContent = d.description;
    card.appendChild(desc);

    const loadBtn = Button({
      label: 'Cargar demo',
      variant: 'primary',
      size: 'sm',
      onClick: (e) => {
        e.stopPropagation();
        onLoadDemo && onLoadDemo(d.id);
      }
    });
    card.appendChild(loadBtn);

    card.addEventListener('click', () => onLoadDemo && onLoadDemo(d.id));
    demosGrid.appendChild(card);
  });
  demosWrap.appendChild(demosGrid);
  el.appendChild(demosWrap);

  // API pública
  el.refresh = renderGrid;

  // Render inicial
  renderGrid();

  return el;
}
