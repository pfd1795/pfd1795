# Piedra, Papel o Tijeras — Arcade Neón

## Descripción

Juego de Piedra, Papel o Tijeras contra la CPU, con marcador y estilo arcade neón. Hecho con
HTML5, CSS3 y JavaScript vanilla; la arena, las jugadas y los menús de estado se dibujan en
`<canvas>`.

## Mecánicas

- Piedra vence a tijeras, tijeras vencen a papel y papel vence a piedra.
- Si ambas jugadas coinciden, la ronda termina en empate y nadie suma.
- La CPU elige al azar entre las tres opciones en cada ronda.
- Gana la partida quien llegue primero a 5 puntos (`TARGET_SCORE`).
- El récord guarda la mayor puntuación alcanzada por el jugador en una partida.

## Controles

### Escritorio

- 1 = Piedra, 2 = Papel, 3 = Tijeras.
- Enter o Espacio: iniciar o volver a jugar.
- P o Esc: pausar o reanudar.

### Móvil

- Barra inferior con ✊ PIEDRA, ✋ PAPEL y ✌️ TIJERAS.
- Tocar los botones dibujados en el lienzo para empezar o volver a jugar.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con HTML, CSS y JavaScript vanilla en modo estricto:

- Lienzo lógico de 560×310 (`W`, `H`) escalado por `createShell`; `viewScale` toma la escala
  del campo para mantener legibles los textos pequeños.
- Estados `start`, `playing`, `paused`, `victory` y `gameover` en `state`.
- `playRound` resuelve la ronda con `winnerOf`, actualiza el marcador y el récord y cierra la
  partida al llegar a `TARGET_SCORE`.
- La interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`; las jugadas van en la barra de botones y el mensaje de la ronda en `#message`
  (`role="status"`). El bucle de dibujo usa `requestAnimationFrame`.
- Abrir el menú pausa la partida y cerrarlo la reanuda; perder el foco u ocultar la pestaña lo abre.

## Persistencia

`localStorage` guarda el récord en la clave `neon-rock-paper-scissors_best_v1`
(`migrateRecordKey` migra las claves antiguas `ppt_neon_record` y
`piedras-papel-tijeras_best_v1`). Si el almacenamiento no está disponible, el juego sigue
funcionando.
El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 110 BPM.
- `playRound` toca el efecto con el nombre de la jugada (`piedra`, `papel`, `tijeras`) y luego el del
  resultado (`jugador`, `cpu`, `empate`).
