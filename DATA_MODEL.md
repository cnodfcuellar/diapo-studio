# Modelo de datos — Diapo Studio

Fuente de verdad para el contrato JSON del proyecto. Todo cambio aquí requiere migrador + bump de `version`.

## Project

```json
{
  "id": "proyecto-001",
  "name": "Mi presentación",
  "version": 1,
  "createdAt": "2026-11-10T12:00:00Z",
  "updatedAt": "2026-11-10T12:00:00Z",
  "settings": {
    "width": 1920,
    "height": 1080,
    "backgroundColor": "#0d1117"
  },
  "cards": [],
  "presentationPath": [],
  "defaultTransition": {}
}
```

## Card (diapositiva)

```json
{
  "id": "card-001",
  "spatial": {
    "position":  { "x": 0, "y": 0, "z": 0 },
    "rotation":  { "x": 0, "y": 0, "z": 0 },
    "size":      { "w": 4, "h": 2.4, "d": 0.05 }
  },
  "content": [],
  "transition": null,
  "backgroundColor": "#1c2230",
  "isRoot": true
}
```

### Notas sobre `spatial` (3D)

- `position` en unidades de escena (1 unidad ≈ 1 metro en escala de presentación).
- `rotation` en grados por eje (Euler XYZ).
- `size` es la dimensión **real** de la diapositiva. **No cambia al hacer zoom de cámara**.
- Las unidades son independientes del píxel de pantalla.

## Content object

```json
{
  "id": "obj-001",
  "type": "text",
  "transform": {
    "position": { "x": 0.2, "y": 0.1, "z": 0.001 },
    "rotation": { "x": 0, "y": 0, "z": 0 },
    "scale":    { "x": 1, "y": 1, "z": 1 }
  },
  "props": {
    "text": "Núcleo del Sistema",
    "fontSize": 0.18,
    "fontWeight": 700,
    "color": "#e6edf3",
    "align": "left"
  },
  "animation": null
}
```

### Tipos de contenido

| `type` | Props |
|--------|-------|
| `text` | text, fontSize, fontWeight, color, align |
| `image` | src, width, height, opacity |
| `shape` | shape (rect/circle/triangle), fill, stroke |
| `icon` | name, color, size |
| `connector` | from, to, stroke, width |

## Transition (cámara)

```json
{
  "type": "zoom",
  "duration": 1200,
  "easing": "easeInOut",
  "direction": "forward",
  "rotateWorld": true
}
```

Tipos: `zoom`, `pan`, `rotation`, `zoomPan`, `cinematic`.

## Animation (contenido)

```json
{
  "in":  { "effect": "fade", "duration": 600, "delay": 0, "easing": "easeOut" },
  "out": { "effect": "slideOut", "duration": 400, "delay": 0, "easing": "easeIn", "direction": "left" },
  "order": 1
}
```

## Reglas de validación

- `id` único dentro de su colección.
- `presentationPath` solo contiene IDs de `cards`.
- `spatial.size.w/h/d` > 0.
- `transition.duration` ∈ [200, 10000] ms.
- `content.transform.scale` > 0.
- Eliminar una tarjeta elimina su ID de `presentationPath`.
- Bump de `version` cuando el esquema cambia + migrador en `services/storage/migrations/`.
