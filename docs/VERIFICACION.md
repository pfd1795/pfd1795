# Verificación

Documentación para agentes. Cómo comprobar un cambio y qué revisar al auditar. No hay tests ni linting:
la comprobación es manual.

## Servir el sitio

No requiere build ni instalación de dependencias. Es **obligatorio** servir el sitio por HTTP: abrir `index.html` con `file://` no funciona porque los módulos ES y la importación de JSON quedan bloqueados por CORS.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

`--bind 127.0.0.1` hace que solo responda a este equipo. Sin él, cualquiera en la misma red puede leer la carpeta entera, incluido lo que git ignora. Para probar en un móvil hay que usar `--bind 0.0.0.0`; ciérralo al terminar.

Luego abrir `http://localhost:8000/` (o el puerto que corresponda).

## Despliegue

Automático: GitHub Pages publica la rama `main` (carpeta raíz) en cada push, sin workflow propio. El push lo hace el desarrollador.
Se publica el contenido completo del repositorio, documentación incluida.

- **Mantener `.nojekyll` en la raíz:** hace que GitHub Pages publique los archivos tal cual, sin procesarlos con Jekyll.

## Verificación manual

1. **Servir por HTTP** (`python3 -m http.server 8000 --bind 127.0.0.1` → `http://localhost:8000/`).

2. **Páginas a cargar según lo modificado:**

   | Cambio afecta a… | Cargar |
   | --- | --- |
   | `base.css`, `sidebar/`, `main.js`, `theme-init.js`, `utils/storage.js`, `utils/themeBackgrounds.js`, `utils/themeColors.js`, `utils/assets.js` | `/`, `/pages/my-games/`, `/pages/my-studies/`, `/pages/my-programs/` y una subpágina de estudio (p. ej. `/pages/my-studies/css/index.html`) |
   | `controllers/home/`, `portada.css`, `utils/copyEmail.js`, `utils/toast.js` | `/` (portada) |
   | `lang/` | `/` y las tres grillas (`/pages/my-games/`, `/pages/my-studies/`, `/pages/my-programs/`), en ES y EN |
   | `utils/manifest.js` | `/pages/my-games/`, `/pages/my-studies/` y `/pages/my-programs/` |
   | `controllers/juegos/`, `pages/my-games/data/juegos.json`, `juegos.css` | `/pages/my-games/` |
   | `pages/my-games/neon-breach/`, `pages/my-games/neon-overdrive/`, `scripts/utils/glb.js` | `/pages/my-games/neon-breach/` y `/pages/my-games/neon-overdrive/` (ver «Verificación local» en `pages/my-games/AGENTS.md`) |
   | `pages/my-games/neon-goal/`, `scripts/utils/glb.js` | `/pages/my-games/neon-goal/`: carga sin 404 ni errores en consola; el jugador se mueve, pasa y tira con teclado y con toques; suena al jugar; la pausa detiene el reloj, calla la música y el público, y se puede reanudar; en «Liga», un partido terminado sale en la tabla y sigue tras recargar |
   | `controllers/mis-estudios/` | `/pages/my-studies/` |
   | `controllers/programas/` | `/pages/my-programs/` |
   | `service-worker.js`, `manifest.json` | `/` con DevTools → Application: el SW se activa con el `CACHE_NAME` nuevo, la precarga no avisa de fallos en consola y la página carga sin red |
   | `pages/my-studies/` (contenido, `mis-estudios.css`, manifiesto `data/articulos.json`) | `/pages/my-studies/` y una subpágina de `<slug>/index.html` (p. ej. `/pages/my-studies/css/index.html`) |
   | `pages/my-programs/` (contenido, `programas.css`, manifiesto `data/herramientas.json`) | `/pages/my-programs/` y una herramienta de `/pages/my-programs/<slug>/` (p. ej. `/pages/my-programs/generador-paletas/index.html`) |
   | `scripts/buscador.js` | `/pages/my-studies/`, `/pages/my-programs/` y `/pages/my-games/` (mensaje `#sin-resultados` y textos ES/EN vía `site:languagechange`) |
   | Modal de Configuración (`settings.controller.js`, `utils/dialog.js`) | `/` y `/pages/my-games/` (apertura desde el footer del sidebar) |

3. **Checklist funcional en el navegador:**
   - Consola de DevTools sin errores (los módulos ES fallidos se ven ahí).
   - Navegador moderno: módulos ES, `import … with { type: "json" }`, CSS nesting y `<dialog>`; `IntersectionObserver`, `color-mix()` y `@view-transition` son mejoras con respaldo (ver `docs/LIMITACIONES.md`).
   - Diseño adaptable, en las páginas con chrome compartido: sin scroll horizontal a 320, 375, 768, 1024 y 1440 px de ancho, y objetivos táctiles de al menos 44 px.
   - Sidebar: el scrollspy marca la sección visible; abrir/cerrar deja `inert` solo en el fondo y devuelve el foco al botón que lo abrió.
   - Modal de Configuración: idioma, tamaño de fuente, modo claro/oscuro, acento y fondo de página (dirección/velocidad según tema) persisten tras una recarga dura.
   - Idioma ES/EN: la portada y las tres grillas se re-renderizan con las cadenas correctas (en estudios y programas, títulos, descripciones y categorías siguen en español: ver `docs/LIMITACIONES.md`); las grillas traducen al generarse, mientras que el modal de Configuración usa `data-lang` resuelto por `applyTranslations()`.
   - Tema sin parpadeo: tras recarga dura, el fondo y el acento correctos se pintan antes del primer frame (lo aplica `scripts/theme-init.js`, único en todo el sitio).
   - En `pages/my-games/`: las tarjetas del manifiesto se renderizan, las portadas cargan, el buscador filtra por título, descripción, tecnología y género y los lanzamientos navegan en la misma pestaña (sin `target="_blank"`).
   - En `pages/my-studies/`: el tema del portafolio se respeta y el buscador filtra y muestra/oculta `#sin-resultados`.
4. **Registros en consola permitidos:** los avisos de `utils/storage.js` cuando `localStorage` está bloqueado (modo privado) son esperables; cualquier otro error es un problema.

## Áreas

| Área | Qué abarca |
| --- | --- |
| **Núcleo y PWA** | `index.html`, `manifest.json`, `service-worker.js`, `scripts/**`, `stylesheets/**` y `assets/` |
| **Juegos** | `pages/my-games/`: grilla, manifiesto `data/juegos.json` y cada `<slug>/` |
| **Estudios** | `pages/my-studies/`: grilla, manifiesto `data/articulos.json` y cada artículo |
| **Programas** | `pages/my-programs/`: grilla, manifiesto `data/herramientas.json` y cada herramienta |
| **Documentación** | `AGENTS.md` (raíz y locales), `CLAUDE.md`, `README.md`, `docs/`, `pages/my-games/README.md` y los `README-juego.md` |

Un juego, un artículo o una herramienta puede auditarse como un área propia.

## Qué revisar al auditar

Además de lo que indica `docs/guias/auditar.md`:

**Código:**

- Inyección de HTML: `innerHTML` con datos no confiables y enlaces externos sin `rel`.
- Accesibilidad y rutas no relativas.
- Páginas publicadas que faltan en `PRECACHE_URLS`.
- Coherencia de los manifiestos `data/*.json` con las carpetas `<slug>/`.
- Diferencias con `docs/INVARIANTES.md`, `docs/LIMITACIONES.md`, `docs/CONVENCIONES.md` y el `AGENTS.md` de la carpeta.
- Comentarios fuera de las excepciones y firmas de modelos fuera del footer de la portada.
- No proponer frameworks, bundlers ni dependencias externas, ni reintroducir lo marcado como `Eliminado:`, `DEPRECATED` o «no usar en código nuevo».

**Documentación:**

- Citas `archivo:línea`, módulos, funciones y exports: que existan.
- Claves de `localStorage` y de `translations.json`, entradas de manifiestos, `PRECACHE_URLS` y la tabla de «Verificación manual».
- Cifras publicadas (juegos, artículos, herramientas, claves): recontarlas contra los manifiestos y las carpetas.
- Los `AGENTS.md` locales solo añaden reglas de su carpeta y no contradicen al de la raíz.
