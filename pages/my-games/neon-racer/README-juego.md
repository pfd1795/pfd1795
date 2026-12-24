# Neon Racer

## Descripción

Juego de carreras arcade clásico con estética neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. Toda la jugabilidad ocurre en un `<canvas>` vertical de 480×640 con sprites pixel art pre-renderizados; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- Conduces un coche en una autopista de 3 carriles que se desplaza hacia abajo; el tráfico (coches y camiones) circula en tu misma dirección pero más lento.
- La velocidad del jugador aumenta sola y sin límite de tiempo: de 220 px/s hasta 560 px/s (el HUD la muestra como km/h).
- Puntuación: 1 punto por cada 10 px recorridos, más 10 puntos extra por cada vehículo adelantado.
- Dificultad progresiva: el intervalo de aparición de tráfico se reduce con la distancia y los vehículos circulan cada vez más despacio (más difícil de esquivar).
- Al generar tráfico siempre queda al menos un carril sin vehículos en la parte alta de la pista; las velocidades distintas pueden juntarlos más abajo.
- Fin de partida: un solo choque contra el tráfico. La explosión congela la escena y aparece el marcador final.
- Partida infinita: no hay victoria, solo superar tu propio récord.

## Controles

### Escritorio

- Flechas o A/D: mover el coche a los lados
- Espacio o P: pausa / reanudar
- Escape: pausa / cerrar opciones
- Enter: jugar o reiniciar

### Móvil

- ◀ ▶ a la izquierda: mover (mantener pulsado).
- Tocar la pantalla: empezar la partida.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa. El HUD (puntuación, récord y velocidad) lo dibuja `createShell`.
- JavaScript (IIFE en modo estricto):
  - Estados: START, PLAYING, PAUSED, OVER.
  - Sprites definidos como matrices de caracteres y pre-renderizados en canvases fuera de pantalla (coche del jugador, coches y camiones en 3 colores).
  - Bucle con `requestAnimationFrame` y `dt` limitado; desplazamiento continuo de la carretera (líneas de carril y marcas laterales) según la velocidad.
  - Spawner de tráfico que deja un carril libre al generar y colisiones AABB contra el jugador (la caja del camión se ciñe a su dibujo).
  - Efectos: explosiones radiales, popups de "+10" al adelantar y textos con brillo neón.

## Persistencia

- `localStorage` con clave `neon-racer_best_v1` guarda el récord (la clave
  antigua `racer_best_v1` se migra automáticamente).
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- El volumen es común a los juegos, en `juegos_volumen_v1`.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 150 BPM.
- `GEAR` es cuánta velocidad separa un cambio de marcha del siguiente: solo es sonido, no cambia la conducción.
- La generación de tráfico nunca ocupa el último carril libre de la parte alta.
- El `keyup` se procesa aunque el menú de pausa esté abierto, para liberar teclas mantenidas.
- Los botones del menú sueltan el foco tras un clic de puntero para no capturar Espacio/Enter.
