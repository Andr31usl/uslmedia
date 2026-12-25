/* Tema site-ului: întunecată (cea de bază) sau deschisă.
 *
 * Se încarcă în <head>, fără defer, înaintea foii de stil: pune data-tema pe
 * <html> înainte să se deseneze ceva, ca pagina să nu clipească din negru în alb.
 * Orice element cu [data-tema-btn] schimbă tema la apăsare. Alegerea rămâne
 * salvată în browser și e aceeași pe toate paginile. Graficele și zăpada
 * ascultă evenimentul „usl:tema”, fiindcă își desenează singure culorile.
 */
(function () {
  'use strict';
  var KEY = 'usl-tema';
  var root = document.documentElement;

  function salvata() {
    try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function butoane() {
    var lumina = root.getAttribute('data-tema') === 'light';
    var text = lumina ? 'Treci pe tema întunecată' : 'Treci pe tema deschisă';
    [].forEach.call(document.querySelectorAll('[data-tema-btn]'), function (b) {
      b.setAttribute('aria-label', text);
      b.title = text;
    });
  }
  function aplica(tema) {
    if (root.getAttribute('data-tema') === tema) return;
    root.setAttribute('data-tema', tema);
    butoane();
    // Bara browserului, pe paginile unde era neagră (data-deschis = culoarea pe deschis).
    var bara = document.querySelector('meta[name="theme-color"][data-deschis]');
    if (bara) {
      if (!bara.dataset.inchis) bara.dataset.inchis = bara.content;
      bara.content = tema === 'light' ? bara.dataset.deschis : bara.dataset.inchis;
    }
    document.dispatchEvent(new CustomEvent('usl:tema', { detail: tema }));
  }

  aplica(salvata());
  document.addEventListener('DOMContentLoaded', butoane);

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tema-btn]');
    if (!b) return;
    var noua = root.getAttribute('data-tema') === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, noua); } catch (err) {}
    // Trecere lină între teme, unde browserul știe și omul nu a cerut mișcare redusă.
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(function () { aplica(noua); });
    } else {
      aplica(noua);
    }
  });

  // Altă filă deschisă sau întoarcerea cu „înapoi”: aceeași temă peste tot.
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) aplica(salvata()); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) aplica(salvata()); });
})();
