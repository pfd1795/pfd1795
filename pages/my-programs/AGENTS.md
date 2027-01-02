# AGENTS.md — `pages/my-programs/`

Reglas locales para agentes que trabajan en la sección Programas. Complementa el
[`AGENTS.md`](../../AGENTS.md) raíz (arquitectura general, estilo de código y convenciones).

## Qué es esta carpeta

- `index.html`: índice de la sección con buscador y la grilla de programas; se renderiza
  desde [`data/herramientas.json`](./data/herramientas.json) con
  `scripts/controllers/programas/` (se monta en `main.js` solo si existe `.programas-grid`).
- `programas.css`: estilos específicos de la sección (tarjetas `.programa-card*`, botón neutro
  `.programa-boton`, barra `.programa-rango`, casilla `.programa-casilla`, acento
  `--prog-accent`, rojo de los errores `--prog-error`, verde de los avisos de éxito
  `--prog-exito` y enlaces de los párrafos que están directamente en una sección, con el acento y
  subrayados; no alcanza al documento del editor ni a los mensajes del conector).
- `<slug>/`: una carpeta por herramienta publicada
  (`comprobador-huellas`, `conector-remoto`, `convertidor-de-unidades`, `convertidor-imagenes`,
  `dj`, `editor-text`, `escaner-dispositivos`, `formateador-json`, `generador-codigo-qr`, `generador-favicons`,
  `generador-paletas`, `pizarra-dibujo`, `revisor-pantalla`, `validador-de-yaml`), con un único
  `index.html` que carga el chrome compartido, sin recursos de otros dominios. **Excepción
  aprobada por el usuario:** `conector-remoto` consulta el servidor STUN de Cloudflare. No
  replicarla en otra herramienta sin su aprobación.
  Cargan `../../../stylesheets/base.css` + `../programas.css`,
  `../../../scripts/main.js` y `../../../scripts/theme-init.js`, con sidebar y modal de Configuración
  completos. **Excepción documentada:** `dj/index.html` es una estación de música autocontenida
  con tema y estilos propios (`dj.css`, `dj.js`); no carga el chrome compartido, usa su propio
  favicon inline y registra el service worker desde `dj.js`. No replicar esta excepción
  en herramientas nuevas.
  Las páginas de herramientas, incluida `dj/index.html`, no incluyen `<meta name="keywords">`;
  la convención SEO de [`docs/CONVENCIONES.md`](../../docs/CONVENCIONES.md#estilo-de-código) las exceptúa.
- `data/herramientas.json`: manifiesto de la grilla (`version` + `items`, como `juegos.json`,
  más un array `categories`; las entradas llevan `icon` y `technologies`).

La pizarra de dibujo y los cinco visualizadores de DJ incluyen texto de fallback dentro de
`<canvas>`; los de DJ llevan además `role="img"` y `aria-label` descriptivo.

El pre-pintado del tema y el buscador son **compartidos**: `scripts/theme-init.js` y
`scripts/buscador.js` (configurado por `data-attributes` del input `#buscador`); esta carpeta
no tiene copias propias.

## Reglas para agentes

1. **Contenido solo en español**: los títulos, descripciones, categorías y tecnologías de las
   tarjetas no se traducen; la interfaz compartida (barra, sidebar, modal) sí cambia ES/EN,
   incluido el buscador (`aria-label`, placeholder y `#sin-resultados`).
   Las cadenas de UI generadas en la grilla (`openTool` y `comingSoon`)
   se toman de `translations.page[lang]`.
2. **Pre-pintado obligatorio**: toda página nueva debe cargar `scripts/theme-init.js` en el
   `<head>` antes de pintar (`../../scripts/` desde esta carpeta, `../../../scripts/` desde
   `<slug>/`), salvo las excepciones documentadas anteriores (`dj/index.html`), que
   gestionan su propio tema. Es el único script de pre-pintado del sitio: si se añade o cambia una
   clave de tema, actualizar `theme-init.js` y `scripts/utils/storage.js` a la vez (inventario
   en el [`ARQUITECTURA.md`](../../docs/ARQUITECTURA.md#inventario-de-claves-de-localstorage)).
3. **Chrome compartido, no copiado**: las páginas cargan `../../stylesheets/base.css` +
   `programas.css` (`../../../…` y `../programas.css` desde `<slug>/`), el sidebar con
   rutas ajustadas (`../../index.html#seccion` desde esta carpeta, `../../../index.html#seccion`
   desde `<slug>/`) y `../../scripts/main.js` como módulo, para reutilizar el modal de
   Configuración del portafolio.
4. **Nombres heredados en español**: las clases de esta carpeta (`buscador__campo`,
   `programa-card`, `categoria`) conservan español y BEM-like; no renombrar por
   consistencia con `controllers/` (que usa inglés) ni sin motivo real. El chrome de la
   grilla (contenedor, encabezado, categorías, listas y «Volver») se toma de `base.css`;
   `programas.css` conserva la tipografía básica de `main`, las tarjetas y el acento
   adaptativo `--prog-accent`.
5. **Rutas relativas**: despliegue en subruta de GitHub Pages; ninguna ruta absoluta
   (`/images/…`, `/stylesheets/…`).
6. **Buscador**: el `scripts/buscador.js` compartido opera solo si existe
   `#buscador`; esta página lo configura con `data-buscador-tarjetas=".programa-card"` y
   su texto de placeholder. Filtra por término, oculta categorías vacías y usa
   `#sin-resultados`. Los textos viven en
   `translations.page[lang]` (claves `searchPrograms*`) y se actualizan con el evento
   `site:languagechange`.
7. **Tarjetas**: todas las tarjetas muestran el icono del campo `icon` del manifiesto (con
   `code.svg` como respaldo) a la izquierda del título, dentro de `.programa-card__cabecera` con
   `.programa-card__icono`; es decorativo (`alt=""`). La descripción se muestra siempre; las herramientas `wip` añaden
   `.programa-card__estado` con la etiqueta traducida `comingSoon`. Al implementar una, cambiar su
   entrada a `status: "published"`: la tarjeta cambia esa etiqueta por el botón `openTool`, que
   navega en la misma pestaña (estilo `.programa-card__abrir`), sin `target="_blank"`. La
   categoría, las palabras clave y las tecnologías no se renderizan: quedan en `data-categoria`
   (id de la categoría) y `data-claves` (`keywords` + `technologies`) para el buscador.
8. **Botones**: cada herramienta lleva un solo botón principal a la vista (`.btn`) y los demás con
   `.programa-boton`, que ya trae los 44 px, `width: auto`, el estado pulsado (`aria-pressed`) y el
   desactivado. No escribir otro botón neutro en una herramienta. Las barras deslizantes llevan
   `.programa-rango` y las casillas van dentro de un `<label class="programa-casilla">`, para que
   el texto también se pulse: traen los 44 px y el acento que se distingue en los dos modos. Los
   avisos de error van en `--prog-error` y los de éxito en `--prog-exito`: como texto,
   `--red-normal` queda por debajo de 4,5:1 en modo oscuro y `--green-normal`, en claro.
9. **Herramienta nueva**: crear `<slug>/index.html` (kebab-case, un único archivo con el
   chrome compartido de las reglas 2 y 3, sin recursos de otros dominios) y añadir su entrada
   a `data/herramientas.json` con `status: "published"` solo si está probada.
10. **Sin firmas de IA**: una tarjeta no incluye marcas de agua, comentarios-firma,
   nombres de modelos de IA, código ni recursos propios de un agente. La única firma
   admitida está en el footer de la portada (`../../index.html`), según la regla del
   [`AGENTS.md` raíz](../../AGENTS.md#firma-de-agentes-ia-en-el-footer).

## Decisiones no deducibles del código

- `comprobador-huellas/index.html`: el SHA-256 está escrito en la página porque `crypto.subtle.digest()` pide el archivo entero en memoria y no sirve para una ISO. `calcular()` se ejecuta en un Worker creado con su propio texto (`Blob`), para que cada herramienta siga siendo un único archivo: no puede usar nada de fuera de la función. Lee trozos de 4 MiB y pide el siguiente mientras procesa el actual. Desenrollar las 64 rondas a mano se midió y es más lento.
- `comprobador-huellas/index.html`: solo dice «Coincide» con la huella calculada del archivo que está elegido. Cambiar de archivo, cancelar o un fallo de lectura la borran (`olvidar()`), y se descartan los mensajes de un Worker que ya no es el actual. Una huella mal pegada, de otro tipo o una lista que no nombra el archivo son un aviso, nunca «No coincide».
- `conector-remoto/index.html`: une dos navegadores por WebRTC sin servidor de encuentro: las personas se pasan una invitación y una respuesta. Los dos lados hacen de oferente (`createDataChannel` con `negotiated: true`) y cada uno arma la descripción del otro como respuesta (`conectarCon()`). No volver al intercambio normal de oferta y respuesta: quien responde empieza a buscar enseguida y Firefox da la conexión por fallida a los 7 s, antes de que una persona alcance a pegar el código. Por lo mismo, `probar()` repite las direcciones cada 3 s con otra prioridad: sin eso, Firefox también falla. Quien invita es siempre el cliente DTLS (`setup:passive` para el otro), porque es el último en empezar.
- `conector-remoto/index.html`: el número de seis cifras detecta a quien cambie los códigos por el camino. La invitación lleva solo el resumen de un valor al azar y el valor se revela con el canal abierto (mensaje `clave`); sin ese paso, un intermediario podría probar claves hasta que los números coincidan. No mostrar ni aceptar mensajes de texto antes de que los dos confirmen.
- `conector-remoto/index.html`: no se consulta ningún servidor hasta pulsar «Crear invitación» o «Aceptar», y el aviso sobre la dirección IP va antes de esos botones. Los códigos contienen direcciones IP: `leerDireccion()` los quita de la barra y no se guardan en `localStorage`. Todo código recibido pasa por `leerCodigo()`, que valida cada campo antes de escribirlo en la descripción de la conexión.
- `conector-remoto/index.html`: `dibujarQr()` repite el algoritmo de `generador-codigo-qr` con la corrección L, porque cada herramienta es un único archivo. El blanco y negro del QR son fijos para que las cámaras lo lean en los dos modos.
- `generador-paletas/index.html`: los degradados se dibujan después de insertar los artículos en el DOM; un canvas desmontado mide 0 y `dibujarDegradado()` retorna sin pintar.
- `escaner-dispositivos/index.html`: cada módulo envuelve sus manejadores para que una API ausente no rompa la herramienta ni escriba errores en consola. El overlay de la prueba de color es único y se reutiliza. Cada recurso (cámara, micrófono, GPS, linterna, giroscopio, acelerómetro, NFC y sensores experimentales) se registra en `ESTADO.handles` nada más obtenerlo (el `AudioContext` del VU incluido) y su función de detención incrementa su contador en `ESTADO.turnos`: toda activación la llama antes de pedir el recurso, y toda respuesta asíncrona cuyo turno ya no coincide se descarta deteniendo lo recibido. Un recurso nuevo debe seguir ese patrón y entrar en `LIBERAR`, que usan «Reiniciar», `pagehide` y la reconstrucción de la tarjeta del módulo (solo el de esa tarjeta). El estado del micrófono se informa como máximo cada 600 ms.
- `editor-text/index.html`: `sanitizarHTML()` reconstruye por lista blanca (etiquetas, atributos, estilos y protocolos) el HTML importado y el autoguardado recuperado, y devuelve un `DocumentFragment` que se inserta con `replaceChildren()`. No volver a filtrar por lista negra ni asignar su resultado con `innerHTML` (reinterpretar el texto reabre la inyección). Solo conserva imágenes `data:` rasterizadas; las remotas se descartan para que abrir un archivo no contacte servidores externos. Una función de formato nueva debe añadir sus etiquetas o estilos a la lista, o se pierden al recargar.
- `editor-text/index.html`: cada línea de un `.txt` abierto es un `<div style="white-space: pre-wrap">` (con `<br>` si está vacía), no un `<p>`: así se conservan los espacios e `innerText` no duplica los saltos de línea. `textoPlano()` cambia temporalmente el `<br>` de los bloques vacíos por un carácter de ancho cero, porque `innerText` los cuenta como dos líneas. `abrirArchivo()` quita el salto de línea final del `.txt` y `guardarTXT()` añade siempre uno (salvo con el documento vacío). No cambiarlo por «añadirlo solo si falta»: `textoPlano()` devuelve `a\n` para un archivo `a\n\n`, y se perdería la línea vacía final. Abrir un archivo sobre un documento con contenido pide confirmación en la propia página (`solicitarApertura()`).
- `editor-text/index.html`: `prepararLista()` pasa los `<p>` a `<div>` antes de crear una lista (un `<ul>` dentro de `<p>` se reanaliza como párrafos vacíos). Usa `formatBlock` para que siga entrando en deshacer; no sustituirlo por mover nodos a mano. Al poner o quitar una lista, Chrome deja el cursor al principio de la línea y cambia los nodos de texto: `recordarLugar()` lo repone contando las letras que tiene delante. No contar los espacios de todo el documento: Chrome quita los saltos de línea entre bloques y el lugar se corre. Si el cursor está en un nodo que solo tiene espacios, como el que queda tras una negrita, se cuentan solo los que hay desde la última letra de la misma línea. Sin selección, el navegador marca el tamaño elegido al escribir (`<font size="7">` o `<span>` `xxx-large`) y `convertirTamano()` lo traduce a píxeles, sin tocar las marcas que ya existían.
- `editor-text/index.html`: al unir, reemplazar, pegar o soltar texto, Chrome escribe en el documento el color y el fondo que se ven en pantalla, y en el `.html` guardado, de fondo blanco, el texto del modo oscuro no se lee. Por eso `beforeinput` aparta los colores de la interfaz (`--neutro`), también el del propio lienzo, del que lo toma el texto suelto que no está en ningún párrafo, y cambia el fondo por `MARCA_FONDO`, porque Chrome también lo escribe al unir con un bloque resaltado; el texto unido queda con ese resaltado, como en Firefox. Al copiar, cortar o arrastrar se cambian los dos, por `MARCA_TEXTO` y `MARCA_FONDO`. `quitarMarcas()` borra las marcas tras cada cambio. Los botones de la barra pasan por `ejecutar()`, que también usa las marcas: con `--neutro`, centrar la primera línea sigue escribiendo el color. Lo que está dentro de un texto con color elegido lo hereda y no recibe la marca: si la recibe, una negrita o una cursiva pierde ese color. Se reponen con `requestAnimationFrame`, antes de dibujar: con `setTimeout`, copiar en modo oscuro da un destello blanco. La opacidad 0,996 las distingue de cualquier color que se pueda elegir en la barra. No borrar en su lugar los colores iguales a los del tema: podría ser uno elegido, y lo copiado en un modo se puede pegar en el otro. Con el cursor sin selección, escribir no aparta los colores, porque en documentos grandes duplica el tiempo de cada tecla.
- `revisor-pantalla/index.html`: los textos no prometen reparar un píxel muerto, una línea ni una mancha, porque son daños físicos; solo el píxel atascado tiene tratamiento, sin garantía. El parpadeo puede provocar crisis en personas con epilepsia fotosensible: se mantienen el aviso que hay que aceptar, el recuadro de 80 px, el inicio manual y «Parar» y «Salir» siempre a la vista (la barra cambia de lado si el recuadro se acerca). No ampliar el recuadro ni hacer parpadear la pantalla entera. Cada punto del recuadro cambia por su cuenta: el píxel tratado recibe el mismo cambio y el conjunto parpadea menos que un color liso.
- `revisor-pantalla/index.html`: las dos capas son `<div role="dialog">` hijos directos de `<body>`, no `<dialog>`, porque `requestFullscreen()` rechaza ese elemento; `abrirCapa()` deja `inert` el resto de la página. A pantalla completa el navegador se queda con la tecla Escape, así que la salida se detecta con `fullscreenchange`. No quitar el `touchstart` cancelado de la capa de tratamiento: sin él, tras un arrastre rápido con el dedo Chrome descarta el toque siguiente, que puede ser «Parar». El foco vuelve al botón de origen cuando termina `exitFullscreen()` (`salirDeCompleta()`): no enfocarlo antes, porque a pantalla completa `focus()` sobre ese botón no tiene efecto. El resultado y el botón «Colocar el recuadro» se ajustan al formulario en `pageshow`: al volver con «Atrás», el navegador repone las respuestas sin lanzar `change`.
- `dj.js`: todo proyecto externo (importado, guardado en IndexedDB o autoguardado) pasa por `mergeState()`, que reconstruye el estado campo a campo y acota cada número al rango de su control. Un campo nuevo en `defaultState()` debe añadirse a `mergeState()` (con su rango) o se pierde al cargar; si cambia el rango de un control, cambiar también el de `*_RANGES`. Si el render falla, `applyProject()` restaura el proyecto anterior y el arranque descarta el autoguardado.
- `dj.js`: todo manejador que cambie `state` debe llamar a `saveSoon()`; `saveNow()` guarda de inmediato en `pagehide` y al ocultarse la pestaña. No volver a depender de `beforeunload`, poco fiable en móvil. `saveNow()`/`loadAutosave()` usan la clave única `nexus-gs-autosave`; `saveNow()` solo escribe si el estado difiere de lo último cargado o guardado en esa pestaña (`lastSaved`), para que una pestaña sin cambios no pise lo guardado por otra. No usar claves por pestaña: la sesión no se restauraría al reabrir.
- `dj.js`: proyecto nuevo, abrir, importar, demo, vaciar y borrar proyectos, grabaciones o muestras piden `confirm()` antes; una acción nueva que reemplace o borre trabajo debe hacer lo mismo. No lo piden el borrado de automatización, los botones «Reset» ni el clic derecho o el modo «Borrar pad» sobre un pad.
- `dj.js`: el almacén `samples` de IndexedDB refleja las muestras del proyecto actual. `applyProject()` lo reemplaza en una sola transacción (`db.replaceAll()`) solo después de que el render termine bien; no volver a escribir muestra a muestra durante la carga. Un proyecto sin lista `samples` conserva las actuales.
- `dj/index.html` usa solo el manifiesto del sitio (`../../../manifest.json`). Eliminado: el segundo manifiesto `data:` de `dj.js`; no reintroducirlo (el navegador usa el primer `rel=manifest`).

## Verificación local

Ver el procedimiento general en [`docs/VERIFICACION.md`](../../docs/VERIFICACION.md#verificación-manual).
Específico de esta carpeta, tras cualquier cambio:

1. `python3 -m http.server 8000 --bind 127.0.0.1` desde la raíz del repositorio y abrir
   `http://localhost:8000/pages/my-programs/`.
2. El tema (modo, acento, fondo, escala) se pinta sin parpadeo y coincide con el del portafolio.
3. El modal de Configuración funciona desde el footer del sidebar y persiste los cambios.
4. La grilla renderiza desde `data/herramientas.json`: 14 herramientas publicadas + 5
   "Próximamente", agrupadas en las categorías del manifiesto.
5. El buscador filtra por término, tecnología y categoría (aunque esas etiquetas no se muestren
   en la tarjeta), oculta las categorías vacías y muestra/oculta `#sin-resultados`.
6. Las 14 herramientas publicadas abren en la misma pestaña, cargan sin errores de consola y
   «Atrás» devuelve a la grilla.
7. Enlace "Programas" en el sidebar funciona desde portada, juegos, mis-estudios y artículos.
8. Al cambiar ES/EN desde el modal, las cadenas de UI generadas en JS se re-renderizan
   (`Abrir`/`Open` y `Próximamente`/`Coming soon`); las etiquetas del manifiesto siguen en español.
9. La pizarra y los cinco visualizadores de DJ conservan el texto de fallback dentro de
   `<canvas>`; los de DJ mantienen `role="img"` y `aria-label`.
