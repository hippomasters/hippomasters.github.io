/* Hero: the five project glyphs are CSS animations, gated to the hero being in view (see core.js and styles.css). */
(function () {
  APP.$$('.index a').forEach(function (a) {
    a.addEventListener('click', function () { var t = APP.$(a.getAttribute('href')); if (t) t.classList.add('in'); });
  });
})();
