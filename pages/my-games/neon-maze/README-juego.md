# Neon Maze — Retro Arcade

Carpeta: `neon-maze/` · Archivo único: `index.html` (HTML + CSS + JS Vanilla embebidos).

## Descripción

Laberinto top-down con estética neon retro-arcade sobre tema oscuro. Explora laberintos
procedurales infinitos, recoge llaves de colores, abre las puertas correspondientes y llega
a la salida esquivando enemigos. Los **patrulleros** recorren rutas fijas y los **centinelas**
te persiguen si te ven en línea recta por un pasillo. Funciona sin conexión, sin frameworks
ni recursos externos.

## Mecánicas

- **Laberintos procedurales** generados con recursive backtracker (laberinto perfecto, siempre
  conexo) más bucles extra para pasillos con alternativas. El tamaño crece con el nivel:
  de 13×11 hasta 25×17 celdas.
- **Objetivo:** recoger la(s) llave(s), abrir cada puerta de su color y alcanzar la salida.
- **Llaves y puertas de colores:** rosa, amarilla y cian. Las puertas se colocan sobre el
  camino a la salida, por lo que son obligatorias; cada llave se genera en una región
  alcanzable sin cruzar su propia puerta (nivel siempre resoluble en orden).
- **Puntuación:** gema +100 · llave +500 · abrir puerta +100 · bonus de tiempo restante
  al superar el nivel (segundos × 10).
- **Enemigos:**
  - *Patrulleros* (rosa, cuadrado): van y vuelven por pasillos rectos.
  - *Centinelas* (naranja, rombo): patrullan, pero si te ven en línea recta (hasta 5 casillas
    sin muros ni puertas) te persiguen unos segundos y luego regresan a su ruta.
  - La cantidad de enemigos crece con el nivel (patrulleros y centinelas, con tope);
    su velocidad es constante durante toda la partida.
- **Powerups** (1 por nivel): *escudo* (absorbe un contacto) y *congelación* (enemigos
  quietos e inofensivos 3 s).
- **Vidas y tiempo:** 3 vidas. Perder una vida (enemigo o tiempo agotado) reinicia las
  posiciones y el tiempo del nivel, conservando llaves y puertas abiertas. Sin vidas: fin.
- **Progresión:** modo infinito; cada nivel superado genera otro más grande
  (el laberinto crece hasta 25×17 celdas). Victoria por niveles (no hay final):
  la partida termina en Game Over.
- **Estados:** Inicio, Jugando, Pausa (P/Esc, ❚❚, al perder el foco o al ocultar la pestaña; abre el menú),
  Nivel superado y Game Over.

## Controles

### Escritorio

- WASD o flechas: Moverse (mantener para caminar continuo)
- P o Esc: Pausa / reanudar
- Enter: Jugar / siguiente / reiniciar

### Móvil

- D-pad a la izquierda (▲ ◀ ▼ ▶) con movimiento continuo al mantener pulsado.
- Tocar el tablero inicia la partida o pasa al siguiente nivel.
- ❚❚ abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

- Un único index.html autocontenido. El JS vive en una IIFE en modo estricto.
- Secciones: constantes, estado global (game + player), persistencia, generación (carveMaze, openLoops, bfsField, buildLevel), lógica de jugador y enemigos (movimiento por casillas con interpolación, BFS para persecución y retorno), entrada (teclado, D-pad con pila de direcciones) y render por capas (suelo, muros con glow, puertas, salida, llaves, gemas, powerups, haces de visión, enemigos, jugador, popups, inventario y overlays).
- Canvas de 480×640 px lógicos escalado y centrado por `createShell` a la pantalla completa.
- Bucle con requestAnimationFrame y dt acotado a 50 ms.
- El tamaño de celda se calcula por nivel para centrar el laberinto sin cambiar la resolución lógica.
- La interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`; encima, el overlay `.scanlines`.

## Persistencia

- Récord en localStorage con la clave única neon-maze_best_v1 (patrón <slug>_best_v1).
- Se actualiza en vivo al superar el récord y se muestra aviso de "¡NUEVO RÉCORD!".
- Acceso envuelto en try/catch (degrada sin error si el almacenamiento está bloqueado).
- El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 96 BPM. La música sigue durante «Nivel superado» y calla mientras la ventana no tiene el foco, porque ahí el juego espera sin abrir el menú.
- Los bucles se abren (`openLoops`) antes de colocar las puertas.
- Las puertas solo van en casillas que cortan de verdad el camino a la salida; cada llave, en la zona alcanzable sin cruzar su puerta ni las siguientes.
- No filtrar los candidatos de enemigos por `special`: descarta todos.
- El campo de distancias al jugador (`playerField()`) se calcula bajo demanda; no asumir que ya existe.
