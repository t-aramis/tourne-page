/* Tournepage : recherche de livres en ligne.
   1. Catalogue général de la BnF (dépôt légal français, sans clé)
   2. Open Library et Inventaire.io (compléments, sans clé)
   3. Google Books, seulement si une clé personnelle est saisie dans les réglages */
'use strict';

const Sources = (() => {
  const VIDES = new Set('le la les l un une des du de d et en au aux a à the of and tome t vol'.split(' '));
  const norme = s => String(s ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const mots = s => norme(s).split(' ').filter(Boolean);
  const utiles = s => { const m = mots(s), u = m.filter(x => !VIDES.has(x)); return u.length ? u : m; };
  const propre = s => String(s ?? '').replace(/[\u0080-\u009f\u02dc]/g, '').replace(/\s+/g, ' ').trim();

  /* ISBN-10 ou 13, avec contrôle de la clé ; renvoie toujours un ISBN-13 ou '' */
  function isbn13(v) {
    const s = String(v ?? '').toUpperCase().replace(/[^0-9X]/g, '');
    const cle13 = b => (10 - [...b].reduce((t, c, i) => t + c * (i % 2 ? 3 : 1), 0) % 10) % 10;
    if (/^97[89]\d{10}$/.test(s)) return +s[12] === cle13(s.slice(0, 12)) ? s : '';
    if (/^\d{9}[\dX]$/.test(s)) {
      const t = [...s].reduce((a, c, i) => a + (c === 'X' ? 10 : +c) * (10 - i), 0);
      if (t % 11) return '';
      const b = '978' + s.slice(0, 9); return b + cle13(b);
    }
    return '';
  }

  async function charge(url, signal, ms = 12000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms), stop = () => c.abort();
    signal?.addEventListener('abort', stop);
    try { const r = await fetch(url, { signal: c.signal, credentials: 'omit' }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return await r.text(); }
    finally { clearTimeout(t); signal?.removeEventListener('abort', stop); }
  }

  /* ---------- BnF ---------- */
  const BNF = 'https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&recordSchema=unimarcXchange&maximumRecords=';
  const COLLEC = [
    [/s[ée]rie noire|rivages.?noir|folio policier|actes noirs|babel noir|points policier|pocket thriller|le masque|grands d[ée]tectives|sang d'encre/i, 'polar'],
    [/folio sf|ailleurs et demain|pr[ée]sence du futur|lunes d'encre|pocket.*science-fiction|une heure-lumi[èe]re/i, 'sf'],
    [/fantasy|bragelonne|fantastique/i, 'fantasy'],
    [/sh[oô]nen|seinen|sh[oô]jo|manga|pika|kana\b|ki-oon/i, 'manga'],
    [/jeunesse|folio junior|[ée]cole des loisirs|neuf|m[ée]dium|castor poche|pocket jeunesse|biblioth[èe]que rose|biblioth[èe]que verte|gallimard-jeunesse/i, 'jeunesse'],
    [/harlequin|romance|new romance|&h/i, 'romance'], [/th[ée][âa]tre/i, 'theatre'], [/po[ée]sie/i, 'poesie']
  ];
  const MANGA_ED = /gl[ée]nat manga|pika|kana\b|ki-oon|kurokawa|kaz[ée]|crunchyroll|delcourt.?tonkam|soleil manga|doki-doki|panini manga|akata|shonen/i;
  const COMICS_ED = /urban comics|panini comics|\bcomics\b|contrebande|\bmarvel\b|\bdc (comics|univers|rebirth|infinite|essentiels|classiques|deluxe|renaissance|black label)|\bvertigo\b|bliss editions|hicomics|akileos/i, HEROS = /\b(batman|superman|spider[- ]?man|x-men|avengers|wonder woman|deadpool|wolverine|daredevil|justice league|walking dead|watchmen|hellboy|iron man|captain america|joker|the boys|sandman)\b/i;
  const comics = b => COMICS_ED.test((b.collection || '') + ' ' + (b.editeur || '')) || HEROS.test(b.titre || '');
  function genreDe({ cadre, dewey, formes, sujets, collection, editeur, texte, annee, titre }) {
    const c = String(cadre || '').trim(), col = collection || '', T = (texte || '') + ' ' + (titre || '');
    const bd = c === '805' || /bandes? dessin[ée]es?|romans? graphiques?|mangas?/i.test(formes) || /^741\.5/.test(dewey);
    if (bd) return MANGA_ED.test(col + ' ' + editeur) || /manga/i.test(formes) ? 'manga' : comics({ titre, collection, editeur }) ? 'comics' : 'bd';
    for (const [re, g] of COLLEC) if (re.test(col)) return g;
    if (c === '809' || c === '829' || /albums|jeunesse/i.test(formes)) return 'jeunesse';
    if (c === '802' || c === '822' || /^842/.test(dewey) || /th[ée][âa]tre/i.test(formes)) return 'theatre';
    if (c === '801' || c === '821' || /^841/.test(dewey) || /po[èe]mes|po[ée]sie/i.test(formes)) return 'poesie';
    if (/r[ée]cits personnels|autobiograph|biograph/i.test(formes + sujets) || /^92/.test(c)) return 'bio';
    if (/^8[0-4]/.test(c) || /^8[0-9]{2}/.test(dewey) || /romans?|fiction|nouvelles/i.test(formes)) {
      if (/\(critique\)/.test(dewey) || c === '800') return 'essai';
      if (/nouvelles/i.test(formes)) return 'nouvelles';
      if (/meurtre|assassin|enqu[êe]te|commissaire|tueur|inspecteur|thriller|polici[èe]r/i.test(T)) return 'polar';
      if (/vaisseau spatial|extraterrestre|dystopi|science-fiction|post-apocalyp|intelligence artificielle/i.test(T)) return 'sf';
      if (/dragon|sorci[èe]r|royaume.*magie|magie.*royaume|vampire|elfe/i.test(T)) return 'fantasy';
      return 'roman';
    }
    const d = +String(dewey || c).slice(0, 3);
    if (/^\d/.test(String(dewey || c))) {
      if (d >= 900) return 'histoire'; if (d >= 780 && d < 790 || d >= 700 && d < 780) return 'art'; if (d >= 790) return 'pratique';
      if (d >= 640 && d < 650) return 'pratique'; if (d >= 500 && d < 640) return 'sciences'; if (d >= 150 && d < 160) return 'psycho'; if (d >= 100) return 'essai';
    }
    return '';
  }
  /* La BnF reçoit parfois des résumés sans apostrophes (« l histoire ») */
  const apostrophes = s => /['’]/.test(s) ? s : s.replace(/(^|[\s«(-])([LDJMNSTCldjmnstc]|[Qq]u|[Jj]usqu|[Ll]orsqu|[Pp]uisqu) (?=[aeiouyhàâéèêëîïôöûüœæAEIOUYHÀÂÉÈÊÎÔŒ])/g, '$1$2’');

  function noticeBnf(R) {
    const F = {}; for (const f of R.getElementsByTagName('mxc:datafield')) {
      const o = {}; for (const s of f.getElementsByTagName('mxc:subfield')) (o[s.getAttribute('code')] ??= []).push(propre(s.textContent));
      (F[f.getAttribute('tag')] ??= []).push(o);
    }
    const t = F[200]?.[0]; if (!t?.a) return null;
    if (t.b && !/texte/i.test(t.b[0])) return null;
    const desc = (F[215] || []).map(x => (x.a || []).join(' ')).join(' ');
    if (/disque|cassette|\bCD\b|DVD/i.test(desc) && !/\d+\s*\]?\s*p/.test(desc)) return null;
    let titre = t.a[0].replace(/^["“«]\s*|\s*["”»]$/g, '');
    const num = t.h?.[0], part = t.i?.[0];
    const tome = num?.match(/\d+(?:-\d+)?/)?.[0], serie = F[461]?.[0];
    if (part && part.length > 3 && part.length < 90) titre = `${part} (${titre}${tome ? ', ' + tome : ''})`; else if (tome) titre += ', tome ' + tome;
    const pers = ['700', '701', '702'].flatMap(k => (F[k] || []).map(x => ({ nom: [x.b?.[0], x.a?.[0]].filter(Boolean).join(' ').replace(/(^|\s)([dlDL])['’]\s+(?=\S)/g, '$1$2’'), r: x[4] || [], c: (x.c || []).join(' ') }))).filter(x => x.nom);
    const role = (...r) => pers.filter(x => x.r.some(y => r.includes(y)));
    let aut = [...role('070', '690'), ...pers.filter(x => /auteur/i.test(x.c))];
    if (aut.length) aut = [...aut, ...role('440').slice(0, 2).filter(x => !/trad/i.test(x.c))]; else aut = role('100', '010', '205', '440', '340').slice(0, 2);
    if (!aut.length && pers.length) aut = pers.slice(0, 1);
    let auteurs = [...new Set(aut.map(x => x.nom))].slice(0, 3);
    if (!auteurs.length && t.f) auteurs = [t.f[0].replace(/^\[?d['’]apr[èe]s\]? /i, '').replace(/,? ?aut\.$/, '')].filter(x => x.length < 60);
    const pub = [...(F[210] || []), ...(F[214] || [])], P = pub.find(x => x.c && !/^impr/i.test(x.c[0])) || pub[0] || {};
    const an = pub.map(x => (x.d || []).join(' ').match(/(1[5-9]|20)\d\d/)?.[0]).find(Boolean);
    const i10 = F['010'] || [], isbn = i10.map(x => isbn13(x.a?.[0])).find(Boolean) || (F['073'] || []).map(x => isbn13(x.a?.[0])).find(Boolean) || '';
    const pages = +(desc.match(/(\d{1,4})\s*\]?\s*(?:p\b|p\.|pages)/)?.[1] || 0);
    const cm = +((F[215] || []).map(x => (x.d || []).join(' ')).join(' ').match(/(\d{2})(?:\s*x\s*\d+)?\s*cm/)?.[1] || 0);
    const prix = +(i10.map(x => (x.d || []).join(' ')).join(' ').match(/([\d]+(?:[.,]\d+)?)\s*EUR/)?.[1]?.replace(',', '.') || 0);
    const collection = (F[225] || []).map(x => x.a?.[0]).find(Boolean) || '';
    const resume = apostrophes((F[330] || []).map(x => (x.a || []).join(' ')).sort((a, b) => b.length - a.length)[0] || '').slice(0, 1800);
    const ark = R.getAttribute('id') || '', dewey = (F[676] || []).map(x => x.a?.[0]).find(Boolean) || '';
    const cadre = (F[686] || []).map(x => x.a?.[0]).find(Boolean) || '', formes = (F[608] || []).map(x => (x.a || []).join(' ')).join(' '), sujets = (F[606] || []).map(x => (x.a || []).join(' ') + ' ' + (x.x || []).join(' ')).join(' ');
    const editeur = propre(P.c?.[0] || '').replace(/^\[|\]$/g, '').replace(/^HACHETTE LIVRE.*$/i, 'Hachette');
    const langue = F[101]?.[0]?.a?.[0] || '';
    if (!tome && !part && serie?.t?.[0] && !norme(titre).includes(norme(serie.t[0]).slice(0, 12)) && /^\d+$/.test(serie.v?.[0] || '')) titre = titre + ` (${serie.t[0].replace(/\.$/, '')}, ${serie.v[0]})`;
    return {
      titre, sousTitre: (t.e || []).filter(x => !/^\[|^roman$|texte int/i.test(x)).slice(0, 1).join(''), auteurs, annee: +an || 0, editeur, collection, pages, isbn, prix, resume, langue,
      haut: cm >= 10 && cm <= 45 ? cm : 0, format: /poche|folio|points|j'ai lu|pocket|babel|10-18/i.test(collection + ' ' + editeur) || (cm && cm <= 18 && !/bande/i.test(formes)) ? 'poche' : cm ? 'grand' : '',
      genre: genreDe({ cadre, dewey, formes, sujets, collection, editeur, texte: resume, titre }), critique: /\(critique\)/.test(dewey) || cadre === '800',
      ark, gros: /feryane|vue d.?[œo]e?il|voir de pr[èe]s|gabelire|grands caract/i.test(editeur + ' ' + titre), club: /france loisirs|grand livre du mois|noyelles/i.test(editeur), reed: /nouv|revue|augment|r[ée]impr|[2-9]e [ée]d|d[ée]finitive|collector|anniversaire/i.test((F[205] || []).map(x => (x.a || []).join(' ')).join(' ')), source: 'BnF'
    };
  }
  function lisBnf(xml) {
    const x = new DOMParser().parseFromString(xml, 'text/xml');
    return [...x.getElementsByTagName('mxc:record')].map(R => { try { return noticeBnf(R); } catch { return null; } }).filter(Boolean);
  }
  const g = s => '"' + norme(s) + '"', MONO = ' and bib.recordtype any "mon" and bib.doctype any "a"';
  const bnf = async (q, n, signal, ms) => lisBnf(await charge(BNF + n + '&query=' + encodeURIComponent(q), signal, ms));

  /* ---------- Open Library ---------- */
  const SUJETS = [[/manga/i, 'manga'], [/marvel|dc comics|superhero/i, 'comics'], [/comic|graphic novel|bandes? dessin/i, 'bd'], [/science.?fiction|dystop/i, 'sf'], [/fantasy|magic|wizard|horror/i, 'fantasy'], [/detective|mystery|thriller|crime|suspense|polici/i, 'polar'], [/historical fiction/i, 'histo'], [/juvenile|young adult|children|jeunesse/i, 'jeunesse'], [/love stories|romance/i, 'romance'], [/biograph|memoir/i, 'bio'], [/short stories|nouvelles/i, 'nouvelles'], [/poetry|poésie/i, 'poesie'], [/drama|théâtre/i, 'theatre'], [/fiction|roman/i, 'roman'], [/history|histoire/i, 'histoire'], [/psycholog|self-help/i, 'psycho'], [/science/i, 'sciences'], [/cook|cuisine/i, 'pratique']];
  const genreOL = s => { const j = (s || []).slice(0, 40).join(' | '); return SUJETS.find(([re]) => re.test(j))?.[1] || ''; };
  const OL = 'https://openlibrary.org/search.json?lang=fr&fields=key,title,author_name,first_publish_year,number_of_pages_median,subject,language,editions,editions.title,editions.isbn,editions.publisher,editions.publish_date,editions.language&';
  async function openLibrary(params, signal, n = 12) {
    const j = JSON.parse(await charge(OL + params + '&limit=' + n, signal));
    return (j.docs || []).map(d => {
      const e = d.editions?.docs?.[0], fr = e?.language?.includes('fre');
      const an = +(String(e?.publish_date?.[0] || '').match(/(1[5-9]|20)\d\d/)?.[0] || 0);
      return {
        titre: propre(fr ? e.title : d.title), auteurs: (d.author_name || []).slice(0, 3).map(propre), annee: fr ? an : 0, anneeOeuvre: d.first_publish_year || 0, editeur: fr ? propre(e.publisher?.[0]) : '', collection: '',
        pages: d.number_of_pages_median || 0, pagesApprox: true, isbn: fr ? (e.isbn || []).map(isbn13).find(Boolean) || '' : '', resume: '', genre: genreOL(d.subject), langue: fr ? 'fre' : '', source: 'Open Library'
      };
    });
  }

  /* ---------- Inventaire ---------- */
  const INV = 'https://inventaire.io';
  async function inventaire(q, signal) {
    const j = JSON.parse(await charge(`${INV}/api/search?types=work&lang=fr&limit=8&search=` + encodeURIComponent(q), signal));
    const uris = (j.results || []).map(r => r.uri); if (!uris.length) return [];
    const d = JSON.parse(await charge(`${INV}/api/entities/by-uris?uris=${encodeURIComponent(uris.join('|'))}&relatives=wdt:P50&lang=fr&attributes=info|labels|claims`.replace(/\|/g, '%7C'), signal)).entities || {};
    const nom = e => e?.labels?.fr || e?.labels?.en || Object.values(e?.labels || {})[0] || '';
    return (j.results || []).map(r => {
      const e = d[r.uri];
      return { titre: propre(r.label), auteurs: (e?.claims?.['wdt:P50'] || []).map(u => nom(d[u])).filter(Boolean).slice(0, 3), annee: 0, anneeOeuvre: +(String(e?.claims?.['wdt:P577']?.[0] || '').match(/\d{4}/)?.[0] || 0), editeur: '', collection: '', pages: 0, isbn: '', resume: '', genre: '', langue: '', popularite: r._popularity || 0, source: 'Inventaire' };
    }).filter(b => b.auteurs.length);
  }

  /* ---------- Google Books (clé personnelle) ---------- */
  async function google(q, cle, signal) {
    const j = JSON.parse(await charge(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&langRestrict=fr&country=FR&maxResults=20&printType=books&key=${encodeURIComponent(cle)}`, signal));
    return (j.items || []).map(({ volumeInfo: v }) => ({
      titre: propre(v.title), sousTitre: propre(v.subtitle), auteurs: (v.authors || []).slice(0, 3), annee: +(String(v.publishedDate || '').slice(0, 4)) || 0, editeur: propre(v.publisher), collection: '', pages: v.pageCount || 0,
      isbn: (v.industryIdentifiers || []).map(x => isbn13(x.identifier)).find(Boolean) || '', resume: propre(v.description).replace(/<[^>]+>/g, '').slice(0, 1800), genre: genreOL(v.categories), langue: v.language === 'fr' ? 'fre' : v.language, source: 'Google Books'
    })).filter(b => b.titre && b.auteurs.length);
  }

  /* ---------- Regroupement et classement ---------- */
  const cleAuteur = b => mots(b.auteurs[0] || '').pop() || '';
  const titreCourt = t => utiles(String(t).replace(/\s*\(.*?\)\s*$/, '').split(/ : /)[0]).join(' ') || norme(t);
  const tomeDe = b => +(String(b.titre).match(/, tome (\d+)/)?.[1] || 0), dessin = b => b.genre === 'bd' || b.genre === 'manga' || b.genre === 'comics';
  /* même œuvre = même titre et même auteur ; le « tome 1 » d'un roman ne compte pas, celui d'une BD si */
  const cle = b => titreCourt(dessin(b) ? b.titre : String(b.titre).replace(/, tome 1\b/, '')) + '|' + cleAuteur(b);
  const noteEdition = b => (b.isbn ? 2.5 : 0) + (b.pages && !b.pagesApprox ? 2 : 0) + (b.resume ? 1.5 : 0) + (b.langue === 'fre' ? 2 : b.langue ? -3 : 0) + (b.annee ? Math.min(2, Math.max(0, (b.annee - 1990) / 18)) : 0) - (b.gros ? 5 : 0) - (b.club ? 2 : 0) - (b.critique ? 4 : 0);
  function regroupe(liste, q) {
    const Q = utiles(q), nq = norme(q), G = new Map;
    for (const b of liste) { const k = cle(b); if (!G.has(k)) G.set(k, []); G.get(k).push(b); }
    const R = [];
    for (const ed of G.values()) {
      ed.sort((a, b) => noteEdition(b) - noteEdition(a));
      const b = { ...ed[0] };
      for (const e of ed) { // on complète la meilleure édition avec ce que disent les autres
        b.resume ||= e.resume; b.genre ||= e.genre; b.auteurs = b.auteurs.length ? b.auteurs : e.auteurs;
        if (e.anneeOeuvre) b.anneeOeuvre = Math.min(b.anneeOeuvre || 9999, e.anneeOeuvre);
      }
      if (!b.pages) { const p = ed.find(e => e.pages); if (p) { b.pages = p.pages; b.pagesApprox = true; } }
      const tm = tomeDe(b), T = ' ' + norme([b.titre, b.sousTitre, b.auteurs.join(' '), b.collection].join(' ')), dans = Q.filter(m => T.includes(' ' + m)).length / Q.length, nt = norme(b.titre), ct = titreCourt(b.titre), cq = Q.join(' ');
      let s = dans * 60 + Math.log2(1 + ed.length) * 6 + Math.log2(1 + Math.max(0, ...ed.map(e => e.popularite || 0))) * 3 + (tm ? 8 - Math.min(tm, 120) * .1 : 6 + noteEdition(ed[0]));
      if (ct === cq || nt === nq) s += 30; else if (cq.startsWith(ct) && ct.length > 3) s += 18; else if (nt.startsWith(nq)) s += 10;
      s -= Math.max(0, mots(String(b.titre).replace(/, tome.*$|\s*\(.*\)$/g, '')).length - Q.length) * 1.2; if (b.critique || /^(etude|profil|analyse|lire|fiche|resume)\b/.test(nt)) s -= 25;
      if (b.langue && b.langue !== 'fre') s -= 25; if (dans < .5) s -= 40;
      b.score = s; b.editions = ed.length; R.push(b);
    }
    return R.filter(b => b.score > 10).sort((a, b) => b.score - a.score);
  }

  /* titre exact (sans l'article de tête), éditions récentes d'abord */
  const sansArticle = t => norme(t).replace(/^(le|la|les|l|un|une|des) (?=\S)/, '');
  const exact = (titre, aut, depuis = '1995') => `bib.author all ${g(mots(aut).pop() || '')} and bib.title adj ${g(sansArticle(titre))}${depuis ? ` and bib.publicationdate >= "${depuis}"` : ''}${MONO} and bib.language any "fre"`;
  const memo = new Map;
  /* Recherche libre : maj(resultats, {fini, erreurs}) est appelée à mesure que les sources répondent */
  async function cherche(q, { signal, maj, cleGoogle } = {}) {
    const k = norme(q) + (cleGoogle ? '+g' : ''); if (memo.has(k)) { const r = memo.get(k); maj?.(r, { fini: true, erreurs: 0 }); return r; }
    const mq = utiles(q).join(' '), tout = []; let erreurs = 0, n = 0;
    const suit = p => { n++; return p.then(r => { tout.push(...r); if (!signal?.aborted) maj?.(regroupe(tout, q), { fini: false, erreurs }); return r; }).catch(() => { erreurs++; return []; }); };
    const FR = ' and bib.language any "fre"', oeuvres = [suit(openLibrary('q=' + encodeURIComponent(q), signal, 20)), suit(inventaire(q, signal))];
    await Promise.all([
      suit(bnf(`bib.anywhere all ${g(mq)} and bib.publicationdate >= "1995"${MONO}${FR}`, 50, signal)).then(r => r.length < 5 ? suit(bnf(`bib.anywhere all ${g(mq)}${MONO}${FR}`, 40, signal)) : 0),
      ...(mq.split(' ').length <= 3 ? [suit(bnf(`bib.author all ${g(mq)} and bib.publicationdate >= "2005"${MONO}${FR}`, 40, signal))] : []),
      ...(cleGoogle ? [suit(google(q, cleGoogle, signal))] : []),
      Promise.all(oeuvres).then(([a, b]) => Promise.all(regroupe([...a, ...b], q).filter(p => p.auteurs.length).slice(0, 2).map(p => suit(bnf(exact(p.titre.split(/ : /)[0], p.auteurs[0]), 30, signal)))))
    ]);
    if (signal?.aborted) return [];
    const r = regroupe(tout, q); if (erreurs < n) memo.set(k, r);
    maj?.(r, { fini: true, erreurs, tout: erreurs >= n }); return r;
  }

  async function parIsbn(code, { signal, cleGoogle } = {}) {
    const i = isbn13(code); if (!i) return null;
    const essais = await Promise.allSettled([bnf(`bib.fuzzyIsbn any "${i}"`, 5, signal), openLibrary('isbn=' + i, signal, 1), ...(cleGoogle ? [google('isbn:' + i, cleGoogle, signal)] : [])]);
    const [B, O, G] = essais.map(e => e.value || []);
    if (essais.every(e => e.status === 'rejected')) throw new Error('réseau');
    const b = B.find(x => x.isbn === i) || B[0] || G?.[0] || O[0]; if (!b) return null;
    const r = { ...b, isbn: i }, sec = [...B, ...(G || []), ...O];
    for (const x of sec) { r.resume ||= x.resume; r.genre ||= x.genre; r.pages ||= x.pages; if (x.anneeOeuvre) r.anneeOeuvre = x.anneeOeuvre; }
    if (!r.auteurs.length) r.auteurs = sec.find(x => x.auteurs.length)?.auteurs || [];
    return r;
  }

  /* « Série : titre du volume » : on essaie le titre du volume, puis la série */
  const variantes = t => { const p = String(t).replace(/\s*\(.*\)$/, '').replace(/, (tome \d+|en bande dessinée)$/, '').split(/ : /); return p.length > 1 ? [p.at(-1), p[0]] : p; };
  /* Toutes les éditions françaises d'un titre */
  const memeOeuvre = (t, auteur) => { const a = mots(auteur).pop(); return b => !b.critique && titreCourt(b.titre).startsWith(utiles(t).join(' ')) && (!a || b.auteurs.some(x => mots(x).includes(a))); };
  async function editions(titre, auteur, signal) {
    const vues = new Map; let panne = 0, n = 0;
    for (const t of variantes(titre)) {
      const ok = memeOeuvre(t, auteur);
      for (const d of ['1995', '']) { n++; try { for (const b of (await bnf(exact(t, auteur, d), 60, signal)).filter(ok)) vues.set(b.ark, b); } catch (e) { panne++; if (signal?.aborted) throw e; } if (vues.size > 2) break; }
      if (vues.size) break;
    }
    if (panne === n) throw new Error('réseau');
    const tm = +(String(titre).match(/tome (\d+)/)?.[1] || 0), L = [...vues.values()].sort((x, y) => noteEdition(y) - noteEdition(x));
    const T = tm ? L.filter(b => +(b.titre.match(/(?:tome |, )(\d+)\)?$/)?.[1] || 0) === tm) : []; return T.length ? T : L;
  }
  /* Fiche complète à partir d'un titre et d'un auteur (conseils, prix littéraires).
     voulue = { va, chez } : l'édition attendue (editionVoulue). Si la BnF ne l'a pas, la fiche reste sans éditeur plutôt que d'en montrer un autre */
  async function precise(titre, auteur, genre, voulue, signal) {
    const v = variantes(titre), [B, O] = await Promise.allSettled([editions(titre, auteur, signal), openLibrary('title=' + encodeURIComponent(v[0]) + '&author=' + encodeURIComponent(auteur), signal, 3)]);
    if (B.status === 'rejected' && O.status === 'rejected') throw new Error('réseau');
    const voulu = v.map(t => utiles(t).join(' ')), bd = genre === 'bd' || genre === 'manga' || genre === 'comics', L = (B.value || []).map(b => [b, noteEdition(b) + (voulu.includes(titreCourt(b.titre.replace(/, tome \d+.*$/, ''))) ? 4 : 0) - (genre && bd !== dessin(b) ? 8 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    let P = voulue ? L.filter(x => !x.gros && !x.club && voulue.va(x)) : L;
    if (voulue?.chez && !P.length) for (const t of v) { try { P = (await bnf(exact(t, auteur, '') + ` and bib.publisher all ${g(voulue.chez)}`, 30, signal)).filter(x => memeOeuvre(t, auteur)(x) && !x.gros && voulue.va(x)).sort((x, y) => noteEdition(y) - noteEdition(x)); } catch { } if (P.length) break; }
    const b = P[0] || L[0], a = mots(auteur).pop(), o = (O.value || []).find(x => x.auteurs.some(y => mots(y).includes(a))); if (!b && !o) return null;
    const pairs = L.filter(x => !x.gros && dessin(x) === (b ? dessin(b) : false)), r = { ...(b || o) };
    r.resume ||= pairs.find(x => x.resume)?.resume || ''; if (!r.pages) r.pages = pairs.find(x => x.pages)?.pages || o?.pages || 0; if (o?.anneeOeuvre) r.anneeOeuvre = o.anneeOeuvre;
    if (voulue && !P.length) { for (const k of ['editeur', 'collection', 'annee', 'isbn', 'prix', 'haut', 'format', 'ark']) delete r[k]; r.pagesApprox = true; }
    return r;
  }
  /* Parutions récentes d'un auteur */
  // collections qui ne publient (presque) que des textes déjà parus
  const REED = /poche|folio|points|j'ai lu|pocket|babel|10 ?[-/] ?18|librio|pl[ée]iade|quarto|bouquins|omnibus|int[ée]grale|classiques|garnier|\bgf\b|[ée]tonnants|larousse|magnard|hatier|belin|nathan|collector|coffret|totem|piccolo|petite biblioth[èe]que|cahiers rouges|l'imaginaire|l'[ée]trang[èe]re|motifs|titres|libretto|po[ée]sie\/gallimard/i;
  /* Vrai si la BnF ne connaît aucune édition française plus ancienne de ce livre (donc une vraie nouveauté) */
  async function premiere(b, signal) {
    const t = variantes(b.titre)[0], a = b.auteurs?.[0] || '', y = +b.annee; if (!y || !t) return true;
    const r = await bnf(`bib.author all ${g(mots(a).pop() || '')} and bib.title adj ${g(sansArticle(t))} and bib.publicationdate < "${y}"${MONO} and bib.language any "fre"`, 5, signal);
    return !r.some(memeOeuvre(t, a));
  }
  /* Parutions récentes d'un ou plusieurs auteurs (une seule requête, auteurs reliés par « or ») */
  async function nouveautes(auteurs, annees, signal) {
    auteurs = [].concat(auteurs); const A = auteurs.map(x => mots(x).pop()), r = await bnf(`(${auteurs.map(x => `bib.author all ${g(x)}`).join(' or ')}) and bib.publicationdate any "${annees.join(' ')}"${MONO} and bib.language any "fre"`, Math.min(100, 30 + 12 * auteurs.length), signal), m = new Map;
    for (const b of r) if (!b.gros && !b.critique && !b.club && !b.reed && b.format !== 'poche' && !REED.test(b.collection + ' ' + b.editeur) && !/^(?:[œo]e?uvres|romans|th[ée][âa]tre complet|int[ée]grale|coffret|nouvelles compl)/i.test(b.titre) && b.auteurs.some(x => A.some(a => mots(x).includes(a)))) { const k = cle(b); if (!m.has(k) || noteEdition(b) > noteEdition(m.get(k))) m.set(k, b); }
    return [...m.values()].sort((x, y) => y.annee - x.annee);
  }
  /* Grands prix d'une année : la page « Prix littéraires 2026 » de Wikipédia en français, rubrique France.
     Une ligne y ressemble à : * [[Prix Goncourt]] : [[Autrice]] pour ''Titre'' (Éditeur) */
  const GRANDS = { 'prix goncourt': 'Goncourt', 'prix renaudot': 'Renaudot', 'prix femina': 'Femina', 'prix medicis': 'Médicis', 'prix goncourt des lyceens': 'Goncourt des lycéens', 'grand prix du roman de l academie francaise': 'Académie française', 'prix du livre inter': 'Livre Inter' };
  function lisPrix(texte, annee) {
    const i = texte.search(/^==\s*France\s*==/m); if (i < 0) return [];
    const F = texte.slice(i + 5).split(/^==[^=]/m)[0].replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, ''), out = [];
    for (const l of F.split('\n')) {
      const m = l.match(/^\*+\s*(?:\[\[)?([^\]|#:]+?)(?:\|[^\]]*)?(?:\]\])?\s*:\s*(.+)$/), prix = m && GRANDS[norme(m[1])]; if (!prix || out.some(x => x.prix === prix)) continue;
      const r = m[2].replace(/\{\{[^{}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, ''), t = r.match(/''+(.+?)''+/); if (!t) continue;
      const av = r.slice(0, t.index).replace(/[\s,:]*(?:pour(?: son (?:roman|livre|récit))?)?[\s,:]*$/, '').trim(), ap = r.slice(t.index + t[0].length);
      const auteur = av || ap.match(/^\s*(?:de |d['’])\s*([^(,;<]+)/)?.[1]?.trim() || '', titre = t[1].replace(/'/g, '’').trim();
      if (auteur && auteur.length < 60 && titre && titre.length < 140) out.push({ titre, auteur: auteur.replace(/'/g, '’'), prix, annee, editeur: ap.match(/\(([^()]{2,40})\)/)?.[1]?.trim() || '' });
    }
    return out;
  }
  async function prix(annee, signal) {
    const j = JSON.parse(await charge('https://fr.wikipedia.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&origin=*&page=' + encodeURIComponent('Prix littéraires ' + annee), signal));
    return j.parse ? lisPrix(j.parse.wikitext, annee) : []; // la page de l'année n'existe pas encore
  }
  return { comics, cherche, parIsbn, editions, precise, nouveautes, premiere, prix, _lisPrix: lisPrix, isbn13, norme, utiles, cle, _lisBnf: lisBnf, _regroupe: regroupe };
})();
