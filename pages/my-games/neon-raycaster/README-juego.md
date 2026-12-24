# Raycaster Neón

## Descripción

Shooter en primera persona con estética arcade neón sobre tema oscuro, hecho con HTML5, CSS3 y
JavaScript vanilla. La vista 3D se calcula con *raycasting* (DDA por columnas) en un búfer de
320×200 píxeles que se escala a un campo lógico de 640×400 en `<canvas>`. Los enemigos, objetos,
el arma y el minimapa se dibujan como figuras vectoriales neón sobre ese búfer. La interfaz (HUD,
botón ❚❚ y mandos táctiles) se dibuja en el canvas con `createShell`.

## Mecánicas

- Objetivo: recorrer un laberinto generado al azar y entrar en el portal verde, situado en la
  celda más lejana del inicio.
- Niveles: el laberinto tiene `min(4 + nivel, 11)` celdas por lado (de 9×9 a 23×23 casillas), con
  algunos muros abiertos para formar ciclos. Al pasar de nivel se recuperan 15 de vida y 10 balas.
- Enemigos:
  - Dron (rosa): 2 de vida (3 desde el nivel 5); persigue al jugador, se detiene a 3,2 casillas
    si lo ve y dispara proyectiles que restan `8 + nivel`.
  - Centinela (amarillo): 1 de vida más 1 cada 4 niveles; persigue y golpea cuerpo a cuerpo por
    `12 + nivel`.
  - Cantidad: `min(2 + nivel, 9)` drones y `min(nivel − 1, 5)` centinelas, colocados a 8 o más
    pasos del inicio. Despiertan al ver al jugador, al recibir un disparo o cuando el jugador
    está a 6 pasos o menos.
- Objetos: cargadores cian (+12 balas, máximo 99) y cruces verdes (+25 de vida, máximo 100); no
  se recogen si el valor ya está al máximo.
- Arma: disparo instantáneo cada 0,26 s que alcanza al enemigo más cercano en el centro de la
  mira, siempre que no haya una pared delante. Se empieza con 30 balas.
- Puntuación: dron 50, centinela 30 y nivel superado `200 + 50 × nivel`.
- Derrota: la vida llega a 0.
- Minimapa: arriba a la izquierda; solo muestra las casillas que los rayos ya alcanzaron.

## Controles

### Escritorio

- W/S o ↑/↓: avanzar y retroceder.
- ←/→ o Q/E: girar.
- A/D: desplazarse de lado.
- Espacio: disparar (mantener para ráfaga); Enter o Espacio: jugar o reiniciar.
- Ratón: mantener pulsado sobre el campo para disparar.
- P / Escape: pausa.

### Móvil

- Stick a la izquierda (`move: 'stick'`): el eje vertical avanza o retrocede y el horizontal gira.
- Botón ✦ a la derecha (`actions`): disparar; con la partida parada, empieza a jugar.
- Tocar el campo para empezar.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar,
  Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa `<dialog id="options">`.
- `createShell` (script clásico compartido): HUD (puntos, nivel, vida, balas y récord), botón ❚❚
  y mandos táctiles dibujados en el canvas, con el campo de juego escalado y centrado.
- JavaScript (IIFE en modo estricto): estados `START`, `PLAYING`, `PAUSED` y `OVER`; generación
  del laberinto (`generateMaze`), distancias por BFS (`bfs`), suelo y techo (`renderPlanes`),
  paredes (`renderWalls`), objetos ordenados por profundidad (`drawSprites`) y bucle con
  `requestAnimationFrame`.

## Persistencia

`localStorage` guarda el récord de puntos en `neon-raycaster_best_v1` y el volumen, común a los
juegos, en `juegos_volumen_v1`. Se escribe al
terminar la partida y en `flushBest()` (en `pagehide` y al ocultar la pestaña).

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 108 BPM.
- El disparo de un dron suena más bajo cuanto más lejos está, y cada enemigo avisa una vez al
  detectar al jugador.
- El mapa usa y hacia abajo, como el minimapa: girar a la derecha suma al ángulo y el plano de
  cámara es `(-dy, dx) × FOV`. Invertir el signo refleja la vista en espejo.
- `K = RW / (2 × FOV)` es la escala vertical común de paredes, suelo y objetos; con `RH` en su
  lugar, las paredes se ven achatadas.
- Los objetos se recortan con las columnas de `zbuf` más lejanas que ellos (`ctx.clip()` por
  tramos), para que las paredes los tapen.
- Los enemigos siguen el campo de distancias BFS calculado desde la casilla del jugador
  (`updateFlow`, que solo lo recalcula al cambiar de casilla) cuando no lo ven, y van en línea
  recta cuando lo ven.
- En las pantallas de inicio y Game Over la cámara gira despacio sobre el laberinto como fondo.
