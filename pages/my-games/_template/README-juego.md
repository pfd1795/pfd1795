# Nombre del juego

## Descripción

Resumen breve del videojuego: género, objetivo y estilo visual. Indica que está hecho con
HTML5, CSS3 y JavaScript vanilla, y que toda la jugabilidad se renderiza en `<canvas>`.

## Mecánicas

- Objetivo principal.
- Condición de victoria (si aplica).
- Condición de derrota.
- Puntuación y récord.
- Dificultad y progresión.
- Powerups, enemigos u obstáculos.

## Controles

### Escritorio

- ← → o A/D: mover.
- Enter / Espacio: jugar o reiniciar.
- P / Escape: pausa.

### Móvil

- Mandos dibujados en el canvas: movimiento a la izquierda (`move`: `dpad`, `axis`, `vaxis` o `stick`) y botones de acción a la derecha (`actions`).
- Tocar el campo para empezar.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa `<dialog id="options">`.
- `createShell` (script clásico compartido): HUD, botón ❚❚, mandos táctiles y barra de botones dibujados en el canvas, con el campo de juego escalado y centrado.
- `createAudio` (script clásico compartido): música, efectos y barras de volumen. El juego le pasa su
  melodía y sus sonidos.
- JavaScript (IIFE en modo estricto): estados `START`, `PLAYING`, `PAUSED` y `OVER`,
  bucle con `requestAnimationFrame` y persistencia del récord.

## Persistencia

Clave de `localStorage` usada por el juego y qué datos guarda (por ejemplo, `template_best_v1`).
Debe ser única para evitar colisiones con otros juegos del portafolio. El volumen es la excepción: es
común a los juegos, en `juegos_volumen_v1`.
