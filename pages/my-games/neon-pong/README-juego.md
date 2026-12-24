# Pong Neón

## Descripción

Juego arcade Pong para un jugador contra una CPU. El objetivo es devolver la
pelota con la pala y ser el primero en alcanzar 7 puntos.

## Mecánicas

- La pelota rebota en los bordes superior e inferior y en ambas palas.
- El ángulo de rebote depende del lugar donde la pelota golpea la pala.
- La pelota aumenta su velocidad gradualmente durante el intercambio.
- La CPU sigue la pelota con velocidad limitada.
- La partida termina cuando el jugador o la CPU llega a 7 puntos.
- El récord del jugador se conserva localmente.

## Controles

### Escritorio

- W / S o ↑ / ↓: mover la pala del jugador.
- Ratón: mover la pala siguiendo el cursor.
- Espacio o Enter: iniciar, lanzar o volver a jugar.
- P o Esc: pausar o reanudar.

### Móvil

- ▲ ▼ a la izquierda o arrastrar el dedo sobre el campo: mover la pala.
- ● a la derecha o tocar el campo: sacar.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Juego de archivo único: HTML, CSS y JavaScript Vanilla dentro de `index.html`.
La partida se dibuja con Canvas 2D y la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

Estados implementados: inicio, juego, pausa, derrota y victoria. El bucle
principal usa `requestAnimationFrame`; la física y los controles están
implementados en JavaScript sin dependencias externas.

## Persistencia

`localStorage` guarda el récord en la clave `neon-pong_best_v1` (las claves antiguas
`pong_neon_best` y `pong_best_v1` se migran automáticamente). Si el almacenamiento no está
disponible, la partida sigue funcionando. El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 118 BPM.
- El golpe de pala suena más agudo cuanto más rápida va la pelota, y más grave en la pala de la CPU.
