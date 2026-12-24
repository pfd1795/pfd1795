# Ajedrez Arcade

## Descripción

Ajedrez completo en una sola página web (`index.html`), renderizado íntegramente en
Canvas 2D con estética retro arcade (pixel art, tema oscuro). Incluye modo de un
jugador contra una IA propia (negamax con poda alfa-beta, búsqueda de quiescencia y
tablas de posición, tres niveles de dificultad) y modo de dos jugadores en el mismo
dispositivo. Sin frameworks, librerías, CDNs ni recursos externos: funciona sin
conexión.

## Mecánicas

- Reglas completas del ajedrez: movimiento de las 6 piezas, enroque (corto y largo),
  captura al paso, coronación con elección de pieza, jaque, jaque mate y ahogado.
- Tablas por: material insuficiente, regla de 50 movimientos y triple repetición.
- IA con 3 niveles: Fácil (profundidad 1 + variedad aleatoria), Normal (2) y
  Difícil (3), todos con quiescencia para evitar capturas ciegas.
- Resaltado de pieza seleccionada, destinos legales (punto = movimiento,
  anillo = captura), último movimiento y jaque en el rey.
- Animación de movimiento de piezas y contador de material capturado.
- Puntuación: puntos de material capturado por cada bando (peon 1, caballo/alfil 3,
  torre 5, dama 9). Récord persistente (victorias, derrotas, tablas y racha) solo en
  modo 1 jugador.

## Controles

### Escritorio

- Clic: seleccionar pieza / mover al destino.
- Flechas: mover el cursor de casilla (marco verde).
- `Enter`: seleccionar la casilla del cursor / mover / coronar-seleccionar.
- `U`: deshacer movimiento (retira también la respuesta de la IA).
- `Esc`: pausa / reanudar.
- `Enter` / `Espacio`: iniciar partida desde el menú (en las pantallas de fin, solo `Enter`).

### Móvil

- Tocar una pieza y luego el destino.
- Tocar el tablero en la portada o al final de la partida para empezar.
- ❚❚ abre el menú de pausa: Reanudar, ↶ Deshacer jugada, Nueva partida, Salir y, plegados, Partida (modo, dificultad y color), Cómo jugar, Controles y Opciones, con las barras de volumen.

## Arquitectura

Todo vive en `index.html`, organizado en secciones:

- **Sprites pixel art**: matrices de 16x16 caracteres convertidas a canvas
  offscreen (una por tipo de pieza y color), dibujadas con `imageSmoothingEnabled=false`.
- **Motor de ajedrez**: tablero de 64 casillas, generación de movimientos
  pseudo-legales + filtro de legalidad con hacer/deshacer (`make`/`unmake`),
  derechos de enroque, casilla de al paso, reloj de 50 jugadas y hash de posición
  para repeticiones.
- **IA**: evaluación (material + tablas PST), negamax con poda alfa-beta,
  quiescencia de capturas y ordenación MVV-LVA.
- **Renderizador Canvas**: tablero, coordenadas, resaltados, animaciones y piezas.
- **Interfaz**: portada, pausa, final y coronación se dibujan en el tablero; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.
- **Máquina de estados**: `menu → playing ⇄ paused → gameover`.

## Persistencia

`localStorage` (clave `neon-chess_best_v1`) guarda: victorias, derrotas, tablas,
racha actual, mejor racha y los ajustes del menú (modo, dificultad y color). Las
claves antiguas `ajedrez-arcade-v1` y `ajedrez_best_v1` se migran automáticamente a la nueva
la primera vez que se abre el juego. Si el almacenamiento no está disponible, el juego
funciona igualmente sin récord. El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 72 BPM.
- La IA ocupa el hilo principal mientras piensa. La música se programa con adelanto y no suele
  notarse, pero en Difícil y con un procesador lento puede retrasarse hasta unos 0,2 s.
- La persistencia solo acepta datos con forma válida y valores de ajustes conocidos: un JSON corrupto no debe romper el juego ni dejar a la IA sin horizonte.
- Al pausar no se toca `anim`: el bucle sigue corriendo y `afterResolve()` resuelve el movimiento en curso una sola vez.
- Con el panel de coronación abierto (`promoPending`) no se deshace, P no hace nada y Escape cancela la coronación; ❚❚, la pérdida de foco y el cambio de pestaña sí pausan (`pauseGame`), conservan `promoPending`, y el panel vuelve a mostrarse al reanudar.
