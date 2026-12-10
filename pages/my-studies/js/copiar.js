(function () {
  'use strict';

  var TEXTOS = document.documentElement.lang === 'en'
    ? { boton: 'Copy', etiqueta: 'Copy code block {n} of {total}', ok: 'Copied', error: 'Could not copy' }
    : { boton: 'Copiar', etiqueta: 'Copiar bloque de código {n} de {total}', ok: 'Copiado', error: 'No se pudo copiar' };

  function quitarSangria(texto) {
    var lineas = texto.replace(/\r\n/g, '\n').replace(/\s+$/, '').split('\n');
    var sangrias = lineas
      .filter(function (linea) { return linea.trim(); })
      .map(function (linea) { return linea.match(/^[ \t]*/)[0].length; });
    if (!sangrias.length) {
      return lineas.join('\n');
    }
    var sangria = Math.min.apply(null, sangrias);
    if (sangria === 0) {
      return lineas.join('\n');
    }
    return lineas.map(function (linea) {
      return linea.slice(sangria);
    }).join('\n');
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () {
        return true;
      }, function () {
        return copiarRespaldo(texto);
      });
    }
    return Promise.resolve(copiarRespaldo(texto));
  }

  function copiarRespaldo(texto) {
    var enfocado = document.activeElement;
    var area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'absolute';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    if (enfocado && enfocado.focus) {
      enfocado.focus();
    }
    return ok;
  }

  function iniciar() {
    var bloques = document.querySelectorAll('main pre > code');
    if (!bloques.length) {
      return;
    }

    Array.prototype.forEach.call(bloques, function (codigo, indice) {
      var pre = codigo.parentElement;
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'btn-copiar';
      boton.textContent = TEXTOS.boton;

      boton.setAttribute('aria-label', TEXTOS.etiqueta.replace('{n}', indice + 1).replace('{total}', bloques.length));

      var aviso = document.createElement('span');
      aviso.setAttribute('role', 'status');
      aviso.className = 'copiar__aviso';

      var temporizador = null;

      boton.addEventListener('click', function () {
        var ok = copiar(quitarSangria(codigo.textContent));
        Promise.resolve(ok).then(function (exito) {
          aviso.textContent = exito ? TEXTOS.ok : TEXTOS.error;
          window.clearTimeout(temporizador);
          temporizador = window.setTimeout(function () {
            aviso.textContent = '';
          }, 2000);
        });
      });

      pre.style.position = 'relative';
      pre.appendChild(aviso);
      pre.appendChild(boton);
    });
  }

  if (document.readyState !== 'loading') {
    iniciar();
  } else {
    document.addEventListener('DOMContentLoaded', iniciar);
  }
})();
