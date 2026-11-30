(function () {
  'use strict';

  var SELECTOR_CATEGORIA = '.categoria';

  function normalizar(texto) {
    return (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function iniciar() {
    var campo = document.getElementById('buscador');
    if (!campo) {
      return;
    }

    var selectorTarjetas = campo.getAttribute('data-buscador-tarjetas') || '.estudio-card';
    var mensaje = document.getElementById('sin-resultados');

    if (campo.form) {
      campo.form.addEventListener('submit', function (evento) {
        evento.preventDefault();
      });
    }

    function contenedorDeTarjetas() {
      var raiz = campo.closest('main') || document.documentElement;
      var prefijo = selectorTarjetas.replace(/^\./, '').replace(/-card$/, '');
      var grids = Array.prototype.slice.call(raiz.querySelectorAll('[class$="-grid"]'));

      return grids.find(function (grid) {
        return grid.className.indexOf(prefijo) !== -1;
      }) || raiz;
    }

    function filtrar() {
      var consulta = normalizar(campo.value);
      var tarjetas = Array.prototype.slice.call(document.querySelectorAll(selectorTarjetas));

      if (tarjetas.length === 0) {
        if (mensaje) {
          mensaje.hidden = true;
        }
        return;
      }

      tarjetas.forEach(function (tarjeta) {
        var texto = normalizar([
          tarjeta.getAttribute('data-titulo'),
          tarjeta.getAttribute('data-descripcion'),
          tarjeta.getAttribute('data-claves'),
          tarjeta.getAttribute('data-categoria')
        ].join(' '));

        var visible = consulta === '' || texto.indexOf(consulta) !== -1;

        var item = tarjeta.closest('li') || tarjeta;
        item.hidden = !visible;
      });

      Array.prototype.forEach.call(document.querySelectorAll(SELECTOR_CATEGORIA), function (categoria) {
        var visible = Array.prototype.some.call(
          categoria.querySelectorAll(selectorTarjetas),
          function (tarjeta) {
            var item = tarjeta.closest('li') || tarjeta;

            return !item.hidden;
          }
        );
        categoria.hidden = !visible;
      });

      var visibles = tarjetas.filter(function (tarjeta) {
        var item = tarjeta.closest('li') || tarjeta;

        return !item.hidden;
      }).length;

      if (mensaje) {
        mensaje.hidden = visibles !== 0;
      }
    }

    campo.addEventListener('input', filtrar);

    document.addEventListener('site:languagechange', function () {
      campo.placeholder = campo.getAttribute('data-buscador-placeholder') || campo.placeholder;
      filtrar();
    });

    if (window.MutationObserver) {
      var debounceTimer = null;
      new MutationObserver(function () {
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }
        debounceTimer = setTimeout(filtrar, 50);
      }).observe(contenedorDeTarjetas(), { childList: true, subtree: true });
    }

    filtrar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
