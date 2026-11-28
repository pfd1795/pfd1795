# Fichas de estudio para la enciclopedia de `pfd1795`

> **Herramienta de desarrollo.** Plantilla para preparar la ficha de un artículo nuevo y pegarla
> en el prompt [`crear-estudios.md`](./crear-estudios.md). El prompt contiene el contexto del
> proyecto, las categorías válidas, las reglas de desempate y el roster de artículos publicados;
> la ficha solo aporta el tema concreto.

## Cómo usar

1. Abre el prompt [`crear-estudios.md`](./crear-estudios.md) y carga el archivo completo.
2. Rellena la plantilla de abajo. Comprueba antes que el slug no figure en el roster del prompt y
   que los artículos de «Ver también» sí estén en él.
3. Pega la ficha en el chat. El agente responde con el bloque `ARCHIVO:` / `CATEGORÍA:`, el HTML
   completo, el bloque de integración y las notas de la entrega.
4. El desarrollador integra el artículo con el bloque de integración del prompt.

> Las fichas solo enlazan a artículos ya publicados (los del roster del prompt). No se guarda aquí
> una lista de temas: las tareas abiertas viven en
> [`docs/informes/trabajo-pendiente.md`](../informes/trabajo-pendiente.md).

## Plantilla de ficha

```text
TEMA: <título del artículo>
SLUG: <identificador en kebab-case, sin la extensión>
CATEGORÍA: <una de las doce categorías válidas>
OBJETIVO: <qué debe saber hacer o entender el lector al terminar>
NIVEL: <básico | intermedio | avanzado>
SECCIONES: <secciones deseadas, separadas por comas>
CÓDIGO: <lenguajes o fragmentos de código que se esperan>
TABLAS / DIAGRAMAS: <qué tablas o diagramas incluir, si los hay>
VER TAMBIÉN: <títulos de artículos del roster relacionados>
```

### Reglas de la ficha

- `SLUG`: kebab-case, sin prefijos redundantes y distinto de los del roster.
- `CATEGORÍA`: una de las doce categorías válidas; debe coincidir con la cabecera del artículo.
- `VER TAMBIÉN`: de 2 a 4 títulos del roster. Si el tema relacionado no existe, se menciona como
  texto plano, sin enlace roto.
- Los campos omitidos se deducen con las reglas de desempate del prompt; no hace falta rellenarlos
  todos.

## Integración

La hace el desarrollador tras publicar el artículo, siguiendo el bloque de integración del
contrato de salida de [`crear-estudios.md`](./crear-estudios.md): entrada en
`pages/my-studies/data/articulos.json`, actualización de `service-worker.js` (URL del precache y
`CACHE_NAME`) y actualización de las cifras y el roster de la documentación. La grilla del índice
se genera sola desde el manifiesto: no editar tarjetas estáticas en
`pages/my-studies/index.html`.
