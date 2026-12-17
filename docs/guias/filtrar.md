# Guía: filtrar hallazgos (paso 2)

Corroborar la búsqueda antes de corregir nada. La hace una sesión distinta de la que auditó. Si fuiste tú, dilo y sugiere abrir otra.

1. Busca los hallazgos con `Filtro: pendiente` en `informes/`, dentro de la carpeta del plan.
2. Repite la prueba de cada uno por tu cuenta. No te fíes del texto: lee el código actual o reproduce el fallo.
3. Cambia su línea `Filtro:` por una de estas:
   - `Filtro: confirmado, grave` o `Filtro: confirmado, menor`, según la definición de `AGENTS.md`.
   - `Filtro: unido al <número>`, si es el mismo fallo.
   - `Filtro: descartado, <motivo>`.
4. Por cada confirmado, escribe una tarea `[ ]` en el archivo del área, con el formato de `plan.md` y el riesgo propuesto. Los graves van primero.
5. Un dato nuevo sobre un hallazgo confirmado va en su tarea. Del informe solo cambia la línea `Filtro:`.
6. No corrijas nada en esta sesión.

## Al terminar

Cuenta cuántos se confirmaron, se unieron y se descartaron, y por qué. Actualiza el «Relevo» y ofrece seguir con `hacer`.
