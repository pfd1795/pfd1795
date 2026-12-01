> Nota de verificación (estado actual): todas las conclusiones de este informe coinciden con el código actual. No hay divergencias abiertas. Tracker: `docs/informes/trabajo-pendiente.md` (vacío).

# Verificación de la veracidad de la documentación contra el código

## Alcance y método

Se verificaron las afirmaciones comprobables de `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md`, `pages/my-games/README.md` y `docs/prompts/*`. Queda fuera `docs/HUMANOS.md`, por instrucción. Los informes de `docs/informes/` se consultan solo para contrastar sus cifras con el código.

Cada afirmación se confirmó con lectura directa o búsqueda con `grep -n` sobre el código; los conteos se recalcularon desde los manifiestos y el sistema de archivos, no desde la documentación. El sitio se sirvió por HTTP (`python3 -m http.server 8017`): `/`, `/pages/my-games/`, `/pages/my-studies/`, `/pages/my-programs/`, `/pages/my-studies/css/index.html` y `/pages/my-programs/generador-paletas/index.html` devolvieron `200`. No hay navegador en el entorno, así que la consola de DevTools no es comprobable. No se consultó el historial de Git.

## Resultado global

Los conteos publicados coinciden con el código: 20 juegos publicados, 42 artículos publicados con 42 versiones `index.en.html`, 11 herramientas publicadas y 5 `wip`; 12 categorías de estudios y 5 de programas. Los enlaces Markdown del alcance están vigentes. El tracker único es `docs/informes/trabajo-pendiente.md`, que no contiene ítems abiertos.

## Hallazgos

No hay divergencias abiertas. Las cifras y las referencias del tracker único están alineadas con el código.

## Verificado como correcto

- Manifiestos: `version` + `items` en los tres, con `categories` en artículos (12) y herramientas (5); las 20 entradas de juegos tienen `cover` con archivo presente; los 42 artículos y las 11 herramientas publicadas tienen su `index.html`; los 5 `wip` no tienen carpeta, según el patrón documentado.
- Catálogo de `pages/my-games/README.md`: sus 20 filas coinciden con el manifiesto; las claves de récord y sus migraciones aparecen en el código del juego correspondiente.
- Versiones en inglés: 42 `index.en.html`; las `keywords` del manifiesto coinciden con los dos HTML de cada artículo.
- Mapa de módulos: los `export` documentados existen en los archivos citados; `scripts/main.js` monta los controladores condicionados a su contenedor y registra el SW desde `import.meta.url`.
- Pre-pintado y preferencias: las ocho claves del sitio están en `scripts/utils/storage.js` y las seis de pre-pintado en `scripts/theme-init.js`; las 98 páginas con chrome cargan `theme-init.js` y los juegos y `pages/my-programs/dj/index.html` no lo hacen.
- Catálogos y paletas: 10 fondos, 7 direcciones, 3 velocidades, 3 escalas y 6 acentos; la paleta arcoíris sigue duplicada en `scripts/utils/themeBackgrounds.js` y `scripts/theme-init.js`.
- Internacionalización: eventos `site:languagechange` y `storage`, índice de claves con aviso de colisiones, `applyTranslations()` y `MutationObserver` del buscador implementados.
- Grillas: filtro `published` y validación de slug en juegos; `wip` con `comingSoon` y sin enlace en estudios y programas; `data-titulo`, `data-descripcion`, `data-claves` y `data-categoria` presentes; ningún `target="_blank"` en las grillas de sección.
- PWA: `manifest.json` con `id: "./"`, `start_url: "./index.html"` e iconos 192/512 presentes; las 211 URLs del precache existen e incluyen las 42 versiones en inglés y excluyen la plantilla; navegaciones network-first y assets stale-while-revalidate; los 20 juegos publicados registran el SW con un script inline.
- Chrome compartido: 98 páginas con `theme-init.js`, `.saltar` y `main.js`; único `<h1>Pablo Diaz</h1>` en la portada; `base.css` antes de la hoja de sección y ningún `@import`.
- Accesibilidad y CSS: 27 canvas con texto de fallback, visualizadores de DJ con `role="img"` y `aria-label`, `.modal-dialog` con cabecera fija y `.is-hidden` con `visibility: hidden`, `--color-white` como único alias con usos, acentos `--footer-accent`/`--enc-accent`/`--prog-accent` y `--game-max` de 900 px con las dos excepciones de 560 px documentadas.
- Enlaces y reglas internas: 77 enlaces Markdown vigentes, sin plazos, estimaciones, códigos de hallazgo ni trackers paralelos; `docs/informes/trabajo-pendiente.md` es el tracker único.
