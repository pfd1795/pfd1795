# Convenciones

Documentación para agentes. Leer antes de escribir código o de cambiar documentos. Las reglas generales
están en [`AGENTS.md`](../AGENTS.md).

## Reglas técnicas

- **Sin frameworks ni build**: vanilla JS/CSS únicamente; no introducir bundlers, frameworks ni backend.
- **GitHub Pages**: rutas relativas y compatibilidad con despliegue estático desde `main`.
- **Performance**: `loading="lazy"` en imágenes.
- **Juegos**: un juego nuevo se integra copiando su carpeta a `pages/my-games/<slug>/` según el canon visual retro-arcade (`_template/` como base, `neon-snake/` como referencia), con su entrada en `pages/my-games/data/juegos.json` (`status: "published"` solo si está probado) y su `README-juego.md`; no se edita el juego para adaptarlo al chrome del portafolio. Los juegos WebGL 2 (`neon-breach`, `neon-overdrive`, `neon-goal`) se exceptúan del canon y del `index.html` único, y comparten `scripts/utils/glb.js` (invariante 16 de `docs/INVARIANTES.md`).

## Estilo de código

### JavaScript

- **Módulos ES6**: usar `import`/`export` (`type="module"`).
- **Comillas**: simples para strings nuevos (`'texto'`); el código existente mezcla simples y dobles, así que respetar el estilo del archivo que se edite.
- **Punto y coma**: siempre al final de sentencias.
- **Indentación**: 2 espacios.
- **Funciones**: preferir arrow functions para callbacks.
- **Variables**: `const`; `let` solo cuando sea necesario.
- **Nullish**: optional chaining (`?.`) para elementos DOM.

```javascript
import { fn } from './utils.js';

const element = document.querySelector('.class');
element?.addEventListener('click', () => {
  console.log('clicked');
});
```

### CSS

- **Metodología**: BEM-like (`.block-element--modifier`).
- **Variables**: usar el sistema de diseño de la sección `:root` de `stylesheets/base.css`.
- **Nesting**: permitido (CSS moderno nativo).
- **Comentarios**: ninguno (ver «Comentarios en el código»).
- **Unidades**: `rem` para texto, `em` para componentes, `px` para breakpoints.
- **Responsive**: mobile-first con `@media (min-width: 768px)`. Se admiten excepciones puntuales con `@media (max-width: 767px)` cuando complementan un bloque `min-width` existente (p. ej. `base.css`, `portada.css`); no sustituyen al enfoque mobile-first.

```css
.my-component {
  padding: var(--space-4);
  font-size: var(--text-base);

  @media (min-width: 768px) {
    padding: var(--space-8);
  }

  &.active {
    background: var(--theme-color);
  }
}
```

### HTML

- **Comillas**: dobles para atributos (`"value"`).
- **Idioma**: `lang="es"` en `<html>`, salvo en los `index.en.html`, que usan `lang="en"`.
- **Accesibilidad**: alt text en imágenes, atributo `title` en links.
- **Scripts**: `defer type="module"`. Excepciones, todas scripts clásicos (no módulos):
  - `scripts/theme-init.js`: síncrono, sin `defer`, a propósito para aplicar el tema antes del primer pintado.
  - `scripts/buscador.js` (grillas), `pages/my-studies/js/copiar.js` (artículos) y `pages/my-programs/dj/dj.js` (DJ): con `defer`.
  - Los bloques `<script>` inline de los juegos y de las herramientas de `pages/my-programs/`.
- **SEO**: meta tags `description` y `keywords` en portada, grillas y artículos; en los artículos, `keywords` se toma del campo `keywords` de `articulos.json` y se replica en `index.html` e `index.en.html`. Se exceptúan las páginas de juegos y de herramientas (`pages/my-games/<slug>/` y `pages/my-programs/<slug>/`, incluida `pages/my-programs/dj/index.html`).

```html
<script src="./scripts/main.js" defer type="module"></script>
<img src="./assets/image.png" alt="Descripción" loading="lazy" />
```

## Comentarios en el código

El HTML, el CSS y el JavaScript no llevan comentarios: la explicación va en la documentación.

- **Excepciones:** `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `eslint-disable` y shebang, solo por su función técnica y sin usarlos para explicar código.
- **Fuera de alcance:** archivos de configuración y plantillas operativas, cuyos comentarios son necesarios para operar.

## Formato de la firma de agentes IA

La regla está en [`AGENTS.md`](../AGENTS.md#firma-de-agentes-ia-en-el-footer). El detalle:

1. **Firma obligatoria**: todo agente o modelo de IA que aporte al proyecto —con aporte grande o pequeño— añade su nombre en la sección "Agentes de IA" del footer de `index.html` (la portada). La firma es un `<li class="footer-chip footer-chip--ai">` dentro del `<ul class="footer-chips footer-chips--ai">` y solo contiene el nombre del modelo. Las auditorías, que no cambian el sitio, no firman.
2. **Un único lugar permitido**: el footer de la portada es el **único** punto del sitio donde un modelo puede dejar su marca.
3. **Prohibiciones**: un modelo de IA **no puede** dejar marcas de agua, comentarios-firma, nombres de modelo en el código, archivos ni recursos propios, claves de `localStorage` propias, entradas en el manifiesto, textos en `README-juego.md`, contenidos en la enciclopedia ni ninguna otra forma de mención en el resto del sitio.
4. **Aclaraciones del modelo**: si el modelo desea expresar o aclarar algo, va únicamente en la sección "Agentes de IA" del footer de la portada (por ejemplo, en la nota de la sección, que es texto del sitio y se traduce con `data-lang`).
5. **Textos de la sección**: el título, la descripción y la nota son del sitio y se traducen con `data-lang` (`footerAiTitle`, `footerAiText`, `footerAiNote` en `translations.json`). Los nombres de los modelos no se traducen.

## Qué documento tocar por tipo de cambio

| Cambio de código | Docs a actualizar |
| --- | --- |
| Entrada nueva en un manifiesto (`pages/my-games/data/juegos.json`, `pages/my-studies/data/articulos.json`, `pages/my-programs/data/herramientas.json`) | Archivo por `slug` en la carpeta de la sección + entrada en el manifiesto + verificación por HTTP |
| Juego nuevo | `pages/my-games/<slug>/index.html` + `README-juego.md` (un juego WebGL 2 reparte el código en varios archivos: invariante 16 de `docs/INVARIANTES.md`), entrada en `pages/my-games/data/juegos.json`, canon visual en `pages/my-games/README.md` (solo Canvas 2D) |
| Artículo nuevo | `pages/my-studies/<slug>/index.html`, entrada en `pages/my-studies/data/articulos.json` |
| Herramienta nueva | `pages/my-programs/<slug>/index.html`, entrada en `pages/my-programs/data/herramientas.json` |
| Cambio en CSS compartido | `stylesheets/base.css` (una sola vez; las hojas de sección no duplican) |
| Cambio en tema, acento o fondo | `scripts/utils/storage.js`, `scripts/theme-init.js`, `scripts/utils/themeBackgrounds.js` y el inventario de claves de `docs/ARQUITECTURA.md` |
| Cambio en internacionalización | `scripts/lang/translations.json` y las cadenas renderizadas en JS |
| Cambio en sidebar, navbar o modal | `controllers/sidebar/*`, `stylesheets/base.css` |
| Limitación o deuda corregida | Borrar el ítem de `docs/LIMITACIONES.md` y cerrar su tarea en el plan |
| Funcionalidad nueva o eliminada (mayor) | `README.md` y `docs/ARQUITECTURA.md` |

Al publicar una página nueva, añadir su URL a `PRECACHE_URLS`, subir `CACHE_NAME` en `service-worker.js` y actualizar las cifras publicadas en la documentación.

## Dónde se escribe una decisión

Una decisión que el código no explica se escribe en un solo sitio, según su alcance:

- `docs/INVARIANTES.md`, si afecta a más de una página o sección.
- «Decisiones no deducibles del código» de `pages/my-programs/AGENTS.md`, para cada herramienta.
- «Notas de implementación» del `README-juego.md`, para lo interno de un juego.

Las limitaciones van en `docs/LIMITACIONES.md`, con evidencia verificada.
