/* Tournepage : un clin d'œil dessiné à la couverture-type de chaque maison d'édition.
   Versions simplifiées et transposées dans la palette de l'application, sans logo ni monogramme.

   Pour ajuster une maison :
   re    = comment reconnaître l'éditeur dans une notice
   fond  = couleur du papier ; titre, auteur = couleurs du texte
   texte = place du texte, en centièmes de la largeur : haut, gauche, droite, al (left, center, right), h (hauteur, pour centrer) ou max (hauteur à ne pas dépasser)
   dos   = [fond, texte, bande] du livre couché dans la pile
   decor = formes SVG dans un cadre de 100 sur 150 ; h est un nombre propre à chaque titre, pour varier les illustrations */
'use strict';
const BLANC = '#FFFFFF', NUIT = '#16165C', KLEIN = '#2A2BE0', ROUGE = '#D8241B', VERT = '#007D55', JAUNE = '#FFC814', PALE = '#FFE79A', CIEL = '#8CCBFF', DRAGEE = '#FFF2F6', BRUN = '#8A3B12', GRIS = '#6F6A9C';
const filet = (m, c, e = 1, bas = 150) => `<rect x="${m}" y="${m}" width="${100 - 2 * m}" height="${bas - 2 * m}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
/* Illustration abstraite, différente pour chaque titre */
const image = (h, x, y, l, ht) => { const [c, , a, b] = COUL[(h >>> 4) % 9]; return `<svg x="${x}" y="${y}" width="${l}" height="${ht}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect x="-100" y="-100" width="300" height="300" fill="${c}"/>${MOTIFS[h % MOTIFS.length](a, b)}</svg>`; };
/* Motifs couvrants, pour les couvertures à papier peint */
const TAPIS = [
  (a, b) => [...Array(13).keys()].map(i => `<path d="M-5 ${i * 13}${'l10 -9l10 9'.repeat(6)}" fill="none" stroke="${i % 2 ? a : b}" stroke-width="5"/>`).join(''),
  (a, b) => [...Array(40).keys()].map(i => { const x = (i % 5) * 25 + ((i / 5 | 0) % 2 ? 0 : 12), y = (i / 5 | 0) * 21; return `<circle cx="${x}" cy="${y}" r="9" fill="${a}"/><circle cx="${x}" cy="${y}" r="4" fill="${b}"/>`; }).join(''),
  (a, b) => [...Array(48).keys()].map(i => { const x = (i % 6) * 20, y = (i / 6 | 0) * 20; return `<path d="M${x} ${y}h20l-20 20z" fill="${(i + (i / 6 | 0)) % 2 ? a : b}"/>`; }).join(''),
  (a, b) => [...Array(54).keys()].reverse().map(i => { const x = (i % 6) * 20 + ((i / 6 | 0) % 2 ? 0 : 10), y = (i / 6 | 0) * 18; return `<circle cx="${x}" cy="${y}" r="13" fill="${b}"/><circle cx="${x}" cy="${y}" r="8.5" fill="${a}"/>`; }).join('')
];
const PAPIERS = [[KLEIN, '#FFC814', '#FF9EC4'], ['#FF9EC4', ROUGE, '#FFE3EC'], [VERT, '#FFC814', '#C9A9FF'], [JAUNE, ROUGE, NUIT], [NUIT, '#8CCBFF', '#FF8A1F'], ['#C9A9FF', KLEIN, ROUGE]];
/* Un olivier : tronc noueux et feuillage en petites feuilles */
const olivier = (c, v) => {
  const F = []; for (let i = 0; i < 78; i++) { const g = i * 2.39996, r = Math.sqrt(i / 78), x = 50 + Math.cos(g) * r * 35, y = 88 + Math.sin(g) * r * 20 - (1 - Math.abs(x - 50) / 36) * 4; F.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.6" ry="1.9" fill="${i % 9 === 4 ? v : c}" transform="rotate(${(i * 47) % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`); }
  return `<path d="M42 139q6 -7 4 -16q-2 -9 -12 -17l3 -3q9 6 13 12q1 -9 -2 -17h5q2 9 1 17q5 -8 13 -11l2 3q-10 7 -11 16q0 9 6 16z" fill="${c}"/>${F.join('')}<path d="M24 139h52" stroke="${c}" stroke-width="1.6"/>`;
};
const centre = (haut, plus = {}) => ({ haut, gauche: 13, droite: 13, al: 'center', ...plus });
const MAISONS = {
  gallimard: { nom: 'Gallimard', re: /\bgallimard\b|\bn ?r ?f\b/, fond: DRAGEE, titre: ROUGE, auteur: NUIT, texte: centre(27), dos: ['#FFE3EC', ROUGE, NUIT], decor: () => filet(5.5, NUIT, 1.1) + filet(8.5, ROUGE, .9) + filet(10.6, ROUGE, .9) },
  grasset: { nom: 'Grasset', re: /\bgrasset\b/, fond: PALE, titre: VERT, auteur: BRUN, texte: { haut: 22, gauche: 12, droite: 11, al: 'right' }, dos: [PALE, VERT, BRUN], decor: () => `<path d="M62 134h27" stroke="${BRUN}" stroke-width="1.6"/>` },
  seuil: { nom: 'Seuil', re: /\bseuil\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: centre(26, { gauche: 14, droite: 14 }), dos: [ROUGE, BLANC, BLANC], decor: () => filet(5, ROUGE, 6) },
  minuit: { nom: 'Éditions de Minuit', re: /\bminuit\b/, fond: BLANC, titre: KLEIN, auteur: NUIT, texte: centre(19), ecart: 22, dos: [KLEIN, BLANC, BLANC], decor: () => filet(5, KLEIN, 1.2) },
  actessud: { nom: 'Actes Sud', re: /\bactes sud\b/, etroit: true, fond: DRAGEE, titre: NUIT, auteur: ROUGE, texte: centre(11, { gauche: 8, droite: 8, max: 54 }), dos: ['#FF9EC4', NUIT, ROUGE], decor: h => image(h, 9, 66, 82, 74) },
  flammarion: { nom: 'Flammarion', re: /\bflammarion\b/, fond: BLANC, titre: ROUGE, auteur: NUIT, texte: { haut: 16, gauche: 11, droite: 8, al: 'left' }, dos: [BLANC, ROUGE, ROUGE], decor: () => `<path d="M11 130h78" stroke="${ROUGE}" stroke-width="1.4"/><path d="M11 10h14" stroke="${NUIT}" stroke-width="2.4"/>` },
  albinmichel: { nom: 'Albin Michel', re: /\balbin michel\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: centre(26, { gauche: 14, droite: 14 }), dos: [BLANC, NUIT, ROUGE], decor: () => filet(8, ROUGE, .9) + [[8, 8], [92, 8], [8, 142], [92, 142]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="${NUIT}"/>`).join('') },
  stock: { nom: 'Stock', re: /\bstock\b/, fond: NUIT, titre: CIEL, auteur: BLANC, texte: { haut: 24, gauche: 12, droite: 11, al: 'right' }, dos: [NUIT, CIEL, CIEL], decor: () => '' },
  laffont: { nom: 'Robert Laffont', re: /\blaffont\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: { haut: 92, gauche: 10, droite: 8, al: 'left', max: 53 }, dos: ['#FF8A1F', NUIT, BLANC], decor: h => image(h, 0, 0, 100, 84) + `<rect y="84" width="100" height="2.4" fill="${ROUGE}"/>` },
  pol: { nom: 'P.O.L', re: /\bp ?o ?l\b/, fond: BLANC, titre: KLEIN, auteur: GRIS, sans: true, texte: centre(30, { gauche: 9, droite: 9 }), dos: [BLANC, KLEIN, GRIS], decor: () => '' },
  fayard: { nom: 'Fayard', re: /\bfayard\b/, fond: BLANC, titre: KLEIN, auteur: NUIT, texte: centre(40, { h: 70, gauche: 10, droite: 10 }), dos: [CIEL, NUIT, KLEIN], decor: () => `<path d="M10 30h80M10 120h80" stroke="${KLEIN}" stroke-width="2.6"/><path d="M10 34h80M10 116h80" stroke="${KLEIN}" stroke-width=".9"/>` },
  calmannlevy: { nom: 'Calmann-Lévy', re: /\bcalmann\b/, fond: BLANC, titre: VERT, auteur: NUIT, texte: centre(46, { h: 58, gauche: 8, droite: 8 }), dos: [VERT, BLANC, JAUNE], decor: h => image(h, 0, 0, 100, 150) + `<rect y="43" width="100" height="64" fill="${BLANC}"/>` },
  denoel: { nom: 'Denoël', re: /\bdenoel\b/, fond: '#CFCBE6', titre: NUIT, auteur: ROUGE, texte: centre(46, { h: 58, gauche: 17, droite: 17 }), dos: ['#CFCBE6', NUIT, BLANC], decor: () => `<ellipse cx="50" cy="75" rx="44" ry="43" fill="${BLANC}"/><ellipse cx="50" cy="75" rx="40.5" ry="39.5" fill="none" stroke="${NUIT}" stroke-width=".9"/>` },
  lattes: { nom: 'JC Lattès', re: /\blattes\b/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: { haut: 12, gauche: 10, droite: 8, al: 'left', max: 56 }, dos: ['#C9A9FF', NUIT, ROUGE], decor: h => image(h, 0, 72, 100, 78) },
  verdier: { nom: 'Verdier', re: /\bverdier\b/, fond: JAUNE, titre: NUIT, auteur: NUIT, texte: centre(24), dos: ['#FFF1B8', NUIT, NUIT], decor: () => '' },
  zulma: { nom: 'Zulma', re: /\bzulma\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: centre(27, { gauche: 17, droite: 17, max: 46 }), inverse: true, dos: ['#FF9EC4', NUIT, KLEIN], decor: h => { const [c, a, b] = PAPIERS[(h >>> 4) % PAPIERS.length]; return `<rect width="100" height="150" fill="${c}"/>${TAPIS[h % TAPIS.length](a, b)}<path d="M0 22h100L50 124z" fill="${BLANC}"/>`; } },
  mercure: { nom: 'Mercure de France', re: /\bmercure de france\b/, fond: '#CFE8FF', titre: ROUGE, auteur: BLANC, texte: { haut: 16, gauche: 11, droite: 8, al: 'left' }, ecart: 14, dos: ['#CFE8FF', ROUGE, NUIT], decor: () => `<rect y="12" width="100" height="18" fill="${NUIT}"/>` },
  bourgois: { nom: 'Christian Bourgois', re: /\bbourge?ois\b/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: { haut: 12, gauche: 11, droite: 10, al: 'left', max: 51 }, dos: [BLANC, NUIT, VERT], decor: h => image(h, 14, 69, 72, 64) + `<rect x="11" y="66" width="78" height="70" fill="none" stroke="${NUIT}" stroke-width="1"/>` },
  buchet: { nom: 'Buchet-Chastel', re: /\bbuchet\b/, fond: JAUNE, titre: ROUGE, auteur: NUIT, texte: centre(46, { h: 58, gauche: 10, droite: 10 }), dos: [PALE, ROUGE, ROUGE], decor: () => `<rect y="40" width="100" height="70" fill="${BLANC}"/>` },
  olivier: { nom: 'L’Olivier', re: /\bl olivier\b(?! orban)|^olivier$/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: centre(12, { gauche: 8, droite: 8, max: 49 }), dos: [BLANC, NUIT, VERT], decor: () => olivier(NUIT, VERT) }
};
/* Dessin complet : papier, décor, texte (auteur puis titre, comme sur la plupart des couvertures françaises) */
function couvMaison(m, b, at, tag, h) {
  const t = m.texte, l = 100 - t.gauche - t.droite, n = (b.titre || '').length, mot = Math.max(1, ...String(b.titre).split(/[\s-]+/).map(x => x.length));
  // Corps du titre : le plus grand qui tienne dans la place prévue
  const place = (t.h || t.max || 88) - (m.ecart || 5) - (b.auteurs?.[0]?.length > 18 ? 19 : 10); let corps = Math.min(15, l / mot / .64);
  while (corps > 4.5 && Math.ceil(n * 1.12 * corps * .57 / l) * corps * 1.08 > Math.min(place, n > 24 ? 46 : 34)) corps -= .3;
  corps = corps.toFixed(1);
  const T = `<span class="t" style="font-size:${corps}cqw;color:${m.titre}${m.sans ? ';font-family:var(--texte);font-weight:700' : ''}">${esc(b.titre)}</span>`, A = `<span class="au" style="color:${m.auteur}">${esc(b.auteurs?.[0] || '')}</span>`;
  return `<${tag} class="couv m${m.etroit ? ' etroit' : ''}" lang="fr" style="--c:${m.fond};--f:${m.titre}" ${at}><svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">${m.decor(h)}</svg><span class="tx" style="top:${t.haut}cqw;left:${t.gauche}cqw;right:${t.droite}cqw;text-align:${t.al};gap:${m.ecart || 5}cqw${t.h ? `;height:${t.h}cqw;justify-content:center` : ''}">${m.inverse ? T + A : A + T}</span></${tag}>`;
}
/* Les collections de poche et de jeunesse sont d'autres éditions : elles gardent les couvertures libres */
const HORS = /\bfolio\b|\bpoints\b|\bbabel\b|\bgarnier\b|\bgf\b|\bchamps\b|\bpoche\b|\bj ai lu\b|\bpocket\b|\b10 18\b|\bl imaginaire\b|\bpoesie gallimard\b|\bserie noire\b|\bjeunesse\b|\bjunior\b|\bpleiade\b|\bbouquins\b|\bbd\b|bande dessinee|\bfrance loisirs\b|grand livre du mois/;
const PAR_TITRE = new Map(Object.entries(EDITEURS).flatMap(([k, t]) => t.map(x => [x, k])));
function maisonDe(b) {
  if (b.dessin) return MAISONS[b.dessin] || null;            // choisi à la main ('libre' = couverture libre)
  if (b.genre === 'bd' || b.genre === 'manga') return null;
  const e = Sources.norme(b.editeur), c = e + ' ' + Sources.norme(b.collection);
  if (!e) { // éditeur inconnu : celui de l'édition d'origine, si le livre fait partie de la sélection
    const s = PAR_TITRE.has(b.titre) && SELECTION.find(x => x.titre === b.titre), n = Sources.norme(b.auteurs?.[0]).split(' ').pop();
    return s && Sources.norme(s.auteur).includes(n) ? MAISONS[PAR_TITRE.get(b.titre)] : null;
  }
  if (HORS.test(c)) return null;
  return Object.values(MAISONS).find(m => m.re.test(e)) || null;
}
