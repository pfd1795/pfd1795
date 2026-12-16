# Documentación del portafolio

Índice de la documentación del proyecto **pfd1795**. Cada documento tiene un propósito distinto;
mantenerlos sincronizados con el código es parte del mantenimiento (ver `AGENTS.md`).

## Para personas

- [`README.md`](../README.md) — introducción, características, ejecución local, estructura,
  despliegue, limitaciones, contacto y licencia.

## Para agentes y mantenimiento

- [`AGENTS.md`](../AGENTS.md) — reglas para agentes, menú de trabajo, ficha del proyecto y mapa de documentos.
- [`ARQUITECTURA.md`](./ARQUITECTURA.md) — estructura, mapa de módulos, manifiestos, claves de
  `localStorage` y arquitectura JS, CSS, i18n y PWA.
- [`CLAUDE.md`](../CLAUDE.md) — archivo de entrada para Claude Code; solo importa `AGENTS.md`.
- [`CONVENCIONES.md`](./CONVENCIONES.md) — reglas técnicas, estilo de código, formato de la firma y qué documento tocar en cada cambio.
- [`VERIFICACION.md`](./VERIFICACION.md) — cómo servir y comprobar el sitio, áreas y qué revisar al auditar.
- [`guias/`](./guias/) — una guía por orden del menú o por tema; `AGENTS.md` dice cuál abrir.
- [`INVARIANTES.md`](./INVARIANTES.md) — decisiones técnicas no deducibles del código.
- [`LIMITACIONES.md`](./LIMITACIONES.md) — limitaciones y deuda técnica verificadas.
- `AGENTS.md` locales por carpeta (la raíz es la referencia; los locales solo añaden reglas propias):
  - [`pages/my-games/AGENTS.md`](../pages/my-games/AGENTS.md) — reglas de la grilla y de los juegos integrados.
  - [`pages/my-studies/AGENTS.md`](../pages/my-studies/AGENTS.md) — reglas de la enciclopedia.
  - [`pages/my-programs/AGENTS.md`](../pages/my-programs/AGENTS.md) — reglas de la sección Programas.

## Juegos

- [`pages/my-games/README.md`](../pages/my-games/README.md) — guía para agregar y documentar juegos, manifiesto,
  checklist de calidad y solución de problemas.
- Documentación por juego: `pages/my-games/<slug>/README-juego.md`.

## Convenciones

- La documentación describe el estado real del código; el plan, los informes y las tareas se guardan solo en `privado/plan/`, que no se publica.
- Los enlaces Markdown son relativos al archivo que los contiene.
- Las rutas entre comillas invertidas se escriben desde la raíz del repositorio en los documentos de la raíz y de `docs/`, y relativas a su carpeta en los documentos de sección (`AGENTS.md` locales, `pages/my-games/README.md` y `README-juego.md`). Los valores de `src` y `href` se citan tal como aparecen en el HTML.
