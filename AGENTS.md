# AGENTS.md - Guía para Agentes de Código

## Descripción del Proyecto

Portafolio web personal desarrollado con HTML, CSS y JavaScript vanilla. Sitio estático desplegado en GitHub Pages.

**URL de producción:** https://pfd1795.github.io/pfd1795/

**Documentación vigente:** `README.md` (introducción y ejecución para personas), `AGENTS.md` (arquitectura, convenciones y limitaciones para agentes), `AGENTS.md` locales en `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/` (reglas propias de cada carpeta; los agentes los combinan con el de la raíz), `docs/README.md` (índice de la documentación), `pages/my-games/README.md` (cómo agregar y documentar juegos), `docs/HUMANOS.md` (apuntes para desarrolladores humanos, bajo demanda), `docs/INVARIANTES.md` (decisiones no deducibles) y `docs/LIMITACIONES.md` (limitaciones verificadas). `docs/prompts/` contiene herramientas para desarrolladores: solo leerlas cuando se pida explícitamente. No hay fases en el repositorio; las tareas abiertas están solo en `docs/informes/trabajo-pendiente.md` y el estado real está en el código y en esta guía. Los informes de auditoría y el tracker de trabajo pendiente, cuando se generen, viven exclusivamente en `docs/informes/`.

---

## Reglas obligatorias

### ❌ Prohibido hacer commits o push

Los agentes IA **no pueden** hacer commits, push, ni modificar el repositorio Git bajo ninguna circunstancia. Solo leer, analizar y proponer cambios. Los commits son manuales y los realiza el desarrollador.

### ⏱️ Sin plazos ni estimaciones

No hay fechas límite, días estimados ni urgencias. Tampoco hay entregas planificadas: cada agente trabaja a su ritmo y se prefiere una implementación bien hecha, verificada y documentada antes que la rapidez.

### 📚 Documentación exclusiva para agentes IA

La documentación técnica (`AGENTS.md`, `AGENTS.md` locales, `docs/`) está escrita **exclusivamente para agentes IA, en español**, salvo `docs/HUMANOS.md`, que es un **documento de apoyo para desarrolladores humanos** (apuntes de onboarding: decisiones, objetivos, módulos y aclaraciones). No es fuente de verdad: no se consulta ni se actualiza en planes de agentes ni en tareas automáticas; solo se edita a petición explícita. Los documentos para personas son `README.md` (oficial) y `docs/HUMANOS.md`. Prohibido crear otros documentos para humanos.

### 📁 Carpeta exclusiva para informes, auditorías, fases, tareas y hallazgos

Los informes de auditoría, planes de trabajo, listas de pendientes, trackers y demás hallazgos se guardan **única y exclusivamente** en `docs/informes/` (la carpeta se crea la primera vez que haga falta). No crear estos archivos en ninguna otra ubicación del repo. El resto de la documentación describe **el estado actual del código**, no el proceso que llevó a él.

**Tracker único de trabajo pendiente:** `docs/informes/trabajo-pendiente.md` es el único documento de tareas abiertas del repo. Toda tarea pendiente nueva se agrega ahí; al cerrar un ítem se **borra** (nunca se marca resuelto ni se anexa historial). No crear trackers ni informes paralelos.

Consecuencias obligatorias:

- **Nada de códigos de hallazgo.** No inventar prefijos tipo `B1`, `L-*`, `O-*`, `SEC-*`, `TAREA-*` ni escribirlos en títulos de tests o comentarios: no existe documento que los defina, así que quedan como referencias muertas.
- **Nada de historial.** No escribir "se eliminó X", "antes hacía Y", "hasta el <fecha>". Lo que sí se conserva es la **señal anti-regresión** (`Eliminado:`, `DEPRECATED`, "no usar en código nuevo"): sin ella un agente futuro re-agrega código muerto o usa APIs deprecadas.
- Si al trabajar aparece una limitación, se agrega a `docs/LIMITACIONES.md` con evidencia verificada.

### 🚫 Prohibido escribir comentarios en el código

Aplica a **todo el código del proyecto, existente o nuevo**: HTML, CSS y JavaScript. Toda información sobre funciones, archivos o lógica extra vive en la **documentación para agentes** (`AGENTS.md` y `docs/`), nunca en el código.

- **Excepciones (únicas):** pragmas técnicos funcionales — `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, shebang — limitados a su función sintáctica. Prohibido usarlos para explicar código.
- **Fuera de alcance:** archivos de configuración y plantillas operativas (`.env.example`, `docker-compose*`, templates, `package.json`), cuyos comentarios son necesarios para operar.
- **Cumplimiento:** por disciplina, con revisión en cada cambio (sin guard automático).
- **Estado:** la regla aplica a código nuevo y modificado; el código existente puede contener comentarios heredados, pendientes de retirar.

### 🔍 No revisar historial de git

Los agentes **no deben** ejecutar `git log`, `git show`, `git diff` ni ningún comando que acceda al historial de commits, a menos que el usuario lo solicite explícitamente. Trabajar únicamente con los archivos actuales del repositorio.

### 💬 Interacción con el usuario mediante menús

En toda bifurcación, decisión, planificación, resolución o cierre de tarea, el agente **debe** usar la herramienta `question` con 2-4 opciones concretas cuando sea posible, en lugar de pedir texto libre. La opción recomendada va **primera** y lleva `(Recomendado)`. No imprimir el menú como texto plano ni depender de que el usuario escriba la opción. Al terminar una tarea o una planificación, preguntar si continuar o concluir, con opciones sugeridas, por ejemplo: `Siguiente tarea recomendada (Recomendado)`, `Otra tarea`, `Auditar/verificar`, `Concluir la sesión`. El agente **puede sugerir concluir** en cualquier momento —también en tareas breves—, sin esperar a que la sesión sea larga o difícil. Cuando lo haga, deja primero documentado en el tracker único (`docs/informes/trabajo-pendiente.md`) qué tareas quedaron pendientes; si no quedan, no crear archivos ni notas. Un chat muy prolongado acumula contexto y aumenta el riesgo de olvidar decisiones, repetir trabajo o entrar en bucles, así que cerrar con el registro al día preserva la calidad. No dejar planes ni registros de cierre fuera del proyecto salvo petición explícita del usuario. Si el usuario elige concluir, informar que la sesión puede cerrarse y no proponer más trabajo salvo nueva instrucción. Esta regla no sustituye el disparador `@AGENTS.md`: ese menú sigue siendo el único que se abre con la mención exacta.

---

## Arranque de sesión y menú de trabajo

### Arranque con `@AGENTS.md`

Si el usuario envía como **único contenido escrito** la mención `@AGENTS.md` (con o sin espacios alrededor, y aunque el cliente expanda esa mención adjuntando el archivo), **llamar a la herramienta `question`** con un único ítem:

- `question`: `Proyecto entendido. ¿En qué quieres trabajar?`
- `header`: `Menú de trabajo`
- `options` (en este orden):
  1. `Auditar la documentación (consistencia interna)`
  2. `Auditar el código del proyecto completo`
  3. `Verificar la veracidad de la documentación contra el código`
  4. `Ver tareas pendientes sugeridas`
  5. `Sugerir y planificar la próxima tarea pendiente recomendada`

No incluir una opción de texto libre adicional: la herramienta `question` la agrega automáticamente y cumple el rol de "Otra tarea (la describo yo)".

No imprimir la lista como texto plano, no leer archivos, no ejecutar comandos y no usar herramientas distintas de `question`: este caso **no** cuenta como "empezar a trabajar" y por lo tanto **no activa** la checklist "Antes de empezar a trabajar". El texto del archivo adjuntado automáticamente por la mención no se considera una instrucción adicional. Si el mensaje incluye cualquier otra cosa además de la mención, proceder normalmente.

No existe disparador por `listo` ni por variantes: `listo` significa "terminé" y **no** abre el menú. El menú solo se muestra con `@AGENTS.md`.

Al recibir la selección, ejecutar el guion correspondiente sin pedir instrucciones adicionales. Excepciones: la opción 4 solo lista y espera elección; la opción 5 presenta el plan y espera confirmación antes de ejecutar. Si el usuario escribe su propia tarea (campo de texto libre), aplicar el guion 6.

### Guiones de las opciones

#### 1. Auditar la documentación (consistencia interna)

Auditar la documentación de forma interna, sin compararla contra el código.

Alcance: `AGENTS.md` (raíz y locales en `pages/my-games/`, `pages/my-studies/`, `pages/my-programs/`), `README.md`, `docs/README.md`, `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y `docs/prompts/*` (excepto `docs/HUMANOS.md`).

- Enlaces vigentes (relativos y absolutos).
- Unicidad: `docs/` es documentación para agentes en español (salvo `docs/HUMANOS.md` de apoyo); documentos para humanos = `README.md` y `docs/HUMANOS.md`; no hay planes, fases ni informes activos fuera de `docs/informes/`.
- Conteos publicados: artículos en `pages/my-studies/data/articulos.json`, juegos en `pages/my-games/data/juegos.json`, herramientas en `pages/my-programs/data/herramientas.json`; verificar por lectura directa, no de memoria.
- Ausencia de historial, plazos, estimaciones, códigos de hallazgo y trackers paralelos.
- Instrucciones claras y aplicables por un agente IA.

Entregable: informe en `docs/informes/` con hallazgo, ubicación y corrección propuesta; los ítems accionables se agregan a `docs/informes/trabajo-pendiente.md`. No verificar firmas, APIs ni citas contra código: eso es la opción 3. No modificar docs de estado en esta auditoría.

#### 2. Auditar el código del proyecto completo

Auditar el código completo del portafolio: HTML, CSS, JavaScript y manifiestos JSON.

Alcance: errores, bugs, lógica incorrecta, duplicación, código muerto, vulnerabilidades y desviaciones de las convenciones de `AGENTS.md` (estilo, rutas relativas, módulos ES, accesibilidad, PWA).

Método:

- Usar `grep -n` o lectura directa antes de afirmar cualquier cosa.
- Servir por HTTP (`python -m http.server 8000`) y cargar las páginas indicadas en la tabla de verificación manual; revisar la consola de DevTools sin errores.
- No ejecutar `git log`, `git show`, `git diff` ni ningún comando de historial.
- No proponer reintroducir código marcado como eliminado o deprecado.

Entregable: informe en `docs/informes/` con hallazgo, evidencia `archivo:línea`, impacto y corrección sugerida. Cada hallazgo accionable se agrega como ítem a `docs/informes/trabajo-pendiente.md` (una tarea = un cambio acotado), sin códigos de hallazgo, sin fechas y sin historial. No ejecutar correcciones ni hacer commits en esta tarea.

#### 3. Verificar la veracidad de la documentación contra el código

Verificar la veracidad de la documentación contra el código.

Alcance: toda afirmación verificable de `AGENTS.md` (raíz y locales), `README.md`, `docs/**` (excepto `docs/HUMANOS.md`), `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y `pages/my-games/README.md`.

Método:

- Confirmar cada afirmación con `grep -n` o lectura directa del archivo citado; no reproducir docs de memoria.
- Revisar citas, exports, manifiestos, conteos y rutas.

Entregable: informe en `docs/informes/` con tabla `documento / afirmación / evidencia / estado / corrección propuesta`, más los ítems accionables en `docs/informes/trabajo-pendiente.md`. No editar docs de estado durante esta verificación.

#### 4. Ver tareas pendientes sugeridas

Leer `docs/informes/trabajo-pendiente.md` si existe y listar los ítems abiertos con su alcance y un orden sugerido. Si no existe el tracker, listar la deuda técnica y las limitaciones de `AGENTS.md` (raíz y locales) como ítems sugeridos. No ejecutar ninguno: esperar a que el usuario elija un número. Nunca ejecutar todos juntos; se respeta "una tarea = un cambio acotado". Al cerrar la tarea elegida, borrarla del tracker (y de `AGENTS.md` si aplica).

#### 5. Sugerir y planificar la próxima tarea pendiente recomendada

Sugerir y planificar la próxima tarea pendiente recomendada, sin ejecutarla.

Método:

- Leer `AGENTS.md` (raíz y locales), `README.md`, `docs/README.md` y `docs/informes/trabajo-pendiente.md` si existe.
- Excluir tareas bloqueadas o fuera de alcance.
- Elegir UNA sola tarea por impacto, dependencias, verificabilidad con grep/lectura y posibilidad de cerrarla con verificación manual + documentación.
- Reverificar sus citas y cifras contra el código antes de planificar.

Entregable: el plan se presenta en el chat; la tarea recomendada se gestiona en `docs/informes/trabajo-pendiente.md`, que es el único registro de pendientes. Los planes de trabajo se guardan dentro del proyecto, en `docs/informes/`. No dejar planes fuera del proyecto salvo petición explícita del usuario.

- Tarea elegida y motivo.
- Plan: pasos, archivos de código y docs a tocar, verificación manual (páginas a cargar y checklist).
- Criterios de cierre: verificación manual sin errores en consola, documentación afectada actualizada, ítem borrado del tracker si aplica.
- Detenerse e informar "listo para ejecutar el plan". No ejecutar hasta recibir confirmación.

#### 6. Otra tarea

Si el usuario escribió su tarea en el campo de texto libre, usar esa descripción; si no, pedir al usuario que la describa. Luego aplicar el protocolo normal: checklist "Antes de empezar a trabajar", convenciones de código, verificación manual, documentación afectada en la misma tarea.

> Estos guiones son la fuente ejecutable de las opciones del menú. No depender de `docs/prompts/`: solo se leen a pedido explícito.

### Antes de empezar a trabajar

1. Leer `AGENTS.md` (raíz y los locales relevantes de la carpeta tocada).
2. Leer `README.md` y `docs/README.md`.
3. Consultar `docs/LIMITACIONES.md` y `docs/INVARIANTES.md` antes de tocar áreas críticas (tema, i18n, manifiestos, juegos, PWA).
4. Servir el sitio por HTTP (obligatorio) y verificar según la tabla de "Verificación manual (para agentes)".
5. Respetar las convenciones de estilo (JS/CSS/HTML) y las reglas de mantenimiento de `AGENTS.md`.
6. No modificar datos personales del desarrollador; la firma de IA solo va en el footer de la portada.

---

## Comandos

### Desarrollo Local

No requiere build ni instalación de dependencias. Es **obligatorio** servir el sitio por HTTP: abrir `index.html` con `file://` no funciona porque los módulos ES y la importación de JSON quedan bloqueados por CORS.

```bash
# Servidor local simple (elegir una opción)
python -m http.server 8000
npx serve .
```

Luego abrir `http://localhost:8000/` (o el puerto que corresponda).

### Despliegue

Automático via GitHub Actions en push a `main` (`.github/workflows/static.yml`).

### Verificación manual (para agentes)

El proyecto no tiene tests ni linting; validar los cambios de esta forma:

1. **Servir por HTTP** (obligatorio; `file://` bloquea módulos ES y JSON):

   ```bash
   python -m http.server 8000
   # → http://localhost:8000/
   ```

2. **Páginas a cargar según lo modificado:**

   | Cambio afecta a… | Cargar |
   | --- | --- |
   | `base.css`, `sidebar/`, `main.js`, `theme-init.js` | `/`, `/pages/my-games/`, `/pages/my-studies/` y una subpágina de estudio (p. ej. `/pages/my-studies/css/index.html`) |
   | `controllers/home/`, `lang/` | `/` (portada) |
   | `controllers/juegos/`, `pages/my-games/data/juegos.json` | `/pages/my-games/` |
   | `pages/my-studies/` (contenido, `mis-estudios.css`, manifiesto `data/articulos.json`) | `/pages/my-studies/` y una subpágina de `<slug>/index.html` (p. ej. `/pages/my-studies/css/index.html`) |
   | `pages/my-programs/` (contenido, `programas.css`, manifiesto `data/herramientas.json`) | `/pages/my-programs/` y una herramienta de `/pages/my-programs/<slug>/` (p. ej. `/pages/my-programs/generador-paletas/index.html`) |
   | `scripts/buscador.js` | `/pages/my-studies/`, `/pages/my-programs/` y `/pages/my-games/` (mensaje `#sin-resultados` y textos ES/EN vía `site:languagechange`) |
   | Modal de Configuración (`settings.controller.js`, `utils/dialog.js`) | `/` y `/pages/my-games/` (apertura desde el footer del sidebar) |

3. **Checklist funcional en el navegador:**
   - Consola de DevTools sin errores (módulos ES fallidos se ven ahí).
   - Navegador moderno: módulos ES, `import … with { type: "json" }`, `<dialog>`, `IntersectionObserver`, `color-mix()`.
   - Sidebar: scrollspy marca la sección visible; abrir/cerrar deja `inert` solo en el fondo y devuelve el foco al botón que lo abrió.
   - Modal de Configuración: idioma, tamaño de fuente, modo claro/oscuro, acento y fondo de página (dirección/velocidad según tema) persisten tras una recarga dura.
   - Idioma ES/EN: la portada y las grillas de juegos y programas se re-renderizan con las cadenas correctas; las grillas traducen al generarse, mientras que «Ver Proyecto» y el modal de Configuración usan `data-lang` resuelto por `applyTranslations()`.
   - Tema sin parpadeo: tras recarga dura, el fondo y el acento correctos se pintan antes del primer frame (lo aplica `scripts/theme-init.js`, único en todo el sitio).
   - En `pages/my-games/`: las tarjetas del manifiesto se renderizan, las portadas cargan, el buscador filtra por título, descripción, tecnología y género y los lanzamientos navegan en la misma pestaña (sin `target="_blank"`).
   - En `pages/my-studies/`: el tema del portafolio se respeta y el buscador filtra y muestra/oculta `#sin-resultados`.
4. **Registros en consola permitidos:** los avisos de `utils/storage.js` cuando `localStorage` está bloqueado (modo privado) son esperables; cualquier otro error sí es un problema.

---

## Estructura del Proyecto

```
├── README.md               # Introducción y ejecución para personas
├── AGENTS.md               # Guía técnica para agentes
├── docs/                   # Documentación organizada
│   ├── README.md           # Índice de la documentación
│   ├── informes/           # Informes de auditoría y tracker de trabajo pendiente
│   └── prompts/            # Herramientas de desarrollo (leer solo a pedido)
│       ├── crear-estudios.md        # Prompt para crear artículos de la enciclopedia
│       ├── fichas-estudios.md       # Plantilla de ficha para artículos nuevos (tema, slug, categoría)
│       ├── crear-videojuegos.md     # Prompt genérico para crear juegos web retro
│       └── crear-programas-web.md   # Prompt para crear herramientas de la sección programas
├── index.html              # Entrada principal (portada)
├── manifest.json           # Manifiesto de instalación PWA
├── service-worker.js       # Precaching y respuestas offline de la PWA
├── favicon.svg             # Icono del sitio
├── pages/                  # Secciones del sitio
│   ├── my-studies/         # Enciclopedia de informática (contenido educativo)
│   │   ├── AGENTS.md       # Reglas locales de la enciclopedia para agentes
│   │   ├── index.html      # Índice con buscador; grilla generada desde data/articulos.json
│   │   ├── mis-estudios.css # Estilos específicos de la enciclopedia
│   │   ├── <slug>/         # Un artículo por carpeta (index.html; index.en.html opcional)
│   │   ├── data/articulos.json # Manifiesto de la grilla de artículos
│   │   └── js/copiar.js    # Botón «Copiar» de los bloques de código (solo artículos)
│   ├── my-games/           # Grilla y juegos arcade (guía en pages/my-games/README.md)
│   │   ├── AGENTS.md       # Reglas locales de la grilla y los juegos para agentes
│   │   ├── index.html      # Grilla generada desde pages/my-games/data/juegos.json
│   │   ├── README.md       # Cómo agregar juegos
│   │   ├── juegos.css      # Estilos específicos de la grilla de juegos
│   │   ├── data/juegos.json # Manifiesto de la grilla de juegos
│   │   ├── _template/      # Plantilla base para juegos nuevos
│   │   └── <slug>/         # Un juego por carpeta (index.html + README-juego.md)
│   └── my-programs/        # Programas y herramientas (ver pages/my-programs/AGENTS.md)
│       ├── AGENTS.md       # Reglas locales de la sección para agentes
│       ├── index.html      # Índice con buscador; grilla desde data/herramientas.json
│       ├── programas.css   # Estilos específicos de la sección
│       ├── <slug>/         # Una carpeta por herramienta (index.html); ver pages/my-programs/AGENTS.md
│       └── data/herramientas.json # Manifiesto de la grilla de herramientas
├── scripts/                # Módulos ES6 (compartidos por todo el sitio)
│   ├── main.js             # Punto de entrada
│   ├── theme-init.js       # Pre-pintado del tema (script clásico síncrono, único)
│   ├── buscador.js         # Buscador de grillas (script clásico configurable)
│   ├── controllers/        # Controladores de UI
│   │   ├── home/           # Grillas y modales de contenido (experiencia, estudios, proyectos)
│   │   ├── juegos/         # Grilla de juegos desde el manifiesto
│   │   ├── mis-estudios/   # Grilla de artículos desde el manifiesto
│   │   ├── programas/      # Grilla de herramientas desde el manifiesto
│   │   ├── sidebar/        # Menú lateral: tema, idioma, scrollspy, acentos y fondos
│   │   └── settings/       # Modal de configuración
│   ├── utils/              # Utilidades
│   └── lang/               # Internacionalización
├── stylesheets/            # CSS compartido
│   ├── base.css            # Base compartida: reset, tokens, layout, modal, componentes, navbar y sidebar
│   └── portada.css         # Estilos específicos de la portada
└── assets/                # Imágenes e iconos
```

### Mapa de módulos JavaScript

Inventario archivo → exportaciones → responsabilidad. Si se añade, renombra o cambia
el propósito de un módulo, actualizar esta tabla como parte del cambio.

**Punto de entrada y pre-pintado**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `scripts/main.js` | — (script principal) | Monta `InitModalDialog`, `SidebarController` (si existe `#HomePage`), `HomeController` (si existe `.main-layout`) y los controladores de grilla (`JuegosController` si existe `.juegos-grid`, `MisEstudiosController` si existe `.estudios-grid`, `ProgramasController` si existe `.programas-grid`) tras `DOMContentLoaded`. Registra también el Service Worker (PWA). |
| `scripts/theme-init.js` | IIFE clásica (no módulo) | Aplica modo, acento, fondo y escala desde `localStorage` antes del primer pintado en **todas las páginas del portafolio y sus secciones** (portada, `pages/my-games/`, `pages/my-studies/`, `pages/my-programs/` y artículos/herramientas con chrome compartido). Salvo los juegos y `pages/my-programs/dj/index.html`, autocontenidos. Es el único script de pre-pintado; duplica las claves de `utils/storage.js` a propósito. `aclarar()` admite hsl, hex y rgb/rgba; si no puede derivar la variante clara, conserva el valor por defecto de `base.css`. |
| `scripts/buscador.js` | IIFE clásica (no módulo) | Buscador único de las grillas: filtra las tarjetas del término (normaliza mayúsculas y tildes) y usa `#sin-resultados` como mensaje vacío. Las tarjetas deben exponer `data-titulo`, `data-descripcion`, `data-claves` y `data-categoria`; en juegos, `data-claves` se arma con `technologies` y el género traducido del manifiesto. Se configura por `data-attributes` del input `#buscador` (`data-buscador-tarjetas`, `data-buscador-placeholder`); la recarga tras renders dinámicos la resuelve un `MutationObserver`. Escucha el evento DOM `site:languagechange` para volver a leer `data-buscador-placeholder` al cambiar de idioma. |

**Controladores — `controllers/home/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `home.controller.js` | `default HomeController()` | Inicializa las grillas de la portada. |
| `fnHome.js` | `GridWorkExperience()`, `GridEducation()`, `GridProjects()`, `reloadHomeContent(expandedPanelId = null)` | Genera el HTML de cada grilla (cadenas tomadas de `translations.home[lang]` e `introSection`) y re-renderiza al cambiar de idioma, conservando la tarjeta de experiencia expandida. La expandida mantiene su columna y las demás se apilan en la contraria (`--works-collapsed`); tras un cambio de idioma se restaura por `work.id`, estable entre traducciones. |

**Controladores — `controllers/juegos/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `juegos.controller.js` | `default JuegosController()` | Carga el manifiesto `pages/my-games/data/juegos.json`, lo valida y dispara el render de la grilla. |
| `fnJuegos.js` | `GridGames()`, `reloadGamesContent()` | Genera las tarjetas desde el manifiesto (etiquetas por idioma desde `translations.page[lang]`) y marca `data-categoria` en cada una; re-renderiza al cambiar de idioma. |

**Controladores — `controllers/mis-estudios/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `mis-estudios.controller.js` | `default MisEstudiosController()` | Dispara el render de la grilla de artículos. |
| `fnMisEstudios.js` | `GridEstudios()`, `reloadEstudiosContent()` | Genera las categorías y tarjetas de artículos desde `pages/my-studies/data/articulos.json` (mismo esquema que juegos.json). Contenido solo en español; re-renderiza al cambiar de idioma para actualizar las etiquetas de UI. |

**Controladores — `controllers/programas/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `programas.controller.js` | `default ProgramasController()` | Dispara el render de la grilla de herramientas. |
| `fnProgramas.js` | `GridProgramas()`, `reloadProgramasContent()` | Genera las categorías y las tarjetas desde `pages/my-programs/data/herramientas.json` (mismo esquema que juegos.json). Contenido solo en español; las etiquetas de UI se toman de `translations.page[lang]`. |

**Controladores — `controllers/sidebar/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `sidebar.controller.js` | `default SidebarController()` | Abre/cierra el menú, marca `inert` en el fondo, gestiona el foco de retorno y marcar el enlace activo. |
| `fnSectionNav.js` | `default sectionNav()` | Scrollspy con `IntersectionObserver` y respaldo por posición cuando no está disponible: marca `.active` y abre el submenú cuando la sección es hija. |
| `fnChangeLanguage.js` | `sectionLanguage()` (default), `applyTranslations()` | Toggle ES/EN y actualización de `[data-lang]`, `[data-i18n-title]`, `[data-i18n-aria-label]` y `[data-i18n-placeholder]` (este último escribe `data-buscador-placeholder`). Tras re-renderizar emite el evento DOM `site:languagechange` para que `scripts/buscador.js` recalcule su placeholder. Las claves se resuelven desde un índice único por idioma armado con las 4 secciones en orden fijo; un aviso en consola señala cualquier colisión. |
| `fnThemeMode.js` | `themeMode()` (default), `updateModeText()` | Alterna claro/oscuro y actualiza el texto del botón correspondiente. |
| `fnThemeColor.js` | `default themeColor()` | Aplica el acento activo (`--theme-color`, `--theme-color-soft`) desde `utils/themeColors.js`; el nombre guardado solo decide qué swatch queda marcado y el color pintado sale de `theme-color-value` para evitar un salto tras el pre-pintado. La variante clara se deriva con `color-mix()` para valores no canónicos. |
| `fnBackgroundTheme.js` | `default backgroundTheme()` | Aplica tema de fondo, dirección del degradado y velocidad (`--page-*`). |
| `fnFontScale.js` | `default fontSize()` | Aplica la escala tipográfica (`--font-scale`) de 0.85 / 1 / 1.15. |

Los controladores de idioma, modo, acento, fondo y escala también reaplican el estado al recibir un evento `storage` (incluido `event.key === null`, que cubre `localStorage.clear()`), sin reescribir la clave afectada.

**Controladores — `controllers/settings/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `settings.controller.js` | `openSettingsModal()` | Genera el contenido del modal de Configuración en cada apertura; las escuchas de los controles se delegan sobre `document` desde los controladores de `controllers/sidebar/`, por lo que sobreviven al re-render dinámico. |

**Utilidades — `utils/`**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `assets.js` | `ICONS_URL` | URL absoluta de `assets/icons/` vía `import.meta.url`, válida en raíz y subcarpetas. |
| `copyEmail.js` | `copyEmail()` | Copia el correo (fijado en el código) con `navigator.clipboard`, con respaldo `execCommand` si falla o no está disponible. |
| `dialog.js` | `ModalDialog()`, `InitModalDialog()` | Crea y conecta el `<dialog>` compartido (Configuración y educación), coloca el título `#modal-title` y `.modal-close` en la cabecera fija `.modal-dialog-header` y mantiene el estado de `<body>` con `.modal-open` / `.modal-closed`. |
| `manifest.js` | `esc`, `getText`, `isValidSlug`, `filterValidItems` | Helpers compartidos por las tres grillas: escapado de texto, resolución ES/EN, validación de slug y filtrado de entradas válidas; `filterValidItems` acepta una etiqueta para el aviso de slug inválido. |
| `storage.js` | getters/setters por clave + `STORAGE_KEY_*` | Acceso seguro a `localStorage` con valores por defecto y captura de errores. |
| `themeBackgrounds.js` | `BACKGROUND_THEMES`, `GRADIENT_DIRECTIONS`, `PSYCHEDELIC_SPEEDS`, `FONT_SCALE_OPTIONS` | Catálogos únicos de los temas de fondo, 7 direcciones, 3 velocidades y 3 escalas. |
| `themeColors.js` | `THEME_COLORS`, `getThemeColorDef` | Fuente única de los 6 acentos disponibles. |

**Internacionalización y scripts clásicos de sección**

| Archivo | Exporta | Responsabilidad |
| --- | --- | --- |
| `scripts/lang/translations.config.js` | `currentLanguage`, `setCurrentLanguage()` | Estado global del idioma (`es` \| `en`) leído por todas las grillas. |
| `scripts/lang/translations.json` | datos JSON | Claves de la UI (`page`, `introSection`, `home`, `header`, …). |
| `pages/my-studies/js/copiar.js` | IIFE clásica (no módulo) | Botón “Copiar” sobre los bloques de código de los artículos: copia con `navigator.clipboard` (respaldo `execCommand`), dedentando la sangría. Solo en páginas de estudio. |

### Manifiestos de contenido

Las tres grillas de sección usan el **mismo esquema de manifiesto**: una clave raíz
`version` (formato) y un array `items`; en `pages/my-studies/` y `pages/my-programs/` hay además
un array `categories` (`id` + `label {es}`) que ordena y agrupa las tarjetas. Cada
entrada lleva `slug` (validado con `/^[a-z0-9-]+$/`, más laxo que kebab-case
estricto), `title`, `description`,
`status: "published" \| "wip"` y campos propios de la sección (`cover`/`year`/`genre`/`updatedAt` en
juegos; `keywords`/`category` en artículos y herramientas; `icon`/`technologies` en
herramientas). En juegos solo aparecen las entradas `published` con slug válido; en
`pages/my-studies/` y `pages/my-programs/` se muestran también las `wip` con la etiqueta de UI
`comingSoon` («Próximamente») y sin enlace, siempre que el slug sea válido. Las URLs no
van en el manifiesto: se construyen como `<patrón de la sección>/<slug>…`.

| Manifiesto | Grilla | Contenido de las entradas |
| --- | --- | --- |
| `pages/my-games/data/juegos.json` | `.juegos-grid` | Juegos en `pages/my-games/<slug>/index.html` |
| `pages/my-studies/data/articulos.json` | `.estudios-grid` | Artículos en `pages/my-studies/<slug>/index.html` |
| `pages/my-programs/data/herramientas.json` | `.programas-grid` | Herramientas en `pages/my-programs/<slug>/index.html` |

### Inventario de claves de `localStorage`

Referencia única de preferencias. Recuerda: una clave nueva debe reflejarse aquí,
en `utils/storage.js` y en `theme-init.js` (único script de pre-pintado).

| Clave | Valores posibles | Escribe | Lee | Por defecto |
| --- | --- | --- | --- | --- |
| `theme-mode` | `dark` \| `light` | `fnThemeMode` (vía `utils/storage.js`) | `theme-init.js` | `dark` |
| `theme-color` | nombre de acento en `themeColors.js` (`blue`\|`red`\|…) | `fnThemeColor` | `utils/storage.js` (`getThemeColor`) | `blue` |
| `theme-color-value` | color CSS, p. ej. `hsl(210 75% 28%)` | `fnThemeColor` | `theme-init.js` | `hsl(210 75% 28%)` |
| `theme-background` | `default` \| color \| `multicolor` (`BACKGROUND_THEMES`) | `fnBackgroundTheme` | `theme-init.js` | `default` |
| `gradient-direction` | una de `GRADIENT_DIRECTIONS` | `fnBackgroundTheme` | `theme-init.js` | `topToBottom` |
| `psychedelic-speed` | `lento` \| `normal` \| `rapido` | `fnBackgroundTheme` | `theme-init.js` | `normal` |
| `font-scale` | `0.85` \| `1` \| `1.15` | `fnFontScale` | `theme-init.js` | `1` |
| `language` | `es` \| `en` | `fnChangeLanguage` | `fnChangeLanguage`, `settings.controller.js` | `es` |
| `<slug>_best_v1` | número u objeto JSON (récord del juego; algunos juegos guardan `{record, bestLevel}` o un mapa por canción) | cada juego en `pages/my-games/<slug>/` | el propio juego | — (propio de cada juego) |

Los juegos que antes usaban otra clave migran la clave antigua automáticamente (copian el valor
a la clave `<slug>_best_v1` y borran la antigua la primera vez que se abre el juego). El mapa
completo de claves actuales y antiguas está en `pages/my-games/README.md` (sección "Claves de
récord"). Además del récord, algunos juegos guardan preferencias propias con el patrón
`<slug>_…_v1` (p. ej. `neon-snake_settings_v1` o `neon-maze_sfx_v1`): son claves privadas de cada
juego, documentadas en `pages/my-games/README.md`, y no deben borrarse al limpiar el inventario.

---

## Estilo de Código

### Comentarios

Prohibido escribir comentarios en el código (HTML, CSS y JS). Toda información sobre funciones, archivos o lógica extra vive en la documentación para agentes (`AGENTS.md` y `docs/`), nunca en el código. Excepciones únicas: pragmas técnicos funcionales (`@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, shebang) y archivos de configuración/plantillas operativas. Cumplimiento por disciplina; el código existente puede contener comentarios heredados, pendientes de retirar.

### JavaScript

- **Módulos ES6**: Usar `import`/`export` (type="module")
- **Comillas**: Simples para strings nuevos (`'texto'`); el código existente mezcla simples y dobles, así que respetar el estilo del archivo que se edite
- **Punto y coma**: Siempre al final de sentencias
- **Indentación**: 2 espacios
- **Funciones**: Preferir arrow functions para callbacks
- **Variables**: Usar `const`, `let` solo cuando sea necesario
- **Nullish**: Usar optional chaining (`?.`) para elementos DOM

```javascript
// Correcto
import { fn } from './utils.js';

const element = document.querySelector('.class');
element?.addEventListener('click', () => {
  console.log('clicked');
});
```

### CSS

- **Metodología**: BEM-like (`.block-element--modifier`)
- **Variables**: Usar sistema de diseño en la sección `:root` de `stylesheets/base.css`
- **Nesting**: Permitido (CSS moderno nativo)
- **Comentarios**: ninguno; los heredados se retiran al modificar el archivo, según la regla global «Prohibido escribir comentarios en el código».
- **Unidades**: `rem` para texto, `em` para componentes, `px` para breakpoints
- **Responsive**: Mobile-first con `@media (min-width: 768px)`. Se admiten excepciones puntuales con `@media (max-width: 767px)` cuando son complementarias de un bloque `min-width` ya existente (p. ej. `base.css`, `portada.css`); no sustituyen al enfoque mobile-first.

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

- **Comillas**: Dobles para atributos (`"value"`)
- **Idioma**: Atributo `lang="es"` en `<html>` (salvo en los `index.en.html`, que usan `lang="en"`)
- **Accesibilidad**: Alt text en imágenes, atributos `title` en links
- **Scripts**: Usar `defer type="module"`, salvo `scripts/theme-init.js`, que es un script clásico síncrono a propósito para aplicar el tema antes del primer pintado
- **SEO**: Meta tags descripción y keywords incluidos en portada, grillas y artículos; en los artículos, `keywords` se toma del campo `keywords` de `articulos.json` y se replica en `index.html` e `index.en.html`. Se exceptúan las páginas autocontenidas de juegos y herramientas (incluida `pages/my-programs/dj/index.html`).

```html
<!-- Correcto -->
<script src="./scripts/main.js" defer type="module"></script>
<img src="./assets/image.png" alt="Descripción" loading="lazy" />
```

---

## Arquitectura

### JavaScript

- **Controladores**: Funciones export default que inicializan componentes. Punto de entrada: `scripts/main.js`.
- **Utils**: Funciones puras exportadas nombradas.
- **DOM**: Verificar existencia antes de manipular (`if (element)`).
- **Eventos**: Usar delegation cuando sea posible.
- **Menú lateral**: `.sidebar` se compone de header, `nav.sidebar-menu` y `footer` con el botón de ajustes. Dentro de `nav.sidebar-menu` hay un `.sidebar-item--group` que contiene dos botones hermanos: la fila "Inicio" (`.sidebar-item` con icono `home` + `data-target="inicio"`) y el botón `.sidebar-expand` (chevron con `aria-expanded`/`aria-controls`) que despliega un `.sidebar-submenu` con 3 elementos (`data-target`: experiencia, estudios, proyectos; en `pages/my-studies/` son enlaces `../index.html#seccion` o `../../index.html#seccion` desde `pages/my-studies/<slug>/index.html`). El scrollspy (`controllers/sidebar/fnSectionNav.js`) marca el item `.active` según la sección visible (con `IntersectionObserver` o, si no está, por posición al hacer scroll); si es una hija, abre el submenú y añade `.has-active` al `--group`. Al abrir el menú, `sidebar.controller.js` marca el fondo como `inert` (`.navbar`, `.main-layout`/`.main-content`, `.footer`, `.modal-dialog`) y lleva el foco al botón de cierre; al cerrarlo retira el `inert` y devuelve el foco al botón que lo abrió.
- **Enlaces externos del menú**: debajo de "Inicio" hay `<a class="sidebar-item">` para "Mis estudios" (icono `menu_book`, → `./pages/my-studies/index.html`), "Juegos" (icono `gamepad`, → `./pages/my-games/index.html`) y "Programas" (icono `build`, → `./pages/my-programs/index.html`; en esas subpáginas lleva `.active` y `aria-current="page"`, y las rutas se ajustan con `../` o `../..`). No llevan `data-target`, por lo que el scrollspy los ignora; `sidebar.controller.js` cierra el menú al pulsarlos.
- **Grillas y manifiestos**: las tres secciones (`pages/my-games/`, `pages/my-studies/`, `pages/my-programs/`) siguen el mismo patrón: `index.html` con buscador, un contenedor `<seccion>-grid` vacío en el HTML, un manifiesto `<seccion>/data/*.json` y un controlador en `scripts/controllers/<seccion>/` (`<seccion>.controller.js` + `fn<Seccion>.js`) que renderiza las tarjetas. El controlador se monta en `main.js` solo si existe su contenedor. Para agregar contenido nuevo: archivo por `slug` en la carpeta de la sección + entrada en el manifiesto + verificación.
- **Enciclopedia** (`pages/my-studies/`): comparte la preferencia de tema del portafolio (pre-pintado con `scripts/theme-init.js`). Sus páginas cargan también la barra, el menú lateral y `scripts/main.js`, de modo que el modal de Configuración funciona igual que en la portada. La grilla se renderiza desde `pages/my-studies/data/articulos.json`; los artículos viven en `pages/my-studies/<slug>/index.html`. El contenido por defecto es español, con versiones en inglés opcionales `index.en.html` según la regla 8 de `pages/my-studies/AGENTS.md`, pero las etiquetas de UI generadas en JS (p. ej. «Próximamente») se toman de `translations.page[lang]`. El buscador es el `scripts/buscador.js` compartido, configurado por `data-attributes` del input.
- **Juegos**: `pages/my-games/index.html` es una subpágina que reutiliza `base.css`, la barra, el sidebar y el modal; usa `.main-content` (compartido con la enciclopedia) y `pages/my-games/juegos.css`. La grilla se renderiza desde `pages/my-games/data/juegos.json` con `controllers/juegos/`. El buscador es el `scripts/buscador.js` compartido. El género del manifiesto (clave estable `genre.es`) se replica en `data-categoria` de cada tarjeta; el buscador usa `data-titulo`, `data-descripcion`, `data-claves` (de `technologies` y del género en el idioma activo) y `data-categoria` de cada tarjeta. Cada juego vive en `pages/my-games/<slug>/index.html`, es autocontenido y se abre en la misma pestaña (sin `target="_blank"`); se vuelve a la grilla con el botón «Atrás» del navegador. Cada `<canvas>` incluye texto de fallback visible para cuando el navegador no soporta Canvas. El manifiesto se valida con un patrón de `slug` y solo publica entradas con `status: "published"`. La tarjeta solo muestra el título y el botón «Jugar» en una fila, con la portada debajo; descripción, tecnologías y género quedan como metadatos (`data-*`) para el buscador, y año y controles no se renderizan.
- **Programas** (`pages/my-programs/`): subpágina que reutiliza `base.css`, la barra, el sidebar y el modal; usa `.main-content` y `pages/my-programs/programas.css`. La grilla se renderiza desde `pages/my-programs/data/herramientas.json` con `controllers/programas/`: las herramientas `published` se convierten en enlace (botón «Abrir» que navega en la misma pestaña, sin `target="_blank"`, patrón de la grilla de juegos) y las `wip` conservan el estado «Próximamente». El contenido del manifiesto es solo en español, pero las cadenas de UI de la grilla («Abrir» y «Próximamente») se toman de `translations.page[lang]`; no se traducen títulos ni descripciones. Todas las tarjetas muestran el icono del campo `icon` a la izquierda del título; la publicada añade descripción y botón «Abrir», y la wip la etiqueta «Próximamente». La categoría y las tecnologías quedan como metadatos (`data-categoria` / `data-claves`) para el buscador. Las herramientas propias viven en `pages/my-programs/<slug>/index.html`, son autocontenidas y siguen el patrón de `pages/my-games/` (guía en `docs/prompts/crear-programas-web.md`). El buscador es el `scripts/buscador.js` compartido; comparte el tema mediante `scripts/theme-init.js`. Los canvas de la pizarra y de DJ incluyen texto de fallback; los visualizadores de DJ llevan `role="img"` y `aria-label` descriptivo.
El dimensionado del escenario de los juegos que usan `--game-max` (neon-dungeon-crawler,
neon-maze, neon-racer, neon-rally, neon-platformer, neon-snake, neon-space-invaders,
neon-tetris, neon-tower-defense y la plantilla) sigue un criterio común: marco máximo de
900×900 px CSS (`--game-max` y, según el juego, `--game-chrome` o el sistema de reservas
`--reserve-*`) y buffer del canvas renderizado a la resolución visible (`renderScale`),
documentado en `pages/my-games/README.md` (sección "Dimensionado del canvas").
`neon-card-match` y `neon-dodge-arena` conservan `--game-max: 560px` como excepción
documentada; no trasladar ese valor a juegos nuevos. Las tarjetas muestran una sola
portada por juego desde el campo `cover` del manifiesto.
- **Rutas de assets**: los iconos que se inyectan desde JS (modal de Configuración y modo) se resuelven con `utils/assets.js` (`import.meta.url` → `assets/icons/`), para que funcionen tanto desde la raíz (`index.html`) como desde subcarpetas (`pages/my-studies/` y `pages/my-games/`).
- **Configuración**: el modal (`.modal-dialog`) se rellena desde `controllers/settings/settings.controller.js`; los controles de idioma/tamaño de fuente/modo/color/fondo/dirección y velocidad usan **delegación de eventos sobre `document`**, por lo que siguen funcionando aunque el contenido se genere dinámicamente en cada apertura. Las filas de "Color del Tema", "Tema de fondo" y "Dirección del degradado" muestran la etiqueta y sus botones en la misma línea, los tres con `repeat(3, 1fr)` como override de las reglas base (`repeat(6, 1fr)` para acentos y `repeat(5, 1fr)` para fondos): seis acentos en dos filas, diez fondos en cuatro (la última con una sola opción) y siete direcciones en tres (3/3/1). Las filas de "Dirección del degradado" y "Velocidad" son condicionales: se muestran/ocultan con `.is-hidden` según el tema de fondo elegido (dirección para temas con degradado; velocidad solo para `multicolor`). La lógica de aplicación vive en `controllers/sidebar/fnBackgroundTheme.js` (fondo, dirección y velocidad) y `fnFontScale.js`; los datos están centralizados en `utils/themeBackgrounds.js`. `applyTranslations()` (en `fnChangeLanguage.js`) actualiza el texto de `[data-lang]` y el `title`/`aria-label` de `[data-i18n-title]`/`[data-i18n-aria-label]`, de modo que los controles dinámicos cambian de idioma sin reabrir el modal.
- **Pre-pintado del tema**: para evitar el parpadeo, el modo, el acento, el fondo y el tamaño de fuente se aplican antes del primer pintado. **Todas las páginas del portafolio y de sus secciones** (portada, `pages/my-games/`, `pages/my-studies/`, `pages/my-programs/` y los artículos/herramientas con chrome compartido) usan el mismo `scripts/theme-init.js` (script clásico síncrono en `<head>`, con la profundidad de ruta que corresponda: `../../scripts/` o `../../../scripts/`). **Se exceptúan los juegos de `pages/my-games/<slug>/` y `pages/my-programs/dj/index.html`**, autocontenidos, que gestionan su propio tema. Lee las mismas claves de `localStorage` que `utils/storage.js` (`theme-mode`, `theme-color-value`, `theme-background`, `gradient-direction`, `psychedelic-speed`, `font-scale`).
- **PWA (instalable/offline)**: `manifest.json` y `service-worker.js` en la raíz; iconos en `assets/icons/icon-192.png` e `icon-512.png` (más `icon.svg` como fuente). `manifest.json` declara `id: "./"` (raíz de la subruta) para fijar la identidad de la app aunque cambie `start_url`, que sigue siendo `./index.html`. `main.js` registra el SW con URL derivada de `import.meta.url`; las páginas de juego lo registran con un script inline. El SW precachea el sitio publicado (lista en `service-worker.js`; incluye las versiones en inglés de los artículos publicados, y la plantilla de juegos no se publica) y usa network-first para navegaciones y stale-while-revalidate para assets. Al publicar cambios, subir `CACHE_NAME` (actualmente `pwa-cache-v62`) para forzar el refresco. Mantener las rutas relativas al desplegar en subruta. El `<meta name="theme-color">` de la portada y las tres grillas, y el `theme_color` de `manifest.json`, se mantienen fijos en `#191a1b` como color del cromo del navegador: no siguen al acento ni al modo activo, para no duplicar estado de tema ni arriesgar un parpadeo antes del pre-pintado.

### CSS

- **Sistema de diseño**: tokens definidos en la sección `:root` de `stylesheets/base.css` — neutros (`--n100…--n900`, `--dn100…--dn900`), superficies (`--color-background`, `--color-surface`, `--color-border`), texto (`--color-text`, `--color-text-secondary`), acentos en trío (`--<color>-claro/-normal/-oscuro`), tipografía (`--text-*`, `--font-*`), radios, sombras (`--shadow-sm…--shadow-xl`) y bordes (`--border-thin/-normal/-thick`).
- **Hojas CSS**: `stylesheets/base.css` contiene todo lo compartido (reset, variables, estilos globales, `.main-content`, modal, componentes, navbar y sidebar); `stylesheets/portada.css` añade lo específico de la portada, y cada sección es dueña de su hoja: `pages/my-games/juegos.css`, `pages/my-studies/mis-estudios.css` y `pages/my-programs/programas.css`. Cada HTML carga siempre `base.css` primero y después la hoja de su página, sin `@import`; un cambio compartido se hace una sola vez en `base.css`. El chrome compartido de las tres grillas también vive en `base.css`, dentro de `.main-content`: dimensionado de `.contenedor`/`.juegos-main`, `.encabezado` (con su variante móvil), `.categoria`, `.lista-estudios`/`.lista-programas` y la base de `.volver`. Las hojas de sección conservan solo tarjetas, tipografía/contentencia propios y los overrides de acento (`.enc-accent`, `.prog-accent`); no reintroducir esas reglas duplicadas.
- **Alias de compatibilidad**: el único alias que queda definido y con uso real es
  `--color-white` (→ `--n100`). Los tokens enumerados en este apartado no están definidos ni usados
  (toda la familia `--color-blue/-dark/…` y los semánticos
  `--color-success/warning/error/info`, `--color-background-neutral`, `--color-border-light`,
  `--color-separator`); no usar en código nuevo y reflotar un alias solo al aparecer su primer uso real.
- **Escalas reservadas**: `:root` conserva escalas completas (`--text-*`, `--space-*`,
  `--size-*`, `--n*`/`--dn*` y `--<color>-claro`) de las que hoy solo se consumen algunos
  valores. Se mantienen como escala deliberada, igual que `--breakpoint-*` (solo referencia);
  no purgarlas sin decidir formalmente reducir la paleta.
- **Tokens de runtime**: `--theme-color`, `--theme-color-soft`, `--page-*`, `--font-scale`, `--bg-theme-*`, `--neutral-background-soft` y `--works-collapsed` los fija JavaScript. No eliminarlos por no aparecer usados de forma estática en CSS.
- **Temas de color**: el acento activo se expone como `--theme-color` (variante oscura) y `--theme-color-soft` (variante clara). `utils/themeColors.js` es la fuente única de las 6 opciones (campo `soft`); `controllers/sidebar/fnThemeColor.js` aplica esos valores y `scripts/theme-init.js` deriva la variante clara del valor guardado mediante `aclarar()`. Los tokens CSS `--<color>-claro` son entradas de la paleta con usos directos puntuales (p. ej. el escáner), no la fuente del acento de la UI.
- **Footer**: `.footer` existe solo en la portada (`index.html`) y está compuesto por la sección de tecnologías (`.footer-tech`), la de agentes de IA (`.footer-ai`), los créditos de iconos y el bloque `.footer-bottom`. Usa el acento adaptativo `--footer-accent` (`--theme-color` en modo claro y `--theme-color-soft` en modo oscuro, mismo patrón que `--enc-accent` de la enciclopedia) para que los títulos y las firmas tengan contraste en ambos modos. Las listas usan `.footer-chips` con `.footer-chip`; las firmas de IA son `.footer-chip--ai` dentro de `.footer-chips--ai`.
- **Temas de fondo (degradados)**: el fondo de página se controla con `--page-background`, `--page-gradient`, `--page-scrim`, `--page-background-size`, `--page-background-repeat` y `--page-animation`, consumidos por `.body-container`. `utils/themeBackgrounds.js` define los 10 temas (default + 8 colores, incluido violeta, + multicolor), las 7 direcciones (4 lineales, 2 radiales y color sólido) y las 3 velocidades. El degradado usa los tokens `--<color>-oscuro` y `--neutral-background-soft`, este último redefinido en modo oscuro. El modo `multicolor` usa un arcoíris animado con `@keyframes page-rainbow` (180s lento / 30s normal / 10s rápido) que se anula con `prefers-reduced-motion`. La paleta del arcoíris está duplicada a propósito en `utils/themeBackgrounds.js` (`RAINBOW_GRADIENT`) y en `scripts/theme-init.js` (`ARCOIRIS`): este último es un script clásico que no puede importar módulos, así que cualquier cambio de paleta debe hacerse en ambos sitios. En modo claro, `html.has-page-theme` aplica un velo neutro (`--page-scrim`) y oscurece el texto secundario para mantener el contraste.
- **Tamaño de fuente**: `html` usa `font-size: calc(16px * var(--font-scale, 1))`; el modal fija `--font-scale` en 0.85, 1 o 1.15, por lo que escala toda la tipografía basada en `rem` sin tocar los breakpoints en `px`.
- **Modo oscuro**: clase `.dark` en `body.dark` (portafolio) y `html.dark` (subpáginas como `pages/my-studies/`, que la fijan antes de pintar); la sección `:root` de `base.css` admite ambos selectores y `fnThemeMode.js` actualiza los dos nodos. Redefine las variables semánticas (`--color-background`, `--color-surface`, `--color-text`, …), por lo que los componentes se adaptan solos.
- **Enciclopedia**: estilos propios en `pages/my-studies/mis-estudios.css`; conserva los nombres de clase originales y usa el acento adaptativo `--enc-accent`. El chrome de la grilla (contenedor, encabezado, categorías, listas y «Volver») se toma de `base.css`.
- **Juegos**: `pages/my-games/juegos.css` contiene el padding vertical de `.juegos-main`, la grilla y las tarjetas (`.juego-card*`) con tokens de `base.css`. Cada tarjeta muestra una sola portada (`.juego-card__portada`) leyendo `cover` del manifiesto: ruta relativa a `pages/my-games/index.html`, como `./<slug>/cover.jpg`; si falta o está vacía, usa placeholder con degradado. La tarjeta no tiene padding: `.juego-card__encabezado` coloca el título a la izquierda y el botón «Jugar» a la derecha con padding propio, y la portada ocupa la tarjeta de borde a borde debajo; el botón baja a una línea propia solo si no caben juntos.
- **Buscador**: los estilos de `.buscador__campo` y `.buscador__mensaje` viven en la sección de componentes de `stylesheets/base.css` y los comparten `pages/my-studies/`, `pages/my-programs/` y `pages/my-games/`. Cada hoja de sección conserva sus overrides de acento propios: `--enc-accent` en la enciclopedia, `--prog-accent` en programas y `--theme-color` (el acento de `base.css`) en juegos.
- **Programas**: `pages/my-programs/programas.css` contiene la tipografía básica de `main`, las tarjetas (`.programa-card*`) y el override de acento `--prog-accent` para los componentes de la sección; el resto del chrome compartido está en `base.css`. `.programa-card__cabecera` coloca el icono `.programa-card__icono` a la izquierda del título; debajo van la descripción y el botón «Abrir» (o «Próximamente» en las wip).
- **Modal**: `.modal-dialog` usa las variables semánticas y se adapta al modo oscuro automáticamente; el botón de cierre usa `.modal-close`; el estado se expresa con clases excluyentes en `<body>` (`.modal-open` bloquea el scroll con `overflow-y: hidden`, `.modal-closed` lo restaura con `overflow-y: visible`), gestionadas por `utils/dialog.js`. El `<dialog>` referencia `aria-labelledby="modal-title"`, por lo que cada contenido dinámico (Configuración y educación) debe generar un elemento con `id="modal-title"` en cada apertura; `utils/dialog.js` lo mueve a la cabecera fija `.modal-dialog-header`, junto a `.modal-close` (título a la izquierda, botón a la derecha), y solo `.modal-dialog-body` hace scroll, reiniciándose en cada apertura. El layout flex se aplica solo con `.modal-dialog[open]` para no anular el `display: none` que el navegador da al diálogo cerrado. La barra de `.modal-dialog-body` usa `--modal-scrollbar-track`, `--modal-scrollbar-thumb` y `--modal-scrollbar-thumb-hover` (neutros en modo claro, grises `--dn*` en oscuro), con `scrollbar-color`/`scrollbar-width` y pseudoelementos `::-webkit-scrollbar` para WebKit. Las filas condicionales usan `.is-hidden` con `visibility: hidden` (no `display: none`) para no provocar un salto de layout al cambiar el tema de fondo; los swatches de tema llevan un borde interior para distinguir los claros.
- **Salto al contenido**: el estilo del enlace `.saltar` vive en la sección de componentes de `stylesheets/base.css` y lo comparten las 98 páginas con chrome compartido (portada, tres grillas, artículos y herramientas).
- **Encabezado del navbar**: solo `index.html` mantiene `<h1>Pablo Diaz</h1>`. Las subpáginas (secciones, artículos y herramientas) usan `<span class="navbar-name">Pablo Diaz</span>` para dejar el único `<h1>` al título real de la página; `.navbar-name` comparte estilo con el `h1` del logo en `base.css`. `pages/my-programs/dj/index.html` es la excepción autocontenida.
- **Transiciones**: variables `--transition-normal`, `--ease-in-out`; se anulan con `prefers-reduced-motion: reduce`.

### Internacionalización

- Idioma principal de la interfaz: Español, con traducciones EN de la interfaz.
- La mayoría de los módulos usan nombres de variables y funciones en inglés. Los scripts clásicos (`scripts/theme-init.js`, `scripts/buscador.js`, `pages/my-studies/js/copiar.js`) y la enciclopedia conservan nombres heredados en español.
- Comentarios y documentación: español.
- Configuración en `scripts/lang/translations.config.js`; traducciones en `scripts/lang/translations.json` (secciones: `page`, `introSection`, `home`, `header`, entre otras).

---

## Limitaciones y problemas conocidos

Las limitaciones verificadas viven en [`docs/LIMITACIONES.md`](docs/LIMITACIONES.md). Las invariantes técnicas viven en [`docs/INVARIANTES.md`](docs/INVARIANTES.md). Consultar ambos antes de tocar áreas críticas.

---

## Firma de agentes IA en el footer

Orden permanente para todo agente o modelo de IA que trabaje en este repositorio.

1. **Firma obligatoria**: todo agente o modelo de IA que aporte al proyecto —con aporte grande o
   pequeño— debe añadir su nombre en la sección "Agentes de IA" del footer de `index.html` (la
   primera página principal del sitio). La firma es un `<li class="footer-chip footer-chip--ai">`
   dentro del `<ul class="footer-chips footer-chips--ai">`, y solo contiene el nombre del modelo.
2. **Un único lugar permitido**: el footer de la portada es el **único** punto del sitio donde un
   modelo puede dejar su marca. No hay ninguna otra mención autorizada.
3. **Prohibiciones**: un modelo de IA **no puede** dejar marcas de agua, comentarios-firma, nombres
   de modelo en el código, archivos ni recursos propios, claves de `localStorage` propias, entradas
   en el manifiesto, textos en `README-juego.md`, contenidos en la enciclopedia ni ninguna otra
   forma de mención, aclaración o expresión en el resto del sitio.
4. **Aclaraciones del modelo**: si el modelo desea expresar o aclarar algo, ese mensaje se incluye
   únicamente en la sección "Agentes de IA" del footer de la portada (por ejemplo, en la nota de la
   sección, que es texto del sitio y se traduce con `data-lang`), nunca en otro archivo.
5. **Textos de la sección**: el título, la descripción y la nota de la sección "Agentes de IA" son
   del sitio y se traducen con `data-lang` (`footerAiTitle`, `footerAiText`, `footerAiNote` en
   `translations.json`). Los nombres de los modelos no se traducen.

Los `AGENTS.md` locales de `pages/my-games/` y `pages/my-studies/` repiten esta orden: esas carpetas no admiten
firmas, marcas ni menciones de modelos de IA.

---

## Protocolo de mantenimiento de documentación

**Regla de oro:** todo cambio de código que afecte APIs, firmas o comportamientos documentados **actualiza la documentación afectada en la misma tarea**.

### Qué tocar por tipo de cambio

| Cambio de código | Docs a actualizar |
| --- | --- |
| Entrada nueva en un manifiesto (`pages/my-games/data/juegos.json`, `pages/my-studies/data/articulos.json`, `pages/my-programs/data/herramientas.json`) | Archivo por `slug` en la carpeta de la sección + entrada en el manifiesto + verificación por HTTP |
| Juego nuevo | `pages/my-games/<slug>/index.html` + `README-juego.md`, entrada en `pages/my-games/data/juegos.json`, canon visual en `pages/my-games/README.md` |
| Artículo nuevo | `pages/my-studies/<slug>/index.html`, entrada en `pages/my-studies/data/articulos.json` |
| Herramienta nueva | `pages/my-programs/<slug>/index.html`, entrada en `pages/my-programs/data/herramientas.json` |
| Cambio en CSS compartido | `stylesheets/base.css` (una sola vez; las hojas de sección no duplican) |
| Cambio en tema, acento o fondo | `scripts/utils/storage.js`, `scripts/theme-init.js`, `scripts/utils/themeBackgrounds.js` y el inventario de claves de `AGENTS.md` |
| Cambio en internacionalización | `scripts/lang/translations.json` y las cadenas renderizadas en JS |
| Cambio en sidebar, navbar o modal | `controllers/sidebar/*`, `stylesheets/base.css` |
| Ítem de limitación o deuda corregido | Borrar el ítem de `AGENTS.md` (y del tracker si aplica) |
| Funcionalidad nueva o eliminada (mayor) | `README.md` y `AGENTS.md` |

### Reglas anti-regresión

1. **Verificar contra el código antes de escribir** (`grep -n`/lectura directa), no reproducir docs ni escribir de memoria.
2. **Anti-API-fantasma:** antes de documentar una firma o export, verificar que existe con `grep -n`.
3. **Atribución con grep:** documentar consumos pantalla↔componente/servicio con `grep -rn <símbolo>`, nunca de memoria.
4. **Re-contar claims numéricos** (artículos publicados, juegos, herramientas, claves de `localStorage`) antes de cada cierre.
5. **Concisión:** integrar solo divergencias de valor.
6. **Documentación solo para agentes IA, en español** (excepción: `README.md` para personas); sin plazos; prohibido commits/push.

---

## Reglas de mantenimiento

- **Sin frameworks ni build**: Vanilla JS/CSS únicamente; no introducir bundlers, frameworks ni backend.
- **GitHub Pages**: mantener rutas relativas y compatibilidad con despliegue estático desde `main`.
- **Performance**: usar `loading="lazy"` en imágenes.
- **Documentación**: mantener `README.md`, `AGENTS.md` (raíz y los locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/`), `docs/README.md` y `pages/my-games/README.md` sincronizados con el código. No reintroducir planes de tareas, fases ni informes de estado: la documentación describe el estado real del código.
- **Juegos**: un juego nuevo se integra copiando su carpeta a `pages/my-games/<slug>/` siguiendo el canon visual retro-arcade (`_template/` como base, `neon-snake/` como referencia), añadiendo su entrada a `pages/my-games/data/juegos.json` (con `status: "published"` solo si está probado) y documentándolo con `README-juego.md`; no se edita el juego para adaptarlo al chrome del portafolio.
- **Información personal**: no modificar los datos personales del desarrollador.
- **Firma de IA**: todo agente o modelo de IA que aporte al proyecto firma **solo** en el footer de la portada (ver "Firma de agentes IA en el footer"); en ningún otro lugar del sitio puede dejar marcas, comentarios, código o recursos propios.
- **Commits**: no crear commits automáticamente ni ejecutar `git commit`; los commits son manuales y los realiza el desarrollador.
