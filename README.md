# Diapo Studio

Editor de presentaciones espaciales 3D. Las diapositivas son objetos con dimensión real colocados en un espacio tridimensional; la cámara viaja entre ellas para construir la presentación.

> **Recorrido ≠ posición**: el orden de la presentación se define por una secuencia, no por la posición física de los slides en el espacio. Puedes reordenar la presentación sin mover un solo slide.

## Estado actual

- **Versión:** 1.0.0 — Release
- **Pantallas:** Home (lista de proyectos) + Editor (escena 3D) + Modo presentación
- **Galería:** `/gallery.html` — 17 componentes (10 átomos + 3 moléculas + 4 organismos)
- **Persistencia:** localStorage con auto-save (300ms debounce) + multi-proyecto

## Requisitos

- Node 18+
- NPM

## Instalación

```bash
cd diapo-studio
npm install
```

## Ejecución

```bash
npm run dev
```

Abre `http://localhost:5173/` para el editor (o Home si no hay proyecto activo), `http://localhost:5173/gallery.html` para la galería de componentes.

## Build

```bash
npm run build
npm run preview
```

## Guía de uso

### Crear un proyecto
1. Al abrir la app sin proyectos previos: pantalla **Home** con estado vacío.
2. Clic en **"+ Nuevo proyecto"** → modal con input → escribe un nombre → **Crear**.
3. Se abre el editor con un proyecto vacío.

### Añadir slides
- Clic en **"Secuencia"** en el topbar → abre el panel lateral.
- Clic en **"+ Añadir diapositiva"** → crea un slide en la escena y lo añade a la secuencia.
- Cada slide se crea con la plantilla `title+subtitle` por defecto. Cámbiala desde el **PropertiesPanel** (panel derecho) con el selector de plantilla.

### Editar slides
- **Clic** en un slide → se selecciona, el PropertiesPanel muestra sus propiedades.
- **Doble clic** en un slide → entra en modo edición inline (campos contenteditable).
- **Escape** → sale del modo edición / deselecciona.

### Plantillas
4 plantillas disponibles:
- `title` — solo título grande
- `title+subtitle` — título + subtítulo
- `title+paragraph` — título + párrafo
- `title+list` — título + 3 ítems en lista

### Reordenar la presentación
1. Clic en **"Secuencia"** → panel con la lista de slides.
2. **Arrastrar** un item a otra posición, o usar los botones **subir/bajar**.
3. La secuencia se persiste en `appState.sequence` y se exporta en el JSON.

### Modo presentación
1. Clic en **"Presentar"** en el topbar.
2. La cámara vuela al primer slide; el HUD inferior aparece (← contador → play/pause salir).
3. **Atajos:**
   - `←` / `→` — anterior / siguiente slide
   - `Espacio` / `AvPág` — siguiente
   - `P` — play/pause auto-play
   - `Escape` — salir
4. Con auto-play activo, la barra de progreso se llena y avanza automáticamente al terminar el intervalo (configurable en **Ajustes**).
5. El slide activo se renderiza con **troika** (texto WebGL SDF) para 60fps; los slides inactivos siguen con CSS3DRenderer.

### Ajustes de presentación
- Clic en **"Ajustes"** en el topbar → panel lateral.
- **Intervalo entre slides** (slider 1-10s) — tiempo entre slides en auto-play.
- **Loop** — vuelve al primer slide al terminar (en vez de detenerse).
- **Auto-play al entrar** — arranca el auto-play automáticamente al pulsar "Presentar".
- **Resaltado de slide activo** — aplica un halo al slide encuadrado.

### Persistencia
- Todo se guarda automáticamenteamente en `localStorage` (debounced 300ms).
- El **SaveIndicator** en el topbar muestra el estado (idle / Guardando… / Guardado).
- Al recargar la página, el proyecto activo se restaura automáticamente.
- **Home** muestra todos los proyectos guardados; puedes abrir, renombrar, duplicar o eliminar.

### Importar / Exportar JSON
- **Exportar JSON** (topbar) → descarga un archivo `diapo-studio-YYYY-MM-DD.json`.
- **Importar JSON** (topbar) → valida el JSON, lo migra si es viejo y crea un **nuevo proyecto** con el nombre del archivo.

### Formato JSON
```json
{
  "version": 1,
  "deck": [
    { "id": "slide-1", "type": "slide", "template": "title+subtitle",
      "name": "Núcleo", "title": "Núcleo del Sistema",
      "subtitle": "...", "position": { "x": -6, "y": 1.5, "z": 3 },
      "rotationY": 15, "color": "#7c9cff" }
  ],
  "sequence": ["slide-1"],
  "presentation": { "autoPlayInterval": 3000, "fadeTransition": true,
                    "loop": false, "autoPlayOnEnter": false },
  "camera": { "position": { "x": 10, "y": 7, "z": 14 }, "target": { "x": 0, "y": 0, "z": 0 } }
}
```

## Atajos de teclado

| Atajo | Modo editor | Modo presentación |
|-------|-------------|------------------|
| `+` / `=` | Zoom in | — |
| `-` / `_` | Zoom out | — |
| `0` | Reset zoom | — |
| `←` / `→` | — | Anterior / siguiente slide |
| `Espacio` | — | Siguiente slide |
| `P` | — | Play / pause auto-play |
| `Escape` | Sale edición / deselecciona | Sale de presentación |
| Arrastrar | Órbita cámara | — |
| Rueda | Zoom | — |
| Clic | Selecciona slide | — |
| Doble clic | Edición inline | — |

## Estructura

```
src/
├── app/             # bootstrap, estado, event bus
├── components/       # Atomic Design: atoms (10), molecules (3), organisms (4)
│   ├── atoms/        # Button, Icon, Label, Badge, Heading, Text, Input, Select, Slider, Toggle, Modal, SaveIndicator
│   ├── molecules/    # PropertyField, ZoomControl, ProjectSelector
│   └── organisms/   # PropertiesPanel, SequencePanel, PresentationSettings, HomeScreen
├── engines/         # scene3d (Three.js + CSS3DRenderer + troika), camera (tween)
├── data/            # templates, serialization, sequence, storage
└── styles/          # tokens.css, reset, global
```

## Documentación

- `ARCHITECTURE.md` — capas, dependencias, reglas obligatorias
- `DATA_MODEL.md` — modelo JSON del proyecto
- `DEMO.md` — bitácora de las 12 semanas de desarrollo (1.0.0)
- `AGENTS.md` — guía para agentes automatizados

## Decisiones técnicas

- **3D real** con Three.js (`PerspectiveCamera` + `OrbitControls`)
- **Renderer dual**: `CSS3DRenderer` para edición (HTML editable inline) + **troika** para el slide activo en modo presentación (SDF WebGL, 60fps)
- **OrbitControls** con límites (min 2, max 70)
- **Atomic Design** a 3 niveles (átomos, moléculas, organismos)
- **Tokens como contrato**: ningún componente usa valores literales
- **Auto-save** debounced (300ms) en localStorage + multi-proyecto
- **Formato JSON v1** con `deck`, `sequence`, `presentation`, `camera` — migración automática

## 12 semanas de desarrollo

| Semana | Demo | Hito |
|--------|------|------|
| 1 | 0.1.0 | Aplicación inicial + galería de átomos |
| 2 | 0.2.0 | Referencias espaciales + molécula PropertyField |
| 3 | 0.3.0 | Cámara: ZoomControl |
| 4 | 0.4.0 | PropertiesPanel + selección de nodos |
| 5 | 0.5.0 | Plano con texto (CSS3DRenderer) + edición inline |
| 6 | 0.6.0 | Plantillas + serialización JSON |
| 7 | 0.7.0 | Modo presentación (recorrido cinematográfico) |
| 8 | 0.8.0 | Panel de secuencia reordenable |
| 9 | 0.9.0 | Auto-play + transiciones |
| 10 | 0.10.0 | Panel de ajustes de presentación |
| 11 | 0.11.0 | Persistencia + multi-proyecto |
| 12 | **1.0.0** | **Release**: modales, SaveIndicator, troika, pulido |
