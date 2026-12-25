# Neon Goal

Fútbol arcade en 3D en una arena de neón cerrada, retro y ciberpunk, con WebGL 2 sin librerías. Está en construcción:
no aparece en `pages/my-games/data/juegos.json` ni en `PRECACHE_URLS`. Hoy es un campo de práctica con un solo
jugador: no hay rivales, marcador, tiempo, pausa, sonido ni mandos táctiles.

Los textos de la interfaz solo están en español. No guarda nada en `localStorage`.

## Contenido

- **Arena:** 42 × 25 m con las esquinas redondeadas y un arco en cada extremo. No hay saques: una barrera de energía
  devuelve el balón y se ilumina donde golpea. La mitad izquierda es rosa y la derecha, cian.
- **Balón:** rebota en el piso, las paredes, los palos y el techo de la barrera (9 m); la red lo frena.
- **Jugador:** un androide articulado que corre, conduce el balón, pasa, tira y celebra. Tras un gol, balón y jugador
  vuelven al centro.
- **Tiro:** se carga al mantener la tecla. Si el jugador mira hacia un arco, el tiro va hacia él y las teclas de
  arriba y abajo eligen el palo. Más carga es más fuerza y altura; por encima del 80 % pierde precisión.

## Controles

- WASD o flechas: mover.
- J o Z: pase, hacia donde se mueve o mira el jugador.
- K o X: tiro; mantener para cargar y soltar para tirar.
- L o Shift: correr.

## Archivos

| Archivo | Responsabilidad |
|---------|-----------------|
| `index.html`, `juego.css` | Lienzo, aviso de gol, barra de potencia, ayuda y enlace «Salir» |
| `js/juego.js` | Bucle, cámara de televisión, estelas, chispas, público y respuesta a los sucesos del partido |
| `js/fisica.js` | `PITCH` (medidas de la arena), `wallAt()`, `stepBall()`, `stepPlayer()` y `createMatch()`. No usa el DOM: se puede probar en Node |
| `js/controles.js` | `createControls()`: teclado |
| `js/cuerpos.js` | `TEAMS` (colores), `createAndroid()` (piezas del cuerpo) y `poseBody()` (postura según el movimiento) |
| `js/arena.js` | Geometría de la arena, los arcos, las gradas y el público, y la textura de los carteles |
| `js/formas.js` | Formas básicas, matrices, `KIND` (material de cada vértice) y `build()` |
| `js/motor.js` | `createRenderer(canvas, opciones)`: `render()`, `addModel()`, `addInstance()` y `clearInstances()`; devuelve `null` sin WebGL 2 y lanza un error si un sombreador no se puede preparar |
| `js/sombreadores.js` | Código GLSL |

De `../../../scripts/utils/glb.js` solo usa `multiply()`. No hay archivos de modelos: todo se crea por código al abrir.

## Notas de implementación

- **Motor propio:** no parte del de Neon Breach ni del de Neon Overdrive, que dibujan un mundo `.glb` fijo. Este
  dibuja cada pieza del cuerpo una vez por aparición (instancias), con sombras, reflejo del piso y brillo.
- **Ejes:** x es el largo del campo, z el ancho (positivo hacia la cámara) e y la altura. Con `yaw` 0 el cuerpo mira
  hacia z positivo.
- **Dos formas de paredes:** `wallAt()` decide los rebotes y `perimeter()`, en `arena.js`, dibuja. Las dos leen
  `PITCH`: no escribir medidas sueltas en ninguna.
- **Pasos de la física:** `update()` divide cada fotograma en pasos de 1/120 s como máximo. Con pasos más largos, un
  tiro fuerte puede saltarse un palo.
- **Lado de la cámara:** la pared cercana solo tiene barrera y una línea en el piso. No ponerle carteles ni gradas:
  taparían el balón.
- **Reflejo del piso:** las gradas, el público y el borde alto de la barrera no se reflejan (`reflects: false` o
  geometría de `glass`): vistos en el piso ensucian la imagen y confunden las líneas.
- **Movimiento reducido:** con `prefers-reduced-motion` quedan quietos los carteles y el público, y la cámara no tiembla.
