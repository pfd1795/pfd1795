# Documentación del portafolio

Índice de la documentación del proyecto **pfd1795**. Cada documento tiene un propósito distinto;
mantenerlos sincronizados con el código es parte del mantenimiento (ver `AGENTS.md`).

## Para personas

- [`README.md`](../README.md) — introducción, características, ejecución local, estructura,
  despliegue, limitaciones, contacto y licencia.

## Para agentes y mantenimiento

- [`AGENTS.md`](../AGENTS.md) — reglas, comandos, verificación manual, convenciones de código y
  protocolo de mantenimiento.
- [`ARQUITECTURA.md`](./ARQUITECTURA.md) — estructura, mapa de módulos, manifiestos, claves de
  `localStorage` y arquitectura JS, CSS, i18n y PWA.
- [`CLAUDE.md`](../CLAUDE.md) — importa `AGENTS.md` y añade las adaptaciones para Claude Code.
- [`INVARIANTES.md`](./INVARIANTES.md) — decisiones técnicas no deducibles del código.
- [`LIMITACIONES.md`](./LIMITACIONES.md) — limitaciones y deuda técnica verificadas.
- [`informes/trabajo-pendiente.md`](./informes/trabajo-pendiente.md) — plan y registro único de tareas; los informes de auditoría van en la misma carpeta.
- `AGENTS.md` locales por carpeta (la raíz es la referencia; los locales solo añaden reglas propias):
  - [`pages/my-games/AGENTS.md`](../pages/my-games/AGENTS.md) — reglas de la grilla y de los juegos integrados.
  - [`pages/my-studies/AGENTS.md`](../pages/my-studies/AGENTS.md) — reglas de la enciclopedia.
  - [`pages/my-programs/AGENTS.md`](../pages/my-programs/AGENTS.md) — reglas de la sección Programas.

## Juegos

- [`pages/my-games/README.md`](../pages/my-games/README.md) — guía para agregar y documentar juegos, manifiesto,
  checklist de calidad y solución de problemas.
- Documentación por juego: `pages/my-games/<slug>/README-juego.md`.

## Convenciones

- La documentación describe el estado real del código; los informes, planes y tareas solo se guardan en `docs/informes/`.
- Los enlaces Markdown son relativos al archivo que los contiene.
- Las rutas entre comillas invertidas se escriben desde la raíz del repositorio en los documentos de la raíz y de `docs/`, y relativas a su carpeta en los documentos de sección (`AGENTS.md` locales, `pages/my-games/README.md` y `README-juego.md`). Los valores de `src` y `href` se citan tal como aparecen en el HTML.
