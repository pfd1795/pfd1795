# Plan de trabajo — pfd1795

> ⚠️ Documentación exclusiva para agentes IA, en español. Este documento es el **único plan y registro de tareas del repo**: fases, tareas, bloqueos y decisiones viven acá. No crear planes ni trackers paralelos. Describe **proceso**, no estado del código: el estado vive en `AGENTS.md` y `docs/`. Los informes de auditoría se guardan en `docs/informes/`.
>
> Antes de ejecutar una tarea: **re-verificar cada cita `archivo:línea` y cada cifra contra el código**.

## Estados

- `[ ]` pendiente. Si está hecha en parte, sigue así e indica qué falta.
- `[~]` resuelta, por corroborar: la marca el agente tras verificarla.
- `[x]` corroborada: la decide solo el desarrollador; el agente la escribe únicamente con su aprobación en la corroboración (guion 6 de `AGENTS.md`).
- `[-]` descartada (falsa o no reproducible), con el motivo: la confirma el desarrollador.

Ninguna tarea se borra, ni siquiera cuando todo esté resuelto: el plan se conserva hasta la corroboración final y la decisión del desarrollador.

## Reglas de avance y ejecución

1. No se empieza una fase sin aprobación del usuario; al terminarla se presenta el resultado y se pregunta el siguiente paso.
2. Las tareas de solo lectura no requieren aprobación de plan; toda modificación de código sí.
3. **Una tarea = un cambio acotado.** No mezclar tareas ni áreas.
4. **Regla de oro del repo:** todo cambio que afecte módulos, claves, manifiestos o comportamientos documentados actualiza la documentación afectada **en la misma tarea**.
5. Al cerrar una tarea se marca `[~]` acá, y si era una limitación de `docs/LIMITACIONES.md` se borra de allá.
6. Toda evidencia se verifica con `grep -n` o lectura directa antes de escribirla.
7. Sin prefijos de hallazgo inventados (los números `(informe, N)` solo dentro de `docs/informes/`), sin plazos ni estimaciones, sin comentarios en el código.
8. Sin commits ni push. Sin consultar el historial de git salvo petición explícita. Sin añadir dependencias ni eliminar nada sin confirmación.

## Para el agente que ejecuta una tarea

- Hacer solo la tarea pedida. Si algo no coincide con el código o no está claro, preguntar al desarrollador antes de cambiar nada.
- No borrar tareas, no cambiar sus títulos y no poner `[x]` sin la aprobación del desarrollador.
- Al marcar `[~]`, añadir debajo de la tarea una línea con sangría: `Cambio: <archivos y símbolos>. Verificado: <páginas cargadas por HTTP y resultado>.`
- Anotar solo pruebas ejecutadas de verdad. Si no se pudo probar en el navegador, decirlo en esa línea.
- Si queda hecha en parte, mantener `[ ]` y anotar qué falta.
- Al empezar a editar, añadir bajo la tarea `En curso: <archivos>`; al cerrarla, sustituirla por `Cambio:`/`Verificado:`. No tomar una tarea que ya tenga `En curso:` sin preguntar.
- Al pasar una tarea a `[x]` o `[-]`, moverla con todas sus líneas a «Cerradas», bajo su fase de origen.
- Las tareas nuevas siguen el formato autosuficiente de `AGENTS.md` («Plan único de tareas»): qué cambiar, `Dónde:`, `Esperado:`, `Verificar:` y, si sale de un informe, la referencia `(informe, N)` al hallazgo.

## Fase 1: Documentación

- [ ] Reservar «autocontenida» para las páginas sin chrome compartido (juegos y DJ).
  Dónde: `pages/my-programs/AGENTS.md:13` y regla 8 (`:75-76`); `docs/ARQUITECTURA.md:209`; `docs/INVARIANTES.md` (invariante 12, «Excepción SEO de las páginas autocontenidas»); `AGENTS.md` («Estilo de código» › HTML › SEO). Esperado: las herramientas con chrome se describen como «un único `index.html` sin recursos externos, con el chrome compartido»; «autocontenida» solo califica a los juegos y a `dj/index.html`. Verificar: `grep -rn 'autoconten' AGENTS.md docs pages/*/AGENTS.md pages/my-games/README.md` y revisar que cada aparición use un único sentido.
- [ ] Fijar una única convención para las rutas citadas en la documentación.
  Dónde: `docs/README.md:30` y `:35`; `docs/ARQUITECTURA.md:3-5`. Esperado: `docs/README.md` dice «enlaces Markdown relativos al archivo; rutas entre comillas invertidas desde la raíz del repositorio», `docs/ARQUITECTURA.md:3-5` no la contradice y `docs/README.md:30` cita `pages/my-games/<slug>/README-juego.md`. Verificar: releer ambos encabezados y comprobar que ningún enlace Markdown relativo de los docs queda roto.
- [ ] Decidir con el desarrollador el destino de los defectos de la sección «Deuda técnica» de `LIMITACIONES.md`.
  Dónde: `docs/LIMITACIONES.md:41-43` (muestra descartada sin aviso en `applyProject` del DJ, salto de línea final perdido en `abrirArchivo` del editor, `updatedAt` en `null` en 20 juegos). Esperado: cada ítem tiene una tarea en «Fase 2: Código» o una entrada en «Decisiones aceptadas — no corregir» de este plan. Verificar: `grep -nE 'applyProject|abrirArchivo|updatedAt' docs/informes/trabajo-pendiente.md` devuelve una entrada por ítem.
- [ ] Añadir al paso 5 de la guía de juegos la actualización de las enumeraciones por juego del canon.
  Dónde: `pages/my-games/README.md:114-119` («5. Actualizar la documentación»). Esperado: el paso 5 pide añadir el juego a las listas de «Interfaz en el canvas» (tipo de mando), «Menú de pausa» (botones y opciones propios), «Pausa, teclado y final de partida» (`flushBest`, `game.overAt`, región de estado) y, si guarda preferencias, a la tabla de claves de preferencias de «Claves de récord». Verificar: releer el paso 5 frente a esas secciones.

## Fase 2: Código

Sin tareas.

## Fase 3: Corroboración final

Cuando no queden tareas `[ ]`, a petición del desarrollador, un agente corrobora que cada tarea `[~]` se corrigió con éxito y como se esperaba (guion 6 de `AGENTS.md`). Solo el desarrollador decide `[x]`.

## Sin clasificar

Hallazgos de auditoría que no encajan en ninguna fase. El desarrollador los ordena en su fase.

Sin tareas.

## Bloqueadas o fuera de alcance

Sin tareas.

## Decisiones aceptadas — no corregir

Sin decisiones.

## Cierre de cada tarea

- Servir el sitio por HTTP (`python3 -m http.server 8000`) y cargar las páginas que indica la tabla de "Verificación manual (para agentes)" de `AGENTS.md`.
- Consola sin errores y checklist funcional cumplida.
- Documentación afectada actualizada y cifras recontadas.
- Si se publicó una página nueva: URL en `PRECACHE_URLS` y `CACHE_NAME` subido en `service-worker.js`.

## Cerradas

Tareas `[x]` y `[-]`, íntegras y agrupadas por la fase de la que salieron. Al cerrarse una tarea, se mueve acá con todas sus líneas. Los guiones no leen esta sección salvo que haga falta.

Sin tareas.
