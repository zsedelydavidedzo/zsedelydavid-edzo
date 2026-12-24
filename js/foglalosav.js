/* Rögzített mobilos foglaló sáv: elrejtjük, amíg a kapcsolati űrlap látszik,
   hogy kitöltés közben ne takarjon. JS nélkül a sáv végig látható marad. */
(function () {
  'use strict';
  var bar = document.getElementById('mcta');
  var form = document.querySelector('form[name="kapcsolat"]');
  if (!bar || !form || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    bar.classList.toggle('is-off', entries[entries.length - 1].isIntersecting);
  }).observe(form);
})();
