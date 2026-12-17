# AGENTS.md — Reglas para desarrolladores y asistentes de IA

Todo programador o asistente de IA que toque este repo debe respetar estas reglas. Están duplicadas en `ARCHITECTURE.md` (sección "Reglas arquitectónicas obligatorias").

1. Respetar la arquitectura por capas (interfaz / aplicación / motores / datos).
2. Aplicar Atomic Design de forma consistente (5 niveles).
3. Buscar componentes existentes en `src/components/registry.js` antes de crear otros.
4. Evitar duplicación de código y componentes.
5. Mantener los motores (`engines/*`) independientes de la interfaz.
6. No escalar diapositivas para simular zoom. La cámara se mueve.
7. No mezclar transiciones de cámara con animaciones internas de contenido.
8. Mantener separadas las coordenadas espaciales y el orden de presentación.
9. Escribir pruebas para los módulos desarrollados (vitest en `tests/`).
10. Documentar las decisiones arquitectónicas en `ARCHITECTURE.md`.
11. Entregar una versión demostrable al finalizar cada semana.
12. No considerar aprobada una funcionalidad hasta superar sus pruebas.
13. Ningún componente usa valores literales de color/tamaño/espaciado/sombra. Todo por `var(--token)`.
14. Una variante visual se añade al componente existente, no crea uno nuevo.
15. Toda factoría de componente es reentrante y sin estado global.

## Procedimiento por tarea

1. Leer `README.md`, `ARCHITECTURE.md`, `DATA_MODEL.md` y `DEMO.md`.
2. Identificar el nivel del componente (átomo/molécula/organismo/motor/servicio).
3. Revisar `registry.js` y dependencias.
4. Implementar solo lo necesario.
5. Probar (unitarias + integración).
6. Documentar si se tocó un contrato.
7. Entregar al PO y esperar aprobación.
