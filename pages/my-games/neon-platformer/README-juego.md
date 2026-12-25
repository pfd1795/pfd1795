# Neon Ninja

## Descripción

Plataformas 2D estilo run 'n gun clásico (Mario, Contra, Sonic, Shinobi) con estética neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. Toda la jugabilidad ocurre en un `<canvas>` de 640×360 con desplazamiento horizontal de cámara y sprites pixel art pre-renderizados; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- Controlas a un ninja que corre, salta (con salto variable, *coyote time* y búfer de pulsación) y lanza hasta 3 shurikens simultáneos.
- 3 niveles con mapas de bloques diseñados a mano y dificultad creciente: plataformas elevadas, huecos, pinchos, robots patrulla y avispas voladoras.
- Puntuación: orbe +10, robot +50 (pisotón o shuriken), avispa +100 (pisotón o shuriken), nivel completado +100.
- 3 vidas: un toque enemigo, un pincho o caer al vacío cuesta una vida y reinicia el nivel conservando la puntuación; tras el daño hay invulnerabilidad parpadeante.
- Derrota al quedarte sin vidas (Game Over); victoria al superar los 3 niveles y llegar a la bandera final.
- Cámara centrada en el avance del jugador (sin suavizado), fondo con estrellas y skyline con paralelaje.

## Controles

### Escritorio

- Flechas o A/D: moverse
- Espacio, ↑ o W: saltar (mantén pulsado para salto más alto)
- X o J: lanzar shuriken
- P o Escape: pausa / reanudar
- Enter: jugar o reiniciar

### Móvil

- ◀ ▶ a la izquierda: moverse (mantener pulsado).
- SALTAR y ✦ (shuriken) a la derecha.
- Tocar la pantalla: empezar la partida.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa. El HUD (puntuación, récord, nivel y vidas) lo dibuja `createShell`.
- JavaScript (IIFE en modo estricto):
  - Estados: START, LEVEL (transición entre niveles), PLAYING, PAUSED, OVER y WIN.
  - Niveles definidos como matrices de caracteres (X sólido, ^ pinchos, o orbe, W robot, F avispa, S inicio, G meta) con normalización de filas al cargar.
  - Física con gravedad, colisiones AABB resueltas por eje contra la rejilla de bloques, coyote time, búfer de salto y salto variable.
  - Enemigos: robots con gravedad que giran ante muros, bordes y pinchos; avispas con patrulla sinusoidal. Pisotón con rebote estilo clásico.
  - Sprites como matrices de caracteres pre-renderizados en canvases fuera de pantalla; shurikens giratorios dibujados por código.
  - Bucle con `requestAnimationFrame` y `dt` limitado; efectos de explosiones, popups de puntos y textos con brillo neón.

## Persistencia

- `localStorage` con clave `neon-platformer_best_v1` guarda el récord (las claves
  antiguas `ninja_best_v1` y `plataformas_best_v1` se migran automáticamente).
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- El volumen es común a los juegos, en `juegos_volumen_v1`.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 138 BPM. La música sigue durante el aviso de nivel y calla mientras la ventana no tiene el foco, porque ahí el juego espera sin abrir el menú.
- En `LEVELS`, `X` es sólido, `^` pinchos, `o` orbe, `W` robot, `F` avispa, `S` inicio, `G` meta y `.` o espacio, vacío. No cambiar un símbolo sin actualizar la carga de nivel.
- El `keyup` se procesa aunque el menú de pausa esté abierto, para liberar teclas mantenidas.
- Los botones del menú sueltan el foco tras un clic de puntero para no capturar Espacio/Enter.
