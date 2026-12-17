# Guía: circuito, plan y relevo

## Circuito

Cada vuelta abarca una sola área y se completa antes de pasar a otra. Los pasos 3 a 5 se repiten por lotes; se limpia una vez, al terminar el área.

| Paso | Qué se hace | Quién | Guía |
| --- | --- | --- | --- |
| 1. Buscar fallos | Auditar y escribir el informe | Agente | `auditar.md` |
| 2. Corroborar la búsqueda | Confirmar, unir o descartar hallazgos | Otra sesión | `filtrar.md` |
| 3. Realizar la tarea | Acordar, hacer, comprobar y commit | Agente; el commit, el usuario | `hacer.md` |
| 4. Corroborar la tarea | Repetir la verificación, en lotes de 5 | Otra sesión; lo crítico, también el usuario | `corroborar.md` |
| 5. Subir | Subir lo corroborado | Usuario | `corroborar.md` |
| 6. Limpiar | Guardar lo útil y borrar lo cerrado | Agente, con lista confirmada | `limpiar.md` |

- Lo que falla en el paso 4 vuelve al 3. Una idea o un error que encuentra el usuario entra por el 3.
- Con 10 tareas `[~]` no se empieza otra ni se audita más. Si al adoptar la base ya hay más, el límite vale cuando se hayan corroborado.
- Un proyecto pequeño usa solo los pasos 3 y 5.

## Archivos

Están en la carpeta del plan que indica la ficha. No se crean otros planes.

| Archivo | Contenido |
| --- | --- |
| `estado.md` | Una página: relevo, etapa y sugerencias |
| `areas/<área>.md` | Las tareas de esa área; se crea al escribir la primera |
| `informes/<área>.md` | Los hallazgos de esa área; se crea al auditarla |

Si falta `estado.md`, avisa al usuario y no crees otro plan.

Si git ignora la carpeta del plan, `estado.md` lleva una sección «Copia» con dos comandos: el que pega el usuario para copiarla fuera del proyecto y el que ejecuta el agente para comprobar que la copia es idéntica.

## Tareas

Estados: `[ ]` abierta · `[~]` resuelta, por corroborar · `[x]` cerrada · `[-]` descartada, con su motivo; la confirma el usuario.

```markdown
- [ ] (normal) <Qué cambiar, en imperativo>. (informe, 4)
  Dónde: `archivo`, símbolo.
  Esperado: <resultado>.
  Verificar: <comando o pasos>.
```

- Riesgo entre paréntesis: `crítica`, `normal` o `menor`. Añade `, grave` si corrige un fallo grave.
- `(informe, N)` va solo si sale de un hallazgo.
- Se entiende sin leer el informe, y abarca un cambio acotado.
- `Dónde:` cita el símbolo y no el número de línea, que cambia con cada edición. Si no hay símbolo, cita un texto que se pueda buscar. En los informes sí va la línea.
- Líneas que se agregan después, con la misma sangría: `En curso:`, `Cambio:`, `Verificado:`, `Corroborado:` y `Falta:`.
- Una tarea cerrada no se borra hasta la limpieza.
- Otra sesión no toma una tarea con `En curso:` sin preguntar.

## Relevo

Sección única al principio de `estado.md`, de pocas líneas. Cada sesión la escribe de nuevo: no agregues texto al anterior. **Hecho** y **Corroborado** cuentan solo esa sesión.

- **Hecho**, **Corroborado**, **Siguiente paso**, **Plan sugerido** y **Pendiente del usuario** (aprobaciones, respuestas, fechas).
- Incluye decisiones con su motivo y caminos descartados que el siguiente necesite. No el razonamiento completo.
- No anotes lo que un comando comprueba, como commits pendientes o cantidad de tareas: envejece.
- No cierres con una tarea a medias sin su línea `En curso:`.

## Sugerencias

Ideas de un agente que nadie pidió, una por línea, con su motivo. No son tareas hasta que el usuario las aprueba en la limpieza.
