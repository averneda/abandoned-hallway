# Figuras 3D de Cat Games

Figuras para imprimir en 3D (idea de Annabel y Elora, 19-12-2026). Impresora: Snapmaker U1, 4 cabezales, con
OrcaSlicer. Colores: gris, negro, blanco y rojo.

## Tarda y la Bloody Tarda en infinito (`tarda-infinito/`)

Diseño de Elora: Tarda delante, con los brazos estirados en abanico y una cinta en la mano. Detrás, la Bloody Tarda
hace un infinito inclinado. Desde el medio baja por detrás de Tarda: la cola se va a la derecha con la punta
enroscada, y la cabeza (dos ojos como agujeros negros) se va a la izquierda y sube para mirar a Tarda.

- `modelo.py`: crea el modelo (Python con `trimesh`, `shapely`, `mapbox_earcut`, `scipy`):
  `python3 modelo.py <carpeta de salida>`.
- `tarda-infinito.glb`: el modelo con colores, para verlo.
- `vistas.png` y `cara.png`: cómo queda.

**Todavía es para verla.** Para imprimirla falta: exportar un 3MF con una pieza por color, comprobar que todo está
unido, y pensar los soportes (el infinito va por el aire). Mide unos 11 × 6 × 9 cm.

## Crowel (`crowel/`)

Diseño de Elora: Crowel de frente, misterioso, con una cinta en la mano derecha. Vestido con bandas de morado
claro y oscuro alternando, con tiras doradas entre ellas y estrellitas doradas por todo el vestido (como en el
dibujo de Elora). Cabeza negra con plumitas de punta arriba (cresta), un ojo abierto y otro medio cerrado
(misterioso), pico gris apuntando hacia abajo, colgante de media luna, y patitas de pájaro asomando por debajo.

- `modelo.py`: crea el modelo (Python con `trimesh`, `shapely`, `mapbox_earcut`, `scipy`):
  `python3 modelo.py <carpeta de salida>`.
- `crowel.glb`: el modelo con colores (gris/negro/blanco/rojo para la impresora).
- `vistas-color.png`: cómo queda con los colores del juego (morado y dorado).

**Todavía es para verla.** Para imprimirla falta lo mismo que con Tarda. Mide unos 6.5 × 6.4 × 7.9 cm.
