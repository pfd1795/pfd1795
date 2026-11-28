# Verificación de la veracidad de la documentación contra el código

## Alcance y método

Se verificaron las afirmaciones comprobables de `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md`, `pages/my-games/README.md` y `docs/prompts/*`. Quedan fuera `docs/HUMANOS.md`, por instrucción, y los informes puntuales, por no ser documentos de estado.

Cada afirmación se confirmó con lectura directa o búsquedas sobre el código; los conteos se recalcularon desde los manifiestos y el sistema de archivos, no desde la documentación. El sitio se sirvió por HTTP (`python3 -m http.server 8131`) y `/`, `/pages/my-games/`, `/pages/my-studies/`, `/pages/my-studies/css/index.html`, `/pages/my-programs/`, `/pages/my-programs/generador-paletas/index.html`, `/pages/my-games/neon-snake/index.html`, `/service-worker.js`, `/scripts/main.js`, `/scripts/theme-init.js`, `/scripts/buscador.js`, `/stylesheets/base.css` y `/scripts/lang/translations.json` devolvieron `200`. La consola de DevTools no es comprobable desde este entorno sin navegador. No se consultó el historial de Git.

## Resultado global

Los conteos publicados coinciden con el código: 20 juegos publicados, 42 artículos publicados, 11 herramientas publicadas y 5 `wip`; 12 categorías de estudios y 5 de programas; 32 artículos tienen versión en inglés y 10 no la tienen. Coinciden también las cifras de `README.md`, `docs/README.md`, `docs/LIMITACIONES.md`, `pages/my-studies/AGENTS.md`, `pages/my-programs/AGENTS.md` y `pages/my-games/README.md`.

En el estado actual no se reproducen las divergencias sobre la ruta de `copiar.js`, las citas de `docs/INVARIANTES.md`, el roster del prompt de estudios, las rutas de juegos y programas ni la condición de la media query táctil. Los enlaces Markdown del alcance están vigentes (0 rotos). El mapa de módulos, los `export`, los manifiestos, el inventario de `localStorage`, los catálogos de tema, la PWA, la internacionalización y el pre-pintado coinciden con lo documentado.

Las divergencias comprobadas se listan en la tabla siguiente. Cada cambio accionable está registrado en `docs/informes/trabajo-pendiente.md`, el tracker único de tareas abiertas.

## Hallazgos

| Documento | Afirmación | Evidencia | Estado | Corrección propuesta |
| --- | --- | --- | --- | --- |
| `docs/LIMITACIONES.md:48` | «La guía y el código ya aceptan hasta 3 mediante `covers`». | `grep -rn "covers"` solo devuelve esa línea; `scripts/controllers/juegos/fnJuegos.js:46,64-66` lee únicamente `game.cover`; las 20 entradas de `pages/my-games/data/juegos.json` tienen `cover`, no `covers`. | Incorrecto | Quitar la referencia a `covers` y al carrusel; dejar solo la portada única definida en `cover`. |
| `docs/prompts/crear-programas-web.md:90-98,162,342-366,375-472,513` | Desde `pages/my-programs/<slug>/`, los recursos de raíz y la portada se enlazan con `../../`. | Las herramientas reales usan `../../../` (p. ej. `pages/my-programs/generador-paletas/index.html:8,9,182-185,194`), igual que `pages/my-programs/AGENTS.md:17-18,43-46`. El prompt usa `../../` en 31 puntos de raíz. | Incorrecto | Cambiar esas rutas a `../../../`; conservar `../index.html` y `../../my-studies/index.html` / `../../my-games/index.html`. |
| `pages/my-games/README.md:141-142` | «Si un `slug` no cumple el patrón o falta `status`, el juego se omite y se registra un aviso en la consola». | `scripts/controllers/juegos/fnJuegos.js:31-36` llama a `console.warn` solo en la rama de `slug` inválido; un `status` distinto de `published` se filtra en la comparación final, sin aviso. | Parcialmente incorrecto | Separar las dos condiciones: aviso solo para `slug` inválido; omisión silenciosa si no es `published`. |
| `AGENTS.md:210`, `docs/LIMITACIONES.md:30` | «Las cadenas generadas en JS no usan / no vía `data-lang`». | `scripts/controllers/home/fnHome.js:216` y `scripts/controllers/settings/settings.controller.js:90,94,103,120,128,136,144` generan `data-lang`; `scripts/controllers/sidebar/fnChangeLanguage.js:41-57` y `settings.controller.js:155` los resuelven con `applyTranslations()`. | Incorrecto | Matizar: las grillas traducen al generarse, pero «Ver Proyecto» y el modal de Configuración sí usan `data-lang`. |
| `AGENTS.md:517` | «`.saltar` lo comparten la portada y la enciclopedia». | `grep -rl 'class="saltar"' --include=*.html` devuelve 85 archivos: portada, tres grillas, artículos y herramientas con chrome compartido. | Incompleto | Ampliar la descripción a todas las páginas con chrome compartido. |

## Verificado como correcto

- Manifiestos: `version` + `items` en los tres, con `categories` en artículos (12) y herramientas (5). Las 20 entradas de juegos tienen `updatedAt: null`, `cover` con archivo presente y `README-juego.md`; los 42 artículos y las 11 herramientas publicadas tienen su `index.html`.
- Catálogo de `pages/my-games/README.md`: sus 20 filas coinciden con el manifiesto en slug, título y género; las 20 filas de claves de récord y sus claves antiguas aparecen en el código del juego correspondiente.
- Versiones en inglés: 32 archivos `index.en.html`; los 10 slugs ausentes coinciden con `docs/informes/trabajo-pendiente.md`.
- Service Worker: `PRECACHE_URLS` tiene 197 entradas, todas existentes; la plantilla de juegos queda fuera. Las navegaciones usan network-first con respaldo en caché y los assets stale-while-revalidate; `CACHE_NAME` está en `pwa-cache-v55`.
- Mapa de módulos: los `export` y `export default` documentados existen en los archivos citados; `scripts/main.js` monta `HomeController` con `.main-layout` y cada controlador de grilla condicionado a su contenedor, y registra el SW desde `import.meta.url`.
- Internacionalización: 98 claves por idioma en `page`, `introSection`, `home` y `header`, completas en ES/EN y sin colisiones; `footerAi*` existe en ambos idiomas. `applyTranslations()`, `site:languagechange`, `MutationObserver` y las claves `search<Seccion>*` están implementadas.
- Inventario de `localStorage`: las ocho claves del sitio están en `scripts/utils/storage.js` y las seis de pre-pintado en `scripts/theme-init.js`; los catálogos tienen 10 fondos, 7 direcciones, 3 velocidades, 3 escalas y 6 acentos. La paleta arcoíris está duplicada en `scripts/utils/themeBackgrounds.js:74` y `scripts/theme-init.js:41`, y `aclarar()` existe en el pre-pintado.
- Pre-pintado: las 85 páginas con sidebar cargan `scripts/theme-init.js`; los juegos y `pages/my-programs/dj/index.html` no lo cargan, y los 20 juegos registran el SW con un script inline.
- Footer y firma: solo `index.html` contiene `<h1>Pablo Diaz</h1>` y el footer; `Big Pickle` aparece en `index.html:197` y en ningún otro archivo del sitio.
- CSS: el único alias con usos reales es `--color-white`; los alias enumerados como sin uso no tienen referencias. El layout flex del modal está anidado bajo `&[open]` en `stylesheets/base.css`, y los tokens `--footer-accent`, `--enc-accent` y `--prog-accent` están donde la documentación los sitúa.
- Juegos y programas: los 11 juegos enumerados en `AGENTS.md` y la plantilla declaran `--game-max` y `renderScale`; los juegos no incluyen enlace propio de vuelta a la grilla y las herramientas sí tienen «← Volver al índice». Las grillas no usan `target="_blank"` y las tarjetas exponen `data-titulo`, `data-descripcion`, `data-claves` y `data-categoria`.
- Guías locales y prompts: las cifras de `pages/my-studies/AGENTS.md` y `pages/my-programs/AGENTS.md` coinciden con los manifiestos; el roster de `docs/prompts/crear-estudios.md` tiene 42 filas y usa `<slug>/index.html`, con rutas `../../my-games/index.html` y `../../my-programs/index.html`; la media query de `docs/prompts/crear-videojuegos.md` coincide en texto y esqueleto.
- Despliegue y contacto: `.github/workflows/static.yml` publica en `main` y excluye `docs/`, `assets/files/`, la plantilla de juegos y los README internos; el correo de `README.md` coincide con el fijado en `scripts/utils/copyEmail.js`.

Los hallazgos de la tabla se gestionan en `docs/informes/trabajo-pendiente.md`, junto a las 10 traducciones pendientes de la enciclopedia.
