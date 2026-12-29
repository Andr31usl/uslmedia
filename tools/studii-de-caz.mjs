/**
 * Studiile de caz: câte o pagină pentru fiecare client cu rezultate, la
 * /rezultate/<client>/. Le folosește build-pages.mjs.
 *
 * Aici stă doar textul. Cardurile cu cifre și graficele se copiază din secțiunea
 * Rezultate din index.html, iar clipurile din tools/portofoliu-clienti.json,
 * deci cifrele nu pot să difere între pagini. Dacă se schimbă cifrele, se
 * schimbă și în textele de mai jos.
 *
 * `card`: cifra, textul și descrierea pozei de pe cardul din „Alte studii de caz”.
 * Poza e assets/postere/studii/<slug>.jpg, 640×640, decupată dintr-un clip al
 * clientului: un om, deasupra subtitrării. La Paninoteca și Corks au sigla în
 * loc de poză (Andrei, 29 dec 2026): al patrulea element din `card`.
 *
 * Reguli: doar cifre care sunt și pe /rezultate/. Fără citate, păreri ale
 * clientului sau efecte asupra vânzărilor pe care nu le avem.
 */
import { data as portofoliu, videoCard } from './build-portofoliu.mjs';

const ORIGIN = 'https://www.uslmedia.ro';
export const PUBLICAT = '2026-12-27';

const PRET = {
  q: 'Cât costă o colaborare lunară?',
  a: 'Pachetele încep de la 300 € pe lună (8 videouri și 4 carusele) și ajung la 700 € pe lună (20 de videouri și 10 carusele). Dacă ai nevoie de altceva, primești o ofertă personalizată în aceeași zi.'
};

const STUDII = [
  {
    slug: 'la-paninoteca',
    card: ['26.860', 'de vizualizări în primele 20 de zile', 'Sigla La Paninoteca', '/assets/clienti/la-paninoteca.png'],
    client: 'La Paninoteca',
    folder: 'la-paninoteca',
    title: 'La Paninoteca: 26.860 de vizualizări în 20 de zile | USL Media',
    description:
      'Studiu de caz: cum a ajuns contul de Instagram al unui sandwich shop din București de la aproape zero la 26.860 de vizualizări în primele 20 de zile.',
    h1: 'La Paninoteca: de la aproape zero la <strong>26.860 de vizualizări</strong>',
    lead: 'La Paninoteca este un sandwich shop din București. Am postat primul clip pe 2 octombrie 2026, iar în 20 de zile contul de Instagram a ajuns la 26.860 de vizualizări și 8.327 de conturi atinse. Reels-urile au adus 97% din ele. Pe TikTok, cele 8 clipuri au trecut de 22.000 de vizualizări.',
    fapte: [
      ['Client', 'La Paninoteca, sandwich shop în București'],
      ['Perioadă', '2 – 22 octombrie 2026, primele 20 de zile'],
      ['Platforme', 'Instagram și TikTok'],
      ['Punct de plecare', 'Aproape zero vizualizări pe Instagram, cont nou pe TikTok'],
      ['Ce am făcut', 'Clipuri filmate la locație și pe stradă, montate vertical pentru ambele platforme']
    ],
    pasi: [
      ['Clipuri filmate la locație', 'Cafeaua, piadinele pregătite pe loc, vitrina și oamenii din spatele tejghelei, cu ceva care te oprește din primele secunde.'],
      ['Oameni reali, pe stradă', 'Am filmat în Piața Universității, cu trecători care gustă și își spun părerea. Formatul acesta a adus cele mai multe vizualizări.'],
      ['Un filmat, două platforme', 'Același material l-am adaptat pentru Instagram și pentru TikTok, unde cele 8 clipuri au trecut de 22.000 de vizualizări.']
    ],
    clipuri: ['paninoteca-provocarea-20-secunde', 'paninoteca-elevii-gusta', 'paninoteca-parerea-clientilor', 'paninoteca-piadina-pregatita'],
    masurat: 'Cifrele de Instagram sunt din Instagram Insights, pe ultimele 30 de zile, citite pe 22 octombrie 2026. Cele de TikTok sunt de pe profil, din 27 decembrie 2026; peste 10.000, TikTok le afișează rotunjit. Arată cât a fost văzut conținutul, nu câte vânzări a adus.',
    intrebari: [
      ['Ce fel de clipuri merg pentru un restaurant sau un sandwich shop?', 'Pentru La Paninoteca au mers cel mai bine clipurile cu oameni reali, filmate pe stradă, cu produsul în mână. Pe TikTok, clipul în care elevii gustă și spun ce cred a ajuns singur la aproape 12.000 de vizualizări.'],
      ['În cât timp se văd rezultatele?', 'La Paninoteca a crescut, pe totalul de 30 de zile, de la 5.999 de vizualizări pe 5 octombrie la 26.860 pe 22 octombrie. Fiecare cont evoluează altfel, așa că nu promit aceeași cifră.']
    ]
  },
  {
    slug: 'corks-cozy-bar',
    card: ['33.346', 'de vizualizări pe TikTok în 18 zile', 'Sigla Corks Cozy Bar', '/assets/clienti/corks.png'],
    client: 'Corks Cozy Bar',
    folder: 'corks',
    bloc: 'corks',
    title: 'Corks Cozy Bar: 33.346 de vizualizări pe TikTok în 18 zile | USL Media',
    description:
      'Studiu de caz: cum au ajuns serile dintr-un bar din București pe TikTok. De la zero la 33.346 de vizualizări în primele 18 zile, pentru Corks Cozy Bar.',
    h1: 'Corks Cozy Bar: <strong>33.346 de vizualizări</strong> pe TikTok în 18 zile',
    lead: 'Corks Cozy Bar este un bar de vinuri din București, cu degustări, muzică live și seri tematice. Pe TikTok nu se vedea nimic din ele. Între 28 noiembrie și 15 decembrie 2026 am postat zilnic pe contul @corks_bts, iar clipurile au strâns 33.346 de vizualizări.',
    fapte: [
      ['Client', 'Corks Cozy Bar, bar de vinuri în București'],
      ['Perioadă', '28 noiembrie – 15 decembrie 2026, primele 18 zile'],
      ['Platformă', 'TikTok, contul @corks_bts'],
      ['Ritm', 'Clipuri noi în fiecare zi'],
      ['Ce am făcut', 'Filmare la evenimentele din bar, montaj și programarea postărilor']
    ],
    pasi: [
      ['Am filmat serile din bar', 'Degustări, muzică live și seri tematice, filmate așa cum se întâmplă, cu atmosfera locului.'],
      ['Din câteva seri, zeci de clipuri', 'Materialul strâns la evenimente l-am împărțit în clipuri scurte, fiecare cu o singură idee.'],
      ['Postare constantă', 'Clipuri noi în fiecare zi, programate din timp. Vizualizările au crescut constant, nu dintr-un singur clip viral.']
    ],
    clipuri: ['restaurant-corks', 'corks-degustare-seara', 'corks-degustare-recap', 'corks-seara-greceasca'],
    masurat: 'Cifrele sunt din TikTok, citite pentru clipurile postate până pe 15 decembrie 2026. Arată cât a fost văzut conținutul, nu câte rezervări a adus.',
    intrebari: [
      ['Câte clipuri se pot face dintr-un eveniment?', 'Depinde de cât durează și de ce se întâmplă. La Corks, câteva seri filmate au ajuns pentru clipuri noi în fiecare zi, timp de 18 zile.'],
      ['E nevoie de un clip viral ca să crească un cont?', 'Nu neapărat. La Corks, cele 33.346 de vizualizări s-au adunat din clipuri postate zilnic, nu dintr-unul singur.']
    ]
  },
  {
    slug: 'la-rosa',
    card: ['×3,9', 'mai multe vizualizări pe lună', 'Femeie în halat alb, cu o cremă La Rosa în mână'],
    client: 'La Rosa',
    folder: 'la-rosa',
    bloc: 'laRosa',
    title: 'La Rosa: de 3,9 ori mai multe vizualizări pe lună | USL Media',
    description:
      'Studiu de caz: La Rosa, cosmetice naturale. 38 de postări pe Instagram și TikTok, 24.154 de vizualizări și de 3,9 ori mai multe pe lună decât înainte.',
    h1: 'La Rosa: de <strong>3,9&nbsp;ori</strong> mai multe vizualizări pe lună',
    lead: 'La Rosa face săpunuri și creme naturale. Între 7 noiembrie și 15 decembrie 2026 am publicat 38 de clipuri și carusele pe Instagram și TikTok. Au strâns 24.154 de vizualizări, iar media lunară a crescut de la 4.795 la 18.580.',
    fapte: [
      ['Client', 'La Rosa Natural Concept, cosmetice naturale'],
      ['Perioadă', '7 noiembrie – 15 decembrie 2026'],
      ['Platforme', 'Instagram și TikTok'],
      ['Punct de plecare', '4.795 de vizualizări pe lună, media din mai până în octombrie'],
      ['Ce am făcut', '38 de postări: clipuri și carusele despre produse']
    ],
    pasi: [
      ['Clipuri cu produsele', 'Săpunurile și cremele, explicate pe scurt în fața camerei, în format vertical și cu subtitrare.'],
      ['Carusele care răspund la întrebări', 'Ce săpun alegi, ce înseamnă saponificare la rece, ce conține fiecare set. Conținut pe care îl poți salva și citi mai târziu.'],
      ['Aceleași produse, două platforme', 'Pe Instagram, media pe postare a crescut de la 324 la 796 de vizualizări. Pe TikTok, de la 683 la 1.008.']
    ],
    clipuri: ['la-rosa-reel-02', 'la-rosa-reel-05', 'la-rosa-reel-08', 'la-rosa-final-cu-poze'],
    masurat: 'Cifrele sunt citite pe 15 – 16 decembrie 2026 și includ doar postările făcute de mine. „Înainte” înseamnă media lunară din mai până în octombrie 2026. Arată cât a fost văzut conținutul, nu câte vânzări a adus.',
    intrebari: [
      ['Ce poate posta un magazin de cosmetice naturale?', 'Pentru La Rosa am combinat clipuri scurte cu produsele și carusele care explică: ce săpun alegi, cum se face saponificarea la rece, ce conține fiecare set.'],
      ['Merită să postezi și pe Instagram, și pe TikTok?', 'Pentru La Rosa, media pe postare a crescut pe ambele: de la 324 la 796 de vizualizări pe Instagram și de la 683 la 1.008 pe TikTok.']
    ]
  },
  {
    slug: 'herta-bio-apicole',
    card: ['28.721', 'de vizualizări cu clipuri despre miere', 'Producătorul Herța arată un borcan cu produse apicole'],
    client: 'Herța Bio Apicole',
    folder: 'herta-bio-apicole',
    bloc: 'herta',
    title: 'Herța Bio Apicole: 28.721 de vizualizări | USL Media',
    description:
      'Studiu de caz: Herța Bio Apicole, producător de miere. 15 clipuri și 15 carusele, 28.721 de vizualizări pe Facebook, YouTube și Instagram.',
    h1: 'Herța Bio Apicole: <strong>28.721 de vizualizări</strong> cu clipuri despre miere',
    lead: 'Herța Bio Apicole produce miere ecologică. Între 9 noiembrie și 16 decembrie 2026 am publicat 15 clipuri și 15 carusele pe Facebook, Instagram și YouTube. Au strâns 28.721 de vizualizări, iar clipul despre mierea falsă a ajuns singur la 6.440.',
    fapte: [
      ['Client', 'Herța Bio Apicole, miere și produse apicole'],
      ['Perioadă', '9 noiembrie – 16 decembrie 2026'],
      ['Platforme', 'Facebook, Instagram și YouTube'],
      ['Materiale', '15 clipuri și 15 carusele'],
      ['Ce am făcut', 'Serie de clipuri cu întrebări despre miere, carusele și programarea lunară a postărilor']
    ],
    pasi: [
      ['Întrebări pe care le are oricine', 'Cum descoperi mierea falsă, de ce se cristalizează, dacă expiră. Fiecare clip răspunde la o singură întrebare.'],
      ['Răspunsuri de la producător', 'Explicațiile vin chiar de la Herța, în fața camerei, iar clipul rămâne scurt, vertical și subtitrat.'],
      ['Aceleași clipuri, trei platforme', 'Cele 15 clipuri au avut 14.552 de vizualizări pe Facebook, 7.247 pe YouTube și 3.855 pe Instagram.']
    ],
    clipuri: ['herta-bio-apicole-miere-falsa', 'herta-bio-apicole-cristalizarea', 'herta-bio-apicole-mierea-expira', 'herta-bio-apicole-plasticul'],
    masurat: 'Cifrele sunt din Meta Business Suite și YouTube Studio, citite pe 15 – 16 decembrie 2026, doar pentru postările făcute de mine. Arată cât a fost văzut conținutul, nu câte vânzări a adus.',
    intrebari: [
      ['Ce clipuri poate face un producător local?', 'Pentru Herța au mers clipurile care răspund la o întrebare. Cel mai văzut, „Cum poți descoperi mierea falsă?”, a strâns 6.440 de vizualizări.'],
      ['Mai merită Facebook?', 'Pentru Herța, da: 14.552 din vizualizările celor 15 clipuri au venit de pe Facebook, mai mult decât de pe YouTube și Instagram la un loc.']
    ]
  }
];

function intre(html, start, end, ce) {
  const from = html.indexOf(start);
  const to = from < 0 ? -1 : html.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`studii-de-caz: nu găsesc ${ce} în index.html`);
  return html.slice(from, to);
}

/** Cardurile cu cifre și graficele clientului, luate din secțiunea Rezultate. */
function cifre(src, s) {
  const rez = src.slice(src.indexOf('id="page-rezultate"'));
  if (!s.bloc) return '      ' + intre(rez, '<h3 class="rez-platform">', '<div class="rez-steps">', 'cifrele La Paninoteca').trimEnd();
  // Problema și rezolvarea vin separat, sus (vezi caz()).
  const bloc = intre(rez, `<div class="rez-client" data-rez-client="${s.bloc}">`, '\n      </div>\n', `cifrele ${s.client}`) + '\n      </div>';
  // Numele și perioada sunt deja în titlul paginii, iar linkul ar duce tot aici.
  return '      ' + bloc
    .replace(/\s*<div class="rez-client-head">[\s\S]*?<\/div>/, '')
    .replace(/\s*<!-- Problema[\s\S]*?<!-- \/rez-caz -->/, '')
    .replace(/\s*<p class="rez-studiu">[\s\S]*?<\/p>/, '');
}

/** Poza de pe card: sigla clientului, dacă e dată, altfel cadrul din clip. */
function pozaCard(x) {
  const [, , alt, sigla] = x.card;
  return sigla
    ? `<span class="studiu-card-poza studiu-card-sigla"><img src="${sigla}" alt="${alt}" loading="lazy" decoding="async"></span>`
    : `<span class="studiu-card-poza"><img src="/assets/postere/studii/${x.slug}.jpg" alt="${alt}" width="640" height="640" loading="lazy" decoding="async"></span>`;
}

/** Blocul Problema / Rezolvarea / înainte și acum, din secțiunea Rezultate. */
function caz(src, s) {
  const bloc = intre(src, `<div class="rez-caz" data-rez-caz="${s.bloc || 'laPaninoteca'}">`, '<!-- /rez-caz -->', `problema ${s.client}`);
  return '      ' + bloc.replace(/<(\/?)h4/g, '<$1h2');
}

function sectiune(src, s) {
  const client = portofoliu.clienti.find((c) => c.id === s.folder);
  const clipuri = s.clipuri.map((slug) => {
    const clip = client.clipuri.find((c) => c.slug === slug);
    if (!clip) throw new Error(`studii-de-caz: clipul ${slug} nu e în portofoliu`);
    return videoCard(client, clip);
  });
  const intrebari = [...s.intrebari, [PRET.q, PRET.a]];
  const altele = STUDII.filter((x) => x !== s);

  return `
  <div class="page" id="page-studiu-${s.slug}">
    <div class="rez-wrap studiu">
      <a class="back-btn" href="/rezultate/"><svg viewBox="0 0 16 16"><polyline points="10,3 5,8 10,13"/></svg> Toate rezultatele</a>

      <div class="rez-header">
        <div class="page-label anim anim-1">Studiu de caz</div>
        <h1 class="page-h1 anim anim-2">${s.h1}</h1>
        <p class="studiu-lead anim anim-3">${s.lead}</p>
      </div>

${caz(src, s)}

      <h2 class="studiu-h2">Cifrele</h2>
${cifre(src, s)}

      <div class="rez-steps">
        <h2 class="studiu-h2">Cum am lucrat</h2>
        <div class="rez-steps-grid">
${s.pasi.map(([t, p], i) => `          <div class="rez-step">
            <span class="rez-step-num">0${i + 1}</span>
            <h3>${t}</h3>
            <p>${p}</p>
          </div>`).join('\n')}
        </div>
      </div>

      <h2 class="studiu-h2">Câteva dintre clipuri</h2>
      <div class="video-grid">
${clipuri.join('\n')}
      </div>
      <p class="rez-studiu"><a class="client-detail-link" href="/portofoliu/#client=${s.folder}">Vezi toate materialele pentru ${s.client} →</a></p>

      <h2 class="studiu-h2">Pe scurt</h2>
      <table class="dda-calcul studiu-fapte">
        <tbody>
${s.fapte.map(([k, v]) => `          <tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('\n')}
        </tbody>
      </table>

      <section class="faq">
        <h2 class="studiu-h2">Întrebări</h2>
        <div class="faq-list">
${intrebari.map(([q, a], i) => `          <details class="faq-item"${i ? '' : ' open'}>
            <summary><h3 class="faq-q">${q}</h3></summary>
            <p class="faq-a">${a}</p>
          </details>`).join('\n')}
        </div>
      </section>

      <p class="studiu-masurat">${s.masurat}</p>

      <div class="rez-cta">
        <p class="rez-cta-text">Vrei și tu așa ceva pentru afacerea ta?</p>
        <a class="btn-primary rez-cta-btn" href="/formular/">Cere ofertă →</a>
      </div>

      <section class="studiu-altele">
        <h2 class="studiu-h2">Alte studii de caz</h2>
        <div class="studiu-carduri">
${altele.map((x) => `          <a class="studiu-card" href="/rezultate/${x.slug}/">
            ${pozaCard(x)}
            <span class="studiu-card-text">
              <span class="studiu-card-client">${x.client}</span>
              <span class="studiu-card-cifra">${x.card[0]}</span>
              <span class="studiu-card-nota">${x.card[1]}</span>
              <span class="studiu-card-link">Vezi cum →</span>
            </span>
          </a>`).join('\n')}
        </div>
        <p class="rez-studiu"><a class="client-detail-link" href="/rezultate/">Toate rezultatele →</a></p>
      </section>
    </div>
`;
}

/** Intrările pentru SECTIONS din build-pages.mjs. */
export const sectiuniStudii = STUDII.map((s) => {
  const url = `${ORIGIN}/rezultate/${s.slug}/`;
  return {
    id: `studiu-${s.slug}`,
    slug: `rezultate/${s.slug}`,
    markup: (src) => sectiune(src, s),
    navId: 'nav-rezultate',
    breadcrumb: s.client,
    parinte: { name: 'Rezultate', item: `${ORIGIN}/rezultate/` },
    title: s.title,
    description: s.description,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: s.h1.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '),
      description: s.description,
      inLanguage: 'ro',
      datePublished: PUBLICAT,
      mainEntityOfPage: url,
      image: `${ORIGIN}/assets/og-image.png`,
      about: { '@type': 'Organization', name: client(s).nume },
      author: { '@type': 'Person', name: 'Andrei Ușurelu', url: `${ORIGIN}/despre/` },
      publisher: { '@id': `${ORIGIN}/#organization` }
    }
  };
});

function client(s) {
  return portofoliu.clienti.find((c) => c.id === s.folder);
}
