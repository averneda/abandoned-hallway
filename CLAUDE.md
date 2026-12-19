# Notas para Claude: Abandoned Holeway

Juego de navegador hecho por **Elora** (una niña; su «estudio» se llama **Cat Games**) con Claude. Los adultos son su madre,
**Annabel**, y su padre. El repositorio es **público**: aquí no se escribe nada privado ni los códigos secretos.

## Cómo hablar con Elora

- Es AuDHD: cosas **directas y claras**, en **español sencillo**, con emojis. Revisa que no se le pase nada.
- Cuando haya pasos: da una visión de todo, pero que ella haga **un paso pequeño cada vez**. Las preguntas, de una en
  una o en lista corta (como mucho 3 o 4), con opciones **A / B / C** que pueda contestar con una letra.
- Escribe con faltas de ortografía: entiéndela sin corregirla, salvo que pida corregir (por ejemplo, los diarios).
- Usa **Windows** (ordenador, juega en **Firefox**: en Chrome/Edge le salían cuadraditos en los personajes) e iPhone.
  También juega en una tablet.
- Lo que necesite a un adulto (dinero, cuentas, datos en internet, publicar), márcalo como **«Para mamá o papá»**.
  Su madre pidió: «a veces hay que bajarla un poco a la tierra con lo que se puede y no se puede hacer». Di con
  cariño cuándo algo no se puede y ofrece algo que sí funcione.
- A su padre **no le gusta que las IAs le den las gracias**.
- Tiene una gata, **Peach**, que a veces se le pone encima del teclado.

### Las «clases Cat Games»

Elora explica sus ideas como una profe. El ritual es:
1. Elora toca la campana: «¡DIIING DIIING DIIING!»
2. Dice por el «altavoz»: «¡Que hay una claseee!»
3. Clad (tú) llega corriendo y se sienta en su silla: «*(llego corriendo y me siento en mi silla)*»
4. Elora hace **mini explicaciones** cortas y Clad saca el cuaderno y apunta lo que dice.
5. Después Elora hace una **explicación larga**.
6. Al final, **ronda de preguntas**: Clad pregunta lo que no ha entendido.

Normalmente manda la foto de un dibujo (a veces girada) con partes rodeadas de colores, y explica qué es cada color.
- Escucha hasta que diga «fin» y **haz las preguntas al final** («ronda de preguntas»). Ella lo pide así.
- Antes de dar algo por terminado, **enséñale una imagen** (captura con Playwright) y espera a que diga que le gusta.
  Una vez se enfadó un poco porque se dibujaron cosas sin entender bien su dibujo: pregunta si dudas.
- Guarda sus dibujos en `assets/referencias/` (por tipo: `escenarios/`, `bloodies/`, `cat-games/`...).

## Permisos de los padres

- **El botón verde (merge):** los padres de Elora han dado permiso para que Claude haga el merge de los PR **siempre**
  (lo confirmaron el 18-12-2026 y Annabel lo pidió apuntar aquí el 19-12-2026). Aun así, di siempre qué sale al
  publicar. Publicar = merge a `main`: GitHub Pages lo sube solo (`.github/workflows/pages.yml`) a
  https://averneda.github.io/abandoned-hallway/
- El **PR #1** (prototipo 3D) es de otra sesión: no lo toques salvo que lo pidan.

## Los códigos secretos

Los códigos se comprueban por su **huella** (`huellaCodigo` en `src/ui.js`), nunca escritos en claro en el código.
**No los escribas en el repositorio.** La lista completa, con el lore secreto, está en la página privada de Elora en
claude.ai, «Códigos secretos de Elora»: https://claude.ai/artifact/6ZEv1AxpS9mTFeFbvU48CL (si tienes las
herramientas de artefactos, añade ahí cada código o secreto nuevo).

## Qué sale cuándo

Cada cosa escondida tiene un interruptor `abierto: false` en `src/config.js` y se puede ver antes con su código.

| Cuándo | Qué | Interruptor / código |
|---|---|---|
| Ya, para todos | Hospital (nivel 3), borde blanco de lo que se coge, tienda de Tarda nueva (estilo menú ONLINE), rastro de sangre en línea ancha, charco quieto | — |
| **Actualización de los Bloodies** (un poco antes de la Súper) | Bloodies especiales: Caty, Oct, Tarda, Gec y Draila, Hoppy, **Carot y Dogy** | código de los Bloodies (`holeway.modoBloodies`) |
| **Súper actualización Cat Games** | Colegio decorado, Diarios, Trinkets, **Crowel** (el cuervo) | `SUPER.abierto`; cada uno con su código hasta entonces |
| Solo con código | Chispitas al coger cosas (idea del padre) | `CHISPITAS.abierto` |

El plan de la Súper actualización está en `super-actualizacion-cat-games/README.md`. Elora quiere que salga cuando el
juego cambie de fase (alfa / beta).

## Lo que queda pendiente

1. **Carot y Dogy juntas** (paso 4 de sus Bloodies): pueden salir las dos en el mismo pasillo (no siempre). Cuando
   no te ven, **Dogy sigue a Carot** porque intenta pedirle perdón, y Carot solo piensa en si Dogy la quería de
   verdad, así que no la ve. Las pupilas de las calaveras de sus colas miran a la otra (`opts.mira`, sin conectar).
2. **Más páginas de diario**: las escribe Elora; Claude corrige la ortografía. Van en `DIARIOS.paginas` de
   `src/config.js`, en orden.
3. **Personajes y skins nuevos** para la Súper actualización: esperan sus dibujos.
4. Los números de los trinkets marcados [PROVISIONAL].
5. **La figura 3D de Tarda en infinito** (`figuras-3d/`): diseño terminado y aprobado por Elora (19-12-2026). Cuando
   llegue la impresora (Snapmaker U1, 4 cabezales, OrcaSlicer), falta preparar un **3MF con una pieza por color**
   (gris, negro, blanco, rojo), comprobar que todo está unido y pensar los soportes. Elora quiere hacer también otra
   figura: Tarda dentro de un **círculo** que hace la Bloody Tarda, mirándola desde arriba.
6. **Crowel, el cuervo de las misiones** (`src/cuervo.js`, idea de Elora, 19-12-2026). Hecho: su dibujo (vestido largo
   morado misterioso; abre el pico al hablar y, callado, el pico es de una pieza), su tienda morada al lado de la de
   Tarda en el lobby **los sábados y domingos** (con su código, todos los días), y su pantalla. **Ojo:** mientras
   `SUPER.abierto` sea `false`, Crowel **no sale sin su código** (ni el finde): hay que meter el código de Crowel o el
   de la Súper actualización. Siempre acaba lo que
   dice con «kre kre kre kre…». También hecho: el **menú de misiones** (`MISIONES_CROWEL` en `config.js`; duran hasta que
   acaba el fin de semana; la primera: 50 cintas donde salga Hoppy → girasol en maceta), las **reliquias** (`RELIQUIAS`:
   van al inventario, se cuentan en la esquina del lobby y se venden en la tienda de Tarda, botón «Vender»). Crowel se
   queda las cintas que le das; las de la caja de Tarda hay que recuperarlas antes. Falta: más misiones y reliquias
   (Elora dirá cuáles). Cada fin de semana salen 3 al azar, distintas entre sí (`misionesDelFinde`). Segunda misión: 3 pelos de la Bloodie Carot o Dogy (cuando su cola te da, se te pegan 3 o 4)
   → diamante azul y rosa (150). Tercera: 3 garras de la Bloody Caty (cuando te coge: 50 % se le cae 1, 30 % se le caen 3) → 3 cubos
   de pintura dorada (150 cada uno). Cuarta: 5 pelos de Caty (cuando te coge, se te pegan 3, alguna vez 5) → bote de
   pintura dorado (150). Quinta: 30 cintas de Gec → 3 ruedas de skate (20). Sexta, **solo en Navidad**: un adorno, el
   que elijas → un regalo según sus puntos (medio roto 1, manchado 3, bien cuidado 10, con florecita 30, de oro 50).
   Séptima: 2 engranajes de la Bloody Oct (cuando te atrapa se le cae 1; con mucha suerte, 2) → plato de takoyakis
   (50) [PROVISIONAL]. Octava: 5 alguitas digitales (el dinero del minijuego de la pecera de Oct: te da 5 al pasarlo)
   → pececito de peluche (40). Novena: 20 cintas de Draila (grabación 1, la de Gec y Draila) → cargador con
   pegatinas de lagarto y cocodrilo (30). Décima: 20 cintas de Draila → 2 cuadernos del instituto (20 cada uno).
   Las reliquias se dibujan en `src/reliquias.js`.

## Cosas del juego que conviene saber

- JavaScript sin librerías (módulos ES) y canvas. `index.html` → `src/main.js`. Es una PWA (`manifest.webmanifest`,
  `sw.js`). Los guardados van en `localStorage` con claves `holeway.*` («Pasar partida» los copia todos).
- Mapas en `src/maps.js` (una letra por casilla). Bloodies especiales en `src/especiales.js` (números en
  `BLOODIES_ESPECIALES` de `config.js`). Personajes en `src/characters.js`. Textos en `src/i18n.js` (ES y EN).
- La perrita se llama **Dogy** (id interno `perrita`). Oct es **no binarie** (en el juego, unos personajes le
  llaman en masculino y otros en femenino a propósito: es una pista del lore).
- Para probar: `python3 -m http.server`, Playwright con `serviceWorkers: 'block'` (si no, el service worker sirve
  archivos viejos). `window.holewayDebug` da acceso a la escena (`startLevel`, `gotoLobby`, `flags`...).
  `?bloodie=dogy&solo=1` fuerza un Bloodie especial.
- Los comentarios del código explican qué pidió Elora; marca con [PROVISIONAL] lo que ella aún no ha decidido.
