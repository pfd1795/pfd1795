> Nota de verificación (estado actual): todos los hallazgos de este informe se re-verificaron contra el código actual y están resueltos. No hay tareas abiertas derivadas de este informe. Tracker: `docs/informes/trabajo-pendiente.md` (vacío).

# Auditoría del código del proyecto

Alcance: HTML, CSS, JavaScript y manifiestos JSON del portafolio, incluidas las tres grillas,
las páginas de artículo y sus versiones en inglés, los juegos, las herramientas, la PWA y el
workflow de publicación. Método: lectura directa y búsquedas con `grep -n` antes de cada
afirmación; sitio servido con `python3 -m http.server 8000`; carga con Chrome headless de la
portada, las tres grillas, un artículo, un juego, una herramienta y la estación DJ; comprobación
de las URLs de los iconos inyectados desde JavaScript. No se han aplicado correcciones de código.

## Resultado global

- Conteos verificados contra los manifiestos y el sistema de archivos: 20 juegos publicados,
  42 artículos publicados con 42 versiones `index.en.html`, 11 herramientas publicadas y 5 `wip`.
- El precache de `service-worker.js` contiene 211 URLs, las mismas 211 que publica
  `.github/workflows/static.yml`; `CACHE_NAME` es `v62`.
- No hay rutas relativas ausentes, IDs duplicados por página, claves de traducción huérfanas,
  `target="_blank"` en las grillas ni errores de sintaxis en los archivos JavaScript revisados.
- Las 20 claves de récord de los juegos siguen el patrón `<slug>_best_v1`.
- La carga por HTTP con Chrome headless no mostró excepciones JavaScript en las páginas
  muestreadas.

## Hallazgos

### `ICONS_URL` termina sin barra y todos los iconos inyectados dan 404

- **Ubicación:** `scripts/utils/assets.js:10`.
- **Evidencia:** `new URL('../../assets/icons', import.meta.url).href` devuelve una URL sin barra
  final. Los consumidores concatenan directamente el nombre de archivo:
  `scripts/controllers/juegos/fnJuegos.js:60`, `scripts/controllers/home/fnHome.js:217`,
  `scripts/controllers/programas/fnProgramas.js:48`,
  `scripts/controllers/settings/settings.controller.js:93,102,110,119,127,135,143` y
  `scripts/controllers/sidebar/fnThemeMode.js:29`. Por HTTP, `/assets/iconsarrow_right.svg`
  responde 404 y `/assets/icons/arrow_right.svg` responde 200.
- **Impacto:** flecha rota en las tarjetas de juegos y proyectos, icono roto en las tarjetas de
  programas, modal de Configuración sin iconos y botón de modo sin icono, con peticiones fallidas.
- **Corrección sugerida:** añadir la barra final en `new URL('../../assets/icons/', import.meta.url).href`.
  Los consumidores no necesitan cambios.

### El respaldo del scrollspy se ejecuta junto con `IntersectionObserver`

- **Ubicación:** `scripts/controllers/sidebar/fnSectionNav.js:35-79`.
- **Evidencia:** el observador se crea en `:35-50`, pero el listener de `scroll` y
  `marcarPorPosicion()` se registran sin condición en `:52-79`. `setActive()` (`:16-33`) reescribe
  `.active`, `.has-active`, `.is-open` y `aria-expanded` en cada scroll.
- **Impacto:** los dos mecanismos compiten por el mismo estado; el cálculo por posición puede
  sobrescribir la decisión del observador y cerrar el submenú abierto por el usuario.
- **Corrección sugerida:** registrar el listener de `scroll` únicamente en la rama `else` de
  `if ("IntersectionObserver" in window)`.

### El contenido contraído del acordeón sigue expuesto a lectores de pantalla

- **Ubicación:** `scripts/controllers/home/fnHome.js:18-21,71-86,92-104`;
  `stylesheets/portada.css:229-239`.
- **Evidencia:** `collapseCard()` alterna clases y `aria-expanded`, pero el panel no recibe
  `hidden`, `aria-hidden` ni `inert`; el CSS solo aplica `grid-template-rows: 0fr` y
  `overflow: hidden`. La restauración tras cambiar de idioma (`:108-111`) tampoco ajusta esos
  atributos.
- **Impacto:** con `aria-expanded="false"` el contenido permanece en el árbol de accesibilidad,
  por lo que el estado anunciado no coincide con lo expuesto.
- **Corrección sugerida:** alternar `aria-hidden`/`inert` en `.card-work__details` al contraer,
  al expandir y al restaurar la tarjeta expandida después de un cambio de idioma.

### Los enlaces internos de las versiones en inglés apuntan a artículos en español

- **Ubicación:** 19 archivos `pages/my-studies/<slug>/index.en.html`.
- **Evidencia:** 51 enlaces hacia `../<slug>/index.html` cuyo destino sí tiene `index.en.html`:
  40 dentro de la sección `#ver-tambien` (p. ej.
  `pages/my-studies/antivirus-edr/index.en.html:255-258`,
  `pages/my-studies/respuesta-incidentes/index.en.html:266-271`) y 11 en el cuerpo del artículo
  (p. ej. `pages/my-studies/antivirus-edr/index.en.html:248`,
  `pages/my-studies/python/index.en.html:414`). La convención aplicable está en
  `pages/my-studies/AGENTS.md:74-76`.
- **Impacto:** un lector que sigue un enlace desde una versión en inglés cae en contenido en
  español aunque la traducción existe.
- **Corrección sugerida:** sustituir `../<slug>/index.html` por `../<slug>/index.en.html` en esos
  51 enlaces, conservando los fragmentos `#…`.

### Dos juegos del canon usan un marco de 560 px

- **Ubicación:** `pages/my-games/neon-card-match/index.html:22` y
  `pages/my-games/neon-dodge-arena/index.html:22`.
- **Evidencia:** ambos fijan `--game-max: 560px`. `pages/my-games/README.md:235-241` y
  `AGENTS.md:485-486` los incluyen entre los juegos con marco máximo de 900×900 px CSS.
- **Impacto:** el escenario visible es notablemente menor que el del resto del canon y la
  documentación contradice el código.
- **Corrección sugerida:** decidir un único criterio: elevar `--game-max` a `900px` y recalcular
  `--game-chrome`, o quitar ambos juegos de la lista del canon documentado.

### Cinco artículos rotulan su categoría de forma distinta al manifiesto

- **Ubicación:** artículos en español y en inglés de cinco slugs.
- **Evidencia:** `inteligencia-artificial/index.html:41` muestra «Fundamentos de computación»
  frente a `data/articulos.json:123` (`cat-ia` → «Inteligencia artificial»);
  `seguridad-web/index.html:41` y `criptografia/index.html:41` muestran «Seguridad» frente a
  `articulos.json:67` («Seguridad y ciberseguridad»);
  `editores-ides-depuracion/index.html:44` y `empaquetado-despliegue/index.html:44` muestran
  «Herramientas de desarrollo» frente a `articulos.json:73` («Herramientas»). Las mismas
  etiquetas divergen en los `index.en.html` correspondientes (p. ej.
  `seguridad-web/index.en.html:41`).
- **Impacto:** la grilla agrupa cada artículo bajo una categoría distinta de la que el propio
  artículo muestra.
- **Corrección sugerida:** alinear esas cinco etiquetas con `categories[].label` del manifiesto
  en ambas versiones.

### Los canvas no ofrecen contenido alternativo

- **Ubicación:** los 20 juegos, la pizarra de dibujo y la estación DJ.
- **Evidencia:** etiquetas `<canvas>` vacías, p. ej. `neon-snake/index.html:240`,
  `neon-maze/index.html:61` y `pizarra-dibujo/index.html:304`. Los cinco canvas de
  `dj/index.html:145-149` tampoco tienen `aria-label` ni `role`.
- **Impacto:** no hay mensaje de respaldo si el navegador no soporta Canvas o falla la obtención
  del contexto; los visualizadores de DJ carecen de nombre accesible.
- **Corrección sugerida:** añadir texto hijo a cada `<canvas>` y nombre accesible a los canvas de
  DJ, o marcarlos como decorativos con `aria-hidden="true"` cuando corresponda.

### El modal de Configuración muestra valores de `localStorage` sin normalizar

- **Ubicación:** `scripts/controllers/settings/settings.controller.js:74-86`.
- **Evidencia:** `buildSettingsContent()` usa `getThemeBackground()`, `getGradientDirection()` y
  `getPsychedelicSpeed()` directamente para marcar opciones y decidir `showDirection`/`showSpeed`.
  La aplicación de fondo normaliza esos valores en
  `scripts/controllers/sidebar/fnBackgroundTheme.js:51-68` y
  `scripts/utils/themeBackgrounds.js:144-147`.
- **Impacto:** con un valor almacenado inválido, el tema aplicado es el predeterminado, pero el
  modal marca ninguna opción y muestra u oculta filas de forma incoherente.
- **Corrección sugerida:** normalizar al construir el contenido del modal con los validadores y
  constantes `DEFAULT_*` existentes.

### El idioma no re-renderiza la grilla de artículos

- **Ubicación:** `scripts/controllers/sidebar/fnChangeLanguage.js:101-108` y
  `scripts/controllers/mis-estudios/fnMisEstudios.js:46-76`.
- **Evidencia:** `changeLanguage()` invoca `reloadHomeContent()`, `reloadGamesContent()` y
  `reloadProgramasContent()`, pero no hay una recarga equivalente para `.estudios-grid`.
  `Card()` toma la etiqueta `comingSoon` de `translations.page[lang]`.
- **Impacto:** latente: con cualquier entrada `wip` en `articulos.json`, al pasar a inglés el
  resto de la interfaz se traduce y «Próximamente» permanece en español.
- **Corrección sugerida:** exportar una función de recarga en `fnMisEstudios.js` e invocarla desde
  `changeLanguage()` dentro de la rama `rerender`.

### Metadatos `keywords` ausentes en las páginas internas

- **Ubicación:** 84 páginas de artículo y 32 subpáginas de juegos y herramientas.
- **Evidencia:** la convención HTML de `AGENTS.md:458` exige meta de descripción y palabras clave.
  Solo `pages/my-studies/index.html`, `pages/my-games/index.html` y
  `pages/my-programs/index.html` incluyen `<meta name="keywords">`; p. ej.
  `pages/my-studies/css/index.html:5-20` y `neon-snake/index.html` no la incluyen.
- **Impacto:** desviación respecto de la convención y pérdida de metadatos en las páginas
  indexables.
- **Corrección sugerida:** añadir la meta usando el campo `keywords` del manifiesto en artículos,
  o exceptuar explícitamente las páginas autocontenidas en la convención.

### CSS compartido duplicado y una regla sin uso

- **Ubicación:** `pages/my-games/juegos.css:14-43`, `pages/my-studies/mis-estudios.css:16-21,128-159,221-238,341`,
  `pages/my-programs/programas.css:14-19,50-86,154-171` y `stylesheets/base.css:443,453,463-465`.
- **Evidencia:** el bloque `.encabezado` aparece idéntico en las tres hojas de sección, incluido
  su `@media (max-width: 767px)`. `.contenedor`, `.categoria`, las listas y tarjetas, y `.volver`
  se repiten con el único cambio de `--enc-accent`/`--prog-accent`. Dos hojas repiten
  `grid-template-columns: minmax(0,1fr)` y `width: 100%` ya presentes en `base.css`.
  `mis-estudios.css:341` define `main img` sin que ninguno de los 84 artículos contenga `<img>`
  dentro de `<main>`.
- **Impacto:** riesgo de divergencia entre secciones y una regla muerta que sugiere imágenes de
  contenido inexistentes.
- **Corrección sugerida:** mover el layout compartido a `base.css`, dejando en cada hoja solo el
  override de acento; eliminar las redefiniciones y la regla `main img`.

### Comentarios heredados en la enciclopedia

- **Ubicación:** `pages/my-studies/js/copiar.js:1-9,14-15,44,75`;
  `pages/my-studies/mis-estudios.css:1,3,6,7,345,347,370,425`;
  `pages/my-studies/http/index.html:94,98,102,109` e `index.en.html:94,98,102,109`.
- **Evidencia:** son comentarios heredados en HTML, CSS y JavaScript.
- **Impacto:** desviación respecto de la prohibición de comentarios en código.
- **Corrección sugerida:** retirar los comentarios de los archivos que se modifiquen, trasladando
  la información a `AGENTS.md` o `docs/`.

### Helpers de manifiesto triplicados

- **Ubicación:** `scripts/controllers/juegos/fnJuegos.js:6-37`,
  `scripts/controllers/mis-estudios/fnMisEstudios.js:20-44` y
  `scripts/controllers/programas/fnProgramas.js:6-30`.
- **Evidencia:** `esc`, `getText`, `SLUG_PATTERN` y la validación de entradas están copiados en
  los tres controladores.
- **Impacto:** cualquier corrección de escapado o validación debe aplicarse tres veces, con
  riesgo de divergencia entre grillas.
- **Corrección sugerida:** extraer `esc`, `getText`, `isValidSlug` y `filterValidItems` a
  `scripts/utils/manifest.js` e importarlos en los tres controladores.

### Foco, estado del modal y títulos de enlaces externos

- **Ubicación:** `scripts/utils/copyEmail.js:23-44`, `scripts/utils/dialog.js:6-15` e
  `index.html:214,216,218,227`.
- **Evidencia:** `fallbackCopy()` crea un `<textarea>`, lo selecciona y lo elimina sin restaurar
  el foco ni la selección previa. `OpenModalDialog()` llama a `setModalState(true)` solo dentro
  de `if (!dialog.open)`. Cuatro enlaces externos del footer carecen de `title`.
- **Impacto:** el usuario puede perder su selección y el foco al copiar el correo; si el diálogo
  se abre por otra vía, `<body>` conserva `.modal-closed`; las convenciones HTML de accesibilidad
  no se cumplen en esos enlaces.
- **Corrección sugerida:** guardar y restaurar `document.activeElement` y la selección en
  `finally`; mover `setModalState(true)` fuera del condicional; añadir `title` a los cuatro
  enlaces.

### Mejoras progresivas y convenciones pendientes

- **Ubicación:** `index.html:23`, `pages/my-games/index.html:23`,
  `pages/my-studies/index.html:26` y `manifest.json:10`.
- **Evidencia:** `theme-init.js` se carga antes de las hojas CSS en dos páginas y después en otras
  dos; `theme-color` es estático en las cuatro páginas con chrome compartido y en el manifiesto.
- **Impacto:** falta de uniformidad en el pre-pintado y cromo del navegador que no acompaña al
  tema.
- **Corrección sugerida:** uniformar el orden de `theme-init.js` y decidir si el `theme-color`
  debe seguir el tema activo.

## Comprobaciones sin hallazgo

- La paleta de arcoíris sigue duplicada en `utils/themeBackgrounds.js` y `theme-init.js`, según la
  invariante documentada.
- `pages/my-programs/dj/index.html` conserva su tema y su registro del Service Worker propios.
- No hay `target="_blank"` en las grillas de juegos ni de programas, ni enlaces al PDF del CV.
- Los slugs, las portadas `cover.jpg` y los iconos del manifiesto coinciden con los archivos
  reales: 20/20 juegos y 16/16 herramientas.
- Las comprobaciones de RAF en `dj.js`, de los chips de género con el campo vacío y de la
  reaplicación del idioma tras `localStorage.clear()` no mostraron fallos.

## Cierre

El informe entrega hallazgos, evidencia, impacto y correcciones propuestas. Los ítems accionables
se registran por separado en `docs/informes/trabajo-pendiente.md`. No se han modificado archivos
de código ni creado commits.
