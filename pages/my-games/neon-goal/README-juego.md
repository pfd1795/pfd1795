# Neon Goal

Fútbol arcade en 3D, 5 contra 5, en una arena de neón cerrada, retro y ciberpunk, con WebGL 2 sin librerías. Se juega un
partido rápido o una liga contra equipos automáticos, con teclado, mando o pantalla táctil.

Los textos de la interfaz solo están en español. En `localStorage` guarda la liga (`neon-goal_liga_v1`) y el volumen, común
a todos los juegos (`juegos_volumen_v1`).

## Contenido

- **Partido:** dos tiempos de 2 minutos, con cambio de lado. El reloj se detiene tras un gol, hasta el saque. Saca quien
  recibió el gol; el primer tiempo lo saca el jugador y el segundo, el rival. Un tiro en el aire al cumplirse el tiempo
  todavía puede ser gol. Puede haber empate.
- **Partido rápido:** se eligen el equipo, el rival (o «Al azar») y la dificultad. «Reiniciar» mantiene el rival; «Jugar otra
  vez» también, salvo que sea al azar: entonces lo cambia. Un equipo no juega contra sí mismo.
- **Liga:** los cinco equipos, todos contra todos una vez: el jugador juega cuatro partidos y los otros seis se simulan. Ganar
  da 3 puntos y empatar, 1; desempatan la diferencia de goles y los goles a favor. El equipo y la dificultad se eligen al
  empezar y no cambian. Un partido cuenta solo al terminar: si se sale, se reinicia o se recarga, se juega otra vez.
  Empezar otra liga con una en curso pide un segundo paso, porque la borra. Con una liga en curso, el juego abre en ella.
- **Equipos:** cinco, cada uno con su cuerpo, su color y sus atributos. Ninguno tiene un poder especial, por decisión del
  desarrollador.

  | Equipo | Destaca en | Flojea en |
  |--------|------------|-----------|
  | Androides | Equilibrado | — |
  | Hologramas | Velocidad | Fuerza |
  | Robots | Fuerza | Velocidad |
  | Humanos | Control | Tiro |
  | Alienígenas | Tiro | Control |

- **Dificultad:** fácil, normal o difícil. Cambia la rapidez, la reacción, los quites, la puntería y el portero del
  rival. Los compañeros del jugador siempre rinden como en normal.
- **Arena:** 42 × 25 m con las esquinas redondeadas y un arco en cada extremo. No hay saques de banda ni faltas: una
  barrera de energía devuelve el balón y se ilumina donde golpea. Cada mitad lleva el color del equipo que la defiende.
- **Tu equipo:** se controla a un jugador, marcado con un aro y una flecha. El control pasa a quien recibe un pase o
  toma el balón y, sin él, a un compañero mucho mejor colocado. Los demás se desmarcan y marcan solos.
- **Porteros:** siempre automáticos. Se colocan, se lanzan, atajan o rechazan, y sacan con un pase.
- **Tiro:** se carga al mantener la tecla. Si el jugador mira hacia el arco, el tiro va hacia él y las teclas de arriba y
  abajo eligen el palo. Más carga es más fuerza y altura; por encima del 80 % pierde precisión.
- **Portada y final:** detrás de la portada juegan dos equipos automáticos: al azar al abrir, y los elegidos al cambiar de
  equipo o de rival. Al terminar se ven el resultado, los tiros, las paradas y la posesión; en la liga, después, la tabla.
- **Pausa:** con P, Escape, Start o el botón ❚❚, y sola al perder el foco u ocultar la pestaña. Permite reanudar,
  reiniciar, volver al menú, ajustar el volumen o salir.
- **Sonido:** música electrónica, efectos y un público que sube cuando el balón se acerca a un arco, ruge con los goles
  propios y se lamenta con los del rival, los palos y las paradas del portero contrario. Solo suena durante el partido; al
  terminar, el público se apaga poco a poco.
- **Calidad automática:** si el equipo va lento, bajan el suavizado, la resolución, las sombras y los reflejos; si se
  recupera, suben.

## Controles

| Teclado | Mando | Táctil | Con balón | Sin balón |
|---------|-------|--------|-----------|-----------|
| WASD o flechas | Palanca izquierda o cruceta | Deslizar en la mitad izquierda | Mover | Mover |
| J o Z | A | Botón verde | Pase al compañero hacia el que se apunta | Cambiar de jugador |
| K o X | B o X | Botón rosa | Tiro; mantener para cargar | Quitar el balón |
| L o Shift | RT o RB | Botón amarillo, o alejar más el dedo | Correr | Correr |
| P o Escape | Start | ❚❚ | Pausa | Pausa |

Mientras un pase va en camino, el botón de pase lo devuelve de primera y el de tiro carga antes de recibir. Con el mando,
los menús se recorren con la palanca o la cruceta, A elige, izquierda y derecha cambian la opción o mueven las barras de volumen, y
B o Start cierran la pausa.

## Archivos

| Archivo | Responsabilidad |
|---------|-----------------|
| `index.html`, `juego.css` | Lienzo, portada, marcador, mensajes, barra de potencia, ayuda, mandos táctiles, menú de pausa con las barras de volumen, panel final y enlace «Salir». `index.html` lleva también el bloque `createAudio` |
| `js/juego.js` | Modos (`cover`, `playing`, `paused`, `ending`), bucle, pausa, menús con mando, cámara de televisión, marcas, estelas, chispas y respuesta a los sucesos del partido |
| `js/sonido.js` | `createSound()`: música y efectos con `createAudio`, y público propio con Web Audio. `hear()` responde a los sucesos del partido y `update()` ajusta el público en cada fotograma |
| `js/portada.js` | `createCover()`: opciones de la portada, tabla de la liga, su guardado y el hilo que simula los demás partidos. `finish()` anota el partido del jugador |
| `js/liga.js` | Liga sin DOM: `createLeague()`, `parseLeague()` (devuelve `null` si lo guardado no es válido), `standings()`, `nextRival()`, `pendingMatches()` y `simulate()` |
| `js/jornada.js` | Hilo aparte (`Worker`) que simula partidos y devuelve cada marcador |
| `js/equipos.js` | `TEAMS`: nombre, colores y atributos (`traits`) de cada equipo. `EVEN`: atributos neutros, los de los androides y los de todos los porteros |
| `js/partido.js` | `createMatch()`: reglas, fases (`kickoff`, `play`, `goal`, `half`, `end`), posesión, pase, tiro, quite y paradas. `LEVELS`: dificultades |
| `js/inteligencia.js` | `createBrains()`: qué hace cada jugador automático. `laneTo()`: espacio libre en la línea de un pase |
| `js/fisica.js` | `PITCH` (medidas de la arena), `wallAt()`, `stepBall()`, `stepPlayer()` y `separate()` |
| `js/controles.js` | `createControls()`: teclado, mando y táctil. `read()` da las órdenes del partido y `menu()`, las de los menús |
| `js/calidad.js` | `QUALITY` (escalones) y `createQuality()`: elige el escalón según el tiempo de cada fotograma |
| `js/cuerpos.js` | `createBodies()` (piezas de los cinco cuerpos), `FRAMES` (tamaño, hombros y caderas de cada uno) y `poseBody()` (postura según el movimiento) |
| `js/arena.js` | Geometría de la arena, los arcos, las gradas y el público, y la textura de los carteles |
| `js/formas.js` | Formas básicas, matrices, `KIND` (material de cada vértice) y `build()` |
| `js/motor.js` | `createRenderer(canvas, opciones)`: `render()`, `quality`, `addModel()`, `addInstance()` y `clearInstances()`; devuelve `null` sin WebGL 2 y lanza un error si un sombreador no se puede preparar |
| `js/sombreadores.js` | Código GLSL |

`equipos.js`, `fisica.js`, `partido.js`, `inteligencia.js`, `liga.js` y `calidad.js` no usan el DOM: con `createMatch({ human: false })` se
simulan partidos enteros en Node. `traits` recibe los atributos de los dos equipos; sin ella, los dos son neutros.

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
- **Órdenes iguales para todos:** la inteligencia devuelve lo mismo que el teclado (mover, correr, pase, tiro o quite) y
  `act()` lo aplica con las mismas reglas. Solo añade a quién pasar, a qué punto tirar y cuándo se lanza el portero.
- **Calidad:** `createQuality()` sigue el mismo método que la de Neon Overdrive, con otros escalones; un fallo en una puede
  estar en la otra. Con pantalla táctil empieza en el escalón 2 y sube si puede. `quality.fixed` la detiene, para medir.
- **Pausa y órdenes:** al pausar y al reanudar se sueltan todas las teclas y se anula el tiro a medio cargar. En pausa el
  partido no avanza y solo se redibuja al cambiar el tamaño o recuperar el contexto gráfico.
- **Audio:**
  - La música es enérgica por decisión del desarrollador: no cambiarla por una tranquila.
  - La música, a 128 BPM, y los efectos van en `createAudio`, el bloque común de `index.html` (sección «Audio» de
    `pages/my-games/README.md`). El público es un sonido continuo, que ese bloque no admite: `sonido.js` lo crea con ruido
    filtrado en el mismo `AudioContext` (`audio.open()`), con una salida propia que lee la barra de efectos.
  - `CROWD` es el volumen del público con la barra en 10 y `CROWD_PEAK`, su tope. Esa salida no pasa por el limitador de
    `createAudio`: con más tope, o con más volumen en la música o en el gol, un gol con las dos barras en 10 satura.
  - `hear()` solo se llama en el modo `playing`. El partido de fondo de la portada emite los mismos sucesos y no debe sonar.
  - `update()` vuelve a pedir el audio mientras no exista: el navegador no lo da antes del primer gesto del visitante.
- **Liga guardada:** `neon-goal_liga_v1` guarda `{ team, level, rivals, mine, others }`: `rivals` es el orden de los rivales, `mine` los
  marcadores del jugador y `others` los de los demás, en el orden de `CALENDAR` (`liga.js`). La tabla no se guarda: se calcula.
  Cambiar ese orden, los identificadores de `TEAMS` o los de `LEVELS` invalida las ligas guardadas.
- **Partidos de los demás:** se simulan enteros con `createMatch()` tras cada partido del jugador, en un `Worker` para no frenar la
  imagen, y se guardan uno por uno. Si se recarga antes de acabar, los que faltan se simulan al abrir. Si el `Worker` falla, se
  simulan en la página, que se detiene unos segundos.
- **Guardado bloqueado o dañado:** la liga sigue en memoria y la portada avisa. Lo dañado no se borra hasta empezar otra liga.
- **Enter o A sobre una opción:** solo empieza el partido en «Partido rápido». En la liga lleva al botón, para no empezar ni
  borrar una liga sin querer.
- **Clic fuera del menú:** la pausa se cierra solo si la pulsación también empezó fuera (`game.pressed`). Sin esa condición,
  arrastrar una barra con el ratón y soltar fuera la cierra.
- **Dibujo de los botones táctiles:** la clase `sin-balon` de `body` cambia el dibujo y `showRole()`, el nombre accesible.
- **Equilibrio:** los valores de `LEVELS` salen de simular partidos entre equipos automáticos: unos 6 goles por partido
  en normal, y ventaja del rival solo en difícil. La diferencia de `pace` pesa mucho: con 0,86 en fácil, el rival perdía
  por diez goles. Tras cambiarlos, volver a simular.
- **Atributos:** son multiplicadores, con 1 como valor neutro. `speed` cambia la velocidad; `strength`, los empujones y la
  probabilidad de aguantar el quite de alguien más débil; `shot`, la fuerza y la puntería del tiro; `control`, la velocidad
  al conducir, la precisión del pase automático, el balón más rápido que se puede parar y el tiempo a salvo al recibirlo.
- **Equilibrio entre equipos:** en torneos simulados, cada equipo saca cerca de la mitad de los puntos. `speed` pesa mucho
  más que los demás atributos, y por eso varía tan poco. Tras cambiar cualquiera, volver a simular.
- **Mismo tamaño para la física:** el cuerpo de cada equipo cambia solo el dibujo. Todos chocan y alcanzan el balón con las
  medidas de `PLAYER`; no ajustarlas al dibujo, porque daría ventaja a los grandes.
- **Hologramas:** un esqueleto opaco (`parts`) y una capa transparente (`aura`) de `KIND.hologram`, que se suma a la imagen. La
  sombra y el reflejo salen solo del esqueleto: la capa transparente no los tiene.
- **Balón sobre la línea:** dentro del arco nadie toca el balón, salvo si está casi quieto y aún no es gol (`onLine()`). Sin
  esa excepción, un balón parado con el centro sobre la línea queda fuera del alcance de todos.
- **Colores de cada lado:** `KIND.side`, `glass` y `net` toman el color de `uSides`, que sigue a `match.direction`. No
  escribir colores de equipo en la geometría: en el segundo tiempo quedarían al revés. En la interfaz, los colores salen de
  `--equipo-0` y `--equipo-1`, que pone `setTeams()`.
