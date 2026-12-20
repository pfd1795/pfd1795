(function () {
  'use strict';

  var CLAVE_MODO = 'theme-mode';
  var CLAVE_ACENTO = 'theme-color-value';
  var CLAVE_FONDO = 'theme-background';
  var CLAVE_DIRECCION = 'gradient-direction';
  var CLAVE_VELOCIDAD = 'psychedelic-speed';
  var CLAVE_ESCALA = 'font-scale';

  var MODO_POR_DEFECTO = 'dark';
  var FONDO_POR_DEFECTO = 'default';
  var DIRECCION_POR_DEFECTO = 'topToBottom';
  var VELOCIDAD_POR_DEFECTO = 'normal';
  var ESCALA_POR_DEFECTO = 1;

  var TEMAS = ['default', 'blue', 'red', 'green', 'amber', 'cyan', 'pink', 'violet', 'orange', 'multicolor'];
  var DIRECCIONES = ['topToBottom', 'bottomToTop', 'leftToRight', 'rightToLeft', 'inside', 'outside', 'solid'];
  var DURACIONES = { lento: '180s', normal: '30s', rapido: '10s' };
  var ESCALAS = [0.85, 1, 1.15];

  var ARCOIRIS = 'linear-gradient(90deg, var(--bg-theme-red), var(--bg-theme-amber), ' +
    'var(--bg-theme-green), var(--bg-theme-cyan), var(--bg-theme-blue), ' +
    'var(--bg-theme-violet), var(--bg-theme-pink), var(--bg-theme-red))';

  var raiz = document.documentElement;

  function leer(clave) {
    try {
      return window.localStorage.getItem(clave);
    } catch (error) {
      return null;
    }
  }

  function esColorValido(valor) {
    return Boolean(valor) && Boolean(window.CSS) && CSS.supports('color', valor);
  }

  function canalRgb(valor) {
    var texto = String(valor).trim();
    var numero = parseFloat(texto);
    var canal = texto.indexOf('%') !== -1 ? numero * 2.55 : numero;

    return Math.min(255, Math.max(0, isNaN(canal) ? 0 : canal));
  }

  function rgbAHsl(r, g, b) {
    var rojo = r / 255;
    var verde = g / 255;
    var azul = b / 255;
    var max = Math.max(rojo, verde, azul);
    var min = Math.min(rojo, verde, azul);
    var delta = max - min;
    var tono = 0;
    var saturacion = 0;

    if (delta !== 0) {
      saturacion = delta / (1 - Math.abs(max + min - 1));

      if (max === rojo) {
        tono = ((verde - azul) / delta) % 6;
      } else if (max === verde) {
        tono = (azul - rojo) / delta + 2;
      } else {
        tono = (rojo - verde) / delta + 4;
      }

      tono = (tono * 60 + 360) % 360;
    }

    return { h: Math.round(tono), s: Math.round(saturacion * 100) };
  }

  function hslClaro(tono, saturacion) {
    var h = ((Number(tono) % 360) + 360) % 360;
    var s = Math.min(100, Math.max(0, Number(saturacion)));

    return 'hsl(' + h + ' ' + s + '% 74%)';
  }

  function aclarar(valor) {
    var texto = String(valor == null ? '' : valor).trim();
    var match = texto.match(/^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*(?:,\s*|\s+)(-?[\d.]+)%\s*(?:,\s*|\s+)(-?[\d.]+)%(?:\s*(?:,|\/)\s*[\d.]+%?)?\s*\)$/i);

    if (match) {
      return hslClaro(match[1], match[2]);
    }

    match = texto.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
    if (match) {
      var hex = match[1];

      if (hex.length <= 4) {
        hex = hex.slice(0, 3).replace(/./g, function (c) { return c + c; });
      } else {
        hex = hex.slice(0, 6);
      }

      var desdeHex = rgbAHsl(
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      );

      return hslClaro(desdeHex.h, desdeHex.s);
    }

    match = texto.match(/^rgba?\(\s*([-\d.%]+)\s*(?:,\s*|\s+)([-\d.%]+)\s*(?:,\s*|\s+)([-\d.%]+)(?:\s*(?:,|\/)\s*[\d.]+%?)?\s*\)$/i);
    if (match) {
      var desdeRgb = rgbAHsl(
        canalRgb(match[1]),
        canalRgb(match[2]),
        canalRgb(match[3])
      );

      return hslClaro(desdeRgb.h, desdeRgb.s);
    }

    return null;
  }

  function aplicarModo() {
    var modo = leer(CLAVE_MODO) || MODO_POR_DEFECTO;

    raiz.classList.toggle('dark', modo !== 'light');
  }

  function aplicarAcento() {
    var acento = leer(CLAVE_ACENTO);

    if (!esColorValido(acento)) {
      raiz.style.removeProperty('--theme-color');
      raiz.style.removeProperty('--theme-color-soft');
      return;
    }

    raiz.style.setProperty('--theme-color', acento);

    var acentoClaro = aclarar(acento);

    if (acentoClaro !== null && esColorValido(acentoClaro)) {
      raiz.style.setProperty('--theme-color-soft', acentoClaro);
    } else {
      raiz.style.removeProperty('--theme-color-soft');
    }
  }

  function construirDegradado(tema, direccion) {
    var inicio = 'var(--' + tema + '-oscuro)';
    var fin = 'var(--neutral-background-soft)';

    if (direccion === 'bottomToTop') return 'linear-gradient(0deg, ' + inicio + ', ' + fin + ')';
    if (direccion === 'leftToRight') return 'linear-gradient(90deg, ' + inicio + ', ' + fin + ')';
    if (direccion === 'rightToLeft') return 'linear-gradient(270deg, ' + inicio + ', ' + fin + ')';
    if (direccion === 'inside') return 'radial-gradient(circle at center, ' + fin + ', ' + inicio + ')';
    if (direccion === 'outside') return 'radial-gradient(circle at center, ' + inicio + ', ' + fin + ')';
    if (direccion === 'solid') return 'none';

    return 'linear-gradient(180deg, ' + inicio + ', ' + fin + ')';
  }

  function aplicarFondo() {
    var tema = leer(CLAVE_FONDO) || FONDO_POR_DEFECTO;

    if (TEMAS.indexOf(tema) === -1) tema = FONDO_POR_DEFECTO;

    var direccion = leer(CLAVE_DIRECCION) || DIRECCION_POR_DEFECTO;

    if (DIRECCIONES.indexOf(direccion) === -1) direccion = DIRECCION_POR_DEFECTO;

    var velocidad = leer(CLAVE_VELOCIDAD) || VELOCIDAD_POR_DEFECTO;
    var duracion = DURACIONES[velocidad] || DURACIONES[VELOCIDAD_POR_DEFECTO];
    var estilo = raiz.style;

    raiz.classList.toggle('has-page-theme', tema !== 'default');

    if (tema === 'default') {
      estilo.setProperty('--page-background', 'var(--color-background)');
      estilo.setProperty('--page-gradient', 'none');
      estilo.setProperty('--page-background-size', 'cover');
      estilo.setProperty('--page-background-repeat', 'no-repeat');
      estilo.setProperty('--page-animation', 'none');
      return;
    }

    if (tema === 'multicolor') {
      estilo.setProperty('--page-background', 'var(--dn100)');
      estilo.setProperty('--page-gradient', ARCOIRIS);
      estilo.setProperty('--page-background-size', '400% 100%');
      estilo.setProperty('--page-background-repeat', 'repeat-x');
      estilo.setProperty('--page-animation', 'page-rainbow ' + duracion + ' linear infinite');
      return;
    }

    estilo.setProperty('--page-background', 'var(--bg-theme-' + tema + ')');
    estilo.setProperty('--page-gradient', construirDegradado(tema, direccion));
    estilo.setProperty('--page-background-size', 'cover');
    estilo.setProperty('--page-background-repeat', 'no-repeat');
    estilo.setProperty('--page-animation', 'none');
  }

  function aplicarEscala() {
    var valor = parseFloat(leer(CLAVE_ESCALA));

    if (ESCALAS.indexOf(valor) === -1) valor = ESCALA_POR_DEFECTO;

    raiz.style.setProperty('--font-scale', String(valor));
  }

  aplicarModo();
  aplicarAcento();
  aplicarFondo();
  aplicarEscala();

  window.addEventListener('storage', function (evento) {
    if (evento.key === CLAVE_MODO) aplicarModo();
    if (evento.key === CLAVE_ACENTO) aplicarAcento();
    if (evento.key === CLAVE_FONDO || evento.key === CLAVE_DIRECCION || evento.key === CLAVE_VELOCIDAD) {
      aplicarFondo();
    }
    if (evento.key === CLAVE_ESCALA) aplicarEscala();
  });
})();
