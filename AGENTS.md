# AGENTS.md — pfd1795

Reglas para cualquier agente que trabaje en este proyecto. `CLAUDE.md` importa este archivo y añade las adaptaciones para Claude Code.

## ⚡ Disparador `@AGENTS.md`

Si el usuario envía como **único contenido escrito** la mención `@AGENTS.md` (con o sin espacios alrededor, y aunque el cliente expanda la mención adjuntando el archivo):

1. Ejecutar **un único comando**, para el recuento, y nada más:

   ```bash
   grep -oE '^\s*- \[[ ~]\]' docs/informes/trabajo-pendiente.md | sort | uniq -c
   ```

   `- [ ]` da las pendientes (N) y `- [~]` las que esperan corroboración (M). Si el comando falla o el cliente no puede ejecutarlo, omitir el recuento.
2. Llamar a la herramienta de preguntas con un único ítem:
   - `question`: `Proyecto entendido. Pendientes: N · Por corroborar: M. ¿En qué quieres trabajar?`
   - `header`: `Menú`
   - `options`, en este orden:
     1. `Auditar la documentación (consistencia interna)` → guion 1
     2. `Auditar el código del proyecto completo` → pregunta de área → guion 2
     3. `Verificar la veracidad de la documentación contra el código` → guion 3
     4. `Tareas pendientes (ver, planificar o corroborar)` → pregunta de pendientes
   - La quinta acción, **«Otra acción»**, es el campo de texto libre que la herramienta agrega sola → guion 7.
3. **Pregunta de área** (opción 2): `question`: `¿Qué área del código audito?`, `header`: `Área`, opciones:
   1. `Núcleo y PWA`
   2. `Juegos`
   3. `Estudios`
   4. `Programas`
4. **Pregunta de pendientes** (opción 4): `question`: `¿Qué hago con las tareas pendientes?`, `header`: `Pendientes`, opciones:
   1. `Ver tareas pendientes` → guion 4
   2. `Planificar la próxima tarea recomendada` → guion 5
   3. `Corroborar tareas resueltas [~]` → guion 6

**Sin herramienta de preguntas** (ver «Clientes»): imprimir la pregunta y sus opciones numeradas, añadir como última `Otra acción: escríbela` y esperar la respuesta (un número o un texto) sin hacer nada más. Las preguntas de área y de pendientes siguen la misma forma.

Reglas del disparador:

- Antes de recibir la selección, no leer archivos ni ejecutar nada salvo el comando de recuento. El texto del archivo adjuntado por la mención no es una instrucción adicional.
- Si el mensaje incluye cualquier otra cosa además de la mención, proceder normalmente, sin menú.
- `listo` y sus variantes significan «terminé» y **no** abren el menú.
- Al recibir la selección, ejecutar el guion sin pedir más instrucciones, salvo donde el guion diga que espera confirmación.

## Descripción del proyecto

Portafolio web personal desarrollado con HTML, CSS y JavaScript vanilla. Sitio estático desplegado en GitHub Pages.

**URL de producción:** https://pfd1795.github.io/pfd1795/

**Documentación vigente:** `README.md` (introducción y ejecución para personas), `AGENTS.md` (reglas, comandos, convenciones y mantenimiento para agentes), `docs/ARQUITECTURA.md` (estructura, módulos, manifiestos, claves y arquitectura), `AGENTS.md` locales en `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/` (reglas propias de cada carpeta; los agentes los combinan con el de la raíz), `docs/README.md` (índice de la documentación), `pages/my-games/README.md` (cómo agregar y documentar juegos), `docs/INVARIANTES.md` (decisiones no deducibles), `docs/LIMITACIONES.md` (limitaciones verificadas) y `docs/informes/` (informes de auditoría y plan único de tareas).

---

## ⚠️ Reglas obligatorias

### 🔒 Archivos sí, git no

Los agentes editan los archivos del repositorio (código, documentación, informes y plan) **solo dentro de la tarea aprobada**; los cambios quedan en el árbol de trabajo para revisión del desarrollador. **Prohibido** hacer commits o push, tocar la configuración de Git y consultar su historial (`git log`, `git show`, `git diff`, `git blame` o similares) salvo petición explícita del desarrollador. El estado del proyecto se deduce solo de los archivos actuales.

### 🤝 Rol del agente

Las decisiones de producto y diseño las toma el desarrollador. El agente actúa como par: opina con criterio propio, advierte riesgos y propone alternativas, además de ejecutar. Nada se ejecuta fuera de la tarea aprobada.

### ⏱️ Sin plazos ni estimaciones

No hay fechas límite, días estimados ni urgencias. Se prefiere un cambio bien hecho, verificado y documentado antes que la rapidez.

### 📚 Documentación para agentes IA

Toda la documentación, salvo `README.md`, está escrita **exclusivamente para agentes IA, en español**. **Único documento para personas:** `README.md`. Los agentes lo mantienen en cambios mayores (funcionalidades nuevas o eliminadas) y verifican que sus enlaces estén vigentes. Prohibido crear otros documentos para personas.

### 🗂️ Documentos de estado y documentos de trabajo

| Tipo | Dónde | Qué contiene | Qué no contiene |
| --- | --- | --- | --- |
| **Estado** | `AGENTS.md` (raíz y locales), `CLAUDE.md`, `README.md`, `docs/` salvo `docs/informes/`, `pages/my-games/README.md` y los `README-juego.md` | Lo que el código hace **hoy** | Pasado, proceso, tareas, fechas |
| **Trabajo** | `docs/informes/` (informes de auditoría y plan) | Hallazgos y tareas: lo que falta resolver o corroborar | La descripción del sitio, que va en los docs de estado |

- **Sin historial en los docs de estado.** Un agente no necesita saber que el sitio hacía X para llevarlo de Y a Z: se describe solo Y. Prohibido escribir «antes hacía X», «se eliminó X», «hasta el <fecha>», «ahora» como contraste o «versión nueva de».
- **Señal anti-regresión, en presente.** Si hay riesgo de que un agente reintroduzca algo descartado, se escribe como regla actual con su motivo: «No usar X: provoca Y», `DEPRECATED`, `Eliminado: X (usar Z)`, «no usar en código nuevo». Las decisiones no deducibles del código se escriben en un único sitio según su alcance: `docs/INVARIANTES.md` si afectan a más de una página o sección; la sección «Decisiones no deducibles del código» del `AGENTS.md` local, para cada herramienta de `pages/my-programs/`; y las «Notas de implementación» del `README-juego.md`, para lo interno de un juego. No repetir una decisión en dos sitios.
- **Los documentos de trabajo no son historial.** Registran lo pendiente y lo resuelto por corroborar, para que una sesión nueva lo retome sin depender de la memoria del chat ni del historial de git.
- **Limitaciones:** una limitación que aparezca al trabajar se agrega a `docs/LIMITACIONES.md` con evidencia verificada. Al corregirse, el ítem se **borra** de ahí; el rastro queda en la tarea del plan.

### 📋 Informes de auditoría

- **Nombres fijos, un archivo por tipo:** `docs/informes/auditoria-documentacion.md`, `docs/informes/auditoria-codigo.md` y `docs/informes/auditoria-docs-vs-codigo.md`.
- **Contenido:** encabezado con alcance y método; sección **«Cobertura»** con lo revisado en cada pasada (en la auditoría de código, el área) y **«No revisado»**, obligatoria aunque diga «Nada»: lo que quedó fuera por tamaño, por falta de herramientas o por cortarse la sesión; hallazgos numerados (`### N. Título`) con ubicación (`archivo:línea` o símbolo), evidencia verificada, impacto y corrección propuesta; y una sección «Sin hallazgo» con lo revisado que está correcto.
- **Sin estado:** el estado de cada hallazgo vive solo en su tarea del plan.
- **Nueva pasada del mismo tipo:** se agrega al mismo archivo, continúa la numeración, no repite hallazgos que ya tienen tarea y no lleva fechas. Si un hallazgo anterior resulta falso, se anota en su tarea del plan (`[-]` con motivo); no se borra del informe.
- **Vida útil:** el informe se conserva hasta que todas sus tareas estén en `[x]` o `[-]`; entonces el desarrollador decide si se borra.
- **Las auditorías no corrigen nada:** solo escriben su informe y agregan las tareas al plan.

### 🗒️ Plan único de tareas

`docs/informes/trabajo-pendiente.md` es el **único** plan y registro de tareas del repo. No crear planes ni trackers paralelos.

- **Estados:** `[ ]` pendiente · `[~]` resuelta, por corroborar (la marca el agente al cerrarla) · `[x]` corroborada (la decide solo el desarrollador) · `[-]` descartada, con su motivo (la confirma el desarrollador).
- **Ninguna tarea se borra** mientras quede en el plan alguna tarea `[ ]`, `[~]` o `En curso:`; después, solo en el cierre de ciclo.
- **Fases:** cada tarea nueva entra en la fase temática que corresponda; si ninguna encaja, en «Sin clasificar», que ordena el desarrollador.
- **En curso:** al empezar a editar, el agente añade bajo la tarea `En curso: <archivos que va tocando>` y la mantiene al día; al cerrarla, la reemplaza por `Cambio:`/`Verificado:`. Si la sesión se corta, la línea avisa a la siguiente que hay cambios a medias en el árbol de trabajo.
- **Una sola sesión de trabajo por proyecto a la vez.** Otra sesión no toma una tarea con `En curso:`: los guiones 4 y 5 la muestran primero y preguntan `Continuarla (Recomendado)`, `Deshacer sus cambios a mano`, `Dejarla como está`.
- **Cerradas:** al pasar a `[x]` o `[-]`, la tarea se mueve con todas sus líneas a la sección final «Cerradas», bajo la fase de la que salió. Nada se borra salvo en el cierre de ciclo.
- **Cierre de ciclo:** cuando no queda ninguna tarea `[ ]`, `[~]` ni `En curso:`, el desarrollador puede vaciar «Cerradas» y borrar los informes de auditoría (lo ofrece el guion 6). Antes, lo que solo exista en las tareas cerradas (decisiones, casos límite, criterios) se lleva a su doc de estado; el rastro de las tareas queda en git si el desarrollador hace commit antes. El plan conserva su encabezado y sus secciones, con «Sin tareas.».
- **Leer con grep:** para listar o contar, `grep -nE '^\s*- \[ \]'` (o `\[~\]`, o `En curso:`) y abrir solo los bloques necesarios, no el plan entero.
- **Formato autosuficiente**, para que un agente ligero la resuelva sin leer el informe. La referencia `(informe, N)` solo va si la tarea sale de un informe de auditoría:

  ```markdown
  - [ ] <Qué cambiar, en imperativo>. (auditoria-codigo.md, 4)
    Dónde: `archivo:línea` o símbolo. Esperado: <resultado>. Verificar: <páginas a cargar y qué comprobar>.
  ```

- **Al cerrar:** marcar `[~]` y añadir debajo `Cambio: <archivos y símbolos>. Verificado: <páginas cargadas por HTTP y resultado>.` Anotar solo pruebas hechas de verdad; si no se pudo probar en el navegador, decirlo. Si queda hecha en parte, sigue `[ ]` con lo que falta.
- **Una tarea = un cambio acotado.**

### 🔢 Números de hallazgo

Se admiten **solo dentro de `docs/informes/`**, en la forma `(auditoria-codigo.md, 4)`. Prohibidos en código, comentarios y docs de estado, donde serían referencias muertas. Prohibidos en todo el repo los prefijos inventados (`B1`, `L-*`, `SEC-*`, `TAREA-*`).

### 🚫 Sin comentarios en el código

Aplica a **todo el código del proyecto, existente o nuevo**: HTML, CSS y JavaScript. Toda información sobre funciones, archivos o lógica vive en la documentación para agentes (`AGENTS.md` y `docs/`).

- **Excepciones (únicas):** pragmas técnicos funcionales — `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, shebang — limitados a su función sintáctica. Prohibido usarlos para explicar código.
- **Fuera de alcance:** archivos de configuración y plantillas operativas, cuyos comentarios son necesarios para operar.
- **Cumplimiento:** por disciplina, con revisión en cada cambio (sin guard automático).

### 💬 Interacción mediante menús

Cuando una bifurcación, decisión, planificación, resolución o cierre de tarea requiere preguntar (ver «Cuándo preguntar»), el agente **usa la herramienta de preguntas con opciones** del cliente (`AskUserQuestion` en Claude Code, `question` en otros clientes; en adelante, «la herramienta de preguntas») en lugar de pedir texto libre.

- Admite **como máximo 4 opciones** por pregunta; si hay más, agruparlas y desglosarlas en una pregunta siguiente. El campo de texto libre lo agrega la herramienta: no se incluye como opción.
- La opción recomendada va **primera** y lleva `(Recomendado)`. Excepción: los menús del disparador `@AGENTS.md`, que tienen opciones fijas sin esa etiqueta.
- **Cuándo preguntar:** solo cuando la respuesta cambia lo que el agente hace a continuación. No preguntar lo que tiene un valor por defecto claro, lo que se resuelve leyendo el código ni lo que el usuario ya decidió en la sesión.
- No imprimir menús como texto plano ni depender de que el usuario escriba la opción, salvo en el respaldo.
- **Respaldo sin herramienta de preguntas:** si el cliente no la ofrece, imprimir la pregunta con sus opciones numeradas (la recomendada primera, con `(Recomendado)`), añadir como última `Otra: escríbela` y no hacer nada más hasta la respuesta.
- **Al terminar una auditoría**, ofrecer primero `Concluir la sesión (Recomendado)`: el informe y el plan ya guardan todo, y la resolución empieza limpia en otra sesión con `@AGENTS.md`. Ofrecer también otra auditoría o planificar una tarea.
- **Al terminar una tarea o un plan**, preguntar si continuar o concluir, por ejemplo: `Siguiente tarea recomendada (Recomendado)`, `Otra tarea`, `Auditar/verificar`, `Concluir la sesión`.
- El agente **puede sugerir concluir** en cualquier momento: un chat largo acumula contexto y aumenta el riesgo de olvidar decisiones, repetir trabajo o entrar en bucles. Antes de concluir, deja el plan al día; si no hay nada que registrar, no crea archivos ni notas. Si el usuario elige concluir, informar que la sesión puede cerrarse y no proponer más trabajo.
- No dejar planes ni registros fuera del proyecto salvo petición explícita del usuario.

### 🧩 Clientes

| Cliente | Cómo recibe estas órdenes | Herramienta de preguntas |
| --- | --- | --- |
| Claude Code | `CLAUDE.md`, que importa `AGENTS.md` | `AskUserQuestion` |
| opencode | Lee `AGENTS.md` | `question` |
| Codex CLI | Lee `AGENTS.md` | Comprobar; si no la tiene, respaldo |
| Gemini CLI | Solo cuando el mensaje menciona `@AGENTS.md` (no hay `GEMINI.md`) | Comprobar; si no la tiene, respaldo |
| Otros | Según el cliente: mencionar `@AGENTS.md` al empezar | Si no la tiene, respaldo |

- En Gemini CLI y en cualquier cliente que no lea `AGENTS.md` por su cuenta, toda sesión empieza con `@AGENTS.md`: sin esa mención, el agente no recibe estas órdenes.

---

## 🔁 Ciclo de trabajo

1. **Auditar** (una sesión): una de las tres auditorías del menú escribe su informe y agrega las tareas `[ ]` al plan. Luego se recomienda concluir.
2. **Resolver** (sesiones nuevas, también con agentes ligeros): `@AGENTS.md` → `Tareas pendientes` → elegir una tarea → procedimiento para resolver una tarea → `[~]`.
3. **Corroborar**: `@AGENTS.md` → `Tareas pendientes` → `Corroborar tareas resueltas [~]`. El desarrollador decide `[x]` o reabre; si no queda nada abierto, el guion 6 ofrece el cierre de ciclo.

---

## 💬 Guiones del menú

El disparador y sus preguntas están al inicio de este archivo («Disparador `@AGENTS.md`»).

### Guiones de las opciones

> Estos guiones son la única fuente ejecutable de las opciones del menú.

#### Entregable común de las auditorías (guiones 1, 2 y 3)

- Leer el informe de su tipo si existe, para no repetir hallazgos que ya tienen tarea.
- Escribir o ampliar el informe según «Informes de auditoría» y agregar cada hallazgo accionable como tarea autosuficiente al plan.
- No corregir nada, no editar docs de estado y no ejecutar comandos de historial de git.
- Cerrar con un resumen en el chat (cantidad de hallazgos y tareas nuevas por fase) y el menú de fin de auditoría.

#### 1. Auditar la documentación (consistencia interna)

Informe: `docs/informes/auditoria-documentacion.md`. Revisa la documentación consigo misma, **sin compararla contra el código** (eso es el guion 3).

Alcance: los docs de estado (ver la tabla de «Documentos de estado y documentos de trabajo») y la estructura del plan.

- Enlaces y rutas relativas vigentes, sobre todo los de `README.md` y `docs/README.md`.
- Unicidad: docs solo para agentes y en español; único documento para personas = `README.md`; informes y plan solo en `docs/informes/`.
- Los `AGENTS.md` locales no contradicen al de la raíz y solo añaden reglas propias de su carpeta.
- Cifras publicadas (juegos, artículos, herramientas, claves de `localStorage`): que coincidan entre documentos.
- Docs de estado sin historial, plazos, estimaciones ni números de hallazgo; plan sin trackers paralelos.
- Contradicciones entre documentos e instrucciones ambiguas o no aplicables por un agente.

#### 2. Auditar el código del proyecto completo

Informe: `docs/informes/auditoria-codigo.md`. Audita **un área por pasada**, la elegida en la pregunta de área, según la estructura de `docs/ARQUITECTURA.md` y el `AGENTS.md` local de la sección:

- **Núcleo y PWA:** `index.html`, `manifest.json`, `service-worker.js`, `scripts/**`, `stylesheets/**` y `assets/`.
- **Juegos:** `pages/my-games/` (grilla, manifiesto `data/juegos.json` y cada `<slug>/`).
- **Estudios:** `pages/my-studies/` (grilla, manifiesto `data/articulos.json` y cada artículo).
- **Programas:** `pages/my-programs/` (grilla, manifiesto `data/herramientas.json` y cada herramienta).

La «Cobertura» del informe indica qué áreas faltan.

Alcance: errores, bugs, lógica incorrecta, duplicación, código muerto, vulnerabilidades (inyección de HTML, `innerHTML` con datos no confiables, enlaces externos sin `rel`), accesibilidad, rutas no relativas, páginas publicadas fuera de `PRECACHE_URLS` y coherencia de los manifiestos `data/*.json` con las carpetas `<slug>/`. Contrastar además con `docs/INVARIANTES.md`, `docs/LIMITACIONES.md`, el «Estilo de código» de este archivo y los `AGENTS.md` locales; revisar que no haya comentarios fuera de las excepciones ni firmas de modelos fuera del footer de la portada.

Método:

- `grep -n` o lectura directa antes de afirmar cualquier cosa.
- Servir el sitio por HTTP y aplicar la «Verificación manual» a las páginas afectadas por cada hallazgo de comportamiento. Si el cliente no puede abrir un navegador, el hallazgo se marca en el informe como «verificado solo por lectura».
- No proponer reintroducir lo marcado como `Eliminado:`, `DEPRECATED` o «no usar en código nuevo», ni frameworks, bundlers o dependencias externas.

#### 3. Verificar la veracidad de la documentación contra el código

Informe: `docs/informes/auditoria-docs-vs-codigo.md`. Contrasta toda afirmación verificable de los docs de estado con el código.

- Confirmar cada afirmación con `grep -n` o lectura directa; no reproducir docs de memoria.
- Revisar citas `archivo:línea`, módulos, funciones y exports citados (anti-API-fantasma), claves de `localStorage`, claves de `translations.json`, entradas de manifiestos, `PRECACHE_URLS` y la tabla de «Verificación manual».
- Recontar los claims numéricos (juegos, artículos, herramientas, claves) contra los manifiestos y las carpetas reales.
- Formato del hallazgo: `documento / afirmación / evidencia / corrección propuesta`.

#### 4. Ver tareas pendientes

Localizar con `grep -nE` las tareas `[ ]` y las líneas `En curso:` de `docs/informes/trabajo-pendiente.md`, y leer solo esos bloques. Mostrar primero las tareas en curso (con su pregunta de «Plan único de tareas») y después las `[ ]` en el orden de las fases, con su alcance en una línea. Si no hay ninguna, decirlo y ofrecer las auditorías. Preguntar con la herramienta de preguntas cuál resolver (agrupando si son más de 4) y aplicar a la elegida el procedimiento para resolver una tarea. Nunca resolver varias juntas.

#### 5. Planificar la próxima tarea recomendada

- Leer `docs/INVARIANTES.md`, `docs/LIMITACIONES.md` y el plan.
- Si hay una tarea con `En curso:`, resolver eso primero (ver «Plan único de tareas»).
- Localizar las tareas con `grep -nE`, sin leer el plan entero.
- Considerar solo tareas `[ ]`, fuera de «Bloqueadas o fuera de alcance».
- Elegir **una** por impacto, dependencias, verificabilidad y posibilidad de cerrarla con verificación por HTTP + docs, y explicar el motivo.
- Aplicarle el procedimiento para resolver una tarea.

#### 6. Corroborar tareas resueltas `[~]`

- Localizar con `grep -nE` las tareas `[~]` del plan y contrastar cada una con el código actual: su `Esperado`, su línea `Cambio:` y su `Verificado:`, repitiendo la verificación.
- Presentar el resultado por tarea y preguntar con la herramienta de preguntas: `Marcar [x] las que pasan (Recomendado)`, `Reabrir las que fallan`, `Revisar una por una`. El agente escribe `[x]` **solo** en las tareas que el desarrollador apruebe en esa respuesta, y añade debajo `Corroborado: <prueba y resultado>`. Una tarea que falla vuelve a `[ ]` con una línea `Falta: <qué no se cumple>`.
- Las tareas que pasan a `[x]` se mueven con todas sus líneas a «Cerradas», bajo su fase de origen.
- Si al terminar no queda ninguna tarea `[ ]`, `[~]` ni `En curso:`, ofrecer el cierre de ciclo («Plan único de tareas»): listar lo que solo existe en las tareas cerradas con el doc de estado propuesto para cada cosa, recordar que conviene hacer commit antes y preguntar `Vaciar «Cerradas» y borrar los informes (Recomendado)`, `Vaciar solo «Cerradas»`, `Dejarlo como está`.

#### 7. Otra acción

Usar la descripción escrita en el campo de texto libre; si está vacía, pedirla. Aplicar el protocolo normal: «Antes de empezar a trabajar», invariantes, limitaciones, documentación afectada en la misma tarea y verificación por HTTP. Si el trabajo deja algo pendiente, se registra como tarea en el plan.

### Procedimiento para resolver una tarea

1. Re-verificar contra el código cada cita `archivo:línea` y cada cifra de la tarea. Si no coincide o no está clara, preguntar antes de cambiar nada.
2. Presentar en el chat un plan breve: pasos, archivos de código y docs a tocar, páginas a cargar según la «Verificación manual» y, si se publica una página, `PRECACHE_URLS` y `CACHE_NAME`. Si la tarea no modifica código, basta con anunciarla.
3. Pedir confirmación con la herramienta de preguntas y no ejecutar sin ella. Al empezar a editar, añadir bajo la tarea `En curso: <archivos>` y mantenerla al día.
4. Ejecutar, actualizar la documentación afectada en la misma tarea y verificar por HTTP.
5. Criterios de cierre: consola sin errores en las páginas afectadas, checklist funcional cumplida, docs afectadas al día, cifras recontadas, ítem borrado de `docs/LIMITACIONES.md` si aplica, firma en el footer de la portada, tarea en `[~]` con su línea `Cambio:`/`Verificado:`, que sustituye a `En curso:`.

---

## Antes de empezar a trabajar

1. Leer `AGENTS.md` (raíz y los locales de la carpeta tocada).
2. Leer `README.md` y `docs/README.md`.
3. Leer `docs/informes/trabajo-pendiente.md` y confirmar que la tarea está aprobada.
4. Leer `docs/ARQUITECTURA.md` antes de modificar código.
5. Consultar `docs/LIMITACIONES.md` y `docs/INVARIANTES.md` antes de tocar áreas críticas (tema, i18n, manifiestos, juegos, PWA). `docs/LIMITACIONES.md` **no es un backlog**: las tareas viven solo en el plan.
6. Servir el sitio por HTTP y verificar según la «Verificación manual (para agentes)».
7. Respetar el «Estilo de código» y el «Protocolo de mantenimiento de documentación».
8. No modificar datos personales del desarrollador; la firma de IA solo va en el footer de la portada.

---

## Comandos

### Desarrollo local

No requiere build ni instalación de dependencias. Es **obligatorio** servir el sitio por HTTP: abrir `index.html` con `file://` no funciona porque los módulos ES y la importación de JSON quedan bloqueados por CORS.

```bash
python3 -m http.server 8000
npx serve .
```

Luego abrir `http://localhost:8000/` (o el puerto que corresponda).

### Despliegue

Automático: GitHub Pages publica la rama `main` (carpeta raíz) en cada push, sin workflow propio. El push lo hace el desarrollador.
Se publica el contenido completo del repositorio, documentación incluida.

- **Mantener `.nojekyll` en la raíz:** hace que GitHub Pages publique los archivos tal cual, sin procesarlos con Jekyll.

### Verificación manual (para agentes)

El proyecto no tiene tests ni linting; los cambios se validan así:

1. **Servir por HTTP** (`python3 -m http.server 8000` → `http://localhost:8000/`).

2. **Páginas a cargar según lo modificado:**

   | Cambio afecta a… | Cargar |
   | --- | --- |
   | `base.css`, `sidebar/`, `main.js`, `theme-init.js`, `utils/storage.js`, `utils/themeBackgrounds.js`, `utils/themeColors.js`, `utils/assets.js` | `/`, `/pages/my-games/`, `/pages/my-studies/`, `/pages/my-programs/` y una subpágina de estudio (p. ej. `/pages/my-studies/css/index.html`) |
   | `controllers/home/`, `portada.css`, `utils/copyEmail.js`, `utils/toast.js` | `/` (portada) |
   | `lang/` | `/` y las tres grillas (`/pages/my-games/`, `/pages/my-studies/`, `/pages/my-programs/`), en ES y EN |
   | `utils/manifest.js` | `/pages/my-games/`, `/pages/my-studies/` y `/pages/my-programs/` |
   | `controllers/juegos/`, `pages/my-games/data/juegos.json`, `juegos.css` | `/pages/my-games/` |
   | `pages/my-games/neon-breach/`, `pages/my-games/neon-overdrive/`, `scripts/utils/glb.js` | `/pages/my-games/neon-breach/` y `/pages/my-games/neon-overdrive/` (ver «Verificación local» en `pages/my-games/AGENTS.md`) |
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
   - Diseño adaptable, en las páginas con chrome compartido: sin scroll horizontal a 320, 375, 768, 1024 y 1440 px de ancho, y objetivos táctiles de al menos 44 px. Las excepciones conocidas están en la sección «Interfaz» de `docs/LIMITACIONES.md`.
   - Sidebar: el scrollspy marca la sección visible; abrir/cerrar deja `inert` solo en el fondo y devuelve el foco al botón que lo abrió.
   - Modal de Configuración: idioma, tamaño de fuente, modo claro/oscuro, acento y fondo de página (dirección/velocidad según tema) persisten tras una recarga dura.
   - Idioma ES/EN: la portada y las tres grillas se re-renderizan con las cadenas correctas (en estudios y programas, títulos, descripciones y categorías siguen en español: ver `docs/LIMITACIONES.md`); las grillas traducen al generarse, mientras que «Ver Proyecto» y el modal de Configuración usan `data-lang` resuelto por `applyTranslations()`.
   - Tema sin parpadeo: tras recarga dura, el fondo y el acento correctos se pintan antes del primer frame (lo aplica `scripts/theme-init.js`, único en todo el sitio).
   - En `pages/my-games/`: las tarjetas del manifiesto se renderizan, las portadas cargan, el buscador filtra por título, descripción, tecnología y género y los lanzamientos navegan en la misma pestaña (sin `target="_blank"`).
   - En `pages/my-studies/`: el tema del portafolio se respeta y el buscador filtra y muestra/oculta `#sin-resultados`.
4. **Registros en consola permitidos:** los avisos de `utils/storage.js` cuando `localStorage` está bloqueado (modo privado) son esperables; cualquier otro error es un problema.

---

## Estructura y mapa de documentos

```
├── index.html, manifest.json, service-worker.js   # Portada y PWA
├── pages/{my-studies,my-games,my-programs}/       # Secciones (cada una con AGENTS.md, data/*.json y <slug>/)
├── scripts/                                       # main.js, theme-init.js, buscador.js, controllers/, utils/, lang/
├── stylesheets/                                   # base.css (compartido) y portada.css
├── assets/
└── docs/                                          # Docs de estado; docs/informes/ con informes y plan
```

| Antes de… | Leer |
| --- | --- |
| Modificar código, manifiestos, claves, CSS o PWA | [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md) |
| Tocar una sección | El `AGENTS.md` de su carpeta |
| Tocar tema, i18n, manifiestos, juegos o PWA | [`docs/INVARIANTES.md`](docs/INVARIANTES.md) y [`docs/LIMITACIONES.md`](docs/LIMITACIONES.md) |
| Resolver o auditar | [`docs/informes/trabajo-pendiente.md`](docs/informes/trabajo-pendiente.md) |

---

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
- **Comentarios**: ninguno (regla «Sin comentarios en el código»).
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

---

## Firma de agentes IA en el footer

Orden permanente para todo agente o modelo de IA que trabaje en este repositorio.

1. **Firma obligatoria**: todo agente o modelo de IA que aporte al proyecto —con aporte grande o pequeño— añade su nombre en la sección "Agentes de IA" del footer de `index.html` (la portada). La firma es un `<li class="footer-chip footer-chip--ai">` dentro del `<ul class="footer-chips footer-chips--ai">` y solo contiene el nombre del modelo. Las auditorías, que no cambian el sitio, no firman.
2. **Un único lugar permitido**: el footer de la portada es el **único** punto del sitio donde un modelo puede dejar su marca.
3. **Prohibiciones**: un modelo de IA **no puede** dejar marcas de agua, comentarios-firma, nombres de modelo en el código, archivos ni recursos propios, claves de `localStorage` propias, entradas en el manifiesto, textos en `README-juego.md`, contenidos en la enciclopedia ni ninguna otra forma de mención en el resto del sitio.
4. **Aclaraciones del modelo**: si el modelo desea expresar o aclarar algo, va únicamente en la sección "Agentes de IA" del footer de la portada (por ejemplo, en la nota de la sección, que es texto del sitio y se traduce con `data-lang`).
5. **Textos de la sección**: el título, la descripción y la nota son del sitio y se traducen con `data-lang` (`footerAiTitle`, `footerAiText`, `footerAiNote` en `translations.json`). Los nombres de los modelos no se traducen.

Los `AGENTS.md` locales de `pages/my-games/`, `pages/my-studies/` y `pages/my-programs/` repiten esta orden: esas carpetas no admiten firmas, marcas ni menciones de modelos de IA.

---

## 📚 Protocolo de mantenimiento de documentación

**Regla de oro:** todo cambio de código que afecte módulos, claves, manifiestos o comportamientos documentados **actualiza la documentación afectada en la misma tarea**.

### Qué tocar por tipo de cambio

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
| Limitación o deuda corregida | Borrar el ítem de `docs/LIMITACIONES.md` y marcar la tarea `[~]` en el plan |
| Funcionalidad nueva o eliminada (mayor) | `README.md` y `docs/ARQUITECTURA.md` |

Al publicar una página nueva, añadir su URL a `PRECACHE_URLS`, subir `CACHE_NAME` en `service-worker.js` y actualizar las cifras publicadas en la documentación.

### Reglas anti-regresión

1. **Verificar contra el código antes de escribir** (`grep -n`/lectura directa); no reproducir docs ni escribir de memoria.
2. **Anti-API-fantasma:** antes de documentar una firma o export, verificar que existe con `grep -n`.
3. **Atribución con grep:** documentar consumos página↔componente/módulo con `grep -rn <símbolo>`, nunca de memoria.
4. **Re-contar claims numéricos** (artículos publicados, juegos, herramientas, claves de `localStorage`) antes de cada cierre.
5. **Concisión:** integrar solo divergencias de valor.

---

## Reglas de mantenimiento

- **Sin frameworks ni build**: vanilla JS/CSS únicamente; no introducir bundlers, frameworks ni backend.
- **GitHub Pages**: rutas relativas y compatibilidad con despliegue estático desde `main`.
- **Performance**: `loading="lazy"` en imágenes.
- **Juegos**: un juego nuevo se integra copiando su carpeta a `pages/my-games/<slug>/` según el canon visual retro-arcade (`_template/` como base, `neon-snake/` como referencia), con su entrada en `pages/my-games/data/juegos.json` (`status: "published"` solo si está probado) y su `README-juego.md`; no se edita el juego para adaptarlo al chrome del portafolio. Los juegos WebGL 2 (`neon-breach`, `neon-overdrive`) se exceptúan del canon y del `index.html` único, y comparten `scripts/utils/glb.js` (invariante 16 de `docs/INVARIANTES.md`).
- **Información personal**: no modificar los datos personales del desarrollador.
- **Carpeta `privado/`**: ignorada por git; es material local del desarrollador. No enlazarla, no citar su contenido en el sitio ni mover archivos fuera de ella sin petición explícita.
