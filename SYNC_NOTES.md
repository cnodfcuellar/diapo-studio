# Notas de sincronización — Diapo Studio 1.4.0

Este documento registra el estado de sincronización del repositorio
GitHub tras el backup manual por API. Originalmente el repositorio
se inicializó con 47 archivos (configuración + estilos + átomos +
2 moléculas + 1 organismo + motor cámara + parte del motor scene3d).
La sincronización completa añadió el resto del proyecto 1.4.0.

## Archivos añadidos en esta sincronización

### Documentación
- `AGENTS.md` — reglas para desarrolladores y agentes IA (15 reglas)
- `ARCHITECTURE.md` — 4 capas + 17 reglas arquitectónicas obligatorias
- `CHANGELOG.md` — historial de versiones 0.0.0 → 1.0.0
- `DATA_MODEL.md` — contrato JSON del proyecto
- `PLAN_MEJORAS_1.1.md` — roadmap de mejoras 1.1.0 → 1.4.0 (4 fases)
- `README.md` — guía de usuario completa (sobrescrito placeholder vacío)
- `reference/README.md` — doc del prototipo UX 2D

### Estilos y datos
- `src/styles/global.css` — layout del editor + HUD + toast + animaciones
- `src/components/registry.bootstrap.js` — bootstrap de la galería
- `src/components/registry.js` — catálogo central (17 componentes)
- `src/data/demos.js` — 20 demos pre-armadas (28 KB)
- `src/data/storage.js` — capa sobre localStorage (multi-proyecto)
- `src/engines/scene3d/slide.css` — estilos aislados del slide HTML

### Componentes (molécula + 3 organismos)
- `src/components/molecules/project-selector/{project-selector.css,project-selector.js}` — dropdown de proyectos en topbar
- `src/components/organisms/home-screen/{home-screen.css,home-screen.js}` — pantalla inicial con grid de proyectos + demos
- `src/components/organisms/properties-panel/{properties-panel.css,properties-panel.js}` — editor del nodo seleccionado
- `src/components/organisms/sequence-panel/{sequence-panel.css,sequence-panel.js}` — lista reordenable de slides

### Motores (archivos grandes)
- `src/app/app.js` — controlador principal de la app (45 KB)
- `src/engines/scene3d/scene3d.js` — motor 3D completo (37 KB)

## Archivos NO sincronizados vía API

Por restricciones de tamaño en tool calls individuales, estos archivos
no se subieron directamente al repositorio GitHub. Se incluyen en el
ZIP de respaldo local `diapo-studio-1.4.0.zip` y deben restaurarse
manualmente o regenerarse:

- `package-lock.json` (34 KB) — **regenerable** ejecutando `npm install`.
  El `package.json` ya está en el repo y declara las dependencias
  (`three ^0.169.0`, `troika-three-text ^0.54.0`, `vite ^5.4.0`).
- `DEMO.md` (57 KB) — bitácora detallada de las 12 semanas de
  desarrollo. Disponible en el ZIP de respaldo local.
- `reference/spatial-arrangement-2D.html` (40 KB) — prototipo 2D de
  referencia UX (no se importa desde `src/`). Disponible en el ZIP.

## Cómo completar la sincronización

```bash
git clone https://github.com/cnodfcuellar/diapo-studio.git
cd diapo-studio

# 1. Regenerar package-lock.json
npm install

# 2. Copiar DEMO.md y reference/spatial-arrangement-2D.html
#    desde el respaldo local (diapo-studio-1.4.0.zip):
unzip diapo-studio-1.4.0.zip -d /tmp/restore
cp /tmp/restore/diapo-studio/DEMO.md .
cp /tmp/restore/diapo-studio/reference/spatial-arrangement-2D.html reference/

# 3. Commit de los archivos restaurados
git add DEMO.md reference/spatial-arrangement-2D.html package-lock.json
git commit -m "Restore large files: DEMO.md, reference/spatial-arrangement-2D.html, package-lock.json"
git push origin main
```

## Estado final del repositorio

Tras la sincronización por API, el repositorio contiene:
- 100% del código fuente funcional (`src/app/`, `src/engines/`,
  `src/components/`, `src/data/`, `src/styles/`)
- 100% de la documentación (README, ARCHITECTURE, DATA_MODEL,
  AGENTS, CHANGELOG, PLAN_MEJORAS)
- 100% de la configuración (package.json, vite.config.js, .gitignore)
- Referencia UX (reference/README.md)

El proyecto es **funcional** tras `npm install` + `npm run dev`.
