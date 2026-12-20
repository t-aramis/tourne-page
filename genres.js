/* Tournepage : une couverture par genre, pour les livres sans édition dessinée et hors des sagas.
   Uniquement des formes abstraites, une composition par genre. Les romans et les livres sans genre gardent les motifs libres.
   Même mise en page que les motifs libres : titre en haut à gauche, formes, auteur en bas.

   Pour ajuster un genre :
   tons = les palettes possibles, [fond, couleur 1, couleur 2, couleur 3, titre et auteur] ; le titre du livre décide de celle qui sort
   dessin = quelques formes SVG dans un cadre de 100 sur 150, entre 58 et 131 (l'auteur est en dessous) */
'use strict';
const GENRES_DESSINS = (() => {
  const F = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, T = (d, c, e = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const R = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, O = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`, C = (x, y, l, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" rx="${r}"/>`;
  const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const D = {
    // des rectangles emboîtés
    classique: { tons: [[PALE, ROUGE, BLANC, NUIT, NUIT], [NUIT, ORANGE, PALE, KLEIN, PALE], ['#7A1030', ROSE, PALE, ORANGE, PALE]],
      dessin: (f, a, b, c) => C(12, 59, 76, 80, a) + C(23, 70, 54, 70, b) + C(34, 81, 32, 60, c) + C(43.5, 92, 13, 50, f) },
    // des losanges emboîtés
    polar: { tons: [[NUIT, JAUNE, KLEIN, ROUGE, BLANC], ['#24242E', ROUGE, '#4A4A5E', JAUNE, BLANC], ['#063D2A', JAUNE, VERT, ORANGE, BLANC]],
      dessin: (f, a, b, c) => [[50, a], [38, b], [26, c], [13, f]].map(([r, t]) => F(`M50 ${97 - r * .76}L${50 + r} 97L50 ${97 + r * .76}L${50 - r} 97z`, t)).join('') },
    // des cercles décentrés
    sf: { tons: [['#1B1046', ORANGE, ROSE, CIEL, BLANC], [KLEIN, ROSE, JAUNE, CIEL, BLANC], [ORANGE, '#3B1B70', ROUGE, PALE, NUIT]],
      dessin: (f, a, b, c) => R(50, 95, 36, a) + R(57, 95, 28, b) + R(63, 95, 20.5, c) + R(68.5, 95, 13, f) + R(73, 95, 6, a) },
    // un pavage de losanges
    fantasy: { tons: [['#3B1B70', LILAS, ROSE, JAUNE, BLANC], ['#0B5C68', '#8FE3C0', CIEL, JAUNE, BLANC], [ROSE, VIOLET, KLEIN, BLANC, NUIT]],
      dessin: (f, a, b, c) => N(5, j => N(6, i => { const x = i * 20 - (j % 2 ? 10 : 0), y = 70 + j * 12.5; return F(`M${x} ${y - 12.5}L${x + 10} ${y}L${x} ${y + 12.5}L${x - 10} ${y}z`, [a, b, f, a, c, b][(i + j * 2) % 6]); })) },
    // des aplats rectangulaires
    bd: { tons: [[JAUNE, ROUGE, CIEL, KLEIN, NUIT], [CIEL, ORANGE, ROSE, NUIT, NUIT], [ROUGE, JAUNE, CIEL, NUIT, BLANC]],
      dessin: (f, a, b, c) => [[0, 60, 36, 42, a], [39, 60, 61, 20, b], [39, 83, 30, 50, c], [72, 83, 28, 19, a], [0, 105, 36, 28, b], [72, 105, 28, 28, b]].map(([x, y, l, h, t]) => C(x, y, l, h, t)).join('') },
    // des obliques de plus en plus fines
    manga: { tons: [[BLANC, NUIT, ROUGE, ROSE, NUIT], [BLANC, NUIT, KLEIN, CIEL, NUIT], [BLANC, NUIT, ORANGE, JAUNE, NUIT]],
      dessin: (f, a, b, c) => [[-14, 22, a], [13, 14, b], [32, 11, a], [48, 8, a], [61, 8, c], [73, 5, a], [82, 3.4, a], [89.5, 2, a], [95.5, 1.2, a]].map(([x, l, t]) => F(`M${x} 132L${x + 26} 60H${x + 26 + l}L${x + l} 132z`, t)).join('') },
    // des formes simples
    jeunesse: { tons: [[CIEL, ROUGE, BLANC, JAUNE, NUIT], [ORANGE, KLEIN, BLANC, JAUNE, NUIT], [VERT, ORANGE, BLANC, ROSE, BLANC]],
      dessin: (f, a, b, c) => R(27, 80, 17, a) + C(54, 63, 33, 33, b, 2) + F('M10 131L30 101L50 131z', c) + F('M54 131a17 17 0 0 1 34 0z', a) },
    // un cercle coupé en deux qui glisse
    romance: { tons: [[ROSE, ROUGE, '#FF6F91', BLANC, NUIT], [ROUGE, ROSE, BLANC, ORANGE, BLANC], [LILAS, '#D1356F', ROSE, BLANC, NUIT]],
      dessin: (f, a, b, c) => F('M49 62A30 30 0 0 0 49 122z', a) + F('M51 70A30 30 0 0 1 51 130z', b) + R(77, 67, 5.5, c) },
    // des chevrons
    histo: { tons: [['#7A1030', ORANGE, PALE, JAUNE, PALE], [VERT, JAUNE, BLANC, ROUGE, BLANC], ['#C9DDF0', KLEIN, ROUGE, JAUNE, NUIT]],
      dessin: (f, a, b, c) => N(5, i => F(`M0 ${82 + i * 13}L50 ${60 + i * 13}L100 ${82 + i * 13}V${90.5 + i * 13}L50 ${68.5 + i * 13}L0 ${90.5 + i * 13}z`, [a, b, c][i % 3])) },
    // des quarts de cercle
    nouvelles: { tons: [[VIOLET, JAUNE, ROSE, CIEL, BLANC], [JAUNE, KLEIN, ROUGE, VERT, NUIT], [VERT, PALE, ORANGE, ROSE, BLANC]],
      dessin: (f, a, b, c) => N(3, j => N(4, i => { const x = i * 25, y = 58 + j * 25, t = [a, b, c, a, c, b][(i * 2 + j * 3) % 6], q = (i + j * 2 + (i * j) % 3) % 4; return F([`M${x} ${y}h25a25 25 0 0 1 -25 25z`, `M${x + 25} ${y}v25a25 25 0 0 1 -25 -25z`, `M${x + 25} ${y + 25}h-25a25 25 0 0 1 25 -25z`, `M${x} ${y + 25}v-25a25 25 0 0 1 25 25z`][q], t); })) },
    // des écailles
    theatre: { tons: [[NUIT, ROUGE, '#A31712', JAUNE, BLANC], ['#3B1B70', '#D1356F', '#A32256', PALE, BLANC], [PALE, VERT, '#005C3F', ORANGE, NUIT]],
      dessin: (f, a, b, c) => N(6, j => N(6, i => R(i * 20 + (j % 2 ? 10 : 0), 70 + (5 - j) * 0 + j * 11, 10, [a, b, c][j % 3]))) },
    // des ondes
    poesie: { tons: [[DRAGEE, KLEIN, ROSE, ROUGE, NUIT], ['#0E4A5C', '#8FE3C0', BLANC, ORANGE, BLANC], [LILAS, VIOLET, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => N(6, i => T(`M-5 ${72 + i * 10.5}q13.75 -13 27.5 0t27.5 0t27.5 0t27.5 0`, [a, b, c][i % 3], 3.6)) },
    // deux carrés qui se recoupent
    essai: { tons: [[BLANC, ROUGE, KLEIN, NUIT, NUIT], [ORANGE, NUIT, BLANC, ROUGE, NUIT], [VERT, JAUNE, CIEL, NUIT, BLANC]],
      dessin: (f, a, b, c) => C(14, 61, 46, 46, a) + C(40, 81, 46, 46, b) + C(40, 81, 20, 26, c) },
    // des couches superposées
    histoire: { tons: [['#8A3B12', ORANGE, PALE, JAUNE, PALE], ['#0B5C68', ORANGE, '#D6F0EE', ORANGE, BLANC], [JAUNE, NUIT, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => [[0, 62, 58, a], [0, 74, 84, b], [0, 86, 40, c], [0, 98, 70, a], [0, 110, 100, b], [0, 122, 52, c]].map(([x, y, l, t], i) => C(i % 2 ? 100 - l : x, y, l, 9, t === f ? a : t)).join('') },
    // des pastilles et des disques
    bio: { tons: [['#BFE8D4', VERT, ORANGE, PALE, NUIT], [KLEIN, ROSE, JAUNE, CIEL, BLANC], [LILAS, NUIT, ORANGE, PALE, NUIT]],
      dessin: (f, a, b, c) => C(10, 60, 56, 21, a, 10.5) + R(79.5, 70.5, 10.5, b) + R(20.5, 94.5, 10.5, c) + C(34, 84, 56, 21, b, 10.5) + C(10, 108, 56, 21, c, 10.5) + R(79.5, 118.5, 10.5, a) },
    // des hexagones
    sciences: { tons: [[VERT, JAUNE, '#8FE3C0', BLANC, BLANC], ['#E6EDD3', VERT, '#7FC46B', ORANGE, NUIT], [NUIT, '#7FC46B', VERT, CIEL, BLANC]],
      dessin: (f, a, b, c) => N(4, j => N(5, i => { const x = 5 + i * 22.5 + (j % 2 ? 11.25 : 0), y = 70 + j * 19.5, t = [a, b, 0, c, a, 0, b][(i * 3 + j * 2) % 7]; return t ? F(`M${x} ${y - 12}l10.4 6v12l-10.4 6l-10.4 -6v-12z`, t) : ''; })) },
    // trois cercles qui se mêlent
    psycho: { tons: [['#CDEFF0', '#0B6E7A', ORANGE, ROSE, NUIT], [PALE, VIOLET, ROSE, ORANGE, NUIT], ['#0B6E7A', PALE, '#8FDCD6', ORANGE, BLANC]],
      dessin: (f, a, b, c) => R(35, 86, 24, a) + R(65, 86, 24, b) + R(50, 107, 22, c) + F('M50 67.3A24 24 0 0 1 50 104.7A24 24 0 0 1 50 67.3z', f) },
    // un damier
    pratique: { tons: [[ORANGE, NUIT, BLANC, ROUGE, NUIT], [VERT, JAUNE, BLANC, ORANGE, BLANC], [ROSE, KLEIN, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => N(3, j => N(4, i => (i + j) % 2 ? R(12.5 + i * 25, 70.5 + j * 25, 8.5, [b, c][(i + j * 2) % 3 ? 0 : 1]) : C(i * 25, 58 + j * 25, 25, 25, a))) },
    // une composition de quarts et de barres
    art: { tons: [[JAUNE, NUIT, ROUGE, KLEIN, NUIT], [BLANC, KLEIN, JAUNE, ROUGE, NUIT], [VIOLET, NUIT, ORANGE, ROSE, BLANC]],
      dessin: (f, a, b, c) => F('M8 131V61A70 70 0 0 1 78 131z', a) + R(75, 73, 13, b) + F('M8 131V96A35 35 0 0 1 43 131z', c) + N(3, i => C(84, 94 + i * 12, 16, 6, b)) }
  };
  const S = {};
  for (const [k, g] of Object.entries(D)) S['g_' + k] = {
    nom: GENRES[k], genre: k, tons: g.tons, mesure: true, pied: true, texte: { haut: 10, gauche: 10, droite: 8, al: 'left', max: 43 },
    variante: (h, b) => { const p = g.tons[(b.couleur ?? h >>> 5) % g.tons.length]; return { p, fond: p[0], titre: p[4], auteur: p[4] }; },
    decor: (h, b, m) => C(-1, -1, 102, 152, m.p[0]) + g.dessin(...m.p) + C(-1, 131, 102, 20, m.p[0])
  };
  return S;
})();
Object.assign(COLLECTIONS, GENRES_DESSINS);
const genreDe = b => GENRES_DESSINS['g_' + b.genre] || null;
