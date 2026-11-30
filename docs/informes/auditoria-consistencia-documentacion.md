# Auditoría de consistencia interna de documentación

Alcance: `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y `docs/prompts/*`. `docs/HUMANOS.md` se revisó solo para comprobar unicidad. Método: lectura directa, comprobación de enlaces Markdown relativos y anclas, recuento desde manifiestos y sistema de archivos, y búsqueda de historial, plazos, códigos de hallazgo y trackers paralelos. El sitio se sirvió por HTTP; la portada y `/pages/my-studies/` respondieron correctamente. Sin navegador en el entorno, la consola de DevTools no es comprobable. No se consultó el historial de Git. No se verifica la veracidad del comportamiento del código más allá de los conteos exigidos por el guion.

## Comprobaciones

- Enlaces Markdown relativos y anclas del alcance: 89 revisados, 0 rotos.
- Conteos por lectura directa:
  - `pages/my-studies/data/articulos.json`: 42 ítems, 42 `published`, 0 `wip`, 12 categorías.
  - `pages/my-games/data/juegos.json`: 20 ítems, 20 `published`, 0 `wip`, 20 entradas con `updatedAt: null`.
  - `pages/my-programs/data/herramientas.json`: 16 ítems, 11 `published`, 5 `wip`, 5 categorías.
  - Versiones `index.en.html` en `pages/my-studies/*/`: 42.
  - Páginas con `.saltar`: 98, cifra coincidente con `AGENTS.md:517`.
- Unicidad documental: `docs/` es documentación para agentes en español salvo `docs/HUMANOS.md`; los documentos para personas son `README.md` y `docs/HUMANOS.md`; informes, planes y trackers solo en `docs/informes/`.
- Reglas de forma: las menciones a códigos de hallazgo e historial aparecen como norma prohibitiva (`AGENTS.md:35-36`, `docs/README.md:55`), no como contenido activo en los documentos de estado.

## Hallazgos

| Hallazgo | Ubicación | Evidencia | Corrección propuesta |
| --- | --- | --- | --- |
| Etiqueta de categoría desalineada en la herramienta de artículos | `docs/prompts/crear-estudios.md:159-160,175`; `pages/my-studies/data/articulos.json:65-67` | El prompt exige que la categoría coincida literalmente con el texto de la grilla, pero su tabla usa `Seguridad`; el manifiesto define `Seguridad y ciberseguridad` para `cat-seguridad`. | Cambiar la etiqueta de la tabla a `Seguridad y ciberseguridad`. |
| Instrucciones de enlaces internos EN divergentes | `docs/prompts/crear-estudios.md:153-155,379`; `pages/my-studies/AGENTS.md:74-77,99-102` | La regla 8 y el apartado de traducción exigen `index.en.html` cuando exista; las instrucciones de enlaces y el checklist describen solo `../<slug>/index.html`, también para las versiones en inglés. | Matizar las instrucciones: en ES, `index.html`; en EN, `index.en.html` si existe, conservando los fragmentos. |
| Convención de comentarios CSS incompatible con la regla global | `AGENTS.md:39-46,432,437` | La regla obligatoria prohíbe comentarios en código con excepciones técnicas; la sección CSS prescribe `/* ===== Nombre ===== */` y el ejemplo incluye `/* Correcto */`. | Eliminar la prescripción y el comentario del ejemplo; indicar que los comentarios heredados se retiran al modificar el archivo. |
| Plan de trabajo cerrado con estado obsoleto | `docs/informes/plan-traducciones-en.md:3-5,9,11,18,30-32`; `docs/informes/trabajo-pendiente.md:3-17`; `docs/LIMITACIONES.md:37` | El plan afirma que es el único ítem abierto, fija 32 archivos `index.en.html` y `pwa-cache-v58`, y mantiene la tarea abierta. El tracker no incluye crear esas traducciones; el recuento directo es 42 `index.en.html`. | Borrar el plan; no marcarlo resuelto ni anexar historial, según `docs/README.md:52-55`. |

## Sin hallazgos

- Enlaces relativos o anclas rotos en el alcance.
- Trackers, planes o informes fuera de `docs/informes/`.
- Códigos de hallazgo activos, historial o plazos/estimaciones en los documentos de estado.
- Divergencias en los conteos publicados de artículos, juegos y herramientas.
- Documentos para humanos fuera de `README.md` y `docs/HUMANOS.md`.

Los ítems accionables se registran en `docs/informes/trabajo-pendiente.md`, el tracker único. No se han aplicado correcciones ni creado commits.
