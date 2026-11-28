# Verificación de la veracidad de la documentación contra el código

## Alcance y método

Se verificaron las afirmaciones comprobables de `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md`, `pages/my-games/README.md` y `docs/prompts/*`. Quedan fuera `docs/HUMANOS.md`, por instrucción, y los informes puntuales, por no ser documentos de estado.

Cada afirmación se confirmó con lectura directa o búsqueda sobre el código; los conteos se recalcularon desde los manifiestos y el sistema de archivos, no desde la documentación. El sitio se sirvió por HTTP (`python3 -m http.server 8000`): `/pages/my-studies/` y las 42 páginas `index.en.html` devolvieron `200`, y `node --check service-worker.js` terminó sin errores. Sin navegador en el entorno, la consola de DevTools no es comprobable. No se consultó el historial de Git.

## Resultado global

Los conteos publicados coinciden con el código: 20 juegos publicados, 42 artículos publicados, 11 herramientas publicadas y 5 `wip`; 12 categorías de estudios y 5 de programas; 42 artículos con versión en inglés. Los enlaces Markdown del alcance están vigentes (79 revisados, 0 rotos). La única divergencia comprobada se lista en la tabla siguiente y se gestiona en `docs/informes/trabajo-pendiente.md`, el tracker único.

## Hallazgos

| Documento | Afirmación | Evidencia | Estado | Corrección propuesta |
| --- | --- | --- | --- | --- |
| `AGENTS.md:517` | «`.saltar` ... lo comparten las 88 páginas con chrome compartido (portada, tres grillas, artículos y herramientas)». | `grep -rl 'class="saltar"' --include='*.html' .` devuelve 98 archivos: portada, tres grillas, 42 artículos ES, 42 artículos EN y 10 herramientas con chrome compartido. Los 98 cargan también `scripts/theme-init.js`. | Desactualizado | Cambiar 88 por 98, o reemplazar la cifra fija por la definición de páginas con chrome compartido para evitar deriva. |

## Verificado como correcto

- Manifiestos: `version` + `items` en los tres, con `categories` en artículos (12) y herramientas (5). Las 20 entradas de juegos tienen `cover` con archivo presente y `updatedAt: null`; los 42 artículos y las 11 herramientas publicadas tienen su `index.html`.
- Catálogo de `pages/my-games/README.md`: sus 20 filas coinciden con el manifiesto en slug; las claves de récord y sus claves antiguas aparecen en el código del juego correspondiente.
- Versiones en inglés: 42 archivos `index.en.html`. Los 10 artículos nuevos tienen dos bloques `.volver` recíprocos, «See also» y enlaces internos a la versión EN cuando existe; sus enlaces y anclas están vigentes.
- Service Worker: `PRECACHE_URLS` tiene 210 entradas, todas existentes; incluye las 42 URLs `index.en.html` y excluye la plantilla de juegos. `CACHE_NAME` está en `pwa-cache-v59`. Las navegaciones usan network-first con respaldo en caché y los assets stale-while-revalidate.
- Mapa de módulos: los `export` documentados existen en los archivos citados; `scripts/main.js` monta los controladores condicionados a su contenedor y registra el SW desde `import.meta.url`.
- Internacionalización: 79 claves en `page`, 10 en `introSection`, 5 en `home` y 4 en `header`, completas en ES/EN, con aviso de colisiones en `fnChangeLanguage.js`. `applyTranslations()`, `site:languagechange` y el `MutationObserver` de `scripts/buscador.js` están implementados.
- Inventario de `localStorage`: las ocho claves del sitio están en `scripts/utils/storage.js` y las seis de pre-pintado en `scripts/theme-init.js`. Los catálogos tienen 10 fondos, 7 direcciones, 3 velocidades, 3 escalas y 6 acentos; la paleta arcoíris sigue duplicada en `scripts/utils/themeBackgrounds.js:74` y `scripts/theme-init.js:41`.
- Pre-pintado: las 98 páginas con chrome compartido cargan `scripts/theme-init.js`; los juegos y `pages/my-programs/dj/index.html` no lo cargan, y los 20 juegos publicados registran el SW con un script inline.
- Footer y firma: solo `index.html` contiene `<h1>Pablo Diaz</h1>` y el footer; la firma de IA del footer aparece solo en `index.html`.
- CSS: el único alias con usos reales es `--color-white`; `display: flex` del modal sigue anidado bajo `&[open]` en `stylesheets/base.css`, y los tokens `--footer-accent`, `--enc-accent` y `--prog-accent` están donde la documentación los sitúa.
- Juegos y programas: los 11 juegos enumerados en `AGENTS.md` y la plantilla declaran `--game-max` y `renderScale`; los juegos no incluyen enlace propio de vuelta a la grilla y las herramientas sí tienen «← Volver al índice». Las grillas no usan `target="_blank"` y las tarjetas exponen `data-titulo`, `data-descripcion`, `data-claves` y `data-categoria`.
- Guías locales y prompts: las cifras de `pages/my-studies/AGENTS.md` y `pages/my-programs/AGENTS.md` coinciden con los manifiestos; el roster de `docs/prompts/crear-estudios.md` tiene 42 filas; la fórmula de `docs/prompts/crear-videojuegos.md` coincide con `pages/my-games/README.md:252`.
- Despliegue y contacto: `.github/workflows/static.yml` publica en `main` y excluye `docs/`, `assets/files/`, la plantilla de juegos y los README internos; el correo de `README.md` coincide con el fijado en `scripts/utils/copyEmail.js`.
