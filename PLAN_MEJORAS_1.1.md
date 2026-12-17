# Plan de mejoras — Diapo Studio 1.1.0

Hemos detectado tres problemas graves de UX tras el release 1.0.0:

1. **"Se ve borroso"** — el texto de los slides no se ve nítido.
2. **"No puedo posicionar bien la cámara"** — el control se siente impreciso y frustrante.
3. **"No se siente bien al usarlo"** — fricción general: navegar, crear slides, entender qué hace cada botón.

Este plan se divide en 4 fases (1.1.0 → 1.4.0) para resolver estos problemas y, además, añadir **20 plantillas demo** que sirvan de guía para que cualquier usuario pueda empezar en menos de 1 minuto.

---

## FASE 1 (1.1.0) — Nitidez y render

**Problema:** "se ve borroso". Causas identificadas:

### 1.1 Render del texto
- **CSS3DRenderer en modo editor**: los slides usan HTML dentro de un `CSS3DObject` escalado por 0.01. El navegador reescala el HTML por transformación 3D y produce aliasing / blur.
- **Troika en presentación**: el SDF se ve bien, pero el CSS3D de los slides inactivos compite visualmente.
- **DPR (device pixel ratio)**: el renderer respeta `devicePixelRatio`, pero en pantallas HiDPI > 2x el texto se ve borroso por el downscaling del CSS3D.

**Soluciones:**

- **Aumentar el tamaño CSS de los slides de 320px → 1024px** y reescalar el collider en consecuencia. Más píxeles = más nitidez.
- **Reemplazar CSS3D en modo edición por una textura HTML → CanvasTexture** (como ya hacemos en `makeTextSprite` para los ejes). Esto da nitidez controlada y consistente con el resto de la escena.
- **Mantener CSS3D solo para el modo edición inline** (cuando el usuario hace doble clic y necesita el HTML real con `contenteditable`). El resto del tiempo, CanvasTexture.
- **Troika en el slide activo SIEMPRE** (no solo en modo presentación), para máximo contraste.
- **Sincronizar `troika-three-text` con la fuente Inter / system-ui** en vez de la fuente Roboto por defecto.

### 1.2 Antialiasing y DPR
- Activar `antialias: true` en el WebGLRenderer (ya está).
- Forzar `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` para no rendir en exceso.
- Activar `font-variation-settings` y `text-rendering: optimizeLegibility` en el CSS3D.

### 1.3 Fondo y contraste
- El fondo actual `#0a0e16` con fog produce una ligera "neblina" en los bordes. Reducir el fog de 40-140 a 80-200 para que los slides lejanos no se difuminen tanto.
- Aumentar el contraste del texto en el slide de 13px (`--font-size-sm`) a 14-15px.

### Criterios de aceptación 1.1.0

- [ ] En modo editor, los slides se leen nítidos a la distancia por defecto de la cámara (10,7,14).
- [ ] Al acercar la cámara con zoom (tecla +), el texto no pixela.
- [ ] Al alejar, sigue legible hasta el 60% de zoom.
- [ ] Troika activo también en el slide seleccionado del editor (no solo en presentación).
- [ ] VLM confirma: "el texto es nítido" en todos los screenshots.

---

## FASE 2 (1.2.0) — Cámara que se sienta bien

**Problema:** "no puedo posicionar bien la cámara". Causas:

### 2.1 OrbitControls poco preciso
- El `dampingFactor` actual 0.08 hace que la cámara "se arrastre" después de soltar.
- El `enableDamping` suaviza pero da sensación de retraso.
- Sin teclas de navegación fine-grained (solo ratón).

**Soluciones:**

- **Reducir `dampingFactor` a 0.04** para respuesta más directa.
- **Añadir control de cámara con teclado**: `W/A/S/D` para paneo, `Q/E` para subir/bajar, `R/F` para zoom. Permite posicionamiento milimétrico.
- **Modo "encuadre del slide"**: clic en un slide sin arrastrar → la cámara vuela y se encuadra con `flyToSlide` (no solo en presentación). En el editor, también. Esto resuelve "no sé cómo encuadrar bien".
- **Reset de cámara con `0`** ya existe; añadir `Ctrl+0` para resetear a la posición por defecto sin tocar el target.

### 2.2 El zoom se siente raro
- El zoom por rueda del ratón está acoplado a `OrbitControls.dolly`.
- A veces la cámara se queda "atascada" en `maxDistance=70`.

**Soluciones:**

- Aumentar `maxDistance` a 120 para permitir alejarse más.
- Añadir **zoom suave por teclado** (`+` / `-` ya están, pero que muevan la cámara 0.7 unidades, no 15%).
- Mostrar el porcentaje de zoom en grande en el HUD, con tooltip de atajos.

### 2.3 No hay encuadre preestablecido
- El usuario abre el editor y no sabe hacia dónde mirar.

**Soluciones:**

- **Añadir botón "Vista por defecto"** ya existe (`zoomReset`). Renombrar a "Vista inicial" con tooltip claro.
- **Añadir preset de vistas**: frontal, cenital, lateral, 3/4. Botones pequeños en el ZoomControl o en un menú "Vistas".

### 2.4 Indicador de posición visible
- El HUD ya muestra `x/y/z` de la cámara, pero no el `lookAt`.
- Añadir una **línea virtual** que va de la cámara al target, visible solo al pulsar `H` (ayuda visual).

### Criterios de aceptación 1.2.0

- [ ] Clic en un slide del editor encuadra la cámara con `flyToSlide` (tween 800ms).
- [ ] `W/A/S/D` panea, `Q/E` sube/baja, `+/-` zoom, `R/F` zoom rápido, `0` reset.
- [ ] El damping ya no se siente arrastrado.
- [ ] Troika + UI confirman mejor sensación en screenshots.

---

## FASE 3 (1.3.0) — 20 plantillas demo como guía

El usuario quiere ~20 plantillas para usar como guía. No son plantillas nuevas del sistema (title, title+subtitle, etc.), sino **20 presentaciones completas de ejemplo** que cargan un deck ya hecho. Sirven para:

- Ver cómo se ve una presentación bien organizada en el espacio.
- Aprender a usar el editor copiando de un ejemplo.
- Empezar en menos de 1 minuto (cargar demo → duplicar → editar).

### Las 20 presentaciones demo

Cada una es un JSON pre-armado con 4-8 slides ya posicionados y con una secuencia, listo para abrir desde la Home en la sección **"Demos"** (nueva sección al lado de "Proyectos guardados").

| # | Demo | Plantilla dominante | Slides | Propósito |
|---|------|---------------------|--------|-----------|
| 1 | **Pitch de startup** | title+subtitle + title+paragraph | 7 | Elevador pitch: problema → solución → mercado → tracción → equipo → ask |
| 2 | **Clase magistral: introducción** | title+subtitle + title+paragraph | 5 | Apertura de una clase universitaria |
| 3 | **Lista de comprobación (checklist)** | title+list | 6 | 6 puntos clave para revisar |
| 4 | **Roadmap trimestral** | title+subtitle + title+list | 8 | Q1, Q2, Q3, Q4 con objetivos |
| 5 | **Análisis de un caso de estudio** | title+paragraph + title+list | 6 | Contexto, hallazgos, conclusiones |
| 6 | **Comparativa A vs B** | title+list | 4 | 4 dimensiones de comparación |
| 7 | **FAQ / Q&A** | title+paragraph | 6 | 6 preguntas frecuentes |
| 8 | **Onboarding de producto** | title+subtitle + title+list | 7 | Pasos para empezar a usar un producto |
| 9 | **Reporte financiero** | title+subtitle + title+paragraph | 5 | Resumen, ingresos, gastos, proyección, conclusiones |
| 10 | **Storytelling: viaje del héroe** | title + title+paragraph | 6 | Estructura del héroe en 6 actos |
| 11 | **Curso de 5 minutos** | title+subtitle + title+list | 5 | Tutorial corto |
| 12 | **Manifiesto de equipo** | title + title+paragraph | 4 | Valores, misión, principios, compromiso |
| 13 | **Estado del proyecto** | title+list | 5 | Hecho, en curso, bloqueos, próximos pasos |
| 14 | **Pitch personal** | title+subtitle + title+list | 5 | Quién soy, qué hago, en qué destaco, qué busco |
| 15 | **Resumen ejecutivo** | title+paragraph | 4 | Para enviar por email en 4 slides |
| 16 | **Demo de producto** | title+subtitle + title+paragraph | 6 | Funcionalidades clave paso a paso |
| 17 | **Lecciones aprendidas** | title+list | 6 | 6 lecciones de un proyecto |
| 18 | **Plan de marketing** | title+subtitle + title+paragraph | 7 | Audiencia, mensaje, canales, métricas |
| 19 | **Retrospectiva anual** | title+paragraph + title+list | 6 | Lo que funcionó, lo que no, próximos pasos |
| 20 | **Presentación creativa** | title + title+subtitle | 4 | Para usar imágenes / diseño libre (placeholder) |

### Implementación

- **Nuevo archivo `data/demos.js`** con 20 funciones que devuelven cada deck como JSON.
- **Nueva sección "Demos" en la Home** (al lado de "Proyectos guardados"):
  - Grid con 20 tarjetas (nombre, descripción corta, número de slides, "Cargar demo").
  - Al pulsar "Cargar demo" → crea un proyecto nuevo con ese contenido (no sobrescribe).
- **Nueva API en storage**: `createProjectFromDemo(demoId)` que llama a `createProject` + carga el deck.
- **Layout espacial de cada demo**: los 4-8 slides posicionados en disposición **constelación** (semicírculo alrededor del origen) o **carrusel** (en fila), para mostrar variedad.

### Criterios de aceptación 1.3.0

- [ ] La Home tiene una nueva sección "Demos" con 20 tarjetas.
- [ ] Clic en una demo → crea un proyecto nuevo con ese deck + secuencia + presentación.
- [ ] Cada demo se abre directamente en el editor, listo para editar / presentar.
- [ ] VLM confirma que las 20 demos tienen títulos y contenidos reales (no placeholders).
- [ ] El usuario puede cargar una demo en menos de 5 segundos.

---

## FASE 4 (1.4.0) — Fricción cero

**Problema:** "no se siente bien al usarlo". Causas generales:

### 4.1 Navegación confusa
- Demasiados botones en el topbar sin agrupar.

**Soluciones:**

- **Agrupar botones del topbar** con separadores visuales:
  - Grupo 1: brand + Semana 12
  - Grupo 2: ProjectSelector + SaveIndicator
  - Grupo 3 (separador): Exportar / Importar / Presentar
  - Grupo 4 (separador): Secuencia / Ajustes / Galería
- **Añadir tooltips con atajos** en cada botón.

### 4.2 Estado vacío poco orientado
- Al crear un proyecto nuevo, está vacío. El usuario no sabe qué hacer.

**Solución:**

- Tras crear un proyecto nuevo, mostrar un **toast "Tip: pulsa 'Secuencia' → '+ Añadir diapositiva'"**.
- O mejor: tras crear, abrir directamente el panel de secuencia y resaltar el botón "+ Añadir diapositiva" con un highlight.

### 4.3 Selección poco clara
- El slide seleccionado se ve con un borde azul, pero a distancia es difícil de distinguir.

**Solución:**

- **Clic en un slide en el editor → la cámara vuela y encuadra ese slide** (además de seleccionarlo). Como en Figma, clicar te lleva al objeto.
- Añadir un **mini-indicador 2D en el HUD** mostrando el slide seleccionado (miniatura con el título).

### 4.4 Edición inline con fricción
- Doble clic para editar, pero no hay indicación visual.

**Solución:**

- Al pasar el ratón por encima de un slide, mostrar un badge pequeño "Doble clic para editar" en la esquina.
- En modo edición, el cursor del ratón cambia a text.

### 4.5 Indicador "Guardar" poco visible
- El SaveIndicator actual solo es un icono en idle.

**Solución:**

- Mantener el icono en idle pero, al haber cambios sin guardar, mostrar un punto naranja en el icono.

### 4.6 Onboarding inicial
- Primera vez que se abre la app, el usuario no sabe qué hacer.

**Solución:**

- Si no hay proyectos guardados Y no hay demos cargadas, mostrar **un tour de 3 pasos** al primer load:
  1. "Crea tu primer proyecto" (flecha al botón "+ Nuevo proyecto").
  2. "O carga una demo" (flecha a la sección Demos).
  3. "Edita y presenta" (después del primer proyecto creado).
- Persistir "tour visto" en localStorage para no repetir.

### Criterios de aceptación 1.4.0

- [ ] Topbar agrupado con separadores; tooltips con atajos.
- [ ] Al crear un proyecto nuevo, toast + panel secuencia abierto con highlight.
- [ ] Clic en slide en el editor → cámara vuela y encuadra.
- [ ] Hover sobre slide muestra badge "Doble clic para editar".
- [ ] SaveIndicator con punto naranja cuando hay cambios sin guardar.
- [ ] Tour de 3 pasos en primera apertura.
- [ ] VLM confirma: "la interfaz es más clara y orientada" en screenshots.

---

## Cronograma propuesto

| Versión | Foco | Semanas estimadas |
|---------|------|-------------------|
| 1.1.0 | Nitidez y render | 1-2 semanas |
| 1.2.0 | Cámara que se sienta bien | 1 semana |
| 1.3.0 | 20 plantillas demo | 1 semana |
| 1.4.0 | Fricción cero | 1-2 semanas |

Total: 4-6 semanas para llegar a 1.4.0 (el "release usable de verdad").

---

## Orden de ejecución recomendado

1. **FASE 1 primero (nitidez)** — es el problema más visible. Si se ve borroso, todo lo demás no importa.
2. **FASE 3 (demos) en paralelo** — son datos, no código. Se puede hacer mientras se hace la FASE 1.
3. **FASE 2 (cámara)** — después de la nitidez, la cámara es el segundo problema de UX.
4. **FASE 4 (fricción)** — último, porque requiere ver las 3 fases anteriores integradas.

---

## Métrica de éxito

El release 1.0.0 está "listo" técnicamente, pero la métrica real de éxito es: **un usuario nuevo debería poder crear una presentación de 5 slides en menos de 3 minutos sin leer documentación.**

Hoy esa métrica es ~10-15 minutos porque:
- El primer slide se ve borroso → el usuario piensa que está roto.
- No sabe cómo posicionar la cámara → se frustra.
- No sabe qué hacer después de crear el proyecto → se pierde.

Con 1.1.0 + 1.3.0 deberíamos bajar a **< 3 minutos**: el usuario carga una demo similar a lo que quiere (FASE 3), la duplica, edita el contenido (FASE 1 hace que se vea nítido), y la presenta.

Con 1.2.0 + 1.4.0 deberíamos llegar a **< 1 minuto** para usuarios que ya conocen la herramienta.
