// Comportamiento del sitio: tema e idioma. Las notas al margen son HTML y CSS, sin JavaScript.
(function () {
  'use strict';
  var root = document.documentElement;

  // Tema: claro / oscuro / sistema. La preferencia es solo una comodidad local.
  var temaBtn = document.querySelector('[data-tema]');
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function oscuroEfectivo() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function pintarTema() {
    if (!temaBtn) return;
    var oscuro = oscuroEfectivo();
    temaBtn.setAttribute('aria-pressed', String(oscuro));
    temaBtn.setAttribute('aria-label', temaBtn.dataset[oscuro ? 'etiquetaClaro' : 'etiquetaOscuro']);
  }
  if (temaBtn) {
    temaBtn.addEventListener('click', function () {
      var nuevo = oscuroEfectivo() ? 'light' : 'dark';
      root.setAttribute('data-theme', nuevo);
      guardar('tema', nuevo);
      pintarTema();
    });
    pintarTema();
  }

  // Idioma: recordar la elección explícita del visitante.
  document.querySelectorAll('[data-idioma]').forEach(function (a) {
    a.addEventListener('click', function () { guardar('idioma', a.dataset.idioma); });
  });

})();
