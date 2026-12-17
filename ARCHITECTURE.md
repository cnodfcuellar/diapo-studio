# Arquitectura — Diapo Studio

## Capas

```
┌─────────────────────────────────────────────────────────────┐
│ CAPA 1 · INTERFAZ  (Atomic Design 5 niveles)                │
│ Átomos · Moléculas · Organismos · Templates · Pages          │
│ Sin lógica de motores. Solicitan acciones a la capa 2.       │
└─────────────────────────────────────────────────────────────┘
                          │ solicitan acciones
                          ▼
┌─────────────────────────────────────────────────────────────┐
│ CAPA 2 · APLICACIÓN                                          │
│ Casos de uso: project, editor, presentation, export.        │
│ Coordinan motores y servicios.                              │
└─────────────────────────────────────────────────────────────┘
                          │ usan
                          ▼
┌─────────────────────────────────────────────────────────────┐
│ CAPA 3 · MOTORES                                            │
│ scene3d · camera · slides · content · transitions ·         │
│ animations · timeline · selection                            │
│ Lógica pura, independiente de la interfaz.                  │
└─────────────────────────────────────────────────────────────┘
                          │ persisten
                          ▼
┌─────────────────────────────────────────────────────────────┐
│ CAPA 4 · DATOS Y SERVICIOS                                  │
│ storage (IndexedDB) · assets · file-manager · export       │
└─────────────────────────────────────────────────────────────┘
```

## Reglas de dependencias

| Capa | Puede importar | No puede importar |
|------|----------------|-------------------|
| 1 Interfaz | `styles/`, otros de la capa 1 según nivel | capas 2, 3, 4 |
| 2 Aplicación | capas 1, 3, 4 | — |
| 3 Motores | capa 4 (solo lectura/escritura) | capas 1, 2 |
| 4 Datos/Servicios | nada del proyecto | todo lo demás |

### Atomic Design — reglas de nivel

| Nivel | Puede importar | No puede importar |
|-------|----------------|-------------------|
| Átomo | `tokens.css`, otros átomos (solo `icon`) | moléculas, organismos, templates, pages, motores |
| Molécula | átomos, `tokens.css` | otras moléculas, organismos |
| Organismo | átomos, moléculas, `features/*` (solo lectura) | otros organismos (composición vía página) |
| Template | organismos | — |
| Page | templates, organismos | — |

## Reglas arquitectónicas obligatorias (AGENTS)

1. **Reutilización.** No duplicar componentes existentes. Consultar `registry.js` antes de crear.
2. **Responsabilidad única.** Cada módulo tiene una función clara.
3. **Independencia de motores.** Los `engines/*` no importan nada de `components/*`.
4. **Atomic Design jerárquico.** Un átomo no usa moléculas; una molécula no usa organismos.
5. **Comunicación por interfaces y eventos.** `event-bus.js` o APIs públicas explícitas.
6. **Datos fuera del DOM.** El `project` (JSON) es la fuente de verdad. El DOM es proyección.
7. **Compatibilidad hacia atrás.** Los cambios de `DATA_MODEL.md` no rompen proyectos guardados.
8. **Documentación viva.** Cada PR que cambia un contrato actualiza este archivo o `DATA_MODEL.md`.
9. **Pruebas.** No se entrega funcionalidad sin prueba unitaria para motores y de integración para features.
10. **Simplicidad.** No introducir abstracción sin necesidad real. Con 2 usos no se abstrae; con 3, sí.
11. **Tokens.** Ningún componente contiene un valor literal de color, tamaño, espaciado o sombra. Todo por `var(--token)`.
12. **Una variante, un componente.** No se crea un componente nuevo para una variante visual; se añade variante al existente.
13. **Contrato de componente.** Toda factoría es reentrante, sin estado global, sin dependencias del proyecto.
14. **Cámara intocable desde la UI.** Un organismo no llama a `camera.setState` directamente; lo pide a `features/presentation`.
15. **Recorrido ≠ posición.** `presentationPath` es independiente de `cards[].spatial`.
16. **La cámara se mueve, no las diapositivas.** Acercar = cámara se aproxima. Nunca escalar la diapositiva para simular zoom.
17. **FOV independiente del desplazamiento.** El FOV no se usa como sustituto del movimiento físico.

## Comunicación entre capas

```
[Organismo (UI)] --callback/evento--> [Feature (caso de uso)]
[Feature] ------usa-----------------> [Engine]
[Feature] ------usa-----------------> [Service]
[Engine] ------persiste/lee----------> [Service / Storage]
[State] <-------event-bus--------> [todos]
```

## Decisión: renderer de texto

- **Edición** (semana 8+): `CSS3DRenderer` — HTML editable sobre la escena 3D.
- **Presentación** (semana 14+): `troika-three-text` — texto 3D real para rendimiento.

Por ahora (Semana 1) no se usa ningún renderer de texto.
