const CACHE_NAME = 'pwa-cache-v37';
const PRECACHE_URLS = [
  "./assets/icons/arrow_right.svg",
  "./assets/icons/build.svg",
  "./assets/icons/chevron_down.svg",
  "./assets/icons/close.svg",
  "./assets/icons/code.svg",
  "./assets/icons/css.svg",
  "./assets/icons/dark_mode.svg",
  "./assets/icons/docs.svg",
  "./assets/icons/escaner.svg",
  "./assets/icons/format_size.svg",
  "./assets/icons/gamepad.svg",
  "./assets/icons/github.svg",
  "./assets/icons/gmail.svg",
  "./assets/icons/home.svg",
  "./assets/icons/html.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon.svg",
  "./assets/icons/js.svg",
  "./assets/icons/light_mode.svg",
  "./assets/icons/linkedin.svg",
  "./assets/icons/menu.svg",
  "./assets/icons/menu_book.svg",
  "./assets/icons/palette.svg",
  "./assets/icons/school.svg",
  "./assets/icons/setting.svg",
  "./assets/icons/speed.svg",
  "./assets/icons/translate.svg",
  "./assets/images/profile.png",
  "./favicon.svg",
  "./index.html",
  "./scripts/buscador.js",
  "./scripts/controllers/home/fnHome.js",
  "./scripts/controllers/home/home.controller.js",
  "./scripts/controllers/juegos/fnJuegos.js",
  "./scripts/controllers/juegos/juegos.controller.js",
  "./scripts/controllers/mis-estudios/fnMisEstudios.js",
  "./scripts/controllers/mis-estudios/mis-estudios.controller.js",
  "./scripts/controllers/programas/fnProgramas.js",
  "./scripts/controllers/programas/programas.controller.js",
  "./scripts/controllers/settings/settings.controller.js",
  "./scripts/controllers/sidebar/fnBackgroundTheme.js",
  "./scripts/controllers/sidebar/fnChangeLanguage.js",
  "./scripts/controllers/sidebar/fnFontScale.js",
  "./scripts/controllers/sidebar/fnSectionNav.js",
  "./scripts/controllers/sidebar/fnThemeColor.js",
  "./scripts/controllers/sidebar/fnThemeMode.js",
  "./scripts/controllers/sidebar/sidebar.controller.js",
  "./scripts/lang/translations.config.js",
  "./scripts/lang/translations.json",
  "./scripts/main.js",
  "./scripts/theme-init.js",
  "./scripts/utils/assets.js",
  "./scripts/utils/copyEmail.js",
  "./scripts/utils/dialog.js",
  "./scripts/utils/manifest.js",
  "./scripts/utils/scrollLock.js",
  "./scripts/utils/storage.js",
  "./scripts/utils/themeBackgrounds.js",
  "./scripts/utils/themeColors.js",
  "./scripts/utils/toast.js",
  "./pages/my-games/neon-chess/cover.jpg",
  "./pages/my-games/neon-chess/index.html",
  "./pages/my-games/neon-arkanoid/cover.jpg",
  "./pages/my-games/neon-arkanoid/index.html",
  "./pages/my-games/neon-card-match/cover.jpg",
  "./pages/my-games/neon-card-match/index.html",
  "./pages/my-games/neon-checkers/cover.jpg",
  "./pages/my-games/neon-checkers/index.html",
  "./pages/my-games/data/juegos.json",
  "./pages/my-games/neon-dodge-arena/cover.jpg",
  "./pages/my-games/neon-dodge-arena/index.html",
  "./pages/my-games/neon-dungeon-crawler/cover.jpg",
  "./pages/my-games/neon-dungeon-crawler/index.html",
  "./pages/my-games/index.html",
  "./pages/my-games/juegos.css",
  "./pages/my-games/neon-match-3/cover.jpg",
  "./pages/my-games/neon-match-3/index.html",
  "./pages/my-games/neon-maze/cover.jpg",
  "./pages/my-games/neon-maze/index.html",
  "./pages/my-games/neon-racer/cover.jpg",
  "./pages/my-games/neon-racer/index.html",
  "./pages/my-games/neon-rally/cover.jpg",
  "./pages/my-games/neon-rally/index.html",
  "./pages/my-games/neon-rock-paper-scissors/cover.jpg",
  "./pages/my-games/neon-rock-paper-scissors/index.html",
  "./pages/my-games/neon-platformer/cover.jpg",
  "./pages/my-games/neon-platformer/index.html",
  "./pages/my-games/neon-pong/cover.jpg",
  "./pages/my-games/neon-pong/index.html",
  "./pages/my-games/neon-pool/cover.jpg",
  "./pages/my-games/neon-pool/index.html",
  "./pages/my-games/neon-rhythm/cover.jpg",
  "./pages/my-games/neon-rhythm/index.html",
  "./pages/my-games/neon-snake/cover.jpg",
  "./pages/my-games/neon-snake/index.html",
  "./pages/my-games/neon-space-invaders/cover.jpg",
  "./pages/my-games/neon-space-invaders/index.html",
  "./pages/my-games/neon-tic-tac-toe/cover.jpg",
  "./pages/my-games/neon-tic-tac-toe/index.html",
  "./pages/my-games/neon-tetris/cover.jpg",
  "./pages/my-games/neon-tetris/index.html",
  "./pages/my-games/neon-tower-defense/cover.jpg",
  "./pages/my-games/neon-tower-defense/index.html",
  "./pages/my-games/neon-raycaster/cover.jpg",
  "./pages/my-games/neon-raycaster/index.html",
  "./scripts/utils/glb.js",
  "./pages/my-games/neon-breach/cover.jpg",
  "./pages/my-games/neon-breach/index.html",
  "./pages/my-games/neon-breach/js/controles.js",
  "./pages/my-games/neon-breach/js/fisica.js",
  "./pages/my-games/neon-breach/js/juego.js",
  "./pages/my-games/neon-breach/js/motor.js",
  "./pages/my-games/neon-breach/js/sombreadores.js",
  "./pages/my-games/neon-breach/js/sonido.js",
  "./pages/my-games/neon-breach/juego.css",
  "./pages/my-games/neon-breach/mundos/arma.glb",
  "./pages/my-games/neon-breach/mundos/cuarto.glb",
  "./pages/my-games/neon-breach/mundos/cuarto.json",
  "./pages/my-games/neon-breach/mundos/cuarto-libre.glb",
  "./pages/my-games/neon-breach/mundos/cuarto-libre.json",
  "./pages/my-games/neon-breach/mundos/hardware.glb",
  "./pages/my-games/neon-breach/mundos/hardware.json",
  "./pages/my-games/neon-breach/mundos/sistema.glb",
  "./pages/my-games/neon-breach/mundos/sistema.json",
  "./pages/my-games/neon-overdrive/cover.jpg",
  "./pages/my-games/neon-overdrive/index.html",
  "./pages/my-games/neon-overdrive/js/autos.js",
  "./pages/my-games/neon-overdrive/js/controles.js",
  "./pages/my-games/neon-overdrive/js/fisica.js",
  "./pages/my-games/neon-overdrive/js/juego.js",
  "./pages/my-games/neon-overdrive/js/motor.js",
  "./pages/my-games/neon-overdrive/js/sombreadores.js",
  "./pages/my-games/neon-overdrive/js/sonido.js",
  "./pages/my-games/neon-overdrive/juego.css",
  "./pages/my-games/neon-overdrive/modelos/bestia.glb",
  "./pages/my-games/neon-overdrive/modelos/bestia.json",
  "./pages/my-games/neon-overdrive/modelos/ciudad.glb",
  "./pages/my-games/neon-overdrive/modelos/ciudad.json",
  "./pages/my-games/neon-overdrive/modelos/espectro.glb",
  "./pages/my-games/neon-overdrive/modelos/espectro.json",
  "./pages/my-games/neon-overdrive/modelos/rayo.glb",
  "./pages/my-games/neon-overdrive/modelos/rayo.json",
  "./pages/my-games/neon-goal/cover.jpg",
  "./pages/my-games/neon-goal/index.html",
  "./pages/my-games/neon-goal/js/arena.js",
  "./pages/my-games/neon-goal/js/calidad.js",
  "./pages/my-games/neon-goal/js/controles.js",
  "./pages/my-games/neon-goal/js/cuerpos.js",
  "./pages/my-games/neon-goal/js/equipos.js",
  "./pages/my-games/neon-goal/js/fisica.js",
  "./pages/my-games/neon-goal/js/formas.js",
  "./pages/my-games/neon-goal/js/inteligencia.js",
  "./pages/my-games/neon-goal/js/jornada.js",
  "./pages/my-games/neon-goal/js/juego.js",
  "./pages/my-games/neon-goal/js/liga.js",
  "./pages/my-games/neon-goal/js/motor.js",
  "./pages/my-games/neon-goal/js/partido.js",
  "./pages/my-games/neon-goal/js/portada.js",
  "./pages/my-games/neon-goal/js/sombreadores.js",
  "./pages/my-games/neon-goal/js/sonido.js",
  "./pages/my-games/neon-goal/juego.css",
  "./manifest.json",
  "./pages/my-studies/apis/index.html",
  "./pages/my-studies/apis/index.en.html",
  "./pages/my-studies/aprendizaje-automatico/index.html",
  "./pages/my-studies/aprendizaje-automatico/index.en.html",
  "./pages/my-studies/c-memoria/index.html",
  "./pages/my-studies/c-memoria/index.en.html",
  "./pages/my-studies/ci-cd/index.html",
  "./pages/my-studies/ci-cd/index.en.html",
  "./pages/my-studies/criptografia/index.html",
  "./pages/my-studies/criptografia/index.en.html",
  "./pages/my-studies/css/index.html",
  "./pages/my-studies/css/index.en.html",
  "./pages/my-studies/docker/index.html",
  "./pages/my-studies/docker/index.en.html",
  "./pages/my-studies/empaquetado-despliegue/index.html",
  "./pages/my-studies/empaquetado-despliegue/index.en.html",
  "./pages/my-studies/editores-ides-depuracion/index.html",
  "./pages/my-studies/editores-ides-depuracion/index.en.html",
  "./pages/my-studies/frameworks-backend/index.html",
  "./pages/my-studies/frameworks-backend/index.en.html",
  "./pages/my-studies/frameworks-frontend/index.html",
  "./pages/my-studies/frameworks-frontend/index.en.html",
  "./pages/my-studies/git/index.html",
  "./pages/my-studies/git/index.en.html",
  "./pages/my-studies/github/index.html",
  "./pages/my-studies/github/index.en.html",
  "./pages/my-studies/html/index.html",
  "./pages/my-studies/html/index.en.html",
  "./pages/my-studies/http/index.html",
  "./pages/my-studies/http/index.en.html",
  "./pages/my-studies/inteligencia-artificial/index.html",
  "./pages/my-studies/inteligencia-artificial/index.en.html",
  "./pages/my-studies/javascript/index.html",
  "./pages/my-studies/javascript/index.en.html",
  "./pages/my-studies/linux-servidores/index.html",
  "./pages/my-studies/linux-servidores/index.en.html",
  "./pages/my-studies/logica-booleana/index.html",
  "./pages/my-studies/logica-booleana/index.en.html",
  "./pages/my-studies/modelado-datos/index.html",
  "./pages/my-studies/modelado-datos/index.en.html",
  "./pages/my-studies/paradigmas/index.html",
  "./pages/my-studies/paradigmas/index.en.html",
  "./pages/my-studies/patrones/index.html",
  "./pages/my-studies/patrones/index.en.html",
  "./pages/my-studies/python/index.html",
  "./pages/my-studies/python/index.en.html",
  "./pages/my-studies/redes-neuronales/index.html",
  "./pages/my-studies/redes-neuronales/index.en.html",
  "./pages/my-studies/redes/index.html",
  "./pages/my-studies/redes/index.en.html",
  "./pages/my-studies/regex/index.html",
  "./pages/my-studies/regex/index.en.html",
  "./pages/my-studies/seguridad-web/index.html",
  "./pages/my-studies/seguridad-web/index.en.html",
  "./pages/my-studies/sistemas-numericos/index.html",
  "./pages/my-studies/sistemas-numericos/index.en.html",
  "./pages/my-studies/sistemas-operativos/index.html",
  "./pages/my-studies/sistemas-operativos/index.en.html",
  "./pages/my-studies/solid/index.html",
  "./pages/my-studies/solid/index.en.html",
  "./pages/my-studies/sql/index.html",
  "./pages/my-studies/sql/index.en.html",
  "./pages/my-studies/terminal/index.html",
  "./pages/my-studies/terminal/index.en.html",
  "./pages/my-studies/testing/index.html",
  "./pages/my-studies/testing/index.en.html",
  "./pages/my-studies/tls/index.html",
  "./pages/my-studies/tls/index.en.html",
  "./pages/my-studies/typescript/index.html",
  "./pages/my-studies/typescript/index.en.html",
  "./pages/my-studies/accesibilidad/index.html",
  "./pages/my-studies/accesibilidad/index.en.html",
  "./pages/my-studies/nosql/index.html",
  "./pages/my-studies/nosql/index.en.html",
  "./pages/my-studies/fundamentos-ciberseguridad/index.html",
  "./pages/my-studies/fundamentos-ciberseguridad/index.en.html",
  "./pages/my-studies/phishing-ingenieria-social/index.html",
  "./pages/my-studies/phishing-ingenieria-social/index.en.html",
  "./pages/my-studies/malware-ransomware/index.html",
  "./pages/my-studies/malware-ransomware/index.en.html",
  "./pages/my-studies/identidad-y-mfa/index.html",
  "./pages/my-studies/identidad-y-mfa/index.en.html",
  "./pages/my-studies/antivirus-edr/index.html",
  "./pages/my-studies/antivirus-edr/index.en.html",
  "./pages/my-studies/respuesta-incidentes/index.html",
  "./pages/my-studies/respuesta-incidentes/index.en.html",
  "./pages/my-studies/verificar-descargas/index.html",
  "./pages/my-studies/verificar-descargas/index.en.html",
  "./pages/my-studies/usb-arranque/index.html",
  "./pages/my-studies/usb-arranque/index.en.html",
  "./pages/my-studies/usb-alterado/index.html",
  "./pages/my-studies/usb-alterado/index.en.html",
  "./pages/my-studies/data/articulos.json",
  "./pages/my-studies/index.html",
  "./pages/my-studies/js/copiar.js",
  "./pages/my-studies/mis-estudios.css",
  "./pages/my-programs/data/herramientas.json",
  "./pages/my-programs/comprobador-huellas/index.html",
  "./pages/my-programs/conector-remoto/index.html",
  "./pages/my-programs/convertidor-de-unidades/index.html",
  "./pages/my-programs/convertidor-imagenes/index.html",
  "./pages/my-programs/dj/dj.css",
  "./pages/my-programs/dj/dj.js",
  "./pages/my-programs/dj/index.html",
  "./pages/my-programs/editor-text/index.html",
  "./pages/my-programs/escaner-dispositivos/index.html",
  "./pages/my-programs/formateador-json/index.html",
  "./pages/my-programs/generador-codigo-qr/index.html",
  "./pages/my-programs/generador-favicons/index.html",
  "./pages/my-programs/generador-paletas/index.html",
  "./pages/my-programs/pizarra-dibujo/index.html",
  "./pages/my-programs/revisor-pantalla/index.html",
  "./pages/my-programs/validador-de-yaml/index.html",
  "./pages/my-programs/index.html",
  "./pages/my-programs/programas.css",
  "./stylesheets/base.css",
  "./stylesheets/portada.css",
];

const ESPERAS_REINTENTO = [1000, 3000];

async function guardar(cache, url) {
  const request = new Request(url, { cache: 'no-cache' });
  const response = await fetch(request);

  if (response.ok) {
    await cache.put(request, response);
    return;
  }

  if (response.status !== 404 && response.status !== 410) {
    const error = new Error(`${url}: ${response.status}`);
    error.definitivo = response.status !== 429 && response.status < 500;
    throw error;
  }

  console.warn(`[SW] No existe ${url}`);
}

async function precargar(cache, url) {
  for (const espera of ESPERAS_REINTENTO) {
    try {
      await guardar(cache, url);
      return;
    } catch (error) {
      if (error.definitivo || error.name === 'QuotaExceededError') throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, espera));
  }

  await guardar(cache, url);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => precargar(cache, url)))
    ).then((resultados) => {
      const fallidos = resultados.filter((resultado) => resultado.status === 'rejected');
      if (fallidos.length) {
        console.warn(`[SW] No se pudieron precachear ${fallidos.length} URLs:`, fallidos.map((r) => r.reason));
        throw new Error('[SW] Instalación incompleta: sigue la versión anterior');
      }
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('pwa-cache-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

async function buscarPagina(request) {
  const directa = await caches.match(request, { ignoreSearch: true });
  if (directa) return directa;

  const carpeta = new URL(request.url);
  const conBarra = carpeta.pathname.endsWith('/');
  if (!conBarra) carpeta.pathname += '/';

  const indice = await caches.match(new URL('./index.html', carpeta).href, { ignoreSearch: true });
  if (!indice) return null;
  return conBarra ? indice : Response.redirect(carpeta.href, 302);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then(async (response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          if (response.status === 429 || response.status >= 500) {
            return (await buscarPagina(request)) ?? response;
          }
          return response;
        })
        .catch(async () => {
          const guardada = await buscarPagina(request);
          if (guardada) return guardada;

          const base = new URL(request.url);
          const encontrada = await caches.match(new URL('./index.html', base.href).href, { ignoreSearch: true });
          if (encontrada) return encontrada;
          const portada = new URL('./index.html', self.registration.scope).href;
          if (base.origin + base.pathname === portada) return Response.error();
          return Response.redirect(portada, 302);
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
