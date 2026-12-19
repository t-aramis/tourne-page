/* Tournepage : la vue « étagères » et l'ordre personnalisé de la bibliothèque (commun à la grille, à la liste et aux étagères) */
'use strict';

/* ---------- étagères ---------- */
/* Hauteur d'un livre, en pourcentage de l'étagère : les poches sont plus petits, les albums plus grands */
function hauteurTranche(b) {
  const s = hache(norme(b.titre) + 'h') % 100 / 100;
  if (b.genre === 'manga') return 68 + s * 4;
  if (b.genre === 'bd') return 95 + s * 5;
  if (b.format === 'poche' || Object.values(POCHES).includes(maisonDe({ ...b, dessin: undefined }))) return 72 + s * 6;
  return 82 + s * 13;
}
/* Le plus grand corps qui fasse tenir le titre sur la tranche, avec le nom de l'auteur quand il reste de la place (l = largeur, h = hauteur, en pixels) */
function texteTranche(b, l, h) {
  const nom = (b.auteurs?.[0] || '').split(' ').pop(), w = l - 4, L = h - 40, M = String(b.titre || '').split(' ').map(m => large(m, CHASSE.sans) * 1.04), esp = large(' ', CHASSE.sans), ln = large(nom, CHASSE.sans);
  const lignes = c => { let k = 1, x = 0; for (const m of M) { if (m * c > L) return 99; if (x && (x + m) * c > L) { k++; x = 0; } x += m + esp; } return k; };
  let seul = null;
  for (let c = Math.min(20, w * .74); c >= 10; c -= .5) {
    const k = lignes(c), e = k * c * 1.1; if (e > w) continue;
    const long = somme(M, m => m + esp) * c, p = Math.max(9.5, c * .74); seul ||= { c, k };
    if (c < seul.c * .7) break;
    if (nom && k === 1 && long + ln * p + 10 <= L) return { c, k, p, pos: 'bout' };
    if (nom && e + p * 1.15 + 1 <= w && ln * p <= L) return { c, k, p, pos: 'ligne' };
  }
  return seul || { c: 10.5, k: 1 };
}
function tranche(b, at) {
  const cm = epaisseur(b.pages), s = hache(b.titre + b.id), [c, f, x] = teinte(b), h = hauteurTranche(b), t = texteTranche(b, Math.max(19, cm * 13), h * 1.9), nom = (b.auteurs?.[0] || '').split(' ').pop();
  return `<span class="place ${b.statut === 'encours' ? 'lecture' : ''}" data-o="${b.id}"><button class="tranche b${(s >> 9) % 3}" style="--c:${c};--f:${f};--x:${x};--cm:${cm.toFixed(2)};height:${h.toFixed(1)}%" ${at} data-info="${esc(b.titre)}, ${esc(auteur(b))}" aria-label="${esc(b.titre)}, ${esc(auteur(b))}"><span class="${t.pos || ''}"><b class="${t.k === 1 ? 'une' : ''}" style="--t:${t.c}px">${esc(b.titre)}</b>${t.pos ? `<small style="--t:${t.p.toFixed(1)}px">${esc(nom)}</small>` : ''}</span></button></span>`;
}
const etageres = (S, at) => `<div class="etageres"><div class="rangs">${S.map(b => tranche(b, at(b))).join('')}</div></div>`;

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
    const h = document.createElement('div'); h.className = g.el.parentElement.className + ' porteur'; h.append(f); document.body.append(h); g.h = h; g.el.classList.add('creux'); document.documentElement.classList.add('glisse'); this.boucle();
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
