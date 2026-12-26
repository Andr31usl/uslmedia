/**
 * Generează folderele de clienți din pagina Portofoliu.
 *
 * Sursa e tools/portofoliu-clienti.json: categorii + clienți, fiecare cu
 * clipurile și caruselele lui. Scriptul rescrie în index.html tot ce e între
 * <!-- PORTOFOLIU:START --> și <!-- PORTOFOLIU:END -->. Rulează singur la
 * începutul lui build-pages.mjs, deci e suficient:
 *
 *     node tools/build-portofoliu.mjs   (doar portofoliul)
 *     node tools/build-pages.mjs        (portofoliul + toate paginile)
 *
 * Ca să adaugi un clip nou unui client:
 *   - clipul (720p, H.264) în  portofoliu site/clienti/<client>/<nume>.mp4
 *   - posterul (un cadru .jpg) în  assets/postere/clienti/<client>/<nume>.jpg
 *   - în JSON, la client:  { "slug": "<client>-<nume>", "titlu": "..." }
 * Clipurile mai vechi, care stau direct în /portofoliu site/, au "src" și
 * "poster" scrise explicit, ca linkurile #clip=... deja trimise să meargă.
 *
 * Caruselele: slide-urile JPG în assets/portofoliu/<client>/<id>-1.jpg, -2…;
 * scriptul le numără singur de pe disc.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const data = JSON.parse(readFileSync(join(ROOT, 'tools/portofoliu-clienti.json'), 'utf8'));

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsStr = (s) => esc(String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
const diskPath = (url) => join(ROOT, decodeURIComponent(url));

const catName = Object.fromEntries(data.categorii.map((c) => [c.id, c.nume]));

function clipPaths(client, clip) {
  const short = clip.slug.startsWith(client.id + '-') ? clip.slug.slice(client.id.length + 1) : clip.slug;
  const src = clip.src || `/portofoliu%20site/clienti/${client.id}/${short}.mp4`;
  const poster = clip.poster || `/assets/postere/clienti/${client.id}/${short}.jpg`;
  for (const p of [src, poster]) {
    if (!existsSync(diskPath(p))) throw new Error(`build-portofoliu: lipsește ${p} (${client.id})`);
  }
  return { src, poster };
}

function carouselSlides(client, car) {
  const slides = [];
  for (let i = 1; ; i++) {
    const url = `/assets/portofoliu/${client.id}/${car.id}-${i}.jpg`;
    if (!existsSync(diskPath(url))) break;
    slides.push(url);
  }
  if (!slides.length) throw new Error(`build-portofoliu: caruselul ${client.id}/${car.id} nu are slide-uri`);
  return slides;
}

function plural(n, one, many) {
  return n === 1 ? `1 ${one}` : `${n} ${many}`;
}

function countLabel(client) {
  const parts = [plural(client.clipuri.length, 'clip', 'clipuri')];
  if (client.carusele?.length) parts.push(plural(client.carusele.length, 'carusel', 'carusele'));
  return parts.join(' · ');
}

function logoBadge(client, cls) {
  const initials = client.nume.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const img = client.logo
    ? `<img src="${esc(client.logo)}" alt="" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false">` +
      `<span hidden>${esc(initials)}</span>`
    : `<span>${esc(initials)}</span>`;
  return `<span class="${cls}">${img}</span>`;
}

function folderCard(client) {
  // Primele trei postere ies din folder ca niște foi, ca să se vadă dintr-o
  // privire ce fel de conținut e înăuntru.
  const sheets = client.clipuri.slice(0, 3).map((c) => clipPaths(client, c).poster);
  const sheetsHtml = sheets
    .map((p, i) => `<img class="client-folder-sheet s${i + 1}" src="${esc(p)}" alt="" loading="lazy" decoding="async">`)
    .join('');
  return `        <button type="button" class="client-folder" data-cat="${client.cat}" data-client="${client.id}" onclick="openClientFolder('${client.id}')" aria-label="Deschide folderul ${esc(client.nume)}">
          <span class="client-folder-back"></span>
          <span class="client-folder-sheets">${sheetsHtml}</span>
          <span class="client-folder-front">
            ${logoBadge(client, 'client-folder-logo')}
            <span class="client-folder-text">
              <span class="client-folder-name">${esc(client.nume)}</span>
              <span class="client-folder-meta">${esc(countLabel(client))}</span>
            </span>
          </span>
        </button>`;
}

export function videoCard(client, clip) {
  const { src, poster } = clipPaths(client, clip);
  const title = `${clip.titlu}`;
  return `            <div class="video-card" data-cat="${client.cat}" data-clip="${esc(clip.slug)}" onclick="openVideoModal('${jsStr(src)}', '${jsStr(client.nume + ' · ' + title)}', '${jsStr(clip.slug)}')">
              <div class="video-wrap">
                <video preload="none" playsinline poster="${esc(poster)}">
                  <source src="${esc(src)}" type="video/mp4">
                </video>
                <div class="video-play-btn">
                  <svg viewBox="0 0 24 24" fill="white" width="28" height="28"><polygon points="6,4 20,12 6,20"/></svg>
                </div>
              </div>
              <div class="video-info">
                <p class="video-title">${esc(title)}</p>
                <p class="video-tag">${esc(client.nume)}</p>
              </div>
            </div>`;
}

function carouselCard(client, car) {
  const slides = carouselSlides(client, car);
  return `            <button type="button" class="carousel-card" data-slides="${esc(slides.join('|'))}" onclick="openCarousel(this)" aria-label="Deschide caruselul ${esc(car.titlu)}">
              <span class="carousel-card-img"><img src="${esc(slides[0])}" alt="${esc(client.nume + ' — carusel: ' + car.titlu)}" loading="lazy" decoding="async"><span class="carousel-card-count">${slides.length} slide-uri</span></span>
              <span class="carousel-card-title">${esc(car.titlu)}</span>
            </button>`;
}

function detail(client) {
  const link = client.link
    ? `\n              <a class="client-detail-link" href="${esc(client.link.href)}"${client.link.page ? ` onclick="navigateTo('${client.link.page}'); return false;"` : ''}>${esc(client.link.text)} →</a>`
    : '';
  const carousels = client.carusele?.length
    ? `
          <h3 class="client-detail-sub">Carusele</h3>
          <div class="carousel-grid">
${client.carusele.map((c) => carouselCard(client, c)).join('\n')}
          </div>`
    : '';
  return `        <section class="client-detail" id="client-${client.id}" data-client="${client.id}" hidden aria-labelledby="client-${client.id}-title">
          <button type="button" class="back-btn client-detail-back" onclick="closeClientFolder()"><svg viewBox="0 0 16 16"><polyline points="10,3 5,8 10,13"/></svg> Toți clienții</button>
          <div class="client-detail-head">
            ${logoBadge(client, 'client-detail-logo')}
            <div>
              <p class="client-detail-cat">${esc(catName[client.cat])}</p>
              <h2 class="client-detail-title" id="client-${client.id}-title">${esc(client.nume)}</h2>
              <p class="client-detail-desc">${esc(client.descriere)}</p>${link}
            </div>
          </div>
          <h3 class="client-detail-sub">Clipuri</h3>
          <div class="video-grid">
${client.clipuri.map((c) => videoCard(client, c)).join('\n')}
          </div>${carousels}
        </section>`;
}

function filters() {
  const btn = (id, name, pressed) =>
    `        <button type="button" class="porto-filter" data-filter="${id}" aria-pressed="${pressed}" onclick="filterPortfolio('${id}', this)">${esc(name)} <span class="porto-filter-count" data-count-for="${id}"></span></button>`;
  return [btn('toate', 'Toți clienții', true), ...data.categorii.map((c) => btn(c.id, c.nume, false))].join('\n');
}

for (const c of data.clienti) {
  if (!catName[c.cat]) throw new Error(`build-portofoliu: categoria "${c.cat}" (${c.id}) nu există`);
}

const block = `<!-- PORTOFOLIU:START — generat de tools/build-portofoliu.mjs din tools/portofoliu-clienti.json; nu edita aici -->
      <div class="porto-filters anim anim-4" id="portoFilters" role="group" aria-label="Filtrează clienții pe categorii">
${filters()}
      </div>
      <div class="client-grid" id="clientGrid">
${data.clienti.map(folderCard).join('\n')}
      </div>
      <p class="porto-empty" id="portoEmpty">Nu există proiecte în această categorie deocamdată.</p>
      <div class="client-details">
${data.clienti.map(detail).join('\n')}
      </div>
      <!-- PORTOFOLIU:END -->`;

const file = join(ROOT, 'index.html');
const html = readFileSync(file, 'utf8');
const re = /<!-- PORTOFOLIU:START[\s\S]*?<!-- PORTOFOLIU:END -->/;
if (!re.test(html)) throw new Error('build-portofoliu: nu găsesc markerele PORTOFOLIU în index.html');
writeFileSync(file, html.replace(re, () => block));
console.log(`build-portofoliu: ${data.clienti.length} clienți`);
