# Portafolio web de Pablo Diaz

Portafolio personal, enciclopedia de informática y colección de juegos arcade desarrollados con **HTML, CSS y JavaScript vanilla**, sin frameworks ni build step. El sitio es estático y se publica en GitHub Pages.

**Producción:** https://pfd1795.github.io/pfd1795/

## Características

- Portada con experiencia laboral y estudios.
- Enciclopedia de informática en `pages/my-studies/`, con buscador y 46 artículos publicados, todos con versión en inglés.
- Colección de 24 juegos en `pages/my-games/`, con buscador; cada juego es una página autocontenida. 21 son juegos arcade en Canvas 2D a pantalla completa, con HUD y mandos táctiles dibujados en el propio juego, menú de pausa y récord guardado en el navegador. Los otros 3 son juegos 3D en WebGL 2: Neon Breach y Neon Overdrive, con escenarios creados en Blender, y Neon Goal, un fútbol 5 contra 5 con partido rápido y liga.
- Sección de programas y herramientas en `pages/my-programs/`, con buscador; algunas herramientas están marcadas como «Próximamente». El Conector remoto une dos dispositivos por internet para pasar mensajes; es la única página que consulta un servidor externo (STUN de Cloudflare), y solo al crear o aceptar una invitación.
- Configuración persistente: idioma (ES/EN), tamaño de fuente, modo claro/oscuro, color de acento y fondo de página. El tema se aplica antes del primer pintado, sin parpadeo.
- Accesibilidad: salto al contenido, navegación por teclado, foco gestionado en el menú lateral y avisos para lectores de pantalla.
- Aplicación instalable (PWA) que funciona sin conexión.
- Pie de página con las tecnologías del sitio, la firma de los agentes de IA que colaboraron y los créditos de los iconos.

## Ejecución local

No hay que instalar dependencias ni ejecutar un build. Sirve el directorio por HTTP:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Luego abre `http://localhost:8000/`.

> **Importante:** no abras `index.html` directamente con `file://`. Los módulos ES y la importación de JSON quedan bloqueados por CORS y la página no se renderiza correctamente.

## Estructura

```text
├── index.html              # Portada
├── manifest.json           # Manifiesto PWA
├── service-worker.js       # Caché para funcionamiento offline
├── favicon.svg             # Icono del sitio
├── docs/                   # Documentación organizada (arquitectura, invariantes y limitaciones)
├── pages/                  # Secciones del sitio
│   ├── my-studies/         # Enciclopedia de informática (<slug>/index.html, data/articulos.json, mis-estudios.css)
│   ├── my-games/           # Grilla y juegos arcade (data/juegos.json, juegos.css; ver pages/my-games/README.md)
│   └── my-programs/        # Programas y herramientas (<slug>/index.html, data/herramientas.json, programas.css)
├── scripts/                # Módulos ES6, theme-init, buscador y controladores de la interfaz
├── stylesheets/            # CSS compartido: base.css y portada.css
├── assets/                 # Imágenes e iconos
├── LICENSE                 # Licencia MIT
└── .nojekyll               # Publica el sitio en GitHub Pages sin procesarlo con Jekyll
```

Las reglas y convenciones están en [`AGENTS.md`](./AGENTS.md); el índice de la documentación técnica, en [`docs/README.md`](./docs/README.md).

## Juegos

La página [`pages/my-games/index.html`](./pages/my-games/index.html) muestra una grilla con los juegos publicados. Cada tarjeta abre el
juego en la misma pestaña; los juegos son páginas independientes para no mezclar su Canvas y sus
controles con el chrome del portafolio. Se vuelve a la grilla con el botón «Atrás» del navegador.

Para agregar un juego nuevo, sigue la guía [`pages/my-games/README.md`](./pages/my-games/README.md). El resumen es:

1. Copiar la carpeta a `pages/my-games/<slug>/`.
2. Renombrar su documentación a `README-juego.md`.
3. Añadir la entrada en `pages/my-games/data/juegos.json`.
4. Probar por HTTP y actualizar la documentación.

## Despliegue

GitHub Pages publica el sitio desde la rama `main` (carpeta raíz) en cada push, sin workflow propio.
Se publica el contenido completo del repositorio, documentación incluida. El archivo `.nojekyll` hace que
los archivos se publiquen tal cual, sin procesarlos con Jekyll.

## Limitaciones

- Sitio completamente estático: sin backend, API, autenticación ni base de datos.
- Sin tests automatizados, linting ni build; la única automatización es el despliegue.
- Requiere un servidor HTTP local para funcionar.
- Pensado para navegadores modernos (módulos ES, import attributes, CSS nesting, `<dialog>`).
- La interfaz está traducida a español e inglés; los juegos y el contenido de la enciclopedia están en español, con versiones en inglés opcionales por artículo.

Las limitaciones técnicas verificadas están en [`docs/LIMITACIONES.md`](./docs/LIMITACIONES.md).

## Contacto

- **Portafolio:** https://pfd1795.github.io/pfd1795/
- **LinkedIn:** https://www.linkedin.com/in/pfd-dev/
- **GitHub:** https://github.com/pfd1795
- **Email:** pfd1795@gmail.com

## Licencia

El código se distribuye bajo la [licencia MIT](./LICENSE). La licencia no cubre la información personal
del autor (datos de contacto, experiencia, formación y foto de perfil), que no puede reutilizarse para fines externos.
