(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var year = document.getElementById('y');
    if (year) year.textContent = String(new Date().getFullYear());

    var btn = document.getElementById('tpMenuBtn');
    var nav = document.getElementById('tpNav');
    if (btn && nav) {
      btn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = open
          ? '<i class="fa-solid fa-xmark"></i>'
          : '<i class="fa-solid fa-bars"></i>';
      });

      nav.querySelectorAll('.tp-drop-trigger').forEach(function (trigger) {
        trigger.addEventListener('click', function (e) {
          if (!window.matchMedia('(max-width: 860px)').matches) return;
          e.preventDefault();
          var li = trigger.parentElement;
          nav.querySelectorAll('li.open').forEach(function (other) {
            if (other !== li) other.classList.remove('open');
          });
          li.classList.toggle('open');
        });
      });

      document.addEventListener('click', function (e) {
        if (!nav.classList.contains('open')) return;
        if (btn.contains(e.target) || nav.contains(e.target)) return;
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
      });
    }

    // Highlight current page in nav
    var path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.tp-nav a[href]').forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (href === path) {
        a.classList.add('is-active');
        var li = a.closest('li');
        if (li) li.classList.add('is-current');
      }
    });
  });
})();
