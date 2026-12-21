/* Tournepage : la vue « étagères » et l'ordre personnalisé de la bibliothèque (commun à la grille, à la liste et aux étagères) */
'use strict';

/* ---------- étagères ---------- */
/* Hauteur du livre en centimètres. Tous les poches ont la même ; les brochés ont celle de leur maison, ou celle de la notice BnF si elle s'en écarte nettement */
const POCHE = 17.8, BROCHE = 22, LES_POCHES = new Set(Object.values(POCHES)), LES_MAISONS = new Set(Object.values(MAISONS));
/* Maisons sans couverture dessinée */
const BROCHES = [[/\bgallmeister\b/, 21], [/\bbragelonne\b|\bxo\b/, 24]];
function hauteurCm(b) {
  const f = b.format, ed = [COLLECTIONS[b.dessin], editionDe(b)].find(x => LES_POCHES.has(x) || LES_MAISONS.has(x)), vraie = b.haut > 18 && b.haut <= 45 ? b.haut : 0;
  if (b.genre === 'manga') return POCHE;
  const an = maisonDe(b); if (an?.ancien) return b.haut >= 10 && b.haut <= 45 ? b.haut : an.cm; // livres anciens : leur vraie hauteur, sinon celle du modèle
  if (f === 'album' || b.genre === 'bd' || b.genre === 'comics') return f === 'poche' ? POCHE : vraie || 27 + hache(norme(b.auteurs?.[0] || b.titre) + 'h') % 100 / 20;
  if (LES_POCHES.has(ed) && ed !== POCHES.serienoire) return ed.cm || POCHE;
  const cm = !ed ? BROCHES.find(([re]) => re.test(norme(b.editeur)))?.[1] || BROCHE : ed.grand && b.pages > 350 ? ed.grand : ed.cm;
  if ((f === 'poche' || (b.haut >= 10 && b.haut <= 18)) && !(cm <= 19)) return POCHE;
  return vraie && Math.abs(vraie - cm) > 1 ? vraie : cm;
}
/* La même, en pourcentage de la hauteur d'étagère : proportionnelle jusqu'à 23 cm, puis resserrée pour que les albums tiennent */
const hauteurTranche = b => { const h = hauteurCm(b); return h <= 23 ? Math.max(52, h * 4.12) : Math.min(100, 94.8 + (h - 23) * .6); };
/* Dimensions, en pixels : les livres ont la taille de ceux de la pile de l'accueil (h = hauteur d'étagère, k = pixels par centimètre d'épaisseur, j = vide au-dessus, p = planche) */
const petitEcran = matchMedia('(max-width:560px)');
const meuble = () => petitEcran.matches ? { h: 310, k: 17, j: 12, p: 9, min: 23 } : { h: 325, k: 17, j: 16, p: 11, min: 16 }; // min = largeur minimale d'une tranche, plus grande au téléphone pour que le titre se lise
const styleMeuble = () => Object.entries(meuble()).filter(([k]) => k !== 'min').map(([k, v]) => `--${k}:${v}px`).join(';');
petitEcran.addEventListener?.('change', () => affiche());
/* Le plus grand corps qui fasse tenir le titre sur la tranche, avec l'auteur (nom complet si possible, sinon nom de famille) quand il reste de la place */
const interT = p => p === 'anton' ? 1.18 : 1.1; // interligne sur la tranche
const nomFamille = a => { const M = a.split(' '); let i = M.length - 1; while (i > 1 && PARTICULE.test(M[i - 1])) i--; return M.slice(i).join(' ').replace(/^de (?=\S)/i, ''); };
function texteTranche(b, l, h, d, bords) {
  const complet = (b.auteurs?.[0] || '').replace(/\s*\(.*?\)/g, ''), noms = [...new Set([complet, nomFamille(complet)])].filter(Boolean).map(n => [n, large(d.majA ? n.toUpperCase() : n, CHASSE[d.pa]) * 1.02]), P = CHASSE[d.pt], li = interT(d.pt), w = l - 4, L = h - bords, M = String((d.maj ? (d.texte || b.titre).toUpperCase() : d.texte || b.titre) || '').split(' ').map(m => large(m, P) * 1.04), esp = large(' ', P);
  const lignes = c => { let k = 1, x = 0; for (const m of M) { if (m * c > L) return 99; if (x && (x + m) * c > L) { k++; x = 0; } x += m + esp; } return k; };
  let seul = null;
  // D'abord titre et auteur sur une même ligne, aux deux bouts de la tranche, dès qu'ils y tiennent à une taille raisonnable :
  // le texte ne cherche pas à remplir l'épaisseur du livre
  for (let c = Math.min(22, w * .72), haut = 0; c >= 9.5; c -= .5) {
    const k = lignes(c); if (k > 1 || c * li > w) continue; haut ||= c; if (c < haut * .62) break;
    const long = somme(M, m => m + esp) * c, p = Math.min(16, Math.max(9.5, c * .78));
    for (const [nom, n] of noms) if (long + n * p + 14 <= L && p * 1.15 <= w) return { c, k, p, nom, pos: 'bout' };
  }
  for (let c = Math.min(22, w * .72); c >= 9.5; c -= .5) {
    const k = lignes(c), e = k * c * li; if (e > w) continue;
    const long = somme(M, m => m + esp) * c, p = Math.min(16, Math.max(9.5, c * .78)); seul ||= { c, k };
    if (c < seul.c * .6) break;
    for (const [nom, n] of noms) {
      if (e + p * 1.15 + 1 <= w && n * p <= L) return { c, k, p, nom, pos: 'ligne' };
      if (k === 1 && long + n * p + 14 <= L) return { c, k, p, nom, pos: 'bout' };
    }
  }
  return seul || { c: 11, k: 1 };
}
/* Le texte est composé à l'horizontale puis tourné d'un quart de tour : l'écriture verticale s'affiche mal sur certains téléphones */
function tranche(b, at, m) {
  const cm = epaisseur(b.pages), d = dosDe(b), h = Math.round(hauteurTranche(b) * m.h / 100), l = Math.round(Math.max(m.min, cm * m.k)), ov = d.ovale ? Math.min(13, l * .42) : 0, tri = d.triangle ? Math.min(11, l * .45) : 0, bas = tri ? Math.round(tri) + 22 : d.filets.reduce((x, f) => Math.max(x, f[0] + f[1]), 3) + 10, th = d.tete ? Math.round(h * .2) : 0, bh = d.bloc ? 30 : 0, haut = th ? th + 12 : bh ? bh + 12 : ov ? Math.round(ov * 1.5) + 22 : bas, t = texteTranche(b, l, h, d, haut + bas);
  return `<span class="place ${b.statut === 'encours' ? 'lecture' : ''}" data-o="${b.id}"><button class="tranche" style="--c:${d.fond};width:${l}px;height:${h}px" ${at} data-info="${esc(titreAuteur(b, '\n'))}" aria-label="${esc(titreAuteur(b))}">${d.filets.map(([y, e, c]) => `<i style="top:${y}px;height:${e}px;background:${c}"></i><i style="bottom:${y}px;height:${e}px;background:${c}"></i>`).join('')}${ov ? `<em style="background:${d.ovale};width:${ov.toFixed(1)}px;height:${(ov * 1.5).toFixed(1)}px"></em>` : ''}${th ? `<em class="tete" style="height:${th}px">${d.tete}</em>` : ''}${bh ? `<em class="bloc" style="background:${d.bloc}"></em>` : ''}${tri ? `<em class="tri" style="background:${d.triangle};width:${tri.toFixed(1)}px;height:${(tri * .9).toFixed(1)}px"></em>` : ''}<span class="texte ${t.pos || ''}" style="width:${h}px;height:${l}px;top:${h}px;padding:0 ${haut}px 0 ${bas}px"><b class="${t.k === 1 ? 'une' : ''}" style="font-size:${t.c}px;color:${d.titre};font-family:${famille(d.pt)};line-height:${interT(d.pt)}${d.maj ? ';text-transform:uppercase' : ''}">${esc(d.texte || b.titre)}</b>${t.pos ? `<small style="font-size:${t.p.toFixed(1)}px;color:${d.auteur};font-family:${famille(d.pa)}${d.majA ? ';text-transform:uppercase' : ''}">${esc(t.nom)}</small>` : ''}</span></button></span>`;
}
const etageres = (S, at) => { const m = meuble(); return `<div class="etageres" style="${styleMeuble()}"><div class="rangs">${S.map(b => tranche(b, at(b), m)).join('')}</div></div>`; };

/* ---------- ordre personnalisé ---------- */
/* Une seule liste d'identifiants, gardée avec les réglages (donc synchronisée). Les livres ajoutés ensuite arrivent à la fin. */
const Ordre = {
  existe: () => !!R.ordre?.length,
  ids() {
    const B = livres(), la = new Set(B.map(b => b.id)), o = (R.ordre || []).filter(id => la.has(id)), vus = new Set(o);
    return [...o, ...B.filter(b => !vus.has(b.id)).sort((a, b) => (a.ajout || '') < (b.ajout || '') ? -1 : 1).map(b => b.id)];
  },
  pose(ids) { regle({ ordre: ids, ordreMaj: Date.now() }); },
  /* visibles = la suite des livres affichés après le déplacement ; les livres masqués par un filtre gardent leur place */
  deplace(visibles, id) {
    const i = visibles.indexOf(id), av = visibles[i - 1], ap = visibles[i + 1], O = this.ids().filter(x => x !== id);
    O.splice(av ? O.indexOf(av) + 1 : ap ? O.indexOf(ap) : 0, 0, id); this.pose(O);
  }
};
/* Rang d'une couleur : blancs et crèmes, puis l'arc-en-ciel, puis les sombres */
function rangCouleur(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  if (l > .9 || d < .06) return l > .5 ? 1 - l : 900 - l; if (l < .24) return 800 - l * 100;
  const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return 10 + (h * 60 + 20) % 360 + (1 - l) / 10;
}

/* ---------- déplacement à la souris et au doigt ---------- */
const Glisse = {
  g: null, fin: 0,
  actif: () => !!Glisse.g?.parti,
  boite: () => $('#res [data-o]')?.parentElement,
  suite: () => $$('#res [data-o]').map(e => e.dataset.o),
  debut(e) {
    const el = e.target.closest?.('#res [data-o]'); if (!el || !F.ordonne || e.button) return;
    const r = el.getBoundingClientRect(), g = this.g = { el, id: el.dataset.o, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, doigt: e.pointerType === 'touch', pid: e.pointerId };
    if (g.doigt) g.t = setTimeout(() => this.part(), 230);
  },
  part() {
    const g = this.g; if (!g || g.parti) return; g.parti = true; $('#bulle').hidden = true; navigator.vibrate?.(12);
    const r = g.el.getBoundingClientRect(), f = g.fantome = g.el.cloneNode(true); f.removeAttribute('data-o'); f.className += ' fantome'; f.style.cssText += `;width:${r.width}px;height:${r.height}px`;
    const h = document.createElement('div'); h.className = g.el.parentElement.className + ' porteur'; h.style.cssText = styleMeuble(); h.append(f); document.body.append(h); g.h = h; g.el.classList.add('creux'); document.documentElement.classList.add('glisse'); this.boucle();
  },
  bouge(e) {
    const g = this.g; if (!g || e.pointerId !== g.pid) return; g.x = e.clientX; g.y = e.clientY;
    if (!g.parti) { if (Math.hypot(g.x - g.x0, g.y - g.y0) > (g.doigt ? 9 : 5)) g.doigt ? this.lache() : this.part(); return; }
    e.preventDefault();
  },
  boucle() {
    const g = this.g; if (!g?.parti) return;
    g.fantome.style.transform = `translate(${g.x - g.dx}px,${g.y - g.dy}px)`;
    const b = 80, v = g.y < b ? g.y - b : g.y > innerHeight - b ? g.y - innerHeight + b : 0; if (v) scrollBy(0, v / 5);
    this.place(); requestAnimationFrame(() => this.boucle());
  },
  /* Le livre prend la place de celui qui est sous le pointeur, dès que le pointeur en dépasse le milieu */
  place() {
    const g = this.g, liste = F.vue === 'liste'; let m = null, d = 1e9;
    for (const e of $$('#res [data-o]')) { if (e === g.el) continue; const r = e.getBoundingClientRect(), dx = Math.max(r.left - g.x, 0, g.x - r.right), dy = Math.max(r.top - g.y, 0, g.y - r.bottom), k = dx + dy * 4; if (k < d) { d = k; m = { e, r }; } }
    if (!m) return; const s = g.el.getBoundingClientRect(); if (g.x >= s.left && g.x <= s.right && g.y >= s.top && g.y <= s.bottom) return;
    const apres = liste ? g.y > m.r.top + m.r.height / 2 : g.y > m.r.bottom || g.y >= m.r.top && g.x > m.r.left + m.r.width / 2;
    if (apres ? m.e.nextElementSibling !== g.el : m.e.previousElementSibling !== g.el) apres ? m.e.after(g.el) : m.e.before(g.el);
  },
  lache(annule) {
    const g = this.g; if (!g) return; clearTimeout(g.t); this.g = null; if (!g.parti) return;
    g.h.remove(); document.documentElement.classList.remove('glisse'); this.fin = Date.now(); F.pris = '';
    if (!annule) { const S = this.suite(); Ordre.deplace(S, g.id); redessineRes(g.id, `« ${L(g.id).titre} » est en position ${S.indexOf(g.id) + 1} sur ${S.length}.`); } else redessineRes();
    if (aRefaire) affiche();
  },
  /* Clavier, ou toucher un livre puis l'endroit où le poser */
  vers(id, n) {
    const S = this.suite(), i = S.indexOf(id), k = Math.max(0, Math.min(S.length - 1, n)); if (i < 0 || k === i) return; S.splice(i, 1); S.splice(k, 0, id); Ordre.deplace(S, id); F.pris = '';
    redessineRes(id, `« ${L(id).titre} » est en position ${k + 1} sur ${S.length}.`);
  }
};
function redessineRes(id, mot) {
  const y = scrollY; $('#res').innerHTML = typo(resultats()); scrollTo(0, y); if (mot && $('#rgmot')) $('#rgmot').textContent = mot;
  const e = id && $(`#res [data-o="${CSS.escape(id)}"]`); if (e) { (e.matches('button') ? e : $('button', e)).focus({ preventScroll: true }); e.classList.add('pose'); e.scrollIntoView({ block: 'nearest' }); }
}
document.addEventListener('pointerdown', e => Glisse.debut(e));
document.addEventListener('pointermove', e => Glisse.bouge(e));
document.addEventListener('pointerup', () => Glisse.lache());
document.addEventListener('pointercancel', () => Glisse.lache(true));
document.addEventListener('touchmove', e => { if (Glisse.actif()) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (F.ordonne && e.target.closest?.('#res [data-o]')) e.preventDefault(); });
document.addEventListener('click', e => { if (Date.now() - Glisse.fin < 250 && e.target.closest?.('#res [data-o]')) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && Glisse.actif()) { e.preventDefault(); return Glisse.lache(true); }
  const b = F.ordonne && e.target.closest?.('#res [data-a=prend]'); if (!b || e.ctrlKey || e.metaKey || e.altKey) return; const S = Glisse.suite(), i = S.indexOf(b.dataset.i), n = { ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: S.length - 1 }[e.key];
  if (n !== undefined) { e.preventDefault(); Glisse.vers(b.dataset.i, n); }
});
