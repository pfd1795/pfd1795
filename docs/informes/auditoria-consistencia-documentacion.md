# Auditoría de consistencia interna de documentación

Alcance: `AGENTS.md` (raíz y locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y `docs/prompts/*`. Excluido `docs/HUMANOS.md`. Método: lectura directa, comprobación de enlaces Markdown relativos/anclas y recuento desde manifiestos/archivos. No se verifica veracidad contra comportamiento del código más allá de conteos exigidos por el guion.

## Comprobaciones

- Enlaces Markdown relativos y anclas del alcance: sin roturas detectadas.
- Conteos por lectura directa:
  - `pages/my-studies/data/articulos.json`: 42 ítems, 42 `published`, 0 `wip`.
  - `pages/my-games/data/juegos.json`: 20 ítems, 20 `published`, 0 `wip`.
  - `pages/my-programs/data/herramientas.json`: 16 ítems, 11 `published`, 5 `wip`.
  - Artículos con `index.en.html` en `pages/my-studies/*/`: 32; faltantes según `docs/LIMITACIONES.md`/tracker: 10.
- Unicidad documental: `docs/` es documentación para agentes en español salvo `docs/HUMANOS.md`; documentos para personas `README.md` y `docs/HUMANOS.md`; informes/trackers en `docs/informes/`.
- Reglas de forma: menciones de códigos de hallazgo e historial aparecen como norma prohibitiva (`AGENTS.md:35-36`, `docs/README.md:55`), no como hallazgos activos.

## Hallazgos

| Hallazgo | Ubicación | Evidencia | Corrección propuesta |
| --- | --- | --- | --- |
| Conteo de páginas con chrome compartido desactualizado | `AGENTS.md:517` | El texto indica “85 páginas con chrome compartido (portada, tres grillas, artículos y herramientas)”. Conteo por definición del propio texto y presencia de `.saltar`: 1 portada + 3 grillas + 42 artículos ES + 32 artículos EN + 10 herramientas con chrome compartido = 88. `pages/my-programs/dj/index.html` queda fuera por excepción autocontenida documentada. | Actualizar la cifra a 88 en `AGENTS.md:517`, o reemplazar el número fijo por la definición sin cifra para evitar deriva. |
| `docs/prompts/fichas-estudios.md` desalineado con el estado actual | `docs/prompts/fichas-estudios.md:18-24`, `docs/prompts/fichas-estudios.md:27-178` | El archivo presenta fichas de trabajo para 7 temas (`typescript`, `accesibilidad`, `nosql`, `ci-cd`, `docker`, `linux-servidores`, `regex`) y texto de “temas pendientes”. Los 7 slugs ya figuran como `published` en `pages/my-studies/data/articulos.json` y están en el roster de `docs/prompts/crear-estudios.md`. | Reescribir el prompt para que sea una plantilla/fuente de fichas vigente: eliminar fichas ya publicadas, retirar lenguaje de pendientes/proceso y dejar instrucciones claras para agregar fichas nuevas solo cuando correspondan. Mantenerlo alineado con el roster y con el tracker único. |
| Fórmula de dimensionado del canvas divergente entre documentos | `docs/prompts/crear-videojuegos.md:555`, `docs/prompts/crear-videojuegos.md:778`, frente a `pages/my-games/README.md:252` | El prompt usa `calc((100dvh - var(--game-chrome)) * W / H)`; el README canónico usa `calc(max(0px, 100dvh - var(--game-chrome)) * W / H)`. Sin el guard, un juego generado desde el prompt puede calcular un ancho negativo cuando `100dvh` es menor que la reserva `--game-chrome`. | Alinear las dos apariciones del prompt con la fórmula del README (incluir `max(0px, …)`) o declarar explícitamente que el prompt genérico simplifica la fórmula. |

## Sin hallazgos

- Enlaces relativos rotos en el alcance.
- Trackers/informes fuera de `docs/informes/`.
- Códigos de hallazgo activos, historial o plazos/estimaciones en el alcance.
- Inconsistencias en conteos de artículos/juegos/herramientas publicados entre README, AGENTS locales y manifiestos.
