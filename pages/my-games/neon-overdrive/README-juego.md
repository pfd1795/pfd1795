# Neon Overdrive

Juego de conducción arcade en tercera persona, retro neón ciberpunk, con WebGL 2 sin librerías y modelos
creados en Blender. Es conducción libre por la ciudad, sin objetivos, carreras, tráfico, misiones ni puntuación.

Sigue la estética de Neon Breach y su motor parte del de ese juego, pero cada uno tiene su propio `js/motor.js`:
solo comparten `scripts/utils/glb.js`. Un fallo del motor se revisa en los dos juegos.

## Contenido

- **Garaje:** es la tienda donde empieza el juego. El auto gira sobre una plataforma de neón y el panel muestra
  su nombre, una descripción, barras de velocidad, aceleración y agarre, el precio tachado y «Gratis». Para
  mirar el auto desde otro ángulo hay que arrastrar sobre él.
- **Tres autos**, cada uno con su manejo y su sonido de motor:

  | Auto | Tipo | Carácter |
  |------|------|----------|
  | Rayo 86 (`rayo`) | Deportivo en cuña de los 80 | Mucho agarre y giro rápido; motor turbo |
  | Bestia V8 (`bestia`) | Muscle car ciberpunk | El más rápido; la cola se suelta con facilidad; V8 |
  | Espectro (`espectro`) | Aerodeslizador | Flota, gira parado y se desliza en las curvas; zumbido de toberas |

- **Ciudad:** unos 800 m de lado, de noche y bajo la lluvia.
  - 6 × 6 manzanas en cuadrícula, con avenidas de 14 m, cruces con semáforos, farolas y edificios con
    ventanas y rótulos de neón.
  - En el cruce central, un arco con un holograma; además, un parque con estanque y un aparcamiento.
  - Alrededor, una franja industrial con naves y contenedores, y un muro de cierre.
  - Una autopista elevada en anillo, a 6 m de altura, con cuatro rampas en los extremos de las avenidas
    centrales.
- **Efectos:**
  - El asfalto mojado refleja la ciudad, con charcos y ondas de lluvia.
  - Neón de bajos, faros que iluminan, pilotos que se encienden al frenar y una sombra suave.
  - Estelas de neón al derrapar y chispas al chocar.
  - Desenfoque radial a gran velocidad.

Los textos de la interfaz solo están en español. En `localStorage` solo usa el volumen común a los juegos,
`juegos_volumen_v1`.

## Controles

- **Teclado:**
  - W o ↑: acelerar. S o ↓: frenar y marcha atrás.
  - A y D, o ← y →: girar.
  - Espacio: freno de mano (derrape).
  - R: volver a la pista.
  - P o Escape: pausa.
  - En el garaje, ← y → cambian de auto y Enter elige.
- **Mando** (Gamepad API, mapeo `standard`):
  - RT: acelerar. LT: frenar.
  - Palanca izquierda o cruceta: girar.
  - A: freno de mano. Y: volver a la pista. Start: pausa (Start o B reanudan).
  - En el garaje, la cruceta cambia de auto y A elige.
- **Táctil:**
  - ◀ y ▶ a la izquierda.
  - Acelerar, frenar y derrapar a la derecha.
  - ↺ y pausa, arriba a la derecha.

La pausa ofrece Reanudar, Garaje (cambiar de auto), Salir y las barras de volumen de la música y de los efectos.

## Archivos

| Archivo | Responsabilidad |
|---------|-----------------|
| `index.html`, `juego.css` | Lienzo, panel del garaje, HUD de velocidad, mandos táctiles y menú de pausa `<dialog id="menu">` |
| `js/juego.js` | Estados (`garage`, `driving`, `paused`), bucle, cámaras del garaje y de persecución, matrices del auto y las ruedas, estelas, chispas y carga |
| `js/autos.js` | `CARS`: catálogo del garaje con textos, barras, color de estela, tipo de motor y parámetros de la física |
| `js/motor.js` | `createRenderer(canvas)`: `render()`, `setWorld()`, `addModel()` y `quality`; devuelve `null` sin WebGL 2 y lanza un error si un sombreador no se puede preparar. `start()` (en `juego.js`) lo crea dentro de un `try` y muestra un aviso en cada caso. `createQuality()`: escalón de calidad según la velocidad. El juego no usa `quality`: sirve para fijar o leer la calidad al hacer pruebas |
| `js/sombreadores.js` | Código GLSL |
| `js/fisica.js` | `createTrack(datos)` (suelos, muros, rejilla espacial y el rayo que usan la cámara y «Volver a la pista») y `createCar(spec, forma, pista, inicio)` |
| `js/controles.js` | `createControls()`: teclado, botones táctiles y mando |
| `js/sonido.js` | `createSound()`: música, golpes y avisos con `createAudio`; motor según el auto, derrape y lluvia propios, con Web Audio |
| `modelos/ciudad.glb` y `.json` | Ciudad con luz horneada y sus datos |
| `modelos/<auto>.glb` y `.json` | Cada auto y su forma |

El lector de modelos es `../../../scripts/utils/glb.js`, el mismo que usa Neon Breach.

## Formato de la ciudad (`modelos/ciudad.json`)

Ejes glTF (Y es la altura y -Z, el norte), en metros y con colores lineales.

- `modelo`, `inicio` (`posicion` y `giro`; con giro 0 se mira a -Z) y `caida` (altura a la que se vuelve al
  último punto seguro).
- `suelos`: cuadriláteros convexos y planos (4 puntos, 12 números). El auto se apoya en el más alto que no
  pase de 0,6 m sobre él, así que puede subir bordillos y rampas.
- `muros`: cajas giradas `[x, z, medio ancho x, medio ancho z, ángulo, y0, y1]`. Frenan el auto y la
  cámara.
- `garaje`:
  - `centro` (encima de la plataforma) y `piso` (altura del plano de reflejo dentro de la tienda).
  - `camara`: `radio`, `alto` y límites de `giro` en radianes.
- `reflejo`: altura del plano de reflejo en la calle.
- `luces`: hasta 512 brillos especulares. En cada fotograma, el motor usa los 8 más cercanos al auto.
- `animaciones`: hasta 15.
- `particulas`: con `sigue: true`, la lluvia acompaña a la cámara sin despegarse del mundo.
- `ambiente`, `niebla` y `cielo`: los mismos campos que en Neon Breach.
- `lluvia`: el juego no lo lee y aquí llueve siempre. Lo escribe el constructor de Neon Breach, donde enciende el
  sonido de la lluvia.

## Formato de un auto (`modelos/<auto>.json`)

- `largo`, `ancho` y `alto`.
- `ruedas` (centros) y `radios`.
- `rueda`: `origen` (centro de la rueda de referencia del modelo) y `radio`.
- `faros` y `pilotos`.
- `brillo`: color del neón de bajos.
- `flota`: altura del aerodeslizador; si es 0, el auto va sobre ruedas.

Las piezas cuyo material lleva `@rueda` forman una sola rueda modelada en `x = 6`. El juego la separa al
cargar y la dibuja en cada posición de `ruedas`: gira con la velocidad, se orienta con la dirección (las
delanteras) y se escala con su radio.

## Notas de implementación

- **Efectos por material:** se mantienen los de Neon Breach (`@pulso`, `@parpadeo`, `@pantalla`, `@flujo` y
  `@a<n>`) y se añaden tres:
  - `@ventanas` (5): el sombreador dibuja ventanas encendidas al azar en las fachadas, por encima de 4,6 m.
    De lejos se funden en un brillo medio para no parpadear.
  - `@mojado` (6): suelo con charcos que refleja la ciudad.
  - `@freno` (7): pilotos que se avivan con `uBrake`.
- **Catálogo del garaje (`CARS` en `autos.js`):** las barras de la tienda (`stats`, de 1 a 10) solo resumen la
  física de cada auto, cuyos parámetros van en m/s y radianes. `trail` es el color de las estelas al derrapar.
- **Sombreadores:** el ruido usa un hash sin senos, más barato en las GPU integradas. El cielo se dibuja
  después de la geometría, en el fondo del búfer de profundidad, para calcular solo los píxeles que quedan a
  la vista.
- **Reflejo plano:**
  - Cada fotograma se dibuja la escena volteada respecto a un plano horizontal, a media resolución.
  - Ese pase descarta todo lo que no queda por encima del plano: el suelo y las líneas pintadas taparían la
    ciudad reflejada. Como la geometría está volteada, el sombreador invierte la lectura de `gl_FrontFacing`
    con `uMirror` para orientar las normales, y la textura del reflejo se desenlaza mientras se dibuja, para no
    crear un bucle de realimentación.
  - El suelo `@mojado` lee esa textura con ondas de lluvia y efecto Fresnel.
  - El plano está a 0 m en la calle, al nivel de la autopista cuando el auto va por ella y al nivel del suelo
    del garaje dentro de la tienda.
- **Lluvia bajo techo:** la lluvia (`particulas` con `sigue`) acompaña a la cámara y no sabe del techo, así
  que el sombreador de partículas no dibuja ninguna con una punta dentro de la tienda. No mirar solo el centro:
  el trazo mide 0,75 m y, con el centro sobre el techo, asoma por debajo. La caja la arma
  `shelter()` (en `juego.js`): `garaje.centro` ± `STORE` (15 m en x y 25 m en z, la misma zona que usa el
  reflejo), desde `garaje.piso` hasta `STORE_TOP` (9,15 m, la cara de abajo del techo). Por el frente abierto
  se ve llover en la calle. Si `ciudad.py` cambia la tienda, hay que cambiar esas constantes.
- **Luz del auto:** el neón de bajos, los faros (un cono) y la sombra son uniforms que se suman a la luz
  horneada. Las carrocerías pulidas reflejan un entorno procedural (cielo y franjas de neón).
- **Física arcade:**
  - La velocidad se divide en una parte frontal y otra lateral, y el agarre atenúa la lateral.
  - El freno de mano y los deslizamientos fuertes bajan el agarre, y así nacen los derrapes.
  - La capacidad de giro disminuye con la velocidad.
  - Se simula en subpasos de 1/120 s.
  - El auto choca como tres círculos (morro, centro y cola) contra los muros y rebota un poco.
  - El muro que toca el morro o la cola también gira el auto, para separar ese extremo (`WALL_TURN` y el giro por
    golpe de `collide()`). Sin ese giro, o con el signo contrario, el auto se atraviesa en los huecos estrechos,
    queda trabado y puede pasar al otro lado de una pared. Deshacer el giro cuando el morro y la cola reciben
    empujes opuestos no basta: el auto sigue quedando trabado a veces.
- **Volver a la pista (R):**
  - El auto reaparece en el último punto seguro: sobre la calzada o la autopista, en marcha y sin choques
    recientes.
  - Queda alineado con la calle (90°) o con la autopista (45°), en el sentido en que iba.
  - Si así quedan menos de 15 m libres delante del morro (`CLEAR`), mira hacia la dirección con más espacio de esas
    4 u 8, medida con `track.raycast()`; ante un empate, la más cercana al sentido en que iba. Guardar el punto
    solo con el rumbo ya alineado no sirve: también se llega recto contra un muro.
  - La dirección se elige al guardar el punto, así que el primero, `inicio` de `ciudad.json`, conserva su giro.
  - Al caer por debajo de `caida`, vuelve solo.
- **Cámara:**
  - Persigue al auto y, en los derrapes, mira hacia donde va.
  - Un rayo contra los muros evita que atraviese edificios.
  - El campo de visión se abre con la velocidad.
  - En vertical se aleja más, porque el campo horizontal es estrecho.
  - En el garaje se aleja lo necesario para que el auto quepa en el hueco que deja el panel. `measureGarage()` sabe
    de qué lado está el panel por su borde izquierdo: si empieza pasado el primer cuarto del ancho, está a la derecha;
    si no, abajo. No decidirlo por su altura: centrado en una ventana alta (desde unos 1 330 px) empieza tan abajo como
    el panel inferior, y el auto quedaría arriba sobre un suelo vacío.
- **Garaje en móvil vertical:** la fila de botones queda fija al pie del panel (`position: sticky`), porque en
  pantallas bajas el texto no cabe en el 54 % del alto y el botón principal quedaría fuera. La zona de toque de
  «Salir» mide 44 px de alto; el margen negativo evita que el panel crezca.
- **Calidad adaptativa:** `createQuality()` (en `motor.js`) parte de `createResolution()` de Neon Breach. Mide la
  velocidad media en tramos de 1,5 s y elige uno de los siete escalones de `QUALITY`, de más a menos costoso:
  antialiasing 4×; 2×, que es lo que más alivia a las GPU integradas; resolución interna al 85, 70, 55 y 50 %, y
  sin reflejos.
  - Por debajo de 45 FPS baja un escalón por tramo. Al llegar al último, se queda en el primero que ya iba al menos
    al 90 % de la velocidad del mejor. Se compara al final y no en cada paso, porque la sincronización con la
    pantalla puede ocultar la mejora de un solo escalón. No quedarse en el último: con el ahorro de energía de
    Chrome (tope de 30 FPS), la mejora del antialiasing hace parecer útil toda la bajada y la imagen quedaría
    borrosa.
  - Desde ahí no baja otra vez mientras el tiempo por fotograma no crezca un 20 % (lo tolerado). Si se quedó en el de
    partida, la lentitud no depende de la imagen.
  - Lo tolerado deja de valer en cuanto un tramo va al menos un 10 % más rápido que el escalón más rápido de la
    bajada: lo que frenaba ya no está, como el tope de 30 FPS al quitarlo, y por debajo de 45 FPS vuelve a bajar. Sin
    eso, si el 4× iba más lento que el tope, una UHD 620 se queda en 2× a 36 FPS y no baja al escalón que va a 47.
  - Tras 4 tramos seguidos sin empeorar sube un escalón, aunque siga por debajo de 45 FPS. Si después va por debajo
    de 45 FPS y peor que lo tolerado, o más de un 10 % más lento que antes de subir, vuelve y la espera se duplica.
    Aguantar una espera entera arriba del todo, a 45 FPS o más, la reduce a la mitad.
  - Arriba del todo y por debajo de 45 FPS, cada cierto tiempo prueba el 2× durante un tramo. Si el tiempo por
    fotograma no baja al menos un 10 %, vuelve y la espera hasta la próxima prueba se duplica; si baja, la espera
    vuelve a 4 tramos. Sin esa prueba, al quitar el tope de 30 FPS una UHD 620 quedaría en 4× a 29 FPS. La prueba
    tiene su propia espera: si duplicara la de subir, tras una lentitud pasajera la imagen tardaría minutos en
    volver.

  Con una Intel UHD 620 a 1280 × 720, en el garaje, el juego va a 29 FPS con la calidad máxima, a 36 con 2× y a 47
  con 2× y el 85 % de resolución: ahí lo normal es ese tercer escalón.
- **Carga:** `fetchBytes()` muestra el progreso con `content-length`. Si el servidor comprime, esa cabecera da el
  tamaño comprimido: el progreso se limita a 1 y la descarga se lee igualmente hasta el final.
- **Audio:**
  - La música, a 112 BPM, y los golpes y avisos van en `createAudio`, el bloque común de `index.html` (sección «Audio»
    de `pages/my-games/README.md`). El motor, el derrape, la lluvia y el zumbido son sonidos continuos, que ese bloque
    no admite: los crea `sonido.js` en el mismo `AudioContext` (`audio.open()`), con una salida propia que lee la barra
    de efectos. `AMBIENCE` es su volumen con la barra en 10.
  - La música solo suena al conducir y empieza de nuevo al salir del garaje. En el garaje no hay barras para bajarla.
  - El `AudioContext` se crea o se reanuda solo tras un gesto del usuario: `startSound()`, en el garaje y al
    conducir, y el cierre de la pausa (`resume()` o la vuelta al garaje). A `startSound()` la llaman el oyente de
    `pointerdown`, `pointerup` y `keydown`, en fase de captura, y `onPad`, que avisa de cada botón del mando recién
    pulsado.
  - `startSound()` no hace nada mientras `navigator.userActivation.hasBeenActive` sea `false`. Con el dedo,
    `pointerdown` no cuenta como activación y la activación llega con `pointerup`; Escape tampoco cuenta.
  - Con el mando, Chrome activa la página dentro de `navigator.getGamepads()` si un botón pasa de 0,9. La palanca no
    cuenta, y un gatillo pulsado a medias tampoco. Basta con avisar al pulsar, porque para salir del garaje hace falta
    A o Start, que valen 1.
  - No llamar a `sound.start()` desde `enterGarage()` ni durante la carga: Chrome avisa «The AudioContext was not
    allowed to start».
  - La pausa calla la música y los sonidos continuos sin suspender el contexto, para que las barras den su muestra. Al
    ocultar la pestaña lo suspende `createAudio`, que también lo reanuda al volver.
- **Sin conexión:** todos los archivos del juego, `.glb` incluidos, están en `PRECACHE_URLS`, igual que
  `../../../scripts/utils/glb.js`. Un archivo nuevo de `js/` o `modelos/` se añade a `PRECACHE_URLS`.
- **Género:** «Conducción · mundo abierto» en `pages/my-games/data/juegos.json`, porque es conducción libre sin
  objetivos, carreras ni puntuación. Si se añaden, revisar el género y la descripción de `juegos.json` y la
  `<meta name="description">`.
- **Teclado y pausa:**
  - `held` (en `controles.js`) guarda qué tecla o botón mantiene cada acción. No guardar solo la acción: con W y ↑
    pulsadas, soltar una cortaría el acelerador.
  - La pausa es un `<dialog>`: Escape la cierra por sí mismo y un oyente aparte hace que P también la cierre.
  - La pulsación que abre la pausa no llega al oyente que la cierra.
  - En pausa solo se dibuja si `game.redraw` es `true`: lo ponen el cambio de tamaño de la ventana y la recuperación del
    contexto gráfico (`webglcontextrestored`). Sin lo segundo, el menú quedaría sobre un fondo negro.
  - Enter y Espacio sobre un botón o un enlace del garaje no se cuentan como «elegir»: el botón ya se
    pulsa solo, Enter sobre «Salir», que es un enlace, lo abre, y Espacio sobre «Salir» no hace nada.
- **Movimiento reducido:** con `prefers-reduced-motion` se detienen las animaciones, la plataforma, las ondas, las
  nubes y el temblor, y no hay desenfoque de velocidad. La lluvia se ve quieta, como en Neon Breach: con el auto
  parado, la imagen no cambia; al conducir, las gotas quedan fijas en la ciudad y pasan junto a la cámara. No
  ocultar la lluvia con la preferencia activa: es decisión del desarrollador que se siga viendo.
- **Regenerar los modelos:**
  - Las fuentes están fuera del repositorio, en
    `../../../../../modificaciones/diseños-blender/neon-overdrive/`: `base.py` (amplía el constructor de
    `neon-breach/mundo.py`), `autos.py` y `ciudad.py`.
  - No se editan a mano los `.glb` ni los `.json` de `modelos/`.
  - Se ejecutan desde `diseños-blender/`:

    ```bash
    blender -b -P neon-overdrive/autos.py -- --muestras=128
    blender -b -P neon-overdrive/ciudad.py -- --muestras=64
    ```

  - `autos.py` acepta `--solo=rayo`. Con `--muestras=4`, la ciudad se genera en un minuto, para pruebas.
