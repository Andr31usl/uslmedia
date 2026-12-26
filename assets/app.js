  // ===== MARCAJ JS + INTRAREA ÎN SCENĂ =====
  // .js pe <html> spune CSS-ului că scripturile chiar rulează, deci are voie
  // să ascundă elementele care urmează să intre animat. Fără el (JS oprit sau
  // fișierul neîncărcat) pagina rămâne vizibilă, exact ca înainte.
  // .is-loaded pe <body> pornește intrarea eșalonată din hero.
  document.documentElement.classList.add('js');
  (function heroIntro() {
    // Două cadre de așteptare, ca browserul să apuce să deseneze o dată starea
    // ascunsă: dacă punem clasa în același cadru, tranziția n-are de unde porni
    // și elementele apar dintr-o dată.
    function start() {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          document.body.classList.add('is-loaded');
        });
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
  })();

  // Cursorul personalizat (#cursor / #cursorRing) a fost scos: nu mai avea
  // niciun stil, deci era invizibil, dar bucla lui requestAnimationFrame scria
  // left/top la fiecare cadru, permanent — layout + paint continuu, cauza
  // principală a lag-ului pe desktop.

  // ─── ROUTING ───
  // Fiecare secțiune are un URL real, servit ca fișier static propriu
  // (/despre/index.html etc). Tranzițiile rămân client-side; se schimbă
  // doar adresa din bara browserului, prin History API.
  const PAGE_PATHS = {
    'home':             '/',
    'despre':           '/despre/',
    'servicii':         '/servicii/',
    'portofoliu':       '/portofoliu/',
    'rezultate':        '/rezultate/',
    'preturi':          '/pachete/',
    'colaboram':        '/colaboram/',
    'colaboram-custom': '/colaboram-custom/',
    'contact':          '/contact/',
    'drepturi':         '/drepturi-de-autor/',
    // Studiile de caz (tools/studii-de-caz.mjs)
    'studiu-la-paninoteca':     '/rezultate/la-paninoteca/',
    'studiu-corks-cozy-bar':    '/rezultate/corks-cozy-bar/',
    'studiu-la-rosa':           '/rezultate/la-rosa/',
    'studiu-herta-bio-apicole': '/rezultate/herta-bio-apicole/'
  };
  const PATH_PAGES = Object.keys(PAGE_PATHS).reduce(function (map, page) {
    map[PAGE_PATHS[page]] = page;
    return map;
  }, {});

  function pathFor(page) {
    return PAGE_PATHS[page] || '/';
  }

  function pageFromPath(pathname) {
    var p = String(pathname || '/').replace(/index\.html$/, '');
    if (p.charAt(p.length - 1) !== '/') p += '/';
    return PATH_PAGES[p] || 'home';
  }

  // NAVIGATION
  let currentPage = pageFromPath(window.location.pathname);
  let isTransitioning = false;

  const panel = document.getElementById('tPanel');
  const tLogo = document.getElementById('tLogo');

  // History stack for back/forward navigation
  let navHistory = ['home'];
  let navFuture = [];

  function goBack() {
    if (navHistory.length > 1) {
      navFuture.push(navHistory.pop());
      const prev = navHistory[navHistory.length - 1];
      navigateTo(prev, true);
      return;
    }
    // Venit direct pe /servicii/: nu avem istoric de sectiuni, dar
    // navigarea intre pagini e acum reala, deci browserul il are.
    if (window.history.length > 1) window.history.back();
    else window.location.href = '/';
  }

  function goForward() {
    if (navFuture.length > 0) {
      const next = navFuture.pop();
      navHistory.push(next);
      navigateTo(next, true);
    }
  }

  // Stop all videos on page
  function stopAllVideos() {
    document.querySelectorAll('video').forEach(v => { v.pause(); v.currentTime = 0; });
  }

  // Detectează dacă suntem în modul "telefon" (scroll continuu)
  function isMobileNav() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  // Sincronizează link-urile active din meniu (desktop nav + drawer mobil)
  function setActivePage(page) {
    currentPage = page;
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    // Studiile de caz țin de Rezultate în meniu.
    const inMeniu = page.indexOf('studiu-') === 0 ? 'rezultate' : page;
    const navA = document.getElementById('nav-' + inMeniu);
    if (navA) navA.classList.add('active');
    document.querySelectorAll('.mobile-drawer-links a').forEach(a => a.classList.remove('active'));
    const mobA = document.getElementById('mob-' + inMeniu);
    if (mobA) mobA.classList.add('active');
    try { sessionStorage.setItem('uslmedia_page', page); } catch (e) {}
    // Pe Despre, sub logo apare numele (cererea lui Andrei) în loc de
    // „Video & Social Media”; pe restul paginilor rămâne sloganul.
    const tag = document.querySelector('nav .logo-tag');
    if (tag) tag.textContent = page === 'despre' ? 'Andrei Ușurelu' : 'Video & Social Media';
  }

  // Portofoliu și Pachete se deschid cu titlul („Portofoliu” / „Pachete”)
  // lipit sub bara de sus: eticheta mică de deasupra iese din ecran și se
  // văd direct filtrele + primele proiecte, respectiv primul pachet.
  // Întoarce elementul la care aterizăm și spațiul lăsat deasupra lui.
  function landingFor(page) {
    const sel = page === 'portofoliu' ? '#page-portofoliu .porto-header .page-h1'
              : page === 'preturi'    ? '#page-preturi .preturi-header .page-h1'
              : null;
    const el = sel && document.querySelector(sel);
    return el ? { el: el, above: 6 } : null;
  }

  // Poziția din layout (offsetTop), nu din getBoundingClientRect: titlul are
  // animație de intrare cu translateY, care ar muta ținta câțiva zeci de px.
  function layoutTop(el, stopAt) {
    let y = 0;
    while (el && el !== stopAt) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  // Desktop: pagina e propriul container de scroll; sărim direct (e încă
  // acoperită de panoul de tranziție, deci nu se vede saltul).
  function landDesktop(page) {
    const land = landingFor(page);
    const pageEl = document.getElementById('page-' + page);
    if (!land || !pageEl) return;
    const navBar = document.querySelector('nav');
    const navH = navBar ? navBar.offsetHeight : 90;
    const y = layoutTop(land.el, pageEl) - navH - land.above;
    pageEl.scrollTop = Math.max(0, y);
  }

  // Pe telefon nu mai comutăm pagini — facem scroll lin către secțiune
  function scrollToPageMobile(page) {
    const targetEl = document.getElementById('page-' + page);
    if (!targetEl) return;
    stopAllVideos();
    const navBar = document.querySelector('nav');
    const offset = navBar ? navBar.offsetHeight : 72;
    const land = landingFor(page);
    const anchor = land ? land.el : targetEl;
    const want = () => land
      ? layoutTop(anchor, null) - offset - land.above
      : anchor.getBoundingClientRect().top + window.pageYOffset - offset + 1;
    window.scrollTo({ top: want(), behavior: 'smooth' });
    setActivePage(page);
    // Imaginile lazy din secțiunile traversate se încarcă în timpul
    // scroll-ului și împing ținta mai jos (~200px). La final corectăm.
    if (land) {
      let fixed = false;
      const fix = () => {
        if (fixed) return; fixed = true;
        window.removeEventListener('scrollend', fix);
        const t = want();
        if (Math.abs(t - window.pageYOffset) > 8) window.scrollTo({ top: t, behavior: 'smooth' });
      };
      window.addEventListener('scrollend', fix);
      setTimeout(fix, 1400);
    }
  }

  // "Hai să colaborăm" și "Colaborare custom" nu fac parte din scroll-ul
  // continuu de pe telefon — se deschid ca fereastră separată, la click.
  function isMobileFormPage(page) {
    return page === 'colaboram' || page === 'colaboram-custom';
  }

  function mobileFormNavigate(page, isBack) {
    stopAllVideos();
    if (!isBack) {
      // Scroll-ul liber de pe telefon nu împinge nimic în navHistory, așa
      // că secțiunea reală în care era userul (ex: Pachete) se pierde dacă
      // n-o salvăm acum, înainte de a intra în formular.
      if (!isMobileFormPage(currentPage) && navHistory[navHistory.length - 1] !== currentPage) {
        navHistory.push(currentPage);
      }
      navHistory.push(page);
      navFuture = [];
      window.history.pushState({ page }, '', pathFor(page));
    }
    if (isMobileFormPage(currentPage)) {
      document.getElementById('page-' + currentPage).classList.remove('mobile-form-open');
    }
    if (isMobileFormPage(page)) {
      const el = document.getElementById('page-' + page);
      el.classList.add('mobile-form-open');
      el.scrollTop = 0;
      document.body.classList.add('mobile-form-lock');
      setActivePage(page);
    } else {
      document.body.classList.remove('mobile-form-lock');
      scrollToPageMobile(page);
    }
    currentPage = page;
  }

  function navigateTo(page, isBack = false) {
    // Fiecare URL serveste doar sectiunea lui, deci sectiunea ceruta nu e,
    // de regula, in pagina curenta. Atunci link-ul din meniu trebuie sa se
    // poarte ca un link obisnuit: mergem la adresa ei.
    if (!document.getElementById('page-' + page)) {
      window.location.href = pathFor(page);
      return;
    }
    // Portofoliu din meniu, cu folderul unui client deschis, duce înapoi la
    // grila cu toți clienții — altfel, fiind deja pe Portofoliu, click-ul
    // nu făcea nimic și rămâneai în folder.
    if (page === 'portofoliu' && !isBack && currentClient) {
      closeClientFolder(true);
      const porto = document.getElementById('page-portofoliu');
      if (porto) porto.scrollTop = 0;
      if (currentPage === 'portofoliu') {
        if (!isMobileNav()) landDesktop(page);
        if (isMobileNav()) scrollToPageMobile(page);
        return;
      }
    }
    // Pe telefon fiecare secțiune e propria pagină (propriul URL), nu o parte
    // dintr-un scroll continuu: mergem la adresa ei ca la un link obișnuit.
    if (isMobileNav()) {
      if (page === currentPage) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      window.location.href = pathFor(page);
      return;
    }
    if (page === currentPage || isTransitioning) return;
    isTransitioning = true;

    stopAllVideos();

    if (!isBack) {
      navHistory.push(page);
      navFuture = [];
      window.history.pushState({ page }, '', pathFor(page));
    }

    panel.style.transition = 'transform 0.45s cubic-bezier(0.76,0,0.24,1)';
    panel.style.transformOrigin = 'bottom';
    panel.style.transform = 'scaleY(1)';

    setTimeout(() => {
      tLogo.style.transition = 'opacity 0.2s';
      tLogo.style.opacity = '1';

      // Textul se așază după ce panoul începe să se ridice, nu pe ascuns.
      document.body.style.setProperty('--intra', '300ms');
      document.getElementById('page-' + currentPage).classList.remove('active');
      resetReveals(document.getElementById('page-' + page));
      document.getElementById('page-' + page).classList.add('active');
      // instant: pagina are scroll-behavior smooth, iar derularea înapoi sus
      // ar trece pe lângă toate blocurile și le-ar așeza pe ascuns.
      document.getElementById('page-' + page).scrollTo({ top: 0, behavior: 'instant' });
      if (!isBack) landDesktop(page);

      setActivePage(page);
      syncNavScrolled();
    }, 380);

    setTimeout(() => { tLogo.style.opacity = '0'; }, 550);

    setTimeout(() => {
      // Blocurile deja ajunse în viewport pe pagina nouă intră acum, cât
      // panoul de tranziție se ridică — observerul nu le mai raportează,
      // pentru că geometria lor nu s-a schimbat.
      refreshReveals();
      observeReveals(document.getElementById('page-' + page));
      panel.style.transformOrigin = 'top';
      panel.style.transform = 'scaleY(0)';
      setTimeout(() => {
        panel.style.transformOrigin = 'bottom';
        isTransitioning = false;
      }, 450);
    }, 650);
  }

  // Browser back/forward buttons
  window.addEventListener('popstate', (e) => {
    // Pe telefon folderul unui client are propria intrare în istoric:
    // Back-ul telefonului îl închide (sau Forward îl redeschide), fără să
    // schimbe secțiunea.
    // La fel clipul deschis: Back închide întâi clipul, apoi folderul.
    const histClient = (e.state && e.state.client) || '';
    const histClip = (e.state && e.state.clip) || '';
    let handled = false;
    if (isMobileNav() && currentClipSlug && !histClip) {
      closeVideoModal();
      handled = true;
    }
    if (histClient !== currentClient && (histClient || (currentClient && isMobileNav()))) {
      if (histClient) openClientFolder(histClient, true);
      else closeClientFolder(false, true);
      return;
    }
    if (handled || (isMobileNav() && histClient)) return;
    // Intrările din istoric puse de noi au state.page; cele venite dintr-o
    // navigare "hard" (link deschis direct) nu au, așa că citim din URL.
    const target = (e.state && e.state.page) || pageFromPath(window.location.pathname);
    if (!target || target === currentPage) return;
    const inBack = navHistory.slice(0, -1).includes(target);
    if (inBack) {
      navFuture.push(navHistory.pop());
      navigateTo(target, true);
    } else {
      navHistory.push(target);
      navigateTo(target, true);
    }
  });

  // Când cineva intră direct pe /servicii/ de pe telefon, trebuie să ajungă
  // fix la secțiune. Un singur scroll nu e destul: imaginile lazy și fonturile
  // de deasupra se așază după aceea și împing secțiunea mai jos, așa că
  // recalculăm diferența până se stabilizează — sau până când userul
  // scrollează singur, caz în care ne oprim imediat.
  function settleScrollTo(targetEl) {
    let cancelled = false;
    const cancel = function () { cancelled = true; };
    window.addEventListener('wheel', cancel, { once: true, passive: true });
    window.addEventListener('touchstart', cancel, { once: true, passive: true });

    let tries = 0;
    (function align() {
      if (cancelled || tries++ > 12) {
        window.removeEventListener('wheel', cancel);
        window.removeEventListener('touchstart', cancel);
        return;
      }
      const navBar = document.querySelector('nav');
      const offset = navBar ? navBar.offsetHeight : 72;
      const delta = targetEl.getBoundingClientRect().top - offset - 1;
      if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: 'auto' });
      setTimeout(align, 120);
    })();
  }

  // Secțiunea de start vine din URL, nu din sessionStorage: fișierul static
  // servit la /servicii/ are deja clasa .active pusă pe secțiunea corectă,
  // deci pagina e corectă și fără JavaScript.
  (function initFromUrl() {
    const page = pageFromPath(window.location.pathname);
    window.history.replaceState({ page }, '', pathFor(page) + window.location.hash);
    navHistory = [page];

    const targetEl = document.getElementById('page-' + page);
    if (!targetEl) { setActivePage('home'); return; }

    if (isMobileNav()) {
      if (isMobileFormPage(page)) {
        targetEl.classList.add('mobile-form-open');
        targetEl.scrollTop = 0;
        document.body.classList.add('mobile-form-lock');
        setActivePage(page);
      } else {
        document.querySelectorAll('.page.active').forEach(function(el) {
          if (el !== targetEl) el.classList.remove('active');
        });
        targetEl.classList.add('active');
        setActivePage(page);
      }
    } else {
      document.querySelectorAll('.page.active').forEach(function(el) {
        if (el !== targetEl) el.classList.remove('active');
      });
      targetEl.classList.add('active');
      setActivePage(page);
    }
  })();


  // PHONE — digits only (colaboram form)
  var col_phoneInput = document.getElementById('col-phone');
  if (col_phoneInput) col_phoneInput.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  // COLABORAM SUBMIT
  function showError(fieldId, msg) {
    const el = document.getElementById(fieldId);
    el.style.borderColor = 'rgba(255,80,80,0.65)';
    el.style.boxShadow = '0 0 0 3px rgba(255,80,80,0.13)';
    el.focus();
    let tip = el.parentElement.querySelector('.field-error-tip');
    if (!tip) { tip = document.createElement('span'); tip.className = 'field-error-tip'; el.parentElement.appendChild(tip); }
    tip.textContent = msg;
    const clear = () => { el.style.borderColor=''; el.style.boxShadow=''; if(tip&&tip.parentElement)tip.remove(); };
    el.addEventListener('input', clear, { once: true });
    setTimeout(clear, 3500);
  }

    async function submitColab() {
    const name = document.getElementById('col-name').value.trim();
    const email = document.getElementById('col-email').value.trim();
    const phone = document.getElementById('col-phone').value.trim();
    const btn = document.getElementById('colabSubmitBtn');

    const pkg = document.getElementById('col-pkg').value;
    const project = document.getElementById('col-project').value.trim();
    if (!name)    { showError('col-name',    'Numele este obligatoriu.'); return; }
    if (!phone)   { showError('col-phone',   'Telefonul este obligatoriu.'); return; }
    if (!email)   { showError('col-email',   'Emailul este obligatoriu.'); return; }
    if (!pkg)     { showError('col-pkg',     'Selectează un pachet.'); return; }
    if (!project) { showError('col-project', 'Descrie pe scurt proiectul.'); return; }

    btn.disabled = true;
    btn.textContent = 'Se trimite...';

    const payload = { name, email, phone, pachet: pkg, proiect: project };

    if (pkg === 'Custom') {
      const videoPill = (document.querySelector('#colQVideo .cust-pill.active') || {}).textContent || '';
      const videoCustom = document.getElementById('colQVideoCustom').value.trim();
      payload.video_luna   = videoCustom || videoPill || '—';
      payload.revizii      = (document.querySelector('#colQRevizii .cust-pill.active')  || {}).textContent || '—';
      payload.script       = (document.querySelector('#colQScript .cust-pill.active')   || {}).textContent || '—';
      payload.filmare      = (document.querySelector('#colQFilmare .cust-pill.active')  || {}).textContent || '—';
      const platArr        = [...document.querySelectorAll('#colQPlatforme .cust-pill.active')].map(p => p.textContent);
      payload.platforme    = platArr.length ? platArr.join(', ') : '—';
    }

    try {
      await fetch('https://formspree.io/f/xlgyglbo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch(e) {}

    document.getElementById('colaboramForm').style.display = 'none';
    document.getElementById('colabSuccessWrap').style.display = 'block';
    setTimeout(() => { window.location.reload(); }, 3000);
  }

  // CONTACT SUBMIT
  async function submitContact() {
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const btn = document.getElementById('submitBtn');

    const mesaj = document.getElementById('c-project').value.trim();
    if (!name)  { showError('c-name',    'Numele este obligatoriu.'); return; }
    if (!email) { showError('c-email',   'Emailul este obligatoriu.'); return; }
    if (!mesaj) { showError('c-project', 'Mesajul este obligatoriu.'); return; }

    btn.disabled = true;
    btn.textContent = 'Se trimite...';

    try {
      await fetch('https://formspree.io/f/xlgyglbo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name, email,
          mesaj: mesaj
        })
      });
    } catch(e) {}

    document.getElementById('contactForm').style.display = 'none';
    document.getElementById('successWrap').style.display = 'block';
    setTimeout(() => { window.location.reload(); }, 3000);
  }
  // MOBILE DRAWER
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function toggleDrawer() {
    const isOpen = mobileDrawer.classList.contains('open');
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }

  function openDrawer() {
    mobileDrawer.classList.add('open');
    hamburgerBtn.classList.add('open');
    document.body.style.overflow = 'hidden';
    updateDrawerActive();
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    hamburgerBtn.classList.remove('open');
    document.body.style.overflow = '';
  }

  function drawerNav(page) {
    closeDrawer();
    setTimeout(() => navigateTo(page), 200);
  }

  function updateDrawerActive() {
    document.querySelectorAll('.mobile-drawer-links a').forEach(a => a.classList.remove('active'));
    const mob = document.getElementById('mob-' + currentPage);
    if (mob) mob.classList.add('active');
  }

  // Close drawer on outside click
  mobileDrawer.addEventListener('click', function(e) {
    if (e.target === mobileDrawer) closeDrawer();
  });
  // PHONE — digits only (colaboram-custom form)
  var cc_phoneInput = document.getElementById('cc-phone');
  if (cc_phoneInput) cc_phoneInput.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  // QUESTIONNAIRE PILLS
  function cqPill(btn, groupId, multi) {
    if (!multi) {
      document.querySelectorAll('#' + groupId + ' .cust-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
    } else {
      btn.classList.toggle('active');
    }
  }

  // VIDEO PILLS — also clears the custom input
  function cqPillVideo(btn, groupId, val) {
    document.querySelectorAll('#' + groupId + ' .cust-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const customInput = document.getElementById(groupId === 'colQVideo' ? 'colQVideoCustom' : 'ccVideoCustom');
    if (customInput) customInput.value = '';
  }

  // SHOW/HIDE CUSTOM QUESTIONNAIRE ON COLABORAM PAGE
  function onPkgChange(val) {
    const q = document.getElementById('colCustomQ');
    if (val === 'Custom') {
      q.style.display = 'flex';
    } else {
      q.style.display = 'none';
    }
  }

  // COLABORARE CUSTOM SUBMIT
  async function submitColabCustom() {
    const name     = document.getElementById('cc-name').value.trim();
    const email    = document.getElementById('cc-email').value.trim();
    const phone    = document.getElementById('cc-phone').value.trim();
    const descriere = document.getElementById('cc-descriere').value.trim();
    const btn      = document.getElementById('colabCustomSubmitBtn');

    if (!name)     { showError('cc-name',     'Numele este obligatoriu.'); return; }
    if (!phone)    { showError('cc-phone',    'Telefonul este obligatoriu.'); return; }
    if (!email)    { showError('cc-email',    'Emailul este obligatoriu.'); return; }
    if (!descriere){ showError('cc-descriere','Descrie pe scurt ce .'); return; }

    const videoPill    = (document.querySelector('#ccVideo .cust-pill.active') || {}).textContent || '';
    const videoCustom  = document.getElementById('ccVideoCustom').value.trim();
    const video    = videoCustom || videoPill || '—';
    const revizii  = (document.querySelector('#ccRevizii .cust-pill.active') || {}).textContent || '—';
    const script   = (document.querySelector('#ccScript .cust-pill.active') || {}).textContent || '—';
    const filmare  = (document.querySelector('#ccFilmare .cust-pill.active') || {}).textContent || '—';
    const platfArr = [...document.querySelectorAll('#ccPlatforme .cust-pill.active')].map(p => p.textContent);
    const platforme = platfArr.length ? platfArr.join(', ') : '—';

    btn.disabled = true;
    btn.textContent = 'Se trimite...';

    try {
      await fetch('https://formspree.io/f/xlgyglbo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name, email, phone,
          pachet: 'Colaborare Custom',
          video_luna: video,
          revizii,
          script,
          filmare,
          platforme,
          descriere
        })
      });
    } catch(e) {}

    document.getElementById('colabCustomForm').style.display = 'none';
    document.getElementById('colabCustomSuccessWrap').style.display = 'block';
    setTimeout(() => { window.location.reload(); }, 3000);
  }
  // ===== BANDĂ CLIENȚI =====
  // Numele brandului stă oricum sub logo, deci un fişier lipsă înseamnă doar
  // să scoatem imaginea ruptă din card.
  function clientLogoFallback(img) {
    img.hidden = true;
  }

  // ===== PORTOFOLIU — FILTRE PE CATEGORII =====
  // Categoria fiecărui proiect stă în data-cat pe .video-card, iar numărul de
  // proiecte de pe fiecare buton se calculează din DOM — așa că un clip nou
  // adăugat în grilă apare automat la filtrul potrivit, fără alte modificări.
  // Clipurile Vimeo sunt iframe-uri, nu <video>: se opresc prin protocolul de
  // postMessage al player-ului, ca să nu meargă sunetul dintr-un card ascuns
  // sau din spatele modalului.
  function pauseVimeo(root) {
    (root || document).querySelectorAll('iframe[src*="player.vimeo.com"]').forEach(function (f) {
      try {
        f.contentWindow.postMessage(JSON.stringify({ method: 'pause' }), 'https://player.vimeo.com');
      } catch (e) { /* iframe încă neîncărcat */ }
    });
  }

  // Portofoliul e împărțit pe clienți: grila arată câte un folder pe client
  // (.client-folder, cu data-cat), iar clipurile și caruselele lui stau în
  // .client-detail, ascunse până se deschide folderul. Filtrele lucrează pe
  // foldere; numărul de pe fiecare buton se calculează din DOM.
  function stopMediaIn(root) {
    root.querySelectorAll('video').forEach(function (v) { v.pause(); v.currentTime = 0; });
    pauseVimeo(root);
  }

  function filterPortfolio(cat, btn) {
    closeClientFolder(true);
    const folders = document.querySelectorAll('#page-portofoliu .client-folder');
    let shown = 0;

    folders.forEach(function (f) {
      const match = cat === 'toate' || f.getAttribute('data-cat') === cat;
      f.hidden = !match;
      if (match) shown++;
    });

    document.querySelectorAll('#page-portofoliu .porto-filter').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === btn));
    });

    const empty = document.getElementById('portoEmpty');
    if (empty) empty.style.display = shown ? 'none' : 'block';

    // Filtrarea rearanjează grila: cardurile urcate în viewport trebuie să
    // apară, nu să rămână la opacity 0.
    refreshReveals();
  }

  (function initPortfolioCounts() {
    const folders = document.querySelectorAll('#page-portofoliu .client-folder');
    if (!folders.length) return;
    document.querySelectorAll('#page-portofoliu .porto-filter-count').forEach(function (el) {
      const cat = el.getAttribute('data-count-for');
      const n = cat === 'toate'
        ? folders.length
        : document.querySelectorAll('#page-portofoliu .client-folder[data-cat="' + cat + '"]').length;
      el.textContent = n;
      // Ascundem filtrele fără clienți, ca să nu ducă spre o grilă goală.
      if (!n) el.closest('.porto-filter').hidden = true;
    });
  })();

  // ===== PORTOFOLIU — FOLDERUL UNUI CLIENT =====
  // Folderul deschis se ține în hash (#client=corks), ca linkul să poată fi
  // trimis direct clientului. replaceState, ca Back să rămână pentru secțiuni.
  let currentClient = '';

  function setClientHash(id) {
    const base = window.location.pathname + window.location.search;
    try {
      window.history.replaceState(window.history.state, '', id ? base + '#client=' + encodeURIComponent(id) : base);
    } catch (e) {}
  }

  function clientFromHash(hash) {
    const m = /(?:^|[#&])client=([^&]+)/.exec(String(hash || ''));
    return m ? decodeURIComponent(m[1]) : '';
  }

  function openClientFolder(id, keepHash) {
    const detail = document.getElementById('client-' + id);
    if (!detail) return false;
    const page = document.getElementById('page-portofoliu');

    document.querySelectorAll('#page-portofoliu .client-detail').forEach(function (d) {
      if (d !== detail && !d.hidden) { stopMediaIn(d); d.hidden = true; }
    });
    detail.hidden = false;
    page.classList.add('client-open');
    currentClient = id;
    if (!keepHash) {
      if (isMobileNav()) {
        // Pe telefon folderul e ecran separat, deci primește o intrare
        // proprie în istoric: Back-ul telefonului îl închide.
        const st = window.history.state || {};
        const url = window.location.pathname + window.location.search + '#client=' + encodeURIComponent(id);
        try {
          if (st.client) window.history.replaceState(Object.assign({}, st, { client: id }), '', url);
          else window.history.pushState(Object.assign({}, st, { page: 'portofoliu', client: id }), '', url);
        } catch (e) { setClientHash(id); }
      } else {
        setClientHash(id);
      }
    }

    if (isMobileNav()) {
      // Pe telefon folderul e ecran separat (fix, peste site): blocăm
      // scroll-ul paginii de dedesubt și pornim folderul de sus.
      document.body.classList.add('client-lock');
      detail.scrollTop = 0;
    } else {
      const wrap = page.querySelector('.porto-wrap');
      (wrap || detail).scrollIntoView({ block: 'start' });
      page.scrollTop = 0;
    }
    refreshReveals();
    return true;
  }

  // Siglele din „Businessuri cu care am colaborat”: direct la clipurile
  // clientului. Pe telefon, sau dacă secțiunea nu e în pagina curentă, merge
  // linkul obișnuit (/portofoliu/#client=...), tratat de initClientFromHash.
  function openClientFromLogo(id) {
    if (isMobileNav() || !document.getElementById('client-' + id)) return true;
    if (isTransitioning) return false;
    navigateTo('portofoliu');
    // Cât panoul de tranziție acoperă ecranul, după schimbarea paginii (380 ms).
    setTimeout(function () { openClientFolder(id); }, 400);
    return false;
  }

  function closeClientFolder(silent, fromHistory) {
    const page = document.getElementById('page-portofoliu');
    if (!page || !currentClient) return;
    // Folderul are intrarea lui în istoric (pe telefon): îl închidem cu
    // history.back(), ca Back-ul de după să nu-l redeschidă; popstate
    // ajunge înapoi aici cu fromHistory.
    if (!fromHistory && window.history.state && window.history.state.client) {
      window.history.back();
      return;
    }
    const detail = document.getElementById('client-' + currentClient);
    const folder = page.querySelector('.client-folder[data-client="' + currentClient + '"]');
    if (detail) { stopMediaIn(detail); detail.hidden = true; }
    page.classList.remove('client-open');
    document.body.classList.remove('client-lock');
    currentClient = '';
    if (!fromHistory) setClientHash('');
    if (!silent && folder) {
      folder.scrollIntoView({ block: 'center' });
      folder.focus({ preventScroll: true });
    }
    refreshReveals();
  }

  (function initClientFromHash() {
    const id = clientFromHash(window.location.hash);
    if (!id) return;
    function open() {
      if (currentPage !== 'portofoliu') navigateTo('portofoliu');
      // navigateTo rescrie URL-ul; refacem hash-ul folderului după el.
      setTimeout(function () { openClientFolder(id); }, currentPage === 'portofoliu' ? 0 : 100);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open);
    else open();
  })();

  // ===== PORTOFOLIU — CARUSELE =====
  // Slide-urile unui carusel stau în data-slides (separate prin |) și se
  // răsfoiesc în lightbox-ul de imagini, cu săgeți, tastatură sau swipe.
  let carouselSlides = [];
  let carouselIndex = 0;

  function showCarouselSlide(i) {
    if (!carouselSlides.length) return;
    carouselIndex = (i + carouselSlides.length) % carouselSlides.length;
    const pic = document.getElementById('imgModalPic');
    pic.src = carouselSlides[carouselIndex];
    const count = document.getElementById('imgModalCount');
    if (count) count.textContent = (carouselIndex + 1) + ' / ' + carouselSlides.length;
  }

  function openCarousel(btn) {
    carouselSlides = (btn.getAttribute('data-slides') || '').split('|').filter(Boolean);
    if (!carouselSlides.length) return;
    const img = btn.querySelector('img');
    openImageModal(carouselSlides[0], img ? img.alt : '');
    document.getElementById('imgModalOverlay').classList.add('is-carousel');
    showCarouselSlide(0);
  }

  function carouselStep(d) {
    if (carouselSlides.length) showCarouselSlide(carouselIndex + d);
  }

  document.addEventListener('keydown', function (e) {
    const overlay = document.getElementById('imgModalOverlay');
    if (!overlay || !overlay.classList.contains('is-carousel') || !overlay.classList.contains('open')) return;
    if (e.key === 'ArrowRight') carouselStep(1);
    if (e.key === 'ArrowLeft') carouselStep(-1);
  });

  document.addEventListener('DOMContentLoaded', function () {
    const overlay = document.getElementById('imgModalOverlay');
    if (!overlay) return;
    let x0 = null;
    overlay.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    overlay.addEventListener('touchend', function (e) {
      if (x0 === null || !overlay.classList.contains('is-carousel')) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) carouselStep(dx < 0 ? 1 : -1);
      x0 = null;
    });
  });

  // ===== PORTOFOLIU — CLIPURI GĂZDUITE PE VIMEO =====
  // Cardul trebuie să arate ca restul: un cadru fix, peste care stă butonul
  // nostru de play. Previewul rulează cu background=1 — modul fără niciun
  // element de interfaţă Vimeo — şi îl oprim la primul cadru desenat, aşa că
  // rămâne o imagine statică, fără al doilea buton de play peste al nostru.
  // Dacă browserul blochează pornirea automată, playerul rămâne oricum pe
  // cadrul lui de start, tot fără interfaţă.
  const VIMEO_EMBED_PARAMS = 'title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479';

  function vimeoEmbedUrl(id, autoplay) {
    return 'https://player.vimeo.com/video/' + id + '?' + VIMEO_EMBED_PARAMS +
      (autoplay ? '&autoplay=1' : '');
  }

  (function freezeVimeoPreviews() {
    if (!window.Vimeo || !window.Vimeo.Player) return;

    document.querySelectorAll('.video-card[data-vimeo] .video-preview').forEach(function (frame) {
      let player;
      try { player = new window.Vimeo.Player(frame); } catch (e) { return; }

      player.on('timeupdate', function onTick() {
        player.off('timeupdate', onTick);
        player.pause().catch(function () {});
      });
    });
  })();

  // (navigateTo handles all page switching — no duplicate showPage needed)
  // ===== VIDEO MODAL =====
  // ─── VIDEO MODAL ───
  // Partea comună a celor două feluri de clip (fişier mp4 sau embed Vimeo):
  // titlu, share, blocarea scrollului.
  function openModalShell(title, slug) {
    const overlay = document.getElementById('videoModalOverlay');
    document.getElementById('videoModalTitle').textContent = title;
    overlay.classList.add('open');
    document.body.classList.add('modal-open');

    // Clipul deschis devine partajabil: slug-ul intră în adresă şi apare
    // butonul de share.
    currentClipSlug = slug || '';
    const shareBtn = document.getElementById('videoModalShare');
    if (shareBtn) shareBtn.hidden = !currentClipSlug;
    if (currentClipSlug) setClipHash(currentClipSlug);

    // Blochează scroll pe containerul paginii active
    const activePage = document.querySelector('.page.active');
    if (activePage) activePage.style.overflow = 'hidden';
  }

  // Opreşte tot ce rulează în carduri înainte să pornească clipul din modal.
  function stopCardPreviews() {
    document.querySelectorAll('.video-wrap video').forEach(v => {
      // Cardurile au preload="none" si arata posterul, deci de regula nu s-a
      // incarcat nimic. Nu le atingem: currentTime ar porni un download
      // degeaba, clipul ruleaza oricum in modal, nu in card.
      if (!v.readyState) return;
      v.pause();
      v.currentTime = 0;
    });
    pauseVimeo(document);
  }

  function openVideoModal(src, title, slug) {
    const player = document.getElementById('videoModalPlayer');

    stopCardPreviews();
    clearVimeoModal();

    player.hidden = false;
    player.src = src;
    openModalShell(title, slug);

    player.play().catch(() => {});
  }

  // Clipurile de pe Vimeo trec prin acelaşi modal, doar că printr-un iframe:
  // elementul <video> ştie doar fişiere mp4.
  function openVimeoModal(id, title, slug) {
    const player = document.getElementById('videoModalPlayer');
    const wrap   = document.getElementById('videoModalVimeo');
    const frame  = document.getElementById('videoModalVimeoFrame');
    if (!wrap || !frame) return;

    stopCardPreviews();

    player.pause();
    player.removeAttribute('src');
    player.load();
    player.hidden = true;

    frame.src = vimeoEmbedUrl(id, true);
    frame.title = title || '';
    wrap.hidden = false;

    openModalShell(title, slug);
  }

  function clearVimeoModal() {
    const wrap  = document.getElementById('videoModalVimeo');
    const frame = document.getElementById('videoModalVimeoFrame');
    if (!wrap || !frame) return;
    frame.src = '';
    wrap.hidden = true;
  }

  function closeVideoModal() {
    const overlay = document.getElementById('videoModalOverlay');
    const player  = document.getElementById('videoModalPlayer');
    player.pause();
    player.src = '';
    player.hidden = false;
    clearVimeoModal();

    if (currentClipSlug) setClipHash('');
    currentClipSlug = '';
    hideClipToast();
    overlay.classList.remove('open');
    document.body.classList.remove('modal-open');

    // Restabileşte scroll pe pagina activă
    const activePage = document.querySelector('.page.active');
    if (activePage) activePage.style.overflow = '';

    // Notifica componentele ca modalul s-a inchis
    document.dispatchEvent(new Event('modalClosed'));
  }

  // ===== SHARE — LINK DIRECT CĂTRE UN CLIP =====
  // Fiecare card din portofoliu are un slug stabil în data-clip. Când se
  // deschide modalul, slug-ul intră în adresă (#clip=...), iar un link cu
  // acest hash deschide clipul direct la încărcarea paginii.
  const CLIP_PAGE = '/portofoliu/';
  let currentClipSlug = '';
  let clipToastTimer = null;

  function clipUrl(slug) {
    return window.location.origin + CLIP_PAGE + '#clip=' + encodeURIComponent(slug);
  }

  function slugFromHash(hash) {
    const m = /(?:^|[#&])clip=([^&]+)/.exec(String(hash || ''));
    return m ? decodeURIComponent(m[1]) : '';
  }

  // replaceState, nu pushState: butonul Back al browserului rămâne pentru
  // navigarea între secțiuni, nu pentru deschis/închis modalul.
  function setClipHash(slug) {
    const base = window.location.pathname + window.location.search;
    // Pe telefon clipul primește intrare proprie în istoric, ca Back-ul
    // telefonului să-l închidă (și să rămâi în folderul clientului).
    if (isMobileNav()) {
      const st = window.history.state || {};
      try {
        if (slug && !st.clip) {
          window.history.pushState(Object.assign({}, st, { clip: slug }), '', base + '#clip=' + encodeURIComponent(slug));
          return;
        }
        if (!slug && st.clip) { window.history.back(); return; }
      } catch (e) {}
    }
    try {
      window.history.replaceState(
        window.history.state,
        '',
        slug ? base + '#clip=' + encodeURIComponent(slug)
             // La închiderea clipului rămânem pe folderul clientului deschis.
             : (currentClient ? base + '#client=' + encodeURIComponent(currentClient) : base)
      );
    } catch (e) {}
  }

  function hideClipToast() {
    const toast = document.getElementById('videoModalToast');
    if (toast) toast.classList.remove('show');
    clearTimeout(clipToastTimer);
  }

  function showClipToast(text) {
    const toast = document.getElementById('videoModalToast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(clipToastTimer);
    clipToastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  function copyClipLink(url) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(url);
    }
    // Fallback pentru browsere fără Clipboard API (sau http local).
    return new Promise(function (resolve, reject) {
      const tmp = document.createElement('textarea');
      tmp.value = url;
      tmp.setAttribute('readonly', '');
      tmp.style.position = 'fixed';
      tmp.style.top = '-1000px';
      document.body.appendChild(tmp);
      tmp.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(tmp);
      ok ? resolve() : reject();
    });
  }

  function shareCurrentClip() {
    if (!currentClipSlug) return;
    const url = clipUrl(currentClipSlug);
    const titleEl = document.getElementById('videoModalTitle');
    const title = titleEl && titleEl.textContent ? titleEl.textContent : 'USL Media';

    // Pe telefon deschidem meniul nativ de share (WhatsApp, Instagram etc.);
    // pe desktop copiem linkul în clipboard.
    if (navigator.share) {
      navigator.share({ title: title, text: title + ' — USL Media', url: url }).catch(function () {});
      return;
    }
    copyClipLink(url).then(function () {
      showClipToast('Link copiat');
    }).catch(function () {
      window.prompt('Copiază linkul clipului:', url);
    });
  }

  function openClipFromSlug(slug) {
    const card = document.querySelector('.video-card[data-clip="' + slug + '"]');
    if (!card) return false;
    const detail = card.closest('.client-detail');
    if (detail && detail.hidden) openClientFolder(detail.getAttribute('data-client'), true);
    const titleEl = card.querySelector('.video-title');
    const title = titleEl ? titleEl.textContent : '';

    const vimeoId = card.getAttribute('data-vimeo');
    if (vimeoId) {
      openVimeoModal(vimeoId, title, slug);
      return true;
    }

    const source = card.querySelector('source');
    if (!source) return false;
    openVideoModal(source.getAttribute('src'), title, slug);
    return true;
  }

  // Deschide clipul cerut de link, la intrarea pe pagină.
  (function initClipFromHash() {
    const slug = slugFromHash(window.location.hash);
    if (!slug) return;

    function open() {
      if (currentPage !== 'portofoliu') {
        navigateTo('portofoliu');
        setTimeout(function () { openClipFromSlug(slug); }, 800);
      } else {
        openClipFromSlug(slug);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', open);
    } else {
      open();
    }
  })();

  // Un link cu #clip= dat pe aceeaşi pagină nu reîncarcă nimic, aşa că
  // ascultăm şi schimbarea de hash.
  window.addEventListener('hashchange', function () {
    const slug = slugFromHash(window.location.hash);
    if (!slug) {
      if (currentClipSlug) closeVideoModal();
      const client = clientFromHash(window.location.hash);
      if (client && client !== currentClient) {
        if (currentPage !== 'portofoliu') navigateTo('portofoliu');
        openClientFolder(client);
      }
      return;
    }
    if (slug !== currentClipSlug) openClipFromSlug(slug);
  });

  // ===== IMAGE LIGHTBOX =====
  function openImageModal(src, alt) {
    const overlay = document.getElementById('imgModalOverlay');
    const pic = document.getElementById('imgModalPic');

    pic.src = src;
    pic.alt = alt || '';
    overlay.classList.add('open');
    document.body.classList.add('modal-open');

    const activePage = document.querySelector('.page.active');
    if (activePage) activePage.style.overflow = 'hidden';
  }

  function closeImageModal() {
    const overlay = document.getElementById('imgModalOverlay');
    const pic = document.getElementById('imgModalPic');
    overlay.classList.remove('open');
    pic.src = '';
    overlay.classList.remove('is-carousel');
    carouselSlides = [];
    document.body.classList.remove('modal-open');

    const activePage = document.querySelector('.page.active');
    if (activePage) activePage.style.overflow = '';

    document.dispatchEvent(new Event('modalClosed'));
  }

  // Închide cu Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeVideoModal();
      closeImageModal();
    }
  });

  // Iniţializare event listeners pe modal – după ce DOM-ul e complet
  document.addEventListener('DOMContentLoaded', function() {
    const overlay = document.getElementById('videoModalOverlay');
    const closeBtn = document.getElementById('videoModalClose');

    // Click pe fundal = închide
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closeVideoModal();
    });

    // Buton X
    closeBtn.addEventListener('click', closeVideoModal);

    // Buton share (nu trebuie să închidă modalul odată cu clickul pe overlay)
    const shareBtn = document.getElementById('videoModalShare');
    if (shareBtn) {
      shareBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        shareCurrentClip();
      });
    }

    // Blochează scroll complet – wheel + touch
    overlay.addEventListener('wheel', function(e) {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });

    overlay.addEventListener('touchmove', function(e) {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });

    // ─── Lightbox imagine ───
    const imgOverlay = document.getElementById('imgModalOverlay');
    const imgCloseBtn = document.getElementById('imgModalClose');

    imgOverlay.addEventListener('click', function(e) {
      if (e.target === imgOverlay) closeImageModal();
    });

    imgCloseBtn.addEventListener('click', closeImageModal);

    imgOverlay.addEventListener('wheel', function(e) {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });

    imgOverlay.addEventListener('touchmove', function(e) {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });
  });


  (function() {
    const cards = document.querySelectorAll('.testi-card');
    if (!cards.length) return;

    // Observer fara root restrictiv – functioneaza chiar dupa modal
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('testi-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null, // viewport global, nu containerul paginii
      threshold: 0.05,
      rootMargin: '0px 0px 0px 0px'
    });

    cards.forEach(card => observer.observe(card));

    // Fallback: dupa ce se inchide modalul, re-verifica cardurile vizibile
    document.addEventListener('modalClosed', function() {
      cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          card.classList.add('testi-visible');
        }
      });
    });
  })();


  // POPUP AUDIT GRATUIT
  (function() {
    var DELAY_MS   = 45000;              // cat asteptam inainte sa-l aratam
    var SNOOZE_KEY = 'usl_audit_popup';
    var SNOOZE_MS  = 7 * 24 * 60 * 60 * 1000;   // 7 zile

    // Fara asta, popup-ul reapare la fiecare intrare pe site si la fiecare
    // pagina deschisa direct — inclusiv pentru cine tocmai l-a inchis.
    function snoozed() {
      try {
        var t = parseInt(localStorage.getItem(SNOOZE_KEY), 10);
        return t && (Date.now() - t) < SNOOZE_MS;
      } catch (e) { return false; }
    }
    function snooze() {
      try { localStorage.setItem(SNOOZE_KEY, String(Date.now())); } catch (e) {}
    }

    function initAuditPopup() {
      var backdrop = document.getElementById('nlBackdrop');
      var closeBtn = document.getElementById('nlClose');
      var cta      = document.getElementById('nlCta');

      if (!backdrop || !closeBtn || !cta) {
        console.warn('Popup audit: elemente lipsa');
        return;
      }
      if (snoozed()) return;

      function openPopup() {
        backdrop.style.display = 'flex';
        backdrop.style.opacity = '0';
        setTimeout(function() { backdrop.style.opacity = '1'; }, 10);
      }
      function closePopup() {
        snooze();
        backdrop.style.opacity = '0';
        setTimeout(function() { backdrop.style.display = 'none'; }, 300);
      }

      var timer = setTimeout(openPopup, DELAY_MS);

      closeBtn.addEventListener('click', closePopup);
      backdrop.addEventListener('click', function(e) {
        if (e.target === backdrop) closePopup();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && backdrop.style.display === 'flex') closePopup();
      });

      // Cine a dat click pe ofertă nu mai are de ce s-o revada.
      cta.addEventListener('click', function() { snooze(); });

      // Daca userul e deja in drum spre formular, nu-i mai taiem calea.
      if (window.location.pathname.indexOf('/formular') === 0) {
        clearTimeout(timer);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAuditPopup);
    } else {
      initAuditPopup();
    }
  })();

  // ===== NAVBAR STICKY =====
  // Pe desktop nu scrollează fereastra, ci containerul .page (position:absolute
  // + overflow-y:auto), așa că ascultăm și scroll-ul din faza de captură — doar
  // așa prindem evenimentul, el nu urcă până la window. Citirea poziției se
  // face o singură dată pe cadru, prin requestAnimationFrame.
  // Pe telefon pragul e mai mic: sticla se îngroașă înainte să ajungă textul
  // sub logo.
  var SCROLLED_AT = 50;

  function navScrollTop() {
    var active = document.querySelector('.page.active');
    var inner = (!isMobileNav() && active) ? active.scrollTop : 0;
    return Math.max(window.pageYOffset || 0, inner);
  }

  function syncNavScrolled() {
    var navEl = document.querySelector('nav');
    if (!navEl) return;
    navEl.classList.toggle('is-scrolled', navScrollTop() > (isMobileNav() ? 24 : SCROLLED_AT));
    // Bara e transparentă: pe tema deschisă, peste banda cu clienți și footer
    // (negre) textele ei trebuie să fie albe.
    var y = navEl.offsetHeight / 2;
    navEl.classList.toggle('pe-negru', [].some.call(document.querySelectorAll('.clients-strip, .page-footer'), function (z) {
      var pg = z.closest('.page');
      if (!isMobileNav() && pg && !pg.classList.contains('active')) return false;
      var r = z.getBoundingClientRect();
      return r.height > 0 && r.top <= y && r.bottom >= y;
    }));
  }

  (function stickyNav() {
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        syncNavScrolled();
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, true);
    syncNavScrolled();
  })();

  // ===== BARA DE STICLĂ LICHIDĂ (vezi styles.css; picătura și refracția doar pe calculator) =====
  (function sticlaLichida() {
    var nav = document.querySelector('nav');
    var lista = nav && nav.querySelector('.nav-links');
    if (!lista) return;

    // Picătura: stă pe pagina curentă, alunecă la linkul de sub mouse și se
    // lungește pe drum. Marginea dinspre țintă pleacă prima, cealaltă o ajunge.
    var pic = document.createElement('li');
    pic.className = 'nav-picatura';
    pic.setAttribute('aria-hidden', 'true');
    lista.appendChild(pic);
    nav.classList.add('cu-picatura');
    var acum = null, miscare = null;
    var bland = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function mergi(link, direct) {
      if (isMobileNav()) return;
      if (!link) { pic.style.opacity = '0'; acum = null; return; }
      var li = link.parentElement;
      var la = { x: li.offsetLeft, w: li.offsetWidth };
      if (acum && la.x === acum.x && la.w === acum.w) return;
      var de = acum;
      if (de && miscare) {               // întreruptă pe drum: pornește de unde e
        var r = pic.getBoundingClientRect();
        de = { x: r.left - lista.getBoundingClientRect().left, w: r.width };
        miscare.cancel();
      }
      acum = la;
      pic.style.opacity = '1';
      pic.style.transform = 'translateX(' + la.x + 'px)';
      pic.style.width = la.w + 'px';
      if (!de || direct || bland || !pic.animate) return;
      var st = Math.min(de.x, la.x), dr = Math.max(de.x + de.w, la.x + la.w);
      var spre = la.x > de.x ? 1 : -1;
      var intins = (dr - st) * 0.82;
      miscare = pic.animate([
        { transform: 'translateX(' + de.x + 'px) scaleY(1)', width: de.w + 'px' },
        { transform: 'translateX(' + (spre > 0 ? dr - intins : st) + 'px) scaleY(0.8)', width: intins + 'px', offset: 0.4 },
        { transform: 'translateX(' + (la.x + spre * 4) + 'px) scaleY(1.06)', width: la.w + 'px', offset: 0.78 },
        { transform: 'translateX(' + la.x + 'px) scaleY(1)', width: la.w + 'px' }
      ], { duration: 620, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      miscare.onfinish = function () { miscare = null; };
    }
    function acasa(direct) { mergi(lista.querySelector('a.active'), direct); }

    lista.addEventListener('pointerover', function (e) {
      var a = e.target.closest('a');
      if (a && e.pointerType === 'mouse') mergi(a);
    });
    lista.addEventListener('pointerleave', function () { acasa(); });
    lista.addEventListener('focusin', function (e) { mergi(e.target.closest('a')); });
    lista.addEventListener('focusout', function () { acasa(); });
    new MutationObserver(function () { if (!lista.matches(':hover')) acasa(); })
      .observe(lista, { subtree: true, attributes: true, attributeFilter: ['class'] });
    acasa(true);

    // Refracția: harta de deplasare împinge spre interior ce se vede prin
    // marginea capsulei. Se redesenează doar când bara își schimbă mărimea.
    var chromium = !!(navigator.userAgentData && navigator.userAgentData.brands.some(function (b) { return b.brand === 'Chromium'; }));
    var img = null, marime = '';
    function harta() {
      if (!chromium || isMobileNav()) return;
      var st = getComputedStyle(nav, '::before');
      var W = Math.round(parseFloat(st.width)), H = Math.round(parseFloat(st.height));
      if (!(W > 40 && H > 20) || marime === W + 'x' + H) return;
      marime = W + 'x' + H;
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var cx = c.getContext('2d'), im = cx.createImageData(W, H), d = im.data;
      var R = H / 2, banda = R * 0.7;
      for (var y = 0, i = 0; y < H; y++) for (var x = 0; x < W; x++, i += 4) {
        var px = x + 0.5, py = y + 0.5;
        var vx = px - Math.min(Math.max(px, R), W - R), vy = py - R;
        var l = Math.sqrt(vx * vx + vy * vy) || 1;
        var t = Math.max(0, 1 - Math.max(0, R - l) / banda);
        t = t * t;
        d[i] = 128 - vx / l * t * 127;
        d[i + 1] = 128 - vy / l * t * 127;
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      if (!img) {
        var cutie = document.createElement('div');
        cutie.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        cutie.setAttribute('aria-hidden', 'true');
        cutie.innerHTML = '<svg width="0" height="0"><filter id="sticla" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
          '<feImage x="0" y="0" preserveAspectRatio="none" result="h"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="h" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
        document.body.appendChild(cutie);
        img = cutie.querySelector('feImage');
      }
      img.setAttribute('width', W);
      img.setAttribute('height', H);
      img.setAttribute('href', c.toDataURL());
      nav.classList.add('lichid');
    }
    var ceas = 0;
    function reasaza() {
      if (isMobileNav()) nav.classList.remove('lichid');
      else if (img) nav.classList.add('lichid');
      clearTimeout(ceas);
      ceas = setTimeout(function () { harta(); acum = null; acasa(true); }, 140);
    }
    if ('ResizeObserver' in window) new ResizeObserver(reasaza).observe(nav);
    window.addEventListener('resize', reasaza);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reasaza);
    harta();
  })();

  // ===== SCROLL-REVEAL =====
  // Blocurile de conținut intră când ajung în viewport, nu toate odată la
  // deschiderea paginii. IntersectionObserver, nu listener pe scroll; odată
  // intrat, elementul nu se mai ascunde (unobserve).
  //
  // Ce NU intră aici: elementele cu clasa .anim (au deja animația lor la
  // schimbarea paginii) și cardurile de recenzii (au observerul lor).
  var REVEAL_SELECTOR = [
    '.page-label', '.page-h1', '.servicii-sub', '.journey-title-main',
    '.despre-photo-row', '.journey-step', '.value-card', '.cert-card',
    '.despre-cta-strip', '.sv-row', '.sv-step', '.sv-cta',
    '.video-card', '.pkg', '.dovada-card', '.contact-info-card', '.contact-form-card',
    '.rez-kpi', '.rez-chart-card', '.rez-tt', '.rez-step', '.rez-cta',
    '.rez-platform', '.rez-foot', '.rez-steps-title', '.rez-client-head',
    '.stat-item', '.clients-label', '.home-rez-label', '.home-rez-title',
    '.home-rez-sub', '.home-rez-stat', '.home-rez-from', '.home-rez-btns',
    '.home-rez-chart', '.testimoniale-label', '.testi-cta-row',
    '.sv-note', '.sv-h2', '.faq-item', '.next-page-btn',
    '.client-folder', '.footer-brand', '.footer-col', '.footer-bottom'
  ].join(',');

  var REVEAL_STEP_MS = 150;   // decalajul dintre cardurile din același grup
  var REVEAL_MAX_STEPS = 5;   // peste atât, ultimele ar aștepta prea mult

  var revealObserver = null;

  function revealNow(el) {
    el.classList.add('in-view');
    if (revealObserver) revealObserver.unobserve(el);
  }

  // Pe desktop paginile inactive stau una peste alta în același loc: ele au
  // geometrie, deci observerul le-ar raporta ca fiind în viewport și și-ar
  // consuma intrarea pe ascuns. Așa că le lăsăm observate până când pagina
  // lor devine activă.
  function revealAllowed(el) {
    if (isMobileNav()) return true;
    var pg = el.closest('.page');
    return !pg || pg.classList.contains('active');
  }

  function refreshReveals() {
    if (isMobileNav()) return;
    var h = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll('.page.active [data-reveal]:not(.in-view)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) revealNow(el);
    });
    refreshCounters();
  }

  // La fiecare intrare pe o pagină blocurile ei se așază din nou la coborâre.
  // Observarea se reia separat, când panoul de tranziție se ridică: altfel
  // blocurile de sus s-ar așeza cât ecranul e încă acoperit.
  function resetReveals(pageEl) {
    if (!revealObserver || !pageEl) return;
    pageEl.querySelectorAll('[data-reveal].in-view').forEach(function (el) {
      el.classList.remove('in-view');
    });
  }
  function observeReveals(pageEl) {
    if (!revealObserver || !pageEl) return;
    pageEl.querySelectorAll('[data-reveal]:not(.in-view)').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  (function initReveals() {
    var els = [].slice.call(document.querySelectorAll(REVEAL_SELECTOR)).filter(function (el) {
      // Nimic imbricat: dacă un părinte intră animat, copilul vine cu el.
      return !el.classList.contains('anim') &&
             !el.closest('.anim') &&
             !el.parentElement.closest(REVEAL_SELECTOR);
    });
    if (!els.length) return;

    // Decalajul se calculează pe grupuri: cardurile dintr-o grilă intră unul
    // după altul, dar fiecare grilă pornește de la zero. Grup = același
    // părinte și aceeași clasă; altfel un titlu de la finalul paginii ar
    // aștepta după toate blocurile de deasupra lui.
    var seen = new Map();
    els.forEach(function (el) {
      var parent = el.parentElement;
      if (!seen.has(parent)) seen.set(parent, {});
      var group = seen.get(parent);
      var i = group[el.classList[0]] || 0;
      group[el.classList[0]] = i + 1;
      el.setAttribute('data-reveal', '');
      if (i) el.style.animationDelay = Math.min(i, REVEAL_MAX_STEPS) * REVEAL_STEP_MS + 'ms';
    });

    // Mișcarea redusă primește aceeași intrare, dar mai blândă (vezi --mis în CSS).

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (!revealAllowed(entry.target)) return;
        revealNow(entry.target);
      });
    }, { threshold: 0.15 });

    els.forEach(function (el) { revealObserver.observe(el); });

    // După modal layout-ul poate fi altul decât cel văzut de observer.
    document.addEventListener('modalClosed', refreshReveals);
  })();

  // ===== NUMERELE DIN STATISTICI =====
  // "8+" urcă de la 0 când secțiunea intră în viewport. Sufixul stă în
  // <span> separat, deci atingem doar nodul de text dinaintea lui și
  // valoarea din HTML rămâne cea corectă dacă JS-ul nu rulează.
  var COUNT_MS = 2700;
  var counters = [];

  function runCounter(item) {
    if (item.done) return;
    item.done = true;
    if (item.luni) { runLuni(item); return; }
    var t0 = 0;
    function step(now) {
      if (!t0) t0 = now;
      var p = Math.min((now - t0) / COUNT_MS, 1);
      var eased = 1 - Math.pow(1 - p, 3);   // ease-out
      item.node.nodeValue = String(Math.round(item.target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Experiența pleacă de la „1 Lună”, trece prin luni și ajunge la „1+ An”
  // (data-din-luni în HTML). Eticheta își păstrează lățimea finală, ca
  // „Luni de experiență”, mai lung, să nu împingă cifrele de lângă.
  function arataLuna(item, n) {
    item.node.nodeValue = String(n);
    item.lbl.textContent = (n === 1 ? 'Lună' : 'Luni') + ' de experiență';
  }
  function pregatesteLuni(item) {
    item.lbl = item.el.parentElement.querySelector('.stat-lbl');
    item.plus = item.el.querySelector('span');
    item.text = item.lbl.textContent;
    item.lbl.style.cssText = 'display:flex;justify-content:center;white-space:nowrap;width:' + item.lbl.offsetWidth + 'px';
    item.plus.style.visibility = 'hidden';
    arataLuna(item, 1);
  }
  function runLuni(item) {
    var t0 = 0;
    function step(now) {
      if (!t0) t0 = now;
      var p = Math.min((now - t0) / (COUNT_MS + 300), 1);
      if (p < 1) {
        arataLuna(item, 1 + Math.min(10, Math.floor((1 - Math.pow(1 - p, 1.35)) * 11)));
        requestAnimationFrame(step);
        return;
      }
      item.node.nodeValue = String(item.target);
      item.lbl.textContent = item.text;
      item.lbl.style.cssText = '';
      item.plus.style.visibility = '';
      if (item.el.animate) item.el.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
        { duration: 600, easing: 'cubic-bezier(0.22,1,0.36,1)' });
    }
    requestAnimationFrame(step);
  }

  function refreshCounters() {
    var h = window.innerHeight || document.documentElement.clientHeight;
    counters.forEach(function (item) {
      if (item.done) return;
      if (!revealAllowed(item.el)) return;
      var r = item.el.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) runCounter(item);
    });
  }

  // ===== EXPERIENȚĂ CARE SE ACTUALIZEAZĂ SINGURĂ =====
  // Lunile se numără de la data din data-experienta-de-la, la fiecare
  // vizită. Sub un an scrie „Luni de experiență”, de la 12 luni trece pe ani
  // („1+ An”, „2+ Ani”). Rulează înainte de contoare, ca animația să urce
  // până la cifra corectă.
  document.querySelectorAll('[data-experienta-de-la]').forEach(function (box) {
    var p = box.getAttribute('data-experienta-de-la').split('-');
    var azi = new Date();
    var luni = (azi.getFullYear() - +p[0]) * 12 + (azi.getMonth() + 1 - +p[1]);
    if (azi.getDate() < +(p[2] || 1)) luni--;
    if (!(luni > 0)) return;
    var num = box.querySelector('.stat-num');
    var lbl = box.querySelector('.stat-lbl');
    if (!num || !num.firstChild || num.firstChild.nodeType !== 3) return;
    if (luni < 12) {
      num.firstChild.nodeValue = String(luni);
      if (lbl) lbl.textContent = 'Luni de experiență';
    } else {
      var ani = Math.floor(luni / 12);
      num.firstChild.nodeValue = String(ani);
      if (lbl) lbl.textContent = (ani === 1 ? 'An' : 'Ani') + ' de experiență';
    }
  });

  (function initCounters() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.querySelectorAll('.stat-num').forEach(function (el) {
      var node = el.firstChild;
      if (!node || node.nodeType !== 3) return;
      var target = parseInt(node.nodeValue, 10);
      if (!isFinite(target)) return;
      var item = { el: el, node: node, target: target, done: false,
                   luni: el.parentElement.hasAttribute('data-din-luni') };
      counters.push(item);
      if (item.luni) pregatesteLuni(item);
      else node.nodeValue = '0';
    });
    if (!counters.length) return;

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (!revealAllowed(entry.target)) return;
        var item = counters.filter(function (c) { return c.el === entry.target; })[0];
        if (item) runCounter(item);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (item) { obs.observe(item.el); });
  })();

  // ===== RECENZIE DE LA CLIENT =====
  // Site-ul e static, deci recenzia nu se publică singură: pleacă pe email
  // prin același formular ca restul (Formspree), iar cardul din secțiunea
  // "Ce spun clienții" îl adaugă omul, după ce verifică.
  var revRating = 5;

  function setReviewRating(val) {
    revRating = val;
    document.querySelectorAll('#revStars .rev-star').forEach(function (star) {
      star.classList.toggle('on', Number(star.getAttribute('data-val')) <= val);
    });
  }

  function openReviewModal() {
    var backdrop = document.getElementById('revBackdrop');
    if (!backdrop) return;
    backdrop.classList.add('rev-open');
    document.body.classList.add('modal-open');
    // Pe telefon pagina de sub fereastră nu trebuie să se miște.
    document.body.style.overflow = 'hidden';
    // Pe telefon nu focusăm nimic: ar sări tastatura peste jumătate de
    // fereastră înainte ca omul să apuce să citească ce i se cere.
    var first = document.getElementById('rev-name');
    if (first && !isMobileNav()) setTimeout(function () { first.focus(); }, 60);
  }

  function closeReviewModal() {
    var backdrop = document.getElementById('revBackdrop');
    if (!backdrop || !backdrop.classList.contains('rev-open')) return;
    backdrop.classList.remove('rev-open');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  function resetReviewForm() {
    ['rev-name', 'rev-business', 'rev-email', 'rev-text'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    setReviewRating(5);
    var btn = document.getElementById('revSubmit');
    if (btn) { btn.disabled = false; btn.textContent = 'Trimite recenzia →'; }
    document.getElementById('revFormContent').style.display = '';
    document.getElementById('revSuccess').classList.remove('show');
  }

  async function submitReview() {
    var name = document.getElementById('rev-name').value.trim();
    var business = document.getElementById('rev-business').value.trim();
    var email = document.getElementById('rev-email').value.trim();
    var text = document.getElementById('rev-text').value.trim();
    var gotcha = document.getElementById('revGotcha').value;
    var btn = document.getElementById('revSubmit');

    if (!name) { showError('rev-name', 'Numele este obligatoriu.'); return; }
    if (!text) { showError('rev-text', 'Scrie câteva rânduri despre colaborare.'); return; }
    if (text.length < 20) { showError('rev-text', 'Mai spune-mi câteva cuvinte (minim 20 de caractere).'); return; }

    btn.disabled = true;
    btn.textContent = 'Se trimite...';

    // Dacă un bot a completat capcana, ne prefacem că am trimis și nu
    // chemăm nimic — omul real nu vede diferența, botul nu ajunge în inbox.
    if (!gotcha) {
      try {
        await fetch('https://formspree.io/f/xlgyglbo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            tip: 'Recenzie site',
            name: name,
            business: business || '—',
            email: email || '—',
            nota: revRating + '/5',
            recenzie: text
          })
        });
      } catch (e) {}
    }

    document.getElementById('revFormContent').style.display = 'none';
    document.getElementById('revSuccess').classList.add('show');
    setTimeout(function () { closeReviewModal(); resetReviewForm(); }, 3400);
  }

  (function initReviewModal() {
    var backdrop = document.getElementById('revBackdrop');
    if (!backdrop) return;

    document.getElementById('revClose').addEventListener('click', closeReviewModal);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeReviewModal();
    });
    document.querySelectorAll('#revStars .rev-star').forEach(function (star) {
      star.addEventListener('click', function () {
        setReviewRating(Number(star.getAttribute('data-val')));
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeReviewModal();
    });
  })();

  // ===== BANDA DE CLIENȚI — pauză cât timp nu se vede =====
  // Marchează banda ca inactivă când iese din ecran; CSS-ul oprește
  // animația, ca banda să nu ruleze și la trei ecrane distanță.
  (function idleClientsMarquee() {
    var strip = document.querySelector('.clients-strip');
    if (!strip || !window.IntersectionObserver) return;

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        strip.classList.toggle('is-idle', !entry.isIntersecting);
      });
    }, { rootMargin: '100px 0px' }).observe(strip);
  })();

// Meniul de sus și footerul: săritura scurtă la click (styles.css, .nav-sare).
document.querySelectorAll('.nav-links a, .footer-links a, .footer-social, .footer-cta, .footer-logo').forEach(function (a) {
  a.addEventListener('click', function () {
    a.classList.remove('nav-sare');
    void a.offsetWidth; // repornește animația la click-uri repetate
    a.classList.add('nav-sare');
  });
  a.addEventListener('animationend', function () { a.classList.remove('nav-sare'); });
});

// Întrebări frecvente: rămâne deschisă doar ultima întrebare apăsată.
// Cea de deasupra se strânge, deci corectăm scroll-ul cu cât s-a mutat titlul
// apăsat, ca el să rămână sub deget. Pe desktop derulează .page, nu fereastra.
document.querySelectorAll('.faq-item summary').forEach(function (titlu) {
  titlu.addEventListener('click', function () {
    var item = titlu.parentElement;
    if (item.open) return; // se închide chiar ea
    var inainte = titlu.getBoundingClientRect().top;
    item.parentElement.querySelectorAll('.faq-item[open]').forEach(function (alta) { alta.open = false; });
    var mutat = titlu.getBoundingClientRect().top - inainte;
    if (!mutat) return;
    var page = titlu.closest('.page');
    var cutie = page && page.scrollHeight > page.clientHeight + 1 && getComputedStyle(page).overflowY !== 'visible'
      ? page : window;
    cutie.scrollBy({ top: mutat, behavior: 'instant' });
  });
});
