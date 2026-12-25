# Space Invaders Retro

## Descripción

Space Invaders clásico con estética arcade neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. Toda la jugabilidad ocurre en un `<canvas>` de 480×540 con sprites pixel art pre-renderizados; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- Flota de 50 aliens (5 filas × 10 columnas) que marcha lateralmente, desciende al tocar el borde y acelera a medida que quedan menos aliens.
- Puntuación clásica por tipo: calamar 30, cangrejo 20, pulpo 10 puntos. El OVNI bonus cruza la parte superior y vale 50/100/150/300 al azar.
- Una sola bala del jugador en pantalla (estilo clásico); los aliens disparan desde las columnas vivas con cadencia y velocidad crecientes.
- 4 búnkers destructibles ladrillo a ladrillo; los aliens los erosionan al pisarlos.
- 3 vidas: al ser tocado, la acción se congela un instante y el cañón reaparece con parpadeo de invulnerabilidad.
- Derrota: quedarte sin vidas o sufrir la invasión (que los aliens lleguen a tu línea).
- Oleadas infinitas: cada nueva flota arranca más abajo y más rápida; los búnkers se reconstruyen.
- La velocidad de marcha, el intervalo de disparo enemigo y el número máximo de balas enemigas escalan con la oleada.

## Controles

### Escritorio

- Flechas o A/D: mover el cañón
- Espacio: disparar (también inicia la partida)
- P o Escape: pausa / reanudar
- Enter: jugar o reiniciar

### Móvil

- ◀ ▶ a la izquierda: mover (mantener pulsado).
- ● a la derecha: disparar (mantener para fuego continuo).
- Tocar la pantalla: empezar la partida.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa. El HUD (puntuación, récord, oleada y vidas) lo dibuja `createShell`.
- JavaScript (IIFE en modo estricto):
  - Estados: START, PLAYING, PAUSED, WAVE (transición entre oleadas) y OVER.
  - Sprites definidos como matrices de caracteres y pre-renderizados en canvases fuera de pantalla (2 fotogramas por alien).
  - Bucle con `requestAnimationFrame` y `dt` limitado; la flota avanza a pasos discretos con intervalo dinámico según aliens vivos y oleada.
  - Colisiones AABB contra aliens, OVNI, búnkers (con destrucción de ladrillos y vecinos), jugador y límites.
  - Efectos: explosiones radiales, popups de puntos, estrellas titilantes y textos con brillo neón.

## Persistencia

- `localStorage` con clave `neon-space-invaders_best_v1` guarda el récord (las claves
  antiguas `invaders_best_v1` y `space-invaders_best_v1` se migran automáticamente).
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- El volumen es común a los juegos, en `juegos_volumen_v1`.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 116 BPM. La música sigue durante el aviso de oleada y calla mientras la ventana no tiene el foco, porque ahí el juego espera sin abrir el menú.
- Cada paso de la flota toca una de cuatro notas (`STEP_TONES`), así que el ritmo se acelera al quedar menos alienígenas.
- El `keyup` se procesa aunque el menú de pausa esté abierto, para liberar teclas mantenidas.
- Los botones del menú sueltan el foco tras un clic de puntero para no capturar Espacio/Enter.
