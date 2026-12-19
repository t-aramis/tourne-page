/* Tournepage : une couverture par genre, pour les livres sans édition dessinée et hors des sagas.
   Même mise en page que les couvertures automatiques : titre en haut à gauche, dessin, auteur en bas.

   Pour ajuster un genre :
   tons = les palettes possibles, [fond, couleur 1, couleur 2, couleur 3, titre et auteur] ; le titre du livre décide de celle qui sort
   dessin = quelques formes SVG dans un cadre de 100 sur 150, entre 58 et 131 (l'auteur est en dessous) */
'use strict';
const GENRES_DESSINS = (() => {
  const F = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, T = (d, c, e = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const R = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, O = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`, C = (x, y, l, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" rx="${r}"/>`;
  const G = (t, g) => `<g transform="${t}">${g}</g>`, N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const etoile = (x, y, r, c) => F(`M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}z`, c);
  const D = {
    // un livre ouvert sur un soleil
    roman: { tons: [[KLEIN, JAUNE, ORANGE, ROSE, BLANC], [ROUGE, JAUNE, ORANGE, CIEL, BLANC], [CIEL, ORANGE, JAUNE, KLEIN, NUIT], [VERT, ROSE, JAUNE, CIEL, BLANC], [LILAS, ORANGE, JAUNE, VIOLET, NUIT]],
      dessin: (f, a, b, c) => R(50, 94, 35, b) + R(50, 94, 23, a) + F('M50 105Q30 92 5 97V129Q32 123 50 133Q68 123 95 129V97Q70 92 50 105z', c) + F('M50 100Q32 87 10 92V123Q32 118 50 129z', PALE) + F('M50 100Q68 87 90 92V123Q68 118 50 129z', BLANC) + T('M17 100Q32 97.5 43 105M17 108Q32 105.5 43 113M17 116Q26 114 34 116.5M83 100Q68 97.5 57 105M83 108Q68 105.5 57 113M83 116Q68 113.5 57 121', NUIT, 1.8) },
    // une colonne antique
    classique: { tons: [[PALE, ROUGE, BLANC, NUIT, NUIT], [NUIT, ORANGE, PALE, KLEIN, PALE], ['#7A1030', ROSE, PALE, ORANGE, PALE]],
      dessin: (f, a, b, c) => R(50, 96, 36, a) + C(25, 63, 50, 6, b) + C(32, 69, 36, 11, b) + R(31, 76, 8.5, b) + R(69, 76, 8.5, b) + R(31, 76, 3.6, c) + R(69, 76, 3.6, c) + C(35, 80, 30, 52, b) + N(3, i => C(40.5 + i * 8, 86, 3, 46, c, 1.5)) },
    // une serrure d'où vient la lumière
    polar: { tons: [[NUIT, JAUNE, KLEIN, ROUGE, BLANC], ['#24242E', ROUGE, '#4A4A5E', JAUNE, BLANC], ['#063D2A', JAUNE, VERT, ORANGE, BLANC]],
      dessin: (f, a, b) => C(21, 58, 58, 90, b, 29) + R(50, 85, 14, a) + F('M44.5 92H55.5L65 124H35z', a) },
    // une planète à anneau
    sf: { tons: [['#1B1046', ORANGE, ROSE, CIEL, BLANC], [KLEIN, ROSE, JAUNE, CIEL, BLANC], [ORANGE, '#3B1B70', ROUGE, PALE, NUIT]],
      dessin: (f, a, b, c) => G('rotate(-18 50 95)', R(50, 95, 25, a) + F('M27.4 105.7A25 25 0 0 0 72.6 105.7z', b) + '<ellipse cx="50" cy="95" rx="44" ry="10" fill="none" stroke="' + c + '" stroke-width="4.5"/>' + F('M25 95A25 25 0 0 1 75 95z', a) + C(32.5, 79.5, 35, 4, b)) + R(84, 66, 5, b) + R(12, 70, 1.7, c) + R(26, 62, 1.2, c) + R(90, 116, 1.7, c) + R(10, 116, 2.6, a) },
    // des cristaux et des étoiles
    fantasy: { tons: [['#3B1B70', LILAS, ROSE, JAUNE, BLANC], ['#0B5C68', '#8FE3C0', CIEL, JAUNE, BLANC], [ROSE, VIOLET, KLEIN, BLANC, NUIT]],
      dessin: (f, a, b, c) => { const k = (l, h) => F(`M0 ${-h}L${l} ${l * 1.5 - h}V6H${-l}V${l * 1.5 - h}z`, a) + F(`M0 ${-h}L${l} ${l * 1.5 - h}V6H0z`, b); return G('translate(34 134) rotate(-24)', k(8, 50)) + G('translate(67 134) rotate(22)', k(9, 44)) + G('translate(50 134)', k(12, 74)) + etoile(20, 70, 8, c) + etoile(80, 66, 6, c) + etoile(89, 86, 3.4, c); } },
    // des cases et une bulle
    bd: { tons: [[JAUNE, ROUGE, CIEL, KLEIN, NUIT], [CIEL, ORANGE, ROSE, NUIT, NUIT], [ROUGE, JAUNE, CIEL, NUIT, BLANC]],
      dessin: (f, a, b, c) => { const p = (x, y, l, h, t) => C(x, y, l, h, NUIT) + C(x + 1.6, y + 1.6, l - 3.2, h - 3.2, t); return p(9, 58, 50, 33, b) + p(63, 58, 28, 33, a) + p(9, 95, 82, 34, c === NUIT ? ROSE : c) + R(24, 91 - 1.6 - 10, 10, BLANC) + R(24, 79.4, 5, f) + N(3, i => N(4, j => R(68.5 + i * 8.5, 64.5 + j * 6.8, 1.1 + j * .55, BLANC))) + O(57, 108, 25, 9.5, BLANC) + F('M40 112L30 125L50 116z', BLANC) + N(3, i => R(48 + i * 9, 108, 2.2, NUIT)); } },
    // des cases en biais et des lignes de vitesse
    manga: { tons: [[BLANC, NUIT, ROUGE, ROSE, NUIT], [BLANC, NUIT, KLEIN, CIEL, NUIT], [BLANC, NUIT, ORANGE, JAUNE, NUIT]],
      dessin: (f, a, b, c) => { const pic = (x, y, r, q, n, t) => F('M' + N(n * 2, i => { const w = i * Math.PI / n, d = i % 2 ? q : r; return `${i ? 'L' : ''}${(x + Math.cos(w) * d * 1.25).toFixed(1)} ${(y + Math.sin(w) * d).toFixed(1)}`; }) + 'z', t); return C(8, 58, 84, 50, a) + N(8, i => F(`M8 ${58.5 + i * 5.6}L${52 + i % 3 * 12} ${61 + i * 4.4}L8 ${60.5 + i * 5.6}z`, BLANC)) + pic(64, 76, 17, 10.5, 11, BLANC) + pic(64, 76, 10, 6, 11, b) + F('M0 109L100 87V132H0z', f) + F('M8 112L92 93.5V128H8z', c) + N(5, i => N(8, j => { const x = 14 + j * 10.4, y = 103 + i * 5.6; return y < 114.5 - (x - 8) * .22 ? '' : R(x, y, .9 + i * .45, b); })); } },
    // un avion en papier
    jeunesse: { tons: [[CIEL, ROUGE, BLANC, JAUNE, NUIT], [ORANGE, KLEIN, BLANC, JAUNE, NUIT], [VERT, ORANGE, BLANC, ROSE, BLANC]],
      dessin: (f, a, b, c) => R(22, 74, 12, c) + T('M10 125Q12 104 28 106T46 100', b, 2.4, 'stroke-dasharray=".1 5"') + F('M92 62L30 88L50 97z', b) + F('M92 62L50 97L53 118L62 103z', NUIT) + F('M92 62L50 97L53 118z', a) + F('M92 62L61 102L80 111z', b) + O(72, 131, 22, 9, b) + O(88, 127, 14, 11, b) },
    // un cœur en deux moitiés
    romance: { tons: [[ROSE, ROUGE, '#FF6F91', BLANC, NUIT], [ROUGE, ROSE, BLANC, ORANGE, BLANC], [LILAS, '#D1356F', ROSE, BLANC, NUIT]],
      dessin: (f, a, b, c) => R(50, 98, 37, c, 1).replace('/>', ' opacity=".35"/>') + F('M50 126C22 106 17 92 22 81C29 67 46 69 50 83z', a) + F('M50 126C78 106 83 92 78 81C71 67 54 69 50 83z', b) + R(84, 68, 3.4, a) + R(14, 112, 2.6, b) },
    // un blason
    histo: { tons: [['#7A1030', ORANGE, PALE, JAUNE, PALE], [VERT, JAUNE, BLANC, ROUGE, BLANC], ['#C9DDF0', KLEIN, ROUGE, JAUNE, NUIT]],
      dessin: (f, a, b, c) => F('M22 60H78V92Q78 116 50 128Q22 116 22 92z', b) + F('M26 64H50V92H26zM50 92H74Q73 113 50 123.5z', a) + F('M50 64H74V92H50zM26 92H50V123.5Q27 113 26 92z', f) + R(62, 78, 7, c) + R(38, 104, 7, c) + F('M30 84V72l4 4l4 -6l4 6l4 -4V84z', f) + F('M54 100h16M54 106h14M54 112h9', 'none', `stroke="${f}" stroke-width="3"`) },
    // six petites histoires
    nouvelles: { tons: [[VIOLET, JAUNE, ROSE, CIEL, BLANC], [JAUNE, KLEIN, ROUGE, VERT, NUIT], [VERT, PALE, ORANGE, ROSE, BLANC]],
      dessin: (f, a, b, c) => [a, b, c, c, a, b].map((t, i) => { const x = 9 + (i % 3) * 28.5, y = 59 + (i > 2 ? 36 : 0), n = t === KLEIN || t === VERT || t === ROUGE ? BLANC : NUIT; return G(`translate(${x} ${y})`, C(0, 0, 25, 33, t, 2) + [R(13, 16, 8, n) + R(16.5, 14, 7, t), etoile(12.5, 16.5, 10, n), F('M5 26V15L12.5 8L20 15V26z', n) + C(10.5, 19, 4, 7, t), F('M12.5 6Q21 17 19 21.5A7 7 0 0 1 6 21.5Q4 17 12.5 6z', n), T('M5 12q3.8 -5 7.5 0t7.5 0M5 19q3.8 -5 7.5 0t7.5 0M5 26q3.8 -5 7.5 0t7.5 0', n, 2.2), F('M3 25a9.5 9.5 0 0 1 19 0z', n) + T('M12.5 11V7M5.5 14L3 11M19.5 14L22 11', n, 2)][i]); }).join('') },
    // un rideau qui s'ouvre
    theatre: { tons: [[NUIT, ROUGE, '#A31712', JAUNE, BLANC], ['#3B1B70', '#D1356F', '#A32256', PALE, BLANC], [PALE, VERT, '#005C3F', ORANGE, NUIT]],
      dessin: (f, a, b, c) => R(50, 102, 25, c) + O(50, 128, 33, 6, c === PALE ? BLANC : PALE) + F('M0 62H48Q44 98 12 112V132H0z', a) + F('M100 62H52Q56 98 88 112V132H100z', a) + T('M12 64Q12 92 4 106M25 64Q24 92 8 110M37 64Q34 92 14 110M88 64Q88 92 96 106M75 64Q76 92 92 110M63 64Q66 92 86 110', b, 2.6) + C(0, 57, 100, 6, b) + N(6, i => F(`M${i * 16.67} 63h16.67a8.33 7 0 0 1 -16.67 0z`, i % 2 ? b : a)) },
    // une plume et quelques vers
    poesie: { tons: [[DRAGEE, KLEIN, ROSE, ROUGE, NUIT], ['#0E4A5C', '#8FE3C0', BLANC, ORANGE, BLANC], [LILAS, VIOLET, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => [36, 25, 31, 18].map((l, i) => C(11, 92 + i * 9, l, 3.4, c, 1.7)).join('') + G('translate(66 98) rotate(28)', F('M0 -42C-17 -26 -17 2 -3 22L0 24z', a) + F('M0 -42C17 -26 17 2 3 22L0 24z', b) + F('M-13 -6L-4 -3L-12 2zM13 -14L4 -10L13.5 -6z', f) + T('M0 -30V36', c, 1.8)) },
    // deux paroles qui se croisent
    essai: { tons: [[BLANC, ROUGE, KLEIN, NUIT, NUIT], [ORANGE, NUIT, BLANC, ROUGE, NUIT], [VERT, JAUNE, CIEL, NUIT, BLANC]],
      dessin: (f, a, b, c) => F('M20 108L14 130L40 116z', a) + F('M80 108L86 130L60 116z', b) + R(36, 92, 27, a) + R(64, 92, 27, b) + F('M50 68.91A27 27 0 0 1 50 115.09A27 27 0 0 1 50 68.91z', c) },
    // un sablier
    histoire: { tons: [['#8A3B12', ORANGE, PALE, JAUNE, PALE], ['#0B5C68', ORANGE, '#D6F0EE', ORANGE, BLANC], [JAUNE, NUIT, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => F('M31 64H69Q69 84 54 94.5Q69 105 69 124H31Q31 105 46 94.5Q31 84 31 64z', b) + F('M34 78H66Q62 87 50 94Q38 87 34 78z', c === a ? '#E4572E' : c) + F('M34 124Q37 110 50 106Q63 110 66 124z', c === a ? '#E4572E' : c) + C(49, 92, 2, 18, c === a ? '#E4572E' : c) + C(24, 58, 52, 7, a, 2) + C(24, 122, 52, 7, a, 2) },
    // un portrait
    bio: { tons: [['#BFE8D4', VERT, ORANGE, PALE, NUIT], [KLEIN, ROSE, JAUNE, CIEL, BLANC], [LILAS, NUIT, ORANGE, PALE, NUIT]],
      dessin: (f, a, b, c) => R(50, 98, 38, c) + F('M18 132C18 112 34 107 50 107S82 112 82 132z', a) + C(44, 94, 12, 17, b, 5) + O(50, 85, 12.5, 15, b) + F('M37.5 84A12.5 15 0 0 1 62.5 84Q52 82 48 75Q45 82 37.5 84z', a) },
    // un atome autour d'une feuille
    sciences: { tons: [[VERT, JAUNE, '#8FE3C0', BLANC, BLANC], ['#E6EDD3', VERT, '#7FC46B', ORANGE, NUIT], [NUIT, '#7FC46B', VERT, CIEL, BLANC]],
      dessin: (f, a, b, c) => [0, 60, 120].map(r => `<ellipse cx="50" cy="95" rx="36" ry="13" fill="none" stroke="${c}" stroke-width="2.6" transform="rotate(${r} 50 95)"/>`).join('') + F('M50 76Q35 92 50 114z', a) + F('M50 76Q65 92 50 114z', b) + T('M50 84V120', f, 1.6) + R(86, 95, 4.2, a) + R(32, 63.8, 4.2, b) + R(32, 126.2, 4.2, a) },
    // des galets en équilibre
    psycho: { tons: [['#CDEFF0', '#0B6E7A', ORANGE, ROSE, NUIT], [PALE, VIOLET, ROSE, ORANGE, NUIT], ['#0B6E7A', PALE, '#8FDCD6', ORANGE, BLANC]],
      dessin: (f, a, b, c) => R(68, 80, 18, c) + O(48, 126, 34, 8.5, a) + O(52, 111, 25, 7.5, b) + O(47, 97.5, 18, 7, a) + O(51, 85, 12, 6.5, b) + O(48, 74.5, 7, 5, a) },
    // une casserole qui fume
    pratique: { tons: [[ORANGE, NUIT, BLANC, ROUGE, NUIT], [VERT, JAUNE, BLANC, ORANGE, BLANC], [ROSE, KLEIN, BLANC, ROUGE, NUIT]],
      dessin: (f, a, b, c) => T('M36 82q-5 -6 0 -11t0 -11M50 82q-5 -6 0 -11t0 -11M64 82q-5 -6 0 -11t0 -11', b, 3.4) + C(12, 100, 76, 7, a, 3.5) + F('M22 94H78V118Q78 130 66 130H34Q22 130 22 118z', a) + C(19, 88, 62, 7, c, 3.5) + C(30, 104, 5, 17, b, 2.5) },
    // un disque et un pinceau
    art: { tons: [[JAUNE, NUIT, ROUGE, KLEIN, NUIT], [BLANC, KLEIN, JAUNE, ROUGE, NUIT], [VIOLET, NUIT, ORANGE, ROSE, BLANC]],
      dessin: (f, a, b, c) => R(41, 97, 31, a) + [25, 19].map(r => `<circle cx="41" cy="97" r="${r}" fill="none" stroke="${f}" stroke-width="1.2" opacity=".6"/>`).join('') + R(41, 97, 11, b) + R(41, 97, 2.4, f) + G('translate(79 94) rotate(14)', C(-3, -36, 6, 44, c, 3) + C(-4.5, 6, 9, 8, a === NUIT ? BLANC : NUIT) + F('M-4.5 14H4.5Q8 24 0 34Q-8 24 -4.5 14z', b)) }
  };
  const S = {};
  for (const [k, g] of Object.entries(D)) S['g_' + k] = {
    nom: GENRES[k], genre: k, tons: g.tons, mesure: true, pied: true, texte: { haut: 10, gauche: 10, droite: 8, al: 'left', max: 43 },
    variante: (h, b) => { const p = g.tons[(b.couleur ?? h >>> 5) % g.tons.length]; return { p, fond: p[0], titre: p[4], auteur: p[4], dos: [p[0], p[4], p[1]] }; },
    decor: (h, b, m) => C(-1, -1, 102, 152, m.p[0]) + g.dessin(...m.p) + C(-1, 131, 102, 20, m.p[0])
  };
  return S;
})();
Object.assign(COLLECTIONS, GENRES_DESSINS);
const genreDe = b => GENRES_DESSINS['g_' + b.genre] || null;
