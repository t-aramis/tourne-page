/* Tournepage : données, calculs, conseils, synchronisation, import et export */
'use strict';

/* ---------- petits outils ---------- */
const { norme, isbn13 } = Sources;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// moment où un livre est entré dans la pile à lire (pour les anciens : sa création)
const tPileA = b => { const n = parseInt(String(b.id || '').slice(0, 8), 36); return n > 1.4e12 && n < 2.2e12 ? n : Date.parse(b.ajout || '') || Date.now(); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const iso = (d = new Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const jour = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const plus = (s, n) => { const d = jour(s); d.setDate(d.getDate() + n); return iso(d); };
const ecartJ = (a, b) => Math.round((jour(b) - jour(a)) / 864e5);
const estDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '');
const fdate = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => estDate(s) ? jour(s).toLocaleDateString('fr-FR', o).replace(/^1 /, '1er ') : '';
const JM = { day: 'numeric', month: 'long' };
const nf = n => Math.round(n).toLocaleString('fr-FR'), n1 = n => (+n).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const pl = (n, s, p) => nf(n) + ' ' + (Math.abs(Math.round(n)) < 2 ? s : p || s + 's');
const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 });
const duree = m => m < 60 ? Math.round(m) + ' min' : Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0');
const somme = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0);
const compte = (a, f) => { const o = {}; for (const x of a) { const k = f(x); if (k) o[k] = (o[k] || 0) + 1; } return o; };
const hache = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
const memo = { lis(k, d) { try { return JSON.parse(localStorage.getItem('tp.' + k)) ?? d; } catch { return d; } }, met(k, v) { try { v == null ? localStorage.removeItem('tp.' + k) : localStorage.setItem('tp.' + k, JSON.stringify(v)); } catch { } } };

/* ecarte = « Pas au programme » : un livre de la bibliothèque (souvent possédé) qu'on ne compte pas lire ; il sort de la pile à lire */
const STATUTS = { envie: 'Envie', pal: 'À lire', encours: 'En cours', lu: 'Lu', abandon: 'Abandonné', ecarte: 'Pas au programme' };
const FORMATS = { poche: 'Poche', grand: 'Grand format', album: 'Album', liseuse: 'Liseuse', audio: 'Audio' };
const PROVENANCES = { librairie: 'Librairie', occasion: 'Occasion', mediatheque: 'Médiathèque', cadeau: 'Cadeau', boite: 'Boîte à livres', pret: 'Prêt d’un proche', numerique: 'Numérique' };
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/* ---------- stockage (IndexedDB, secours localStorage) ---------- */
const COLL = ['livres', 'seances', 'listes', 'defis'];
const E = Object.fromEntries(COLL.map(c => [c, new Map]));
let R = {}, SUPPR = {}, FICHES = {};
const Base = {
  db: null,
  async ouvre() {
    try {
      this.db = await new Promise((ok, ko) => {
        const q = indexedDB.open('tournepage', 1); q.onupgradeneeded = () => { for (const c of COLL) q.result.createObjectStore(c, { keyPath: 'id' }); q.result.createObjectStore('divers'); };
        q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); setTimeout(() => ko(new Error('délai')), 6000);
      });
      for (const c of COLL) for (const o of await this.req(c, 'readonly', s => s.getAll())) E[c].set(o.id, o);
      R = await this.req('divers', 'readonly', s => s.get('reglages')) || {}; SUPPR = await this.req('divers', 'readonly', s => s.get('suppr')) || {}; FICHES = await this.req('divers', 'readonly', s => s.get('fiches')) || {};
    } catch { this.db = null; const o = memo.lis('tout', {}); for (const c of COLL) for (const x of o[c] || []) E[c].set(x.id, x); R = o.reglages || {}; SUPPR = o.suppr || {}; }
  },
  req(c, mode, f) { return new Promise((ok, ko) => { const q = f(this.db.transaction(c, mode).objectStore(c)); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); }); },
  secours() { clearTimeout(this.t); this.t = setTimeout(() => memo.met('tout', { ...Object.fromEntries(COLL.map(c => [c, [...E[c].values()]])), reglages: R, suppr: SUPPR }), 50); },
  erreur(e) { console.error(e); window.dispatchEvent(new CustomEvent('tp-erreur')); },
  met(c, o) { if (!this.db) return this.secours(); this.req(c, 'readwrite', s => s.put(o)).catch(this.erreur); },
  ote(c, id) { if (!this.db) return this.secours(); this.req(c, 'readwrite', s => s.delete(id)).catch(this.erreur); },
  divers(k, v) { if (!this.db) return this.secours(); this.req('divers', 'readwrite', s => s.put(v, k)).catch(this.erreur); }
};
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('tournepage') : null;
let signalT = 0; const signale = () => { clearTimeout(signalT); signalT = setTimeout(() => { canal?.postMessage('maj'); Synchro.bientot(); }, 300); };

function enreg(c, o) { o = { ...o, id: o.id || uid(), maj: Date.now() }; if (c === 'livres') { const a = E.livres.get(o.id); if (o.statut === 'pal' && !o.pile) o.pile = a?.statut === 'pal' ? tPileA(a) : o.maj; else if (o.statut !== 'pal') delete o.pile; } for (const k in o) if (o[k] === undefined || o[k] === '') delete o[k]; E[c].set(o.id, o); delete SUPPR[o.id]; Base.met(c, o); signale(); return o; }
function ote(c, id) { const o = E[c].get(id); E[c].delete(id); SUPPR[id] = Date.now(); Base.ote(c, id); Base.divers('suppr', SUPPR); signale(); return o; }
const regle = ch => { R = { ...R, ...ch, maj: Date.now() }; Base.divers('reglages', R); signale(); };
/* Un livre de statut « hors » figure seulement dans des listes : il ne compte ni dans la bibliothèque, ni dans la pile à lire, les challenges ou les statistiques */
// Un livre lu qui repart dans la pile ou en lecture : sa lecture terminée est gardée dans « lectures » (relecture)
const archive = (a, ch) => a?.statut === 'lu' && (ch.statut === 'pal' || ch.statut === 'encours') && !('lectures' in ch) ? { lectures: [...(a.lectures || []), { debut: a.debut || '', fin: a.fin || '' }], fin: '', debut: ch.statut === 'encours' ? iso() : undefined, page: ch.statut === 'encours' ? 0 : undefined } : {};
const majLivre = (id, ch) => { const a = E.livres.get(id); if (ch.statut === 'lu') setTimeout(() => posePrevus(id)); return enreg('livres', { ...a, ...(a?.statut === 'hors' && ch.statut && ch.statut !== 'hors' ? { ajout: iso() } : {}), ...ch, ...archive(a, ch) }); };
const dejaLu = b => b?.statut === 'lu' || !!b?.lectures?.length;
const nomStatut = b => b.lectures?.length && b.statut === 'pal' ? 'À relire' : b.lectures?.length && b.statut === 'encours' ? 'En relecture' : STATUTS[b.statut];
const tous = () => [...E.livres.values()], livres = () => tous().filter(b => b.statut !== 'hors'), L = id => E.livres.get(id), seances = () => [...E.seances.values()];
const pref = () => ({ but: 20, unite: 'pages', ...R });
const auteur = b => (b.auteurs || []).join(', ');
/* « Titre, auteur », ou le titre seul quand le livre n'a pas d'auteur ; sep = ce qui les sépare */
const titreAuteur = (b, sep = ', ') => [b.titre, auteur(b)].filter(Boolean).join(sep);
/* « Théodore Agrippa d' Aubigné » → « Théodore Agrippa d’Aubigné » */
const recolle = nom => String(nom || '').replace(/(^|\s)([dlDL])['’]\s+(?=\S)/g, '$1$2’');
const horsDe = b => { const k = cleL(b); return tous().find(x => x.statut === 'hors' && cleL(x) === k); };
const mesListes = () => [...E.listes.values()].sort((a, b) => (a.cree || 0) - (b.cree || 0)), dansDesListes = id => mesListes().filter(l => l.livres.includes(id));
const cleL = b => Sources.cle({ titre: b.titre, genre: b.genre, auteurs: b.auteurs?.length ? b.auteurs : [''] });

/* ---------- calculs ---------- */
/* Toutes les lectures terminées, relectures comprises */
const lectures = (a, z) => livres().flatMap(b => [...(b.lectures || []).map(l => ({ b, ...l, relu: true })), ...(b.statut === 'lu' ? [{ b, debut: b.debut, fin: b.fin }] : [])]).filter(l => !a || (estDate(l.fin) && l.fin >= a && l.fin <= z));
const activite = () => { const m = {}; for (const s of seances()) if (estDate(s.date)) { const o = m[s.date] ??= { p: 0, m: 0 }; o.p += s.pages || 0; o.m += s.minutes || 0; } return m; };
/* Série de jours : un joker par semaine évite de tout perdre pour un soir sans lecture */
function serie(act, depuis = iso()) {
  let d = depuis, n = 0, joker = null; const jokers = new Set;
  if (!act[d]) d = plus(d, -1);
  for (let i = 0; i < 4000; i++) {
    if (act[d]) { n++; d = plus(d, -1); continue; }
    if (n && act[plus(d, -1)] && (!joker || ecartJ(d, joker) >= 7)) { joker = d; jokers.add(d); d = plus(d, -1); continue; }
    break;
  }
  return { n, jokers };
}
function meilleureSerie(act) { let m = 0; for (const d of Object.keys(act)) if (!act[plus(d, 1)]) m = Math.max(m, serie(act, d).n); return m; }
const vitesse = () => { const s = seances().filter(s => s.minutes > 0 && s.pages > 0), m = somme(s, x => x.minutes); return m >= 20 ? somme(s, x => x.pages) / m * 60 : 0; };
const rythme = () => { const t = iso(), a = plus(t, -27), s = seances().filter(s => s.date >= a); if (!s.length) return 0; const f = s.reduce((m, x) => x.date < m ? x.date : m, t); return somme(s, x => x.pages) / Math.max(5, ecartJ(f, t) + 1); };
/* Épaisseur en centimètres, d'après le nombre de pages. Les gros volumes sont imprimés sur un papier plus fin :
   au-delà de 450 pages, chaque page compte moins (repères mesurés : 320 p. = 2,1 cm ; 903 p. = 4,1 ; 1786 p. = 5,2) */
const epaisseur = p => { const n = p || 220; return .35 + Math.min(n, 450) * .0062 + Math.max(0, Math.min(n, 900) - 450) * .0022 + Math.max(0, n - 900) * .0011; };
const repere = cm => [...REPERES].reverse().find(r => r[0] <= cm);

const estBD = b => b.genre === 'bd' || b.genre === 'manga' || b.genre === 'comics';
const defis = () => [...E.defis.values()].sort((a, b) => a.fin < b.fin ? -1 : 1);
/* Grilles carrées : lignes, colonnes et diagonales. Au-delà de 25 cases, c'est un catalogue, sans lignes */
const coteDe = d => { const n = Math.sqrt(d.cases.length); return n % 1 || n > 5 ? 0 : n; };
const lignesDe = d => { const n = coteDe(d), N = [...Array(n).keys()]; return n ? [...N.map(i => N.map(j => i * n + j)), ...N.map(i => N.map(j => j * n + i)), N.map(i => i * n + i), N.map(i => i * n + n - 1 - i)] : []; };
const bingos = () => [...E.defis.values()].filter(d => d.type === 'bingo');
const prevuDans = id => bingos().some(d => d.cases.some(c => c.prevu === id));
const garde = id => dansDesListes(id).length > 0 || prevuDans(id);
function avance(d) {
  const t = iso(), lu = lectures(d.debut, d.fin).filter(l => (!d.genre || l.b.genre === d.genre) && !(d.sansBD && estBD(l.b)));
  const [u, us] = { livres: ['livre', 'livres'], pages: ['page', 'pages'], minutes: ['minute', 'minutes'], bingo: ['case', 'cases'] }[d.type];
  const encours = t >= d.debut && t <= d.fin, cible = d.type === 'bingo' ? d.cases.length : d.cible;
  let n = lu.length;
  if (d.type === 'pages') n = somme(lu, l => l.b.pages) + (encours ? somme(livres().filter(b => b.statut === 'encours' && (!d.genre || b.genre === d.genre) && !(d.sansBD && estBD(b))), b => b.page) : 0);
  if (d.type === 'minutes') n = somme(seances().filter(s => s.date >= d.debut && s.date <= d.fin), s => s.minutes);
  if (d.type === 'bingo') n = d.cases.filter(c => c.livre).length;
  const total = ecartJ(d.debut, d.fin) + 1, passe = Math.min(total, Math.max(0, ecartJ(d.debut, t) + 1)), attendu = cible * passe / total, reste = Math.max(0, cible - n), jours = ecartJ(t, d.fin) + 1;
  let mot;
  if (n >= cible) mot = 'Challenge réussi, bravo !';
  else if (t < d.debut) mot = `Départ dans ${pl(ecartJ(t, d.debut), 'jour')}, le ${fdate(d.debut, JM)}.`;
  else if (t > d.fin) mot = `Terminé à ${nf(n / cible * 100)} % : ${pl(n, u, us)} sur ${nf(cible)}.`;
  else {
    const e = n - attendu, G = d.type === 'livres' || d.type === 'bingo' ? Math.trunc(e) : Math.round(e);
    mot = (G > 0 ? `${pl(G, u, us)} d’avance. ` : G < 0 ? `${pl(-G, u, us)} de retard${-G <= cible * .2 ? ', rien d’irrattrapable' : ' : tu peux ajuster l’objectif quand tu veux'}. ` : 'Pile dans le rythme. ');
    mot += d.type === 'livres' ? `Encore ${pl(reste, u, us)}${jours / reste >= 2 ? `, soit un tous les ${Math.floor(jours / reste)} jours` : ` en ${pl(jours, 'jour')}`}.` : d.type === 'bingo' ? `Encore ${pl(reste, u, us)} en ${pl(jours, 'jour')}.` : `Encore ${pl(reste, u, us)}, soit ${nf(Math.ceil(reste / jours))} par jour.`;
  }
  return { n, cible, lu, mot, u, us, pc: Math.min(100, n / cible * 100), encours, futur: t < d.debut, passe: t > d.fin, attendu };
}
/* Le challenge mis en avant : celui de l'année en cours, sinon le prochain */
const principal = () => { const t = iso(), A = defis().filter(d => d.type === 'livres' && !d.genre && d.fin >= t); return A.filter(d => d.debut <= t).sort((a, b) => ecartJ(b.debut, b.fin) - ecartJ(a.debut, a.fin))[0] || A.sort((a, b) => a.debut < b.debut ? -1 : 1)[0]; };

const medailles = () => {
  const lu = lectures(), act = activite(), s = meilleureSerie(act), P = somme(lu, l => l.b.pages), B = livres(), G = new Set(lu.map(l => l.b.genre).filter(Boolean)).size, cm = somme(lu, l => epaisseur(l.b.pages));
  return [['Page une', '1 livre terminé', lu.length, 1], ['Bien lancé', '10 livres terminés', lu.length, 10], ['Grand lecteur', '20 livres terminés', lu.length, 20], ['Cinquantaine', '50 livres terminés', lu.length, 50], ['Centenaire', '100 livres terminés', lu.length, 100],
  ['Mille pages', '1 000 pages lues', P, 1000], ['Dix mille pages', '10 000 pages lues', P, 10000], ['Semaine pleine', '7 jours de suite', s, 7], ['Mois complet', '30 jours de suite', s, 30],
  ['Une baguette', 'Une pile de 60 cm', cm, 60], ['Une porte', 'Une pile de 2,04 m', cm, 204], ['Touche-à-tout', '7 genres explorés', G, 7], ['Pavé', 'Un livre de 600 pages', Math.max(0, ...lu.map(l => l.b.pages || 0)), 600],
  ['Vers et répliques', 'Poésie ou théâtre, 3 fois', lu.filter(l => ['poesie', 'theatre'].includes(l.b.genre)).length, 3], ['Carte d’abonné', '5 livres de la médiathèque', lu.filter(l => l.b.provenance === 'mediatheque').length, 5], ['Plume', '10 avis rédigés', B.filter(b => b.avis).length, 10],
  ['Retour aux sources', 'Un livre d’avant 1900', lu.filter(l => anneeO(l.b) && anneeO(l.b) < 1900).length, 1], ['Second regard', 'Une relecture', lu.filter(l => l.relu).length, 1]];
};

/* ---------- conseils (tout est calculé sur l'appareil) ---------- */
const PAR_CLE = new Map(SELECTION.map(c => [cleL({ titre: c.titre, genre: c.genre, auteurs: c.auteur.split(/, | et /) }), c]));
const connu = b => PAR_CLE.get(cleL(b));
const anneeO = b => b.anneeOeuvre || connu(b)?.annee || b.annee || 0;
const decennie = a => a < 1800 ? 'avant 1800' : a < 1900 ? 'XIXe siècle' : a < 1950 ? '1900 à 1949' : a < 1980 ? '1950 à 1979' : a < 2000 ? '1980 à 1999' : a < 2015 ? '2000 à 2014' : 'depuis 2015';
const DECENNIES = ['avant 1800', 'XIXe siècle', '1900 à 1949', '1950 à 1979', '1980 à 1999', '2000 à 2014', 'depuis 2015'];
const taille = p => !p ? '' : p < 200 ? 'c' : p <= 420 ? 'm' : 'l';
const TAILLES = { c: 'moins de 200 pages', m: '200 à 420 pages', l: 'plus de 420 pages' };
const nomsAuteurs = s => (Array.isArray(s) ? s : String(s).replace(/\(.*\)/, '').split(/, | et /)).map(norme).filter(Boolean);

function profil() {
  const p = { genre: {}, auteur: {}, epoque: {}, taille: {}, pays: {}, tag: {}, vus: {}, aimes: [], n: 0 }, add = (o, k, w) => { if (k) o[k] = (o[k] || 0) + w; };
  for (const b of livres()) {
    let w = b.note ? b.note - 2.7 : { lu: .6, encours: .5, pal: .3, envie: .5, abandon: -1.2, ecarte: -.3 }[b.statut] || 0; if (b.coeur) w += 1.3;
    if (b.statut === 'lu') { p.n++; add(p.vus, b.genre, 1); if (b.fin && ecartJ(b.fin, iso()) > 1100) w *= .7; }
    const c = connu(b);
    add(p.genre, b.genre, w); for (const a of nomsAuteurs(b.auteurs || [])) add(p.auteur, a, w); if (anneeO(b)) add(p.epoque, decennie(anneeO(b)), w); add(p.taille, taille(b.pages) || c?.longueur, w); add(p.pays, c?.pays, w); for (const t of c?.tags || '') add(p.tag, t, w);
    if (b.note >= 4 || b.coeur) p.aimes.push(b);
  }
  return p;
}
const aff = (o, k) => k && o[k] ? Math.tanh(o[k] / 2.4) : 0;
function evalue(c, p, audace = 0) {
  const noms = nomsAuteurs(c.auteur || c.auteurs), A = Math.max(-1, ...noms.map(a => p.auteur[a] ? Math.tanh(p.auteur[a] / 1.5) : 0)), ep = c.annee ? decennie(c.annee) : '', tg = [...(c.tags || '')];
  const T = tg.length ? tg.reduce((s, t) => s + aff(p.tag, t), 0) / tg.length : 0, neuf = !p.vus[c.genre], gS = aff(p.genre, c.genre);
  let s = 3 * gS * (1 - audace) + 3.4 * A * (1 - audace * .8) + 1.1 * aff(p.epoque, ep) * (1 - audace) + .7 * aff(p.taille, c.longueur) + .8 * aff(p.pays, c.pays) * (1 - audace) + 1.8 * T;
  if (neuf && gS >= 0) s += 3.4 * audace; s += ((hache((c.titre || '') + iso()) % 1000) / 1000) * (1 + audace);
  const r = [], aime = p.aimes.find(b => nomsAuteurs(b.auteurs || []).some(a => noms.includes(a)));
  if (aime && audace < .9) r.push(`Même plume que « ${aime.titre} », ${aime.note ? 'noté ' + n1(aime.note) + ' sur 5' : 'ton coup de cœur'}`);
  if (audace > .5 && neuf) r.push(`Pour changer : tu n’as encore terminé aucun livre en « ${GENRES[c.genre]} »`);
  else if (gS > .35) { const rang = Object.entries(p.genre).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === c.genre); r.push(rang === 0 ? `${GENRES[c.genre]}, ton genre préféré` : `${GENRES[c.genre]}, un genre que tu apprécies`); }
  const bt = tg.map(t => [t, aff(p.tag, t)]).sort((a, b) => b[1] - a[1])[0];
  if (bt && bt[1] > .45) r.push({ r: 'Pour rire, une valeur sûre chez toi', f: 'Du frisson, tu en redemandes', e: 'Du dépaysement, tu aimes ça', m: 'Émouvant : ça te touche souvent', x: 'De quoi réfléchir, comme souvent dans tes favoris', a: 'On y apprend des choses, tu apprécies', l: 'Une histoire d’amour, ton faible', q: 'Se dévore d’une traite', g: 'Une autrice, comme beaucoup de tes favoris' }[bt[0]]);
  if (aff(p.epoque, ep) > .5) r.push(`Paru ${/^avant|^depuis/.test(ep) ? ep : ep === 'XIXe siècle' ? 'au XIXe siècle' : 'entre ' + ep.replace(' à ', ' et ')}, une période qui te réussit`);
  return { s, raisons: r.slice(0, 3) };
}
/* garde : les clés déjà affichées ; elles restent en place, les nouvelles s'ajoutent à la suite */
function conseils({ envies = [], longueur = '', genre = '', audace = 0, n = 8, garde = [] } = {}) {
  const p = profil(), deja = new Set(livres().map(cleL)), refus = new Set(R.refus || []);
  let C = SELECTION.filter(c => { const k = cleL({ titre: c.titre, genre: c.genre, auteurs: c.auteur.split(/, | et /) }); c.cle = k; return !deja.has(k) && !refus.has(k) && (!longueur || c.longueur === longueur) && (!genre || c.genre === genre) && envies.every(e => c.tags.includes(e)); });
  C = C.map(c => ({ c, ...evalue(c, p, audace) })).sort((a, b) => b.s - a.s);
  const out = [], A = {}, G = {}, max = genre ? 99 : Math.max(2, Math.ceil(n * .45));
  for (const k of garde) { const x = C.find(x => x.c.cle === k); if (x) { A[x.c.auteur] = 1; G[x.c.genre] = (G[x.c.genre] || 0) + 1; out.push(x); } }
  for (const x of C) { if (out.length >= n) break; if (out.includes(x) || (A[x.c.auteur] || 0) >= 1 || (G[x.c.genre] || 0) >= max) continue; A[x.c.auteur] = 1; G[x.c.genre] = (G[x.c.genre] || 0) + 1; out.push(x); }
  for (const x of C) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); }
  return { liste: out, total: C.length, profil: p };
}
/* Grands prix : la liste intégrée, complétée par ceux trouvés en ligne */
const RANG_PRIX = ['Goncourt', 'Renaudot', 'Femina', 'Médicis', 'Goncourt des lycéens', 'Académie française', 'Livre Inter'];
function ajoutePrix(L) {
  let n = 0; for (const x of L || []) if (x.titre && x.auteur && RANG_PRIX.includes(x.prix) && !PRIX.some(y => y.prix === x.prix && y.annee === x.annee)) { PRIX.push(x); n++; }
  PRIX.sort((a, b) => b.annee - a.annee || RANG_PRIX.indexOf(a.prix) - RANG_PRIX.indexOf(b.prix)); return n;
}
/* Un livre par entrée, avec toutes ses récompenses ; les trois dernières années */
function livresPrimes() {
  const m = new Map, der = Math.max(...PRIX.map(x => x.annee)); for (const x of PRIX) if (x.annee > der - 3) { const k = cleL({ titre: x.titre, auteurs: [x.auteur] }); if (m.has(k)) m.get(k).prix.push([x.prix, x.annee]); else m.set(k, { ...x, k, prix: [[x.prix, x.annee]] }); }
  return [...m.values()];
}
/* ---------- thèmes de bingo : tirage et suggestions ---------- */
/* Les thèmes jamais vus passent d'abord, puis les plus anciens, en alternant les familles */
function tireThemes(n, sauf = []) {
  const vus = [...(R.themes || []), ...bingos().flatMap(d => d.cases.map(x => x.theme))], rang = new Map(vus.map((t, i) => [t, i + 1])), pris = new Set(sauf), F = {};
  for (const t of THEMES) if (!pris.has(t.theme)) (F[t.famille] ??= []).push([rang.get(t.theme) || 0, Math.random(), t.theme]);
  for (const k in F) F[k].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out = []; while (out.length < n && Object.values(F).some(x => x.length)) for (const k of Object.keys(F).map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1])) if (out.length < n && F[k].length) out.push(F[k].shift()[2]);
  return out;
}
const retientThemes = T => regle({ themes: [...(R.themes || []).filter(t => !T.includes(t)), ...T].slice(-400) });
const motsDe = s => ' ' + norme(s) + ' ';
const dePrix = p => ({ titre: p.titre, auteur: p.auteur, annee: p.annee, genre: 'roman', pays: '', longueur: '', tags: '', editeur: p.editeur });
const PLUS = new Map(THEMES.flatMap(t => t.titres).filter(x => x.includes('~')).map(x => { const [titre, auteur] = x.split('~'); return [x, { titre, auteur, annee: 0, genre: '', pays: '', longueur: '', tags: '' }]; }));
/* Le livre répond-il au thème ? x : { titre, auteur, annee, genre, pays, longueur, tags } ; k : sa clé */
function repond(t, x, k, p) {
  if (!t) return false; if (t.titres.some(y => y.includes('~') ? k === cleX(PLUS.get(y)) : k === cleTitre(y))) return true;
  const C = Object.entries(t.criteres); if (!C.length) return false; const y = new Date().getFullYear(), T = motsDe(x.titre), noms = nomsAuteurs(x.auteur || []);
  return C.every(([q, v]) => ({
    g: () => v.includes(x.genre), p: () => v.includes(x.pays), np: () => !!x.pays && !v.includes(x.pays), l: () => v.includes(x.longueur), t: () => v.some(z => (x.tags || '').includes(z)),
    a: () => { const [, d, f] = v[0].replace('Z', y - 1).replaceAll('Y', y).match(/^(-?\d+)-(\d+)$/); return !!x.annee && x.annee >= +d && x.annee <= +f; },
    r: () => v.some(z => T.includes(motsDe(z))), au: () => v.some(z => motsDe(x.auteur).includes(motsDe(z))), n: () => noms.length > 0 && !noms.some(z => z in p.auteur), e: () => !!x.genre && !p.vus[x.genre], aime: () => p.aimes.some(b => nomsAuteurs(b.auteurs || []).some(z => noms.includes(z))),
    ini: () => !!R.prenom && norme(x.titre)[0] === norme(R.prenom)[0], mots: () => { const n = norme(x.titre).split(' ').length; return +v[0] === 1 ? n === 1 : n >= +v[0]; }, prix: () => PRIX.some(z => z.titre === x.titre), pile: () => x.statut === 'pal', relu: () => x.statut === 'lu' && (x.note >= 4 || x.coeur) || x.statut === 'pal' && x.relu, tout: () => true
  })[q]());
}
const cleX = x => x.cle ??= cleL({ titre: x.titre, genre: x.genre, auteurs: x.auteur.split(/, | et /) }), TITRES = new Map(SELECTION.map(x => [x.titre, x])), cleTitre = t => TITRES.has(t) && cleX(TITRES.get(t));
const enFiche = b => { const x = connu(b) || {}; return { titre: b.titre, auteur: auteur(b), auteurs: b.auteurs, annee: anneeO(b), genre: b.genre || x.genre || '', pays: x.pays || '', longueur: taille(b.pages) || x.longueur || '', tags: x.tags || '', statut: b.statut, note: b.note, coeur: b.coeur, relu: !!b.lectures?.length }; };
/* Idées pour un thème : d'abord tes propres livres à lire, puis les autres, classés selon tes goûts */
function idees(theme, { sauf = new Set } = {}) {
  const t = THEME.get(theme), p = profil(), O = [], relu = t?.criteres.relu, refus = new Set(R.refus || []), vus = new Set;
  for (const b of tous()) { const k = cleL(b); vus.add(k); if (sauf.has(k) || !(relu ? b.statut === 'lu' || b.statut === 'pal' && b.lectures?.length : ['pal', 'envie', 'hors'].includes(b.statut))) continue; const x = enFiche(b); if (t && repond(t, x, k, p)) O.push({ b, k, x, s: evalue(x, p).s + (b.statut === 'hors' ? 1 : 2.5) }); }
  if (t && !relu && !t.criteres.pile) for (const x of [...SELECTION, ...PRIX.filter(z => !TITRES.has(z.titre)).map(dePrix), ...t.titres.filter(z => z.includes('~')).map(z => PLUS.get(z))]) { const k = cleX(x); if (vus.has(k) || sauf.has(k) || refus.has(k)) continue; if (repond(t, x, k, p)) { vus.add(k); O.push({ k, x, s: evalue(x, p).s + (t.titres.length && x.annee ? .4 : 0) }); } }
  O.sort((a, b) => b.s - a.s); const A = new Set, un = [], deux = []; for (const o of O) { const n = nomsAuteurs(o.x.auteur)[0]; (A.has(n) ? deux : un).push(o); A.add(n); } return [...un, ...deux];
}
/* Un livre prévu prend sa place dans la grille dès qu'il est lu pendant la période */
function posePrevus(id) { const b = L(id); if (b?.statut !== 'lu') return; for (const d of bingos()) { const i = d.cases.findIndex(x => x.prevu === id && !x.livre); if (i < 0 || d.cases.some(x => x.livre === id) || (b.fin ? b.fin < d.debut || b.fin > d.fin : iso() < d.debut)) continue; enreg('defis', { ...d, cases: d.cases.map((x, j) => j === i ? { theme: x.theme, livre: id } : x) }); window.dispatchEvent(new CustomEvent('tp-case', { detail: { theme: d.cases[i].theme } })); } }
function classePal() { const p = profil(); return livres().filter(b => b.statut === 'pal').map(b => { const c = connu(b) || {}; return { b, ...evalue({ titre: b.titre, auteurs: b.auteurs || [], genre: b.genre, annee: anneeO(b), longueur: taille(b.pages) || c.longueur, pays: c.pays, tags: c.tags }, p) }; }).sort((a, b) => b.s - a.s); }

/* ---------- profil et synchronisation ----------
   Le profil est un fichier public du compte GitHub (un « gist »). Il contient, chiffrés par le mot de passe :
   la clé GitHub, l'adresse du fichier de données et la clé qui chiffre ces données.
   Sur un nouvel appareil, le nom du profil et le mot de passe suffisent donc à tout retrouver. */
const b64 = { de: u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, vers: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)) };
const Coffre = {
  tours: 600000, hasard: n => crypto.getRandomValues(new Uint8Array(n)),
  async cleDe(mdp, sel, tours) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(mdp.normalize('NFC').trim()), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); },
  brute: k => crypto.subtle.importKey('raw', b64.vers(k), 'AES-GCM', false, ['encrypt', 'decrypt']),
  async ferme(cle, o) { const iv = this.hasard(12); return { iv: b64.de(iv), donnees: b64.de(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(JSON.stringify(o))))) }; },
  async ouvre(cle, x) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.vers(x.iv) }, cle, b64.vers(x.donnees)))); }
};
const erreur = code => Object.assign(new Error(code), { code });
const Synchro = {
  c: (x => x?.nom ? x : null)(memo.lis('sync', null)), etat: '', dejaVu: false, refus: false, t: 0, enCours: false, encore: false,
  garde(x) { this.c = x; memo.met('sync', x); },
  async api(chemin, o = {}, jeton = this.c?.jeton) {
    const r = await fetch('https://api.github.com' + chemin, { ...o, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}), ...(o.body ? { 'Content-Type': 'application/json' } : {}) } });
    if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status }); return r.json();
  },
  async lisFichier(id, nom, jeton) { const f = (await this.api('/gists/' + id, {}, jeton)).files[nom]; if (!f) throw Object.assign(new Error('absent'), { status: 404 }); if (!f.truncated) return f.content; const r = await fetch(f.raw_url, { cache: 'no-store' }); if (!r.ok) throw new Error('lecture'); return r.text(); },
  async dechiffre(txt, cle) { const x = JSON.parse(txt); return x.donnees ? Coffre.ouvre(await Coffre.brute(cle), x) : x; },
  async chiffre(P, cle) { return JSON.stringify(cle ? { app: 'tournepage-donnees', v: 1, ...await Coffre.ferme(await Coffre.brute(cle), P) } : P); },
  paquet() { return { app: 'tournepage', version: 1, date: new Date().toISOString(), livres: tous(), seances: seances(), listes: [...E.listes.values()], defis: [...E.defis.values()], reglages: R, suppr: SUPPR }; },
  fusionne(d) { // pour chaque fiche, la version la plus récente l'emporte
    let recu = 0; const S = { ...SUPPR }; for (const [id, t] of Object.entries(d.suppr || {})) S[id] = Math.max(S[id] || 0, +t || 0);
    for (const c of COLL) for (const o of Array.isArray(d[c]) ? d[c] : []) {
      if (!o || typeof o !== 'object' || !/^[\w-]{1,60}$/.test(o.id || '') || (S[o.id] || 0) >= (o.maj || 0)) continue;
      const a = E[c].get(o.id); if (!a || (o.maj || 0) > (a.maj || 0)) { E[c].set(o.id, o); Base.met(c, o); recu++; }
    }
    for (const [id, t] of Object.entries(S)) for (const c of COLL) { const o = E[c].get(id); if (o && (o.maj || 0) <= t) { E[c].delete(id); Base.ote(c, id); recu++; } }
    const an = Date.now() - 400 * 864e5; SUPPR = Object.fromEntries(Object.entries(S).filter(([id, t]) => t > an && !COLL.some(c => E[c].has(id)))); Base.divers('suppr', SUPPR);
    if (d.reglages) { // l'ordre des livres a sa propre date : changer un réglage ailleurs ne l'efface pas
      const neuf = (d.reglages.maj || 0) > (R.maj || 0), range = (d.reglages.ordreMaj || 0) > (R.ordreMaj || 0);
      if (neuf || range) { const o = range ? d.reglages : R; R = { ...(neuf ? d.reglages : R), ordre: o.ordre, ordreMaj: o.ordreMaj }; for (const k of ['ordre', 'ordreMaj']) if (R[k] === undefined) delete R[k]; Base.divers('reglages', R); recu++; }
    }
    return recu;
  },
  nomFichier: nom => 'tournepage-profil-' + norme(nom).replace(/ /g, '-') + '.json',
  pseudoSite: () => location.hostname.endsWith('.github.io') ? location.hostname.slice(0, -10) : '',
  async trouve(pseudo, nom) { const F = this.nomFichier(nom); for (let p = 1; p <= 5; p++) { const l = await this.api(`/users/${encodeURIComponent(pseudo)}/gists?per_page=100&page=${p}`, {}, ''), g = l.find(x => x.files[F] && x.owner?.login?.toLowerCase() === pseudo.toLowerCase()); if (g) return g.id; if (l.length < 100) break; } return null; },
  async scelle({ jeton, gist, cle, nom }, mdp) { const sel = Coffre.hasard(16), k = await Coffre.cleDe(mdp, sel, Coffre.tours); return JSON.stringify({ app: 'tournepage-profil', v: 1, nom, tours: Coffre.tours, sel: b64.de(sel), ...await Coffre.ferme(k, { jeton, gist, cle }) }); },
  depose(description, pub, nom, contenu, jeton) { return this.api('/gists', { method: 'POST', body: JSON.stringify({ description, public: pub, files: { [nom]: { content: contenu } } }) }, jeton); },
  async cree({ jeton, nom, mdp }) {
    const pseudo = (await this.api('/user', {}, jeton)).login; if (await this.trouve(pseudo, nom)) throw erreur('existe');
    const cle = b64.de(Coffre.hasard(32)), d = await this.depose('Données de Tournepage, chiffrées (ne pas supprimer)', false, 'tournepage.json', await this.chiffre(this.paquet(), cle), jeton), o = { jeton, gist: d.id, cle, nom };
    const g = await this.depose('Profil Tournepage, chiffré (ne pas supprimer)', true, this.nomFichier(nom), await this.scelle(o, mdp), jeton);
    this.garde({ ...o, pseudo, profil: g.id, dernier: Date.now() }); this.annonce('À jour');
  },
  async connecte({ pseudo, nom, mdp }) {
    const id = await this.trouve(pseudo, nom); if (!id) throw erreur('introuvable');
    const x = JSON.parse(await this.lisFichier(id, this.nomFichier(nom), '')); let o; try { o = await Coffre.ouvre(await Coffre.cleDe(mdp, b64.vers(x.sel), x.tours), x); } catch { throw erreur('mdp'); }
    const d = await this.dechiffre(await this.lisFichier(o.gist, 'tournepage.json', o.jeton), o.cle), lointains = new Set((d.livres || []).map(b => b.id));
    if (d.reglages) d.reglages = { ...R, ...d.reglages, maj: Math.max(d.reglages.maj || 0, (R.maj || 0) + 1) };
    this.fusionne(d); this.sansDoubles(lointains); this.garde({ ...o, nom: x.nom || nom, pseudo, profil: id }); canal?.postMessage('maj'); window.dispatchEvent(new CustomEvent('tp-recu')); await this.lance();
  },
  /* Nouveau mot de passe ou nouvelle clé GitHub : seul le profil change, les données restent en place */
  async change({ jeton, mdp }) { const o = { ...this.c, jeton: jeton || this.c.jeton }; if (jeton && (await this.api('/user', {}, jeton)).login !== o.pseudo) throw erreur('compte'); await this.api('/gists/' + o.profil, { method: 'PATCH', body: JSON.stringify({ files: { [this.nomFichier(o.nom)]: { content: await this.scelle(o, mdp) } } }) }, o.jeton); this.garde(o); await this.lance(); },
  /* À la première connexion d'un appareil déjà rempli : un livre présent des deux côtés ne compte qu'une fois */
  sansDoubles(lointains) {
    const K = new Map(tous().filter(b => lointains.has(b.id)).map(b => [cleL(b), b.id]));
    for (const b of tous()) { const id = !lointains.has(b.id) && K.get(cleL(b)); if (!id) continue; const a = L(id), avance = x => ['hors', 'envie', 'pal', 'ecarte', 'abandon', 'encours', 'lu'].indexOf(x.statut), [x, y] = avance(b) > avance(a) ? [b, a] : [a, b];
      enreg('livres', { ...y, ...x, id }); for (const s of seances()) if (s.livre === b.id) enreg('seances', { ...s, livre: id });
      for (const l of [...E.listes.values()]) if (l.livres.includes(b.id)) { const N = { ...l.notes }; if (N[b.id]) { N[id] ||= N[b.id]; delete N[b.id]; } enreg('listes', { ...l, notes: N, livres: [...new Set(l.livres.map(i => i === b.id ? id : i))] }); }
      for (const d of [...E.defis.values()]) if (d.cases?.some(c => c.livre === b.id || c.prevu === b.id)) enreg('defis', { ...d, cases: d.cases.map(c => ({ ...c, ...(c.livre === b.id ? { livre: id } : {}), ...(c.prevu === b.id ? { prevu: id } : {}) })) });
      const ch = memo.lis('chrono'); if (ch?.livre === b.id) memo.met('chrono', { ...ch, livre: id }); ote('livres', b.id); }
  },
  async lance() {
    if (!this.c?.gist) return; if (this.enCours) { this.encore = true; return; } this.enCours = true; clearTimeout(this.t); const moi = this.c;
    if (!this.dejaVu) this.annonce('Synchronisation…');
    try {
      const d = await this.dechiffre(await this.lisFichier(moi.gist, 'tournepage.json'), moi.cle), recu = this.fusionne(d), P = this.paquet(), nu = x => JSON.stringify([...COLL.map(c => [...(x[c] || [])].sort((a, b) => a.id < b.id ? -1 : 1)), x.reglages || {}, Object.keys(x.suppr || {}).sort()]);
      if (nu(P) !== nu(d)) { const contenu = await this.chiffre(P, moi.cle); await this.api('/gists/' + moi.gist, { method: 'PATCH', body: JSON.stringify({ files: { 'tournepage.json': { content: contenu } } }) }, moi.jeton); }
      if (this.c) this.garde({ ...this.c, dernier: Date.now() }); this.dejaVu = true; this.refus = false; this.annonce('À jour'); purgeHors(); if (recu) { canal?.postMessage('maj'); window.dispatchEvent(new CustomEvent('tp-recu')); }
    } catch (e) { this.dejaVu = false; this.refus = e.status === 401; this.annonce(e.status === 401 ? 'GitHub refuse la clé du profil' : e.status === 403 || e.status === 429 ? 'GitHub demande d’attendre un peu' : e.status === 404 ? 'Données du profil introuvables sur GitHub' : e.name === 'OperationError' ? 'Données illisibles : reconnecte ton profil' : navigator.onLine === false ? 'Hors ligne, reprise automatique au retour du réseau' : 'GitHub ne répond pas, nouvel essai bientôt'); }
    finally { this.enCours = false; if (this.encore) { this.encore = false; this.bientot(); } }
  },
  annonce(t) { this.etat = t; window.dispatchEvent(new CustomEvent('tp-sync')); },
  bientot() { if (!this.c?.gist) return; clearTimeout(this.t); this.t = setTimeout(() => this.lance(), 1500); }
};
/* Les livres retirés de toutes les listes disparaissent au bout d'un mois */
const purgeHors = () => { const an = Date.now() - 30 * 864e5; for (const b of tous()) if (b.statut === 'hors' && (b.maj || 0) < an && !garde(b.id)) ote('livres', b.id); };

/* ---------- import et export ---------- */
function csvLignes(s) {
  const t = s.split(/\r?\n/, 1)[0], sep = [';', ',', '\t'].sort((a, b) => t.split(b).length - t.split(a).length)[0], RR = []; let r = [], c = '', q = false;
  for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c); RR.push(r); r = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); RR.push(r); } return RR.filter(r => r.some(Boolean));
}
const dateLibre = s => { s = String(s || '').trim(); let m; if (m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`; if (m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/)) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return ''; };
const COLONNES = { titre: ['titre', 'title', 'book title'], auteur: ['auteur', 'auteurs', 'author', 'authors', 'auteur s'], isbn: ['isbn13', 'isbn 13', 'isbn', 'ean', 'isbn uid'], pages: ['number of pages', 'nombre de pages', 'pages', 'nb pages', 'nb de pages'], note: ['my rating', 'note', 'ma note', 'rating', 'star rating'], statut: ['exclusive shelf', 'statut', 'status', 'read status', 'etat', 'etagere'], fin: ['date read', 'date de lecture', 'last date read', 'lu le', 'date de fin', 'fin de lecture', 'termine le'], debut: ['date de debut', 'commence le', 'date started'], editeur: ['editeur', 'publisher', 'edition'], annee: ['year published', 'annee', 'date de publication', 'annee de publication'], orig: ['original publication year'], genre: ['genre'], avis: ['my review', 'critique', 'notes', 'commentaire', 'review', 'avis'], ajout: ['date added', 'date d ajout', 'date d entree babelio'], prix: ['prix'], possede: ['owned copies', 'possede', 'owned'], etiquettes: ['etiquettes', 'tags'] };
const GENRE_INV = Object.fromEntries(Object.entries(GENRES).map(([k, v]) => [norme(v), k]));
function lisCsv(txt) {
  const T = csvLignes(txt); if (T.length < 2) return null; const H = T[0].map(norme), ix = {}; for (const k in COLONNES) { const i = COLONNES[k].map(n => H.indexOf(n)).find(i => i >= 0); if (i !== undefined) ix[k] = i; }
  if (ix.titre === undefined) return null; const v = (r, k) => ix[k] === undefined ? '' : String(r[ix[k]] ?? '').trim(), nb = s => parseFloat(String(s).replace(',', '.')) || 0, mx = Math.max(0, ...T.slice(1).map(r => nb(v(r, 'note')))), ech = mx > 10 ? 4 : mx > 5 ? 2 : 1;
  return T.slice(1).map(r => {
    const s = norme(v(r, 'statut')), fin = dateLibre(v(r, 'fin')), st = /abandon|did not|dnf/.test(s) ? 'abandon' : /pas au programme|ne lirai pas|not interested/.test(s) ? 'ecarte' : /envie|wish|souhait|pense bete/.test(s) ? 'envie' : /non lu|a lire|to read|pal\b|not read/.test(s) ? 'pal' : /current|en cours|reading now/.test(s) ? 'encours' : /(^| )(lu|lus|read|termine)( |$)/.test(s) || fin ? 'lu' : 'pal';
    let a = v(r, 'auteur'); if (/^[^,]+, [^,]+$/.test(a) && ix.auteur !== undefined && !norme(T[0][ix.auteur]).startsWith('auteurs')) a = a.split(', ').reverse().join(' ');
    const note = Math.min(5, Math.round(nb(v(r, 'note')) / ech * 2) / 2);
    return { titre: v(r, 'titre').replace(/\s*\([^)]*#\d+\)$/, ''), auteurs: a ? a.split(/ ?; ?| \/ /).filter(Boolean) : [], isbn: isbn13(v(r, 'isbn')), pages: parseInt(v(r, 'pages')) || undefined, statut: st, note: note || undefined, fin: st === 'lu' || st === 'abandon' ? fin : '', debut: dateLibre(v(r, 'debut')), editeur: v(r, 'editeur'), annee: +(v(r, 'annee').match(/\d{4}/)?.[0] || 0) || undefined, anneeOeuvre: +(v(r, 'orig').match(/\d{4}/)?.[0] || 0) || undefined, genre: GENRE_INV[norme(v(r, 'genre'))] || '', avis: v(r, 'avis').replace(/<br\s*\/?>/gi, '\n').slice(0, 6000), ajout: dateLibre(v(r, 'ajout')) || iso(), prix: nb(v(r, 'prix')) || undefined, possede: /^([1-9]|oui|yes|true)/i.test(v(r, 'possede')) || undefined, etiquettes: v(r, 'etiquettes') ? v(r, 'etiquettes').split(/, ?/) : undefined };
  }).filter(b => b.titre).map(b => { const c = connu(b); if (c) { b.genre ||= c.genre; b.anneeOeuvre ||= c.annee; } return b; });
}
/* Reprise d'une sauvegarde de l'ancienne application « Grignote » */
function lisGrignote(j) {
  const G = { 'roman': 'roman', 'classique': 'classique', 'polar thriller': 'polar', 'science fiction': 'sf', 'fantasy': 'fantasy', 'bd manga': 'bd', 'comics': 'comics', 'jeunesse': 'jeunesse', 'romance': 'romance', 'histoire': 'histoire', 'theatre': 'theatre', 'poesie': 'poesie', 'essai documentaire': 'essai', 'biographie': 'bio', 'developpement personnel': 'psycho', 'loisirs pratique': 'pratique', 'autre': 'autre' };
  const st = { cours: 'encours', pal: 'pal', lu: 'lu', envie: 'envie', abandon: 'abandon' }, maj = Date.now(), d = { app: 'tournepage', livres: [], seances: [], listes: [], defis: [] };
  for (const [id, b] of j.books || []) d.livres.push({ id, maj, titre: b.t, auteurs: b.a ? [b.a] : [], editeur: b.e, annee: b.y, isbn: b.i, pages: b.p, genre: G[norme(b.g)] || '', statut: st[b.st] || 'pal', debut: b.d1, fin: b.d2, note: b.r, coeur: b.fav || undefined, avis: b.n, citations: b.q, etiquettes: b.tags, page: b.pg, provenance: { boite: 'boite', librairie: 'librairie', occasion: 'occasion', mediatheque: 'mediatheque', cadeau: 'cadeau', pret: 'pret' }[b.src], format: { poche: 'poche', grand: 'grand', bd: 'album', liseuse: 'liseuse', audio: 'audio' }[b.fmt], prix: b.prix, preteA: b.pret, rendre: b.ret, resume: b.rs, ajout: b.add });
  for (const [id, l] of j.lists || []) d.listes.push({ id, maj, nom: l.n, description: l.d, couleur: l.c || 0, livres: l.ids || [] });
  for (const [, m] of j.journal || []) for (const [id, e] of Object.entries(m.e || {})) if (e) d.seances.push({ id, maj, livre: e.b, date: e.d, pages: e.p, minutes: e.m });
  for (const [id, x] of j.defis || []) d.defis.push({ id, maj, nom: x.n, type: x.type, cible: x.target, debut: x.d1, fin: x.d2, genre: G[norme(x.g)] || '', cases: x.cells?.map(c => ({ theme: c.t, livre: c.b })) });
  return d;
}
const exportCsv = () => { const q = s => '"' + String(s ?? '').replace(/"/g, '""').replace(/^[=+@-]/, "'$&") + '"', fr = x => x ? String(x).replace('.', ',') : ''; return '\ufeff' + [['Titre', 'Auteur', 'Éditeur', 'Collection', 'Année', 'ISBN', 'Pages', 'Genre', 'Statut', 'Note', 'Date de début', 'Date de lecture', 'Format', 'Provenance', 'Prix', 'Possédé', 'Rangement', 'Étiquettes', 'Avis', 'Date d’ajout'], ...livres().map(b => [b.titre, (b.auteurs || []).join(' ; '), b.editeur, b.collection, b.annee, b.isbn, b.pages, GENRES[b.genre], STATUTS[b.statut], fr(b.note), b.debut, b.fin, FORMATS[b.format], PROVENANCES[b.provenance], fr(b.prix), b.possede ? 'Oui' : 'Non', b.rangement, (b.etiquettes || []).join(', '), b.avis, b.ajout])].map(r => r.map(q).join(';')).join('\r\n'); };
