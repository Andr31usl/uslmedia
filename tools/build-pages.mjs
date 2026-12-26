/*
 * /colaboram/ si /colaboram-custom/ NU sunt in lista: sunt pagini statice de
 * redirectare catre /formular/, scrise manual. Nu le regenera de aici.
 */

/**
 * Generează paginile pe secțiuni din index.html.
 *
 * index.html este singura sursă de adevăr pentru markup, CSS și JS. Fișierele
 * din /despre/, /servicii/ etc. sunt copii ale lui, cu <head>-ul rescris și cu
 * secțiunea corespunzătoare marcată ca activă, ca URL-ul să fie corect servit
 * și fără JavaScript. După orice modificare în index.html, rulează:
 *
 *     node tools/build-pages.mjs
 *
 * și comite fișierele regenerate.
 */

// Folderele de clienți din Portofoliu se regenerează întâi, ca paginile să le copieze.
import './build-portofoliu.mjs';
import { sectiuniStudii } from './studii-de-caz.mjs';
import { paginaRecenzii } from './recenzii.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://www.uslmedia.ro';

/** Secțiunile care primesc URL propriu. `id` este id-ul din DOM, fără "page-". */
const SECTIONS = [
  {
    id: 'despre',
    slug: 'despre',
    navId: 'nav-despre',
    breadcrumb: 'Despre',
    title: 'Andrei Ușurelu, videograf în București | Despre USL Media',
    description:
      'Cine e în spatele USL Media: Ușurelu Radu Andrei, videograf și specialist marketing digital din București. Certificat HubSpot Academy în digital marketing.'
  },
  {
    id: 'servicii',
    slug: 'servicii',
    navId: 'nav-servicii',
    breadcrumb: 'Servicii',
    title: 'Servicii Marketing Digital & Producție Video București | USL Media',
    description:
      'Filmare la locația ta în București, editare, Reels, TikTok și carusele, plan de postare lunar, site de prezentare și reclame pe Facebook și Instagram.'
  },
  {
    id: 'portofoliu',
    slug: 'portofoliu',
    navId: 'nav-portofoliu',
    breadcrumb: 'Portofoliu',
    title: 'Portofoliu Video & Campanii | USL Media București',
    description:
      'Proiecte video realizate de USL Media pentru branduri, restaurante și afaceri din București: filmare cinematică, Reels, TikTok și conținut pentru social media.'
  },
  {
    id: 'rezultate',
    slug: 'rezultate',
    navId: 'nav-rezultate',
    breadcrumb: 'Rezultate',
    title: 'Rezultate Social Media: La Paninoteca, Corks, La Rosa, Herța | USL Media',
    description:
      'Cifre reale pe patru clienți: La Paninoteca (26.860 de vizualizări în 20 de zile), Corks Cozy Bar (33.346 în 18 zile), Herța Bio Apicole (28.721) și La Rosa (24.154).'
  },
  {
    id: 'preturi',
    slug: 'pachete',
    navId: 'nav-preturi',
    breadcrumb: 'Pachete & Prețuri',
    title: 'Pachete & Prețuri Marketing Video București | USL Media',
    description:
      'Cât costă conținutul video lunar în București: Start 300 € (8 videouri, 4 carusele), Standard 450 € (12 videouri, 6 carusele), Plus 700 € (20 videouri, 10 carusele) sau ofertă personalizată.'
  },
  {
    // Sursa e în tools/pagini/, nu în index.html: e un ghid de citit separat,
    // fără loc în meniul principal (se ajunge din footer și din întrebări).
    id: 'drepturi',
    slug: 'drepturi-de-autor',
    partial: 'tools/pagini/drepturi-de-autor.html',
    navId: null,
    breadcrumb: 'Drepturi de autor',
    title: 'Cum lucrăm pe drepturi de autor: contract și plată | USL Media',
    description:
      'Ghid pentru firme: ce drepturi primești asupra clipurilor, cum se face plata, cât este impozitul și ce are de făcut contabilul tău la un contract de cesiune.'
  },
  {
    id: 'contact',
    slug: 'contact',
    navId: null,
    breadcrumb: 'Contact',
    title: 'Contact | USL Media — Conținut video București',
    description:
      'Contactează USL Media pentru conținut video în București. Telefon 0771 300 127, email contact@uslmedia.ro.'
  },
  // Toate recenziile (tools/recenzii.mjs).
  paginaRecenzii,
  // Câte o pagină pe client, la /rezultate/<client>/ (tools/studii-de-caz.mjs).
  ...sectiuniStudii
];

/**
 * GitHub Pages servește /assets/ cu un cache de zece minute, iar în fața lui
 * mai stă și CDN-ul. Fără o versiune în URL, un vizitator care a deschis
 * site-ul înainte de ultima modificare primește foaia de stil veche până îi
 * expiră cache-ul — și niciun refresh din browser nu ajută, pentru că nu
 * cache-ul lui e problema.
 *
 * Versiunea se calculează din conținutul fișierelor, deci se schimbă singură
 * exact când se schimbă ele și rămâne aceeași dacă nu s-a atins nimic.
 */
function assetVersion(...files) {
  const hash = createHash('sha256');
  for (const file of files) hash.update(readFileSync(join(ROOT, file)));
  return hash.digest('hex').slice(0, 8);
}

/** Înlocuiește exact o apariție; aruncă dacă tiparul nu mai există în sursă. */
function replaceOnce(html, pattern, replacement, label) {
  const matches = html.match(pattern);
  if (!matches) {
    throw new Error(
      `build-pages: tiparul "${label}" nu mai există în index.html. ` +
      `Actualizează tools/build-pages.mjs înainte de a regenera paginile.`
    );
  }
  return html.replace(pattern, replacement);
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/**
 * Fiecare subpagina pastreaza doar sectiunea ei.
 *
 * Cat timp toate sectiunile stateau in fiecare fisier, /despre/ si /servicii/
 * trimiteau catre Google exact acelasi HTML, deci nu avea cum sa le deosebeasca:
 * in Search Console cinci pagini stateau la "Descoperita - nu este indexata",
 * si fara pagini distincte nu apar nici sitelinks in rezultate.
 *
 * index.html ramane intreg: e pagina de start, e cea deja indexata si acolo
 * scroll-ul continuu de pe telefon are sens.
 */
function keepOnlySection(html, id) {
  const START = /^  <div class="page(?: active)?" id="page-([\w-]+)">$/gm;
  const wrapperEnd = html.indexOf('\n</div>\n\n<script src="/assets/app.js');
  if (wrapperEnd < 0) {
    throw new Error('build-pages: nu mai gasesc sfarsitul lui .page-wrapper in index.html.');
  }

  const starts = [];
  let m;
  while ((m = START.exec(html)) !== null) starts.push({ id: m[1], at: m.index });
  if (!starts.some((s) => s.id === id)) {
    throw new Error(`build-pages: sectiunea page-${id} nu exista in index.html.`);
  }

  let out = '';
  let cursor = 0;
  starts.forEach((s, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].at : wrapperEnd + 1;
    if (s.id === id) return;
    out += html.slice(cursor, s.at);
    cursor = end;
  });
  return out + html.slice(cursor);
}

/** Adaugă o secțiune care nu e în index.html, cu footerul luat de acolo. */
function addPartial(html, section) {
  const from = html.indexOf('<div class="page" id="page-preturi">');
  const footer = html.indexOf('    <div class="page-footer">', from);
  const next = html.indexOf('\n  <div class="page" id="page-', footer);
  const end = html.indexOf('\n</div>\n\n<script src="/assets/app.js');
  if (from < 0 || footer < 0 || next < 0 || end < 0) {
    throw new Error('build-pages: nu mai găsesc footerul paginii Pachete în index.html.');
  }
  return html.slice(0, end + 1) + section + html.slice(footer, next).trimEnd() + html.slice(end);
}

/** Pune (sau actualizează) ?v=… pe foaia de stil și pe scripturile comune. */
function versionAssets(html, version) {
  html = replaceOnce(
    html,
    /href="\/assets\/styles\.css(\?v=[^"]*)?"/,
    `href="/assets/styles.css?v=${version}"`,
    'link către styles.css'
  );
  html = replaceOnce(
    html,
    /src="\/assets\/app\.js(\?v=[^"]*)?"/,
    `src="/assets/app.js?v=${version}"`,
    'script app.js'
  );
  html = replaceOnce(
    html,
    /src="\/assets\/rezultate\.js(\?v=[^"]*)?"/,
    `src="/assets/rezultate.js?v=${version}"`,
    'script rezultate.js'
  );
  html = replaceOnce(
    html,
    /src="\/assets\/tema\.js(\?v=[^"]*)?"/,
    `src="/assets/tema.js?v=${version}"`,
    'script tema.js'
  );
  return replaceOnce(
    html,
    /src="\/assets\/zapada\.js(\?v=[^"]*)?"/,
    `src="/assets/zapada.js?v=${version}"`,
    'script zapada.js'
  );
}

/* index.html e sursa pentru toate celelalte pagini, deci primește versiunea
   întâi și se rescrie pe disc — altfel doar paginile generate ar fi corecte. */
const version = assetVersion('assets/styles.css', 'assets/app.js', 'assets/rezultate.js', 'assets/zapada.js', 'assets/tema.js');
const src = versionAssets(readFileSync(join(ROOT, 'index.html'), 'utf8'), version);
writeFileSync(join(ROOT, 'index.html'), src);

function buildPage(section) {
  const url = `${ORIGIN}/${section.slug}/`;
  const title = escapeAttr(section.title);
  const description = escapeAttr(section.description);
  const markup = section.markup
    ? section.markup(src)
    : section.partial && readFileSync(join(ROOT, section.partial), 'utf8').replace(/\r\n/g, '\n');
  let html = markup ? addPartial(src, markup) : src;

  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, '<title>');

  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${description}">`,
    'meta description'
  );

  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${url}">`,
    'canonical'
  );

  html = replaceOnce(
    html,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${title}">`,
    'og:title'
  );
  html = replaceOnce(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${description}">`,
    'og:description'
  );
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${url}">`,
    'og:url'
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${title}">`,
    'twitter:title'
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${description}">`,
    'twitter:description'
  );

  if (section.noindex) {
    html = replaceOnce(
      html,
      /<meta name="robots" content="[^"]*">/,
      '<meta name="robots" content="noindex, follow">',
      'meta robots'
    );
  }

  // Breadcrumb, ca Google să afișeze ierarhia în rezultate.
  const breadcrumb = `
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Acasă", "item": "${ORIGIN}/" },
${section.parinte ? `        { "@type": "ListItem", "position": 2, "name": ${JSON.stringify(section.parinte.name)}, "item": "${section.parinte.item}" },
        { "@type": "ListItem", "position": 3,` : `        { "@type": "ListItem", "position": 2,`} "name": ${JSON.stringify(section.breadcrumb)}, "item": "${url}" }
      ]
    }
    </script>${section.schema ? `
    <script type="application/ld+json">
${JSON.stringify(typeof section.schema === 'function' ? section.schema(src) : section.schema, null, 2)}
    </script>` : ''}
`;
  html = replaceOnce(html, /(\r?\n\s*<\/head>)/, `${breadcrumb}$1`, '</head>');

  // Secțiunea corectă devine cea activă, ca pagina să fie corectă fără JS.
  html = replaceOnce(
    html,
    /<div class="page active" id="page-home">/,
    '<div class="page" id="page-home">',
    'page-home active'
  );
  html = replaceOnce(
    html,
    new RegExp(`<div class="page" id="page-${section.id}">`),
    `<div class="page active" id="page-${section.id}">`,
    `page-${section.id}`
  );

  html = keepOnlySection(html, section.id);

  // Fără Home, subpagina rămâne fără h1: titlul secțiunii îi ia locul.
  if (!/<h1[\s>]/.test(html)) {
    html = html.replace(/<h2( class="page-h1[^>]*>[\s\S]*?)<\/h2>/, '<h1$1</h1>');
  }

  // Schema FAQPage se citește din întrebările vizibile, deci nu poate să difere de ele.
  const strip = (t) => t.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
  const faq = [...html.matchAll(/<h3 class="faq-q">([\s\S]*?)<\/h3>[\s\S]*?<p class="faq-a">([\s\S]*?)<\/p>/g)];
  if (faq.length) {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(([, q, a]) => ({
        '@type': 'Question',
        name: strip(q),
        acceptedAnswer: { '@type': 'Answer', text: strip(a) }
      }))
    };
    html = html.replace('</head>', () => `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>\n</head>`);
  }

  // Link-ul de meniu marcat ca activ trebuie să corespundă secțiunii.
  html = replaceOnce(
    html,
    /(id="nav-home") class="active"/,
    '$1',
    'nav-home active'
  );
  if (section.navId) {
    html = replaceOnce(
      html,
      new RegExp(`(id="${section.navId}")`),
      '$1 class="active"',
      section.navId
    );
  }

  return html;
}

let count = 0;
for (const section of SECTIONS) {
  const dir = join(ROOT, section.slug);
  mkdirSync(dir, { recursive: true });
  // index.html folosește CRLF; păstrăm aceeași convenție în fișierele generate.
  const html = buildPage(section).replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
  writeFileSync(join(dir, 'index.html'), html);
  console.log(`  /${section.slug}/  ${section.title}`);
  count++;
}
console.log(`\nGenerate ${count} pagini din index.html.`);
