# Ta Te Ti — 3 en Raya · Arcade Neón

## Descripción

Clásico Ta Te Ti (tres en raya) contra la CPU. Tú juegas con X y siempre
comienzas cada partida. Gana quien logre alinear tres marcas en horizontal,
vertical o diagonal.

## Mecánicas

- Tablero de 3x3 con alternancia de turnos entre jugador y CPU.
- La CPU (`chooseCpuMove`) siempre completa su línea si puede y, si no, bloquea la tuya.
  Si no hay ninguna de las dos, toma el centro con un 80 % de probabilidad, una esquina con un
  60 % o una casilla libre al azar; ese azar la deja expuesta a las jugadas dobles y permite
  vencerla.
- La línea ganadora se ilumina en amarillo al terminar la ronda y queda a la vista 1,2 s antes del panel de resultado.
- Si el tablero se completa sin ganador, la ronda termina en empate.
- El contador de victorias totales se conserva entre sesiones.

## Controles

- Ratón o toque: pulsar la casilla donde quieras colocar la X.
- Teclado: teclas 1 a 9 (disposición telefónica: 1 arriba a la
  izquierda, 9 abajo a la derecha).
- Enter o Espacio: iniciar o jugar otra vez.
- P o Esc, o ❚❚ arriba a la derecha del HUD: abrir el menú de pausa, con las barras de volumen en Opciones.

## Arquitectura

Juego de archivo único: HTML, CSS y JavaScript Vanilla dentro de `index.html`.
El tablero, las marcas, la línea ganadora y los menús de estado se dibujan con
Canvas 2D; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.
Estados implementados: inicio, juego, pausa, victoria, derrota y empate. El
bucle principal usa `requestAnimationFrame`.

## Persistencia

`localStorage` guarda el total de victorias en la clave `neon-tic-tac-toe_best_v1` (las
claves antiguas `tateti_neon_record` y `ta-te-ti_best_v1` se migran automáticamente). Si el
almacenamiento no está disponible, el juego sigue funcionando. El volumen es común a los juegos, en
`juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 104 BPM.
- No se llama a `audio.rewind()`: las partidas son tan cortas que la melodía no pasaría del principio.
  Cada partida sigue donde quedó la anterior.
