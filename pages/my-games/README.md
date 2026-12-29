# Juegos del portafolio

Colección de juegos arcade integrados en el portafolio de **pfd1795**. Todos están hechos con
HTML5, CSS3 y JavaScript vanilla, se renderizan en `<canvas>` y funcionan sin dependencias,
CDNs ni conexión a Internet. La mayoría usan Canvas 2D; `neon-breach`, `neon-overdrive` y
`neon-goal` son 3D en WebGL 2.

La página [`index.html`](./index.html) muestra una grilla con todos los juegos publicados y
reutiliza la barra, el menú lateral y el modal de configuración del portafolio.

---

## Estructura esperada

```text
pages/my-games/
├── index.html              # Grilla de juegos (chrome del portafolio)
├── README.md               # Esta guía
├── _template/              # Plantilla para juegos nuevos (no aparece en la grilla)
│   ├── index.html
│   └── README-juego.md
└── <slug>/                 # Una carpeta por juego
    ├── index.html          # Juego completo y autocontenido
    └── README-juego.md     # Documentación del juego
```

Los juegos WebGL 2 (`neon-breach/`, `neon-overdrive/` y `neon-goal/`) reparten el juego en `index.html`,
`juego.css` y módulos ES en `js/`, con sus modelos `.glb` y `.json` en `mundos/` o `modelos/`, e
importan `../../scripts/utils/glb.js` (invariante 16 de [`docs/INVARIANTES.md`](../../docs/INVARIANTES.md)).
`neon-goal/` no tiene archivos de modelos: los crea por código.

Reglas de la carpeta de un juego:

- El `slug` de la carpeta debe estar en **kebab-case** y solo usar minúsculas, números y guiones
  (`neon-space-invaders`, `neon-racer`). Es el identificador que se usa en el manifiesto.
- El juego debe ser un **único `index.html`** con su HTML, CSS y JavaScript embebidos, salvo que
  se acuerde lo contrario, como en los juegos WebGL 2.
- No debe cargar recursos externos, CDNs, fuentes remotas ni APIs.
- Los assets opcionales (sprites, sonidos) deben vivir dentro de la misma carpeta.

> Los juegos son estáticos y autocontenidos: todo el código vive en la carpeta del juego (`<slug>/`)
> dentro de este repositorio, más `../../scripts/utils/glb.js` en los juegos WebGL 2; no hay
> directorio externo de desarrollo. Las fuentes de Blender de los modelos 3D están fuera del
> repositorio: ver «Regenerar los modelos» en el `README-juego.md` de `neon-breach` y `neon-overdrive`.

---

## Cómo agregar un juego

### 1. Copiar la carpeta

Desde la raíz del repositorio:

```bash
cp -r /ruta/al/juego pages/my-games/mi-juego
```

Si el juego trae un `readme.md` o `readme-*.md`, renómbralo a `README-juego.md`:

```bash
mv pages/my-games/mi-juego/readme.md pages/my-games/mi-juego/README-juego.md
```

### 2. Comprobar que es autocontenido

```bash
grep -nE '(src|href)=' pages/my-games/mi-juego/index.html
```

No deben aparecer rutas a recursos externos (`http://`, `https://`, `//cdn...`). Las únicas
rutas aceptables son `data:` o archivos dentro de la propia carpeta.

En un juego de varios archivos, revisar la carpeta entera:

```bash
grep -rnE '(src|href)=|import |fetch\(' pages/my-games/mi-juego/
```

Los juegos WebGL 2 importan además `../../../../scripts/utils/glb.js` desde sus módulos de `js/`.

### 3. Añadir la entrada al manifiesto

Edita [`data/juegos.json`](./data/juegos.json) y agrega un objeto:

```json
{
  "slug": "mi-juego",
  "title": {
    "es": "Mi Juego",
    "en": "My Game"
  },
  "description": {
    "es": "Descripción breve en una o dos frases.",
    "en": "Short description in one or two sentences."
  },
  "genre": {
    "es": "Arcade · habilidad",
    "en": "Arcade · skill"
  },
  "year": 2026,
  "technologies": ["HTML5", "CSS3", "JavaScript", "Canvas 2D"],
  "controls": {
    "es": "Flechas / WASD · botones táctiles",
    "en": "Arrows / WASD · touch buttons"
  },
  "cover": "./mi-juego/cover.jpg",
  "status": "published",
  "updatedAt": null
}
```

Al publicar o modificar un juego, escribe en `updatedAt` la fecha ISO del cambio (`YYYY-MM-DD`); usa `null` solo cuando no haya una fecha registrada.

### 4. Servir el sitio y probar

Desde la raíz del repositorio:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre `http://localhost:8000/pages/my-games/` y comprueba:

- La tarjeta aparece en la grilla.
- El botón **Jugar** abre `pages/my-games/<slug>/index.html` en la misma pestaña; «Atrás» devuelve a la grilla.
- El juego funciona con teclado y en móvil.
- No hay errores en la consola ni peticiones 404.
- Si guarda récord, se conserva al recargar.

### 5. Actualizar la documentación

- Añade la portada del juego al manifiesto en el campo `cover` (ruta relativa a `pages/my-games/index.html`, por ejemplo `./<slug>/cover.jpg`). Es un JPG de 960 px de ancho y calidad 85, de unos 135 KB como máximo: todas se descargan al abrir cualquier página del sitio, y la tarjeta no las muestra a más de 718 px. Para volver a comprimir la de un juego Canvas 2D, parte de su original de 1376 × 768: `git show db693d6:pages/my-games/<slug>/cover.jpg > original.jpg`, desde la raíz del repositorio.
- Si guarda récord, añade su fila a la tabla de «Claves de récord» de esta guía y, si guarda preferencias propias, a la tabla de claves de preferencias de esa misma sección.
- Si es un juego Canvas 2D, añádelo a las listas por juego del «Canon visual retro-arcade»: en «Interfaz en el canvas», su tipo de mando (o que es de puntero) y si usa la barra de botones; en «Menú de pausa», sus botones, plegados u opciones reales propios y sus excepciones a la pausa; y en «Pausa, teclado y final de partida», si tiene `flushBest()` y `pagehide`, si le falta `game.overAt` y qué región de estado usa.
- Añade `./pages/my-games/<slug>/index.html` y su portada a `PRECACHE_URLS` (en un juego de varios archivos, todos menos `README-juego.md`) y sube `CACHE_NAME` en `service-worker.js`.
- Actualiza la cifra de juegos de `README.md`.

---

## Manifiesto `data/juegos.json`

Es la **única fuente de verdad** de la grilla. La página no contiene tarjetas escritas a mano.

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `slug` | string | Sí | Nombre de la carpeta. Solo `a-z`, `0-9` y `-`. |
| `title` | `{ es, en }` | Sí | Título visible en la tarjeta. |
| `description` | `{ es, en }` | Sí | Descripción corta (1–2 frases); no se muestra en la grilla, se usa como metadato del buscador. |
| `genre` | `{ es, en }` | Sí | Género y categoría; no se muestra en la grilla, se usa como metadato del buscador. |
| `year` | number | No | Año de publicación; no se renderiza en la grilla. |
| `technologies` | string[] | No | Tecnologías; no se muestran, se usan como metadato del buscador. |
| `controls` | `{ es, en }` | No | Resumen de controles; no se renderiza en la grilla. |
| `cover` | string | No | Ruta relativa a la portada (`./<slug>/cover.jpg`). Si falta o está vacía, la tarjeta muestra un placeholder con degradado. |
| `status` | `"published"` \| `"wip"` | Sí | Solo `published` aparece en la grilla. |
| `updatedAt` | `string` \| `null` | Sí | Fecha ISO `YYYY-MM-DD` del último cambio; `null` si no hay fecha registrada. |

Notas:

- El archivo tiene una clave raíz `version` (formato del manifiesto) y el array `items`; no los elimines. Es el mismo esquema que usan `pages/my-studies/data/articulos.json` y `pages/my-programs/data/herramientas.json` (que añaden un array `categories` para agrupar las tarjetas).
- El enlace para jugar se construye automáticamente como `./<slug>/index.html`; no guardes la URL del juego en el JSON (la ruta del campo `cover` sí va en el JSON).
- Si un `slug` no cumple el patrón, el juego se omite y se registra un aviso en la consola. Si
  `status` no es `published`, el juego se omite sin aviso. La página sigue funcionando.
- Los textos deben existir en español e inglés. Si falta un idioma, se usa el español.

---

## Checklist de calidad para un juego nuevo

Para un juego Canvas 2D. Un juego WebGL 2 queda exento de las casillas del `index.html` único,
`createShell`, el menú `<dialog id="options">`, el Game Over, las scanlines y la clave de récord
(invariante 16 de `docs/INVARIANTES.md`).

- [ ] Todo el código está en un único `index.html` (salvo assets propios).
- [ ] La jugabilidad, el HUD, el botón ❚❚ y los mandos táctiles se dibujan en `<canvas>` con
      `createShell`; el DOM solo aporta el `h1` oculto, la región de estado y el menú de pausa.
- [ ] El `<canvas>` tiene `aria-label` descriptivo (p. ej. "Tablero de ajedrez",
      "Escenario del juego de ritmo").
- [ ] El `<canvas>` incluye texto de fallback visible si el navegador no soporta Canvas.
- [ ] Incluye `<meta name="description">` con el nombre del juego y su género.
- [ ] Incluye pantalla de inicio, estados de jugando, pausa, reanudar y Game Over.
- [ ] Incluye el menú de pausa `<dialog id="options">` con Reanudar, Reiniciar y Salir, y
      plegados Cómo jugar, Controles y Opciones (las no implementadas, "próximamente").
- [ ] Los controles describen el teclado y el táctil reales.
- [ ] Los mandos táctiles siguen la regla de lados: movimiento a la izquierda y acciones a la
      derecha; los juegos de solo puntero no llevan mandos.
- [ ] Guarda el récord en `localStorage` con la clave `<slug>_best_v1`.
- [ ] No usa frameworks, librerías, CDNs ni recursos remotos.
- [ ] No rompe otras páginas del portafolio ni colisiona con claves de `localStorage`.
- [ ] Tiene su `README-juego.md` con las secciones de la plantilla (descripción, mecánicas,
      controles, arquitectura y persistencia) y, si hacen falta, «Notas de implementación» con
      las decisiones que el código no explica.
- [ ] Está añadido al manifiesto y probado por HTTP.
- [ ] La entrada del manifiesto tiene `updatedAt` con la fecha ISO del cambio (o `null` si no hay fecha registrada).
- [ ] Sigue el canon visual retro-arcade (sección siguiente): paleta neón oscura, menú de
      pausa con `<dialog>`, scanlines CRT y clave de récord `<slug>_best_v1`.
- [ ] Copia sin cambios los bloques `createShell` y `createAudio` de la plantilla (secciones
      "Interfaz en el canvas" y "Audio").
- [ ] Tiene música y efectos propios, y con las dos barras de volumen en 0 no suena nada.

---

## Canon visual retro-arcade

Todos los juegos Canvas 2D comparten el mismo aspecto: pixel-art neón sobre fondo oscuro, tipografía
`"Courier New", monospace` y la misma interfaz: canvas a pantalla completa con HUD, botón ❚❚ y
mandos dibujados por `createShell`, y un único menú de pausa. Un juego nuevo la copia de
[`_template/index.html`](./_template/index.html); [`neon-snake/index.html`](./neon-snake/index.html)
es la referencia de estilo. Los juegos WebGL 2 (`neon-breach`, `neon-overdrive`, `neon-goal`) quedan fuera de
esta sección y de sus listas por juego (invariante 16 de `docs/INVARIANTES.md`).

### Paleta

Definida como variables CSS en `:root` de cada juego:

| Variable | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0d0221` | Fondo de página |
| `--panel` | `#1a1033` | Fondo del menú de pausa |
| `--text` | `#eaeaea` | Texto principal |
| `--muted` | `#9b8fb8` | Texto secundario |
| `--neon-green` | `#39ff14` | Reanudar y acentos positivos |
| `--neon-pink` | `#ff2a6d` | Salir / peligro |
| `--neon-cyan` | `#05d9e8` | Botones, título del menú y botón ❚❚ |
| `--neon-yellow` | `#ffd60a` | Reiniciar / avisos |
| `--neon-purple` | `#b967ff` | Borde del menú y marco del campo |

- El título va en `<h1 class="sr-only">`: el nombre visible se dibuja en el canvas.
- Los botones del menú de pausa tienen color semántico: Reanudar verde, Reiniciar amarillo,
  Salir rosa; los demás (Deshacer, Canciones, Portada) usan el cian. Las bandas de botones de
  opciones (`.seg`) se copian de `neon-chess` y las barras de volumen (`.vol-row`), de la plantilla.
- Los colores de dibujo dentro del `<canvas>` usan los mismos valores neón; el arte propio de
  cada juego (tablero de ajedrez, tapete del billar, degradados de ladrillos) se conserva.
- Todos los juegos declaran solo la familia `--neon-*` de la plantilla; no introducir alias
  cortos (`--green`, `--cyan`…).

### Interfaz en el canvas (`createShell`)

Todos los juegos Canvas 2D y la plantilla incluyen el mismo bloque `<script>` clásico con
`function createShell(o)`, idéntico byte a byte al de [`_template/index.html`](./_template/index.html).
Al cambiarlo, se edita en la plantilla y se copia a todos los juegos Canvas 2D.

- El `<canvas id="game">` ocupa la pantalla (`position:fixed; inset:0; 100vw × 100dvh`). El
  campo conserva su resolución lógica (`W`×`H`) y se escala y centra; `shell.field` da
  `{x, y, w, h, s}` en px CSS y `shell.frame(drawField)` aplica la transformación antes de
  llamar al dibujo del juego, que sigue usando coordenadas lógicas.
- Encima del campo va el HUD (`hud()` devuelve `[{label, value, color}]`) con el botón ❚❚ a la
  derecha; debajo, la barra de botones opcional (`bar()` devuelve
  `[{id, label, sub, color, disabled}]` y `onBar(id)` recibe el toque).
- Mandos táctiles, solo en modo táctil (`(hover: none) and (pointer: coarse)` o el
  `pointerType` del último toque): movimiento a la izquierda (`move`: `dpad`, `axis` ◀ ▶,
  `vaxis` ▲ ▼ o `stick`, leído en `shell.move` u `onMove(x, y)`) y hasta 3 botones de acción a
  la derecha (`actions` → `onAction(id, down)`). En vertical forman una banda bajo el campo; en
  apaisado, columnas a los lados. Si el campo queda por debajo de 0,8 de su escala posible, los
  mandos se superponen semitransparentes.
- Tipo de mando según el juego: `dpad` en cuadrículas (neon-maze, neon-snake, neon-tetris),
  `axis` en un eje (neon-arkanoid, neon-platformer, neon-racer, neon-rally,
  neon-space-invaders), `vaxis` en neon-pong y `stick` en movimiento libre (neon-dodge-arena,
  neon-dungeon-crawler, neon-raycaster). Los juegos de puntero (neon-card-match, neon-checkers, neon-chess,
  neon-match-3, neon-pool, neon-rhythm, neon-rock-paper-scissors, neon-tic-tac-toe y
  neon-tower-defense) no llevan mandos; card-match, rock-paper-scissors y tower-defense usan
  la barra de botones.
- Los punteros sobre el campo llegan a `onPointer(type, x, y, e)` en coordenadas lógicas
  (`down`, `move`, `up`, `cancel`; con ratón también `hover` y `leave`).
- ❚❚ llama a `onPause()` al soltar sobre él. `shell.release()` suelta los mandos al abrir el
  menú. El canvas cancela `touchend` para que el clic sintético de un toque no caiga en el
  fondo del menú recién abierto y lo cierre.

### Audio (`createAudio`)

La plantilla y todos los juegos incluyen un bloque `<script>` clásico con `function createAudio(o)`, idéntico byte a byte al de [`_template/index.html`](./_template/index.html). Se cambia en la plantilla
y se copia a los juegos que lo usan. Todo se genera con Web Audio, sin archivos.

- **Barras:** el bloque busca en «Opciones» del menú `#vol-music` y `#vol-sfx` (`<input type="range">`
  de 0 a 10, cada una en su `.vol-row`; en los WebGL 2, en `.menu-volumen`) y escribe el número en el elemento que las sigue. Al
  moverlas suena una muestra: dos segundos de música o el efecto `sample`.
- **Volumen:** común a todos los juegos (invariante 19 de
  [`docs/INVARIANTES.md`](../../docs/INVARIANTES.md)). Empieza en 4 para la música y 7 para los efectos.
- **Música:** `music.bpm`, `music.steps` (pasos por tiempo, 2 si falta) y `music.tracks`. Una pista
  con `wave` lleva en `notes` números MIDI, con 0 como silencio, y `hold` es la duración en pasos. Una
  pista sin `wave` es de percusión y lleva una cadena: `k` bombo, `s` caja, `h` platillo y `-`
  silencio. Cada pista se repite al llegar a su propio final.
- **Efectos:** `sfx` da a cada nombre una lista de sonidos `[tipo, frecuencia, retraso, duración,
  volumen, frecuencia final]`, con tiempos en segundos y la última opcional. El tipo es una onda
  (`square`, `sine`…) o un filtro (`lowpass`, `bandpass`, `highpass`), que suena a ruido.
- **Uso:** `audio.music(activa)` en cada cambio de estado, solo activa al jugar; `audio.rewind()` al
  empezar una partida, salvo en neon-breach y neon-tic-tac-toe; `audio.play(nombre, tono, fuerza)` para un efecto. `tono` y `fuerza`
  multiplican la frecuencia y el volumen, y valen 1 si faltan. El mismo efecto no se repite antes de
  30 ms.
- **Estado repartido:** salvo la plantilla, neon-snake, neon-rhythm y los WebGL 2, los juegos cambian de estado en
  muchos sitios, así que llaman a `syncMusic(activa)` en cada fotograma, que solo avisa a `audio.music()`
  cuando el valor cambia. Si un aviso se detiene con `document.hasFocus()`, `activa` también lo mira: si no, la
  música sigue con el juego parado.
- **Sonidos continuos:** el bloque no los admite. Los WebGL 2 crean los suyos (lluvia,
  motor, público) en `js/sonido.js`, con el contexto de `audio.open()` y una salida que lee `#vol-sfx`.
- **Música propia del juego:** `audio.open()` devuelve `{ ac, out }`, el contexto de audio y la salida de
  la barra de música, o `null` si aún no hay audio. neon-rhythm usa esa salida, porque su canción no es un
  bucle; ahí `music` es solo la muestra de la barra.
- Con el menú abierto, el `keydown` del juego debe salir antes de cualquier `preventDefault()` sobre
  las flechas: si no, las barras no responden al teclado.
- El audio se crea con el primer gesto del visitante, porque el navegador lo bloquea antes. Un efecto
  pedido antes de ese gesto espera hasta un segundo. Al ocultar la pestaña se suspende.

### Menú de pausa

Único `<dialog id="options" aria-labelledby="options-title">`, con título «Pausa» y el nombre
del juego:

- Acciones: Reanudar (`#btn-resume`), Reiniciar (`#btn-restart`) y Salir
  (`<a id="btn-exit" href="../index.html">`, vuelve a la grilla). Algunos juegos añaden la suya:
  ↶ Deshacer jugada (`#btn-undo`) en neon-chess y neon-checkers, Canciones (`#btn-songs`) en
  neon-rhythm y Portada (`#btn-title`) en neon-pool.
- Plegados en `<details>`: Cómo jugar, Controles y Opciones. neon-chess y neon-checkers
  añaden «Partida» (modo, dificultad y color, aplicados en la siguiente partida). Las opciones
  no implementadas se marcan «próximamente»; tienen opciones reales los juegos con `createAudio` (las
  barras de volumen) y neon-snake, que añade la velocidad incremental.
- Se abre con P, Escape, ❚❚, la pérdida de foco de la ventana (`blur`) y al ocultar la pestaña
  (`visibilitychange`); se cierra con Reanudar, Escape (nativo) o un clic que empieza y
  termina en el backdrop: `pointerdown` anota en `pressedOutside` si la pulsación empezó ahí, para
  que arrastrar una barra de volumen y soltar fuera no cierre el menú. Los juegos WebGL 2 hacen lo
  mismo con `game.pressed`.
- El estado de pausa solo existe con el menú abierto: abrirlo pausa si se estaba jugando y el
  evento `close` reanuda solo en ese caso. La excepción es «Congelar» de neon-tower-defense,
  que pausa la oleada sin menú. En neon-chess y neon-checkers la IA espera con el menú abierto.
- El guard de teclado del juego es `if (optionsDialog.open) return;`, y los botones sueltan el
  foco tras un clic de puntero para que Espacio y Enter no vuelvan a activarlos.

### Pausa, teclado y final de partida

La plantilla fija este comportamiento para los juegos en tiempo real:

- El `keydown` ignora Enter y Espacio cuando el foco está en `button`, `a` o `dialog`.
- El HUD es visual: los anuncios van a una región de estado `role="status"` solo cuando hay
  un evento.
- El `keydown` sale si hay `ctrlKey`, `metaKey` o `altKey`, e ignora la repetición de P, Escape,
  Espacio y Enter.
- Al terminar se anota `game.overAt` y `startGame()` no hace nada durante 500 ms; Reiniciar
  pone `overAt = -Infinity` para saltarse esa espera.
- `flushBest()` guarda el récord en `pagehide` y al ocultar la pestaña.

Varios juegos no siguen la plantilla entera; al editar uno, revisar su código en lugar de suponer
el canon:

- Tienen `flushBest()` y `pagehide`: neon-dungeon-crawler, neon-platformer, neon-racer,
  neon-raycaster, neon-snake, neon-space-invaders y neon-tower-defense; el resto no los tiene.
- Sin `game.overAt`: neon-arkanoid, neon-match-3, neon-pong, neon-pool, neon-rhythm,
  neon-rock-paper-scissors y neon-tic-tac-toe; neon-arkanoid y neon-match-3 usan `lockT`.
- Región de estado: `#aviso` en la plantilla, neon-card-match, neon-dodge-arena,
  neon-dungeon-crawler, neon-maze, neon-platformer, neon-racer, neon-rally, neon-raycaster,
  neon-space-invaders, neon-tetris y neon-tower-defense; `#sr-status` en neon-arkanoid,
  neon-match-3, neon-pong, neon-pool, neon-rhythm, neon-snake y neon-tic-tac-toe;
  `#hudStatus` en neon-chess y neon-checkers; `#message` en neon-rock-paper-scissors.

### Scanlines CRT

Overlay sutil global: `<div class="scanlines" aria-hidden="true"></div>` justo antes de
`</body>`, con `position:fixed;inset:0;pointer-events:none;z-index:5` y un
`repeating-linear-gradient` de líneas horizontales.

### Claves de récord

Cada juego Canvas 2D guarda su récord en `localStorage` con la clave `<slug>_best_v1`. Los juegos con
claves antiguas las migran automáticamente (copian el valor a la clave nueva y borran la
antigua la primera vez que se abre el juego), así que ningún jugador pierde su récord:

| Juego | Clave actual | Clave(s) antigua(s) migrada(s) |
| --- | --- | --- |
| neon-snake | `neon-snake_best_v1` | `snake_best_v1` |
| neon-space-invaders | `neon-space-invaders_best_v1` | `invaders_best_v1`, `space-invaders_best_v1` |
| neon-chess | `neon-chess_best_v1` | `ajedrez-arcade-v1`, `ajedrez_best_v1` |
| neon-checkers | `neon-checkers_best_v1` | `damas-arcade-v1`, `damas_best_v1` |
| neon-dungeon-crawler | `neon-dungeon-crawler_best_v1` | `dungeon_best_v1`, `dungeon-crawler_best_v1` |
| neon-racer | `neon-racer_best_v1` | `racer_best_v1` |
| neon-platformer | `neon-platformer_best_v1` | `ninja_best_v1`, `plataformas_best_v1` |
| neon-tower-defense | `neon-tower-defense_best_v1` | `tower_best_v1`, `tower-defense_best_v1` |
| neon-match-3 | `neon-match-3_best_v1` | `de_record` + `de_bestlevel` (fusionados en un JSON), `match-3_best_v1` |
| neon-arkanoid | `neon-arkanoid_best_v1` | `ark_record` + `ark_bestlevel` (fusionados en un JSON), `arkanoid_best_v1` |
| neon-rhythm | `neon-rhythm_best_v1` | `pixelriff_records_v1`, `ritmo_best_v1` |
| neon-pong | `neon-pong_best_v1` | `pong_neon_best`, `pong_best_v1` |
| neon-rock-paper-scissors | `neon-rock-paper-scissors_best_v1` | `ppt_neon_record`, `piedras-papel-tijeras_best_v1` |
| neon-pool | `neon-pool_best_v1` | `pixelpool_records_v1`, `pool_best_v1` |
| neon-tic-tac-toe | `neon-tic-tac-toe_best_v1` | `tateti_neon_record`, `ta-te-ti_best_v1` |
| neon-card-match | `neon-card-match_best_v1` | `card-match_best_v1` |
| neon-dodge-arena | `neon-dodge-arena_best_v1` | `dodge-arena_best_v1` |
| neon-maze | `neon-maze_best_v1` | — |
| neon-rally | `neon-rally_best_v1` | — |
| neon-tetris | `neon-tetris_best_v1` | `tetris_best_v1` |
| neon-raycaster | `neon-raycaster_best_v1` | — |

Además del récord, un juego puede guardar preferencias o partidas propias con el patrón `<slug>_…_v1`.
Son claves privadas de cada juego y no deben borrarse al limpiar el inventario de `localStorage`
del sitio:

| Juego | Clave | Contenido |
| --- | --- | --- |
| neon-snake | `neon-snake_settings_v1` (migra `snake_settings_v1`) | Velocidad incremental |
| neon-goal | `neon-goal_liga_v1` | Liga: equipo, dificultad y resultados |

El volumen no es una clave de cada juego: los que usan `createAudio` comparten `juegos_volumen_v1`.
neon-maze, neon-pool y neon-rhythm borran al abrirse su `<slug>_sfx_v1`, sin uso.

`neon-chess` y `neon-checkers` guardan sus ajustes (modo, dificultad y color) dentro de la propia
clave de récord.

---

## Usar la plantilla

`_template/` contiene un esqueleto funcional que ya cumple el estándar: canvas a pantalla
completa con `createShell` (HUD, ❚❚ y mandos), `createAudio` (música, efectos y volumen), estados,
menú de pausa y récord persistente.

```bash
cp -r pages/my-games/_template pages/my-games/mi-juego
```

Después:

1. Cambia el título, los colores, la lógica de juego, la música y los efectos en `index.html`.
2. Cambia `BEST_KEY` (`template_best_v1`) por `<slug>_best_v1`.
3. Sustituye el contenido de `README-juego.md`.
4. Añade la entrada al manifiesto.

La carpeta empieza con `_` para dejar claro que no es un juego publicable; no la añadas al
manifiesto.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| La grilla está vacía | El manifiesto no tiene entradas `published` o el `slug` es inválido | Revisa `data/juegos.json` y la consola. |
| El botón Jugar da 404 | La carpeta no coincide con el `slug` | Renombra la carpeta o corrige el `slug`. |
| El juego no carga | Se abrió con `file://` | Sirve el sitio por HTTP (`python3 -m http.server 8000 --bind 127.0.0.1`). |
| El juego se ve roto | Rutas relativas incorrectas o recursos externos | Usa rutas dentro de `pages/my-games/<slug>/` y evita CDNs. |
| El récord de otro juego aparece | Clave de `localStorage` repetida | Usa una clave única por juego. |
| No cambia de idioma | Faltan claves ES/EN en el manifiesto | Completa `title`, `description`, `genre` y `controls`. |

---

## Referencias

- [README del portafolio](../../README.md)
- [Guía técnica para agentes](../../AGENTS.md)
- [Índice de la documentación](../../docs/README.md)
