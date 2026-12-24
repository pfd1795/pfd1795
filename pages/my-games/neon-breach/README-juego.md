# Neon Breach

Juego 3D en primera persona, retro neón ciberpunk, con WebGL 2 sin librerías y escenarios creados en
Blender.

## Historia

Eres un informático hacker que debe atravesar tres niveles para repeler una invasión de virus
informáticos:

1. **Mundo físico** (`cuarto`): tu habitación de noche, con vista a la ciudad de neón bajo la lluvia.
2. **Mundo software** (`sistema`): un escritorio digital gigante que flota en el vacío de datos, en cian y
   violeta. Iconos de píxeles, cascadas de ventanas (terminal, editor, alerta de virus), un mirador, el arco
   del antivirus con la cuarentena de virus y la barra de tareas como puente hacia «Mi PC».
3. **Mundo hardware** (`hardware`): la superficie de la placa base dentro del gabinete, en verde PCB, oro y
   naranja. Hay un bus de cobre que guía, condensadores, un cañón de módulos de RAM, la tarjeta de video
   y la fuente con ventiladores que giran, un disco duro abierto y el templo del zócalo del procesador con
   el «kernel». Los componentes infectados tienen virus y grietas magenta.

La ruta es obligatoria: físico → software → hardware → físico liberado (`cuarto-libre`). En el cuarto
liberado amanece, la estantería ya no guarda virus, el PC muestra «SISTEMA LIMPIO» y, a los pocos segundos,
aparece el menú final con «Jugar de nuevo» y «Salir». Si se cierra con Escape, se puede seguir
recorriendo el cuarto; el PC vuelve a abrir el menú final.

## Contenido

- Tres mundos más el final: `cuarto`, `sistema`, `hardware` y `cuarto-libre`.
- Caminar, correr, saltar, subir escalones, mirar, disparar y usar portales.
- Sin enemigos, historia ramificada ni puntuación. En `localStorage` solo usa el volumen común a los juegos,
  `juegos_volumen_v1`. Textos de interfaz solo en los menús,
  en español (los rótulos de píxeles de los escenarios forman parte del modelo).

## Controles

- Teclado y ratón: WASD, ratón o flechas para mirar, clic o F para disparar, Shift, Espacio, E para usar y
  P o Escape para pausar y reanudar.
- El menú de pausa tiene las barras de volumen de la música y de los efectos.
- Táctil: palanca en el lado izquierdo (a fondo, corre), arrastrar en el derecho para mirar y botones de
  disparar, saltar y usar. Arrastrar desde un botón también mueve la vista.

## Portales entre mundos

Acércate al objeto indicado, apúntalo (la mira crece y aparece la tecla E) y pulsa **E**:

| Desde | Objeto (`id`) | Hasta |
|-------|---------------|-------|
| Mundo físico (`cuarto`) | PC del escritorio (`pc`) | Mundo software (`sistema`) |
| Mundo software (`sistema`) | Icono gigante «Mi PC» (`mipc`), al final de la barra de tareas | Mundo hardware (`hardware`) |
| Mundo hardware (`hardware`) | Núcleo «KERNEL» (`kernel`), en el templo del zócalo del procesador | Cuarto liberado (`cuarto-libre`) y final |
| Cuarto liberado (`cuarto-libre`) | PC (`fin`) | Vuelve a abrir el menú final |

El viaje es un glitch de unos 0,75 s (franjas desplazadas, colores separados y bloques del color del
destino); el mundo nuevo se carga con la pantalla saturada y aparece mientras el glitch se disuelve. El
ratón sigue capturado. Con `prefers-reduced-motion`, el glitch se sustituye por un fundido a negro y la lluvia y
las partículas se ven quietas.

## Archivos

| Archivo | Responsabilidad |
|---------|-----------------|
| `index.html`, `juego.css` | Lienzo, mira, mandos táctiles, menú `<dialog id="menu">` y menú final `<dialog id="final">` |
| `js/juego.js` | Estado, bucle, arma, efectos, acciones, pausa, carga de mundos (`loadWorld`), viajes (`travel`) y final (`showEnd`) |
| `js/motor.js` | `createRenderer(canvas)`: `render()`, `setWorld()` y `setWeapon()`; devuelve `null` sin WebGL 2 y lanza un error si un sombreador no se puede preparar. Piezas animadas y glitch. `createResolution()`: resolución interna según la velocidad |
| `js/sombreadores.js` | Código GLSL |
| `js/fisica.js` | `createPlayer(data)` (movimiento y colisiones) y `createTarget(primitives)` (rayo del disparo) |
| `js/controles.js` | `createControls()`: teclado, ratón capturado y táctil |
| `js/sonido.js` | `createSound()`: música y efectos con `createAudio`, y ambiente propio con Web Audio; `rain()` enciende la lluvia |
| `mundos/<mundo>.glb` y `.json` | Geometría con luz horneada y datos del mundo |
| `mundos/arma.glb` | Arma y manos |

El lector de modelos es `../../../scripts/utils/glb.js`, compartido con Neon Overdrive.

## Formato de un mundo (`mundos/<mundo>.json`)

Ejes glTF (Y es la altura; -Z, el norte), metros y colores lineales.

- `modelo`, `inicio` (`posicion`, `giro` en radianes; 0 mira a -Z) y `caida` (altura a la que se vuelve al inicio).
- `colisiones`: cajas `[minX, minY, minZ, maxX, maxY, maxZ]`.
- `acciones`: `id`, `centro`, `radio` de puntería y `distancia` máxima. Con `destino` (nombre de un mundo) es un
  portal y `color` tiñe su glitch; `id: "fin"` abre el menú final.
- `animaciones` (hasta 15): `centro`, `eje`, `giro` (rad/s) y `flota` (amplitud vertical en metros). Las piezas
  cuyo material termina en `@a<n>` usan la animación `n`.
- `lluvia`: enciende el sonido de lluvia. `final`: al llegar, abre el menú final tras unos segundos.
- `luces`: hasta 8, solo producen reflejos. `ambiente`, `niebla` y `cielo`: atmósfera.
- `particulas`: trazos que recorren una caja en bucle (la lluvia / flujo de datos).

## Notas de implementación

- **Luz horneada:** la luz difusa está en `COLOR_0`, codificada como `raíz(luz / 4)`; el sombreador la eleva al
  cuadrado y multiplica por 4. No añadir luces difusas en tiempo real: las de `luces` solo dan brillo.
- **Un dibujado por mundo:** `pack()` copia cada material en sus vértices (28 bytes) para dibujar todo el mundo
  en una llamada. Las primitivas sin `COLOR_0` (la ciudad) usan `ambiente`.
- **Efectos por nombre de material:** los sufijos `@pulso`, `@parpadeo`, `@pantalla` y `@flujo` se leen de
  `material.name` (p. ej. `nombre@pulso@a3`); se ignora el sufijo `.001` que Blender añade a los nombres
  repetidos. `@parpadeo` varía por celdas de unos 11 cm: usarlo solo en piezas pequeñas y quietas.
- **Piezas animadas:** `pack()` guarda en un byte el efecto de brillo (bits 0-2) y la animación + 1 (bits 3-6);
  el sombreador de vértices gira y hace flotar esas piezas con los datos de `animaciones`. La luz horneada
  viaja con la pieza y los disparos chocan con su posición de reposo.
- **Intensidad de los neones:** `glb.js` multiplica `emissiveFactor` por `KHR_materials_emissive_strength`, que es
  donde Blender guarda el brillo mayor que 1.
- **Canal alfa de la escena:** guarda la intensidad del brillo, no la transparencia.
- **Arma:** usa su propia proyección y borra la profundidad antes de dibujarse, para no atravesar paredes.
- **Disparo:** el rayo prueba todos los triángulos del mundo; las `colisiones` solo frenan al jugador.
- **Disparo con el ratón:** usa `mousedown` y `mouseup` del botón izquierdo. No usar `pointerdown`: el navegador no lo
  repite si ya hay otro botón pulsado, y con el derecho sujeto no se podría disparar. El clic que captura el ratón no
  dispara.
- **Suelo:** al caminar, `snapToGround()` (en `fisica.js`) mantiene al jugador apoyado y le hace bajar sin caer
  escalones de hasta 0,32 m; desde bordes más altos cae. Sin eso, `grounded` alterna entre fotogramas y la
  cámara tiembla. Recibe la altura anterior a la caída del paso, y `climb` suma solo la diferencia con ella: contar
  desde la altura ya caída hace temblar la cámara con el jugador quieto, porque en los pasos algo menores de 1/120 s
  cae casi 1 mm sin tocar el suelo y se le vuelve a subir. El balanceo de la cámara y del arma (`weapon.bob`) se
  suaviza al despegar, aterrizar y frenar.
- **Resolución:** `createResolution()` mide la velocidad media en tramos de 1,5 s y elige la resolución interna entre los
  pasos de `SCALES`:
  - Por debajo de 45 FPS baja un paso por tramo. Si en el último el tiempo por fotograma no mejoró al menos un 10 %, la
    lentitud no depende de la imagen (por ejemplo, un navegador limitado a 30 FPS): vuelve al paso inicial y no lo
    repite mientras la velocidad no empeore un 20 % ni se recupere. Se compara al final y no en cada paso, porque la
    sincronización con la pantalla puede ocultar la mejora de un solo paso.
  - Tras 4 tramos seguidos sin empeorar sube un paso, aunque siga por debajo de 45 FPS. Subir solo cuando va rápido
    dejaría la imagen a la mitad con un tope de 30 FPS: basta una lentitud de un segundo para que parezca que bajarla
    sirvió. Chrome pone ese tope al ahorrar energía, con la batería al 20 % o menos.
  - Si subir empeora la velocidad, vuelve ese único paso y la espera se duplica: sin eso, un equipo lento subiría y
    bajaría sin parar. Aguantar una espera entera en la resolución inicial la reduce a la mitad: sin eso, unas pocas
    lentitudes pasajeras dejarían la imagen borrosa el resto de la partida.
- **Pausa:** perder la captura del ratón, el foco o la visibilidad abre el menú; en pausa no se dibuja. Al cerrar un
  menú con Escape, `game.captureMouse` evita capturar el ratón hasta el siguiente clic en el lienzo: el navegador
  suelta con esa misma tecla el ratón recién capturado, y perderlo volvería a abrir la pausa. Si se pausa con Escape y
  se reanuda antes de un segundo, aunque sea con «Reanudar», Chrome rechaza la captura: el ratón se captura con el
  siguiente clic.
- **Menú final y tecla E:** `showEnd()` vacía `game.focus` a propósito. `update()` solo repone la clase `con-accion`
  cuando cambia el objeto apuntado: sin vaciarlo, al cerrar el menú apuntando al PC la tecla E no vuelve a salir.
- **Fondo de la tecla E:** `.tecla` (en `juego.css`) lleva un fondo oscuro casi opaco. No quitarlo: la tecla es verde y
  en `hardware` cae sobre el núcleo blanco, donde sin ese fondo el contraste es de 1,4:1 (con él, 10,4:1).
- **Audio:**
  - La música, a 80 BPM, y los efectos van en `createAudio`, el bloque común de `index.html` (sección «Audio» de
    `pages/my-games/README.md`). La lluvia y el zumbido son sonidos continuos, que ese bloque no admite: los crea
    `sonido.js` en el mismo `AudioContext` (`audio.open()`), con una salida propia que lee la barra de efectos.
    `AMBIENCE` es su volumen con la barra en 10.
  - `wakeSound()` arranca el sonido al empezar a jugar y con cada clic, toque o tecla durante el juego, solo si el
    navegador ya registró un gesto del usuario (`navigator.userActivation.hasBeenActive`). Escape no cuenta como gesto:
    quien empieza con esa tecla oye el juego desde el siguiente clic o tecla.
  - La pausa y el menú final callan la música y el ambiente, pero no suspenden el contexto: las barras dan su muestra
    con el menú abierto.
- **Cambio de mundo:** `travel(nombre, color)` lanza el glitch y, en su punto máximo, `loadWorld()` carga el nuevo
  `.json` y `.glb` en caliente, coloca al jugador en `inicio` y borra marcas y chispas. También pone a cero
  `weapon.steps`, porque el jugador nuevo empieza con `stride` en 0: si no coinciden, suena un paso al llegar sin
  moverse. No recarga la página ni suelta el ratón; durante el viaje el jugador no se mueve ni dispara. Si la carga
  falla, el jugador sigue donde estaba y el aviso «No se pudo cargar el nivel.» queda visible hasta que empieza otro
  viaje.
- **Fallos de arranque:** `start()` crea el motor dentro de un `try` y muestra un aviso distinto en cada caso: sin
  WebGL 2, con sombreadores que no se pueden preparar o con archivos que no cargan. Crearlo fuera deja la barra de
  carga para siempre si falla un sombreador.
- **Género:** «Exploración · primera persona» en `pages/my-games/data/juegos.json`, igual que su descripción y la
  `<meta name="description">`. No presentarlo como shooter: el arma dispara, pero no hay enemigos ni puntuación. Si
  se añaden, revisar el género, la descripción y la meta.
- **Sin conexión:** todos los archivos del juego, `.glb` incluidos, están en `PRECACHE_URLS`, igual que
  `../../../scripts/utils/glb.js`, así que el juego entero funciona sin red una vez instalada la PWA. Un archivo nuevo de
  `js/` o `mundos/` se añade a `PRECACHE_URLS`.
- **Regenerar los modelos:** las fuentes están fuera del repositorio, en
  `../../../../../modificaciones/diseños-blender/neon-breach/`:
  `mundo.py` (constructor), `cuarto.py` (con `--libre`, el cuarto liberado), `sistema.py`, `hardware.py` y
  `arma.py`. No editar a mano los `.glb` ni los `.json` de `mundos/`. Con Blender 5.3.1 (ver
  `diseños-blender/README.md`), desde `diseños-blender/`:

  ```bash
  blender -b -P neon-breach/sistema.py
  blender -b -P neon-breach/cuarto.py -- --libre
  ```

  Con `-- --muestras=16 --destino=/tmp/prueba` se hace una prueba rápida sin tocar el juego.
