/* Zăpadă cu fizică, peste tot site-ul.
 *
 * Un singur <canvas> fix, peste pagină, care nu prinde click-uri
 * (pointer-events: none). Fulgii cad, se leagănă și reacționează la:
 *   - mouse: fulgii atinși și neaua de pe butoane se spulberă haotic;
 *     degetul împinge fulgii;
 *   - scuturare: telefonul scuturat (devicemotion) sau fereastra mutată
 *     brusc pe calculator aruncă fulgii în sus și dărâmă zăpada de pe butoane;
 *   - derulare: cât timp derulezi nu mai cad, stau prinși de pagină, iar
 *     zăpada de pe butoane rămâne pe ele.
 * Pe butoane (SURFACES) fulgii se așază și formează un strat de nea. Cursorul
 * sau degetul îl spulberă doar pe unde trece; scuturarea îl dărâmă tot.
 *
 * Mișcarea redusă din sistem primește zăpadă mai puțină și mai lentă, nu zero:
 * Andrei vrea ca zăpada să se vadă pe toate telefoanele.
 * Se oprește singură după SNOW_UNTIL; butonul ❄ o oprește oricând.
 * Doar pe tema întunecată: pe cea deschisă Andrei a cerut-o scoasă (26 dec 2026).
 *
 * Fluiditate (Andrei, 26 dec 2026, „foarte lăguit”): nicio pânză nu e mai mare
 * decât trei ecrane, straturile de nea se redesenează doar când se schimbă, iar
 * pe un aparat care nu ține pasul ninge mai rar (vezi lightenUp).
 * Din 27 dec 2026 („se mișcă greu”): fulgii se desenează de ~30 de ori pe
 * secundă, nu la fiecare cadru al ecranului (cad ~1 px pe cadru, nu se vede),
 * din imagini gata făcute în loc de cercuri. La viteză plină doar cât mișcă
 * mouse-ul sau zboară praf. Fiecare desen obliga browserul să refacă tot
 * ecranul, cu tot cu sticla barei de sus.
 */
(function () {
  'use strict';

  var SNOW_UNTIL = new Date('2027-01-10T23:59:59+02:00');
  if (Date.now() > SNOW_UNTIL) return;

  var KEY_MOTION = 'zapada-miscare';
  var SURFACES = '.btn-primary, .btn-ghost, .pkg-btn, .pkg-btn-custom, .next-page-btn, ' +
    '.nav-cta, .nav-contact-secondary, .ig-link, .btn-link, .nl-btn, .rev-btn, ' +
    '.mob-btn-primary, .mob-btn-secondary, .footer-cta, .dovada-link, ' +
    // antet și logouri
    '.logo-mark, .hamburger, .logo-tag, .footer-logo, ' +
    // cartonașe și dreptunghiuri. Graficele nu: acolo stratul plutea în aer,
    // deasupra titlului (Andrei, 20 dec 2026).
    '.pkg, .pkg-badge, .stat-item, .home-rez-stat, ' +
    '.rez-kpi, .rez-big, .rez-step, .rez-badge, .aside-card, .cert-card, ' +
    '.dovada-card, .testi-card, .rev-card, .video-card, .contact-info-card, ' +
    '.contact-form-card, .faq-item, .nl-card, .nl-tag, .video-tag, .rev-tag';
  var BUCKET = 4;        // lățimea unei coloane din stratul de nea, în px
  var PILE_MAX = 8;      // înălțimea maximă a stratului, în px

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var enabled = true;
  // Oprirea ține doar cât umbli prin site; la o vizită nouă ninge iar (vezi tema.js).
  function opritaInVizita() {
    try { return sessionStorage.getItem('usl-zapada') === '0'; } catch (e) { return false; }
  }
  enabled = !opritaInVizita();

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:8000;will-change:transform;transform:translateZ(0);';
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  document.body.appendChild(canvas);

  var W = 0, H = 0, dpr = 1;
  var flakes = [];
  var shards = [];          // praful de nea spulberat cu mouse-ul
  var bits = [];            // fulgi desprinși din straturi, nu se reîntorc sus
  var piles = new WeakMap();
  var surfaces = [];        // elementele candidate, reîmprospătate din când în când
  var live = [];            // cele vizibile acum: {el, l, t, r, w}
  var wind = 0, windTarget = 0;
  var pointer = { x: -999, y: -999, vx: 0, vy: 0, on: false, t: 0 };
  var sweep = { x: 0, y: 0, on: false }; // unde era mouse-ul la cadrul trecut
  var lastScroll = window.scrollY || 0;
  var lastShake = 0;
  var lastWinX = window.screenX, lastWinY = window.screenY;
  var running = false, last = 0, lastTick = 0, clock = 0;

  var lumina = false;
  function citesteTema() { lumina = document.documentElement.getAttribute('data-tema') === 'light'; }
  citesteTema();

  function rand(a, b) { return a + Math.random() * (b - a); }

  function targetCount() {
    // Cu 30% mai mulți fulgi (Andrei, 26 dec 2026: „să ningă un pic mai tare”).
    var n = Math.round(Math.min(195, Math.max(58, W / 7)));
    if (coarse) n = Math.min(n, 98);
    if (reduce) n = Math.round(n * 0.5);
    if (light) n = Math.round(n * 0.5);
    return n;
  }

  // Adâncime: fulgii îndepărtați sunt mai mici, mai șterși și o parte din ei gri.
  function depth(f) {
    var z = rand(0.4, 1);
    f.z = z;
    f.r = Math.max(0.8, rand(1, 3.2) * (0.55 + 0.45 * z));
    var grey = Math.random() < (z < 0.7 ? 0.7 : 0.3);
    var g = Math.round(rand(135, 195));
    f.img = grey ? sprites[1 + Math.min(3, Math.floor((g - 135) / 15))] : sprites[0];
    f.a = (0.4 + Math.min(0.45, f.r * 0.15)) * (0.5 + 0.5 * z);
  }

  // Un cerc alb și patru griuri, desenate o dată: drawImage e mult mai ieftin
  // decât un arc nou pentru fiecare fulg, la fiecare cadru.
  var sprites = ['#fff', 142, 157, 172, 187].map(function (g) {
    var c = document.createElement('canvas'); c.width = c.height = 16;
    var x = c.getContext('2d');
    x.fillStyle = typeof g === 'string' ? g : 'rgb(' + g + ',' + g + ',' + (g + 8) + ')';
    x.beginPath(); x.arc(8, 8, 7.5, 0, 6.2832); x.fill();
    return c;
  });

  function makeFlake(anywhere) {
    var f = {
      x: rand(0, W), y: anywhere ? rand(0, H) : rand(-30, -4),
      vx: 0, vy: rand(20, 40), r: 1, ph: rand(0, 6.28), fall: true
    };
    depth(f);
    return f;
  }

  // Aparat care nu ține pasul: jumătate din fulgi și pânză la rezoluție simplă.
  var light = false, slowFor = 0;
  function lightenUp(ms) {
    if (light || ms > 200) return;
    slowFor = ms > 24 ? slowFor + ms : Math.max(0, slowFor - ms * 2);
    if (slowFor < 1200) return;
    light = true; canvas.width = 0; resize();
  }
  function resize() {
    var nw = window.innerWidth, nh = window.innerHeight;
    // Fulgii sunt moi, deci pe ecrane mari și dense nu se vede diferența.
    dpr = light ? 1 : Math.max(1, Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (nw * nh))));
    // Pe telefon bara de adrese apare și dispare la derulare și schimbă înălțimea
    // ferestrei: păstrăm cea mai mare înălțime, ca pânza să nu se reseteze la fiecare scroll.
    if (coarse && W === nw && nh < H) nh = H;
    if (W === nw && H === nh && canvas.width) return;
    W = nw; H = nh;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = targetCount();
    while (flakes.length < n) flakes.push(makeFlake(true));
    if (flakes.length > n) flakes.length = n;
  }

  /* ── Suprafețe (butoane) ── */
  function refreshSurfaces() {
    // Doar pagina deschisă: celelalte secțiuni stau ascunse în același document
    // și măsurarea lor la fiecare cadru sacada animația.
    surfaces = Array.prototype.slice.call(document.querySelectorAll(SURFACES)).filter(function (el) {
      var pg = el.closest('.page');
      return !pg || pg.classList.contains('active');
    });
    for (var i = 0; i < surfaces.length; i++) {
      var el = surfaces[i];
      if (el.tagName === 'IMG' && !profMap.has(el)) {
        profMap.set(el, null);
        if (el.complete && el.naturalWidth) buildProfile(el);
        else el.addEventListener('load', buildProfile.bind(null, el), { once: true });
      }
    }
  }

  // Logoul e o imagine: zăpada stă doar pe literele albastre (MEDIA), pe
  // marginea lor de sus, nu pe dreptunghiul imaginii, unde ar pluti în aer
  // (Andrei, 20 dec 2026). Profilul dă, pe coloane, cât de jos începe litera
  // (0..1 din înălțime); -1 = acolo nu e nicio literă albastră.
  var profMap = new WeakMap();
  var PROF_COLS = 240;
  function buildProfile(img) {
    try {
      var cw = PROF_COLS, ch = Math.max(8, Math.round(cw * img.naturalHeight / img.naturalWidth));
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var g = c.getContext('2d'); g.drawImage(img, 0, 0, cw, ch);
      var d = g.getImageData(0, 0, cw, ch).data, prof = new Float32Array(cw);
      for (var x = 0; x < cw; x++) {
        prof[x] = -1;
        for (var y = 0; y < ch; y++) {
          var o = (y * cw + x) * 4;
          if (d[o + 3] < 140) continue;
          if (d[o + 2] > d[o] + 60) prof[x] = y / ch; // albastru = MEDIA
          break;
        }
      }
      // Doar creștetul literelor: nu în golurile din M și A și nici pe
      // punctele albastre răzlețe de sus.
      var top = 2;
      for (var t = 0; t < cw; t++) if (prof[t] >= 0.15 && prof[t] < top) top = prof[t];
      for (var u = 0; u < cw; u++) if (prof[u] < 0.15 || prof[u] > top + 0.12) prof[u] = -1;
      // Coloanele izolate (margini antialiasate) nu țin zăpadă.
      for (var k = 1; k < cw - 1; k++) if (prof[k] >= 0 && prof[k - 1] < 0 && prof[k + 1] < 0) prof[k] = -1;
      profMap.set(img, prof);
    } catch (e) { profMap.set(img, null); }
  }
  var liveAt = 0;
  function updateLive(now, scrolling) {
    // Stând pe loc ajunge de 10 ori pe secundă; la derulare contează doar bara.
    if (!scrolling && now - liveAt < 100) return;
    liveAt = scrolling ? 0 : now;
    live.length = 0;
    var nb = document.querySelector('nav');
    var navBottom = nb ? nb.getBoundingClientRect().bottom : 0;
    for (var i = 0; i < surfaces.length; i++) {
      var el = surfaces[i];
      if (scrolling && !fixedMap.get(el)) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 36 || r.height < 16) continue;
      if (r.top < 4 || r.top > H - 4 || r.right < 0 || r.left > W) continue;
      if (visMap.get(el) === false) continue;
      // Ce a ajuns sub bara de sus nu primește zăpadă (se vedea peste meniu).
      if (r.top < navBottom && !el.closest('nav')) continue;
      var prof = null;
      if (el.tagName === 'IMG') { prof = profMap.get(el); if (!prof) continue; }
      var pm = el.classList.contains('logo-mark') ? 3.5 : Math.max(3, Math.min(PILE_MAX, r.height * 0.16));
      live.push({ el: el, l: r.left, t: r.top, r: r.right, w: r.width, rad: prof ? 0 : (radMap.get(el) || 0), pmax: pm, prof: prof, hh: r.height });
    }
  }
  var visCheckAt = 0, fixedAt = 0;
  var visMap = new WeakMap();
  var radMap = new WeakMap(); // raza colțurilor butonului: zăpada urmărește forma lui

  // Înălțimea (y) a marginii de sus a butonului în punctul x: dreaptă la mijloc, curbă la colțuri.
  // Pentru o imagine cu profil: null acolo unde nu e literă (nu se așază nimic).
  function sy(s, x) {
    if (s.prof) {
      var pi = Math.floor((x - s.l) / s.w * s.prof.length);
      if (pi < 0 || pi >= s.prof.length || s.prof[pi] < 0) return null;
      return s.t + s.prof[pi] * s.hh;
    }
    var rr = s.rad;
    if (!rr) return s.t;
    var dx = Math.min(x - s.l, s.r - x);
    if (dx >= rr) return s.t;
    var u = rr - Math.max(0, dx);
    return s.t + rr - Math.sqrt(Math.max(0, rr * rr - u * u));
  }
  function checkVisibility(now) {
    // Butoanele ascunse (opacitate 0, pagină inactivă) nu primesc zăpadă.
    if (now - visCheckAt < 700) return;
    visCheckAt = now;
    var fixedStale = now - fixedAt > 3000;
    for (var i = 0; i < surfaces.length; i++) {
      var cs = window.getComputedStyle(surfaces[i]);
      visMap.set(surfaces[i], !(cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.5));
      if ((coarse && fixedStale) || !fixedMap.has(surfaces[i])) fixedMap.set(surfaces[i], isFixed(surfaces[i]));
      var bb = surfaces[i].getBoundingClientRect();
      radMap.set(surfaces[i], Math.min(parseFloat(cs.borderTopLeftRadius) || 0, bb.width / 2, bb.height / 2));
    }
    if (fixedStale) fixedAt = now;
  }
  function pileOf(s) {
    var n = Math.max(2, Math.ceil(s.w / BUCKET));
    var p = piles.get(s.el);
    if (!p || Math.abs(p.n - n) > 2) {
      p = { n: n, h: new Float32Array(n), total: 0 };
      piles.set(s.el, p);
    }
    return p;
  }
  function edgeOf(s, i, n) { return s.prof ? 1 : edge(i, n); }
  function edge(i, n) {
    // Marginile stratului coboară rotunjit, ca o căciulă de nea.
    var x = (i + 0.5) / n;
    return Math.pow(Math.sin(Math.PI * x), 0.55);
  }
  // Praf de nea spulberat: fiecare fir pleacă în altă direcție, cu altă viteză și
  // cu vârtejul lui. Praful nu se așază și nu e tras după mouse, ca să nu se
  // adune grămadă sub cursor (Andrei, 23 dec 2026).
  var DUST_MAX = coarse ? 220 : 420;
  function dust(x, y, r, n, power) {
    if (reduce) { n = Math.ceil(n / 2); power *= 0.5; }
    for (var i = 0; i < n && shards.length < DUST_MAX; i++) {
      var a = rand(0, 6.2832), k = Math.random();
      var v = power * (0.45 + 1.5 * k * k); // cele mai multe scurt, câteva departe
      var life = rand(0.4, 1.15);
      shards.push({ x: x + rand(-3, 3), y: y + rand(-3, 3),
        vx: Math.cos(a) * v + pointer.vx * rand(0, 0.09),
        vy: Math.sin(a) * v - power * 0.25 + pointer.vy * rand(0, 0.09),
        r: Math.max(0.5, r * rand(0.35, 0.95)), life: life, max: life,
        ph: rand(0, 6.28), w: rand(5, 13), sw: rand(120, 620) });
    }
  }
  function gustPower() { return 110 + Math.min(230, Math.hypot(pointer.vx, pointer.vy) * 0.11); }
  function shatter(f) { dust(f.x, f.y, f.r * 0.6, 5 + Math.floor(Math.random() * 4), gustPower()); }

  // Distanța la pătrat de la un punct la drumul (ax,ay)+(ex,ey) făcut de mouse.
  function pathDist2(x, y, ax, ay, ex, ey, el2) {
    var u = el2 ? Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / el2)) : 0;
    var dx = x - ax - ex * u, dy = y - ay - ey * u;
    return dx * dx + dy * dy;
  }
  // Spulberă stratul de pe un buton doar pe unde a trecut mouse-ul, cu margine neregulată.
  function blowPile(s, ax, ay, ex, ey, el2) {
    var p = piles.get(s.el);
    if (!p || p.total <= 0) return;
    if (Math.max(ax, ax + ex) < s.l - 40 || Math.min(ax, ax + ex) > s.r + 40) return;
    var cw = s.w / p.n, total = 0;
    for (var b = 0; b < p.n; b++) {
      var h = p.h[b];
      if (h > 0) {
        var bx = s.l + (b + 0.5) * cw, by = sy(s, bx), R = rand(24, 38);
        if (by !== null && pathDist2(bx, by, ax, ay, ex, ey, el2) < R * R) {
          p.h[b] = 0;
          if (h > 0.5) dust(bx, by - h * 0.5, rand(1.2, 2.4), h > 3 ? 2 : 1, gustPower());
          continue;
        }
      }
      total += p.h[b];
    }
    p.total = total;
  }

  /* ── Impulsuri ── */
  function shake(strength) {
    var S = strength * (reduce ? 0.5 : 1);
    var all = flakes.concat(bits);
    for (var i = 0; i < all.length; i++) {
      var f = all[i];
      f.vx += rand(-1, 1) * S * (0.5 + f.r * 0.2);
      f.vy -= rand(0.15, 1) * S * 0.7;
    }
    for (var j = 0; j < live.length; j++) { var sp = piles.get(live[j].el); if (sp) { sp.h.fill(0); sp.total = 0; } }
    windTarget = rand(-1, 1) * 90;
  }
  function onMotion(e) {
    var a = e.accelerationIncludingGravity || e.acceleration;
    if (!a || a.x == null) return;
    var m = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    onMotion.prev = onMotion.prev == null ? m : onMotion.prev;
    var d = Math.abs(m - onMotion.prev);
    onMotion.prev = m;
    var now = Date.now();
    if (d > 14 && now - lastShake > 350) {
      lastShake = now;
      shake(Math.min(700, 220 + d * 14));
    }
  }
  var motionOn = false;
  function listenMotion() {
    if (motionOn) return;
    window.addEventListener('devicemotion', onMotion);
    motionOn = true;
  }
  function needsMotionPermission() {
    return typeof window.DeviceMotionEvent !== 'undefined' &&
      typeof window.DeviceMotionEvent.requestPermission === 'function';
  }

  /* ── Cursor / deget ── */
  function pointTo(x, y) {
    var now = performance.now();
    var dt = Math.max(8, now - pointer.t) / 1000;
    if (pointer.on) {
      var vx = (x - pointer.x) / dt, vy = (y - pointer.y) / dt;
      pointer.vx = pointer.vx * 0.6 + Math.max(-2500, Math.min(2500, vx)) * 0.4;
      pointer.vy = pointer.vy * 0.6 + Math.max(-2500, Math.min(2500, vy)) * 0.4;
    }
    pointer.x = x; pointer.y = y; pointer.on = true; pointer.t = now;
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return; // degetul e urmărit prin touch*
    pointTo(e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener('pointerleave', function () { pointer.on = false; });
  document.addEventListener('mouseleave', function () { pointer.on = false; });
  var touchScrolling = false;
  var lastScrollAt = -9999; // pe telefon: ultima derulare; cât timp derulezi, stratul de nea stă ascuns
  function touch(e) {
    // Dacă degetul derulează pagina, zăpada nu reacționează la el.
    if (touchScrolling) return;
    var t = e.touches && e.touches[0];
    if (t) pointTo(t.clientX, t.clientY);
  }
  window.addEventListener('touchstart', function (e) { touchScrolling = false; touch(e); }, { passive: true });
  window.addEventListener('touchmove', touch, { passive: true });
  window.addEventListener('touchend', function () { pointer.on = false; pointer.vx = pointer.vy = 0; touchScrolling = false; }, { passive: true });
  window.addEventListener('touchcancel', function () { pointer.on = false; }, { passive: true });

  // Fulgii cad la fel și cât derulezi, fără să se miște odată cu pagina (Andrei,
  // 26 dec 2026; pe 22 dec ceruse invers). Doar nu se așază pe elemente până nu
  // se oprește derularea, fiindcă pozițiile măsurate nu mai sunt bune.
  // Pe calculator derulează containerul .page, nu fereastra, deci ascultăm orice
  // element (capture); stratul de nea trece atunci pe o pânză din pagină (pagePiles).
  document.addEventListener('scroll', function () {
    if (!running) return;
    var started = performance.now() - lastScrollAt > 350;
    lastScrollAt = performance.now();
    if (!coarse && started) pagePiles();
    if (coarse) { touchScrolling = true; pointer.on = false; pointer.vx = pointer.vy = 0; }
    if (started) shards.length = 0;
  }, { passive: true, capture: true });

  /* ── Simularea ── */
  // Cădere mai lentă (Andrei, 20 dec 2026): 60% din viteza de dinainte.
  var speed = reduce ? 0.4 : 0.6;
  function step(f, dt, canSettle) {
    var tvx = wind + Math.sin(clock * 0.9 + f.ph) * 14;
    var tvy = (24 + f.r * 11) * speed;
    var k1 = Math.min(1, dt * 1.6), k2 = Math.min(1, dt * 1.2);
    f.vx += (tvx - f.vx) * k1;
    f.vy += (tvy - f.vy) * k2;

    // Pe calculator mouse-ul nu mai împinge fulgii: îi sparge (vezi shatter).
    if (pointer.on && coarse) {
      var R = 75;
      var dx = f.x - pointer.x, dy = f.y - pointer.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < R * R) {
        var d = Math.sqrt(d2) || 1, q = 1 - d / R, g = q * q;
        f.vx += (dx / d) * g * 1500 * dt + pointer.vx * q * 0.05 * dt * 20;
        f.vy += (dy / d) * g * 1500 * dt + pointer.vy * q * 0.05 * dt * 20;
      }
    }

    var py = f.y;
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (canSettle && f.vy > 0 && live.length) {
      for (var i = 0; i < live.length; i++) {
        var s = live[i];
        var inset = Math.max(3, s.rad * 0.55);
        if (f.x < s.l + inset || f.x > s.r - inset) continue;
        var p = pileOf(s);
        var b = Math.min(p.n - 1, Math.max(0, Math.floor((f.x - s.l) / BUCKET)));
        var base = sy(s, f.x);
        if (base === null) continue;
        var top = base - p.h[b] * edgeOf(s, b, p.n);
        if (py <= top && f.y >= top - 0.5) {
          if (p.h[b] < s.pmax) {
            // Se depune încet (Andrei, 20 dec 2026), dar un pic mai repede (26 dec):
            // 0.35 -> 0.4, apoi 0.8 (tot 26 dec, seara: „mai repede”).
            var add = (0.7 + f.r * 0.45) * 0.8;
            p.h[b] = Math.min(s.pmax, p.h[b] + add);
            if (b > 0) p.h[b - 1] = Math.min(s.pmax, p.h[b - 1] + add * 0.3);
            if (b < p.n - 1) p.h[b + 1] = Math.min(s.pmax, p.h[b + 1] + add * 0.3);
            p.total += add * 1.6;
            return 'landed';
          }
          // Strat plin: fulgul alunecă pe lângă.
          f.vx += rand(-40, 40);
        }
      }
    }
    return null;
  }


  /* ── Pe telefon: stratul de nea stă pe o pânză care derulează cu pagina ── */
  var fixedMap = new WeakMap();
  var docCanvas = null, dctx = null, lastDocDraw = 0, docSig = '';
  function isFixed(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      // Pe calculator .page stă într-un container fix, dar conținutul ei derulează.
      if (n.classList.contains('page')) return false;
      var pos = window.getComputedStyle(n).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
    }
    return false;
  }
  function pileList(filter, dx, dy) {
    var list = [];
    for (var i = 0; i < surfaces.length; i++) {
      var el = surfaces[i], p = piles.get(el);
      if (!p || p.total < 0.4 || visMap.get(el) === false || fixedMap.get(el) || (filter && !filter(el))) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 36 || r.height < 16 || r.bottom < -H || r.top > 2 * H) continue;
      var pf = el.tagName === 'IMG' ? profMap.get(el) : null;
      if (el.tagName === 'IMG' && !pf) continue;
      list.push({ el: el, l: r.left + dx, t: r.top + dy, r: r.right + dx, w: r.width,
        rad: pf ? 0 : (radMap.get(el) || 0), prof: pf, hh: r.height });
    }
    return list;
  }
  // Pânza acoperă ecranul plus câte unul deasupra și dedesubt, nu toată pagina,
  // și se redesenează doar dacă s-a depus nea sau s-a mutat ceva.
  function docPiles(now, scrolling) {
    if (scrolling || now - lastDocDraw < 400) return;
    lastDocDraw = now;
    var y0 = window.scrollY || window.pageYOffset || 0;
    var list = pileList(null, 0, y0);
    var sig = Math.round(y0) + '|' + W + '|' + list.map(function (s) {
      return Math.round(s.l) + ',' + Math.round(s.t) + ',' + piles.get(s.el).total.toFixed(1);
    }).join(';');
    if (sig === docSig) return;
    docSig = sig;
    if (!docCanvas) {
      docCanvas = document.createElement('canvas');
      docCanvas.setAttribute('aria-hidden', 'true');
      docCanvas.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:7999;';
      dctx = docCanvas.getContext('2d');
      document.body.appendChild(docCanvas);
    }
    docCanvas.style.display = 'none'; // să nu lungească pagina când o măsurăm
    if (!list.length) return;
    var D = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    var top = Math.max(0, y0 - H), h = Math.min(3 * H, D - top), d = Math.min(dpr, 1.5);
    sizeCanvas(docCanvas, W, h, d);
    docCanvas.style.top = top + 'px';
    dctx.setTransform(d, 0, 0, d, 0, -top * d);
    dctx.clearRect(0, top, W, h);
    drawPiles(dctx, list);
    docCanvas.style.display = 'block';
  }
  function sizeCanvas(c, w, h, d) {
    var cw = Math.round(w * d), ch = Math.round(h * d);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    c.style.width = w + 'px'; c.style.height = h + 'px';
  }

  /* ── Pe calculator: cât timp derulezi, stratul stă pe o pânză din .page ── */
  var pageCanvas = null, pctx = null;
  function pagePiles() {
    var host = document.querySelector('.page.active');
    if (!host) return;
    if (!pageCanvas) {
      pageCanvas = document.createElement('canvas');
      pageCanvas.setAttribute('aria-hidden', 'true');
      pageCanvas.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:7999;display:none;';
      pctx = pageCanvas.getContext('2d');
    }
    pageCanvas.style.display = 'none'; // să nu intre în măsurarea paginii
    if (pageCanvas.parentNode !== host) host.appendChild(pageCanvas);
    var hr = host.getBoundingClientRect(), st = host.scrollTop;
    var list = pileList(function (el) { return host.contains(el); }, -hr.left, st - hr.top);
    if (!list.length) return;
    var PW = host.clientWidth, top = Math.max(0, st - H), PH = Math.min(3 * H, host.scrollHeight - top);
    sizeCanvas(pageCanvas, PW, PH, 1);
    pageCanvas.style.top = top + 'px';
    pctx.setTransform(1, 0, 0, 1, 0, -top);
    pctx.clearRect(0, top, PW, PH);
    drawPiles(pctx, list);
    pageCanvas.style.display = 'block';
  }

  // Straturile de nea de pe butoane: movile moi, care urmăresc marginea rotunjită.
  function drawPiles(g, list) {
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,0.97)';
    // Fără shadowBlur: refăcut la fiecare cadru, era cel mai scump desen de aici.
    for (var m = 0; m < list.length; m++) {
      var sf = list[m], p = piles.get(sf.el);
      if (!p || p.total < 0.4) continue;
      var n = p.n, hs = new Array(n), cw = sf.w / n;
      for (var q = 0; q < n; q++) {
        var h0 = p.h[q] * edgeOf(sf, q, n);
        var h1 = q > 0 ? p.h[q - 1] * edgeOf(sf, q - 1, n) : 0;
        var h2 = q < n - 1 ? p.h[q + 1] * edgeOf(sf, q + 1, n) : 0;
        var h3 = q > 1 ? p.h[q - 2] * edgeOf(sf, q - 2, n) : 0, h4 = q < n - 2 ? p.h[q + 2] * edgeOf(sf, q + 2, n) : 0;
        hs[q] = (h0 * 3 + (h1 + h2) * 2 + h3 + h4) / 9 * 1.25;
        // Pe logo: zăpada nu trece peste golurile dintre litere.
        if (sf.prof && sy(sf, sf.l + (q + 0.5) * cw) === null) hs[q] = 0;
      }
      var c0 = 0;
      while (c0 < n) {
        if (hs[c0] < 0.15) { c0++; continue; }
        var c1 = c0;
        while (c1 + 1 < n && hs[c1 + 1] >= 0.15) c1++;
        // pornește și se termină la nivelul butonului, ca mușchiul unei movile
        var y0 = sy(sf, sf.l + c0 * cw); if (y0 === null) y0 = sy(sf, sf.l + (c0 + 0.5) * cw);
        var pts = [{ x: sf.l + c0 * cw, y: y0 }];
        for (var c = c0; c <= c1; c++) {
          var hx = sf.l + (c + 0.5) * cw;
          pts.push({ x: hx, y: sy(sf, hx) - hs[c] });
        }
        var ex = sf.l + (c1 + 1) * cw;
        var ye = sy(sf, ex); if (ye === null) ye = sy(sf, sf.l + (c1 + 0.5) * cw);
        pts.push({ x: ex, y: ye });
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y + 1.5);
        g.lineTo(pts[0].x, pts[0].y);
        for (var k = 1; k < pts.length - 1; k++) {
          var mx = (pts[k].x + pts[k + 1].x) / 2, my = (pts[k].y + pts[k + 1].y) / 2;
          g.quadraticCurveTo(pts[k].x, pts[k].y, mx, my);
        }
        g.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        g.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y + 1.5);
        // Înapoi pe marginea elementului: închisă direct, baza tăia oblic peste
        // buton când capetele stăteau la înălțimi diferite pe colțul rotunjit.
        for (var cb = c1; cb >= c0; cb--) {
          var bx = sf.l + (cb + 0.5) * cw, by = sy(sf, bx);
          if (by !== null) g.lineTo(bx, by + 1.5);
        }
        g.closePath();
        g.fill();
        c0 = c1 + 1;
      }
    }
  }

  function loop(now) {
    if (!running) return;
    lightenUp(now - lastTick);
    lastTick = now;
    if (now - last < 30 && !shards.length && !(pointer.on && !coarse && performance.now() - pointer.t < 300)) {
      requestAnimationFrame(loop);
      return;
    }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now; clock += dt;

    windTarget *= Math.pow(0.35, dt);
    var gust = reduce ? 0 : Math.sin(clock * 0.31) * 16 + Math.sin(clock * 0.13 + 1) * 10;
    wind += (windTarget + gust - wind) * Math.min(1, dt * 1.4);

    // Fereastra mutată brusc pe calculator = scuturare.
    var wx = window.screenX, wy = window.screenY;
    var wd = Math.abs(wx - lastWinX) + Math.abs(wy - lastWinY);
    lastWinX = wx; lastWinY = wy;
    if (wd > 28 && wd < 800 && Date.now() - lastShake > 350) { lastShake = Date.now(); shake(360); }

    var scrolling = now - lastScrollAt < 350;
    if (!scrolling && pageCanvas && pageCanvas.style.display !== 'none') pageCanvas.style.display = 'none';
    if (!scrolling) checkVisibility(now);
    updateLive(now, scrolling);

    // Mouse-ul oprit nu mai suflă: viteza ținută minte se stinge repede.
    var still = Math.pow(0.004, dt);
    pointer.vx *= still; pointer.vy *= still;

    // Drumul mouse-ului de la cadrul trecut: și o mișcare rapidă spulberă tot ce
    // a atins, nu doar ce e sub cursor în clipa desenării.
    var act = pointer.on && !scrolling, hit = act && !coarse;
    var ax = sweep.on ? sweep.x : pointer.x, ay = sweep.on ? sweep.y : pointer.y;
    var ex = pointer.x - ax, ey = pointer.y - ay, el2 = ex * ex + ey * ey;
    sweep.x = pointer.x; sweep.y = pointer.y; sweep.on = act;
    if (act) for (var a = 0; a < live.length; a++) blowPile(live[a], ax, ay, ex, ey, el2);

    ctx.clearRect(0, 0, W, H);

    // Rafala mouse-ului: cu cât îl miști mai repede, cu atât învârte mai mult în jur.
    var gusty = hit ? Math.min(1, Math.sqrt(el2) / 30) * (reduce ? 0.4 : 1) : 0;

    ctx.fillStyle = '#fff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], broken = false;
      var res = step(f, dt, !scrolling);
      // Mouse-ul (nu degetul) sparge fulgul pe care îl atinge (Andrei, 21 dec 2026).
      if (hit && res !== 'landed') {
        var d2 = pathDist2(f.x, f.y, ax, ay, ex, ey, el2), hr = f.r + 14;
        if (d2 < hr * hr) { shatter(f); res = 'landed'; broken = true; }
        else if (gusty && d2 < 8100) {
          // Fulgii din apropiere sunt aruncați aiurea, nu împinși în fața mouse-ului.
          var gq = (1 - Math.sqrt(d2) / 90) * gusty * 130, ga = rand(0, 6.2832);
          f.vx += Math.cos(ga) * gq; f.vy += Math.sin(ga) * gq;
        }
      }
      if (res === 'landed' || f.y > H + 12 || f.x < -40 || f.x > W + 40) {
        // Cei sparți revin răsfirați, nu toți odată într-un rând.
        f.x = rand(0, W); f.y = rand(broken ? -H * 0.4 : -30, -4); f.vx = 0; f.vy = rand(20, 40);
        depth(f);
      }
      ctx.globalAlpha = f.a;
      ctx.drawImage(f.img, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    for (var j = bits.length - 1; j >= 0; j--) {
      var b2 = bits[j];
      var r2 = step(b2, dt, !scrolling);
      if (r2 === 'landed' || b2.y > H + 12 || b2.x < -40 || b2.x > W + 40) { bits.splice(j, 1); continue; }
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(b2.x, b2.y, b2.r, 0, 6.2832);
      ctx.fill();
    }

    // Praful: zboară în toate părțile, se răsucește, cade puțin și se stinge.
    ctx.fillStyle = '#fff';
    var drag = Math.pow(0.12, dt);
    for (var c = shards.length - 1; c >= 0; c--) {
      var sh = shards[c];
      sh.life -= dt;
      if (sh.life <= 0) { shards.splice(c, 1); continue; }
      var tw = clock * sh.w + sh.ph;
      sh.vx = sh.vx * drag + Math.sin(tw) * sh.sw * dt + wind * dt;
      sh.vy = sh.vy * drag + Math.cos(tw * 1.3) * sh.sw * dt + 130 * dt;
      if (act) { // nimic nu rămâne sub cursor
        var px = sh.x - pointer.x, py = sh.y - pointer.y, pd = Math.sqrt(px * px + py * py) || 1;
        if (pd < 34) { sh.vx += px / pd * 1400 * dt; sh.vy += py / pd * 1400 * dt; }
      }
      sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      ctx.globalAlpha = Math.min(1, sh.life / sh.max) * 0.95;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Pe telefon, stratul de nea stă pe o pânză care derulează odată cu pagina (fără întârziere);
    // pe calculator se desenează aici, pe pânza fixă.
    drawPiles(ctx, coarse ? live.filter(function (x) { return fixedMap.get(x.el); })
      : scrolling ? live.filter(function (x) { return x.el.closest('nav'); }) : live);
    if (coarse) docPiles(now, scrolling);

    requestAnimationFrame(loop);
  }

  function start() {
    if (running || !enabled || lumina || document.hidden) return;
    running = true; last = lastTick = performance.now();
    canvas.style.display = '';
    requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    canvas.style.display = 'none';
    if (docCanvas) { docCanvas.style.display = 'none'; docSig = ''; }
    if (pageCanvas) pageCanvas.style.display = 'none';
  }

  /* ── Butonul ❄ ── */
  var style = document.createElement('style');
  style.textContent =
    '.zapada-btn{position:fixed;left:14px;bottom:14px;z-index:8001;width:42px;height:42px;' +
    'border-radius:50%;border:1px solid rgba(var(--cerneala),.2);background:rgba(var(--pastila),.9);' +
    'display:grid;place-items:center;' +
    'cursor:pointer;padding:0;transition:transform .2s ease,opacity .2s ease,border-color .2s ease;}' +
    'html[data-tema="light"] .zapada-btn,html[data-tema="light"] .zapada-toast{display:none;}' +
    '.zapada-btn:hover{transform:translateY(-2px);border-color:rgba(var(--cerneala),.45);}' +
    '.zapada-btn:focus-visible{outline:2px solid #5B8CFF;outline-offset:3px;}' +
    '.zapada-btn svg{width:22px;height:22px;stroke:var(--white);fill:none;stroke-width:1.6;stroke-linecap:round;}' +
    '.zapada-btn.is-off{opacity:.55;}' +
    '.zapada-btn.is-off::after{content:"";position:absolute;width:26px;height:2px;background:var(--white);' +
    'transform:rotate(-45deg);border-radius:2px;}' +
    '.zapada-toast{position:fixed;left:14px;bottom:64px;z-index:8001;max-width:240px;padding:9px 13px;' +
    'border-radius:12px;background:rgba(var(--pastila),.92);border:1px solid rgba(var(--cerneala),.18);' +
    'color:var(--white);font:400 13.5px/1.4 "DM Sans",system-ui,sans-serif;opacity:0;transform:translateY(6px);' +
    'transition:opacity .25s ease,transform .25s ease;pointer-events:none;}' +
    '.zapada-toast.show{opacity:1;transform:none;}';
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'zapada-btn';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>' +
    '<path d="M9.5 3.6L12 6l2.5-2.4M9.5 20.4L12 18l2.5 2.4M2.6 9.6l3.3.5-.5-3.3M21.4 14.4l-3.3-.5.5 3.3M2.6 14.4l3.3-.5-.5 3.3M21.4 9.6l-3.3.5.5-3.3"/></svg>';
  document.body.appendChild(btn);

  var toast = document.createElement('div');
  toast.className = 'zapada-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var toastTimer = 0;
  function say(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3800);
  }

  function paintButton() {
    btn.classList.toggle('is-off', !enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.setAttribute('aria-label', enabled ? 'Oprește zăpada' : 'Pornește zăpada');
    btn.title = enabled ? 'Oprește zăpada' : 'Pornește zăpada';
  }
  function setEnabled(on) {
    enabled = on;
    try { sessionStorage.setItem('usl-zapada', on ? '1' : '0'); } catch (e) {}
    paintButton();
    if (on) start(); else stop();
  }

  var intrebat = false;   // cerută o dată pe pagină; și la refuz, următoarea apăsare oprește zăpada
  btn.addEventListener('click', function () {
    // iPhone: scuturarea cere o permisiune, iar ea se poate cere doar la o atingere.
    // Doar pe telefon: și Chrome pe calculator are requestPermission, iar acolo
    // prima apăsare cerea permisiunea în loc să oprească zăpada.
    var asked = intrebat;
    try { asked = asked || localStorage.getItem(KEY_MOTION) === '1'; } catch (e) {}
    if (enabled && coarse && needsMotionPermission() && !asked) {
      intrebat = true;
      window.DeviceMotionEvent.requestPermission().then(function (res) {
        if (res === 'granted') {
          try { localStorage.setItem(KEY_MOTION, '1'); } catch (e) {}
          listenMotion();
          say('Gata. Scutură telefonul și mișcă zăpada.');
        } else {
          say('Fără permisiune nu pot simți scuturarea. Zăpada merge și așa.');
        }
      }).catch(function () {});
      return;
    }
    setEnabled(!enabled);
  });

  /* ── Pornire ── */
  resize();
  refreshSurfaces();
  setInterval(function () { if (running && performance.now() - lastScrollAt > 350) refreshSurfaces(); }, 1500);
  paintButton();
  window.addEventListener('resize', resize);
  document.addEventListener('usl:tema', function () {
    citesteTema();
    if (lumina) stop(); else start();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && enabled === opritaInVizita()) setEnabled(!enabled); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  // Fără permisiune (iPhone) evenimentele pur și simplu nu vin, deci ascultăm mereu.
  listenMotion();

  start();
})();
