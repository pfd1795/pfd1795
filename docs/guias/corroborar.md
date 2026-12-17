# Guía: corroborar tareas (pasos 4 y 5)

La hace una sesión distinta de la que resolvió la tarea. Si fuiste tú, dilo y sugiere abrir otra.

## Comprobar

1. Toma hasta 5 tareas `[~]`, primero las críticas.
2. En cada una, compara el código actual con `Esperado:` y `Cambio:`. Puedes ver el cambio exacto con `git show` o `git diff`.
3. Repite tú la prueba de `Verificar:`. No alcanza con leer lo que anotó el otro agente.
4. Si la tarea dejó una prueba automática, ejecútala y comprueba que de verdad detecta el fallo: reintroduce el error un momento, mira que falle y deja el archivo como estaba.

## Decidir

- **Pasa y no es crítica:** márcala `[x]` y añade `Corroborado: <prueba y resultado>`.
- **Pasa y es crítica:** explica en palabras sencillas qué cambió y qué podría salir mal, y guía al usuario para probarlo. Si no se ve en pantalla, muestra el resultado de la prueba. Después pregunta, sin opción recomendada: `Aprobar`, `Rechazar` o `Explicar más`. Solo con su aprobación pasa a `[x]`.
- **Falla:** vuelve a `[ ]` con `Falta: <qué no se cumple>`. No la arregles aquí, salvo que el usuario lo pida.

## Subir

5. Di primero qué falló y después qué pasó.
6. Si la carpeta del plan está en git, entrega el commit de lo anotado.
7. Cuando toque subir según la ficha, entrega el comando `git push`. Lo ejecuta el usuario.
8. Actualiza el «Relevo». Con lo corroborado ya subido, el siguiente paso es `hacer` si el área tiene tareas `[ ]`; si no, `limpiar`.
