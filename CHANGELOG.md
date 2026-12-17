# Changelog — Diapo Studio

Todos los cambios notables de este proyecto se documentan aquí.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto sigue [SemVer](https://semver.org/lang/es/).

## [1.0.0] — 2026-12-11

### Release inicial público. Plan original de 12 semanas completado.

### Added
- **Editor 3D** con Three.js: PerspectiveCamera + OrbitControls + grid + ejes etiquetados X/Y/Z.
- **Renderer dual**: WebGL + CSS3DRenderer paralelo para diapositivas HTML editables.
- **4 plantillas de slide**: title, title+subtitle, title+paragraph, title+list.
- **Selección de nodos** por raycaster (clic) con distinción clic-vs-arrastre.
- **Edición inline** de slides: doble clic activa `contenteditable`; Escape sale.
- **PropertiesPanel**: organismo que edita el nodo seleccionado (nombre, plantilla, contenido, posición, rotación).
- **SequencePanel**: organismo con lista reordenable de slides (drag & drop + botones subir/bajar/eliminar + añadir).
- **Modo presentación** con recorrido cinematográfico: la cámara vuela entre slides con easing cubic ease-in-out.
- **Auto-play** con intervalo configurable (1-10s), botón play/pause en HUD, barra de progreso, loop opcional, auto-play al entrar opcional.
- **Panel de ajustes de presentación** (PresentationSettings): slider + 3 toggles.
- **Troika-three-text** para el slide activo en modo presentación (SDF WebGL, 60fps).
- **HideSpatialReferences/showSpatialReferences**: grid y ejes se ocultan en modo presentación.
- **Persistencia en localStorage** con auto-save debounced (300ms) + multi-proyecto.
- **Pantalla Home** con tarjetas de proyectos (nombre, slides count, fecha, botones Abrir/Renombrar/Duplicar/Eliminar).
- **ProjectSelector** en topbar para cambiar/crear/eliminar proyecto sin recargar.
- **Modales estilizados** (átomo Modal + helpers promptModal/confirmModal) reemplazan window.prompt/confirm/alert.
- **SaveIndicator** en topbar con estados idle/saving/saved.
- **Exportar/Importar JSON** con validación y migración automática (formato v1).
- **Galería de componentes** navegable con 17 componentes (10 átomos + 3 moléculas + 4 organismos).
- **17 componentes atómicos**: Button, Icon (17 iconos), Label, Badge, Heading, Text, Input, Select, Slider, Toggle, Modal, SaveIndicator, PropertyField, ZoomControl, ProjectSelector, PropertiesPanel, SequencePanel, PresentationSettings, HomeScreen.
- **Atajos de teclado**: +/-/0 (zoom), ←/→/Espacio (navegar slides), P (play/pause), Escape (salir edición/presentación), clic (selecciona), doble clic (edita inline).
- **README ampliado** con guía de usuario completa, atajos, formato JSON y tabla de las 12 semanas.

### Documentación
- `DEMO.md`: bitácora detallada de las 12 semanas con criterios de aceptación, funcionalidades, componentes y pendientes de cada una.
- `README.md`: guía de usuario con instalación, ejecución, atajos y formato JSON.
- `ARCHITECTURE.md`: 16 reglas de arquitectura (4 capas: interfaz/aplicación/motor/datos).
- `DATA_MODEL.md`: contrato JSON del proyecto.
- `AGENTS.md`: guía para agentes automatizados.

### Verificación
- 0 errores de consola en todos los tests E2E (Playwright).
- Verificación visual con VLM `glm-5.3-flash` en 16+ screenshots de cada pantalla.
- Tests E2E cubren: Home, crear/renombrar/eliminar proyectos, añadir slides, editar, reordenar secuencia, modo presentación, auto-play, loop, import/export JSON, persistencia tras reload, modales.

## Historial pre-release (no público)

### [0.11.0] — Semana 11
- Persistencia + multi-proyecto.

### [0.10.0] — Semana 10
- Panel de ajustes de presentación.

### [0.9.0] — Semana 9
- Auto-play + transiciones.

### [0.8.0] — Semana 8
- Panel de secuencia reordenable.

### [0.7.0] — Semana 7
- Modo presentación con recorrido cinematográfico.

### [0.6.0] — Semana 6
- Plantillas de contenido + serialización JSON.

### [0.5.0] — Semana 5
- Plano con texto (CSS3DRenderer) + edición inline.

### [0.4.0] — Semana 4
- Organismo PropertiesPanel + selección de nodos.

### [0.3.0] — Semana 3
- Cámara: ZoomControl.

### [0.2.0] — Semana 2
- Referencias espaciales + molécula PropertyField.

### [0.1.0] — Semana 1
- Aplicación inicial + galería de átomos.

### [0.0.0] — Semana 0
- Ramp-up interno: setup, plan, decisiones técnicas.
