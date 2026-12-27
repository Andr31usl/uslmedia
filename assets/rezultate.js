/* ============================================================
   REZULTATE — pagina /rezultate/ (#page-rezultate) și blocul scurt de pe
   Home (#homeRez).

   Toate cifrele stau în obiectul REZULTATE de mai jos. În HTML aceleași
   cifre sunt scrise și ca text de rezervă (pentru cine n-are JS și pentru
   motoarele de căutare), dar la încărcare JS le rescrie din REZULTATE — deci
   când vin date noi, se schimbă doar aici.

   Legătura cu HTML:
   - data-rez="cale"      → textul elementului devine valoarea de la „cale”
                            (ex. "instagram.cont"; numerele ies cu punct: 14.344);
   - data-rez-num="cale"  → la fel, dar cifra urcă de la 0 când intră în ecran;
                            data-suffix="%" adaugă un sufix.
   Căile care încep cu „calc.” sunt valori calculate mai jos din REZULTATE.

   Reguli pentru date:
   - numerele se scriu simplu, fără puncte: 14344, nu 14.344;
   - tot ce e aici trebuie să vină din capturi reale (Instagram Insights,
     profilul TikTok). Ce nu avem, nu inventăm — se scoate din pagină.
   ============================================================ */
const REZULTATE = {
  client: 'La Paninoteca',
  descriere: 'sandwich shop, București',
  perioada: 'octombrie 2026',
  // „Studiu de caz · primele …”, „Primele …” pe Home. Capturile acoperă
  // 2–22 oct: 20 de zile de la primul clip.
  durata: '20 de zile',
  start: '2 octombrie 2026',          // ziua primului clip postat
  startScurt: '2 oct',

  instagram: {
    cont: 'paninoteca_bucuresti',
    // Insights, „ultimele 30 de zile”, până pe 22 oct. Înainte de 2 oct
    // graficul e plat pe 0, deci totalul e practic tot ce s-a strâns de la start.
    interval: '23 sep – 22 oct',
    vizualizari: 26860,
    conturiAtinse: 8327,              // „Viewers” în Insights
    interactiuni: 693,
    urmaritoriNoi: 10,
    // Defalcarea pe formate, aceeași perioadă. Reels apare în aplicație ca „26K”.
    formate: [
      { nume: 'Reels', vizualizari: 26000, rotunjit: true },
      { nume: 'Postări', vizualizari: 349 },
      { nume: 'Stories', vizualizari: 60 }
    ],
    // Totalul pe 30 de zile, citit la date diferite (capturi din Insights).
    // `rotunjit`: aplicația a arătat doar „9,6K”.
    evolutie: [
      { data: '5 oct', vizualizari: 5999 },
      { data: '7 oct', vizualizari: 7152 },
      { data: '8 oct', vizualizari: 9600, rotunjit: true },
      { data: '17 oct', vizualizari: 14344 },
      { data: '22 oct', vizualizari: 26860 }
    ],
    crestere: '×4,5 în 17 zile'       // 5 oct: 5.999 → 22 oct: 26.860 (×4,48)
  },

  tiktok: {
    cont: 'lapaninotecauniversitate',
    // Vizualizările fiecărui clip de pe profil (toate cele 8, de la cel mai nou:
    // 24 oct → 2 oct), citite pe 27 dec 2026. Pe 24 oct totalul era 14.089,
    // iar de atunci nu s-a mai postat nimic. TikTok rotunjește ce trece de
    // 10.000 („11.9K”), deci totalul și topul se afișează cu „~”, la sute.
    // Dacă se schimbă, se schimbă și „Am înțeles ce merge” din index.html.
    clipuri: [3707, 924, 949, 538, 11900, 1791, 1195, 1091],
    rotunjit: true,
    citit: '27 decembrie 2026',
    aprecieri: 716,
    urmaritori: 98
  },

  // ─── ALȚI CLIENȚI: doar postările făcute de USL MEDIA ───
  // Din Buffer (La Rosa) și Meta Business Suite + YouTube Studio (Herța),
  // citite pe 15–16 dec 2026. Fiecare bloc are un `id` = data-rez-client din HTML.
  // Graficele: `serii` = una sau mai multe serii de bare. Cu mai multe serii,
  // ultima e cea plină și restul sunt reperul „înainte”. Cu o singură serie,
  // toate barele sunt pline, afară de `inainteDupa: true` (ultima bară plină).
  clienti: {
    // TikTok @corks_bts, analiza din 17 dec 2026 (cifre la 15 dec).
    corks: {
      vizualizari: 33346,
      postari: 51,
      medieClip: 654,
      topClip: 864,
      // Vizualizările clipurilor, adunate după data postării (20 + 21 + 10 clipuri):
      // 13.364 + 14.398 + 5.584 = 33.346.
      crestere: {
        titlu: 'Vizualizări adunate',
        unitate: 'vizualizări',
        etichete: ['până pe 4 dec', 'până pe 11 dec', 'până pe 15 dec'],
        inainteDupa: true,
        serii: [{ nume: 'Vizualizări', valori: [13364, 27762, 33346] }]
      },
      // O etichetă scrisă ca listă apare pe mai multe rânduri sub bară.
      top: {
        titlu: 'Cele mai văzute 5 clipuri',
        unitate: 'vizualizări',
        etichete: [['Nu trebuie', 'să fii expert'], 'Yamas!', ['Rocky', 'Patel'], ['Aromă de', 'brioșă'], ['POV: ai', 'venit singur']],
        serii: [{ nume: 'Vizualizări', valori: [864, 803, 785, 776, 768] }]
      }
    },
    laRosa: {
      vizualizari: 24154,
      postari: 38,
      aprecieri: 573,
      comentarii: 64,
      lunar: {
        titlu: 'Vizualizări pe lună',
        unitate: 'vizualizări pe lună',
        etichete: ['Înainte (mai – oct)', 'Cu USL MEDIA'],
        inainteDupa: true,
        serii: [{ nume: 'Vizualizări pe lună', valori: [4795, 18580] }]
      },
      medii: {
        titlu: 'Vizualizări pe postare',
        unitate: 'vizualizări pe postare',
        etichete: ['Instagram', 'TikTok'],
        serii: [
          { nume: 'Înainte', valori: [324, 683] },
          { nume: 'Cu USL MEDIA', valori: [796, 1008] }
        ]
      }
    },
    herta: {
      vizualizari: 28721,
      postari: 30,                    // 15 clipuri + 15 carusele
      topClip: 6440,                  // „Cum poți descoperi mierea falsă?”
      medieClip: 1710,
      platforme: {
        titlu: 'Vizualizări ale celor 15 clipuri',
        unitate: 'vizualizări',
        etichete: ['Facebook', 'YouTube', 'Instagram'],
        serii: [{ nume: 'Vizualizări', valori: [14552, 7247, 3855] }]
      },
      comparatie: {
        titlu: 'Vizualizări pe clip',
        unitate: 'vizualizări pe clip',
        etichete: ['YouTube', 'Facebook', 'Instagram'],
        serii: [
          { nume: 'Restul clipurilor de pe pagină', valori: [258, 425, 96] },
          { nume: 'Clipurile USL MEDIA', valori: [483, 592, 148] }
        ]
      }
    }
  }
};

(function rezultate() {
  'use strict';

  // /rezultate/ și studiile de caz (/rezultate/<client>/) au aceleași blocuri.
  var page = document.querySelector('#page-rezultate, .page[id^="page-studiu-"]');
  var home = document.getElementById('homeRez');
  if (!page && !home) return;

  // Versiune fixă, ca un update al bibliotecii să nu schimbe graficele pe ascuns.
  var CHART_JS = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.js';

  // Albastrul site-ului; barele mai vechi sunt mai stinse, ultima e starea de acum.
  var C_BAR = '#2251E0';
  var C_BAR_HOVER = '#2251E0';
  var C_BAR_OLD, C_BAR_EVOL, C_TEXT, C_MUTED, C_GRID, C_TT_FOND, C_TT_TITLU;
  var grafice = [];

  // Chart.js desenează pe canvas, deci nu vede variabilele din CSS: culorile
  // neutre se aleg aici, iar la schimbarea temei graficele se redesenează.
  function culoriTema() {
    var lumina = document.documentElement.getAttribute('data-tema') === 'light';
    var c = lumina ? '10,10,12' : '255,255,255';
    // Pe alb, albastrul transparent iese lila, iar negrul arăta urât (Andrei,
    // 26 dec 2026): evoluția e toată albastru plin, iar la comparații
    // „înainte” e gri neutru, ca să se deosebească de „cu USL MEDIA”.
    C_BAR_OLD = lumina ? '#9DA1AB' : 'rgba(34,81,224,0.55)';
    C_BAR_EVOL = lumina ? C_BAR : C_BAR_OLD;
    C_TEXT = 'rgba(' + c + ',0.88)';
    C_MUTED = 'rgba(' + c + ',0.72)';
    C_GRID = 'rgba(' + c + ',' + (lumina ? '0.10' : '0.06') + ')';
    C_TT_FOND = lumina ? 'rgba(255,255,255,0.98)' : 'rgba(8,9,14,0.96)';
    C_TT_TITLU = lumina ? '#0A0A0C' : '#fff';
  }
  culoriTema();
  document.addEventListener('usl:tema', function () {
    culoriTema();
    grafice.forEach(function (g) { g.update('none'); });
  });
  function cText() { return C_TEXT; }
  function cMuted() { return C_MUTED; }
  function cGrid() { return C_GRID; }
  function cTtFond() { return C_TT_FOND; }
  function cTtTitlu() { return C_TT_TITLU; }

  var COUNT_MS = 2200;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPhone = function () { return window.matchMedia('(max-width: 768px)').matches; };
  var fmt = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 });
  var fmtDec = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 1 });

  // ─── VALORI CALCULATE ───
  var ig = REZULTATE.instagram;
  var tt = REZULTATE.tiktok;
  var reels = ig.formate.filter(function (f) { return f.nume === 'Reels'; })[0];
  var rounded = ig.evolutie.filter(function (p) { return p.rotunjit; });
  function ttCifra(v) { return tt.rotunjit ? '~' + fmt.format(Math.round(v / 100) * 100) : v; }
  var CALC = {
    reels: reels ? reels.vizualizari : 0,
    reelsProcent: reels ? Math.round(reels.vizualizari / ig.vizualizari * 100) : 0,
    masuratori: ig.evolutie.length,
    tiktokClipuri: tt.clipuri.length,
    tiktokVizualizari: ttCifra(tt.clipuri.reduce(function (s, v) { return s + v; }, 0)),
    tiktokTop: ttCifra(Math.max.apply(null, tt.clipuri)),
    notaRotunjire: rounded.length
      ? ' Pe ' + rounded.map(function (p) { return p.data; }).join(', ') +
        ' Instagram afișează valoarea rotunjită (' + rounded.map(function (p) { return fmtDec.format(p.vizualizari / 1000) + 'K'; }).join(', ') + ').'
      : ''
  };

  function lookup(path) {
    var parts = path.split('.');
    var v = parts[0] === 'calc' ? CALC : REZULTATE;
    for (var i = parts[0] === 'calc' ? 1 : 0; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }
  function show(v) { return typeof v === 'number' ? fmt.format(v) : v; }

  function fillTexts(root) {
    root.querySelectorAll('[data-rez]').forEach(function (el) {
      var v = lookup(el.dataset.rez);
      if (v != null) el.textContent = show(v);
    });
  }

  // ─── CIFRE CARE URCĂ ───
  function prepCounters(root) {
    var els = [].slice.call(root.querySelectorAll('[data-rez-num]'));
    els.forEach(function (el) {
      el._to = +lookup(el.dataset.rezNum) || 0;
      el._suf = el.dataset.suffix || '';
      el.textContent = fmt.format(reduceMotion ? el._to : 0) + el._suf;
    });
    return els;
  }
  function countUp(els) {
    if (reduceMotion) return;
    var t0 = 0;
    (function step(now) {
      if (!t0) t0 = now;
      var p = Math.min((now - t0) / COUNT_MS, 1), e = 1 - Math.pow(1 - p, 3);
      els.forEach(function (el) { el.textContent = fmt.format(Math.round(el._to * e)) + el._suf; });
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // ─── GRAFICUL CU BARE (aceeași funcție pe pagină și pe Home) ───
  var chartLib = null;
  function loadChartJs() {
    if (window.Chart) return Promise.resolve(window.Chart);
    if (chartLib) return chartLib;
    chartLib = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = CHART_JS;
      s.async = true;
      s.onload = function () { window.Chart ? resolve(window.Chart) : reject(); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return chartLib;
  }

  function pointLabel(p) { return (p.rotunjit ? '~' : '') + fmt.format(p.vizualizari); }

  function chartAria(canvas) {
    canvas.setAttribute('aria-label', 'Vizualizări Instagram pe 30 de zile: ' +
      ig.evolutie.map(function (p) { return p.data + ' ' + pointLabel(p); }).join(', ') + '.');
  }

  function barChart(Chart, canvas, withAxis) {
    var last = ig.evolutie.length - 1;
    return new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ig.evolutie.map(function (p) { return p.data; }),
        datasets: [{
          data: ig.evolutie.map(function (p) { return p.vizualizari; }),
          backgroundColor: function (c) { return c.dataIndex === last ? C_BAR : C_BAR_EVOL; },
          hoverBackgroundColor: C_BAR_HOVER,
          borderRadius: { topLeft: 8, topRight: 8 },
          borderSkipped: 'bottom',
          maxBarThickness: 56,
          categoryPercentage: 0.7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 26 } },
        animation: reduceMotion ? false : {
          duration: 1300,
          easing: 'easeOutQuart',
          delay: function (c) { return c.type === 'data' && c.mode === 'default' ? c.dataIndex * 200 + 250 : 0; }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: cGrid },
            ticks: { color: cMuted, font: { family: '"DM Sans", sans-serif', size: 12 }, maxRotation: 0, autoSkip: false }
          },
          y: withAxis ? {
            beginAtZero: true,
            grid: { color: cGrid },
            border: { display: false },
            ticks: { color: cMuted, maxTicksLimit: 5, font: { family: '"DM Sans", sans-serif', size: 11 }, callback: function (v) { return fmt.format(v); } }
          } : { display: false, beginAtZero: true }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: cTtFond,
            borderColor: 'rgba(34,81,224,0.45)',
            borderWidth: 1,
            titleColor: cTtTitlu,
            bodyColor: cText,
            titleFont: { family: '"Rubik", sans-serif', weight: '700', size: 13 },
            bodyFont: { family: '"DM Sans", sans-serif', size: 13 },
            padding: 12,
            cornerRadius: 10,
            displayColors: false,
            callbacks: {
              title: function (it) { return 'Pe 30 de zile, la ' + it[0].label; },
              label: function (it) {
                var p = ig.evolutie[it.dataIndex];
                return pointLabel(p) + ' vizualizări' + (p.rotunjit ? ' (rotunjit de Instagram)' : '');
              }
            }
          }
        }
      },
      // Valorile scrise deasupra barelor — sunt doar patru, deci încap toate.
      plugins: [{
        id: 'rezBarLabels',
        afterDatasetsDraw: function (chart) {
          var ctx = chart.ctx;
          ctx.save();
          ctx.font = '700 13px "DM Sans", sans-serif';
          ctx.fillStyle = C_TEXT;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          chart.getDatasetMeta(0).data.forEach(function (bar, i) {
            ctx.fillText(pointLabel(ig.evolutie[i]), bar.x, bar.y - 6);
          });
          ctx.restore();
        }
      }]
    });
  }

  function drawChart(canvas, withAxis) {
    loadChartJs().then(function (Chart) { grafice.push(barChart(Chart, canvas, withAxis)); }, function () {
      var box = canvas.parentNode;
      box.innerHTML = '<p class="rez-chart-error">Graficul nu s-a putut încărca. Reîncarcă pagina.</p>';
    });
  }

  // ─── PORNIREA LA SCROLL ───
  // Pe desktop secțiunile inactive stau suprapuse în același loc, deci
  // observerul le-ar vedea „în ecran” și animațiile s-ar consuma pe ascuns.
  // Pornim doar când pagina lor e cea activă (pe telefon e mereu vizibilă).
  // Când pagina devine activă, geometria nu se schimbă și observerul nu mai
  // raportează nimic, deci re-observăm după ce panoul de tranziție s-a ridicat.
  function whenShown(el, cb) {
    if (!el) return;
    var pg = el.closest('.page');
    var visible = function () { return isPhone() || !pg || pg.classList.contains('active'); };
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var done = false;
    var io = new IntersectionObserver(function (entries) {
      if (done || !entries.some(function (e) { return e.isIntersecting; }) || !visible()) return;
      done = true;
      io.disconnect();
      cb();
    }, { threshold: 0.2 });
    io.observe(el);
    if (pg) new MutationObserver(function () {
      if (!done && pg.classList.contains('active')) setTimeout(function () { io.unobserve(el); io.observe(el); }, 600);
    }).observe(pg, { attributes: true, attributeFilter: ['class'] });
  }

  // ─── GRAFICE PENTRU CEILALȚI CLIENȚI ───
  // Același stil ca graficul Paninoteca; datele vin din REZULTATE.clienti.
  // Ce bară e plină: vezi comentariul de la REZULTATE.clienti.
  function clientChart(Chart, canvas, d) {
    var n = d.serii.length;
    var plin = function (si, i) { return n > 1 ? si === n - 1 : !d.inainteDupa || i === d.etichete.length - 1; };
    return new Chart(canvas, {
      type: 'bar',
      data: {
        labels: d.etichete,
        datasets: d.serii.map(function (s, si) {
          return {
            label: s.nume,
            data: s.valori,
            backgroundColor: function (c) { return plin(si, c.dataIndex) ? C_BAR : C_BAR_OLD; },
            hoverBackgroundColor: C_BAR_HOVER,
            borderRadius: { topLeft: 8, topRight: 8 },
            borderSkipped: 'bottom',
            maxBarThickness: 64,
            categoryPercentage: n > 1 ? 0.72 : 0.6,
            barPercentage: 0.9
          };
        })
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 26 } },
        animation: reduceMotion ? false : {
          duration: 1300,
          easing: 'easeOutQuart',
          delay: function (c) { return c.type === 'data' && c.mode === 'default' ? (c.dataIndex * n + c.datasetIndex) * 200 + 250 : 0; }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: cGrid },
            ticks: { color: cMuted, font: { family: '"DM Sans", sans-serif', size: isPhone() && d.etichete.length > 3 ? 10 : 12 }, maxRotation: 0, autoSkip: false }
          },
          y: { display: false, beginAtZero: true }
        },
        plugins: {
          legend: n > 1 ? {
            position: 'bottom',
            labels: {
              color: C_MUTED, boxWidth: 12, boxHeight: 12, useBorderRadius: true, borderRadius: 3,
              font: { family: '"DM Sans", sans-serif', size: 12 },
              generateLabels: function (chart) {
                return chart.data.datasets.map(function (ds, i) {
                  var c = i === n - 1 ? C_BAR : C_BAR_OLD;
                  return { text: ds.label, fillStyle: c, strokeStyle: c, lineWidth: 0, fontColor: C_MUTED, datasetIndex: i };
                });
              }
            }
          } : { display: false },
          tooltip: {
            backgroundColor: cTtFond,
            borderColor: 'rgba(34,81,224,0.45)',
            borderWidth: 1,
            titleColor: cTtTitlu,
            bodyColor: cText,
            titleFont: { family: '"Rubik", sans-serif', weight: '700', size: 13 },
            bodyFont: { family: '"DM Sans", sans-serif', size: 13 },
            padding: 12,
            cornerRadius: 10,
            displayColors: false,
            callbacks: {
              title: function (its) { return its.length ? [].concat(d.etichete[its[0].dataIndex]).join(' ') : ''; },
              label: function (it) {
                return (n > 1 ? it.dataset.label + ': ' : '') + fmt.format(it.raw) + ' ' + d.unitate;
              }
            }
          }
        }
      },
      plugins: [{
        id: 'rezClientLabels',
        afterDatasetsDraw: function (chart) {
          var ctx = chart.ctx;
          ctx.save();
          ctx.font = '700 13px "DM Sans", sans-serif';
          ctx.fillStyle = C_TEXT;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          chart.data.datasets.forEach(function (ds, si) {
            chart.getDatasetMeta(si).data.forEach(function (bar, i) {
              ctx.fillText(fmt.format(ds.data[i]), bar.x, bar.y - 6);
            });
          });
          ctx.restore();
        }
      }]
    });
  }

  function clientAria(canvas, d) {
    canvas.setAttribute('aria-label', d.titlu + ': ' + d.etichete.map(function (e, i) {
      return [].concat(e).join(' ') + ' ' + d.serii.map(function (s) { return (d.serii.length > 1 ? s.nume + ' ' : '') + fmt.format(s.valori[i]); }).join(', ');
    }).join('; ') + '.');
  }

  function initClient(block) {
    var c = REZULTATE.clienti[block.dataset.rezClient];
    if (!c) return;
    var canvases = [].slice.call(block.querySelectorAll('canvas[data-rez-chart]'));
    canvases.forEach(function (cv) { var d = c[cv.dataset.rezChart]; if (d) clientAria(cv, d); });
    var nums = prepCounters(block);
    whenShown(block.querySelector('.rez-kpis'), function () { countUp(nums); });
    whenShown(block.querySelector('.rez-charts'), function () {
      loadChartJs().then(function (Chart) {
        canvases.forEach(function (cv) { var d = c[cv.dataset.rezChart]; if (d) grafice.push(clientChart(Chart, cv, d)); });
      }, function () {
        canvases.forEach(function (cv) {
          cv.parentNode.innerHTML = '<p class="rez-chart-error">Graficul nu s-a putut încărca. Reîncarcă pagina.</p>';
        });
      });
    });
  }

  // ─── PAGINA /rezultate/ ───
  if (page) {
    fillTexts(page);

    var noteRound = page.querySelector('[data-rez-nota]');
    if (noteRound) noteRound.textContent = CALC.notaRotunjire;

    // Barele pe formate se construiesc din `formate`; lățimea pornește de la 0.
    var split = page.querySelector('.rez-split');
    if (split) {
      split.innerHTML = ig.formate.map(function (f, i) {
        var pct = f.vizualizari / ig.vizualizari * 100;
        var pctTxt = pct >= 10 ? fmtDec.format(pct) : pct >= 1 ? fmt.format(pct) : fmtDec.format(pct);
        return '<div class="rez-split-row">' +
          '<span class="rez-split-name">' + f.nume + '</span>' +
          '<span class="rez-split-val">' + (f.rotunjit ? '~' : '') + fmt.format(f.vizualizari) + '<span>' + pctTxt + '%</span></span>' +
          '<div class="rez-split-track"><div class="rez-split-fill' + (i ? ' dim' : '') + '" data-w="' + Math.max(pct, 0.8) + '"></div></div>' +
          '</div>';
      }).join('');
    }

    var pageCanvas = page.querySelector('#rezBarChart');
    if (pageCanvas) chartAria(pageCanvas);

    // Doar blocul La Paninoteca; ceilalți clienți au .rez-client, tratat mai jos.
    var kpis = page.querySelector('.rez-wrap > .rez-kpis');
    var kpiNums = prepCounters(kpis || document.createElement('div'));

    page.querySelectorAll('[data-rez-client]').forEach(initClient);
    whenShown(kpis, function () { countUp(kpiNums); });

    var bigNums = prepCounters(page.querySelector('.rez-chart-split') || document.createElement('div'));
    whenShown(page.querySelector('.rez-wrap > .rez-charts'), function () {
      if (pageCanvas) drawChart(pageCanvas, true);
      countUp(bigNums);
      if (split) split.querySelectorAll('.rez-split-fill').forEach(function (f) { f.style.width = f.dataset.w + '%'; });
    });
  }

  // ─── BLOCUL DE PE HOME ───
  // Pe telefon graficul e ascuns din CSS (secțiunea completă vine oricum mai
  // jos în scroll), deci nici nu cerem Chart.js acolo.
  if (home) {
    fillTexts(home);
    var homeCanvas = home.querySelector('#homeRezChart');
    if (homeCanvas) chartAria(homeCanvas);
    var homeNums = prepCounters(home);
    whenShown(home, function () {
      countUp(homeNums);
      if (homeCanvas && !isPhone()) drawChart(homeCanvas, false);
    });
  }
})();
