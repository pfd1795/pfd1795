# Neon Retro Rally — Retro Arcade

Carpeta: `neon-rally/` · Archivo único: `index.html` (HTML + CSS + JS Vanilla embebidos).

## Descripción

Juego de carreras arcade en vista cenital con estética neon retro-arcade sobre tema oscuro.
Corre una carrera de **3 vueltas contra 3 rivales con IA** por circuitos procedurales que
cambian en cada carrera. Conduce con física arcade (aceleración, agarre lateral e inercia),
**derrapa** para sumar puntos, suelta el **turbo** recogido en la pista y pisa los pads de
aceleración. Funciona sin conexión, sin frameworks ni recursos externos.

## Mecánicas

- **Circuito procedural:** cada carrera genera un trazado cerrado nuevo a partir de puntos
  de control con una spline Catmull-Rom, remuestreado a distancia de arco uniforme. Siempre
  es circular, con curvas de radio variado y bordes de neón rosa.
- **Modo carrera:** 3 vueltas contra 3 rivales (NEXO, VOLT y KIRA) que siguen la trazada,
  frenan en curvas según su curvatura y tienen una goma elástica suave para mantener la
  carrera reñida. Tu posición (P1–P4) se muestra en el HUD en todo momento.
- **Física arcade con derrapes:** la velocidad se descompone en componente frontal y lateral.
  El agarre lateral es alto de normal, pero mantener **FRENO a alta velocidad en curva**
  lo reduce y provocas un derrape: el coche desliza, deja marcas en el asfalto y suelta
  chispas. Derrapar puntúa (+100 por tramo).
- **Turbo:** recoge los rayos amarillos de la pista para cargar turbos (máximo 2) y
  actívalos con SPACE o el botón TURBO: 1,35 s de aceleración y velocidad punta extra
  con llamas traseras. Una pulsación durante un impulso queda en espera. Los pickups regeneran a los 8 s.
- **Pads de aceleración:** chevrones cian sobre el asfalto que dan un mini impulso
  de 0,85 s y +25 puntos al pasar por encima, con enfriamiento de 2 s.
- **Vueltas y anti-atajo:** la vuelta solo puntúa si pasas por los dos checkpoints
  intermedios (a 1/3 y 2/3 del trazado) antes de cruzar meta; el progreso se sigue con
  una ventana de búsqueda que impide recortes por el campo.
- **Fuera de pista:** fuera del asfalto bajan la velocidad punta y el agarre; si te sales
  demasiado, el coche se recoloca automáticamente a la trazada con breve invulnerabilidad.
- **Salida:** semáforo con cuenta atrás 3-2-1. Tu coche sale en la pole; los rivales,
  escalonados detrás de la línea.
- **Puntuación:** derrape +100 · pickup de turbo +150 · pad +25 · vuelta completada +1000 ·
  mejor vuelta +500 extra · bono final por posición (P1 +3000, P2 +1500, P3 +750, P4 +300).
- **HUD:** puntuación, récord, vuelta, posición, tiempo total y multiplicador de turbo,
  más un velocímetro con barra de color en el lienzo; la mejor vuelta aparece en el final.
- **Estados:** Inicio, Cuenta atrás, Carrera, Pausa (P/Esc, ❚❚, al perder el foco
  o al ocultar la pestaña; abre el menú) y Final con desglose de resultados.

## Controles

### Escritorio

- W / Flecha arriba: Acelerar
- S / Flecha abajo: Frenar (a alta velocidad en curva: derrapar) / marcha atrás
- A-D / Flechas laterales: Girar
- SPACE: Soltar turbo (o empezar carrera)
- P o Esc: Pausa / reanudar
- Enter: Jugar / reanudar / nueva carrera

### Móvil

- ◀ ▶ a la izquierda: girar (mantener pulsado).
- GAS, FRENO y TURBO a la derecha; FRENO a alta velocidad provoca el derrape.
- Tocar la pista para empezar.
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

- Un único index.html autocontenido. El JS vive en una IIFE en modo estricto.
- Secciones: constantes, estado global (game, player, ais), persistencia, generación del circuito (spline + remuestreo + curvatura + Path2D del asfalto y los bordes), física del jugador (descomposición frontal/lateral de la velocidad, agarre exponencial), IA de rivales sobre la trazada, lógica de vueltas con checkpoints, entrada (teclado y mandos táctiles de `createShell`) y render por capas.
- Render por capas: rejilla de fondo, marcas de derrape, asfalto (Path2D con trazos anchos), línea de meta a cuadros, pads, pickups, rivales, jugador, partículas en modo aditivo, popups, minimapa, velocímetro y overlays de estado.
- Cámara que sigue al coche con anticipación en la dirección de la velocidad, más sacudida (screen shake) fuera de pista y con turbo.
- Canvas de 640×480 px lógicos (4:3) escalado y centrado por `createShell` a la pantalla completa.
- Bucle con requestAnimationFrame y dt acotado a 50 ms; estados de juego con actualización selectiva (la carrera solo avanza en estado RACE).
- Minimapa generado del propio circuito (polilínea escalada) con meta, rivales y jugador.
- La interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`; encima, el overlay `.scanlines`.

## Persistencia

- Récord en localStorage con la clave única neon-rally_best_v1 (patrón <slug>_best_v1).
- Se actualiza en vivo al superar el récord y se muestra aviso de "¡NUEVO RÉCORD!" en los resultados finales.
- Acceso envuelto en try/catch (degrada sin error si el almacenamiento está bloqueado).
- El volumen es común a los juegos, en `juegos_volumen_v1`.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 122 BPM. La música sigue durante la cuenta atrás y calla mientras la ventana no tiene el foco, porque ahí el juego espera sin abrir el menú.
- El choque con un rival solo suena si el golpe es fuerte (más de 40 de velocidad), para no repetirse al rozar.
- Física: `TURN_RATE` en rad/s; `GRIP` es el agarre lateral normal, `GRIP_DRIFT` al derrapar y `GRIP_OFF` fuera de pista; `DRIFT_LAT` es la velocidad lateral que cuenta como derrape.
