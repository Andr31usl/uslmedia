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

  // Safari recitește culoarea la derulare: un pixel înainte și înapoi, doar pe telefon.
  function reciteste() {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    var y = window.pageYOffset;
    window.scrollTo({ top: y > 0 ? y - 1 : 1, behavior: 'instant' });
    requestAnimationFrame(function () { window.scrollTo({ top: y, behavior: 'instant' }); });
  }

  aplica(salvata());
  document.addEventListener('DOMContentLoaded', butoane);
  // Logoul cu „USL” negru e pregătit dinainte, ca să nu clipească la schimbare.
  window.addEventListener('load', function () { new Image().src = '/assets/icoane/logo-orizontal-lat-negru-site.png'; });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tema-btn]');
    if (!b) return;
    var noua = root.getAttribute('data-tema') === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, noua); } catch (err) {}
    // Fără startViewTransition și fără tranziții de culoare: Safari pe iPhone ia
    // culoarea zonei ceasului din pagină chiar în clipa schimbării și rămânea pe
    // cea veche (negru). Schimbarea e dintr-odată, apoi îl facem să se uite iar.
    root.classList.add('tema-trece');
    aplica(noua);
    void root.offsetWidth;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove('tema-trece');
        reciteste();
      });
    });
  });

  // Altă filă deschisă sau întoarcerea cu „înapoi”: aceeași temă peste tot.
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) aplica(salvata()); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) aplica(salvata()); });
})();
