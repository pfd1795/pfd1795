# Dodge Arena — Retro Arcade

Carpeta: `neon-dodge-arena/` · Archivo único: `index.html` (HTML + CSS + JS Vanilla embebidos).

## Descripción

Arena minimalista de supervivencia en vista cenital con estética neon retro-arcade sobre tema
oscuro. **Sin mecánica de ataque**: tu única herramienta es moverte y el dash mientras
esquivas proyectiles que rebotan elásticamente en los muros. Modo infinito por oleadas: no
hay condición de victoria, la "victoria" es superar tu récord. Funciona sin conexión, sin
frameworks ni recursos externos.

## Mecánicas

- **Arena cerrada:** cuadrada, con muros de neón cian que reflejan los proyectiles
  (ángulo de incidencia = ángulo de reflexión, sin perder velocidad). Sin obstáculos
  interiores: minimalismo puro. El jugador no rebota, se desliza por los bordes.
- **Proyectiles rebotantes:** conviven hasta 40 a la vez. Vida limitada (parpadean antes
  de esfumarse) para que la arena se renueve. Tipos:
  - *Bouncer* (rosa): clásico rebotador, desde la oleada 1.
  - *Seeker* (amarillo): persigue despacio con giro limitado; muere contra el muro (solo
    rebota durante su primer medio segundo). Desde la oleada 2.
  - *Splitter* (violeta): al segundo rebote se fragmenta en 2-3 shards rápidos. Desde la
    oleada 3.
  - *Heavy* (naranja): grande y lento, ocupa espacio y empuja el tráfico. Desde la oleada 5.
- **Aparición justa:** todo proyectil se anuncia con un marcador telegráfico (punto de
  mira parpadeante con anillo que se cierra, ~0,6 s) junto al borde antes de aparecer,
  apuntando hacia dentro (a veces hacia ti, con dispersión).
- **Oleadas:** cada 25 s sube el nivel de amenaza con anuncio "OLEADA N": más frecuencia
  de spawn, más velocidad y tipos nuevos. Superar una oleada puntúa.
- **Derrota y vidas:** 3 vidas. Al ser tocado pierdes 1, ganas 2 s de invulnerabilidad y
  un pulso verde repele los proyectiles cercanos. Sin vidas → Game Over.
- **Dash:** impulso rápido en la dirección de movimiento (o de la última direccional si
  estás parado), 0,2 s de invulnerabilidad y cooldown de 1,5 s con anillo indicador
  alrededor del jugador (arco de recarga).
- **Near miss:** rozar un proyectil rápido sin chocar suma +50, con micro-sacudida de
  pantalla y vibración (máximo 1 por proyectil por segundo).
- **Powerups defensivos (nunca ataques tú):** aparecen por la arena (máximo 2, vida 10 s):
  - *Escudo* (hexágono cian): absorbe 1 golpe; si ya lo tienes, +250.
  - *Cámara lenta* (rombo violeta): 3 s con los proyectiles y spawns al 45 % de velocidad;
    tú te mueves a velocidad normal.
  - *Pulso limpiador* (anillos verdes): destruye con +25 todos los proyectiles en 160 px.
- **Puntuación:** 10 pts/s supervivido + 50 por near miss + 250 × oleada superada +
  25 por proyectil barrido con el pulso (+250 si coges escudo con uno activo).
- **HUD:** puntuación, récord, vidas, oleada, tiempo, y estado del dash.
- **Estados:** Inicio (con proyectiles rebotando de fondo en modo atracción),
  Supervivencia, Pausa (P/Esc, ❚❚, al perder el foco o al ocultar la pestaña; abre el menú) y
  Game Over con desglose.

## Controles

### Escritorio

- W-A-S-D / Flechas: Mover
- SPACE o SHIFT: Dash (o empezar partida)
- P o Esc: Pausa / reanudar
- Enter: Jugar / reanudar / nueva partida

### Móvil

- Joystick a la izquierda: mover en cualquier dirección (`shell.move`, leído por `joyAxisVec`).
- Botón DASH a la derecha.
- Tocar la arena empieza la partida.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

- Un único index.html autocontenido. El JS vive en una IIFE en modo estricto.
- Secciones: constantes, estado global (game, player, arrays projs/telegraphs/ powers), persistencia, jugador (movimiento con inercia, dash con buffer de un frame), proyectiles (spawn telegrafiado, reflexión especular, seeker con giro limitado, splitter con fragmentación), oleadas, powerups, colisiones, entrada (teclado + joystick multi-pointer con setPointerCapture) y render por capas.
- Física de rebote: reflexión por componente (vx = ±|vx|) al cruzar cada muro, con chispas y contador de rebotes para el splitter.
- Pausa selectiva: solo el estado PLAY actualiza la simulación; START ejecuta solo los proyectiles de atracción y la cosmética; PAUSE congela todo.
- Canvas de 480×640 px lógicos (3:4 vertical) escalado y centrado por `createShell` a la pantalla completa.
- Bucle con requestAnimationFrame y dt acotado a 50 ms; la cámara lenta es un factor de tiempo (sdt) aplicado solo a proyectiles, spawns y powerups.
- Efectos: partículas aditivas (rebotes, dash, explosiones), anillos de pulso expansivos, popups flotantes, screen shake acumulativo con decaimiento exponencial y vibración háptica en móvil.
- La interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`; encima, el overlay `.scanlines`.

## Persistencia

- Récord en localStorage con la clave única `neon-dodge-arena_best_v1` (patrón `<slug>_best_v1`).
- Se actualiza en vivo al superar el récord y se muestra aviso de "¡NUEVO RÉCORD!" en el Game Over.
- Acceso envuelto en try/catch (degrada sin error si el almacenamiento está bloqueado).
- La clave antigua `dodge-arena_best_v1` se migra automáticamente (`LEGACY_BEST_KEY`): se copia a la nueva y se borra la primera vez que se abre el juego.
- El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 132 BPM.
- `applyPower` toca el efecto con el nombre del poder: `shield`, `slow` o `pulse`.
