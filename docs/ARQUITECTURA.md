# ARQUITECTURA.md - Estructura, módulos y arquitectura

Documentación para agentes. Complementa [`AGENTS.md`](../AGENTS.md), que contiene las reglas, y
[`CONVENCIONES.md`](./CONVENCIONES.md). Leer antes de modificar código. Las rutas entre comillas invertidas son relativas a la
raíz del repositorio.

## Estructura del Proyecto

```
├── README.md               # Introducción y ejecución para personas
├── AGENTS.md               # Reglas, menú y ficha del proyecto para agentes
├── CLAUDE.md               # Archivo de entrada para Claude Code; importa AGENTS.md
├── opencode.json           # Permisos de git para opencode
├── .claude/settings.json   # Permisos de git para Claude Code
├── docs/                   # Documentación organizada
│   ├── README.md           # Índice de la documentación
│   ├── ARQUITECTURA.md     # Estructura, módulos, manifiestos, claves y arquitectura
│   ├── CONVENCIONES.md     # Reglas técnicas, estilo de código y mantenimiento
│   ├── VERIFICACION.md     # Comprobación manual, áreas y qué revisar al auditar
│   ├── INVARIANTES.md      # Decisiones no deducibles
│   ├── LIMITACIONES.md     # Limitaciones verificadas
│   └── guias/              # Una guía por orden del menú o por tema
├── index.html              # Entrada principal (portada)
├── manifest.json           # Manifiesto de instalación PWA
├── service-worker.js       # Precaching y respuestas offline de la PWA
├── favicon.svg             # Icono del sitio (azul fijo: se distingue en pestañas claras y oscuras)
├── pages/                  # Secciones del sitio
│   ├── my-studies/         # Enciclopedia de informática (contenido educativo)
│   │   ├── AGENTS.md       # Reglas locales de la enciclopedia para agentes
│   │   ├── index.html      # Índice con buscador; grilla generada desde data/articulos.json
│   │   ├── mis-estudios.css # Estilos específicos de la enciclopedia
│   │   ├── <slug>/         # Un artículo por carpeta (index.html; index.en.html opcional)
│   │   ├── data/articulos.json # Manifiesto de la grilla de artículos
│   │   └── js/copiar.js    # Botón «Copiar» de los bloques de código (solo artículos)
│   ├── my-games/           # Grilla y juegos arcade (guía en pages/my-games/README.md)
│   │   ├── AGENTS.md       # Reglas locales de la grilla y los juegos para agentes
│   │   ├── index.html      # Grilla generada desde pages/my-games/data/juegos.json
│   │   ├── README.md       # Cómo agregar juegos
│   │   ├── juegos.css      # Estilos específicos de la grilla de juegos
│   │   ├── data/juegos.json # Manifiesto de la grilla de juegos
│   │   ├── _template/      # Plantilla base para juegos nuevos
│   │   └── <slug>/         # Un juego por carpeta (index.html + README-juego.md; los WebGL 2, en varios archivos)
│   └── my-programs/        # Programas y herramientas (ver pages/my-programs/AGENTS.md)
│       ├── AGENTS.md       # Reglas locales de la sección para agentes
│       ├── index.html      # Índice con buscador; grilla desde data/herramientas.json
│       ├── programas.css   # Estilos específicos de la sección
│       ├── <slug>/         # Una carpeta por herramienta (index.html); ver pages/my-programs/AGENTS.md
│       └── data/herramientas.json # Manifiesto de la grilla de herramientas
├── scripts/                # Módulos ES6 (compartidos por todo el sitio)
│   ├── main.js             # Punto de entrada
│   ├── theme-init.js       # Pre-pintado del tema (script clásico síncrono, único)
│   ├── buscador.js         # Buscador de grillas (script clásico configurable)
│   ├── controllers/        # Controladores de UI
│   │   ├── home/           # Grillas de contenido (experiencia, estudios)
│   │   ├── juegos/         # Grilla de juegos desde el manifiesto
│   │   ├── mis-estudios/   # Grilla de artículos desde el manifiesto
│   │   ├── programas/      # Grilla de herramientas desde el manifiesto
│   │   ├── sidebar/        # Menú lateral: tema, idioma, scrollspy, acentos y fondos
│   │   └── settings/       # Modal de configuración
│   ├── utils/              # Utilidades
│   └── lang/               # Internacionalización
├── stylesheets/            # CSS compartido
│   ├── base.css            # Base compartida: reset, tokens, layout, modal, componentes, navbar y sidebar
│   └── portada.css         # Estilos específicos de la portada
└── assets/                # Imágenes e iconos
```

### Mapa de módulos JavaScript

Inventario archivo → exportaciones → responsabilidad. Si se añade, renombra o cambia
el propósito de un módulo, actualizar esta tabla como parte del cambio.

**Punto de entrada y pre-pintado**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `scripts/main.js` | — (script principal) | Monta `InitModalDialog`, `SidebarController` (si existe `#HomePage`), `HomeController` (si existe `.main-layout`) y los controladores de grilla (`JuegosController` si existe `.juegos-grid`, `MisEstudiosController` si existe `.estudios-grid`, `ProgramasController` si existe `.programas-grid`) tras `DOMContentLoaded`. Registra también el Service Worker (PWA). |
| `scripts/theme-init.js` | IIFE clásica (no módulo) | Aplica modo, acento, fondo y escala desde `localStorage` antes del primer pintado en **todas las páginas del portafolio y sus secciones** (portada, `pages/my-games/`, `pages/my-studies/`, `pages/my-programs/` y artículos/herramientas con chrome compartido). Salvo los juegos y `pages/my-programs/dj/index.html`, autocontenidos. Es el único script de pre-pintado; duplica las claves de `utils/storage.js` a propósito. `aclarar()` admite hsl, hex y rgb/rgba; si no puede derivar la variante clara, conserva el valor por defecto de `base.css`. |
| `scripts/buscador.js` | IIFE clásica (no módulo) | Buscador único de las grillas: filtra las tarjetas del término (normaliza mayúsculas y tildes) y usa `#sin-resultados` como mensaje vacío. Las tarjetas deben exponer `data-titulo`, `data-descripcion`, `data-claves` y `data-categoria`; en estudios, `data-categoria` lleva el nombre de la categoría (solo español); en juegos, `data-claves` se arma con `technologies` y el género traducido del manifiesto. Se configura por `data-attributes` del input `#buscador` (`data-buscador-tarjetas`, `data-buscador-placeholder`); la recarga tras renders dinámicos la resuelve un `MutationObserver`. Escucha el evento DOM `site:languagechange` para volver a leer `data-buscador-placeholder` al cambiar de idioma. |

**Controladores — `controllers/home/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `home.controller.js` | `default HomeController()` | Inicializa las grillas de la portada. |
| `fnHome.js` | `GridWorkExperience()`, `GridEducation()`, `reloadHomeContent()` | Genera el HTML de cada grilla y re-renderiza al cambiar de idioma. Cada trabajo muestra solo el lugar, que es el enlace a su sitio, y el puesto; cada estudio, el título y la institución, que es un enlace solo si su entrada de `educations` tiene `link`. |

**Controladores — `controllers/juegos/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `juegos.controller.js` | `default JuegosController()` | Dispara el render de la grilla de juegos. |
| `fnJuegos.js` | `GridGames()`, `reloadGamesContent()` | Carga `pages/my-games/data/juegos.json`, filtra las entradas publicadas con slug válido y genera las tarjetas (etiquetas por idioma desde `translations.page[lang]`) y marca `data-categoria` en cada una; re-renderiza al cambiar de idioma. |

**Controladores — `controllers/mis-estudios/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `mis-estudios.controller.js` | `default MisEstudiosController()` | Dispara el render de la grilla de artículos. |
| `fnMisEstudios.js` | `GridEstudios()`, `reloadEstudiosContent()` | Genera las categorías y tarjetas de artículos desde `pages/my-studies/data/articulos.json` (mismo esquema que juegos.json). Contenido solo en español; re-renderiza al cambiar de idioma para actualizar las etiquetas de UI. |

**Controladores — `controllers/programas/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `programas.controller.js` | `default ProgramasController()` | Dispara el render de la grilla de herramientas. |
| `fnProgramas.js` | `GridProgramas()`, `reloadProgramasContent()` | Genera las categorías y las tarjetas desde `pages/my-programs/data/herramientas.json` (mismo esquema que juegos.json). Contenido solo en español; las etiquetas de UI se toman de `translations.page[lang]`. |

**Controladores — `controllers/sidebar/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `sidebar.controller.js` | `default SidebarController()` | Abre/cierra el menú (también con Escape o clic en el overlay), marca `inert` en el fondo, incluido el enlace `.saltar`, para que el teclado no salga del menú, gestiona el foco de retorno, abre Configuración e inicializa scrollspy, modo, idioma, acento, fondo y escala. El enlace activo lo marca `fnSectionNav.js`. |
| `fnSectionNav.js` | `default sectionNav()` | Scrollspy con `IntersectionObserver` y respaldo por posición cuando no está disponible: marca `.active` y abre el submenú cuando la sección es hija. Los dos siguen la misma regla: la activa es la última sección cuyo borde superior ya pasó la mitad de la pantalla. Por eso el observador guarda las secciones alcanzadas (solo avisa de las que cambian) y su `rootMargin` se extiende 100 000 px hacia arriba: así cuentan también las que ya quedaron por encima, y en el pie sigue marcada la última. |
| `fnChangeLanguage.js` | `sectionLanguage()` (default), `applyTranslations()` | Toggle ES/EN y actualización de `[data-lang]`, `[data-i18n-title]`, `[data-i18n-aria-label]`, `[data-i18n-alt]` y `[data-i18n-placeholder]` (este último escribe `data-buscador-placeholder`). Tras re-renderizar emite el evento DOM `site:languagechange` para que `scripts/buscador.js` recalcule su placeholder. Las claves se resuelven desde un índice único por idioma armado con las 3 secciones en orden fijo; un aviso en consola señala cualquier colisión. Solo la portada y las tres grillas cambian `<html lang>`; artículos y herramientas conservan el `lang` de su contenido y el idioma elegido se marca en el enlace de salto, la barra, el menú y el modal. |
| `fnThemeMode.js` | `themeMode()` (default), `updateModeText()` | Alterna claro/oscuro y actualiza el texto del botón correspondiente. |
| `fnThemeColor.js` | `default themeColor()` | Aplica el acento activo (`--theme-color`, `--theme-color-soft`) desde `utils/themeColors.js`; el nombre guardado solo decide qué swatch queda marcado y el color pintado sale de `theme-color-value` para evitar un salto tras el pre-pintado. La variante clara se deriva con `color-mix()` para valores no canónicos. |
| `fnBackgroundTheme.js` | `default backgroundTheme()` | Aplica tema de fondo, dirección del degradado y velocidad (`--page-*`). |
| `fnFontScale.js` | `default fontSize()` | Aplica la escala tipográfica (`--font-scale`) de 0.85 / 1 / 1.15. |

Los controladores de idioma, modo, acento, fondo y escala también reaplican el estado al recibir un evento `storage` (incluido `event.key === null`, que cubre `localStorage.clear()`), sin reescribir la clave afectada.

**Controladores — `controllers/settings/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `settings.controller.js` | `openSettingsModal()` | Genera el contenido del modal de Configuración en cada apertura; las escuchas de los controles se delegan sobre `document` desde los controladores de `controllers/sidebar/`, por lo que sobreviven al re-render dinámico. |

**Utilidades — `utils/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `assets.js` | `ICONS_URL` | URL absoluta de `assets/icons/` vía `import.meta.url`, válida en raíz y subcarpetas. |
| `copyEmail.js` | `copyEmail()` | Copia el correo (fijado en el código) con `navigator.clipboard`, con respaldo `execCommand` si falla o no está disponible, y avisa con `showToast()` (claves `copyNotification`/`copyEmailError` de `translations.header`, resueltas con el idioma activo al copiar). |
| `dialog.js` | `ModalDialog()`, `InitModalDialog()` | Conecta el `<dialog>` compartido declarado en el HTML (Configuración), lo cierra con `.modal-close` o con un clic que empieza y termina en el backdrop (fuera del rectángulo del diálogo; si empieza dentro, es una selección de texto que se suelta fuera y no lo cierra), crea la cabecera y coloca el título `#modal-title` y `.modal-close` en la cabecera fija `.modal-dialog-header` y mantiene el estado de `<body>` con `.modal-open` / `.modal-closed`. |
| `glb.js` | `multiply(a, b)`, `parseGlb(input)` | Lector de modelos GLB (glTF 2.0 binario) y producto de matrices 4 × 4 por columnas, como las usa WebGL, para los juegos WebGL 2 de `pages/my-games/` (`neon-breach`, `neon-overdrive`; `neon-goal` solo usa `multiply`). `multiply(a, b)` devuelve `a · b`. `parseGlb()` acepta un `ArrayBuffer` o una vista tipada (`Uint8Array`, `Buffer` de Node), recorre los nodos de la escena por defecto con sus hijos (todos los nodos si el archivo no declara escenas) y devuelve una entrada por primitiva con `{ matrix, positions, normals, indices, colors, material }` (`matrix` es la matriz de mundo del nodo), donde `material` lleva `{ name, color, roughness, emissive, metallic }` y `emissive` ya va multiplicado por `KHR_materials_emissive_strength`. |
| `manifest.js` | `esc`, `getText`, `isValidSlug`, `filterValidItems` | Helpers de las grillas (juegos filtra por su cuenta y no usa `filterValidItems`): escapado de texto, resolución ES/EN, validación de slug y filtrado de entradas válidas; `filterValidItems` acepta una etiqueta para el aviso de slug inválido. |
| `scrollLock.js` | `keepScrollbarSpace(hideScrollbar)`, `releaseScrollbarSpace()` | Evita que la página se ensanche al bloquear el desplazamiento: ejecuta la función que oculta la barra, mide cuánto creció la página y pone ese ancho como `padding-right` de `<body>` hasta que se libera. Al medir, la página se compone un momento más ancha, el texto ocupa menos líneas y el navegador cambia `scrollY`; por eso, con el hueco puesto y al quitarlo, vuelve a la posición que había. Mientras está bloqueada sigue los eventos `scroll`, porque cambiar el tamaño de letra en Configuración también mueve la página. La usan el menú y `dialog.js`. Donde la barra no ocupa sitio, como en los móviles, no añade nada. No usar `scrollbar-gutter: stable` en su lugar: deja a la derecha una franja con el color del fondo que ni el menú ni el velo tapan. |
| `storage.js` | getters/setters por clave + `STORAGE_KEY_*` | Acceso seguro a `localStorage` con valores por defecto y captura de errores. Lo que no se puede guardar queda en memoria (`unsavedItems`) y tiene prioridad al leer, hasta que se guarda o llega un evento `storage` de otra pestaña para esa clave. |
| `themeBackgrounds.js` | `BACKGROUND_THEMES`, `GRADIENT_DIRECTIONS`, `PSYCHEDELIC_SPEEDS`, `FONT_SCALE_OPTIONS`, sus `DEFAULT_*`, `isBackgroundTheme()`, `isGradientDirection()`, `isPsychedelicSpeed()`, `isFontScale()`, `getDirectionIcon()`, `themeSwatch()`, `getPageThemeStyles()` | Catálogos únicos de los temas de fondo, 7 direcciones, 3 velocidades y 3 escalas. |
| `themeColors.js` | `THEME_COLORS`, `getThemeColorDef` | Fuente única de los 6 acentos disponibles. |
| `toast.js` | `showToast(message, { type })` | Aviso flotante común (`type`: `success`, `error` o `info`, por defecto `info`). La primera llamada crea en `<body>` una sola región `.toast-region` con `role="status"`, `aria-live="polite"` y `aria-atomic="true"`, con un `<p class="toast">` dentro; el texto se escribe en el fotograma siguiente para que los lectores de pantalla lo anuncien aunque la región acabe de crearse, y el aviso se oculta a los 2,5 s (una llamada nueva reinicia el temporizador). No usar dentro de un `<dialog>` abierto con `showModal()`: la región vive en `<body>` y queda debajo del fondo del modal. |

**Internacionalización y scripts clásicos de sección**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `scripts/lang/translations.config.js` | `currentLanguage`, `setCurrentLanguage()` | Estado global del idioma (`es` \| `en`) leído por todas las grillas. |
| `scripts/lang/translations.json` | datos JSON | Claves de la UI (`page`, `introSection`, `header`, …). |
| `pages/my-studies/js/copiar.js` | IIFE clásica (no módulo) | Botón “Copiar” sobre los bloques de código de los artículos: copia con `navigator.clipboard` (respaldo `execCommand`), dedentando la sangría; sus textos siguen el `lang` de la página. Solo en páginas de estudio. |

### Manifiestos de contenido

Las tres grillas de sección usan el **mismo esquema de manifiesto**: una clave raíz
`version` (formato) y un array `items`; en `pages/my-studies/` y `pages/my-programs/` hay además
un array `categories` (`id` + `label {es}`) que ordena y agrupa las tarjetas. Cada
entrada lleva `slug` (validado con `/^[a-z0-9-]+$/`, más laxo que kebab-case
estricto), `title`, `description`,
`status: "published" \| "wip"` y campos propios de la sección (`cover`/`year`/`genre`/`updatedAt`/`technologies`/`controls` en
juegos; `keywords`/`category` en artículos y herramientas; `icon`/`technologies` en
herramientas). En juegos solo aparecen las entradas `published` con slug válido; en
`pages/my-studies/` y `pages/my-programs/` se muestran también las `wip` con la etiqueta de UI
`comingSoon` («Próximamente») y sin enlace, siempre que el slug sea válido. Las URLs no
van en el manifiesto: se construyen como `<patrón de la sección>/<slug>…`.

| Manifiesto | Grilla | Contenido de las entradas |
| --- | --- | --- |
| `pages/my-games/data/juegos.json` | `.juegos-grid` | Juegos en `pages/my-games/<slug>/index.html` |
| `pages/my-studies/data/articulos.json` | `.estudios-grid` | Artículos en `pages/my-studies/<slug>/index.html` |
| `pages/my-programs/data/herramientas.json` | `.programas-grid` | Herramientas en `pages/my-programs/<slug>/index.html` |

### Inventario de claves de `localStorage`

Referencia única de claves. Una preferencia nueva del sitio debe reflejarse aquí y en
`utils/storage.js`; si afecta al primer pintado, también en `theme-init.js`. La columna «Lee»
indica el lector del primer pintado o principal; los controladores y `settings.controller.js`
leen además a través de `utils/storage.js`.

| Clave | Valores posibles | Escribe | Lee | Por defecto |
| --- | --- | --- | --- | --- |
| `theme-mode` | `dark` \| `light` | `fnThemeMode` (vía `utils/storage.js`) | `theme-init.js` | `dark` |
| `theme-color` | nombre de acento en `themeColors.js` (`blue`\|`red`\|…) | `fnThemeColor` | `utils/storage.js` (`getThemeColor`) | `orange` (`DEFAULT_THEME_COLOR` de `themeColors.js`) |
| `theme-color-value` | color CSS, p. ej. `hsl(210 75% 28%)` | `fnThemeColor` | `theme-init.js` | `hsl(16 58% 29%)`, el `--theme-color` de `base.css` |
| `theme-background` | `default` \| color \| `multicolor` (`BACKGROUND_THEMES`) | `fnBackgroundTheme` | `theme-init.js` | `default` |
| `gradient-direction` | una de `GRADIENT_DIRECTIONS` | `fnBackgroundTheme` | `theme-init.js` | `topToBottom` |
| `psychedelic-speed` | `lento` \| `normal` \| `rapido` | `fnBackgroundTheme` | `theme-init.js` | `normal` |
| `font-scale` | `0.85` \| `1` \| `1.15` | `fnFontScale` | `theme-init.js` | `1` |
| `language` | `es` \| `en` | `fnChangeLanguage` | `fnChangeLanguage`, `settings.controller.js` | `es` |
| `pfd1795-programas-editor-textos` | autoguardado del editor de textos | `pages/my-programs/editor-text/` | la propia herramienta | — |
| `nexus-gs-autosave` | estado JSON de la estación DJ (sin samples) | `pages/my-programs/dj/dj.js` | la propia herramienta | — |
| `<slug>_best_v1` | número u objeto JSON (récord del juego; algunos juegos guardan `{record, bestLevel}` o un mapa por canción) | cada juego Canvas 2D en `pages/my-games/<slug>/` (los WebGL 2 no tienen récord) | el propio juego | — (propio de cada juego) |
| `neon-goal_liga_v1` | JSON `{team, level, rivals, mine, others}` con la liga en curso o terminada | `pages/my-games/neon-goal/js/portada.js` | el propio juego | — (sin liga) |
| `juegos_volumen_v1` | JSON `{music, sfx}`, dos enteros de 0 a 10 | `createAudio` de cada juego | los mismos juegos; en los WebGL 2, también `js/sonido.js`, a través de la barra | `{music: 4, sfx: 7}` |

Las claves antiguas que cada juego migra están en `pages/my-games/README.md` (sección «Claves de
récord»). Además del récord, algunos juegos guardan preferencias propias con el patrón
`<slug>_…_v1`: son claves privadas de cada juego, inventariadas en `pages/my-games/README.md`, y no
deben borrarse al limpiar el inventario.

La estación DJ usa además la base IndexedDB `nexus-groove` (`projects`, `samples`, `recordings`).

---

## Arquitectura

### JavaScript

- **Orden de arranque**: en `main.js`, `SidebarController` va antes que las grillas porque fija el idioma guardado (sin re-render).
- **Escucha de `storage` en el pre-pintado**: `theme-init.js` reaplica modo, acento, fondo y escala (límite con `event.key === null` en `docs/LIMITACIONES.md`).
- **Categorías vacías**: `scripts/buscador.js` oculta las categorías sin tarjetas visibles (p. ej. `cat-cli`, hoy sin herramientas).
- **Controladores**: Funciones export default que inicializan componentes. Punto de entrada: `scripts/main.js`.
- **Utils**: Funciones puras exportadas nombradas.
- **DOM**: Verificar existencia antes de manipular (`if (element)`).
- **Eventos**: Usar delegation cuando sea posible.
- **Menú lateral**: `.sidebar` se compone de header, `nav.sidebar-menu` y `footer` con el botón de ajustes. Dentro de `nav.sidebar-menu` hay un `.sidebar-item--group` que contiene dos botones hermanos: la fila "Inicio" (`.sidebar-item` con icono `home` + `data-target="inicio"`) y el botón `.sidebar-expand` (chevron con `aria-expanded`/`aria-controls`) que despliega un `.sidebar-submenu` con 2 elementos (en la portada son botones con `data-target`: experiencia y estudios; en las subpáginas son enlaces sin `data-target` a `../../index.html#seccion` desde las grillas y `../../../index.html#seccion` desde `<slug>/`). El scrollspy (`controllers/sidebar/fnSectionNav.js`) marca el item `.active` según la sección visible (con `IntersectionObserver` o, si no está, por posición al hacer scroll); si es una hija, abre el submenú y añade `.has-active` al `--group`. `.zone-work-experience` y `.zone-studies-courses` llevan `min-height: 50vh` por el scrollspy: sin ese mínimo, en pantallas altas al pulsar su opción del menú se marca otra: en la primera, la sección siguiente (medido a 2560 × 1440); en la segunda, que es la última, la anterior, porque la página no baja lo suficiente (medido a 2160 × 3840). El título de `.zone-work-experience` en la portada usa la clave `jobsTitle` («Trabajos»), distinta a propósito de la del menú, `experienceTitle` («Experiencia Laboral»), que comparten todas las páginas con menú. Al abrir el menú, `sidebar.controller.js` marca el fondo como `inert` (`.navbar`, `.main-layout`/`.main-content`, `.footer`, `.modal-dialog`) y lleva el foco al botón de cierre; al cerrarlo retira el `inert` y devuelve el foco al botón que lo abrió.
- **Enlaces externos del menú**: debajo de "Inicio" hay `<a class="sidebar-item">` para "Mis estudios" (icono `menu_book`, → `./pages/my-studies/index.html`), "Juegos" (icono `gamepad`, → `./pages/my-games/index.html`) y "Programas" (icono `build`, → `./pages/my-programs/index.html`). En cada sección, su propio enlace lleva `.active` y `aria-current="page"`, y las rutas se ajustan a la profundidad. No llevan `data-target`, por lo que el scrollspy los ignora; `sidebar.controller.js` cierra el menú al pulsarlos.
- **Grillas y manifiestos**: las tres secciones (`pages/my-games/`, `pages/my-studies/`, `pages/my-programs/`) siguen el mismo patrón: `index.html` con buscador, un contenedor `<seccion>-grid` vacío en el HTML, un manifiesto `<seccion>/data/*.json` y un controlador en `scripts/controllers/<seccion>/` (`<seccion>.controller.js` + `fn<Seccion>.js`) que renderiza las tarjetas. El controlador se monta en `main.js` solo si existe su contenedor. Para agregar contenido nuevo: archivo por `slug` en la carpeta de la sección + entrada en el manifiesto + verificación.
- **Detalle de cada sección**: el render de las tarjetas, sus atributos `data-*` para el buscador, el idioma del contenido y las excepciones de cada sección están en su `AGENTS.md` local (`pages/my-studies/`, `pages/my-games/`, `pages/my-programs/`). Las tres reutilizan `base.css`, la barra, el sidebar, el modal y `.main-content`, cargan `scripts/theme-init.js` y usan el `scripts/buscador.js` compartido. Los juegos y `pages/my-programs/dj/index.html` son autocontenidos (no cargan el chrome compartido); juegos y herramientas abren en la misma pestaña (sin `target="_blank"`; ver `docs/INVARIANTES.md`, invariante 7).
- **Interfaz de los juegos**: los juegos WebGL 2 (`neon-breach`, `neon-overdrive`, `neon-goal`) solo dibujan la escena en el canvas y llevan la interfaz en el DOM, con el menú `<dialog class="menu" id="menu">` (invariante 16 de `docs/INVARIANTES.md`). Cada juego Canvas 2D dibuja en un canvas a pantalla completa su campo (resolución lógica escalada y centrada), el HUD, el botón ❚❚, los mandos táctiles y la barra de botones con el bloque `createShell`, idéntico en todos y copiado de `pages/my-games/_template/index.html`; el resto de la interfaz es un único menú de pausa `<dialog id="options">`. La especificación vive en `pages/my-games/README.md` (secciones "Interfaz en el canvas" y "Menú de pausa"). Las tarjetas muestran una sola portada por juego desde el campo `cover` del manifiesto.
- **Rutas de assets**: los iconos que se inyectan desde JS (modal de Configuración, modo y tarjetas de la portada y de las grillas de juegos y programas) se resuelven con `utils/assets.js` (`import.meta.url` → `assets/icons/`), para que funcionen tanto desde la raíz (`index.html`) como desde subcarpetas (`pages/my-studies/`, `pages/my-games/` y `pages/my-programs/`).
- **Configuración**: el modal (`.modal-dialog`) se rellena desde `controllers/settings/settings.controller.js`; los controles de idioma/tamaño de fuente/modo/color/fondo/dirección y velocidad usan **delegación de eventos sobre `document`**, por lo que siguen funcionando aunque el contenido se genere dinámicamente en cada apertura. Las filas de "Color del Tema", "Tema de fondo" y "Dirección del degradado" muestran la etiqueta y sus botones en la misma línea, los tres con `repeat(3, 1fr)` como override de las reglas base (`repeat(6, 1fr)` para acentos y `repeat(5, 1fr)` para fondos): seis acentos en dos filas, diez fondos en cuatro (la última con una sola opción) y siete direcciones en tres (3/3/1). Las filas de "Dirección del degradado" y "Velocidad" son condicionales: se muestran/ocultan con `.is-hidden` según el tema de fondo elegido (dirección para temas con degradado; velocidad solo para `multicolor`). La lógica de aplicación vive en `controllers/sidebar/fnBackgroundTheme.js` (fondo, dirección y velocidad) y `fnFontScale.js`; los datos están centralizados en `utils/themeBackgrounds.js`. `applyTranslations()` (en `fnChangeLanguage.js`) actualiza el texto de `[data-lang]` y el `title`/`aria-label` de `[data-i18n-title]`/`[data-i18n-aria-label]`, de modo que los controles dinámicos cambian de idioma sin reabrir el modal.
- **Pre-pintado del tema**: para evitar el parpadeo, el modo, el acento, el fondo y el tamaño de fuente se aplican antes del primer pintado. **Todas las páginas del portafolio y de sus secciones** (portada, `pages/my-games/`, `pages/my-studies/`, `pages/my-programs/` y los artículos/herramientas con chrome compartido) usan el mismo `scripts/theme-init.js` (script clásico síncrono en `<head>`, con la profundidad de ruta que corresponda: `../../scripts/` o `../../../scripts/`). **Se exceptúan los juegos de `pages/my-games/<slug>/` y `pages/my-programs/dj/index.html`**, autocontenidos, que gestionan su propio tema. Lee las mismas claves de `localStorage` que `utils/storage.js` (`theme-mode`, `theme-color-value`, `theme-background`, `gradient-direction`, `psychedelic-speed`, `font-scale`).
- **PWA (instalable/offline)**: `manifest.json` y `service-worker.js` en la raíz; iconos en `assets/icons/icon-192.png` e `icon-512.png` (más `icon.svg` como fuente). `manifest.json` declara `id: "./"` (raíz de la subruta) para fijar la identidad de la app aunque cambie `start_url`, que sigue siendo `./index.html`. `main.js` registra el SW con URL derivada de `import.meta.url`; las páginas de los juegos, Canvas 2D y WebGL 2, lo registran con el mismo script inline (`'../../../service-worker.js'` en `load`). El SW precachea el sitio publicado (lista en `service-worker.js`; incluye las versiones en inglés de los artículos publicados y excluye la documentación y la plantilla de juegos) y usa network-first para navegaciones y stale-while-revalidate para assets. La precarga, la revalidación de assets y las navegaciones piden al servidor con `cache: 'no-cache'` (petición condicional: 304 si no cambió su `ETag`), de modo que nunca guardan una copia de la caché HTTP del navegador sin validarla (invariante 14 de `docs/INVARIANTES.md`). Al publicar cambios, subir `CACHE_NAME` (en `service-worker.js`) para que se instale un SW nuevo que precargue de nuevo y borre la caché anterior. Mantener las rutas relativas al desplegar en subruta. El `<meta name="theme-color">` de la portada y las tres grillas, y el `theme_color` de `manifest.json`, se mantienen fijos en `#151514` como color del cromo del navegador: no siguen al acento ni al modo activo, para no duplicar estado de tema ni arriesgar un parpadeo antes del pre-pintado. Si la red falla o el servidor responde 429 o 500 y superiores, `precargar()` vuelve a pedir ese archivo hasta dos veces, tras 1 s y 3 s. El SW nuevo solo se activa si completa la precarga; si la red o el servidor siguen fallando, queda el anterior, y un archivo que no existe solo avisa en consola (invariante 17). Usa `skipWaiting`/`clients.claim`, ignora la query al buscar en caché y también cachea en runtime; sin red, una navegación a un directorio se resuelve a su `index.html`. Si le falta la barra final, antes se redirige a la dirección con barra, para que las rutas relativas de la página funcionen. Lo que no está guardado abre el `index.html` de su carpeta y, como último respaldo, la portada. Si el servidor responde 429 o 500 y superiores, una navegación también abre su copia guardada (`buscarPagina()`); si no la hay, se ve la respuesta del servidor, igual que con un 404.

### CSS

- **Sistema de diseño**: tokens definidos en la sección `:root` de `stylesheets/base.css` — neutros cálidos (`--n100…--n900`, `--dn100…--dn900`; tono 40–60 y saturación baja, con `--n100` blanco puro), superficies (`--color-background`, `--color-surface`, `--color-border`), texto (`--color-text`, `--color-text-secondary`), acentos en trío (`--<color>-claro/-normal/-oscuro`), tipografía (`--text-*`, `--font-*`), radios (`--radius-*`; `--radius-dialog` es el del modal y `--radius-card`, el de las tarjetas), sombras (`--shadow-sm`, `--shadow-md` y `--shadow-dialog`, suave y difusa, del modal y del aviso flotante) y bordes (`--border-thin/-normal/-thick`). Los `--radius-*` y `--shadow-*` genéricos también los consumen las herramientas de `pages/my-programs/`: no cambiar sus valores para ajustar el chrome; un componente del chrome que necesite otro valor recibe un token propio, como `--radius-card` o `--radius-dialog`.
- **Hojas CSS**: `stylesheets/base.css` contiene todo lo compartido (reset, variables, estilos globales, `.main-content`, modal, componentes, navbar y sidebar); `stylesheets/portada.css` añade lo específico de la portada, y cada sección es dueña de su hoja: `pages/my-games/juegos.css`, `pages/my-studies/mis-estudios.css` y `pages/my-programs/programas.css`. Cada HTML carga siempre `base.css` primero y después la hoja de su página, sin `@import`; un cambio compartido se hace una sola vez en `base.css`. El chrome compartido de las tres grillas también vive en `base.css`, dentro de `.main-content`: dimensionado de `.contenedor`/`.juegos-main`, `.encabezado` (con su variante móvil), `.categoria`, `.lista-estudios`/`.lista-programas` y la base de `.volver`. Las hojas de sección conservan solo tarjetas, tipografía y contenido propios y sus nombres de acento (`--enc-accent`, `--prog-accent`), que valen `var(--accent-text)`; no reintroducir esas reglas duplicadas.
- **Alias de compatibilidad**: los únicos alias definidos son `--color-white` (→ `--n100`) y los nombres semánticos de la escala tipográfica (ver «Escala tipográfica única»). No añadir alias de color ni semánticos, ni tokens nuevos, sin un primer uso real.
- **Tipografía**: `--font-sans` (pila `system-ui`, la de `body`) y `--font-serif` (serif del sistema, priorizando las de tipo Palatino: `ui-serif`, Iowan Old Style, Palatino Linotype, Palatino, P052…). Sin fuentes web ni `@import`. Los títulos del chrome y de la portada usan `--font-serif` con peso `--font-semibold`, en tipo oración y sin espaciado extra: nombre de la barra, `.sidebar-header h2`, `.footer-title`, títulos del modal (`header h2`, `.settings-title`), `.encabezado h1` de las grillas, títulos de sección de la portada y el saludo. En los artículos la siguen todos los títulos, de `h1` a `h6`, y en el índice de Estudios, los de categoría (`mis-estudios.css`). En Programas la siguen los `h1` a `h3` del índice y de las herramientas (`programas.css`), menos los del área de escritura de `editor-text`: son el documento del visitante, no la interfaz. La regla los excluye con `:where(:not([contenteditable] *))`, que no suma especificidad; sin `:where()` anularía los estilos propios de cada herramienta. Las etiquetas pequeñas (rol bajo el nombre, `.developer-label`) siguen en mayúsculas con `sans`. Un título nuevo del chrome sigue la misma regla.
- **Escala tipográfica única**: la escala primitiva es `--text-xs…5xl`; los nombres semánticos que repiten valores son alias suyos (`--text-caption` → `xs`, `--text-body-sm` → `sm`, `--text-body` → `base`, `--text-body-lg` → `lg`, `--text-h4` → `xl`, `--text-h2` → `2xl`) y solo `--text-h3`, `--text-h1` y `--text-display` tienen valor propio. `--text-3xl`, `--text-4xl`, `--text-5xl` y `--text-h1` son fluidos con `clamp()` (límites en `rem`, que siguen a `--font-scale`; el término central en `vw` no). No duplicar valores entre las dos familias de nombres.
- **Escalas reservadas**: `:root` conserva escalas completas (`--text-*`, `--space-*`,
  `--size-*`, `--n*`/`--dn*` y `--<color>-claro`) de las que hoy solo se consumen algunos
  valores. Se mantienen como escala deliberada, igual que `--breakpoint-*` (solo referencia);
  no purgarlas sin decidir formalmente reducir la paleta.
- **Tokens de runtime**: JavaScript fija `--theme-color`, `--theme-color-soft`, `--font-scale` y los `--page-*` salvo `--page-scrim`. `--bg-theme-*`, `--neutral-background-soft` y `--page-scrim` se definen en `base.css` y JavaScript solo los referencia. No eliminar ninguno por no ver usos estáticos.
- **Temas de color**: el acento activo se expone como `--theme-color` (variante oscura) y `--theme-color-soft` (variante clara, mismo tono y saturación con luminosidad 74 %). `utils/themeColors.js` es la fuente única de las 6 opciones (campo `soft`); `controllers/sidebar/fnThemeColor.js` aplica esos valores y `scripts/theme-init.js` deriva la variante clara del valor guardado mediante `aclarar()`, que debe dar el mismo resultado que el campo `soft` (cambiar la luminosidad en los dos sitios y en el valor por defecto de `--theme-color-soft` en `base.css`).
- **Acento de texto (`--accent-text`)**: `base.css` lo define como `--theme-color` en modo claro y `--theme-color-soft` en modo oscuro. Es el acento para todo lo que se lee o señala sobre las superficies: texto y enlaces acentuados, títulos y firmas del footer, borde de las tarjetas al pasar el ratón, anillos de foco (`:focus-visible`, `.btn`, interruptor, buscador, `.juego-card:focus-within`) y el aro del color seleccionado en Configuración. `--theme-color` queda para fondos rellenos con texto `--theme-color-contrast` (botones, segmentos activos). No usar `--theme-color` como color de texto ni de foco: en modo oscuro da contraste 1–3:1 sobre las superficies; con `--accent-text` los 6 acentos superan 4,5:1 en ambos modos. El acento inicial está en dos sitios que deben coincidir: `--theme-color` y `--theme-color-soft` de `base.css`, que pintan la primera carga, y la entrada `DEFAULT_THEME_COLOR` de `themeColors.js`. No usar `--theme-color` como texto sobre `--theme-color-soft`: con verde, rojo y rosa queda por debajo de 4,5:1. Un control pulsado o activo lleva texto y borde `--accent-text` sobre un 8 % de `--theme-color` mezclado con `--color-surface`, como el enlace activo del menú y los botones de `editor-text`. Los tokens CSS `--<color>-claro` son entradas de la paleta con usos directos puntuales (p. ej. el escáner), no la fuente del acento de la UI.
- **Footer**: `.footer` existe solo en la portada (`index.html`) y está compuesto por la sección de tecnologías (`.footer-tech`), la de agentes de IA (`.footer-ai`), los créditos de iconos y el bloque `.footer-bottom`. Usa `--accent-text` para que los títulos y las firmas tengan contraste en ambos modos. Las listas usan `.footer-chips` con `.footer-chip`; las firmas de IA son `.footer-chip--ai` dentro de `.footer-chips--ai` y van sobre `--color-surface`, no sobre `--color-surface-raised` como los demás chips: en modo oscuro (`--dn300`) el acento de texto en tamaño `--text-caption` baja de 4,5:1 con el morado (4,0:1).
- **Temas de fondo (degradados)**: el fondo de página se controla con `--page-background`, `--page-gradient`, `--page-scrim`, `--page-background-size`, `--page-background-repeat` y `--page-animation`, consumidos por `.body-container`. `utils/themeBackgrounds.js` define los 10 temas (default + 8 colores, incluido violeta, + multicolor), las 7 direcciones (4 lineales, 2 radiales y color sólido) y las 3 velocidades. El degradado usa los tokens `--<color>-oscuro` y `--neutral-background-soft`, este último redefinido en modo oscuro. El modo `multicolor` usa un arcoíris animado con `@keyframes page-rainbow` (180s lento / 30s normal / 10s rápido) que se anula con `prefers-reduced-motion`. La paleta del arcoíris está duplicada a propósito en `utils/themeBackgrounds.js` y `scripts/theme-init.js` (ver `docs/INVARIANTES.md`, invariante 1). El arcoíris usa los tokens `--bg-theme-*`, que en modo oscuro son los tonos `-oscuro`: con los `-normal`, el texto claro no se lee. Con un tema activo (`html.has-page-theme`), `--page-scrim` pone un velo del color de fondo del modo (`--n200` o `--dn100`), claro al 55 % en modo claro y oscuro al 40 % en modo oscuro, y `--color-text-secondary` se separa más del fondo. Así `--color-text` y `--color-text-secondary` dan ≥ 4,87:1 en claro y ≥ 5,10:1 en oscuro en cualquier punto de los 9 fondos y las 7 direcciones; lo más justo es el violeta en claro y el ámbar en oscuro. No bajar el velo ni acercar el texto secundario al fondo sin volver a medir. Las reglas del modo oscuro llevan también el selector `html.has-page-theme body.dark`: `body.dark` redefine `--color-text-secondary` y taparía el valor heredado de `<html>`. No usar `--accent-text` en textos que van directamente sobre el fondo: con un tema activo, cada uno de los seis acentos baja de 4,5:1 en al menos un modo (el verde en claro, hasta 1,75:1; el morado, solo en oscuro). Por eso, en los artículos, `--enc-enlace` pasa entonces a `--color-text` y `--enc-categoria` a `--color-text-secondary`; los enlaces se distinguen por el subrayado. Dentro de `.nota`, `.aviso`, `.tl-dr` y `.tabla`, que tienen superficie propia, los enlaces conservan el acento. No poner el artículo entero sobre un panel para conservarlo también fuera: taparía el fondo elegido.
- **Tamaño de fuente**: `html` usa `font-size: calc(16px * var(--font-scale, 1))`; el modal fija `--font-scale` en 0.85, 1 o 1.15, por lo que escala toda la tipografía basada en `rem` sin tocar los breakpoints en `px`.
- **Modo oscuro**: clase `.dark` en `body.dark` (portafolio) y `html.dark` (subpáginas como `pages/my-studies/`, que la fijan antes de pintar); la sección `:root` de `base.css` admite ambos selectores y `fnThemeMode.js` actualiza los dos nodos. Redefine las variables semánticas (`--color-background`, `--color-surface`, `--color-text`, …), por lo que los componentes se adaptan solos. Esa redefinición va dentro de `@media screen`: al imprimir valen siempre los colores claros, y `@media print` quita además el fondo de página, la barra y el menú lateral. Una regla nueva que cambie colores de texto en modo oscuro va también en `@media screen`.
- **Hojas de sección**: `mis-estudios.css` (acento `--enc-accent`), `juegos.css` (tarjetas `.juego-card*`) y `programas.css` (tarjetas `.programa-card*` y acento `--prog-accent`); su contenido está descrito en el `AGENTS.md` de cada carpeta. `--enc-accent` y `--prog-accent` valen `var(--accent-text)` y siguen existiendo porque los consumen la hoja de la sección y páginas como `pages/my-programs/escaner-dispositivos/index.html`. Los estilos de `.buscador__campo` y `.buscador__mensaje` (foco incluido, con `--accent-text`) viven en la sección de componentes de `base.css` y los comparten las tres sin override.
- **Modal**: `.modal-dialog` usa las variables semánticas y se adapta al modo oscuro automáticamente, con `--radius-dialog` y `--shadow-dialog`. Por debajo de 768 px ocupa el ancho de la ventana menos `--space-4` por lado y su alto máximo es `100dvh` menos ese margen; desde 768 px toma el ancho de su contenido (Configuración fija `min-width: 22em` solo desde ese ancho) con un 90 % de alto máximo, y en todos los anchos `max-width` es `min(--size-2xl, 100 % − 2 × --space-4)` para conservar el margen lateral. Las filas de Configuración (`.settings-row`) usan `flex-wrap: wrap`: si la etiqueta y las opciones no caben, las opciones pasan a una segunda línea en vez de provocar scroll horizontal. Todos sus controles miden al menos 44 × 44 px con las tres escalas de letra; las cuadrículas de colores, fondos y dirección usan `max(160px, 10em)` de ancho, porque con menos sus tres columnas bajan de 44 px, y en el interruptor los 44 px son de la etiqueta `.switch`, no del dibujo. El botón de cierre `.modal-close` es neutro (transparente, `--color-text-secondary`, fondo suave con `color-mix()` al pasar el ratón) y mide al menos 44 × 44 px; el estado se expresa con clases excluyentes en `<body>` (`.modal-open` bloquea el scroll con `overflow-y: hidden`, `.modal-closed` lo restaura con `overflow-y: visible`), gestionadas por `utils/dialog.js`. El `<dialog>` referencia `aria-labelledby="modal-title"`, por lo que cada contenido dinámico debe generar un elemento con `id="modal-title"` en cada apertura; `utils/dialog.js` lo mueve a la cabecera fija `.modal-dialog-header`, junto a `.modal-close` (título a la izquierda, botón a la derecha), y solo `.modal-dialog-body` hace scroll, reiniciándose en cada apertura. El layout flex se aplica solo con `.modal-dialog[open]` para no anular el `display: none` que el navegador da al diálogo cerrado. La barra de `.modal-dialog-body` usa `--modal-scrollbar-track`, `--modal-scrollbar-thumb` y `--modal-scrollbar-thumb-hover` (neutros en modo claro, grises `--dn*` en oscuro), con `scrollbar-color`/`scrollbar-width` y pseudoelementos `::-webkit-scrollbar` para WebKit. Las filas condicionales usan `.is-hidden` con `visibility: hidden` (no `display: none`) para no provocar un salto de layout al cambiar el tema de fondo; los swatches de tema llevan un borde interior para distinguir los claros. En alto contraste (`forced-colors: active`) el navegador quita los fondos y las sombras con los que se dibujan los controles de Configuración; el bloque que sigue a las reglas de `.switch` en `base.css` los pinta con colores del sistema y `forced-color-adjust: none`: la opción elegida y el interruptor encendido van en `Highlight`, y los círculos conservan su color, con borde `ButtonText` y un aro `Highlight` en el elegido. El foco pasa ahí a `CanvasText`, porque `--accent-text` sigue al modo del sitio y no al contraste. Un control nuevo del modal que marque su estado con un fondo se añade a ese bloque.
- **Tarjetas**: las cinco tarjetas (`.card-work` y `.card-studies` en `stylesheets/portada.css`; `.juego-card`, `.estudio-card` y `.programa-card` en su hoja de sección) son planas: radio `--radius-card`, margen interior `--space-5`, título en `--font-serif` con `--font-semibold`, sin sombra y sin `transform`. Al pasar el ratón, el fondo pasa a `color-mix()` con un 5 % de `--theme-color` sobre `--color-surface` (sin `color-mix()`, se queda en `--color-surface`) y el borde a `--accent-text` (`--enc-accent` y `--prog-accent` en sus hojas). Con los 6 acentos, el texto sobre el fondo teñido da ≥ 4,89:1 en claro y ≥ 5,55:1 en oscuro; en oscuro el tinte casi no se distingue y la señal es el borde. No volver a elevar las tarjetas con `translateY` ni sombras, ni usar `--theme-color` en su borde: en modo oscuro no se distingue de la superficie. `.lista-estudios` y `.lista-programas` usan `minmax(min(16rem, 100%), 1fr)`: con `minmax(16rem, 1fr)` la columna desborda a 320 px con la escala 1,15.
- **Salto al contenido**: el estilo del enlace `.saltar` vive en la sección de componentes de `stylesheets/base.css` y lo comparten todas las páginas con chrome compartido (portada, tres grillas, artículos y herramientas).
- **Encabezado del navbar**: solo `index.html` mantiene `<h1>Pablo Diaz</h1>`. Las subpáginas (secciones, artículos y herramientas) usan `<span class="navbar-name">Pablo Diaz</span>` para dejar el único `<h1>` al título real de la página; `.navbar-name` comparte estilo con el `h1` del logo en `base.css`. `pages/my-programs/dj/index.html` es la excepción autocontenida.
- **Artículos** (`pages/my-studies/mis-estudios.css`): columna de lectura de `--content-list`, puesta en `.contenedor.lectura`; con `.lectura` sola gana el `max-width: 64rem` de `.contenedor` en `base.css`. Párrafos y listas usan `--leading-relaxed`. `.tl-dr` y `.tabla-contenido` llevan `--radius-card`; `.nota`, `.aviso`, `.tabla`, `pre` y los diagramas, `--radius-lg`. Todos son planos: borde fino y sin sombra. Solo `.nota` y `.aviso` llevan franja lateral, que los distingue entre sí. `.tabla` usa `border-collapse: separate`, porque con `collapse` el borde no se redondea.
- **Barra y menú lateral**: `.navbar` y `.sidebar` usan las variables semánticas (`--color-surface`, `--color-border`, `--color-text`) y siguen el modo claro/oscuro. La barra es plana: borde inferior fino y sin sombra. El cajón entra por la derecha con `translateX` y solo lleva sombra abierto (`.sidebar.active`), para que no asome cuando está cerrado; el velo `.sidebar-overlay` usa `--color-overlay` en claro y `--color-overlay-dark` en oscuro. Los ítems (`.sidebar-item`, `.sidebar-expand`) no llevan líneas divisorias: radio `--radius-lg`, fondo `color-mix()` con un 6 % de `--color-text` al pasar el ratón y alto mínimo `max(44px, 2.75em)`, que mantiene 44 px con `--font-scale` 0,85 (igual en «Menú», «Cerrar» y «Configuración»). El activo lleva texto y barra indicadora en `--accent-text` sobre `color-mix()` con un 8 % de `--theme-color` en `--color-surface`: con los 6 acentos da ≥ 4,69:1 en claro y ≥ 5,56:1 en oscuro. No subir el tinte (en claro, con el verde, el 10 % da 4,56:1 y el 12 %, 4,44:1) ni mezclar `--accent-text`, que en oscuro baja de 4,5:1. Los iconos son `<img>` con blanco fijo y se invierten en modo claro (invariante 10 de `docs/INVARIANTES.md`). No se usa `env(safe-area-inset-*)`: las páginas con chrome compartido no declaran `viewport-fit=cover`, así que valdría 0.
- **Iconos que siguen el color**: `.social-icon` (`stylesheets/portada.css`) pinta el icono con `background-color: currentColor` y usa el SVG como `mask`/`-webkit-mask` vía `--icon: url(...)`; así el icono toma el color del texto y del hover. En alto contraste (`forced-colors: active`) el navegador cambia ese fondo por el de la página y el icono desaparece; por eso usa `forced-color-adjust: none` con `LinkText` en los enlaces y `ButtonText` en el correo. El icono de «Menú», que es un `<img>` blanco, se invierte si además el contraste es claro, igual que los del menú lateral y los de Configuración (invariante 10 de `docs/INVARIANTES.md`). Los SVG usados así (`github.svg`, `linkedin.svg`, `gmail.svg`) pueden llevar `currentColor`, porque solo cuenta su forma. Los iconos cargados con `<img>` no pueden (ver `docs/LIMITACIONES.md`).
- **Transiciones**: variables `--transition-normal`, `--ease-in-out`; se anulan con `prefers-reduced-motion: reduce`. El desplazamiento suave lo define `scroll-behavior` en `html` y se anula igual. No pasar `behavior: "smooth"` a `scrollIntoView()` ni a `scrollTo()`: tiene prioridad sobre los estilos y anima aunque se pida reducir el movimiento.

### Internacionalización

- Idioma principal de la interfaz: Español, con traducciones EN de la interfaz.
- La mayoría de los módulos usan nombres de variables y funciones en inglés. Los scripts clásicos (`scripts/theme-init.js`, `scripts/buscador.js`, `pages/my-studies/js/copiar.js`) y la enciclopedia conservan nombres heredados en español.
- Documentación: español.
- Configuración en `scripts/lang/translations.config.js`; traducciones en `scripts/lang/translations.json` (secciones: `page`, `introSection`, `header`, entre otras).
- **Resolución de claves**: `applyTranslations()` solo busca en `page`, `introSection` y `header` (`LANGUAGE_SECTIONS` de `fnChangeLanguage.js`); una clave nueva va en una de esas secciones y debe ser única entre las tres: el índice por idioma registra un `console.error` si se repite. La clave `name` no se traduce porque es un nombre propio.
- **Cadenas generadas en JS**: las grillas traducen al generarse (`GridWorkExperience()` y `GridEducation()` toman sus textos de `translations.workExperience` y `translations.educations`; `GridGames()`, `GridEstudios()` y `GridProgramas()` toman sus etiquetas de `translations.page[lang]`). Las etiquetas del modal de Configuración usan `data-lang` y las resuelve `applyTranslations()`. Al tocar idioma, cuidar el orden entre `applyTranslations()` y las funciones que regeneran HTML (`GridWorkExperience`, `GridEducation`).
- **Re-render al cambiar de idioma**: `reloadHomeContent()`, `reloadGamesContent()`, `reloadEstudiosContent()` y `reloadProgramasContent()`; cada una no hace nada si su contenedor no existe.
- **Buscador**: `aria-label` y placeholder se marcan con `data-i18n-aria-label` / `data-i18n-placeholder` (claves `search<Seccion>Aria` y `search<Seccion>Placeholder` en `translations.page[lang]`) y `#sin-resultados` usa `data-lang="search<Seccion>Empty"`. `applyTranslations()` escribe el placeholder en `data-buscador-placeholder` y emite `site:languagechange`, que `scripts/buscador.js` escucha sin importar módulos ES. El placeholder es una etiqueta fija por idioma, sin contadores, y usa `--color-text-secondary` (5,7:1 en claro y 8,5:1 en oscuro): `--color-text-disabled` no llega a 4,5:1. `.buscador__mensaje` es un aviso en línea (no usa `showToast()`): superficie teñida con un 8 % de `--amber-normal`, borde fino y borde izquierdo ámbar (`--amber-oscuro`; `--amber-claro` en oscuro; en estudios, `--enc-warning`).
