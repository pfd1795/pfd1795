# Pixel Riff — Juego de ritmo arcade

## Descripción

Juego de ritmo inspirado en Guitar Hero: las notas bajan por 4 carriles y hay
que pulsarlas cuando alcanzan la línea de impacto. Toda la música se genera
en tiempo real con la Web Audio API (chiptune 8-bit): la melodía suena solo
cuando aciertas, la batería y el bajo son el acompañamiento automático.

Incluye 3 canciones de dominio público: Oda a la Alegría (Beethoven),
Estrellita (tradicional) y Für Elise (Beethoven). Sin dependencias, sin
recursos externos: HTML5 + CSS3 + JavaScript Vanilla + Canvas 2D.

## Mecánicas

- Objetivo: terminar la canción con la mayor cantidad de aciertos. Nunca
  se pierde: la canción siempre llega al final.
- Juicios: PERFECTO (±50 ms, 100 pts) y BIEN (±100 ms, 50 pts). Fuera de
  ventana = FALLO (0 pts, rompe el combo). Pulsar un carril sin nota en la
  ventana también es FALLO y baja la precisión.
- Multiplicador: x1 → x2 (combo 10) → x3 (combo 20) → x4 (combo 30).
- El carril de cada nota depende de la altura del tono: graves a la
  izquierda, agudos a la derecha.
- Rango final según precisión: S (≥95%), A (≥85%), B (≥70%), C (≥50%), D.
- Récord de puntuación, precisión y rango guardados por canción.

## Controles

### Escritorio
- D F J K o flechas (← ↓ ↑ →): pulsar notas
- ESC o P: pausa / reanudar
- ENTER / ESPACIO: confirmar
- ↑ ↓: elegir canción

### Móvil

- Tocar directamente cada carril en el lienzo; admite toques simultáneos.
- ❚❚ abre el menú de pausa (Reanudar, Reiniciar canción, Canciones, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Todo el proyecto vive en `index.html` (HTML + CSS + JS). Secciones del código:

1. Constantes y utilidades
2. Canciones (datos de melodía) y generador de charts
3. `createAudio` (barras de volumen, avisos y fallos) y `SongEngine`: síntesis Web Audio de la canción
   (melodía, bajo y batería)
4. Persistencia en localStorage
5. Estado del juego y máquina de estados: title → select → playing →
   paused → results
6. Lienzo y renderizado Canvas 2D (480×720 lógicos, escalado con DPR)
7. Lógica: detección de aciertos con ventanas de tiempo, combos, fallos
8. HUD y botón ❚❚ dibujados por `createShell` + menú de pausa `<dialog>`
9. Entrada: teclado y toques multitáctiles sobre los carriles (`onPointer`)
10. Bucle principal con requestAnimationFrame

La pausa guarda el reloj de audio en `game.pausedAt` y desconecta la salida de la canción. Al
reanudar, `game.songStart` avanza lo que duró la pausa y se vuelve a programar el acompañamiento desde
ese punto. El acompañamiento se programa con un planificador de
anticipación (lookahead de 0,28 s) sincronizado al reloj de audio. El juicio y
el dibujo descuentan `AudioContext.outputLatency` cuando el navegador lo expone
(`heardTime`); el planificador usa el reloj sin descontar (`songTime`).

## Persistencia

Clave `neon-rhythm_best_v1` en `localStorage`: un objeto JSON con el récord de cada
canción (puntuación, precisión y rango). Las claves antiguas `pixelriff_records_v1` y
`ritmo_best_v1` se migran automáticamente la primera vez que se abre el juego. El volumen es
común a los juegos, en `juegos_volumen_v1`. Sin
servidores ni almacenamiento externo.

## Notas de implementación

- La barra de música regula la canción, con las notas acertadas incluidas; la de efectos, los fallos, los avisos y el final. Con la música en 0 se puede jugar mirando.
- No pausar con `AudioContext.suspend()`: `createAudio` reanuda el contexto con cualquier tecla o toque, y las barras necesitan que suene su muestra en pausa.
- Cada nota de `melody` es `[pulso, nota MIDI, duración en pulsos]`; `buildChart` asigna el carril según la altura del tono dentro del rango de la canción.
- Sin `AudioContext` no hay reloj ni agenda de notas: la partida no arranca y se avisa en la selección.
- Solo teclas imprimibles, Espacio o Enter avanzan de pantalla (F5, F12 o Alt+Tab no cambian el estado).
