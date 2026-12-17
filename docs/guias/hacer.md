# Guía: hacer una tarea (paso 3)

## Elegir

1. Si hay una tarea con `En curso:`, muéstrala primero y pregunta: continuarla, que el usuario deshaga sus cambios o dejarla como está.
2. Con 10 tareas `[~]` o más, no se empieza otra: propón corroborar.
3. Si no dijeron cuál, recomienda una y explica el motivo: primero los fallos graves, después lo que desbloquea a otras. Abre solo el archivo de su área.

## Acordar

4. Comprueba en el código actual cada cita y cada cifra de la tarea. Si algo no coincide, dilo antes de seguir.
5. Haz el control de entrada de `AGENTS.md`: las cuatro líneas, el riesgo y el visto bueno.
   - **Menores:** una lista de hasta 5 se aprueba de una vez.
   - **Normales y críticas:** de a una.

## Hacer

6. Añade bajo la tarea `En curso: <archivos, lo hecho y el siguiente paso>` y mantenla al día: un corte por cuota no avisa.
7. Haz el cambio y actualiza los documentos que afecta. Antes de escribir en cualquier documento, abre `documentacion.md`.
8. Compruébalo como indica la ficha.
9. Si corriges algo crítico o un fallo grave, deja una prueba automática que falle con el error y pase al arreglarlo. Si el proyecto no tiene pruebas automáticas, deja escritos los pasos para repetirla en `Verificar:`.

## Cerrar

10. Reemplaza `En curso:` por las líneas `Cambio:` y `Verificado:`, solo con pruebas hechas de verdad, y marca:
    - `[~]` si es normal o crítica.
    - `[x]` si es menor y su prueba pasó.
    - `[ ]` con `Falta:` si quedó hecha en parte.
11. Entrega el comando de commit, uno por tarea, con el mensaje armado a partir de `Cambio:`. Las menores de una lista van en un solo bloque, con un commit por tarea:

    ```bash
    git add <archivos de la tarea> && git commit -m "<qué cambia y para qué>"
    ```

    El commit es un punto de retorno, no una aprobación.
12. Termina el mensaje con ese comando y una línea con lo que recomiendas después: otra tarea o cerrar la sesión. Espera el aviso del usuario.
