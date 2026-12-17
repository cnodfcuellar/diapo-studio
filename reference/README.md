# Referencias de UX

## spatial-arrangement-2D.html

Prototipo 2D original de Diapo Studio. **No es base de código del producto**, solo referencia de UX. El producto se construye en 3D con Three.js.

Por qué conservarlo:
- Muestra cómo se siente la navegación cámara ↔ tarjeta.
- Muestra las 4 distribuciones espaciales (grid, espiral, constelación, apilado).
- Muestra el modo presentación con cámara que gira para enderezar la tarjeta.

Cómo usarlo:
- Abrir directamente en el navegador.
- No requiere build.
- No se importa desde `src/`.

En el producto 3D, los comportamientos equivalentes son responsabilidad de:
- `engines/scene3d` — escena tridimensional
- `engines/camera` — interpolación y encuadre (Semana 6+)
- `engines/transitions` — transiciones (Semana 14+)
