/* Tournepage : un clin d'œil dessiné à la couverture-type de chaque maison d'édition.
   Versions simplifiées et transposées dans la palette de l'application, sans logo ni monogramme.

   Pour ajuster une maison :
   re    = comment reconnaître l'éditeur dans une notice
   fond  = couleur du papier ; titre, auteur = couleurs du texte
   texte = place du texte, en centièmes de la largeur : haut, gauche, droite, al (left, center, right), h (hauteur, pour centrer) ou max (hauteur à ne pas dépasser)
   dos   = [fond, texte, bande] du livre couché dans la pile
   dehors = [hauteur, débord] : l'auteur se place au-dessus du cadre qui contient le titre
   variante = couleurs qui changent d'un titre à l'autre (remplace fond, titre, auteur ou dos)
   decor = formes SVG dans un cadre de 100 sur 150 ; h est un nombre propre à chaque titre, pour varier les illustrations */
'use strict';
const BLANC = '#FFFFFF', NUIT = '#16165C', KLEIN = '#2A2BE0', ROUGE = '#D8241B', VERT = '#007D55', JAUNE = '#FFC814', PALE = '#FFE79A', CIEL = '#8CCBFF', DRAGEE = '#FFF2F6', BRUN = '#8A3B12', GRIS = '#6F6A9C';
/* Petit trait centré en bas, à la place du nom de la maison (l = longueur, y = hauteur) */
const signe = (c, l = 24, y = 132) => `<path d="M${50 - l / 2} ${y}h${l}" stroke="${c}" stroke-width="1.6"/>`;
const filet = (m, c, e = 1, bas = 150) => `<rect x="${m}" y="${m}" width="${100 - 2 * m}" height="${bas - 2 * m}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
/* Illustration abstraite, différente pour chaque titre */
const image = (h, x, y, l, ht, sauf) => { const P = COUL.slice(0, 9).filter(([c, , a, b]) => ![].concat(sauf).some(s => [c, a, b].includes(s))), [c, , a, b] = P[(h >>> 4) % P.length]; return `<svg x="${x}" y="${y}" width="${l}" height="${ht}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect x="-100" y="-100" width="300" height="300" fill="${c}"/>${MOTIFS[h % MOTIFS.length](a, b)}</svg>`; };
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
  gallimard: { nom: 'Gallimard', cm: 20.5, re: /\bgallimard\b|\bn ?r ?f\b/, fond: DRAGEE, filets: () => [[9, 1.5, NUIT], [13, 1.5, ROUGE], [17, 1.5, ROUGE]], titre: ROUGE, auteur: NUIT, texte: centre(27, { max: 98 }), decor: () => filet(5.5, NUIT, 1.1) + filet(8.5, ROUGE, .9) + filet(10.6, ROUGE, .9) + signe(NUIT) },
  grasset: { nom: 'Grasset', cm: 20.5, re: /\bgrasset\b/, fond: PALE, titre: VERT, auteur: BRUN, texte: { haut: 22, gauche: 12, droite: 11, al: 'right' }, decor: () => `<path d="M62 134h27" stroke="${BRUN}" stroke-width="1.6"/>` },
  seuil: { nom: 'Seuil', cm: 20.5, re: /\bseuil\b/, sans: true, fond: BLANC, filets: () => [[0, 9, ROUGE]], titre: NUIT, auteur: ROUGE, texte: centre(26, { gauche: 14, droite: 14, max: 98 }), decor: () => filet(5, ROUGE, 6) + signe(ROUGE) },
  minuit: { nom: 'Éditions de Minuit', cm: 18.5, re: /\bminuit\b/, fond: BLANC, titre: KLEIN, auteur: NUIT, texte: centre(19, { max: 106 }), ecart: 22, decor: () => filet(5, KLEIN, 1.2) + signe(KLEIN) },
  actessud: { nom: 'Actes Sud', cm: 21.7, grand: 24, re: /\bactes sud\b/, fond: DRAGEE, titre: NUIT, auteur: ROUGE, texte: centre(10, { gauche: 8, droite: 8, max: 45 }), decor: h => image(h, 9, 60, 82, 81) },
  flammarion: { nom: 'Flammarion', cm: 21, re: /\bflammarion\b/, fond: '#FFF0C2', titre: ROUGE, auteur: '#9E1B14', mesure: true, police: 'sans', corps: 12.5, ecart: 3, policeA: 'titre', texte: { haut: 44, gauche: 10, droite: 11, al: 'right', max: 74 }, decor: () => signe(ROUGE) },
  albinmichel: { nom: 'Albin Michel', cm: 22.5, re: /\balbin michel\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: centre(26, { gauche: 14, droite: 14, max: 98 }), decor: () => filet(8, ROUGE, .9) + signe(NUIT) + [[8, 8], [92, 8], [8, 142], [92, 142]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="${NUIT}"/>`).join('') },
  hamy: { nom: 'Viviane Hamy', cm: 21, re: /\bhamy\b/, fond: ROUGE, tranche: { titre: BLANC }, titre: NUIT, auteur: BLANC, mesure: true, corps: 10.4, dehors: [18.5, 15], texte: centre(30, { gauche: 21, droite: 21, max: 42 }), decor: h => `<rect x="19" y="24" width="62" height="114" fill="${BLANC}" stroke="${NUIT}" stroke-width="1.4"/>` + motif(h, NUIT, ARGENT, 24, 75, 52, 52) + `<path d="M24 132h52" stroke="${NUIT}" stroke-width="1.4"/>` },
  wespieser: { nom: 'Sabine Wespieser', cm: 20.5, re: /\bwespieser\b/, sans: true, majA: true, maj: true, mesure: true, corps: 11, ecart: 4, surligne: true, variante: h => { const [fond, cadre, sa, st] = tire(WESPIESER, h); return { fond, cadre, sa, st, titre: fond, auteur: fond, tranche: { fond, titre: st, auteur: sa } }; }, texte: centre(16, { h: 104, gauche: 11, droite: 11 }), decor: (h, b, m) => `<rect width="100" height="150" fill="${m.cadre}"/><rect x="3.5" y="3.5" width="93" height="143" rx="3.5" fill="${m.fond}"/><rect x="13" y="126" width="74" height="9" rx="3" fill="none" stroke="${m.cadre}" stroke-width="1"/>` },
  rivages: { nom: 'Rivages', cm: 21, re: /\brivages\b/, majA: true, mesure: true, corps: 10, ecart: 3, motParLigne: true, auteur: BLANC, traits: BLANC, variante: h => { const [fond, titre] = tire(RIVAGES, h); return { fond, titre, traits: '#FFFFFFB3' }; }, texte: { haut: 13, gauche: 42, droite: 11, al: 'left', max: 60 }, decor: () => '' },
  arche: { nom: 'L’Arche', cm: 20, re: /^(l )?arche( editeurs?)?$|\barche editeur/, fond: BLANC, policeA: 'titre', grandA: 9, titre: '#B8323C', auteur: NUIT, mesure: true, corps: 11.5, ecart: 2, texte: centre(8, { gauche: 7, droite: 7, max: 60 }), decor: () => signe(NUIT, 10, 138) },
  soussol: { nom: 'Éditions du Sous-sol', cm: 20.5, re: /\bsous ?sol\b/, fond: BLANC, policeA: 'titre', italique: true, motParLigne: true, titre: NUIT, auteur: NUIT, mesure: true, corps: 10, texte: { haut: 8, gauche: 64, droite: 5, al: 'left', max: 34 }, posA: b => { const M = String(b.auteurs?.[0] || '').split(/\s+/), c = Math.min(M.length > 3 ? 6.8 : 8.6, 50 / Math.max(...M.map(x => x.length)) / .58); return `position:absolute;top:0;left:-58cqw;width:58cqw;font-size:${c.toFixed(1)}cqw;line-height:1.02`; }, decor: h => image(h, 24, 47, 71, 96) + `<path d="M6 135h14" stroke="${NUIT}" stroke-width=".5"/>` },
  stock: { nom: 'Stock', cm: 21.5, re: /\bstock\b/, fond: NUIT, titre: CIEL, auteur: BLANC, texte: { haut: 24, gauche: 12, droite: 11, al: 'right' }, decor: () => '' },
  laffont: { nom: 'Robert Laffont', cm: 21.5, re: /\blaffont\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: { haut: 92, gauche: 10, droite: 8, al: 'left', max: 53 }, decor: h => image(h, 0, 0, 100, 84) + `<rect y="84" width="100" height="2.4" fill="${ROUGE}"/>` },
  pol: { nom: 'P.O.L', cm: 20.5, re: /\bp ?o ?l\b/, fond: BLANC, titre: KLEIN, auteur: GRIS, sans: true, texte: centre(30, { gauche: 9, droite: 9, max: 96 }), decor: () => signe(KLEIN, 9) },
  fayard: { nom: 'Fayard', cm: 21.5, re: /\bfayard\b/, fond: BLANC, titre: KLEIN, auteur: NUIT, texte: centre(40, { h: 70, gauche: 10, droite: 10 }), decor: () => `<path d="M10 30h80M10 120h80" stroke="${KLEIN}" stroke-width="2.6"/><path d="M10 34h80M10 116h80" stroke="${KLEIN}" stroke-width=".9"/>` },
  calmannlevy: { nom: 'Calmann-Lévy', cm: 22.5, re: /\bcalmann\b/, fond: BLANC, titre: VERT, auteur: NUIT, texte: centre(46, { h: 58, gauche: 8, droite: 8 }), decor: h => image(h, 0, 0, 100, 150) + `<rect y="43" width="100" height="64" fill="${BLANC}"/>` },
  denoel: { nom: 'Denoël', cm: 20.5, re: /\bdenoel\b/, fond: '#CFCBE6', titre: NUIT, auteur: ROUGE, texte: centre(46, { h: 58, gauche: 17, droite: 17 }), decor: () => `<ellipse cx="50" cy="75" rx="44" ry="43" fill="${BLANC}"/><ellipse cx="50" cy="75" rx="40.5" ry="39.5" fill="none" stroke="${NUIT}" stroke-width=".9"/>` },
  lattes: { nom: 'JC Lattès', cm: 22.5, re: /\blattes\b/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: { haut: 12, gauche: 10, droite: 8, al: 'left', max: 56 }, decor: h => image(h, 0, 72, 100, 78) },
  verdier: { nom: 'Verdier', cm: 22, re: /\bverdier\b/, fond: JAUNE, titre: NUIT, auteur: NUIT, texte: centre(24, { max: 100 }), decor: () => signe(NUIT) },
  zulma: { nom: 'Zulma', cm: 19, re: /\bzulma\b/, fond: BLANC, titre: NUIT, auteur: NUIT, majA: true, texte: centre(27, { gauche: 17, droite: 17, max: 46 }), tete: h => { const [c, a, b] = PAPIERS[(h >>> 4) % PAPIERS.length]; return `<svg viewBox="0 0 24 48" preserveAspectRatio="xMidYMid slice"><rect x="-10" y="-10" width="120" height="170" fill="${c}"/>${TAPIS[h % TAPIS.length](a, b)}</svg>`; }, decor: h => { const [c, a, b] = PAPIERS[(h >>> 4) % PAPIERS.length]; return `<rect width="100" height="150" fill="${c}"/>${TAPIS[h % TAPIS.length](a, b)}<path d="M0 22h100L50 124z" fill="${BLANC}"/>`; } },
  mercure: { nom: 'Mercure de France', cm: 20.5, re: /\bmercure de france\b/, fond: '#CFE8FF', tranche: { auteur: NUIT }, titre: ROUGE, auteur: BLANC, texte: { haut: 16, gauche: 11, droite: 8, al: 'left', max: 108 }, ecart: 14, decor: () => `<rect y="12" width="100" height="18" fill="${NUIT}"/>` + signe(NUIT) },
  bourgois: { nom: 'Christian Bourgois', cm: 20, re: /\bbourge?ois\b/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: { haut: 12, gauche: 11, droite: 10, al: 'left', max: 51 }, decor: h => image(h, 14, 69, 72, 64) + `<rect x="11" y="66" width="78" height="70" fill="none" stroke="${NUIT}" stroke-width="1"/>` },
  buchet: { nom: 'Buchet-Chastel', cm: 19, re: /\bbuchet\b/, fond: JAUNE, titre: ROUGE, auteur: NUIT, texte: centre(46, { h: 58, gauche: 10, droite: 10 }), decor: () => `<rect y="40" width="100" height="70" fill="${BLANC}"/>` },
  olivier: { nom: 'L’Olivier', cm: 22, re: /\bl olivier\b(?! orban)|^olivier$/, fond: BLANC, titre: NUIT, auteur: NUIT, texte: centre(12, { gauche: 8, droite: 8, max: 49 }), decor: () => olivier(NUIT, VERT) }
};
/* Collections de poche et collections célèbres, reconnues avant les maisons d'édition */
/* Babel : fond sombre de l'illustration et ses deux couleurs ; logo = triangle en bas à droite */
const BABELS = [[NUIT, '#2B3A8F', '#C2A45A'], ['#1E4D3A', '#4C7A55', '#D9C38A'], ['#3B1F2B', '#7A3A3A', '#D7A86E'], ['#22304A', '#5C6F8F', '#C9B79C'], ['#2E2440', '#6B4F8F', '#E0B7A0'], ['#3A2A1A', '#8A5A2B', '#E3C98F']];
const logoBabel = c => `<path d="M88.5 126.5l6 11H82.5z" fill="${c}"/><path d="M83.2 140.3h10.6" stroke="${c}" stroke-width="1.3"/>`;
const PRUNE = '#9B1D5A', ROSE = '#FF9EC4', ORANGE = '#FF8A1F', LILAS = '#C9A9FF', ARGENT = '#CFCBE6', VIOLET = '#6B3FA0';
/* Pavillons poche : fond, couleurs de l'illustration */
const PAVILLONS = [[ROUGE, ORANGE, ROSE], [KLEIN, CIEL, JAUNE], ['#0B6E7A', JAUNE, ROSE], [VIOLET, ROSE, ORANGE], [VERT, JAUNE, CIEL]];
/* Sabine Wespieser : fond, cadre, étiquette de l'auteur, étiquettes du titre */
const WESPIESER = [['#F6DEC4', '#D9B99B', '#4F67B5', '#5E9E45'], ['#DDEFF5', '#A9CBD8', ROUGE, '#2B3A8F'], ['#F7E3EA', '#E2B9C7', '#0B6E7A', VIOLET], ['#FFF3C4', '#E8D28A', NUIT, '#D2561B'], ['#E6E1F5', '#C3B9E3', VERT, ROUGE]];
/* Rivages : fond sourd, couleur du titre */
const RIVAGES = [['#5A5078', '#F08A80'], ['#2F4A5C', '#F2C14E'], ['#6B2E3F', '#F6B7C6'], ['#38513B', '#F2D88A'], ['#283041', '#8CCBFF']];
const tire = (T, h) => T[(h >>> 7) % T.length];
const plage = (y, ht, c) => `<rect y="${y}" width="100" height="${ht}" fill="${c}"/>`;
/* Motif posé sans fond (illustration détourée) ou agrandi à toute la page */
const motif = (h, a, b, x, y, l, ht, cadrage = 'xMidYMax meet') => `<svg x="${x}" y="${y}" width="${l}" height="${ht}" viewBox="0 0 100 100" preserveAspectRatio="${cadrage}">${MOTIFS[h % MOTIFS.length](a, b)}</svg>`;
/* Coins arrondis d'une image, découpés dans la couleur du papier */
const coins = (x, y, l, ht, c, q = 7) => `<path d="M${x - 1} ${y - 1}h${l + 2}v${ht + 2}h${-l - 2}zM${x + q} ${y}q${-q} 0 ${-q} ${q}v${ht - 2 * q}q0 ${q} ${q} ${q}h${l - 2 * q}q${q} 0 ${q} ${-q}v${-(ht - 2 * q)}q0 ${-q} ${-q} ${-q}z" fill="${c}" fill-rule="evenodd"/>`;
/* Trame de gros points, comme une affiche pop */
const trame = c => [...Array(12).keys()].flatMap(j => [...Array(9).keys()].map(i => `<circle cx="${i * 12.5 + (j % 2 ? 6.25 : 0)}" cy="${66 + j * 8}" r="${(1 + j * .48).toFixed(1)}" fill="${c}"/>`)).join('');
/* Pléiade : la couleur du cuir suit le siècle de l'œuvre */
const cuir = b => { const n = anneeO(b) || 1950; return n >= 1900 ? '#A85518' : n >= 1800 ? VERT : n >= 1700 ? KLEIN : n >= 1600 ? '#B01F18' : n >= 1500 ? '#6E2F14' : n >= 500 ? VIOLET : '#1F5B4A'; };
/* Totem : une palette par illustration [fond, forme 1, forme 2, auteur, titre], dans l'ordre des motifs ; les textes reprennent les deux couleurs des formes */
const TOTEMS = [
  [PALE, '#C8502A', '#14594F', '#14594F', '#BF4420'],
  ['#E6DAFF', VIOLET, '#D1356F', '#5A3190', '#C2296A'],
  ['#CFE8FF', KLEIN, NUIT, NUIT, KLEIN],
  ['#FFE3EC', '#D1356F', KLEIN, KLEIN, '#C8286A'],
  ['#DDF1E4', VERT, '#E0600F', '#00633F', '#C24E08'],
  ['#CDEFF0', '#0B6E7A', ROUGE, '#0B5C68', ROUGE],
  ['#FFE0C2', '#8A3B12', VERT, '#7A3310', '#00704A'],
  ['#FFF0B8', ROUGE, NUIT, NUIT, ROUGE],
  ['#E6EDD3', '#4C7A28', '#C8502A', '#3B611D', '#B5431A']
];
/* Pocket : fond de l'illustration, ses deux couleurs, puis celle de l'auteur */
const POCKETS = [[CIEL, VERT, ROSE, VIOLET], [LILAS, KLEIN, JAUNE, KLEIN], [PALE, ROUGE, VERT, '#B01F18'], [ROSE, VIOLET, ORANGE, '#B0307A'], ['#BFE5CF', '#0B6E7A', ORANGE, '#0B6E7A'], [ORANGE, NUIT, ROSE, '#B4470F'], [KLEIN, ROSE, JAUNE, KLEIN]];
/* Champion Classiques : bordure rouge veinée comme un papier marbré (l = largeur, ht = hauteur) */
const marbre = (h, l, ht, c, fonce, clair) => `<svg width="${l}" height="${ht}" viewBox="0 0 ${l} ${ht}"><rect width="${l}" height="${ht}" fill="${c}"/>${[...Array(13).keys()].map(i => { const p = 17 + h % 9, a = 5 + (h >>> 4) % 5, y = i * 3.6 - 8; return `<path d="M${-p * 1.5 + (h >>> 8) % 12} ${y}q${p / 2} ${a * 2} ${p} 0${`t${p} 0`.repeat(9)}" fill="none" stroke="${[fonce, c, fonce, clair][i % 4]}" stroke-width="${[2.6, 1, .9, 1.1][i % 4]}"/>`; }).join('')}</svg>`;
/* Folio : les deux couleurs de l'illustration, puis celle de l'auteur, qui en reprend une (assombrie si elle est trop claire sur le blanc) */
const FOLIOS = [[KLEIN, ROSE, KLEIN], [ROUGE, JAUNE, ROUGE], [VERT, ORANGE, VERT], [ORANGE, KLEIN, '#B85200'], [NUIT, CIEL, '#1C6DB5'], [VIOLET, JAUNE, VIOLET]];
/* Librio : une palette par illustration [fond, forme 1, forme 2, titre, auteur et filets], dans l'ordre des motifs */
const DUOS = [
  ['#0F4C81', '#4FB3E3', '#F08A24', '#D4660A', '#0F4C81'],
  ['#F6B83C', VERT, '#E4572E', VERT, '#B23A14'],
  ['#14594F', '#8FE3C0', JAUNE, '#A87400', '#14594F'],
  [NUIT, ROSE, '#FF6F91', '#D1356F', NUIT],
  ['#0B6E7A', '#8FDCD6', ROUGE, ROUGE, '#0B5C68'],
  [CIEL, KLEIN, ROUGE, KLEIN, ROUGE],
  [VIOLET, '#FF9EC4', LILAS, '#C2377E', VIOLET],
  [JAUNE, ROUGE, NUIT, ROUGE, NUIT],
  ['#8A3B12', ORANGE, PALE, '#D4660A', '#8A3B12']
];
/* cm = hauteur réelle du livre, pour les étagères et la pile (grand = celle des gros volumes, quand la maison a deux formats).
   Une collection sans cm est un poche : tous les poches ont la même hauteur */
const POCHES = {
  foliojunior: { nom: 'Folio Junior', re: /\bfolio (junior|cadet|benjamin)\b/, variante: h => { const [c, f] = COUL[(h >>> 3) % 9]; return { fond: c, titre: f, auteur: f }; }, texte: centre(9, { gauche: 8, droite: 8, max: 46 }), decor: (h, b, m) => image(h * 7 + 3 >>> 0, 8, 58, 84, 78, m.fond) + coins(8, 58, 84, 78, m.fond) + plage(141, 9, BLANC) },
  foliopolicier: { nom: 'Folio Policier', re: /\bfolio policier\b/, fond: NUIT, titre: JAUNE, auteur: BLANC, trait: JAUNE, texte: { haut: 11, gauche: 9, droite: 8, al: 'left', max: 58 }, decor: h => motif(h, JAUNE, GRIS, 0, 74, 100, 76, 'xMidYMax slice') },
  totem: { nom: 'Totem', re: /\btotem\b/, fond: BLANC, mesure: true, police: 'anton', maj: true, corps: 10.5, ecart: 2.5, nomme: { police: 'anton', petit: 9, grand: 17, maj: true }, variante: h => { const [ciel, x, y, auteur, titre] = TOTEMS[h % TOTEMS.length]; return { ciel, x, y, auteur, titre }; }, texte: { haut: 11, gauche: 11, droite: 10, al: 'right', max: 53 }, decor: (h, b, m) => `<rect x="4" y="4" width="92" height="142" fill="${m.ciel}"/>` + motif(h, m.x, m.y, 4, 67, 92, 79, 'xMidYMid slice') + coins(4, 4, 92, 142, BLANC) + `<circle cx="83" cy="132" r="7" fill="${BLANC}" stroke="${m.auteur}" stroke-width="1.8"/><circle cx="83" cy="132" r="2.6" fill="${m.titre}"/>` },
  folioessais: { nom: 'Folio Essais', re: /\bfolio (essais|histoire|actuel|documents|biographies)\b/, fond: BLANC, titre: ROUGE, auteur: NUIT, sans: true, texte: { haut: 12, gauche: 10, droite: 8, al: 'left', max: 62 }, decor: h => image(h, 10, 82, 44, 44) + plage(138, 12, ROUGE) },
  folio: { nom: 'Folio', re: /\bfolio(plus)?\b/, fond: BLANC, titre: NUIT, borne: true, variante: h => ({ auteur: tire(FOLIOS, h)[2] }), texte: { haut: 11, gauche: 9, droite: 8, al: 'left', max: 50 }, decor: h => { const [x, y] = tire(FOLIOS, h); return motif(h, x, y, 4, 60, 92, 90); } },
  livredepoche: { nom: 'Le Livre de Poche', borne: true, re: /\blivre de poche\b|librairie generale francaise|\blgf\b/, fond: BLANC, ovale: ROUGE, titre: ROUGE, auteur: NUIT, texte: centre(9, { h: 38, gauche: 8, droite: 8 }), decor: h => image(h, -.5, 52, 101, 67, [ROUGE, BLANC]) + `<ellipse cx="85" cy="135" rx="6.2" ry="9.4" fill="${ROUGE}"/>` },
  pocket: { nom: 'Pocket', re: /\bpocket\b|\bpkj\b/, fond: BLANC, tranche: { fond: BLANC }, titre: NUIT, mesure: true, majA: true, corps: 11.6, ecart: 2.6, variante: h => { const [ciel, x, y, auteur] = tire(POCKETS, h); return { ciel, x, y, auteur }; }, texte: centre(26.5, { h: 43, gauche: 7, droite: 7 }), decor: (h, b, m) => `<rect x="5" y="5" width="90" height="140" fill="${m.ciel}"/>` + motif(h * 7 + 2 >>> 0, m.y, m.x, 5, 5, 90, 20, 'xMidYMid slice') + motif(h, m.x, m.y, 5, 71, 90, 74, 'xMidYMax slice') + plage(25, 46, BLANC) + coins(5, 5, 90, 140, BLANC, 5) + `<path d="M36 146v-11h28v11z" fill="${BLANC}"/><path d="M40 140.5h20" stroke="${NUIT}" stroke-width="3.4"/>` },
  champion: { nom: 'Champion Classiques', cm: 19, re: /\bchampion classiques?\b(?! francais)/, fond: BLANC, titre: '#9E1B14', auteur: NUIT, filets: () => [[0, 9, ROUGE]], mesure: true, corps: 12, ecart: 3, texte: { haut: 41, gauche: 26, droite: 7, al: 'left', max: 50 }, decor: h => marbre(h, 100, 27, ROUGE, '#9E1B14', '#F08A80') + `<rect y="21" width="50" height="10" fill="#7A120D"/><path d="M8 26h24" stroke="${BLANC}" stroke-width="1.4"/>` + ((([c, x, y]) => `<rect x="12" y="96" width="76" height="30" fill="${c}"/>` + motif(h, x, y, 12, 96, 76, 30, 'xMidYMid slice'))(tire([[PALE, VERT, ROUGE], [PALE, '#0B6E7A', ORANGE], ['#DDF1E4', '#9E1B14', VERT], ['#FFE0C2', VERT, '#9E1B14']], h))) + `<rect x="12" y="96" width="76" height="30" fill="none" stroke="#9E1B14" stroke-width="1"/>` + signe('#9E1B14', 9, 137) },
  classiquesjaunes: { nom: 'Classiques jaunes', re: /\bclassiques? jaunes?\b|\b(garnier|bordas|dunod)\b.* classiques garnier\b|^classiques garnier ?$/, fond: JAUNE, titre: '#C01A12', auteur: NUIT, mesure: true, corps: 10.6, ecart: 3, texte: { haut: 20, gauche: 13, droite: 6, al: 'left', max: 92 }, decor: () => `<rect x="13" y="126" width="13" height="13" fill="#C01A12"/><path d="M30 129.8h26M30 135.2h18" stroke="${NUIT}" stroke-width="1.5"/>` },
  jailu: { nom: 'J’ai lu', re: /^(?!.*\blibrio\b).*\bj ai lu\b/, fond: NUIT, titre: BLANC, auteur: ROSE, texte: { haut: 99, gauche: 9, droite: 8, al: 'left', max: 46 }, decor: h => image(h, 0, 0, 100, 100, ROUGE) + `<path d="M0 96L100 80v12L0 108z" fill="${ROUGE}"/><path d="M0 100L100 84v66H0z" fill="${NUIT}"/>` },
  dixhuit: { nom: '10/18', re: /\b10 18\b/, variante: h => { const [c, p, t] = tire([[JAUNE, ROUGE, NUIT], [ROSE, KLEIN, NUIT], [CIEL, ROUGE, NUIT], [ORANGE, NUIT, NUIT], [LILAS, ORANGE, NUIT]], h); return { fond: c, titre: t, auteur: t, point: p }; }, sans: true, corps: 18, texte: { haut: 10, gauche: 9, droite: 7, al: 'left', max: 54 }, decor: (h, b, m) => trame(m.point) },
  points: { nom: 'Points', re: /\bpoints\b/, sans: true, borne: true, tranche: { bloc: NUIT }, fond: BLANC, titre: NUIT, auteur: ROUGE, texte: { haut: 97, gauche: 10, droite: 8, al: 'left', max: 47 }, decor: h => image(h, 8, 8, 84, 82) },
  pavillons: { nom: 'Pavillons poche', re: /\bpavillons? poches?\b/, sans: true, mesure: true, corps: 11, ecart: 3.5, grandA: 15, bornes: BLANC, titre: BLANC, auteur: BLANC, variante: h => ({ fond: tire([ROUGE, KLEIN, '#0B6E7A', VIOLET, VERT, '#D2561B'], h) }), texte: centre(18, { h: 106, gauche: 12, droite: 12 }), decor: () => signe(BLANC, 14, 138) },
  babelnoir: { nom: 'Babel noir', re: /\bbabel noir\b/, fond: NUIT, sans: true, tranche: { fond: BLANC, titre: NUIT, auteur: ROUGE, triangle: ROUGE }, titre: BLANC, auteur: ROUGE, mesure: true, corps: 9, ecart: 3, nomme: { police: 'sans', petit: 13, grand: 15, maj: true }, variante: h => { const [x, y] = tire([[KLEIN, CIEL], ['#2B3A8F', ARGENT], [VIOLET, LILAS], ['#0B4F6C', CIEL]], h); return { x, y }; }, texte: { haut: 10, gauche: 11, droite: 12, al: 'left', max: 58 }, decor: (h, b, m) => motif(h, m.x, m.y, 0, 78, 100, 72, 'xMidYMax slice') + `<rect x="2.6" y="2.6" width="94.8" height="144.8" fill="none" stroke="${ROUGE}" stroke-width="5.2"/>` + logoBabel(ROUGE) },
  babel: { nom: 'Babel', re: /\bbabel\b/, sans: true, tranche: { fond: BLANC, titre: NUIT, auteur: NUIT, triangle: NUIT }, titre: BLANC, auteur: BLANC, mesure: true, corps: 9, ecart: 2.6, nomme: { police: 'sans', petit: 7.2, grand: 7.2, maj: true }, variante: h => { const [fond, x, y] = tire(BABELS, h); return { fond, x, y }; }, texte: { haut: 84, gauche: 45, droite: 6, al: 'left', max: 38 }, decor: (h, b, m) => motif(h, m.x, m.y, -10, -5, 120, 160, 'xMidYMid slice') + `<path d="M40 150V87a8 8 0 0 1 8-8h52v71z" fill="${m.fond}"/>` + logoBabel(BLANC) },
  gf: { nom: 'GF', re: /\bgf\b|\bgarnier flammarion\b/, variante: h => { const c = tire([KLEIN, VERT, ORANGE, ROUGE, VIOLET, ROSE], h); return { fond: c }; }, tranche: { fond: BLANC }, filets: m => [[0, 8, m.fond]], titre: NUIT, auteur: NUIT, texte: centre(13, { gauche: 13, droite: 13, max: 44 }), decor: h => `<rect x="6" y="6" width="88" height="138" fill="${BLANC}"/>` + image(h, 12, 59, 76, 79) },
  imaginaire: { nom: 'L’Imaginaire', re: /gallimard.*\bl imaginaire\b/, fond: BLANC, auteur: NUIT, variante: h => { const c = tire([KLEIN, ROUGE, VERT, VIOLET, '#B4470F', '#B0307A'], h); return { titre: c, sans: h % 3 === 0 }; }, corps: 20, ligne: .92, texte: { haut: 20, gauche: 9, droite: 7, al: 'left', max: 112 }, decor: () => '' },
  poesie: { nom: 'Poésie Gallimard', re: /gallimard.*\bpoesie\b/, fond: BLANC, titre: PRUNE, auteur: NUIT, texte: centre(14, { gauche: 8, droite: 8, max: 46 }), decor: h => [[CIEL, KLEIN], [ROSE, ROUGE], [PALE, ORANGE], [LILAS, VIOLET]].map(([c, p], i) => `<rect x="${i * 25}" y="84" width="25" height="38" fill="${c}"/>` + motif(h, p, c, i * 25, 84, 25, 38, 'xMidYMid slice')).join('') },
  serienoire: { nom: 'Série Noire', cm: 21, re: /\bserie noire\b/, fond: NUIT, filets: () => [[9, 2.5, BLANC]], titre: JAUNE, auteur: BLANC, texte: centre(36, { h: 74, gauche: 14, droite: 14 }), corps: 17, decor: () => filet(4, BLANC, 2.2) },
  pleiade: { nom: 'La Pléiade', cm: 17.5, re: /\bpleiade\b/, filets: () => [[8, 1.5, '#FFD766'], [12, 1.5, '#FFD766'], [30, 1.5, '#FFD766'], [34, 1.5, '#FFD766']], titre: '#FFD766', auteur: '#FFD766', variante: (h, b) => { const c = cuir(b); return { fond: c }; }, texte: centre(42, { h: 62, gauche: 16, droite: 10 }), decor: () => [7, 10, 13, 34, 37, 109, 112, 133, 136, 139].map(y => `<path d="M6 ${y}h94" stroke="#FFD766" stroke-width="1"/>`).join('') },
  ecoledesloisirs: { nom: 'L’École des loisirs', re: /\becole des loisirs\b/, titre: NUIT, auteur: NUIT, variante: h => { const c = tire([CIEL, PALE, ROSE, LILAS, '#FFC48A'], h); return { fond: c }; }, texte: centre(12, { gauche: 9, droite: 9, max: 44 }), decor: h => `<rect x="13" y="60" width="74" height="74" fill="${BLANC}"/>` + image(h * 3 + 2 >>> 0, 16, 63, 68, 68) },
  librio: { nom: 'Librio', re: /\blibrio\b/, fond: BLANC, mesure: true, police: 'anton', maj: true, corps: 16, ecart: 4.5, regles: true, variante: h => { const [haut, x, y, titre, auteur] = DUOS[h % DUOS.length]; return { haut, x, y, titre, auteur }; }, texte: centre(98, { h: 48, gauche: 8, droite: 8 }), decor: (h, b, m) => `<rect width="100" height="97" fill="${m.haut}"/>` + motif(h, m.x, m.y, 0, 0, 100, 97, 'xMidYMid slice') + `<path d="M32 97.5L50 80L68 97.5z" fill="${BLANC}"/><path d="M44.5 92.6h11" stroke="${m.titre}" stroke-width="1.8"/>` },
  quarto: { nom: 'Quarto', cm: 20.5, re: /\bquarto\b/, fond: BLANC, titre: NUIT, auteur: ROUGE, mesure: true, police: 'sans', corps: 9.5, ecart: 4, nomme: { police: 'titre', petit: 8, grand: 18 }, texte: { haut: 6, gauche: 9, droite: 8, al: 'left', max: 55 }, decor: h => `<rect y="62" width="100" height="88" fill="${NUIT}"/>` + motif(h, ARGENT, GRIS, 0, 62, 100, 88, 'xMidYMid slice') + `<rect x="56" y="134" width="44" height="9" fill="${BLANC}"/><path d="M61 138.5h15" stroke="${ROUGE}" stroke-width="1.8"/><path d="M79 138.5h15" stroke="${NUIT}" stroke-width="1.8"/>` }
};
/* Livres anciens, sans édition particulière : reliure d'une couleur, avec « dorures » d'une seconde couleur (cadre, étiquette du titre, nerfs de la tranche).
   Grand format ou poche. Choisis à la main, ou d'office pour une édition d'avant 1950 dont la maison n'a pas de dessin ; la couleur se choisit depuis la fiche */
/* tons = [couleur du livre, dorures et étiquette, texte de l'étiquette] */
const TONS_ANCIENS = [[ROUGE, JAUNE, '#7A1030'], [KLEIN, JAUNE, NUIT], [VERT, JAUNE, '#063D2A'], [VIOLET, ROSE, NUIT], [NUIT, ORANGE, NUIT], ['#A85518', PALE, '#5A2A08']];
const ancienVariante = (h, b) => { const p = TONS_ANCIENS[(b.couleur ?? h >>> 5) % TONS_ANCIENS.length]; return { p, fond: p[0], titre: p[2], auteur: p[2], tranche: { titre: p[1], auteur: p[1] } }; };
const coinsDores = (a, c) => [[a, a], [100 - a, a], [a, 150 - a], [100 - a, 150 - a]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}"/>`).join('');
const ANCIENS = {
  ancien: { nom: 'Livre ancien relié', ancien: true, cm: 22, inverse: true, mesure: true, corps: 11, ecart: 3, tons: TONS_ANCIENS, variante: ancienVariante,
    filets: m => [[8, 1.6, m.p[1]], [12, 1.6, m.p[1]], [28, 1.6, m.p[1]], [32, 1.6, m.p[1]]],
    texte: centre(27, { h: 46, gauche: 18, droite: 18 }),
    decor: (h, b, m) => `<rect x="6" y="6" width="88" height="138" rx="9" fill="none" stroke="${m.p[1]}" stroke-width="1.7"/><rect x="10" y="10" width="80" height="130" rx="6.5" fill="none" stroke="${m.p[1]}" stroke-width=".8"/>` + coinsDores(15.5, m.p[1]) + `<rect x="14" y="23" width="72" height="54" rx="10" fill="${m.p[1]}"/>` },
  ancienpoche: { nom: 'Livre ancien de poche', ancien: true, cm: 17, inverse: true, mesure: true, corps: 11, ecart: 3, tons: TONS_ANCIENS, variante: ancienVariante,
    filets: m => [[7, 1.5, m.p[1]], [11, 1.5, m.p[1]]],
    texte: centre(24, { h: 46, gauche: 17, droite: 17 }),
    decor: (h, b, m) => `<rect x="6" y="6" width="88" height="138" rx="9" fill="none" stroke="${m.p[1]}" stroke-width="1.7"/>` + coinsDores(12.5, m.p[1]) + `<rect x="13" y="20" width="74" height="54" rx="10" fill="${m.p[1]}"/>` }
};
const ancienDe = b => { const an = +(String(b.annee || '').match(/\d{4}/)?.[0] || 0); return an > 1400 && an < 1950 && !['bd', 'manga', 'comics'].includes(b.genre) ? b.format === 'poche' || b.haut >= 10 && b.haut <= 18 ? ANCIENS.ancienpoche : ANCIENS.ancien : null; };
const COLLECTIONS = { ...POCHES, ...MAISONS, ...ANCIENS };
const habille = (m, b) => m.variante ? { ...m, ...m.variante(hache(norme(b.titre) + 'm'), b) } : m;
/* Largeur de chaque lettre dans chaque police de titre (en 1/80 de corps), pour que les titres des sagas tiennent dans la place prévue */
const CHASSE = {"sans": ":;DYXj\\7??HR;H9LXBPTVTULUU:;RRRMs\\Y\\]US^^:RYSk`aWaZXS^\\sYZT?L?RGTPUPUQBUS78P7gSSUUBL@RPhPTLC:CR;", "titre": "7<FSSdi5KKSS;:;ISSSSSSSSSS;;KSKJce\\]cZXccDUeVjeaZaaW[ecvcaZKIKKKKPVMWMEQY@A^@pYSXWNIHYUrSULKKKX;", "didot": "?;EMLk_4AACU5B::QJPPOQRIPP:<RWRGb_\\T_[W[`A<aWl^\\S]XLX_]t_ZX?R?KJ=KOFSH=MS:6Q:iSNRPDD=SMbLNHK4KU?", "cinzel": "79@QP^d3EEBI5A5EWBTPUOUOSU55JIIHr\\YaeVSfhBB`TohiWj_QXe]q][XDEDOKNWSZ_PN]_?>YOhaaR`XLS[ViWVTA8AK7", "anton": "65EOHxM4::G?6<5CK=KKKKKKKK67=<=JhJIIJDCJK5HIC_KJIJIHCII\\JGD<C<I@<JKJKJ9KK68J7`KKKK?I;KH[HHB>4>J6"};
const large = (mot, P = CHASSE.titre) => [...mot.normalize('NFD').replace(/[\u0300-\u036f\u2060]/g, '').replace(/[’‘]/g, '\x7f').replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/\u00a0/g, ' ')].reduce((s, x) => { const k = x.charCodeAt(0) - 32; return s + (P.charCodeAt(k >= 0 && k < 96 ? k : 78) - 35) / 80; }, 0);
const CORPS = { titre: [13.5, 1.1], sans: [14, 1.12], didot: [15, 1.1], cinzel: [13, 1.12], anton: [17, 1.24] }; // taille maximale et interligne
const corpsTitre = (titre, l, place, police, plafond) => {
  const P = CHASSE[police] || CHASSE.titre, [base, li] = CORPS[police] || CORPS.titre, max = plafond || base;
  const M = String(titre || '').split(/ |(?<=-)(?!\u2060)/).map(w => [large(w, P) * 1.03, /-$/.test(w) ? 0 : large(' ', P)]); let c = Math.min(max, l / Math.max(.3, ...M.map(w => w[0])));
  const lignes = () => { let k = 1, x = 0; for (const [w, e] of M) { if (x && (x + w) * c > l) { k++; x = 0; } x += w + e; } return k; };
  while (c > 4.5 && lignes() * c * li > place) c -= .3; return Math.floor(c * 10) / 10;
};
/* Tranche du livre (étagères, pile de l'accueil) : mêmes fond, couleurs et polices que la couverture.
   tranche = ce qui diffère sur le dos ; filets = traits répétés aux deux bouts, [distance du bord, épaisseur, couleur] ; ovale = pastille en haut ; tranche.triangle = petit triangle en bas (Babel) ; tranche.bloc = pavé en haut (Points) ; tete = motif qui occupe le haut de la tranche (Zulma) */
const dosDe = b => {
  const m0 = maisonDe(b); if (!m0) { const [c, f] = teinte(b); return { fond: c, titre: f, auteur: f, pt: 'titre', pa: 'sans', filets: [] }; }
  const m = habille(m0, b), t = m.tranche || {};
  return { fond: t.fond || m.ciel || m.fond, titre: t.titre || m.titre, auteur: t.auteur || m.auteur, pt: m.sans ? 'sans' : m.police || 'titre', pa: m.nomme?.police || m.policeA || 'sans', maj: !!m.maj, majA: !!(m.majA || m.nomme?.maj), filets: m.filets?.(m) || [], ovale: m.ovale || '', triangle: t.triangle || '', bloc: t.bloc || '', tete: m.tete ? m.tete(hache(norme(b.titre) + 'm')) : '', texte: m.bd ? titreDos(b, m) : '' };
};
/* Dessin complet : papier, décor, texte (auteur puis titre, comme sur la plupart des couvertures françaises) */
/* Nom de l'auteur mis en avant : prénoms en petit, nom en grand (les particules restent avec le nom) */
const PARTICULE = /^(de|du|des|la|le|von|van|der|den|di|da|del|el|al)$/i;
const nomEnGrand = (a, l, g, c) => {
  const M = String(a || '').split(/\s+/).filter(Boolean); let i = Math.max(0, M.length - 1); while (i > 1 && PARTICULE.test(M[i - 1])) i--;
  const P = CHASSE[g.police], li = g.maj ? 1.12 : CORPS[g.police][1], u = s => g.maj ? s.toUpperCase() : s, taille = (s, max) => Math.floor(Math.min(max, l / Math.max(.3, large(u(s), P) * 1.04)) * 10) / 10;
  const pre = M.slice(0, i).join(' '), nom = M.slice(i).join(' '), x = taille(pre, g.petit), y = taille(nom, g.grand);
  const s = (t, z) => `<span style="display:block;white-space:nowrap;font-size:${z}cqw">${esc(t)}</span>`;
  return { h: ((pre ? x : 0) + (nom ? y : 0)) * li, html: `<span class="au" style="color:${c};font-family:${famille(g.police)};line-height:${li}${g.maj ? ';text-transform:uppercase' : ''}">${pre ? s(pre, x) : ''}${nom ? s(nom, y) : ''}</span>` };
};
const famille = p => p === 'sans' ? 'var(--texte);font-weight:700' : p === 'titre' ? 'var(--titre);font-weight:400' : `${p},var(--titre);font-weight:400`;
/* Nom d'auteur en grand sur toute la largeur ; s'il le faut (deux = true), sur deux lignes plutôt que trop petit */
const tailleNom = (nom, l, plafond, ch, deux) => { const w = Math.max(1, large(nom, ch) * 1.04), un = l / w; return deux && un < plafond * .78 && nom.includes(' ') ? `;font-size:${Math.min(plafond, 1.9 * l / w).toFixed(1)}cqw;text-wrap:balance;line-height:1.08` : `;font-size:${Math.min(plafond, un).toFixed(1)}cqw;white-space:nowrap`; };
/* Texte surligné ligne par ligne, chaque ligne dans son étiquette arrondie (Sabine Wespieser) */
const surligne = (x, c) => `<span style="background:${c};padding:.04em .22em;border-radius:.14em;-webkit-box-decoration-break:clone;box-decoration-break:clone">${x}</span>`;
function couvMaison(m, b, at, tag, h, bande = '') {
  if (m.bd) return couvBD(habille(m, b), b, at, tag, h, bande); // bandes dessinées : mise en page d'album (bd.js)
  b = { ...b, titre: String(b.titre || '').replace(/ (?=[:;!?»])/g, '\u00a0').replace(/[^\s-]+-[^\s-]+(?![^\s]*-)/g, w => w.length < 11 ? w.replace('-', '-\u2060') : w) }; // pas de ligne qui commence par « : », pas de « là- / haut »
  m = habille(m, b);
  const t = m.texte, l = 100 - t.gauche - t.droite, n = (b.titre || '').length, mot = Math.max(1, ...String(b.titre).split(/\s+|-(?!\u2060)/).map(x => x.length));
  // Corps du titre : le plus grand qui tienne dans la place prévue
  const grand = m.nomme && nomEnGrand(b.auteurs?.[0], l, m.nomme, m.auteur);
  const place = m.pied || m.dehors || m.posA ? t.max : (t.h || t.max || 88) - (m.ecart || 5) - (grand ? grand.h : b.auteurs?.[0]?.length > (m.majA ? 15 : l < 70 ? 12 : m.mesure ? 16 : 18) ? 19 : 10) - (m.regles ? 6 : 0) - (m.trait ? 18 : 0); let corps = Math.min(m.corps || 15, l / mot / .72);
  while (corps > 4.5 && Math.ceil(n * 1.12 * corps * .57 / l) * corps * (m.ligne || 1.08) > Math.min(place, m.corps ? place : n > 24 ? 46 : 34)) corps -= .3;
  corps = m.mesure ? corpsTitre(m.maj ? b.titre.toUpperCase() : b.titre, l, place, m.police, m.corps) : m.borne ? Math.min(corps, corpsTitre(m.maj ? b.titre.toUpperCase() : b.titre, l, place, m.sans ? 'sans' : m.police)).toFixed(1) : corps.toFixed(1);
  const T = `<span class="t" style="font-size:${corps}cqw;color:${m.titre}${m.sans ? ';font-family:var(--texte);font-weight:700' : m.police ? `;font-family:${famille(m.police)};line-height:${CORPS[m.police][1]}${m.police === 'didot' ? ';-webkit-text-stroke:.022em' : ''}` : ''}${m.mesure ? ';text-wrap:balance' : ''}${m.maj ? ';text-transform:uppercase' : ''}${m.ligne ? ';padding-bottom:.18em;line-height:' + m.ligne : ''}${m.italique ? ';font-style:italic' : ''}${m.bornes ? `;padding-bottom:3cqw;border-bottom:.5cqw solid ${m.bornes}` : ''}${m.traits ? `;padding-bottom:2.4cqw;border-bottom:.45cqw solid ${m.traits}` : ''}${m.surligne ? ';line-height:1.32' : ''}">${m.surligne ? surligne(esc(b.titre), m.st) : esc(b.titre)}</span>`, A = grand ? grand.html : `<span class="au" style="color:${m.auteur}${m.policeA ? `;font-family:${famille(m.policeA)}` : ''}${m.majA ? ';text-transform:uppercase;text-wrap:balance' : ''}${m.dehors ? `;position:absolute;top:${-m.dehors[0]}cqw;left:${-m.dehors[1]}cqw;right:${-m.dehors[1]}cqw` : ''}${m.traits ? `;padding-bottom:2cqw;border-bottom:.45cqw solid ${m.traits}` : ''}${m.bornes ? `;padding-top:3cqw;border-top:.5cqw solid ${m.bornes}` : ''}${m.posA ? ';' + (typeof m.posA === 'function' ? m.posA(b) : m.posA) : ''}${m.surligne ? ';line-height:1.32' : ''}${m.pied || m.dehors || m.grandA ? tailleNom(b.auteurs?.[0] || '', l + 2 * (m.dehors?.[1] || 0), m.grandA || 7.6, m.grandA ? CHASSE[m.policeA] || CHASSE.sans : CHASSE.sans, !!m.grandA) : ''}${m.trait ? `;padding-bottom:3cqw;border-bottom:1.4cqw solid ${m.trait}` : ''}${m.regles ? `;align-self:center;padding:1.6cqw 4cqw;border-block:.9cqw solid ${m.auteur}` : ''}">${m.surligne ? surligne(esc(b.auteurs?.[0] || ''), m.sa) : m.motParLigne ? esc(b.auteurs?.[0] || '').replace(/ /g, '<br>') : esc(b.auteurs?.[0] || '')}</span>`;
  return `<${tag} class="couv m${bande ? ' primee' + (m.pied ? ' pied' : t.haut > 70 ? ' basse' : '') : ''}" lang="fr" style="--c:${m.fond};--f:${m.titre}" ${at}><svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">${m.decor(h, b, m)}</svg><span class="tx" style="top:${t.haut}cqw;left:${t.gauche}cqw;right:${t.droite}cqw;text-align:${t.al};gap:${m.ecart || 5}cqw${t.h ? `;height:${t.h}cqw;justify-content:center` : m.pied ? ';bottom:5.5cqw;justify-content:space-between' : ''}">${m.inverse || m.pied ? T + A : A + T}</span>${bande}</${tag}>`;
}
/* Bandeau rouge de prix littéraire, posé sur le bas de la couverture : [[prix, année], …] */
const bandeau = P => {
  const ans = [...new Set(P.map(x => x[1]))], noms = P.map(x => x[0]), l = 86, place = P.length > 1 ? 12.5 : 25;
  const corps = Math.min(...noms.map(n => corpsTitre(n, l, place, 'sans', P.length > 1 ? 11 : 17)));
  return `<span class="bandeau">${noms.map(n => `<b style="font-size:${corps}cqw">${esc(n)}</b>`).join('')}<b style="font-size:${P.length > 1 ? 9.5 : 12.5}cqw">${ans.join(' et ')}</b></span>`;
};
/* Autres collections sans dessin attitré : couverture libre */
const HORS = /\brivages ?noir\b|\bgarnier\b|\bchamps\b|\bpoche\b|\bjeunesse\b|\bjunior\b|\bbouquins\b|\bbd\b|bande dessinee|\bfrance loisirs\b|grand livre du mois/;
const PAR_TITRE = new Map(Object.entries(EDITEURS).flatMap(([k, t]) => t.map(x => [x, k])));
/* Choisi à la main ('libre' = motif libre, 'edition' = ignorer la saga), sinon la saga, sinon l'édition, sinon un livre ancien (édition d'avant 1950), sinon le genre */
function maisonDe(b) {
  if (b.dessin === 'libre') return null; if (b.dessin === 'folioclassique') return POCHES.folio; // ancien nom, réuni avec Folio
  return COLLECTIONS[b.dessin] || b.dessin !== 'edition' && SAGAS[sagaDe(b)] || editionDe(b) || ancienDe(b) || genreDe(b);
}
function refDe(b) {
  const s = PAR_TITRE.has(b.titre) && SELECTION.find(x => x.titre === b.titre), n = Sources.norme(b.auteurs?.[0]).split(' ').pop();
  return s && Sources.norme(s.auteur).includes(n) ? PAR_TITRE.get(b.titre) : '';
}
/* L'édition à chercher à la BnF pour que la notice corresponde à la couverture affichée : celle de la fiche, sinon l'édition de référence.
   va(notice) = cette notice convient-elle ? ; chez = l'éditeur, en mots de recherche */
const CHEZ = { livredepoche: 'librairie generale francaise', dixhuit: '10 18', jailu: 'j ai lu', gf: 'flammarion', babel: 'actes sud', points: 'points', totem: 'gallmeister', ecoledesloisirs: 'ecole des loisirs', champion: 'champion', classiquesjaunes: 'garnier', librio: 'librio', pocket: 'pocket', babelnoir: 'actes sud', pol: 'p o l', lattes: 'lattes' };
const nomMaison = e => Sources.norme(e).replace(/\b(editions?|ed|librairie|maison|les|le|la|l|de|du|d)\b/g, ' ').replace(/ +/g, ' ').trim();
function editionVoulue(b) {
  if (['bd', 'manga', 'comics'].includes(b.genre)) return null;
  const k = b.editeur ? '' : refDe(b); if (!b.editeur && !k) return null;
  const m = editionDe(b), nom = nomMaison(b.editeur || (k[0] === '=' ? k.slice(1) : '')), cle = m && Object.keys(COLLECTIONS).find(x => COLLECTIONS[x] === m);
  return {
    va: x => !!x.editeur && (m ? editionDe({ ...x, genre: b.genre }) === m : !!nom && (nomMaison(x.editeur).includes(nom) || nom.includes(nomMaison(x.editeur))) && !editionDe({ ...x, genre: b.genre })),
    chez: m ? CHEZ[cle] || (POCHES[cle] ? 'gallimard' : nomMaison(m.nom)) : nom
  };
}
function editionDe(b) {
  if (['bd', 'manga', 'comics'].includes(b.genre)) return null;
  const e = Sources.norme(b.editeur), c = e + ' ' + Sources.norme(b.collection);
  if (!e) { // éditeur inconnu : l'édition de référence, si le livre fait partie de la sélection
    const k = refDe(b); return POCHES[k] || MAISONS[k] || null;
  }
  const p = Object.values(POCHES).find(m => m.re.test(c)); if (p) return p;
  if (HORS.test(c) && !/\bzulma\b/.test(e)) return null;
  return Object.values(MAISONS).find(m => m.re.test(e)) || null;
}
