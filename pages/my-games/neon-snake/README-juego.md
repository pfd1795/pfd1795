# Snake Retro

## Descripción

Snake clásico con estética arcade neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. Todo el juego se renderiza en un `<canvas>` de 20×20 celdas; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- La serpiente avanza automáticamente en la dirección actual.
- Cada comida suma 10 puntos y hace crecer el cuerpo un segmento.
- La velocidad aumenta progresivamente: el intervalo baja 3 ms por comida, desde 150 ms hasta un mínimo de 65 ms (el HUD muestra el multiplicador).
- Fin de partida: chocar contra una pared o contra el propio cuerpo.
- Victoria: completar el tablero (ocupar las 400 celdas).
- El récord se guarda automáticamente y se muestra "¡Nuevo récord!" al superarlo.

## Controles

### Escritorio

- Flechas o WASD: mover la serpiente
- Espacio o P: pausa / reanudar
- Escape: pausa / cerrar opciones
- Enter: jugar o reiniciar

### Móvil

- D-pad a la izquierda o deslizar sobre el tablero: mover la serpiente.
- Tocar la pantalla: empezar la partida.
- ❚❚ abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con velocidad incremental, música y efectos).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: título solo para lectores de pantalla, canvas (incluye HUD y D-pad), región de estado y menú de pausa.
- JavaScript (IIFE en modo estricto):
  - Estados: START, PLAYING, PAUSED, OVER.
  - Bucle con `requestAnimationFrame` y acumulador de tiempo para pasos a intervalo fijo.
  - Cola de direcciones (máximo 2) que evita giros de 180°.
  - Colisiones de pared y cuerpo; comida generada solo en celdas libres.
  - Renderizado Canvas 2D con brillos neón (`shadowBlur`) y textos parpadeantes.
  - Audio sintetizado con Web Audio API: `STEP = 60 / 138 / 2` equivale a una corchea a 138 BPM.
    El contexto se habilita con un gesto del usuario y el cambio de la opción de efectos reproduce
    un sonido de muestra.

## Persistencia

- `localStorage` con clave `neon-snake_best_v1` guarda el récord; `snake_best_v1` se migra
  automáticamente. Las preferencias viven en `neon-snake_settings_v1` y migran desde
  `snake_settings_v1`.
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- El menú de pausa (Opciones) permite desactivar la velocidad incremental, la música y los efectos de sonido; en táctil también se controla deslizando sobre el tablero.
