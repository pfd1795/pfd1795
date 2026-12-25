# AGENTS.md — `pages/my-games/`

Reglas locales para agentes que trabajan en esta carpeta. Complementa el [`AGENTS.md`](../../AGENTS.md)
raíz (arquitectura general, estilo de código y convenciones) y la guía completa
[`pages/my-games/README.md`](./README.md), que es la referencia de integración de juegos.

## Qué es esta carpeta

- `index.html`: la grilla de juegos (chrome del portafolio). Se renderiza desde
  [`./data/juegos.json`](./data/juegos.json) con `controllers/juegos/`;
  se monta en `main.js` solo si existe `.juegos-grid`. El buscador es el
  `scripts/buscador.js` compartido y las tarjetas se generan en `fnJuegos.js`
  desde el manifiesto. El encabezado usa `.encabezado` (título a la izquierda y
  buscador a la derecha en escritorio, apilados en móvil), igual que
  `pages/my-studies/` y `pages/my-programs/`; su layout compartido se toma de
  `stylesheets/base.css`. La página no lleva texto introductorio.
- **Tarjetas** (`fnJuegos.js` + `juegos.css`): cada tarjeta muestra solo el título y el botón
  «Jugar» en una fila (`.juego-card__encabezado`, con padding propio; el botón baja a otra línea
  solo si no caben) y debajo la portada de borde a borde (`.juego-card__portada`, desde `cover`;
  placeholder con degradado si falta). La tarjeta no tiene padding. Para el buscador quedan
  `data-titulo`, `data-descripcion`, `data-claves` (`technologies` + género en el idioma activo) y
  `data-categoria` (género con la clave estable `genre.es`); año y controles no se renderizan. Sin
  juegos publicados, la grilla muestra `.juegos-vacio` con la clave `gamesEmpty`. `juegos.css`
  contiene además el padding vertical de `.juegos-main` y la grilla (una columna, dos desde 768
  px).
- `_template/`: plantilla para juegos nuevos (no aparece en la grilla).
- `<slug>/`: un juego por carpeta, con su `README-juego.md`. Los juegos Canvas 2D están
  autocontenidos en un único `index.html`; `neon-breach/` y `neon-overdrive/`, en WebGL 2, reparten
  el juego en varios archivos y comparten `../../scripts/utils/glb.js` (invariante 16 de
  [`docs/INVARIANTES.md`](../../docs/INVARIANTES.md)). Por ser autocontenidas, estas páginas no
  incluyen `<meta name="keywords">`; la convención SEO de
  [`docs/CONVENCIONES.md`](../../docs/CONVENCIONES.md#estilo-de-código) las exceptúa.

## Reglas para agentes

1. **No editar el código de un juego** para adaptarlo al chrome del portafolio. Los juegos son
   estáticos y autocontenidos dentro de este repositorio: todo el código vive en
   `<slug>/` (en `<slug>/index.html`, salvo los juegos WebGL 2). Añadir texto de fallback dentro
   del `<canvas>` es accesibilidad, no adaptación al chrome, y forma parte del canon.
2. **Canon visual retro-arcade**: todos los juegos Canvas 2D comparten paleta neón oscura, tipografía
   `"Courier New"`, canvas a pantalla completa con la interfaz dibujada por `createShell` (HUD,
   botón ❚❚, mandos táctiles y barra de botones), un único menú de pausa `<dialog id="options">`
   y overlay `.scanlines`. Los mandos táctiles van con el movimiento a la izquierda y las
   acciones a la derecha; los juegos de solo puntero no llevan mandos. Un juego Canvas 2D nuevo copia el
   bloque `createShell`, el bloque `createAudio`, el teclado y la pausa de [`_template/index.html`](./_template/index.html)
   (referencia de estilo: [`neon-snake/index.html`](./neon-snake/index.html)); no introduce
   paletas, botones DOM ni modales propios. El bloque `createShell` es idéntico en todos los
   juegos Canvas 2D: se cambia en la plantilla y se copia a cada juego. `createAudio` también, en los
   juegos que ya lo usan ([`README.md` (sección "Audio")](./README.md#audio-createaudio)). La especificación completa está en
   [`README.md` (sección "Canon visual retro-arcade")](./README.md#canon-visual-retro-arcade).
   Los juegos WebGL 2 se exceptúan del canon (invariante 16 de `docs/INVARIANTES.md`).
3. **El `slug` es el identificador**: carpeta en kebab-case, entrada en el manifiesto y clave de
   récord `<slug>_best_v1` en `localStorage`, si el juego guarda récord. No renombrar slugs publicados sin actualizar los
   tres. Si un juego cambia de clave de récord, debe migrar la clave antigua automáticamente
   (copiar el valor a la clave nueva y borrar la antigua al abrir el juego).
4. **Manifiesto** (`data/juegos.json`): un solo juego por entrada; textos `es`/`en`
   en el objeto; `status: "published"` solo si el juego está probado; `updatedAt` con fecha ISO
   `YYYY-MM-DD` del último cambio o `null` si no hay fecha registrada (no rellenar los `null`
   existentes: ningún script lee el campo y las fechas reales solo saldrían del historial de
   git); `cover` con ruta relativa
   a `pages/my-games/index.html` (por ejemplo `./<slug>/cover.jpg`). Si falta o está
   vacía, la tarjeta usa placeholder. El filtro de la grilla solo publica entradas con
   `status: "published"` y slug válido.
5. **Integración de un juego nuevo**: seguir el paso a paso y el checklist de calidad de
   [`README.md` (sección "Cómo agregar un juego")](./README.md#cómo-agregar-un-juego), incluyendo
   comprobar que ningún archivo del juego carga recursos externos.
6. **No introducir build, frameworks ni dependencias** en esta grilla ni en los juegos.
7. **Portadas**: cada juego usa una sola portada en `cover`; la ruta apunta al archivo
   `pages/my-games/<slug>/cover.jpg` dentro de la carpeta del juego.
8. **Sin firmas de IA**: un juego no incluye marcas de agua, comentarios-firma, nombres de modelos
   de IA, código ni recursos propios de un agente. La única firma admitida está en el footer de la
   portada (`../../index.html`), según la regla del [`AGENTS.md` raíz](../../AGENTS.md#firma-de-agentes-ia-en-el-footer).

## Verificación local

Ver el procedimiento general en [`docs/VERIFICACION.md`](../../docs/VERIFICACION.md#verificación-manual).
Específico de esta carpeta, tras cualquier cambio:

1. `python3 -m http.server 8000 --bind 127.0.0.1` desde la raíz del repositorio y abrir `http://localhost:8000/pages/my-games/`.
2. La grilla muestra solo los juegos `published`: título a la izquierda y botón **Jugar** a la
   derecha en la misma fila, con la portada debajo. El título se toma del manifiesto y la etiqueta
   del botón de `translations.page[lang]` (`fnJuegos.js` re-renderiza al cambiar ES/EN). Los demás
   campos permanecen en los atributos `data-*` de la tarjeta para el buscador, pero no se muestran.
3. Cada tarjeta abre su juego en la misma pestaña (sin `target="_blank"`) y el juego arranca sin
   errores y, si guarda récord, lo guarda con `<slug>_best_v1`; «Atrás» devuelve a la grilla.
4. Si se tocó el tema, comprobar que la grilla comparte modo/acento con la portada.
5. Si se tocó un juego Canvas 2D, comprobar que sigue el canon visual: paleta neón oscura, `h1.sr-only`,
   HUD y botón ❚❚ dibujados en el canvas y menú `<dialog id="options">` (se abre con P, Escape,
   ❚❚, `blur` y al ocultar la pestaña; se cierra con Reanudar, Escape y clic en el backdrop;
   Salir vuelve a la grilla) y overlay `.scanlines`. El récord anterior se conserva tras la migración de clave (probar con una clave
   antigua pre-cargada si se cambió la clave).
6. Si se tocó `createShell` o la interfaz, comprobar en escritorio (1280×800), móvil vertical
   (390×844) y apaisado (844×390) que no hay scroll, que el campo se ve entero, que los mandos
   táctiles aparecen solo en táctil (movimiento a la izquierda, acciones a la derecha) y que un
   toque en ❚❚ deja el menú abierto.
7. Si se tocó `createAudio`, la música o los efectos, comprobar que las barras responden a teclado,
   ratón y táctil, que el volumen se conserva al recargar y al abrir otro juego que lo use, que con las
   dos en 0 no suena nada y que la música calla en pausa y al ocultar la pestaña.
8. Si se tocó un juego WebGL 2 o `../../scripts/utils/glb.js`, abrir `neon-breach/` y
   `neon-overdrive/`: cargan sin 404 ni errores en consola, el jugador se mueve o conduce y P abre
   y cierra la pausa. En Chrome headless, WebGL 2 necesita `--headless=new --use-angle=vulkan
   --enable-features=Vulkan`. Los mandos táctiles se pulsan con toques reales o con
   `Input.dispatchTouchEvent` de CDP; con un `PointerEvent` sintético falla `setPointerCapture`.
   Para tocarlos en un móvil físico, servir con `python3 -m http.server 8000 --bind 0.0.0.0` y
   abrir `http://<IP del equipo>:8000/pages/my-games/<slug>/` desde la misma red; ahí el service
   worker no se registra porque la página no es un contexto seguro, y eso no afecta a los mandos.
   En CDP, Escape se envía con `nativeVirtualKeyCode: 27`: sin él, Chrome no suelta el ratón y los
   fallos de la pausa no aparecen. Tras soltar el ratón con Escape, Chrome rechaza capturarlo otra
   vez durante algo más de un segundo: a los 1100 ms falla y a los 1500 ms funciona. Hay que esperar
   unos 2 segundos antes de repetir Escape; una prueba que no espera pasa aunque haya fallo. Para
   empezar Neon Breach en el cuarto final, responder a la petición de `mundos/cuarto.json` con el
   contenido de `mundos/cuarto-libre.json`, sin tocar los archivos.
   Si se tocó `glb.js`, abrir también `neon-goal/`, que está en construcción y no sale en la grilla.
9. El buscador filtra por título, descripción, tecnología y género y muestra/oculta
   `#sin-resultados`.
10. Cada `<canvas>` conserva su `aria-label` y su texto de fallback visible en el DOM.
