# Guía: documentación

## Dos tipos de documentos

| Tipo | Dónde | Qué contiene |
| --- | --- | --- |
| **Estado** | `README.md`, `AGENTS.md` y `docs/`, salvo la carpeta del plan | Lo que el proyecto hace hoy |
| **Trabajo** | La carpeta del plan | Hallazgos, tareas y relevo |

- Todo se escribe en español y para agentes. La excepción es `README.md`, el único para personas: se actualiza en cambios grandes, con sus enlaces vigentes.
- **Sin historial en los de estado.** Nada de «antes hacía X», «se eliminó X» ni fechas: se describe lo actual.
- **Para que nadie reintroduzca algo descartado,** escríbelo como regla presente con su motivo: «No usar X: provoca Y».
- Una decisión que el código no explica se escribe en un solo sitio.
- Una limitación se anota con su prueba y se borra al corregirla. No es una lista de tareas.
- Los números de hallazgo se citan solo dentro de la carpeta del plan. No inventes códigos para tareas ni hallazgos.

## Antes de escribir

1. Comprueba en el código cada afirmación, ruta, función y cifra. No escribas de memoria ni copies de otro documento.
2. Escribe breve y solo lo que aporta.
3. Si mueves o renombras una sección, busca quién la enlaza.

## Dónde va una regla nueva

1. Si se puede bloquear por configuración, ahí.
2. Si hace falta en todas las sesiones, en `AGENTS.md`, fuera del bloque común.
3. Si es de un solo paso o tema, en el documento propio de ese tema.
4. Si no evita un fallo real, no se escribe.

`AGENTS.md` no pasa de 1.500 palabras (`wc -w AGENTS.md`): si una regla no cabe, sale otra.

El bloque `BASE` de `AGENTS.md` y la carpeta `docs/guias/` son comunes y no se editan en el proyecto: una mejora se anota en «Sugerencias» con `(para la base)`.
