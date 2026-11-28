# Plan: traducciones al inglés pendientes de la enciclopedia

Ítem abierto en [`trabajo-pendiente.md`](./trabajo-pendiente.md): completar la versión en inglés
(`index.en.html`) de los 10 artículos que aún no la tienen. No se ejecuta hasta recibir
confirmación del desarrollador.

## Motivo

- Es el único ítem abierto del tracker.
- La convención está definida en la regla 8 de [`pages/my-studies/AGENTS.md`](../../pages/my-studies/AGENTS.md) y ya se aplica en 32 artículos, así que no requiere decisiones de diseño.
- El cierre es verificable por lectura directa: de 32 a 42 archivos `index.en.html` y de 32 a 42 URLs EN en el precache.

## Estado verificado

- `pages/my-studies/data/articulos.json`: 42 artículos `published`, un solo slug por artículo.
- Faltan 10 versiones EN (`docs/LIMITACIONES.md:50`): `ci-cd`, `docker`, `linux-servidores`, `typescript`, `accesibilidad`, `nosql`, `regex`, `phishing-ingenieria-social`, `malware-ransomware`, `identidad-y-mfa`.
- Patrón de referencia: `pages/my-studies/css/index.html` lleva «English version» en los dos bloques `.volver` (`:40` y `:286`); `pages/my-studies/css/index.en.html` mantiene el chrome en inglés, apunta «See also» a versiones EN y cierra con «Versión en español» en los dos `.volver` (`:40` y `:275`).
- `service-worker.js`: 32 URLs `index.en.html` en `PRECACHE_URLS` (huecos de inserción junto a las URL ES, p. ej. `:116-121`) y `CACHE_NAME = 'pwa-cache-v58'` (`:5`).

## Pasos

1. Crear `<slug>/index.en.html` para los 10 artículos a partir de `<slug>/index.html`:
   - conservar el chrome compartido y sus rutas relativas, con los `data-lang` de la UI tal cual;
   - `<html lang="en">` y traducir solo el contenido (título, meta, encabezados, texto, tablas y rótulos de diagramas);
   - «Ver también» → `../<slug>/index.en.html` cuando la versión EN exista y `../<slug>/index.html` cuando no (regla 8);
   - los dos bloques `.volver` con «← Back to index» y «Versión en español» → `index.html`.
2. Añadir «English version» → `index.en.html` en los dos bloques `.volver` de cada `index.html` de los 10 artículos (patrón de `css/index.html:40` y `:286`).
3. Insertar las 10 URL EN en `PRECACHE_URLS`, en su posición alfabética junto a la URL ES, y subir `CACHE_NAME` a `pwa-cache-v59`.
4. No editar `data/articulos.json`: el manifiesto no duplica slugs por idioma.
5. Al completar los 10, borrar la línea de limitación en `docs/LIMITACIONES.md:50` y borrar el ítem del tracker. La firma de IA ya está en el footer de `index.html`; no añadir otra.

La ejecución puede hacerse artículo por artículo; el tracker sigue abierto hasta completar los 10.

## Verificación

- Servir por HTTP con `python3 -m http.server 8000` desde la raíz (no `file://`).
- Cargar `/pages/my-studies/`, los 10 artículos en ES y EN y un artículo EN ya publicado como control.
- Consola sin errores, tema sin parpadeo, modal de Configuración y botón «Copiar»; grilla con 42 tarjetas y `#sin-resultados`.
- Comprobaciones mecánicas: `find pages/my-studies -name index.en.html | wc -l` → 42; dos «English version» por `index.html` de los 10 y dos «Versión en español» por `index.en.html` nuevo; `grep -c 'index.en.html' service-worker.js` → 42; `CACHE_NAME` actualizado.

## Criterios de cierre

- 42 artículos con `index.en.html` y enlaces recíprocos en los dos extremos de cada artículo.
- Precache con las 42 URLs EN y `CACHE_NAME` nuevo.
- `docs/LIMITACIONES.md` y el tracker sin el ítem (borrado, sin marcas de resuelto ni historial).
- Verificación manual sin errores; sin commits ni push.
