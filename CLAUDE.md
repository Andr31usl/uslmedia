# Preferințe de lucru

## Cum răspunzi

Scurt. Spui ce ai făcut în câteva propoziții, nu în pagini.

- Fără recapitulări lungi, fără liste cu tot ce s-a întâmplat, fără explicații
  pe care nu le-a cerut nimeni.
- Detaliile tehnice (valori CSS, nume de fișiere, motive) intră în mesajele de
  commit și în comentariile din cod, nu în chat.
- Dacă e ceva important de semnalat — un risc, o decizie care poate fi luată
  altfel — spui într-o propoziție și mergi mai departe.
- Răspunzi în română.

Regula asta e pentru toate conversațiile, nu doar pentru una.

## Despre site

Site static servit de GitHub Pages din `main` (www.uslmedia.ro). Ce ajunge în
`main` e live în ~1 minut. `index.html` e sursa și conține toate secțiunile; din el se generează cinci
fișiere (`despre/`, `servicii/`, `portofoliu/`, `pachete/`, `contact/`), fiecare
cu o singură secțiune, prin `node tools/build-pages.mjs`. CSS și JS comune în
`assets/`.

## Postări Herța Bio Apicole → WhatsApp (Cosmin Herța Bio)

Orice postare pentru Herța Bio se livrează gata de trimis pe WhatsApp lui
Cosmin (contul „Cosmin herta bio”), în formatul de mai jos. Claude nu are acces
la WhatsApp: pregătește imaginea + textul, iar trimiterea o face omul.

1. **Imaginea** (prima slide a caruselului, vertical 4:5): fundal negru cu
   faguri hexagonali aurii, titlu serif crem cu partea a doua în italic auriu
   (ex. „Din stup, *mai mult decât miere*”), subtitlu mic gri dedesubt,
   produsul în centru, jos-stânga „HERȚA BIO APICOLE”, jos-dreapta „GLISEAZĂ →”.
2. **Textul** (caption, trimis în același mesaj cu imaginea), simplu, fără
   emoji și fără markdown (`*` face bold în WhatsApp):

   ```
   Din stup, mai mult decât miere.
   Fagure cu miere: mierea așa cum o lasă albina
   Căpăceală: ceara de pe fagure, amestecată cu miere
   Polen crud și polen uscat
   Păstură: „pâinea albinelor"
   Ceară ecologică
   Toate certificate ecologic.
   hertabioapicole.ro
   ```

   Structura: titlul cu punct; câte un rând pe produs („Produs: descriere
   scurtă”); rândul de încheiere; linkul `hertabioapicole.ro` pe ultimul rând.
3. Livrarea către utilizator: imaginea ca fișier (SendUserFile) + textul într-un
   bloc de copiat, ca să-l poată lipi direct în chatul cu Cosmin.

### Clipuri Herța Bio

Aceeași regulă și pentru clipuri (Reels/TikTok): se livrează gata de trimis lui
Cosmin pe WhatsApp, cu același tip de text.

1. **Clipul**: vertical 9:16, MP4 (H.264 + AAC), sub ~16 MB / ~90 s ca să
   meargă trimis direct pe WhatsApp fără recomprimare urâtă; dacă e mai mare,
   se trimite ca document. Identitate vizuală ca la imagini: negru + auriu,
   faguri, titlu serif crem/auriu; finalul cu „HERȚA BIO APICOLE” și
   hertabioapicole.ro.
2. **Textul**: exact structura de la postări (titlu cu punct, un rând pe
   produs/idee, rând de încheiere, `hertabioapicole.ro` ultimul), fără emoji
   și fără markdown.
3. **Livrarea**: clipul ca fișier (SendUserFile, display „attach”) + textul
   într-un bloc de copiat, pus ca descriere la clip în același mesaj.
