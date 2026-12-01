> Nota de verificación (estado actual): todos los hallazgos de este informe se re-verificaron contra el código actual y están resueltos. No hay tareas abiertas derivadas de este informe. Tracker: `docs/informes/trabajo-pendiente.md` (vacío).

# Auditoría de consistencia interna de documentación

Alcance: `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y `docs/prompts/*`. `docs/HUMANOS.md` se revisó solo para comprobar unicidad. Método: lectura directa, comprobación de enlaces Markdown relativos y anclas, recuento desde los manifiestos y el sistema de archivos, y búsqueda de historial, plazos, estimaciones, códigos de hallazgo y trackers paralelos. No se verifica la veracidad del comportamiento del código más allá de los conteos exigidos por el guion. No se consultó el historial de Git.

## Comprobaciones

- Enlaces Markdown relativos y anclas del alcance: 53 revisados, 0 rotos. No hay enlaces Markdown absolutos en los documentos del alcance; las URLs de producción y contacto aparecen como texto y son coherentes entre sí.
- Conteos por lectura directa:
  - `pages/my-studies/data/articulos.json`: 42 ítems, 42 `published`, 0 `wip`, 12 categorías y 42 versiones `index.en.html`.
  - `pages/my-games/data/juegos.json`: 20 ítems, 20 `published`, 20 entradas con `updatedAt: null`.
  - `pages/my-programs/data/herramientas.json`: 16 ítems, 11 `published`, 5 `wip`, 5 categorías.
  - Páginas con `.saltar`: 98, cifra coincidente con `AGENTS.md:521`.
- Unicidad documental: `docs/` es documentación para agentes en español salvo `docs/HUMANOS.md`; los documentos para personas son `README.md` y `docs/HUMANOS.md`; informes, planes y trackers solo en `docs/informes/`. El tracker único `docs/informes/trabajo-pendiente.md` contiene los ítems de esta auditoría.
- Reglas de forma: las menciones a códigos de hallazgo e historial aparecen como norma prohibitiva (`AGENTS.md:35-36`, `docs/README.md:55`), no como contenido activo en los documentos de estado. Tampoco hay plazos ni estimaciones.
- Instrucciones para agentes: el menú de trabajo, la checklist de arranque y el protocolo de mantenimiento son aplicables y no introducen fases ni tareas fuera del tracker.

## Hallazgos

| Hallazgo | Ubicación | Evidencia | Impacto | Corrección propuesta |
| --- | --- | --- | --- | --- |
| La invariante del dimensionado no recoge la excepción de 560 px | `docs/INVARIANTES.md:42-43` | Dice que «todos los juegos» comparten marco máximo de 900×900 px, mientras `AGENTS.md:483-490` y `pages/my-games/AGENTS.md:35-39` documentan `neon-card-match` y `neon-dodge-arena` con `--game-max: 560px`. La cita `AGENTS.md:482-488` omite la línea 489. | Un agente podría revertir una excepción deliberada. | Reformular la decisión como «los juegos que usan `--game-max`, salvo las dos excepciones documentadas» y actualizar las citas a `AGENTS.md:483-490` y `pages/my-games/AGENTS.md:35-39`. |
| `LIMITACIONES.md` omite la grilla de estudios en el re-render por idioma | `docs/LIMITACIONES.md:32` | La lista menciona portada, juegos y programas, pero `AGENTS.md:308` documenta `reloadEstudiosContent()` para actualizar etiquetas de UI al cambiar ES/EN. | Descripción incompleta de un comportamiento documentado. | Incluir la grilla de estudios y `reloadEstudiosContent()` en la lista, con la salvedad de que no hace nada si su contenedor no existe. |
| El prompt de artículos no mantiene todos los recuentos publicados | `docs/prompts/crear-estudios.md:649-650` | Indica actualizar el número solo en `README.md` y `docs/LIMITACIONES.md`, pero `pages/my-studies/AGENTS.md:101` también fija «42 artículos publicados». | Al agregar un artículo quedaría un recuento desactualizado. | Añadir `pages/my-studies/AGENTS.md` a la lista de documentos cuyo conteo debe actualizarse, o quitar el número fijo de su checklist. |
| El prompt de artículos no indica precachear la versión EN opcional | `docs/prompts/crear-estudios.md:150-155,645-647` | Permite generar `index.en.html`, pero el bloque de integración solo añade `./pages/my-studies/SLUG/index.html` al precache. `AGENTS.md:495` y `README.md:20` afirman que el SW incluye las versiones en inglés. | Un artículo con traducción podría publicarse sin precachear su versión EN. | Añadir al bloque de integración que, si se genera `index.en.html`, se incluya también `./pages/my-studies/SLUG/index.en.html` en `PRECACHE_URLS` y se suba `CACHE_NAME`. |

## Sin hallazgos

- Enlaces relativos o anclas rotos en el alcance.
- Trackers, planes o informes fuera de `docs/informes/`.
- Códigos de hallazgo activos, historial o plazos/estimaciones en los documentos de estado.
- Divergencias en los conteos publicados de artículos, juegos y herramientas.
- Documentos para humanos fuera de `README.md` y `docs/HUMANOS.md`.

Los ítems accionables se registran en `docs/informes/trabajo-pendiente.md`, el tracker único. No se han aplicado correcciones de código ni creado commits.
