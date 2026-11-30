# INVARIANTES.md — Decisiones técnicas no deducibles del código

> 📌 **Decisiones que un agente sin historial podría revertir por error.**
> Cada entrada lleva evidencia `archivo:línea` cuando es aplicable; los archivos binarios se citan
> por ruta. No borrar sin decisión formal.
> Los agentes deben leer este archivo antes de tocar las áreas afectadas.

## 1. Paleta de arcoíris duplicada a propósito

- **Decisión:** la paleta del modo `multicolor` está duplicada en dos sitios y **debe mantenerse así**.
- **Por qué:** `scripts/theme-init.js` es un script clásico que no puede importar módulos ES.
- **Evidencia:** `scripts/utils/themeBackgrounds.js:74` (`RAINBOW_GRADIENT`) y `scripts/theme-init.js:41` (`ARCOIRIS`). Cualquier cambio de paleta se hace en **ambos** sitios.
- **Señal anti-regresión:** no unificar en un solo módulo; no borrar la duplicación.

## 2. Excepción `pages/my-programs/dj/index.html` (autocontenida)

- **Decisión:** `pages/my-programs/dj/index.html` es una estación de música autocontenida con tema y estilos propios (`dj.css`, `dj.js`); no carga el chrome compartido, usa su propio favicon inline y registra el service worker desde `dj.js`.
- **Por qué:** su naturaleza (audio en tiempo real) exige aislamiento.
- **Evidencia:** `pages/my-programs/AGENTS.md:19-22`.
- **Señal anti-regresión:** no replicar esta excepción en herramientas nuevas; no intentar "unificar" `pages/my-programs/dj/index.html` con el chrome compartido.

## 3. CV PDF sin enlazar por decisión del desarrollador

- **Decisión:** `assets/files/Currículum Vitae - Pablo Facundo Diaz.pdf` (100218 bytes) se mantiene en el repositorio **sin enlazar**. Es material para reenlazar si se recupera el botón de descarga.
- **Evidencia:** `docs/LIMITACIONES.md:44` y `assets/files/Currículum Vitae - Pablo Facundo Diaz.pdf` (100218 bytes), sin referencias en HTML, JS ni CSS.
- **Señal anti-regresión:** no borrar el PDF; no añadir enlaces a él sin petición explícita.

## 4. Claves de récord `<slug>_best_v1` y migración

- **Decisión:** cada juego guarda su récord bajo `<slug>_best_v1` en `localStorage`. Los juegos que usaron otra clave migran automáticamente (copian el valor a la clave nueva y borran la antigua al abrir).
- **Evidencia:** `AGENTS.md:375-397` (inventario de claves de `localStorage`); `pages/my-games/AGENTS.md:35-38`.
- **Señal anti-regresión:** no renombrar slugs publicados sin actualizar carpeta, manifiesto y clave; no borrar claves antiguas sin migración.

## 5. Juegos no se adaptan al chrome del portafolio

- **Decisión:** los juegos son estáticos y autocontenidos en `pages/my-games/<slug>/index.html`; no se editan para adaptarlos al chrome del portafolio.
- **Evidencia:** `pages/my-games/AGENTS.md:21-23`.
- **Señal anti-regresión:** no modificar el código de un juego para que encaje en el portafolio; el texto de fallback del `<canvas>` es accesibilidad, no chrome (invariante 12).

## 6. Canon visual retro-arcade y dimensionado de canvas

- **Decisión:** todos los juegos comparten paleta neón oscura, modal `<dialog id="options">`, overlay `.scanlines` y marco máximo de 900×900 px CSS (`--game-max`/`--game-chrome`, buffer nítido vía `renderScale`). `neon-card-match` y `neon-dodge-arena` son la excepción documentada con `--game-max: 560px`.
- **Evidencia:** `pages/my-games/AGENTS.md:35-39`; `AGENTS.md:483-490` (dimensionado del escenario y excepción).
- **Señal anti-regresión:** un juego nuevo copia el chrome; no introduce paletas ni modales propios ni cambia la resolución lógica para achicar/agrandar el marco. No trasladar el `--game-max: 560px` de la excepción a juegos nuevos ni eliminarlo de `neon-card-match` y `neon-dodge-arena`.

## 7. Claves de `localStorage` del sitio

- **Decisión:** las claves de tema/idioma/fondo/dirección/velocidad/escala son las del inventario de `AGENTS.md` § "Inventario de claves de localStorage". Una clave nueva debe reflejarse ahí, en `utils/storage.js` y en `theme-init.js`.
- **Evidencia:** `AGENTS.md:375-397` (inventario de claves de `localStorage`).
- **Señal anti-regresión:** no añadir claves propias sin actualizar los tres sitios; los juegos usan el patrón `<slug>_best_v1` sin colisionar.

## 8. Navegación de las grillas de juegos y programas

- **Decisión:** las tarjetas de `pages/my-games/` y `pages/my-programs/` abren su contenido en la misma pestaña, sin `target="_blank"`; se vuelve a la grilla con el botón «Atrás» del navegador.
- **Por qué:** se alinea con el comportamiento de `pages/my-studies/` y evita la proliferación de pestañas. Los juegos siguen siendo autocontenidos y no se editan para añadir el chrome del portafolio (invariante 5).
- **Evidencia:** `scripts/controllers/juegos/fnJuegos.js` (enlace `.juego-card__jugar`) y `scripts/controllers/programas/fnProgramas.js` (enlace `.programa-card__abrir`), sin `target="_blank"`.
- **Señal anti-regresión:** no reintroducir `target="_blank"` ni `rel="noopener noreferrer"` en esas dos grillas; los enlaces que sí lo usan son externos (redes y créditos en `index.html`, y los generados en `scripts/controllers/home/fnHome.js`).

## 9. Layout flex del modal solo con `[open]`

- **Decisión:** `display: flex` y `flex-direction: column` se declaran en `.modal-dialog[open]`, nunca en `.modal-dialog` a secas.
- **Por qué:** una regla de autor con `display: flex` anula el `display: none` que el navegador aplica a `dialog:not([open])`; el diálogo cerrado queda visible con el botón de cierre sobre el contenido.
- **Evidencia:** `stylesheets/base.css` (bloque `.modal-dialog`).
- **Señal anti-regresión:** no mover esas dos declaraciones al selector base del diálogo; la cabecera y el cuerpo flexibles solo existen mientras el modal está abierto.

## 10. Identidad de la PWA fijada en la raíz

- **Decisión:** `manifest.json` declara `id: "./"` aunque `start_url` sea `./index.html`.
- **Por qué:** sin `id`, la identidad de la app instalada deriva de `start_url` y cambiaría si se decide apuntar a la raíz; fijarla en la raíz de la subruta mantiene una sola identidad y evita instalaciones duplicadas.
- **Evidencia:** `manifest.json:4` (`id`), `:6` (`start_url`) y `:7` (`scope`); sección PWA de `AGENTS.md`.
- **Señal anti-regresión:** no borrar `id` ni cambiarlo a `./index.html` sin decisión formal; mantenerlo relativo para que funcione en la subruta de GitHub Pages.

## 11. Selector del icono de ajustes del modal

- **Decisión:** la regla que invierte `.settings-icon` se escribe contra `html:not(.dark)`, no contra `body:not(.dark)`.
- **Por qué:** el modo se pre-pinta en `<html>` (`scripts/theme-init.js`); con `body:not(.dark)` habría una ventana entre el primer pintado y `DOMContentLoaded` en la que el icono aparecería invertido en modo oscuro.
- **Evidencia:** `stylesheets/base.css` (regla `html:not(.dark) .modal-dialog .settings .settings-icon`).
- **Señal anti-regresión:** no cambiar el selector al `<body>` para «unificar» con el resto del modal.

## 12. Texto de fallback dentro de los canvas

- **Decisión:** los `<canvas>` estáticos de juegos, pizarra y DJ llevan texto hijo visible para cuando el navegador no soporta Canvas; los cinco visualizadores de DJ añaden `role="img"` y `aria-label`.
- **Por qué:** es contenido alternativo y nombre accesible, no un comentario. La regla que prohíbe comentarios en el código no alcanza a este texto visible.
- **Evidencia:** `pages/my-games/<slug>/index.html`, `pages/my-programs/pizarra-dibujo/index.html` y `pages/my-programs/dj/index.html`.
- **Señal anti-regresión:** no vaciar los canvas «para limpiar código» ni quitar `role="img"`/`aria-label` a los visualizadores de DJ.

## 13. Excepción SEO de las páginas autocontenidas

- **Decisión:** las páginas de juegos y herramientas (`pages/my-games/<slug>/index.html` y `pages/my-programs/<slug>/index.html`, incluida `dj/index.html`) no incluyen `<meta name="keywords">`; sí lo incluyen la portada, las tres grillas y los artículos en ambas versiones.
- **Por qué:** son autocontenidas; el manifiesto de juegos no tiene campo `keywords` y el de herramientas no se replica en cada herramienta para no duplicar estado.
- **Evidencia:** `AGENTS.md` § "Estilo de Código" (convención SEO), `pages/my-games/AGENTS.md` y `pages/my-programs/AGENTS.md`.
- **Señal anti-regresión:** no añadir `<meta name="keywords">` a esas páginas «por completar SEO»; sí mantenerlo en artículos ES/EN con el valor de `articulos.json`.