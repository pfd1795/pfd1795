# Tetris — Retro Arcade

Carpeta: `neon-tetris/` · Archivo único: `index.html` (HTML + CSS + JS Vanilla embebidos).

## Descripción

Tetris clásico con estética neon retro-arcade sobre tema oscuro. Tablero de 10×20,
pieza fantasma (ghost), cola de 3 piezas siguientes, guardado de pieza (hold),
rotación SRS con wall kicks y puntuación clásica. Partida infinita: termina cuando
la pila llega arriba. Funciona sin conexión, sin frameworks ni recursos externos.

## Mecánicas

- **Tablero:** 10 columnas × 20 filas, renderizado íntegramente en `<canvas>` (480×640 px lógicos).
- **Piezas:** los 7 tetrominós (I, J, L, O, S, T, Z) con bolsa de 7 (aparecen de forma uniforme por ciclos).
- **Rotación:** estándar SRS con tablas de wall kicks para JLSTZ y para la pieza I.
- **Puntuación clásica** (multiplicada por el nivel vigente):

| Líneas | Puntos |
| --- | --- |
| 1 | 100 |
| 2 | 300 |
| 3 | 500 |
| 4 (Tetris) | 800 |

- Caída suave: +1 punto por celda. Caída instantánea (hard drop): +2 puntos por celda.
- Niveles: +1 nivel cada 10 líneas. Velocidad de caída según la guía moderna: (0.8 − (nivel − 1) × 0.007)^(nivel − 1) segundos por fila.
- Ghost piece: silueta de la posición de caída de la pieza actual.
- Hold (⇄ / C): guardar la pieza una vez por pieza; al recuperarla aparece en la parte superior.
- Lock delay: la pieza apoyada fija tras 500 ms; moverla o rotarla reinicia el contador (máximo 15 reinicios por pieza para evitar estancamiento infinito).
- Derrota: la partida termina si la pieza nueva no cabe al aparecer o si se fija parcialmente fuera del tablero. No hay condición de victoria (modo clásico infinito).
- Estados: Inicio, Jugando, Pausa (P/Esc, ❚❚, al perder el foco o al ocultar la pestaña; abre el menú), Reanudar, Game Over.

## Controles

### Escritorio

- ← → o A / D: Mover pieza (con auto-repetición DAS/ARR)
- ↑ o W / X: Rotar horario
- Z: Rotar antihorario
- ↓ o S: Caída suave (+1 punto por celda)
- Espacio: Caída instantánea (+2 puntos por celda)
- C o Shift: Guardar / recuperar pieza (hold)
- P o Esc: Pausa / reanudar
- Enter: Jugar / reiniciar

### Móvil

- D-pad a la izquierda: ◀ ▶ mover, ▼ caída suave (mantener pulsado) y ▲ rotar.
- Botones ⟳ rotar, ⤓ caída instantánea y ⇄ guardar pieza a la derecha.
- Gestos sobre el tablero: tocar rota la pieza; deslizar a los lados la mueve; arrastrar hacia abajo la baja suave; deslizar rápido hacia abajo la suelta.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

- Un único index.html autocontenido. El JS vive en una IIFE en modo estricto.
- Secciones diferenciadas: constantes (piezas, colores, kicks, timings), estado del juego (objeto game), persistencia, entrada (teclado con DAS/ARR, mandos de `createShell` y gestos), lógica (update) y render (draw con funciones por capa: tablero, pila, flash de líneas, pieza, ghost, paneles, popups y overlays).
- Canvas de 480×640 px lógicos escalado y centrado por `createShell` a la pantalla completa.
- Bucle con requestAnimationFrame y dt acotado a 50 ms.
- Panel lateral dentro del canvas: pieza guardada, cola de 3 siguientes, nivel y líneas.
- La interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`; encima, el overlay `.scanlines`.

## Persistencia

- Récord en localStorage con la clave única `neon-tetris_best_v1` (patrón `<slug>_best_v1`).
- Se actualiza en vivo al superar el récord y se muestra aviso de "¡NUEVO RÉCORD!".
- Acceso envuelto en try/catch (navegadores con almacenamiento bloqueado degradan sin error).
- La clave antigua `tetris_best_v1` se migra automáticamente (`LEGACY_BEST_KEY`): se copia a la nueva y se borra la primera vez que se abre el juego.
- El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 126 BPM. La melodía es original.
- Las claves de `KICKS` son rotación de origen y destino (0 = spawn, 1 = R, 2 = 180°, 3 = L), y sus desplazamientos usan coordenadas de pantalla (y hacia abajo).
- El bloqueo solo se aplaza con la pieza apoyada y hasta `MAX_RESETS` veces (`touchPiece`).
- Tras el Game Over se ignora la entrada 500 ms para evitar reinicios accidentales.
