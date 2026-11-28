# Fichas de estudio para la enciclopedia de `pfd1795`

> **Herramienta de desarrollo.** Fichas de trabajo para el prompt
> [`crear-estudios.md`](./crear-estudios.md). Cada ficha se pega, tal cual, después del prompt en
> la conversación con el agente de IA: el agente devuelve el artículo completo y el bloque de
> integración.
>
> El agente no necesita saber nada más: toda la información del proyecto está en el prompt.

## Cómo usar

1. Abre el prompt [`crear-estudios.md`](./crear-estudios.md) y carga el archivo completo.
2. Copia **una** ficha de este documento y pégala en el chat.
3. El agente responde con el bloque `ARCHIVO:` / `CATEGORÍA:`, el HTML completo, el bloque de
   integración y las notas.
4. Repite con la siguiente ficha. No hace falta cerrar la conversación.

Las fichas cubren siete temas de la enciclopedia. Los temas pendientes se gestionan en
[`docs/informes/trabajo-pendiente.md`](../informes/trabajo-pendiente.md).

> Las fichas solo enlazan a artículos **ya publicados** (los que figuran en el roster del
> prompt). Cuando termines la tanda, puedes añadir enlaces entre los artículos nuevos desde el
> propio HTML.

---

## 1. TypeScript

```text
TEMA: TypeScript
SLUG: typescript
CATEGORÍA: Lenguajes de programación
OBJETIVO: Que el lector entienda el sistema de tipos de TypeScript (anotaciones, inferencia,
           interfaces, genéricos y uniones) y sepa por qué el compilador detecta errores que
           en JavaScript solo aparecen en producción.
NIVEL: intermedio
SECCIONES: qué es, tipos primitivos e inferencia, anotaciones y variables, interfaces y tipos,
           uniones e intersección, funciones, genéricos, narrowing y control de flujo, módulos
           y configuración del compilador, migración desde JavaScript, errores comunes
CÓDIGO: TypeScript con ejemplos equivalentes al JavaScript, genéricos y un caso de narrowing
TABLAS / DIAGRAMAS: tabla de tipos de JavaScript frente a su equivalente en TypeScript
VER TAMBIÉN: JavaScript, Paradigmas de programación, HTML
```

## 2. Accesibilidad web

```text
TEMA: Accesibilidad web
SLUG: accesibilidad
CATEGORÍA: Web (HTML, CSS y JavaScript)
OBJETIVO: Que el lector pueda aplicar los principios de accesibilidad (perceptible, operable,
           comprensible y robusto) y corregir los fallos más habituales en HTML, CSS y
           JavaScript.
NIVEL: intermedio
SECCIONES: qué es y para quién, el modelo de accesibilidad del navegador, semántica y HTML,
           foco y orden de tabulación, navegación por teclado, contraste y color, textos
           alternativos, roles y atributos ARIA, formularios accesibles,
           reducir movimiento y animación, pruebas con lector de pantalla y auditoría
           automática, errores comunes
CÓDIGO: HTML con dos versiones de un mismo componente (accesible e inaccesible) y JavaScript
           para gestionar el foco de un menú
TABLAS / DIAGRAMAS: tabla de la jerarquía de encabezados; tabla de atajos de teclado más
           usados; diagrama del orden de foco
VER TAMBIÉN: HTML, CSS, JavaScript
```

## 3. Bases de datos NoSQL

```text
TEMA: Bases de datos NoSQL
SLUG: nosql
CATEGORÍA: Bases de datos
OBJETIVO: Que el lector pueda distinguir los modelos NoSQL (documentales, clave-valor, columnas y
           grafos), sepa cuándo encajan frente a un modelo relacional y evite los errores
           típicos de modelar y consultar mal.
NIVEL: intermedio
SECCIONES: qué es, por qué aparecieron, clave-valor, documentos, columnas y grafos, consistencia
           y CAP, modelado de documentos y desnormalización, consultas e índices, cuándo usar
           NoSQL y cuándo SQL, migraciones y evolución del esquema, errores comunes
CÓDIGO: MongoDB con consultas y agregaciones, y un ejemplo en Redis y en Neo4j
TABLAS / DIAGRAMAS: tabla comparativa de los cuatro modelos NoSQL; diagrama de un documento
           anidado y de su equivalente relacional
VER TAMBIÉN: SQL y bases de datos relacionales, Modelado de datos y normalización
```

## 4. GitHub Actions y CI/CD

```text
TEMA: GitHub Actions y CI/CD
SLUG: ci-cd
CATEGORÍA: Control de versiones
OBJETIVO: Que el lector entienda qué es la integración y entrega continua, cómo se declara un
           flujo de trabajo en GitHub Actions y cómo diseñar un pipeline con etapas de
           comprobación, pruebas y publicación.
NIVEL: intermedio
SECCIONES: qué es, qué es CI y qué es CD, anatomía de un workflow de GitHub Actions,
           eventos y disparadores, jobs, pasos y runners, variables y secretos, matrices y
           estrategias de ejecución, caché y artefactos, del commit al despliegue, ramas y
           entornos de protección, errores comunes
CÓDIGO: un archivo .github/workflows/yml completo y comentado
TABLAS / DIAGRAMAS: tabla de eventos y su uso típico; diagrama del pipeline con sus etapas
VER TAMBIÉN: Git, Terminal y línea de comandos, HTTP y navegador web
```

## 5. Docker y contenedores

```text
TEMA: Docker y contenedores
SLUG: docker
CATEGORÍA: Herramientas
OBJETIVO: Que el lector entienda qué es una imagen y un contenedor, cómo se construyen con un
           Dockerfile y cómo se publican y consumen en un registro.
NIVEL: intermedio
SECCIONES: qué es, imágenes y contenedores, el Dockerfile y sus instrucciones, construcción y
           capas, volumes y datos persistentes, redes y puertos, variables de entorno y
           configuración, registries y publicación, compose para servicios múltiples,
           cuando usar contenedores y cuando no, errores comunes
CÓDIGO: un Dockerfile con varias capas y un docker-compose.yml con dos servicios
TABLAS / DIAGRAMAS: tabla de los comandos más usados con su efecto; diagrama de las capas de
           una imagen
VER TAMBIÉN: Terminal y línea de comandos, Sistemas operativos
```

## 6. Linux y servidores

```text
TEMA: Linux y servidores
SLUG: linux-servidores
CATEGORÍA: Comandos y terminal
OBJETIVO: Que el lector sepa administrar un servidor Linux: estructura del sistema de archivos,
           usuarios y permisos, procesos y servicios, red y cortafuegos, y el despliegue de una
           aplicación.
NIVEL: intermedio
SECCIONES: qué es, estructura del sistema de archivos, usuarios, grupos y permisos, procesos y
           señales, servicios con systemd, red, DNS y cortafuegos, SSH y acceso remoto,
           despliegue de una aplicación y reverse proxy, registros y rotación, actualizaciones y
           parches de seguridad, errores comunes
CÓDIGO: comandos de terminal comentados por sección (ls, chmod, systemctl, journalctl, ss, ufw)
TABLAS / DIAGRAMAS: tabla de permisos y su valor octal; diagrama de la pila de un proceso
VER TAMBIÉN: Terminal y línea de comandos, Sistemas operativos, Redes: fundamentos
```

## 7. Expresiones regulares

```text
TEMA: Expresiones regulares
SLUG: regex
CATEGORÍA: Lenguajes de programación
OBJETIVO: Que el lector pueda leer una expresión regular, construir una para un caso real
           (validar un correo o extraer datos de un texto) y aplicarla en JavaScript sin
           copiarla a ciegas.
NIVEL: intermedio
SECCIONES: qué es, sintaxis básica y metacaracteres, cuantificadores y carácter ávido,
           grupos y capturas, alternancia y agrupamiento, classes de caracteres y límites,
           uso en JavaScript con RegExp, match, replace y.test, greedy frente a lazy,
           errores comunes y rendimiento
CÓDIGO: JavaScript con RegExp, extract, replace y test, más ejemplos en Python y en grep
TABLAS / DIAGRAMAS: tabla de metacaracteres con su significado; diagrama del flujo de una
           coincidencia
VER TAMBIÉN: JavaScript, Terminal y línea de comandos
```

---

## Integración al terminar la tanda

Cuando hayas publicado los artículos, el proyecto necesita estos tres ajustes:

1. **Manifiesto** (`pages/my-studies/data/articulos.json`): añadir la entrada de cada artículo al
   array `items` (el bloque que entrega el agente: `slug`, `title {es}`, `description {es}`,
   `keywords`, `category`, `status: "published"`). La grilla del índice se genera sola desde el
   manifiesto: no editar tarjetas estáticas en `pages/my-studies/index.html`.
2. **Service Worker** (`service-worker.js`): añadir cada artículo nuevo
   (`./pages/my-studies/<slug>/index.html`) a `PRECACHE_URLS` y subir `CACHE_NAME`
   un nivel respecto al valor actual de `service-worker.js` (`pwa-cache-vN`) para
   forzar el refresco del precache.
3. **Documentación**: actualizar el número de artículos publicados en `README.md` y
   `docs/LIMITACIONES.md`, y el listado de temas en `pages/my-studies/AGENTS.md`.
