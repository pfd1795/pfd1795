# Guía: entrevista inicial

Para un proyecto con la ficha vacía. No se escribe código hasta que el usuario apruebe la ficha.

1. Pregunta, de a un tema y con opciones: objetivo, público, tecnologías, qué datos guarda, qué es privado y qué es crítico. Si no sabe algo, propón y explica.
2. Marca las características que tenga. Cada una activa lo suyo:

   | Característica | Qué añadir a la ficha |
   | --- | --- |
   | Guarda datos | Crítico: borrar, migrar o alterar datos. Cómo se hace y se restaura una copia |
   | Maneja dinero | Crítico: cálculos, cobros y saldos |
   | Tiene usuarios | Crítico: acceso, permisos y datos personales |
   | Es público | Carpeta del plan en `privado/plan/`, que git ignora, cuándo toca copiarla y la sección «Copia» de `estado.md` |
   | Se publica al subir | Se sube solo lo corroborado, también al cerrar la sesión |

   Si no se publica al subir, al cerrar la sesión se sube también lo que falte corroborar, marcado como tal, para tener respaldo.
3. Redacta la ficha, las áreas, el comando de estado y las reglas propias. No repitas lo que ya dice la base.
4. Muéstralas y espera la aprobación.
5. Escríbelas en `AGENTS.md` y borra la línea `Ficha: VACÍA` y las características que no correspondan. Si el plan va en `privado/`, mueve ahí `docs/plan/` y cambia la ruta en el comando de estado.
6. Escribe el «Relevo» y entrega el comando del primer commit.
