# Damas Arcade

## Descripción

Damas con reglas españolas en una sola página web (`index.html`), renderizado
íntegramente en Canvas 2D con estética retro arcade (pixel art, tema oscuro).
Incluye modo de un jugador contra una IA propia (negamax con poda alfa-beta,
extensión de capturas forzadas y tres niveles de dificultad) y modo de dos
jugadores en el mismo dispositivo. Sin frameworks, librerías, CDNs ni recursos
externos: funciona sin conexión.

## Mecánicas

- Reglas españolas sobre tablero 8x8 con 12 piezas por bando.
- Los peones avanzan una casilla en diagonal y capturan hacia adelante.
- Las damas son voladoras: se deslizan cualquier distancia por su diagonal.
- Captura obligatoria con ley de cantidad: si hay varias opciones, debe elegirse
  la que capture el máximo número de piezas y, a igualdad, la que capture más
  damas (ley de calidad).
- Multi-capturas encadenadas: la pieza sigue capturando mientras pueda; las piezas
  capturadas permanecen en el tablero hasta el final de la jugada y no pueden
  saltarse dos veces.
- Coronación solo al terminar la jugada en la última fila (un peón que pasa por
  ella durante una captura continúa la captura como peón).
- Pierde quien se queda sin jugadas legales (piezas capturadas o bloqueadas).
- Tablas por: dama contra dama sin captura inmediata, 25 jugadas de damas sin capturas ni avances de
  peón, y triple repetición de posición.
- Resaltado de pieza seleccionada, camino recorrido en multi-capturas, destinos
  (punto verde), piezas a capturar (anillo rojo) y último movimiento.
- Animación de movimientos (incluidas multi-capturas) y aviso de captura obligatoria.
- Puntuación: peón capturado 1 punto, dama 2 puntos. Récord persistente
  (victorias, derrotas, tablas y racha) solo en modo 1 jugador.

## Controles

### Escritorio

- Clic: seleccionar pieza / mover al destino.
- Multi-captura: clic en cada casilla del camino (los puntos verdes marcan el
  siguiente salto y el anillo rojo la pieza a capturar).
- Clic sobre la pieza seleccionada: deseleccionar.
- Teclado: flechas para mover el cursor de casilla y `Enter` o `Espacio` para elegir.
- `U`: deshacer la jugada completa (retira también la respuesta de la IA).
- `Esc`: pausa / reanudar · `Enter`: confirmar en pantallas de fin.
- `Enter` o `Espacio` en el menú: iniciar partida.

### Móvil

- Tocar una pieza y luego el destino (o cada salto de la multi-captura).
- Tocar el tablero en la portada o al final de la partida para empezar.
- ❚❚ abre el menú de pausa: Reanudar, ↶ Deshacer jugada, Nueva partida, Salir y, plegados, Partida (modo, dificultad y color), Cómo jugar, Controles y Opciones, con las barras de volumen.

## Arquitectura

Todo vive en `index.html`, organizado en secciones:

- **Sprites pixel art**: matrices de 16x16 caracteres (peón y dama, con corona
  dorada) convertidas a canvas offscreen por color, dibujadas con
  `imageSmoothingEnabled=false`.
- **Motor de damas**: tablero de 64 casillas; generación de jugadas como
  secuencias completas (camino + capturas). Las multi-capturas se generan por
  DFS; las piezas capturadas permanecen en el tablero durante la búsqueda y no
  pueden saltarse dos veces, y la casilla de origen cuenta como vacía. Filtro de
  ley de cantidad y después de calidad, contador de jugadas sin
  progreso. Hash de posición para repeticiones y registro hacer/deshacer
  (`makeMove`/`unmakeMove`).
- **IA**: evaluación (peón 100, dama 260, avance de peones, defensa de última
  fila, centralidad de damas), negamax con poda alfa-beta, extensión automática
  de cadenas de capturas en el horizonte y ordenación de jugadas.
- **Renderizador Canvas**: tablero, coordenadas, resaltados, camino de
  multi-captura, animaciones por pasos y fantasmas de captura que se desvanecen.
- **Interfaz**: portada, pausa y final se dibujan en el tablero; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.
- **Máquina de estados**: `menu → playing ⇄ paused → gameover`.

## Persistencia

`localStorage` (clave `neon-checkers_best_v1`) guarda: victorias, derrotas, tablas,
racha actual, mejor racha y los ajustes del menú (modo, dificultad y color). Las
claves antiguas `damas-arcade-v1` y `damas_best_v1` se migran automáticamente a la nueva
la primera vez que se abre el juego. Si el almacenamiento no está disponible, el juego
funciona igualmente sin récord. El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 88 BPM.
- En una captura múltiple suena cada salto (`playHops`), según avanza la animación. El aviso de
  captura obligatoria solo suena en el turno de una persona.
- La persistencia solo acepta datos con forma válida y valores de ajustes conocidos: un JSON corrupto no debe romper el juego ni dejar a la IA sin horizonte.
- Al pausar no se toca `anim`: el bucle sigue corriendo y `afterResolve()` resuelve el movimiento en curso una sola vez.
- En una captura múltiple, las piezas capturadas siguen en el tablero hasta terminar la jugada y no se saltan dos veces (`dfsCaptures`).
