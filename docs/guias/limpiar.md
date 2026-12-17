# Guía: limpiar (paso 6)

Pasar lo útil a la documentación y borrar lo cerrado. Se hace una vez por área, cuando no le quedan tareas `[ ]` ni `[~]`; antes, solo si el usuario lo pide.

1. Comprueba con `git status -sb` que no quede nada sin commit ni sin subir. Si queda, resuélvelo antes con el usuario.
2. Arma una lista y espera su confirmación:
   - **Qué se guarda:** decisiones, casos límite y limitaciones que solo están en tareas cerradas o informes, con el documento de destino.
   - **Qué se borra:** tareas `[x]` y `[-]`, y los informes sin hallazgos pendientes cuyas tareas estén cerradas.
   - **Archivos protegidos:** si alguno sobra, aparte y con su motivo.
3. Si la carpeta del plan no está en git, lo borrado no se recupera. Entrega el comando de la sección «Copia» de `estado.md` y, cuando el usuario avise, ejecuta la comprobación que está ahí. Si la copia falta o no es idéntica, no borres nada.
4. Haz solo lo confirmado.
5. Revisa con el usuario las «Sugerencias», una por una: aprobar (pasa a tarea `[ ]`), descartar o dejar para después. Las que sirvan a cualquier proyecto se marcan `(para la base)` y se quedan.
6. Entrega el commit de la limpieza, separado de los demás.
7. Actualiza el «Relevo» y la «Etapa», y propón la siguiente área.

## Cierre de etapa

La etapa termina cuando una pasada por todas las áreas no encuentra ningún fallo grave confirmado. Los menores se anotan para la siguiente. Al cerrarla, repasa con el usuario qué funcionó, qué se repitió y qué regla sobra.
