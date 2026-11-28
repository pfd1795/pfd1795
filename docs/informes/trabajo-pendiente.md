# Trabajo pendiente

- Marcar `aria-hidden`/`inert` en el panel contraído del acordeón de experiencia, incluida la restauración tras un cambio de idioma en `scripts/controllers/home/fnHome.js`.
- Sustituir por `index.en.html` los 51 enlaces internos de las versiones en inglés de los artículos que apuntan a artículos con traducción, conservando los fragmentos.
- Alinear con `categories[].label` de `data/articulos.json` las etiquetas de categoría de los cinco artículos divergentes, en español y en inglés.
- Unificar el criterio de `--game-max` de `neon-card-match` y `neon-dodge-arena` con la documentación del canon visual.
- Añadir contenido de fallback a los canvas de los juegos, la pizarra y la estación DJ, y nombre accesible a los canvas de DJ.
- Normalizar en `scripts/controllers/settings/settings.controller.js` los valores leídos de `localStorage` antes de marcar opciones y mostrar filas condicionales.
- Re-renderizar la grilla de artículos al cambiar de idioma, desde `scripts/controllers/sidebar/fnChangeLanguage.js`.
- Añadir `<meta name="keywords">` a las páginas internas usando el campo `keywords` de los manifiestos, o exceptuar explícitamente las páginas autocontenidas en la convención.
- Centralizar en `stylesheets/base.css` el CSS compartido de las tres grillas y eliminar las redefiniciones y la regla `main img` sin uso.
- Extraer a `scripts/utils/manifest.js` los helpers `esc`, `getText`, `isValidSlug` y `filterValidItems` repetidos en los tres controladores de grilla.
- Retirar los comentarios heredados de `pages/my-studies/js/copiar.js`, `pages/my-studies/mis-estudios.css` y los SVG de `http/index.html` e `index.en.html` al modificar esos archivos.
- Restaurar el foco y la selección previos en `scripts/utils/copyEmail.js`.
- Fijar el estado del `<body>` al abrir el modal desde `scripts/utils/dialog.js`.
- Añadir `title` a los cuatro enlaces externos del footer sin él.
- Uniformar el orden de carga de `theme-init.js` y el `theme-color` en las páginas con chrome compartido.
