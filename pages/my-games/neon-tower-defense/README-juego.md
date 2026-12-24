# Neon Defense

## Descripción

Tower defense clásico con estética neón sobre tema oscuro, desarrollado íntegramente con HTML5, CSS3 y JavaScript Vanilla. Toda la jugabilidad ocurre en un `<canvas>` de 640×480 con rejilla de 16×12 casillas de 40 px y sprites pixel art pre-renderizados; la interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) se dibuja en el canvas con `createShell`; el DOM solo aporta el título oculto, la región de estado y el menú de pausa `<dialog id="options">`.

## Mecánicas

- Los enemigos recorren un camino serpenteante desde el portal verde (entrada) hasta el rojo (salida). Cada enemigo que escapa resta vidas: 1 los normales/rápidos, 2 los tanques y 5 los jefes. Con 0 vidas, Game Over.
- 4 tipos de torres con rol distinto:
  - **Láser** (50): disparo rápido y barato, buen uso general.
  - **Cañón** (80): proyectil con explosión que daña en área.
  - **Tesla** (110): rayo en cadena que salta hasta 3 enemigos.
  - **Sniper** (120): daño enorme y alcance de 200 px (~31 % del ancho del mapa de 640 px).
- Cada torre mejora hasta **nivel 3** (+60% daño, +12% alcance, +15% cadencia por nivel) y puede **venderse** recuperando el 70% de lo invertido.
- **20 oleadas** con dificultad creciente: más enemigos, aparición de rápidos (oleada 3), tanques (oleada 5) y jefes (oleadas 10 y 20). La vida de los enemigos escala un 26% por oleada y, a partir de la 11, suma +12% adicional por oleada en `spawnEnemy`.
- Economía: 220 créditos y 20 vidas iniciales; cada muerte paga un botín (8-160 según tipo) y cada oleada superada da un bonus creciente. Las torres apuntan siempre al enemigo más adelantado ("first").
- Victoria al superar la oleada 20, con bonus de 50 puntos por vida restante.

## Controles

### Escritorio

- Clic: colocar torre / seleccionar torre · Clic derecho o Esc: cancelar
- 1-4: elegir tipo de torre
- U: mejorar la torre seleccionada · V: venderla
- Flechas: mover el cursor de casilla · Enter: construir con un tipo elegido o seleccionar una torre
- Enter (sin tipo elegido ni torre bajo el cursor): iniciar la siguiente oleada
- Espacio o P: pausa / reanudar

### Móvil

- Toca un tipo de torre en la barra inferior y luego una casilla libre.
- Toca una torre construida: la barra muestra su información con Mejorar, Vender y ✕.
- La barra también tiene ▶ Oleada, Congelar/Seguir y ×1/×2 (velocidad).
- ❚❚ arriba a la derecha del HUD abre el menú de pausa (Reanudar, Reiniciar, Salir, Cómo jugar, Controles y Opciones con las barras de volumen).

## Arquitectura

Archivo único `index.html` con tres bloques:

- CSS: variables de tema neón, canvas a pantalla completa y menú de pausa.
- HTML: `h1` oculto, canvas, región de estado `#aviso` y menú de pausa. HUD (créditos, vidas, oleada, puntuación y récord) y barra de botones (`barItems()`: torres, oleada, congelar, velocidad o panel de la torre seleccionada) los dibuja `createShell`.
- JavaScript (IIFE en modo estricto):
  - Estados: START, PLAYING, PAUSED, OVER y WIN.
  - Camino definido por waypoints en coordenadas de casilla; de ahí se derivan las casillas bloqueadas, la polyline de flujo animado y el recorrido de los enemigos.
  - Torres con datos declarativos (`TOWER_TYPES`), estadísticas calculadas por nivel, targeting "first" y tres modos de disparo: rayo instantáneo, cadena de Tesla y proyectil teledirigido con explosión en área.
  - Oleadas generadas por composición (`buildWave`) con escalado de vida y velocidad por oleada.
  - Efectos: beams con degradado de vida, anillos de explosión, partículas, popups de créditos y banner de oleada superada.
  - Bucle con `requestAnimationFrame`, `dt` limitado y multiplicador de velocidad ×1/×2.

## Persistencia

- `localStorage` con clave `neon-tower-defense_best_v1` guarda el récord de puntuación
  (las claves antiguas `tower_best_v1` y `tower-defense_best_v1` se migran automáticamente).
- Acceso envuelto en try/catch para navegadores con almacenamiento bloqueado.
- El volumen es común a los juegos, en `juegos_volumen_v1`.
- Sin servidores ni almacenamiento externo.

## Notas de implementación

- Música y efectos con `createAudio` (sección «Audio» de `pages/my-games/README.md`), a 104 BPM.
- «Congelar» calla la música, pero construir, mejorar y vender siguen sonando.
- Cada torre dispara el efecto con el nombre de su tipo: una torre nueva en `TOWER_TYPES` necesita el suyo en `sfx`.
