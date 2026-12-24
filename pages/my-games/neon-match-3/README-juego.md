# Dulce Explosión — Match-3 Arcade

## Descripción

Puzzle match-3 estilo Candy Crush con estética retro arcade oscura. Intercambia
caramelos adyacentes para alinear 3 o más del mismo tipo, genera caramelos
especiales, encadena cascadas con multiplicador de combo y alcanza la meta de
puntos de cada nivel antes de agotar tus movimientos. Los niveles son infinitos
y la dificultad crece en cada uno.

## Mecánicas

- Tablero 8×8, 6 tipos de caramelos (color + forma, para accesibilidad).
- Intercambio válido solo entre casillas adyacentes; si no genera combinación,
  la jugada se revierte y no consume movimiento.
- Puntuación: 20 puntos por caramelo × multiplicador de combo de la cascada.
- Crear un especial da un bono: rayado 40, bomba 60 y bomba de color 100 puntos.
- Especiales:
  - Combinar 4 en línea → **caramelo rayado** (limpia fila o columna).
  - Combinar en L o T → **bomba** (explosión 3×3).
  - Combinar 5 en línea → **bomba de color** (elimina todos los caramelos de un color).
  - Intercambiar especiales entre sí activa efectos combinados
    (bomba de color + bomba de color = limpia todo el tablero).
- Cascadas: las combinaciones en cadena suben el combo (x2, x3, …) y multiplican puntos.
- Niveles: meta = 1500 + 750 × (nivel − 1); 20 movimientos por nivel.
- Sin movimientos válidos el tablero se mezcla automáticamente.
- Derrota: movimientos agotados sin alcanzar la meta. Victoria: meta alcanzada.
- Pista automática tras 5 segundos de inactividad.

## Controles

### Escritorio

- Ratón: clic en un caramelo y clic en un vecino para intercambiar, o arrastrar en la dirección deseada.
- Teclado: flechas mueven el cursor; Enter/Espacio selecciona; con selección, flechas = intercambiar.
- ESC o P: pausa. Enter en pantallas de inicio/fin: acción principal.

### Móvil

- Tocar dos casillas vecinas o arrastrar desde una casilla hacia la dirección del intercambio.
- Tocar los botones dibujados en la portada y al final del nivel (JUGAR, SIGUIENTE NIVEL, MENÚ…).
- ❚❚ abre el menú de pausa (Reanudar, Reiniciar nivel, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Proyecto de archivo único: todo (HTML, CSS, JS) vive en `index.html`, sin
dependencias ni conexión. El tablero tiene un tamaño lógico fijo (casillas de 56 px)
y la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Persistencia

`localStorage` (con try/catch por si está bloqueado):

- `neon-match-3_best_v1`: objeto JSON `{ record, bestLevel }` con el récord de
  puntuación y el nivel máximo alcanzado. Las claves
  antiguas `de_record`, `de_bestlevel` y `match-3_best_v1` se migran automáticamente a esta clave
  la primera vez que se abre el juego (se fusionan en el JSON nuevo y se borran).

El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 112 BPM. El efecto de combinar sube de tono con cada combo.
- La fila se añade a `grid` antes de rellenarla.
- El especial arcoíris (color -1) no forma líneas y respeta el color elegido en el intercambio.
- Un especial recién creado no se destruye en su propia ola (`applyRemovals`).
- La línea de 5 tiene prioridad sobre la L/T, y un especial nuevo nunca sustituye a uno existente.
- Los toques no primarios se ignoran, y el guardado conserva el mayor récord entre pestañas.
- El barajado se repite en rondas acotadas hasta que exista jugada o combinación; como último recurso fuerza una línea de 3 (`startShuffle`).
- Al reiniciar o salir se cancelan los tweens pendientes para que sus callbacks no corrompan la partida nueva.
