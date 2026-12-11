# LIMITACIONES.md — Limitaciones y problemas conocidos

> 📌 **Índice de las limitaciones que el sistema tiene hoy**, con evidencia verificada.
> Si al trabajar aparece una nueva limitación, se agrega aquí con evidencia (archivo y símbolo).
> Las decisiones intencionadas están en [`INVARIANTES.md`](./INVARIANTES.md) y el funcionamiento,
> en [`ARQUITECTURA.md`](./ARQUITECTURA.md).

## Arquitectura y ejecución

- Sitio completamente estático: sin backend, API, base de datos ni autenticación.
- Sin build, sin gestor de dependencias, sin tests automatizados y sin linting. La única automatización es el despliegue de GitHub Pages. No hay minificación ni bundling, a propósito.
- Es obligatorio servir por HTTP. `file://` bloquea los módulos ES y la importación de JSON por CORS.
- GitHub Pages publica el repositorio en una subruta; todas las rutas deben ser relativas.
- No hay configuración por entorno ni variables de entorno.

## Compatibilidad de navegador

- Requiere navegadores modernos: módulos ES, import attributes (`with { type: "json" }`), CSS nesting y `<dialog>`.
- Mejoras progresivas con respaldo: sin `IntersectionObserver`, el scrollspy usa un respaldo por posición al hacer scroll (`scripts/controllers/sidebar/fnSectionNav.js`); sin `color-mix()` ni `@view-transition`, la página sigue funcionando con menor fidelidad visual.

## Preferencias y almacenamiento

- Tema, idioma, fondo, dirección, velocidad y escala se guardan en `localStorage`. Si el navegador lo bloquea, se usan los valores por defecto y no se persiste nada.
- La escucha de `storage` de `scripts/theme-init.js` no cubre `event.key === null` (`localStorage.clear()` en otra pestaña); sí lo cubren los controladores de `controllers/sidebar/`.

## Internacionalización

- El contenido de la enciclopedia (`pages/my-studies/`) está en español, con versiones en inglés opcionales artículo por artículo (`index.en.html`).
- Los juegos (`pages/my-games/<slug>/`) están solo en español; en la grilla solo se traducen el título y la etiqueta del botón.
- Los títulos, descripciones, categorías y palabras clave de artículos y herramientas no se traducen; solo cambian las etiquetas de UI generadas en JS.
- Los artículos y herramientas conservan el `lang` de su contenido: elegir EN no cambia su `<html lang>`.

## Contenido y assets

- Los iconos cargados con `<img>` no heredan el color del texto: el SVG se renderiza como documento independiente y `currentColor` resuelve a negro. Por eso los iconos del menú lateral fijan el blanco en el propio SVG, con `fill="#FFFFFF"` en los de relleno (evidencia: `assets/icons/gamepad.svg`) o `stroke="#FFFFFF"` en los de trazo (evidencia: `assets/icons/build.svg`). No usar `currentColor` en iconos cargados con `<img>`; para un icono que siga el color del tema, usar el patrón `mask` de `.social-icon` (ver `docs/ARQUITECTURA.md`, sección CSS).
- El correo que copia `utils/copyEmail.js` está fijado en el código. Si cambia, hay que actualizarlo ahí, en `copyEmailError` de `scripts/lang/translations.json` (ES y EN) y en la información de contacto.
- `pages/my-programs/dj/index.html` no tiene enlace propio de vuelta al índice de herramientas (evidencia: sin coincidencias de `Volver` en ese archivo), a diferencia del resto de herramientas; el retorno depende del botón «Atrás» del navegador.
- Solo `neon-raycaster` tiene fecha registrada en `updatedAt`; las otras 20 entradas de `pages/my-games/data/juegos.json` usan `null` (no se rellenan: ver la regla 4 de `pages/my-games/AGENTS.md`).

## Deuda técnica

- **Editor de textos** (`pages/my-programs/editor-text/index.html`): abrir y guardar un `.txt` no siempre devuelve los mismos bytes. Un archivo que solo contiene un salto de línea se abre como documento vacío y se guarda vacío, y los saltos `\r\n` se guardan como `\n` (evidencia: `abrirArchivo` quita el salto final y parte las líneas por `/\r?\n/`; `guardarTXT` descarga `textoPlano()`, que lee el `innerText` del editor, con las líneas separadas por `\n`).
- **Validador de YAML** (`pages/my-programs/validador-de-yaml/index.html`): validador básico sin dependencias externas; no comprueba anclas, etiquetas ni estilos de flujo avanzados (lo declara la propia interfaz, junto al campo de entrada). Puede no detectar la mezcla de elementos de secuencia y claves-valor en el mismo nivel de indentación. No se sustituye por una librería externa porque el sitio es estático vanilla sin build (evidencia: función `validar()`).

## Sin probar en condiciones reales

- Neon Rhythm: la compensación de latencia de audio no está probada con auriculares Bluetooth (evidencia: `heardTime` en `pages/my-games/neon-rhythm/index.html`).
- Neon Match-3: los toques no están probados en una pantalla de 390 px (evidencia: `resize` en `pages/my-games/neon-match-3/index.html`).
- DJ: los controles táctiles `#loopEndBtn` y `#padErase` no están probados en un teléfono real.
- DJ: la extensión `.m4a`/`.ogg` de la grabación, usada solo si falla la conversión a WAV, no está probada (evidencia: `pages/my-programs/dj/dj.js`).
- La instalación de la PWA desde la página del DJ no está probada.
- DJ: si dos pestañas tienen cambios, el autoguardado conserva la última que guarda (evidencia: clave `nexus-gs-autosave` en `pages/my-programs/dj/dj.js`).
