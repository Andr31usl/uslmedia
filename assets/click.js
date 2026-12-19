// Săritura scurtă la click pe toate butoanele site-ului.
// Fișier comun: index.html (și paginile generate), /formular/, /recenzie/, /conectare/.
//
// Web Animations API, nu o clasă CSS: unele butoane au deja o animație de
// intrare, iar o clasă care o înlocuiește ar face intrarea să pornească din nou
// când dispare. translate/scale, nu transform: hover-ul scrie transform cu
// !important și ar anula mișcarea.
(function () {
  if (!Element.prototype.animate) return;
  var BUTOANE = [
    'button', '.btn-primary', '.btn-ghost', '.btn-link', '.nav-cta',
    '.mob-btn-primary', '.mobile-drawer-links a', '.pkg-btn', '.pkg-btn-custom',
    '.next-page-btn', '.ig-link', '.nl-btn', '.sv-link', '.client-detail-link',
    '.logo', '.faq-item summary', '.opt', '.vol-opt', '.btn', '.salveaza', 'a.client-item', '.faq-a a', 'a.dovada-card'
  ].join(',');
  var redus = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest(BUTOANE);
    if (!el || el.disabled || redus.matches) return;
    if (el.tagName === 'SPAN') return; // „(opțional)” din /recenzie/ are tot clasa .opt
    // Meniul de sus și footerul au săritura lor, în app.js.
    if (el.closest('.nav-links, .page-footer')) return;
    var mare = el.offsetHeight > 120 || el.offsetWidth > 420;
    var sus = mare ? '0 -5px' : '0 -8px';
    // Easing pe fiecare pas, nu pe toată animația: altfel vârful săriturii ar
    // veni după ~50 ms și nu s-ar mai vedea.
    var lin = 'cubic-bezier(0.22,1,0.36,1)';
    el.animate([
      { translate: '0 0', scale: mare ? 0.985 : 0.93, easing: lin },
      { translate: sus, scale: mare ? 1.005 : 1.04, offset: 0.4, easing: lin },
      { translate: '0 1px', scale: 1, offset: 0.75, easing: lin },
      { translate: '0 0', scale: 1 }
    ], { duration: 450 });
  }, true);
})();
