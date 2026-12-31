# INVARIANTES.md — Decisiones técnicas no deducibles del código

> 📌 **Decisiones que un agente sin historial podría revertir por error.**
> Cada entrada lleva evidencia por archivo y símbolo o sección (sin números de línea, que se desfasan). No borrar sin decisión formal.
> Los agentes deben leer este archivo antes de tocar las áreas afectadas.

## 1. Paleta de arcoíris duplicada a propósito

- **Decisión:** la paleta del modo `multicolor` está duplicada en dos sitios y **debe mantenerse así**.
- **Por qué:** `scripts/theme-init.js` es un script clásico que no puede importar módulos ES.
- **Evidencia:** `scripts/utils/themeBackgrounds.js` (`RAINBOW_GRADIENT`) y `scripts/theme-init.js` (`ARCOIRIS`). Cualquier cambio de paleta se hace en **ambos** sitios.
- **Señal anti-regresión:** no unificar en un solo módulo; no borrar la duplicación.

## 2. Excepción `pages/my-programs/dj/index.html` (autocontenida)

- **Decisión:** `pages/my-programs/dj/index.html` es una estación de música autocontenida con tema y estilos propios (`dj.css`, `dj.js`); no carga el chrome compartido, usa su propio favicon inline y registra el service worker desde `dj.js`.
- **Por qué:** su naturaleza (audio en tiempo real) exige aislamiento.
- **Evidencia:** `pages/my-programs/AGENTS.md` («Qué es esta carpeta»).
- **Señal anti-regresión:** no replicar esta excepción en herramientas nuevas; no intentar "unificar" `pages/my-programs/dj/index.html` con el chrome compartido.

## 3. Claves de récord `<slug>_best_v1` y migración

- **Decisión:** cada juego Canvas 2D guarda su récord bajo `<slug>_best_v1` en `localStorage`; los juegos WebGL 2 no tienen récord (invariante 16). Los juegos con claves antiguas las migran automáticamente (copian el valor a la clave nueva y borran la antigua al abrir).
- **Evidencia:** `docs/ARQUITECTURA.md` («Inventario de claves de `localStorage`»); `pages/my-games/AGENTS.md` (regla del `slug`).
- **Señal anti-regresión:** no renombrar slugs publicados sin actualizar carpeta, manifiesto y clave; no borrar claves antiguas sin migración.

## 4. Juegos no se adaptan al chrome del portafolio

- **Decisión:** los juegos son estáticos y autocontenidos en su carpeta `pages/my-games/<slug>/`, en un único `index.html` salvo los juegos WebGL 2 (invariante 16); no se editan para adaptarlos al chrome del portafolio.
- **Evidencia:** `pages/my-games/AGENTS.md` («Reglas para agentes», regla 1).
- **Señal anti-regresión:** no modificar el código de un juego para que encaje en el portafolio; el texto de fallback del `<canvas>` es accesibilidad, no chrome (invariante 11).

## 5. Canon visual retro-arcade y dimensionado de canvas

- **Decisión:** todos los juegos Canvas 2D comparten paleta neón oscura, menú de pausa `<dialog id="options">` y overlay `.scanlines`, y dibujan su interfaz (HUD, botón ❚❚, mandos táctiles y barra de botones) en un canvas a pantalla completa con el bloque `createShell`, idéntico en todos. El campo conserva su resolución lógica y se escala y centra. Los mandos táctiles llevan el movimiento a la izquierda y las acciones a la derecha. Los juegos WebGL 2 se exceptúan (invariante 16).
- **Evidencia:** `pages/my-games/README.md` (secciones "Canon visual retro-arcade", "Interfaz en el canvas" y "Menú de pausa"); `pages/my-games/_template/index.html`.
- **Señal anti-regresión:** un juego Canvas 2D nuevo copia el bloque `createShell` de la plantilla; no introduce paletas, botones DOM, barras ni modales propios ni cambia la resolución lógica para ajustar el tamaño. Un cambio en `createShell` se hace en la plantilla y se copia a todos los juegos. No quitar el `touchend` cancelado del canvas: sin él, el clic sintético de un toque en ❚❚ cierra el menú recién abierto.

## 6. Claves de `localStorage` del sitio

- **Decisión:** las claves de tema/idioma/fondo/dirección/velocidad/escala son las del inventario de `docs/ARQUITECTURA.md`. Una clave nueva debe reflejarse ahí y en `utils/storage.js`; si afecta al primer pintado, también en `theme-init.js`.
- **Evidencia:** `docs/ARQUITECTURA.md` («Inventario de claves de `localStorage`»).
- **Señal anti-regresión:** no añadir claves propias sin actualizar esos sitios; los juegos usan el patrón `<slug>_best_v1` sin colisionar.

## 7. Navegación de las grillas de juegos y programas

- **Decisión:** las tarjetas de `pages/my-games/` y `pages/my-programs/` abren su contenido en la misma pestaña, sin `target="_blank"`; se vuelve a la grilla con el botón «Atrás» del navegador.
- **Por qué:** se alinea con el comportamiento de `pages/my-studies/` y evita la proliferación de pestañas. Los juegos siguen siendo autocontenidos y no se editan para añadir el chrome del portafolio (invariante 4).
- **Evidencia:** `scripts/controllers/juegos/fnJuegos.js` (enlace `.juego-card__jugar`) y `scripts/controllers/programas/fnProgramas.js` (enlace `.programa-card__abrir`), sin `target="_blank"`.
- **Señal anti-regresión:** no reintroducir `target="_blank"` ni `rel="noopener noreferrer"` en esas dos grillas; los enlaces que sí lo usan son externos (redes y créditos en `index.html`, y los generados en `scripts/controllers/home/fnHome.js`).

## 8. Layout flex del modal solo con `[open]`

- **Decisión:** `display: flex` y `flex-direction: column` se declaran en `.modal-dialog[open]`, nunca en `.modal-dialog` a secas.
- **Por qué:** una regla de autor con `display: flex` anula el `display: none` que el navegador aplica a `dialog:not([open])`; el diálogo cerrado queda visible con el botón de cierre sobre el contenido.
- **Evidencia:** `stylesheets/base.css` (bloque `.modal-dialog`).
- **Señal anti-regresión:** no mover esas dos declaraciones al selector base del diálogo; la cabecera y el cuerpo flexibles solo existen mientras el modal está abierto.

## 9. Identidad de la PWA fijada en la raíz

- **Decisión:** `manifest.json` declara `id: "./"` aunque `start_url` sea `./index.html`.
- **Por qué:** sin `id`, la identidad de la app instalada deriva de `start_url` y cambiaría si se decide apuntar a la raíz; fijarla en la raíz de la subruta mantiene una sola identidad y evita instalaciones duplicadas.
- **Evidencia:** `manifest.json` (`id`, `start_url`, `scope`); sección PWA de `docs/ARQUITECTURA.md`.
- **Señal anti-regresión:** no borrar `id` ni cambiarlo a `./index.html` sin decisión formal; mantenerlo relativo para que funcione en la subruta de GitHub Pages.

## 10. Selector de los iconos invertidos en modo claro

- **Decisión:** las reglas que invierten en modo claro los iconos `<img>` con blanco fijo se escriben contra `html:not(.dark)`, no contra `body:not(.dark)`: `.settings-icon` del modal, los iconos del menú lateral (`.sidebar-item img`, `.sidebar-expand img`, `.sidebar-header .btn-close img`) y los de las tarjetas de Programas (`.programa-card__icono`). En alto contraste (`forced-colors: active`) la inversión sigue a `prefers-color-scheme` y no al modo del sitio.
- **Por qué:** el modo se pre-pinta en `<html>` (`scripts/theme-init.js`); con `body:not(.dark)` habría una ventana entre el primer pintado y `DOMContentLoaded` en la que el icono aparecería invertido en modo oscuro. En alto contraste, el navegador pone el fondo de sus propios colores, sin mirar el modo del sitio: si la inversión siguiera al modo, saldrían iconos negros sobre negro o blancos sobre blanco.
- **Evidencia:** `stylesheets/base.css` (reglas `html:not(.dark) .modal-dialog .settings .settings-icon` y `html:not(.dark) .sidebar-item img`, y los dos bloques `@media (forced-colors: active) and (prefers-color-scheme: …)` que las siguen); `pages/my-programs/programas.css` (las mismas tres reglas para `.programa-card__icono`).
- **Señal anti-regresión:** no cambiar el selector al `<body>` para «unificar» con el resto del modal o del menú; un icono nuevo del chrome con blanco fijo sigue la misma regla y se añade a los dos bloques de alto contraste. El icono de `.btn-settings` no se invierte con el modo, porque va sobre el fondo de acento del botón; solo en alto contraste claro, donde ese fondo desaparece.

## 11. Texto de fallback dentro de los canvas

- **Decisión:** los `<canvas>` estáticos de juegos, pizarra y DJ llevan texto hijo visible para cuando el navegador no soporta Canvas; los cinco visualizadores de DJ añaden `role="img"` y `aria-label`.
- **Por qué:** es contenido alternativo y nombre accesible, no un comentario. La regla que prohíbe comentarios en el código no alcanza a este texto visible.
- **Evidencia:** `pages/my-games/<slug>/index.html`, `pages/my-programs/pizarra-dibujo/index.html` y `pages/my-programs/dj/index.html`.
- **Señal anti-regresión:** no vaciar los canvas «para limpiar código» ni quitar `role="img"`/`aria-label` a los visualizadores de DJ.

## 12. Excepción SEO de las páginas de juegos y herramientas

- **Decisión:** las páginas de juegos y herramientas (`pages/my-games/<slug>/index.html` y `pages/my-programs/<slug>/index.html`, incluida `dj/index.html`) no incluyen `<meta name="keywords">`; sí lo incluyen la portada, las tres grillas y los artículos en ambas versiones.
- **Por qué:** los juegos son autocontenidos y no se editan para adaptarlos al portafolio (invariante 4), y su manifiesto no tiene campo `keywords`; el manifiesto de herramientas no se replica en cada herramienta para no duplicar estado.
- **Evidencia:** `docs/CONVENCIONES.md` («Estilo de código», convención SEO), `pages/my-games/AGENTS.md` y `pages/my-programs/AGENTS.md`.
- **Señal anti-regresión:** no añadir `<meta name="keywords">` a esas páginas «por completar SEO»; sí mantenerlo en artículos ES/EN con el valor de `articulos.json`.

## 13. Reglas internas de los juegos

- **Decisión:** los comportamientos internos de cada juego que el código no explica (unidades, orden de pasos, formatos de datos, leyendas de niveles) se documentan solo en las «Notas de implementación» de su `pages/my-games/<slug>/README-juego.md`.
- **Evidencia:** `docs/CONVENCIONES.md` («Dónde se escribe una decisión»); `pages/my-games/README.md` (lista de comprobación de un juego nuevo).
- **Señal anti-regresión:** leer las «Notas de implementación» del juego antes de tocar su código; no copiar esas notas a este archivo.

## 14. El service worker valida contra el servidor

- **Decisión:** las tres peticiones de red del service worker (precarga en `install`, navegaciones network-first y revalidación stale-while-revalidate de assets) llevan `cache: 'no-cache'`.
- **Por qué:** con el modo por defecto, `cache.add(url)` y `fetch(request)` aceptan una copia de la caché HTTP del navegador que este dé por fresca (`max-age=600` en GitHub Pages; heurística de días con `python3 -m http.server`, que no envía `Cache-Control`). Así, subir `CACHE_NAME` puede precargar archivos antiguos, y la revalidación vuelve a guardar la copia antigua encima de la buena, lo que mezcla versiones de archivos que deben llegar juntos (p. ej. `scripts/theme-init.js` y `scripts/utils/themeColors.js`). `no-cache` hace una petición condicional: si el `ETag` del archivo es el mismo, el servidor responde 304 sin mandarlo. En GitHub Pages cada publicación cambia el `ETag` de todos los archivos, así que la primera petición después de publicar los baja enteros aunque no hayan cambiado.
- **Evidencia:** `service-worker.js` (`guardar()`: `new Request(url, { cache: 'no-cache' })`; `fetch`: `fetch(request, { cache: 'no-cache' })` en las dos ramas); viñeta «PWA» de `docs/ARQUITECTURA.md`.
- **Señal anti-regresión:** no volver a `cache.add(url)` ni a `fetch(request)` sin modo de caché; no cambiar a `cache: 'reload'`, que baja cada archivo entero en todas las peticiones, aunque no haya una publicación nueva.

## 15. Lenguaje visual del sitio

- **Decisión:** el chrome compartido (barra, cajón lateral, modal, botones, buscador, aviso flotante y pie), la portada, las tres grillas y el interior de artículos y herramientas siguen un lenguaje visual sereno inspirado en claude.ai: superficies planas, radios amplios, títulos serif y espacio generoso. Solo se toma el lenguaje: nada de su logotipo, nombres, fuentes ni marca. Usa únicamente la paleta de `:root` de `stylesheets/base.css`, a través de las variables semánticas, para que el modo, el acento y el fondo de página que el usuario elige en Configuración sigan funcionando en todos los componentes. Los neutros son cálidos (marfil en claro, tinta cálida en oscuro) y el acento inicial es el naranja; quien ya eligió un acento conserva el suyo. En los artículos manda la lectura: ancho `--content-list`, interlineado amplio y tablas, código y diagramas que se deslizan dentro de su caja. En las herramientas mandan los controles: una acción principal, las demás neutras, y zonas táctiles de 44 px. Los espacios, radios y tamaños salen de las variables de `base.css`. Un color fijo solo se admite cuando no es interfaz: el lienzo de la pizarra, los colores de prueba del revisor de pantalla y lo que se imprime o se exporta. Los juegos y la DJ quedan fuera: tienen su propio estilo.
- **Por qué:** la inspiración no da derecho a la identidad de otra marca, y un color fuera de la paleta no responde al modo ni al acento elegidos.
- **Evidencia:** `stylesheets/base.css` (`--font-serif`, `--radius-card`, `--radius-dialog`, `--accent-text`); `docs/ARQUITECTURA.md` («Tipografía», «Tarjetas», «Modal», «Barra y menú lateral»).
- **Señal anti-regresión:** no añadir logotipos, nombres, fuentes ni recursos de marca de claude.ai; no introducir colores fuera de la paleta de `:root` ni volver a neutros azulados; no reescribir el acento guardado al cambiar el inicial; no extender este lenguaje a los juegos (invariantes 4 y 5) ni a la DJ (invariante 2); no escribir en un artículo o una herramienta medidas o colores de interfaz fuera de las variables.

## 16. Juegos WebGL 2 de varios archivos

- **Decisión:** `neon-breach` y `neon-overdrive` son juegos 3D en WebGL 2 sin librerías y se exceptúan del canon de los juegos Canvas 2D (invariantes 3, 4 y 5):
  - Reparten el juego en varios archivos de su carpeta: `index.html`, `juego.css`, módulos ES en `js/`, `cover.jpg` y los modelos `.glb` y `.json` de `mundos/` (Neon Breach) o `modelos/` (Neon Overdrive).
  - El `<canvas id="juego">` solo dibuja la escena. La interfaz (botón ❚❚, mandos táctiles, garaje de Neon Overdrive y menú `<dialog class="menu" id="menu">`) está en el DOM, con la paleta propia de `juego.css`; no usan `createShell`, `<dialog id="options">` ni `.scanlines`.
  - No tienen récord ni clave `<slug>_best_v1`: en `localStorage` leen y escriben el volumen común, `juegos_volumen_v1` (invariante 19), y Neon Goal también su liga, `neon-goal_liga_v1`.
  - Llevan el bloque `createAudio` de la plantilla en su `index.html`, y las barras de volumen en `#menu`. Los sonidos continuos (lluvia, motor, público) están en `js/sonido.js`.
  - Comparten el lector de modelos `scripts/utils/glb.js`, que `js/juego.js` y `js/motor.js` importan con `'../../../../scripts/utils/glb.js'`.
  - Todos sus archivos salvo `README-juego.md`, `.glb` incluidos (unos 21 MB), están en `PRECACHE_URLS`.
  - Cumplen el resto de reglas de los juegos: no cargan el chrome del portafolio ni recursos externos, el canvas lleva `aria-label` y texto de fallback (invariante 11), no llevan `<meta name="keywords">` (invariante 12) y sus reglas internas van en las «Notas de implementación» de su `README-juego.md` (invariante 13).
  - `neon-goal`, también en WebGL 2, sigue estas reglas con una diferencia: crea sus modelos por código, así que de `glb.js` solo usa `multiply()`.
- **Por qué:** decisión del desarrollador. Los modelos de Blender son `.glb` binarios que no se embeben en un único `index.html`, y `createShell` dibuja con el contexto 2D del canvas, que no puede convivir con un contexto WebGL 2 en el mismo `<canvas>`.
- **Evidencia:** `pages/my-games/neon-breach/` y `pages/my-games/neon-overdrive/` (`index.html`, `js/juego.js`, `js/motor.js` y la sección «Archivos» de su `README-juego.md`); `scripts/utils/glb.js` (tabla «Utilidades» de `docs/ARQUITECTURA.md`); `service-worker.js` (`PRECACHE_URLS`); `pages/my-games/_template/index.html` (`createShell`, `getContext('2d')`).
- **Señal anti-regresión:** no fusionar estos juegos en un único `index.html` ni añadirles `createShell`, `#options` o `.scanlines`; un juego Canvas 2D nuevo sigue el canon (invariante 5). Un archivo nuevo en `js/`, `mundos/` o `modelos/` se añade a `PRECACHE_URLS`. Un cambio en `scripts/utils/glb.js` se prueba en los tres juegos. No crear una sección ni una grilla aparte para los juegos 3D: van en `pages/my-games/<slug>/` y en `pages/my-games/data/juegos.json`, junto a los Canvas 2D.

## 17. La instalación del service worker falla si la precarga queda incompleta

- **Decisión:** si una URL de `PRECACHE_URLS` no se puede descargar o guardar, `install` termina con error y el service worker nuevo no se activa. Antes se reintenta hasta dos veces, tras 1 s y 3 s, si falla la red o el servidor responde 429 o 500 y superiores. Solo se toleran las respuestas 404 y 410, con un aviso en consola y sin reintentos.
- **Por qué:** al activarse, el service worker borra la caché anterior. Si la nueva quedó incompleta por un corte, quien tenía el sitio para usar sin conexión lo pierde. Con el error, sigue la versión anterior entera y el navegador repite la instalación en otra visita. El 404 se tolera porque repetirla no lo arregla: un solo archivo mal escrito en la lista impediría actualizar a todos. Los reintentos evitan que un fallo pasajero de un solo archivo deje la visita sin copia. La falta de espacio no se reintenta: volvería a bajar gran parte del sitio para fallar igual.
- **Evidencia:** `service-worker.js` (`guardar()`, `precargar()`, `ESPERAS_REINTENTO` y las escuchas `install` y `activate`).
- **Señal anti-regresión:** no quitar el `throw` de `install` ni volver a avisar solo en consola; no cambiar `guardar()` por `cache.add()`, que no distingue un 404 de un 503.

## 18. La portada no muestra proyectos externos

- **Decisión:** ni la portada ni el menú tienen una sección «Proyectos», y no muestran ni enlazan proyectos del autor alojados fuera de este sitio. Sí se nombran las tecnologías que conoce, y se enlazan los sitios de sus trabajos y estudios y sus perfiles de GitHub y LinkedIn.
- **Por qué:** el autor rehace sus proyectos dentro de este sitio, en Juegos y Programas. Es una decisión suya, no un hueco por completar.
- **Evidencia:** `index.html` (`#experiencia`, `#estudios` y `#sidebar-secciones`); `scripts/controllers/home/fnHome.js` (`GridWorkExperience`, `GridEducation`).
- **Señal anti-regresión:** no añadir a la portada ni al menú una sección «Proyectos» ni tarjetas de proyectos externos.

## 19. El volumen es común a los juegos

- **Decisión:** todos los juegos llevan `createAudio` y comparten una sola clave, `juegos_volumen_v1`, con el volumen de la música y el de los efectos, de 0 a 10. Empieza en 4 y 7. La música y los efectos se generan con Web Audio, sin archivos de audio, y cada juego tiene su propia melodía.
- **Por qué:** decisión del desarrollador: el visitante ajusta el volumen una vez y vale en todos. Un archivo de audio necesitaría licencia y pesaría en la precarga, que baja el sitio entero al abrir cualquier página.
- **Evidencia:** `pages/my-games/_template/index.html` (`createAudio`, `KEY`); `docs/ARQUITECTURA.md` («Inventario de claves de `localStorage`»); `pages/my-games/README.md` («Audio»).
- **Señal anti-regresión:** no crear una clave de volumen o de silencio por juego ni añadir archivos de audio. Un cambio en `createAudio` se hace en la plantilla y se copia a los juegos que lo usan.
