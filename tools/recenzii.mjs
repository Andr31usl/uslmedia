/**
 * Pagina /recenzii/: toate recenziile, la un link care se poate trimite.
 *
 * Cardurile se copiază din „Ce spun clienții” (index.html), deci o recenzie nouă
 * se adaugă doar acolo; pagina și schema Review se regenerează cu
 * `node tools/build-pages.mjs`. /recenzie/ (singular) e formularul pentru clienți.
 */
import { data as portofoliu } from './build-portofoliu.mjs';

const ORIGIN = 'https://www.uslmedia.ro';

/** Numele din card → folderul din Portofoliu cu munca pentru clientul acela. */
const LUCRARI = {
  'Echipa Renovision Design': 'renovision',
  'Laura Radu': 'elixir'
};

const text = (t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** Cardurile din index.html, cu numele, rolul și textul lor. */
function carduri(src) {
  const html = src.replace(/\r\n/g, '\n');
  const gasite = [...html.matchAll(/^          <div class="testi-card">\n[\s\S]*?\n          <\/div>$/gm)].map(([card]) => ({
    card,
    nume: text(card.match(/testi-name">([\s\S]*?)<\/div>/)[1]),
    rol: text(card.match(/testi-role">([\s\S]*?)<\/div>/)[1]),
    corp: text(card.match(/testi-text">([\s\S]*?)<\/p>/)[1])
  }));
  if (!gasite.length || gasite.length !== html.split('<div class="testi-card">').length - 1) {
    throw new Error('recenzii: nu mai recunosc cardurile .testi-card din index.html.');
  }
  for (const nume of Object.keys(LUCRARI)) {
    if (!gasite.some((c) => c.nume === nume)) throw new Error(`recenzii: nu mai există recenzia de la ${nume}.`);
    if (!portofoliu.clienti.some((c) => c.id === LUCRARI[nume])) throw new Error(`recenzii: nu există folderul ${LUCRARI[nume]}.`);
  }
  return gasite;
}

function sectiune(src) {
  const lista = carduri(src).map(({ card, nume }) => {
    const id = LUCRARI[nume];
    if (!id) return card;
    const link = `            <a class="client-detail-link testi-lucrare" href="/portofoliu/#client=${id}">Vezi ce am filmat →</a>\n`;
    return card.replace(/          <\/div>$/, `${link}          </div>`);
  });

  return `
  <div class="page" id="page-recenzii">
    <div class="rez-wrap studiu">
      <div class="rez-header">
        <div class="page-label anim anim-1">Recenzii</div>
        <h1 class="page-h1 anim anim-2">Ce spun clienții despre <strong>USL Media</strong></h1>
        <p class="studiu-lead anim anim-3">Sunt Andrei Ușurelu, videograf în București. Aici sunt recenziile celor cu care am lucrat.</p>
      </div>

      <div class="testi-track">
${lista.join('\n\n')}
      </div>

      <div class="testi-cta-row">
        <p class="testi-cta-text">Am lucrat împreună? Spune-mi cum a fost.</p>
        <button class="testi-cta" type="button" onclick="openReviewModal()">Lasă o recenzie</button>
        <p class="testi-nota">Recenzia ajunge la mine pe email și o public după ce o verific.</p>
      </div>

      <div class="rez-cta">
        <p class="rez-cta-text">Vrei să lucrăm împreună?</p>
        <a class="btn-primary rez-cta-btn" href="/formular/">Cere ofertă →</a>
      </div>

      <section class="studiu-altele">
        <h2 class="studiu-h2">Vezi și munca din spate</h2>
        <ul>
          <li><a href="/portofoliu/">Portofoliu: clipurile, pe clienți</a></li>
          <li><a href="/rezultate/">Rezultate: cifrele pe fiecare client</a></li>
          <li><a href="/pachete/">Pachete și prețuri</a></li>
        </ul>
      </section>
    </div>
`;
}

/** Intrarea pentru SECTIONS din build-pages.mjs. */
export const paginaRecenzii = {
  id: 'recenzii',
  slug: 'recenzii',
  markup: sectiune,
  navId: null,
  breadcrumb: 'Recenzii',
  title: 'Recenzii USL Media | Ce spun clienții despre Andrei Ușurelu',
  description:
    'Recenzii de la clienții USL Media: Renovision Design, Elixir Imobiliare și R-Evolve EQ, despre cum a fost să lucreze cu Andrei Ușurelu, videograf în București.',
  // Fără note agregate: Google nu afișează stele pentru recenziile unei firme de
  // pe site-ul ei. Textul și autorul ajută motoarele să știe cine recomandă.
  schema: (src) => ({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Recenzii USL Media',
    url: `${ORIGIN}/recenzii/`,
    inLanguage: 'ro',
    about: { '@id': `${ORIGIN}/#organization` },
    mainEntity: carduri(src).map((c) => ({
      '@type': 'Review',
      itemReviewed: { '@id': `${ORIGIN}/#organization` },
      author: { '@type': c.nume.startsWith('Echipa ') ? 'Organization' : 'Person', name: c.nume.replace(/^Echipa /, '') },
      reviewBody: c.corp
    }))
  })
};
