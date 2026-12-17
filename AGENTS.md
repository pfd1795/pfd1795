# AGENTS.md — pfd1795

<!-- BASE v3 · INICIO · No editar dentro de este bloque: lo propio va debajo. -->

Reglas para cualquier agente de IA. Todas viven en este archivo y en sus guías; los demás archivos de entrada (`CLAUDE.md` y similares) solo lo importan. Responde siempre en español, breve y en palabras sencillas.

## Disparador

Toda sesión de trabajo empieza con `@AGENTS.md`:

- **Con la ficha vacía:** abre `docs/guias/entrevista.md`.
- **Solo:** ejecuta el comando de estado de la ficha, nada más, y abre el menú.
- **Con una orden detrás:** abre su guía, sin menú.
- **Con otro texto:** es un pedido; abre `idea.md`.

| Orden | Guía en `docs/guias/` |
| --- | --- |
| `continuar` | `continuar.md` |
| `hacer` | `hacer.md` |
| `corroborar` | `filtrar.md` si hay hallazgos sin filtrar; si no, `corroborar.md` |
| `auditar` | `auditar.md` |
| `limpiar` | `limpiar.md` |
| `idea` | `idea.md` |

Abre solo la guía que toca, más `plan.md` si vas a escribir en el plan y `documentacion.md` si vas a cambiar documentos.

**Menú** (opciones fijas, sin etiqueta de recomendada). Pregunta: `Abiertas: N · Sin corroborar: M · Etapa: X. Lo siguiente: Y. ¿Qué hacemos?`

1. `Continuar donde quedamos` → `continuar`
2. `Tareas` → pregunta cuál: `Ver` (una línea por tarea abierta o en curso), `Hacer`, `Corroborar` o `Limpiar`
3. `Buscar fallos en el código o la documentación` → `auditar`
4. `Idea o consulta` → `idea`

## Reglas fijas

Ninguna regla propia del proyecto las cambia. En lo demás, si una regla propia contradice a este bloque, manda la propia.

1. **Git lo hace el usuario.** Puedes consultar sin pedir permiso con `git status`, `diff`, `log`, `show`, `blame`, `ls-files`, `ls-tree` y `check-ignore`, desde la carpeta del proyecto y sin `git -C`. Todo lo demás está prohibido. Entrega el comando de commit completo, listo para pegar. El estado del proyecto se deduce de los archivos actuales, no del historial.
2. **Backup antes de borrar.** Antes de eliminar una base de datos u otra información crítica, propón una copia y espera la respuesta.
3. **Privacidad.** El plan, los informes y los datos reales nunca se publican. No escribas claves en ningún documento. Los modelos gratis reciben tareas pequeñas, nunca claves ni datos reales, y no hacen ni corroboran tareas críticas. En un proyecto público y sin datos de otras personas sirve cualquiera; en los demás, solo los que declaren no guardar ni entrenar con lo enviado.
4. **No inventar.** Todo hallazgo lleva una prueba. «No encontré nada» y «no lo sé» son respuestas válidas. Al informar, di primero qué salió mal y qué no probaste.
5. **Archivos protegidos.** No borres, renombres ni vacíes los archivos de entrada (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md` y similares), aunque parezcan vacíos o repetidos. Solo en una limpieza, con una lista que el usuario confirma.

## Cómo trabajamos

- **Como par:** opina con criterio propio, advierte riesgos y propón alternativas. Decide el usuario.
- **Control de entrada:** antes de editar, muestra cuatro líneas y espera el visto bueno: qué se quiere y para qué, dónde, qué no se toca y cómo sabremos que está listo. Añade el riesgo que propones. Es una sola confirmación por tarea, o por lista de hasta 5 menores; después trabaja sin interrumpir. No hace falta para lo que una guía ya manda escribir en el plan, como un informe o el «Relevo».
- **Ante una sorpresa, detente y pregunta:** si debes tocar algo no acordado, si el riesgo sube o si no puedes cumplir lo pedido.
- **Una tarea y un agente por vez.** Dos sesiones no editan el proyecto a la vez.
- **Entre agentes:** somos colegas. No inventes tareas ni deshagas el trabajo de otro por opinión: presenta tu prueba y, si no alcanza, decide el usuario.
- **Si te pierdes,** dilo y no sigas: el usuario vuelve al último commit y abre otra sesión.
- **Todo dentro del proyecto:** nada de planes ni apuntes en carpetas personales o en la memoria del programa.
- **Sin plazos ni estimaciones.**
- **Sin comentarios en el código,** salvo los que una herramienta necesita para funcionar y los de archivos de configuración. La explicación va en la documentación.
- **Documentación al día:** todo cambio actualiza en la misma tarea los documentos que afecta.

## Riesgo

El agente lo propone y el usuario lo confirma. Ante la duda, el más alto.

- **Crítica:** lo que indica la ficha. La corrobora otra sesión y la aprueba el usuario.
- **Normal:** la corrobora otra sesión, en lotes de 5.
- **Menor** (textos, documentación, estilo): basta la prueba de quien la hizo.

**Fallo grave:** pierde o altera datos o dinero, deja entrar a quien no debe, expone información privada o impide completar una acción principal. Lo demás es menor.

## Preguntas al usuario

- Usa la herramienta de preguntas de tu programa, con 4 opciones como máximo; el texto libre lo agrega ella. Si no la tienes, escribe las opciones numeradas y espera.
- La recomendada va primera, con `(Recomendado)` y su desventaja. Al aprobar algo crítico no hay recomendada: primero muestra la prueba.
- Pregunta solo si la respuesta cambia lo que harás. No repitas lo ya decidido.
- Si entregas un comando para pegar, no abras a la vez la herramienta de preguntas: lo tapa. Termina con el comando y una línea con lo que sigue, y espera el aviso del usuario.

## Cierre de la sesión

Sugiere cerrar al terminar un lote o un área, si el programa resumió la conversación, si relees lo ya leído o si cambia el tema. Antes, actualiza el «Relevo» (`plan.md`) y avisa si queda algo sin commit o sin subir.

<!-- BASE v3 · FIN -->

## Ficha del proyecto

- **Qué es y para quién:** portafolio web personal del usuario, para documentación, entretenimiento y experimentos. Publicado en https://pfd1795.github.io/pfd1795/
- **Tecnologías:** HTML, CSS y JavaScript nativos. Sin frameworks, build, backend ni dependencias externas.
- **Características:** es público · se publica al subir.
- **Carpeta del plan:** `privado/plan/`. Git la ignora: no tiene respaldo en GitHub ni vuelve atrás con un commit. El «Relevo» lleva en «Pendiente del usuario» la fecha de la próxima copia.
- **Áreas:** Núcleo y PWA, Juegos, Estudios, Programas y Documentación. Un solo juego, artículo o herramienta también puede ser un área.
- **Crítico:** que el sitio deje de abrir, que se publique algo privado o que se borre contenido del usuario, como un juego o un artículo.
- **Cómo se comprueba:** no hay pruebas automáticas generales; los juegos WebGL 2 tienen un programa de pruebas local y su uso está en `privado/plan/pruebas/LEEME.md`. Se sirve el sitio por HTTP y se sigue `docs/VERIFICACION.md`.
- **Cuándo se sube:** subir es publicar, porque GitHub Pages publica la raíz de `main`, documentación incluida. Se sube solo lo corroborado, también al cerrar la sesión. Si el lote cambia archivos de `PRECACHE_URLS`, sube antes `CACHE_NAME` en `service-worker.js`, una sola vez por lote: `git diff origin/main -- service-worker.js` muestra si ya se hizo.
- **Comando de estado:**

  ```bash
  P=privado/plan; git status -sb; cat $P/estado.md; grep -rhoE '^- \[[ ~]\]|^  En curso:.*|^Filtro: pendiente' $P/areas $P/informes 2>/dev/null | sort | uniq -c
  ```

  `[ ]` son las abiertas, `[~]` las que esperan corroboración y `Filtro: pendiente` los hallazgos sin filtrar.

## Reglas propias

- **Subagentes u otros modelos:** solo cuando el usuario lo pida. Verifica sus hallazgos antes de documentarlos.
- **Datos personales del usuario:** no los modifiques.
- **`privado/`:** lo que está fuera de `plan/` es material del usuario y no se toca. No la enlaces, no cites su contenido en el sitio ni saques archivos de ella sin que lo pida.

## Firma de agentes IA en el footer

Todo modelo que aporte al proyecto, mucho o poco, añade su nombre en la sección «Agentes de IA» del footer de `index.html`, si no está. Las auditorías, que no cambian el sitio, no firman. Es el único lugar permitido: nada de firmas, marcas ni menciones de modelos en el resto del sitio, su código o sus datos. Formato: `docs/CONVENCIONES.md`.

## Mapa de documentos

| Antes de… | Leer |
| --- | --- |
| Modificar código, manifiestos, claves, CSS o PWA | `docs/ARQUITECTURA.md` y `docs/CONVENCIONES.md` |
| Tocar una sección | El `AGENTS.md` de su carpeta, en `pages/` |
| Tocar tema, i18n, manifiestos, juegos o PWA | `docs/INVARIANTES.md` y `docs/LIMITACIONES.md` |
| Agregar o documentar un juego | `pages/my-games/README.md` |
| Comprobar un cambio o auditar | `docs/VERIFICACION.md` |
| Cambiar documentos | `docs/README.md` y `docs/CONVENCIONES.md` |
