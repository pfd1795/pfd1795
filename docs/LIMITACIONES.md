# LIMITACIONES.md — Limitaciones y problemas conocidos

> 📌 **Índice de las limitaciones que el sistema tiene hoy**, con evidencia verificada.
> Si al trabajar aparece una nueva limitación, se agrega aquí con evidencia (archivo y símbolo).
> Las decisiones intencionadas están en [`INVARIANTES.md`](./INVARIANTES.md) y el funcionamiento,
> en [`ARQUITECTURA.md`](./ARQUITECTURA.md).

## Arquitectura y ejecución

- Sitio completamente estático: sin backend, API, base de datos ni autenticación.
- Sin build, sin gestor de dependencias, sin tests automatizados y sin linting. La única automatización es el despliegue de GitHub Pages. No hay minificación ni bundling, a propósito.
- Es obligatorio servir por HTTP. `file://` bloquea los módulos ES y la importación de JSON por CORS.
- GitHub Pages publica el repositorio en una subruta; todas las rutas deben ser relativas.
- No hay configuración por entorno ni variables de entorno.
- Quien ya visitó el sitio sigue recibiendo los scripts, estilos y datos anteriores en la primera visita tras publicar, aunque suba `CACHE_NAME`; desde la segunda, todo es de la versión nueva si la instalación se completó (invariante 17 de `docs/INVARIANTES.md`). El service worker responde con la copia guardada y el nuevo se instala con esa primera visita ya abierta (evidencia: escucha `fetch` de `service-worker.js`, `return cached || network`). Si `CACHE_NAME` no sube, la mezcla sigue después: lo que no se pidió en esa visita queda en la versión anterior.
- Abrir cualquier página descarga en segundo plano todo el sitio (`PRECACHE_URLS` de `service-worker.js`): unos 10 MB por la red en GitHub Pages y 28,9 MB guardados, porque GitHub Pages envía comprimidos los `.glb` (21,9 MB guardados, 6,2 por la red). No se mira si el visitante pidió ahorrar datos (`navigator.connection.saveData`). Cada publicación que cambia `service-worker.js` los vuelve a bajar enteros (invariante 14 de `docs/INVARIANTES.md`). No sacar de la precarga los juegos 3D para bajarlos al abrirlos: sin conexión solo funcionarían los ya abiertos.
- Si en la primera visita un solo archivo de la precarga falla las tres veces que se pide, por la red o por el servidor, el sitio no abre sin conexión hasta que otra visita con red la complete: el service worker no llega a activarse (evidencia: `precargar()` y la escucha `install` de `service-worker.js`). Pasa lo mismo, sin reintentos, si el servidor responde otro error, como un 403, o si el navegador no tiene espacio para la copia (invariante 17 de `docs/INVARIANTES.md`).
- Si el servidor acepta la conexión pero no contesta, la página guardada no se muestra: el navegador espera hasta que la petición falle. La copia solo se usa sin red o con una respuesta 429 o 500 y superiores (evidencia: rama `navigate` de la escucha `fetch` de `service-worker.js`, sin límite de tiempo).

## Compatibilidad de navegador

- Requiere navegadores modernos: módulos ES, import attributes (`with { type: "json" }`), CSS nesting y `<dialog>`.
- Mejoras progresivas con respaldo: sin `IntersectionObserver`, el scrollspy usa un respaldo por posición al hacer scroll (`scripts/controllers/sidebar/fnSectionNav.js`); sin `color-mix()` ni `@view-transition`, la página sigue funcionando con menor fidelidad visual.
- El núcleo (menú, Configuración, temas, idioma y service worker) solo está probado en Chrome de escritorio, con los toques simulados. Falta probarlo en Firefox, Safari, móviles físicos, la app instalada y lectores de pantalla. El alto contraste solo se probó con el que imita Chrome, no en Windows.
- Neon Breach (`pages/my-games/neon-breach/`) y Neon Overdrive (`pages/my-games/neon-overdrive/`) solo están probados en Chrome de escritorio, con los mandos táctiles simulados. Falta probarlos en Firefox, Safari y móviles físicos. Neon Overdrive tampoco está probado con un mando físico, solo con uno virtual de Xbox 360.
- Los textos de Neon Goal (`pages/my-games/neon-goal/`) solo están en español. El juego está probado en Chrome de escritorio, con toques simulados y un mando virtual, y en el teléfono del desarrollador; en Firefox de escritorio, solo abrir, empezar un partido y pausar. Faltan Safari y un mando real. Los mandos que el navegador no reconoce con la distribución estándar no funcionan (evidencia: `mapping === 'standard'` en `js/controles.js`).
- Con Neon Goal abierto en dos pestañas, cada una sigue con la liga que leyó al abrir y la última que guarda borra los resultados de la otra (evidencia: `load()` solo se llama al abrir, en `js/portada.js`).
- La música y los efectos de los 24 juegos (`createAudio` y, en los WebGL 2, también `js/sonido.js`) solo están medidos en Chrome de escritorio sin ventana. El desarrollador también los escuchó y los dio por buenos. Falta probarlos en Firefox, Safari y móviles físicos.
- El Revisor de pantalla (`pages/my-programs/revisor-pantalla/`) solo está probado en Chrome de escritorio sin ventana, con los toques y el bloqueo de pantalla simulados. Falta probarlo en Firefox, Safari, móviles físicos y lectores de pantalla, y comprobar en un equipo real que la pantalla siga encendida durante el tratamiento y si recupera un píxel atascado.

- El Conector remoto (`pages/my-programs/conector-remoto/`) está probado en Chrome y Firefox de escritorio, en un mismo equipo y con un servidor STUN local. Falta probarlo entre redes distintas, en Safari, en móviles físicos y con lectores de pantalla, y leer sus QR con una cámara.
- El Conector remoto no tiene servidor intermedio (TURN): si las dos redes impiden la conexión directa, como algunas de empresas y de telefonía móvil, no conecta y avisa a los 2 minutos (evidencia: `SERVIDORES` y `ESPERA_CONEXION`). En un móvil, el sistema puede pausar la página mientras la persona está en otra aplicación; al volver se reintenta (evidencia: escucha `visibilitychange`).

## Preferencias y almacenamiento

- Tema, idioma, fondo, dirección, velocidad y escala se guardan en `localStorage`. Si el navegador lo bloquea o está lleno, `utils/storage.js` recuerda los cambios en memoria y Configuración los muestra bien, pero se pierden al recargar o cambiar de página: ahí vuelve lo último guardado o, si no hay nada, los valores por defecto.
- La escucha de `storage` de `scripts/theme-init.js` no cubre `event.key === null` (`localStorage.clear()` en otra pestaña); sí lo cubren los controladores de `controllers/sidebar/`.
- DJ: si dos pestañas tienen cambios, el autoguardado conserva la última que guarda (evidencia: clave `nexus-gs-autosave` en `pages/my-programs/dj/dj.js`).

## Internacionalización

- El contenido de la enciclopedia (`pages/my-studies/`) está en español, con versiones en inglés opcionales artículo por artículo (`index.en.html`).
- Los juegos (`pages/my-games/<slug>/`) están solo en español; en la grilla solo se traducen el título y la etiqueta del botón.
- Los títulos, descripciones, categorías y palabras clave de artículos y herramientas no se traducen; solo cambian las etiquetas de UI generadas en JS.
- Los artículos y herramientas conservan el `lang` de su contenido: elegir EN no cambia su `<html lang>`.

## Contenido y assets

- Los iconos cargados con `<img>` no heredan el color del texto: el SVG se renderiza como documento independiente y `currentColor` resuelve a negro. Por eso los iconos del menú lateral fijan el blanco en el propio SVG, con `fill="#FFFFFF"` en los de relleno (evidencia: `assets/icons/gamepad.svg`) o `stroke="#FFFFFF"` en los de trazo (evidencia: `assets/icons/build.svg`), y en modo claro se invierten con `filter: invert(1)` (invariante 10 de `docs/INVARIANTES.md`). No usar `currentColor` en iconos cargados con `<img>`; para un icono que siga el color del tema, usar el patrón `mask` de `.social-icon` (ver `docs/ARQUITECTURA.md`, sección CSS).
- Los iconos de las tarjetas de programas (`.programa-card__icono`, `<img>` generado por `scripts/controllers/programas/fnProgramas.js`) llevan blanco fijo (`fill="#FFFFFF"`, p. ej. `assets/icons/code.svg`) y no tienen regla de inversión: en modo claro no se ven sobre `--color-surface` (evidencia: ni `pages/my-programs/programas.css` ni `stylesheets/base.css` aplican `filter: invert(1)` a ese selector).
- El correo que copia `utils/copyEmail.js` está fijado en el código. Si cambia, hay que actualizarlo ahí, en `copyEmailError` de `scripts/lang/translations.json` (ES y EN) y en la información de contacto.
- `pages/my-programs/dj/index.html` no tiene enlace propio de vuelta al índice de herramientas (evidencia: sin coincidencias de `Volver` en ese archivo), a diferencia del resto de herramientas; el retorno depende del botón «Atrás» del navegador.

## Interfaz

- Al navegar entre páginas, Chrome registra a veces en consola `InvalidStateError: Transition was aborted because of invalid state. ViewTransition opt-in disabled` (en Linux, 4 de 7 navegaciones entre `/`, `/pages/my-games/` y `/pages/my-studies/`); la transición se aborta y la página carga igualmente. La causa no está identificada: puede venir del service worker (navegaciones con `fetch(request, { cache: 'no-cache' })` en `service-worker.js`), del cierre del cajón durante la navegación o del navegador (evidencia: `@view-transition { navigation: auto; }` en `stylesheets/base.css`).
- En Neon Breach, tras varios minutos de lentitud la imagen tarda en volver a verse nítida: con 5 minutos a 45 ms por fotograma, unos 8 minutos más, medido en simulación. La espera para subir un paso de resolución se duplica, sin límite, cada vez que subir empeora la velocidad (evidencia: `patience` en `createResolution()`, `pages/my-games/neon-breach/js/motor.js`). No ponerle un tope: en un equipo lento, el juego volvería a probar cada poco una resolución que lo frena.
- En Neon Overdrive pasa lo mismo, con dos esperas que se duplican sin límite: la de subir un escalón, cada vez que subir empeora la velocidad, y la de probar el antialiasing 2× desde la calidad máxima, cada vez que no mejora. Medido en simulación: tras 5 minutos a 45 ms por fotograma, la resolución completa vuelve unos 8 minutos después y el 4×, unos 11. Tras 10 minutos con el navegador limitado a 30 FPS en una Intel UHD 620, al quitar el límite sigue unos 3 minutos en 4× a 29 FPS antes de bajar al escalón que va a 47 (evidencia: `patience` y `doubt` en `createQuality()`, `pages/my-games/neon-overdrive/js/motor.js`).
- En Neon Overdrive, si el escalón en el que queda la calidad con el tope de 30 FPS va sin el tope entre unos 28 y 32 FPS (en 27 y 33, a veces), al quitar el tope no se distingue de él y la calidad sigue en ese escalón, aunque uno más bajo iría a 45 FPS o más. Lo tolerado solo deja de valer con un tramo un 10 % más rápido que el escalón más rápido de la bajada, que con el tope va a 30 FPS, y ese escalón no se acelera al quitarlo. Medido en simulación, tras 14 s y tras 10 minutos con el tope: con 30,6 FPS en 4×, 32,9 en 2×, 39,1 al 85 % y 58,9 al 70 %, 15 minutos después sigue en 4× a 31 FPS; con 22 FPS en 4×, 28 en 2×, 34,6 al 85 %, 44 al 70 % y 59 al 55 %, sigue en 2× a 28 FPS. En Chrome, a 1280 × 720 y con el 4× más lento que el tope, quedó en 2× a 28,7 FPS en una de dos corridas, con 1280 px en 2× entre 26 y 28,6 FPS. Con las primeras cifras, un margen del 5 % lo distinguiría, pero con el tope en un equipo lento baja de más sin motivo; probar una resolución menor con el tope puesto la bajaría a ratos con el ahorro de energía (evidencia: `fastest` y `USEFUL_GAIN` en `createQuality()`, `pages/my-games/neon-overdrive/js/motor.js`).
- En Neon Overdrive, una pulsación muy corta de un botón del mando puede perderse. Medido en Chrome con un mando virtual: con pulsaciones de 120 ms se perdió alguna de las primeras; con 250 ms, ninguna en tres repeticiones. La causa probable es que la pulsación cae entera en un fotograma lento, de hasta 144 ms al abrir el juego, porque el mando se lee una vez por fotograma (evidencia: `padPresses()` en `pages/my-games/neon-overdrive/js/controles.js`).
