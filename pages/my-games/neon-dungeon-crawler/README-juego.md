# Neon Depths

## Descripción

Dungeon crawler de acción con vista cenital, mazmorras procedurales y estética neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. La jugabilidad ocurre en un `<canvas>` de 640×480 sobre un mundo de 48×36 casillas de 40 px con cámara que sigue al jugador, sistema de iluminación con oscuridad recortada (jugador y antorchas) y sprites pixel art pre-renderizados; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- Explora mazmorras generadas proceduralmente: 7-9 salas conectadas por pasillos de 2 casillas de ancho, con enlaces extra para crear atajos.
- Combate en tiempo real: golpe de espada en arco de ~145° (umbral `dot > 0.3`) con retroceso de enemigos, enfriamiento de 340 ms y daño 2.
- Enemigos con IA distinta: slimes que deambulan y persiguen de cerca, murciélagos rápidos y erráticos, esqueletos que patrullan y acosan a distancia media.
- La vida y velocidad enemigas escalan en cada profundidad (+1 PV y +4 de velocidad por profundidad sobre la base); en la **Profundidad 5** aguarda el **Guardián** (50 PV, embestida telegrafiada) que debe derrotarse para ganar.
- Objetivos por piso: encuentra la **llave** 🔑 para abrir la **escalera** y desciende; la escalera brilla en la oscuridad para ayudarte a orientarte.
- Objetos: orbes +10, pociones (+25 puntos siempre y +2 de vida si no estás lleno), botín ocasional de enemigos.
- 6 puntos de vida; el contacto enemigo quita 1-2 según tipo, con invulnerabilidad parpadeante y retroceso. A 0 PV, Game Over.
- Puntuación: slime 20, murciélago 30, esqueleto 50, Guardián 300, descender +100, victoria +500 + 25 por punto de vida restante.
- **Mini mapa** en la esquina: salas visitadas, conexiones, escalera y llave descubiertas, y posición del jugador.
- Antorchas parpadeantes sobre los muros crean zonas de luz en la oscuridad, clave para la atmósfera y la orientación.

## Controles

### Escritorio

- WASD o flechas: moverse (8 direcciones)
- Espacio o J: golpe de espada (mantén para atacar en cadena)
- P o Escape: pausa / reanudar
- Enter: jugar o reiniciar

### Móvil

- Joystick a la izquierda: moverte en cualquier dirección.
- Botón ⚔ a la derecha: atacar con la espada.
- Tocar la pantalla: empezar la partida.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa. El HUD (puntuación, récord, profundidad, vida con corazones y llave) lo dibuja `createShell`.
- JavaScript (IIFE en modo estricto):
  - Estados: START, LEVEL (transición entre profundidades), PLAYING, PAUSED, OVER y WIN.
  - **Generación procedural** (`generateFloor`): salas sin solapamiento con margen, tallado de salas y pasillos en L sobre un `Uint8Array`, conexión en cadena más 2 enlaces aleatorios, elección de sala inicial / llave / escalera (la más lejana), antorchas sobre muros y colocación de enemigos y objetos con reintento si el layout sale pobre.
  - Física con colisiones AABB resueltas por eje contra la rejilla; enemigos con knocking-back, rebote de dirección al chocar y resolución independiente de ejes para deslizarse por muros.
  - IA por tipo (deambular/persecución con ángulos) y máquina de fases del jefe (perseguir → telegrafiar → embestir).
  - Iluminación: lienzo fuera de pantalla con `globalCompositeOperation` `destination-out` y degradados radiales para recortar luz del jugador, antorchas y escalera.
  - Mini mapa dibujado desde `lvl.rooms` y `lvl.visited`.
  - Bucle con `requestAnimationFrame` y `dt` limitado; efectos de explosiones, popups de puntos y textos con brillo neón.

## Persistencia

- `localStorage` con clave `neon-dungeon-crawler_best_v1` guarda el récord de puntuación
  (las claves antiguas `dungeon_best_v1` y `dungeon-crawler_best_v1` se migran automáticamente).
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- El volumen es común a los juegos, en `juegos_volumen_v1`.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 84 BPM. La música sigue durante el aviso de piso y calla mientras la ventana no tiene el foco, porque ahí el juego espera sin abrir el menú.
- El jefe persigue desde cualquier sala, así que su rugido solo suena si está a menos de 420 px.
- `hurtPlayer` acota la vida a 0 antes de refrescar el HUD: el `hud()` del shell usa `'♥'.repeat(hp)`, que falla con negativos.
- El `keyup` se procesa aunque el menú de pausa esté abierto, para liberar teclas mantenidas.
- Los botones del menú sueltan el foco tras un clic de puntero para no capturar Espacio/Enter.
