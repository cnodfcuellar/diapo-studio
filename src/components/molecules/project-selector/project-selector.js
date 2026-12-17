/* ============================================================
   ProjectSelector — molécula (Semana 11)
   Dropdown compacto en el topbar que muestra el proyecto activo
   y permite cambiarlo, crear uno nuevo, renombrar, duplicar,
   eliminar o ir a la pantalla Home.

   API:
     - ProjectSelector(props) → HTMLElement
     - el.refresh()  recarga la lista de proyectos
     - props.onHome()  al pulsar "Ver todos los proyectos"
     - props.onNew()   al pulsar "+ Nuevo proyecto"
     - props.onOpen(id)  al elegir un proyecto del dropdown
     - props.onRename()  al pulsar "Renombrar"
     - props.onDelete()  al pulsar "Eliminar"
     - props.activeId  id del proyecto activo (string | null)
   ============================================================ */
import { Button } from '../../atoms/button/button.js';
import { Icon } from '../../atoms/icon/icon.js';
import { Badge } from '../../atoms/badge/badge.js';
import { listProjects, getActiveProjectId } from '../../../data/storage.js';
import './project-selector.css';

export function ProjectSelector(props = {}) {
  const { onHome, onNew, onOpen, onRename, onDelete, activeId } = props;

  const el = document.createElement('div');
  el.className = 'proj-selector';

  // Botón principal (toggle del dropdown)
  const btn = Button({
    label: '— Sin proyecto —',
    variant: 'ghost',
    size: 'sm',
    onClick: (e) => {
      e.stopPropagation();
      el.classList.toggle('proj-selector--open');
      if (el.classList.contains('proj-selector--open')) refresh();
    }
  });
  btn.classList.add('proj-selector__btn');
  el.appendChild(btn);

  // Dropdown
  const dropdown = document.createElement('div');
  dropdown.className = 'proj-selector__dropdown';
  el.appendChild(dropdown);

  // Cerrar al clicar fuera
  document.addEventListener('click', (e) => {
    if (!el.contains(e.target)) el.classList.remove('proj-selector--open');
  });

  function refresh() {
    const projects = listProjects();
    // Actualizar label del botón con el nombre del activo
    const active = activeId ? projects.find(p => p.id === activeId) : null;
    const label = active ? active.name : '— Sin proyecto —';
    btn.textContent = label;

    dropdown.innerHTML = '';

    // Acciones fijas arriba
    const actions = document.createElement('div');
    actions.className = 'proj-selector__actions';

    actions.appendChild(makeActionBtn('+ Nuevo proyecto', 'primary', () => {
      el.classList.remove('proj-selector--open');
      onNew && onNew();
    }));

    actions.appendChild(makeActionBtn('Ver todos', 'ghost', () => {
      el.classList.remove('proj-selector--open');
      onHome && onHome();
    }));

    if (activeId) {
      actions.appendChild(makeActionBtn('Renombrar', 'ghost', () => {
        el.classList.remove('proj-selector--open');
        onRename && onRename();
      }));
      actions.appendChild(makeActionBtn('Eliminar', 'ghost', () => {
        el.classList.remove('proj-selector--open');
        onDelete && onDelete();
      }));
    }

    dropdown.appendChild(actions);

    // Separador
    if (projects.length) {
      const sep = document.createElement('div');
      sep.className = 'proj-selector__sep';
      dropdown.appendChild(sep);

      // Lista de proyectos
      const list = document.createElement('div');
      list.className = 'proj-selector__list';
      projects.forEach(p => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'proj-selector__item' + (p.id === activeId ? ' proj-selector__item--active' : '');
        item.innerHTML = `<span class="proj-selector__item-name">${escapeHtml(p.name || 'Sin nombre')}</span>
                          <span class="proj-selector__item-meta">${p.slidesCount || 0} slides</span>`;
        item.addEventListener('click', () => {
          el.classList.remove('proj-selector--open');
          onOpen && onOpen(p.id);
        });
        list.appendChild(item);
      });
      dropdown.appendChild(list);
    }
  }

  function makeActionBtn(label, variant, onClick) {
    const b = Button({ label, variant, size: 'sm', onClick });
    b.classList.add('proj-selector__action');
    return b;
  }

  el.refresh = refresh;
  refresh();

  return el;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
