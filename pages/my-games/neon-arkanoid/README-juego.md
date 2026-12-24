# Rompebloques Neón — Arkanoid Arcade

## Descripción

Arkanoid (rompebloques) con estética retro arcade oscura y neón. Controlas una
pala, lanzas una bola y destruyes los ladrillos de 5 niveles de dificultad
creciente, recogiendo cápsulas de poder que caen de los ladrillos rotos.
Cada nivel acelera la bola y complica los tableros con ladrillos plateados
(resistentes) y dorados (indestructibles).

## Mecánicas

- Pala en la parte inferior; la bola rebota en muros, ladrillos y pala.
- El ángulo de rebote depende del punto de impacto en la pala.
- La bola se acelera ligeramente con cada rebote en la pala (con tope).
- Ladrillos: normal (1 golpe, 10 pts), plateado (2 golpes, 20 pts),
  dorado (indestructible, solo decora y bloquea).
- Nivel superado al destruir todos los ladrillos no dorados: +500 puntos.
- Cápsulas de poder (caen al azar ~13%):
  - E: pala grande (12 s) · M: multibola (x3) · S: cámara lenta (8 s)
  - L: láser con disparo automático (10 s) · +: vida extra · −: pala pequeña (trampa, 10 s).
- 3 vidas por partida; perder la bola resta una vida y reinicia los efectos.
- El primer golpe a un plateado suma 5 puntos (los dorados no puntúan); al ganar hay un bono de 100 por vida restante.
- Máximo de 9 vidas y 8 bolas.
- 5 niveles con patrones distintos; victoria al superar el nivel 5.

## Controles

### Escritorio

- Flechas ← → o A/D: mover la pala (también sigue al ratón).
- ESPACIO o clic: lanzar la bola.
- ESC o P: pausa. Enter en pantallas de inicio/fin: acción principal.

### Móvil

- ◀ ▶ a la izquierda o arrastrar el dedo sobre el campo: mover la pala.
- ● a la derecha o tocar el campo: lanzar la bola.
- Tocar los botones dibujados al final de la partida (JUGAR NUEVAMENTE, MENÚ).
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Proyecto de archivo único: todo (HTML, CSS, JS) vive en `index.html`,
sin dependencias ni conexión.

El script se organiza en secciones: configuración (dimensiones lógicas 480×640,
paleta, niveles como mapas de texto, cápsulas), utilidades, persistencia,
estado global, nivel y entidades, física de la bola (substeps anti-túnel,
colisión círculo-rectángulo, ángulo según impacto en la pala, normalización
anti-rebotes horizontales), cápsulas y láser, flujo de partida (estados
inicio/jugando/pausa/fin/victoria), efectos (partículas, popups, shake),
renderizado (Canvas 2D; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`), entrada
(puntero + teclado) y bucle principal con `requestAnimationFrame`.

## Persistencia

`localStorage` (con try/catch por si está bloqueado):

- `neon-arkanoid_best_v1`: objeto JSON `{ record, bestLevel }` con el récord de
  puntuación y el nivel máximo alcanzado. Las claves antiguas `ark_record`,
  `ark_bestlevel` y `arkanoid_best_v1` se migran automáticamente a esta clave la
  primera vez que se abre el juego.

El volumen es común a los juegos, en `juegos_volumen_v1`.

Se guarda al terminar partidas, superar niveles, cambiar de pestaña y cerrar.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 126 BPM y en semicorcheas. La melodía dura 8 compases y calla 4, mientras siguen el arpegio y el bajo.
- Unidades de tiempo mezcladas: `slowT`, `introT` y `clearT` en segundos; `shakeT`, `lockT` y el `dt` de `updateFx`/`updatePlaying` en milisegundos.
