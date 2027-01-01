// Règles du jeu et adversaire. Aucune dépendance à la page : tout l'état est du JSON.
// Position = ligne * n + colonne. Lignes : 0 front, 1 soutien, 2 lignes arrières. n = unités par ligne.
const LIGNES = ["Front", "Soutien", "Lignes arrières"];
const PORTEE = { inf: [0], veh: [0], cav: [0, 1], art: [1, 2] };
const estUnite = id => "a" in CARTES[id];

// decks : [liste, liste] d'identifiants, facultatif ; sans liste, les 18 cartes de l'armée en double
function nouvellePartie(f0, f1, n, premier, decks = []) {
  const joueur = (f, liste) => {
    const deck = liste ? liste.slice() : Object.keys(CARTES).filter(k => CARTES[k].f === f && !CARTES[k].jeton).flatMap(k => [k, k]);
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    return { f, pv: PV_CHEF, deck, main: [], plateau: Array(3 * n).fill(null), rav: 0, tours: 0, log: null, pouvoir: 0, fatigue: 0, malus: 0, ligne: 0, tombes: [], brume: 0 };
  };
  const s = { n, cur: premier, premier, j: [joueur(f0, decks[0]), joueur(f1, decks[1])], tues: 0, gagnant: null, uid: 1, ev: [], graine: 1 + Math.floor(Math.random() * 2147483645) };
  for (let i = 0; i < 4; i++) piocher(s, premier);
  for (let i = 0; i < 6; i++) piocher(s, 1 - premier);
  s.j[1 - premier].malus = -1; // le second joueur reçoit 1 ravitaillement de plus à son premier tour
  debutTour(s); s.ev = [];
  return s;
}
function piocher(s, k) {
  const p = s.j[k];
  if (!p.deck.length) { p.fatigue++; blesserChef(s, k, p.fatigue); return; }
  const c = p.deck.pop();
  if (p.main.length < 8) p.main.push(c);
}
// Hasard pendant la partie (carte volée, Reflets mélangés) : il vient de l'état, pour que la même action donne partout le même résultat
function alea(s, n) { s.graine = (s.graine || 1) * 48271 % 2147483647; return s.graine % n; }
// Masque : l'adversaire ne voit plus que la case. Il tombe quand l'unité attaque ou subit des dégâts.
const masquer = (s, k, pos) => { const u = s.j[k].plateau[pos]; if (u && !u.masque) { u.masque = 1; s.ev.push({ k, pos, masque: 1 }); } };
const demasquer = (s, k, pos) => { const u = s.j[k].plateau[pos]; if (u?.masque) { u.masque = 0; s.ev.push({ k, pos, visage: u.id }); } };
const estJeton = u => !!(CARTES[u.id].jeton || u.reflet); // s'efface au lieu de revenir en main ou d'aller au cimetière
// Une unité trompée par de Faux ordres passe son tour
const eveiller = u => { u.frais = u.egare = u.trompe ? 1 : 0; u.trompe = 0; u.glas = u.rouage = 0; };
// Combos. Chaque déclenchement laisse une trace pour l'affichage et compte dans l'enchaînement du tour.
const combo = (s, k, pos, mot, vers) => { s.chaine = (s.chaine || 0) + 1; s.ev.push({ k, pos, combo: mot, ...(vers !== undefined && { vers }) }); };
// Carnage : une unité ennemie a déjà été détruite pendant le tour de k
const carnage = (s, k) => k === s.cur && s.tues > 0;
// Ce que coûte une carte maintenant. Tempête : les Griffons baissent à chaque ordre, magie ou pouvoir joué dans le tour
const cout = (s, k, id) => Math.max(0, CARTES[id].c - (id === "griffons" ? s.j[k].sorts || 0 : id === "mammouth" && carnage(s, k) ? 2 : 0));
const premiere = (s, k) => premiereLigne(s, k)[0];
// Effet répété du même type : une seule ligne dans l'infobulle
function effetCumule(u, e) { const i = (u.effets || []).findIndex(x => x.de === e.de && !x.t === !e.t); if (i < 0) effet(u, e); else u.effets = u.effets.map((x, j) => j === i ? { ...x, a: x.a + e.a } : x); }
// Tempête : un ordre, une magie ou le pouvoir du chef vient d'être joué
function tempete(s, k) {
  const p = s.j[k]; p.sorts = (p.sorts || 0) + 1;
  p.plateau.forEach((u, i) => { if (u?.id === "novices") { u.tmp++; effetCumule(u, { de: "tempete", a: 1, t: 1 }); combo(s, k, i, "tempete"); } });
  p.plateau.forEach((u, i) => {
    if (u?.id !== "carillon" || s.gagnant !== null) return; const o = occupees(s, 1 - k); if (!o.length) return;
    const pos = plusFaible(s, 1 - k, o); combo(s, k, i, "tempete", pos); infliger(s, [[1 - k, pos, subis(s, 1 - k, pos, 1)]]);
  });
}
// Glas : une unité de ce camp vient de tomber, même si elle se relève. Elle ne sonne pas pour elle-même.
function glas(s, k, uid) {
  const p = s.j[k];
  p.plateau.forEach((u, i) => {
    if (!u || u.uid === uid || u.pv <= 0) return;
    if (u.id === "goules") { u.plus++; effetCumule(u, { de: "glas", a: 1 }); combo(s, k, i, "glas"); }
    else if (u.id === "archers" && u.att && !u.glas && k === s.cur) { u.att = 0; u.glas = 1; combo(s, k, i, "glas"); }
    else if (u.id === "lanterne") { const pos = premiere(s, 1 - k); if (pos !== undefined) { combo(s, k, i, "glas", pos); infliger(s, [[1 - k, pos, subis(s, 1 - k, pos, 1)]]); } }
  });
}
// Rouage : part quand l'unité est réparée, même intacte, une fois par tour. Le Marcheur n'en a l'usage qu'après avoir attaqué.
const enclenchable = u => !!CARTES[u.id].rouage && !u.rouage && (u.id !== "marcheur" || !!u.att);
function reparer(s, k, pos, d) {
  soigner(s, k, pos, d); const u = s.j[k].plateau[pos]; if (!enclenchable(u)) return;
  if (u.id === "garde") { u.rouage = 1; u.plus++; effetCumule(u, { de: "rouage", a: 1 }); combo(s, k, pos, "rouage"); }
  else if (u.id === "marcheur") { u.rouage = 1; u.att = 0; combo(s, k, pos, "rouage"); }
  else {
    const o = u.id === "canon" ? [premiere(s, 1 - k)].filter(i => i !== undefined) : occupees(s, 1 - k); if (!o.length) return;
    u.rouage = 1; combo(s, k, pos, "rouage", o[0]); if (o.length > 1) s.ev[s.ev.length - 1].tous = o; infliger(s, o.map(i => [1 - k, i, subis(s, 1 - k, i, u.id === "canon" ? 2 : 1)]));
  }
}
function debutTour(s) {
  const p = s.j[s.cur];
  p.tours++; p.sorts = s.chaine = 0; p.pouvoir = p.ligne = 0; s.tues = 0; s.j[1 - s.cur].brume = 0;
  p.rav = Math.max(0, Math.min(8, p.tours) + (p.log === "train" ? 1 : 0) - p.malus); p.malus = 0; p.ravMax = p.rav;
  for (const u of p.plateau) if (u) { eveiller(u); u.att = 0; u.bouge = 0; }
  if (p.log === "atelier") {
    let pire = -1;
    p.plateau.forEach((u, i) => { if (u && u.max > u.pv && (pire < 0 || u.max - u.pv > p.plateau[pire].max - p.plateau[pire].pv)) pire = i; });
    if (pire >= 0) reparer(s, s.cur, pire, 2);
  }
  if (p.log === "cyclone") { const o = occupees(s, 1 - s.cur), pos = plusFaible(s, 1 - s.cur, o); if (o.length) { s.ev.push({ k: 1 - s.cur, foudre: pos }); infliger(s, [[1 - s.cur, pos, subis(s, 1 - s.cur, pos, 1)]]); } }
  if (p.log === "loge") { // la plus forte sans masque
    const force = u => CARTES[u.id].a + u.plus; let m = -1; p.plateau.forEach((u, i) => { if (u && !u.masque && (m < 0 || force(u) > force(p.plateau[m]))) m = i; });
    if (m >= 0) masquer(s, s.cur, m);
  }
  if (s.gagnant === null && p.log === "coffre" && p.main.length <= 2 && p.deck.length > 1) { piocher(s, s.cur); s.ev.push({ k: s.cur, coffre: 1 }); } // jamais la fatigue par le Coffre
  if (s.gagnant === null) piocher(s, s.cur);
}
function voisins(n, pos) {
  const l = Math.floor(pos / n), c = pos % n, r = [];
  if (c > 0) r.push(pos - 1); if (c < n - 1) r.push(pos + 1);
  if (l > 0) r.push(pos - n); if (l < 2) r.push(pos + n);
  return r;
}
// Cases atteintes en un déplacement : les huit voisines, diagonales comprises. Les connexions, elles, restent côte à côte.
function pasDe(n, pos) {
  const l = Math.floor(pos / n), c = pos % n, r = [];
  for (let a = Math.max(0, l - 1); a <= Math.min(2, l + 1); a++) for (let b = Math.max(0, c - 1); b <= Math.min(n - 1, c + 1); b++) if (a !== l || b !== c) r.push(a * n + b);
  return r;
}
const AVANTAGE = { cav: "inf", inf: "art", art: "cav" }; // +1 attaque contre ce type, en attaque comme en riposte
const typeDe = u => CARTES[u.id].type;
const relie = (s, k, pos, type) => voisins(s.n, pos).some(v => { const u = s.j[k].plateau[v]; return u && typeDe(u) === type; });

// Attaque d'une unité ; contre = unité visée ou null, active = elle attaque (faux en riposte)
function attaque(s, k, pos, contre, active) {
  const p = s.j[k], u = p.plateau[pos], t = typeDe(u);
  let a = CARTES[u.id].a + u.plus + u.tmp;
  if (t === "art" && p.log === "depot") a++;
  if (u.id === "meute") a += p.plateau.filter(v => v && v !== u && typeDe(v) === "cav").length;
  if (t === "inf" && contre && typeDe(contre) === "inf" && relie(s, k, pos, "cav")) a += 2;
  if (contre && AVANTAGE[t] === typeDe(contre)) a++;
  if (t === "cav" && active && relie(s, k, pos, "art")) a++;
  if (u.id === "charrette") a += Math.floor((p.tombes?.length || 0) / 2);
  return Math.max(0, a - (p.brume ? 1 : 0));
}
function reduction(s, k, pos) {
  const u = s.j[k].plateau[pos], t = typeDe(u);
  return (CARTES[u.id].blindage || 0) + s.j[k].ligne + ((t === "inf" && relie(s, k, pos, "veh")) || (t === "art" && relie(s, k, pos, "inf")) ? 1 : 0);
}
// Mémoire des effets reçus, pour les infobulles : de = carte ou pouvoir, a = attaque, pv = PV, t = pour ce tour seulement
const effet = (u, e) => { u.effets = [...(u.effets || []), e]; };
const subis = (s, k, pos, d) => d <= 0 ? 0 : Math.max(1, d - reduction(s, k, pos));
function blesserChef(s, k, d, ricochet) {
  if (d <= 0) return;
  s.j[k].pv -= d; s.ev.push(ricochet ? { k, pos: "chef", d: -d, ricochet: 1 } : { k, pos: "chef", d: -d });
  if (s.j[k].pv <= 0 && s.gagnant === null) s.gagnant = 1 - k;
}
function soigner(s, k, pos, d) {
  const u = s.j[k].plateau[pos], v = Math.min(d, u.max - u.pv);
  if (v > 0) { u.pv += v; s.ev.push({ k, pos, d: v }); }
}
function soignerChef(s, k, d) { const v = Math.min(d, PV_CHEF - s.j[k].pv); if (v > 0) { s.j[k].pv += v; s.ev.push({ k, pos: "chef", d: v }); } }
// Unité qui arrive sans être jouée depuis la main. Sans case donnée : là où son type attaque ; sinon ailleurs, sauf si strict
const nouvelle = (s, id, pv) => ({ id, uid: s.uid++, pv, max: CARTES[id].pv, plus: 0, tmp: 0, frais: 1, att: 0, bouge: 0, ...(CARTES[id].masque && { masque: 1 }) });
const caseUtile = (s, type, i) => PORTEE[type].includes(Math.floor(i / s.n));
const caseLibre = (s, k, type, strict) => { const v = s.j[k].plateau.map((u, i) => u ? -1 : i).filter(i => i >= 0); return v.find(i => caseUtile(s, type, i)) ?? (strict ? undefined : v[0]); };
function invoquer(s, k, id, pv, pos = caseLibre(s, k, CARTES[id].type)) {
  if (pos === undefined || s.j[k].plateau[pos]) return false;
  s.j[k].plateau[pos] = nouvelle(s, id, pv); s.ev.push({ k, pos, inv: id }); return true;
}
// Reflet : même unité, même attaque, 1 PV, masquée. Original et Reflet peuvent échanger leur place : l'adversaire ne sait pas qui est qui.
function refleter(s, k, u, q = -1) { // q : case de l'original, s'il est du même camp
  const type = typeDe(u), p = s.j[k].plateau, pos = caseLibre(s, k, type); if (pos === undefined) return;
  p[pos] = { ...nouvelle(s, u.id, 1), max: 1, plus: u.plus, masque: 1, reflet: 1, ...(u.arc && { arc: 1 }), ...(u.effets && { effets: u.effets.filter(e => e.a && !e.t).map(e => ({ de: e.de, a: e.a })) }) };
  s.ev.push({ k, pos, reflet: u.id }); if (q < 0) return;
  masquer(s, k, q); if (caseUtile(s, type, pos) === caseUtile(s, type, q) && alea(s, 2)) [p[pos], p[q]] = [p[q], p[pos]];
}
// coups : [joueur, position, dégâts déjà réduits], appliqués en même temps
function infliger(s, coups) {
  for (const [k, pos, d] of coups) { const u = s.j[k].plateau[pos]; if (u && d > 0) { u.pv -= d; s.ev.push({ k, pos, d: -d }); demasquer(s, k, pos); } }
  const suite = [], chutes = [];
  for (const k of [0, 1]) s.j[k].plateau.forEach((u, i) => {
    if (!u || u.pv > 0) return;
    if ((CARTES[u.id].releve || u.serment) && !u.revenu) { u.pv = 1; u.revenu = u.frais = 1; s.ev.push({ k, pos: i, releve: u.id }); chutes.push([k, u.uid]); return; }
    s.j[k].plateau[i] = null; s.ev.push({ k, pos: i, mort: u.id }); chutes.push([k, u.uid]);
    if (!estJeton(u)) (s.j[k].tombes ||= []).push(u.id);
    if (k !== s.cur) s.tues++;
    if (u.id === "braises" && !u.reflet) suite.push([1 - k, i % s.n]);
    if (u.id === "carrosse" && !u.reflet) invoquer(s, k, "mimes", CARTES.mimes.pv, i);
  });
  for (const [k, uid] of chutes) glas(s, k, uid);
  for (const [k, col] of suite) {
    const cibles = premiereLigne(s, k); if (!cibles.length) continue;
    const pos = cibles.find(i => i % s.n === col) ?? cibles[0];
    infliger(s, [[k, pos, subis(s, k, pos, 2)]]);
  }
}
// L'unité qui a le moins de PV parmi ces cases ; à égalité, la plus proche du front
const plusFaible = (s, k, l) => l.reduce((m, i) => m === undefined || s.j[k].plateau[i].pv < s.j[k].plateau[m].pv ? i : m, undefined);
// Éclair qui saute de voisine en voisine, toujours vers la plus faible : [3, 2, 1] = dégâts de chaque saut
function chaineDe(s, k, pos, degats) {
  const vus = [], coups = [];
  for (const d of degats) {
    if (pos === undefined) break;
    coups.push([k, pos, subis(s, k, pos, d)]); if (vus.length) s.ev.push({ k, arc: [vus[vus.length - 1], pos] });
    vus.push(pos); pos = plusFaible(s, k, voisins(s.n, pos).filter(i => s.j[k].plateau[i] && !vus.includes(i)));
  }
  return coups;
}
const aArc = u => !!(CARTES[u.id].arc || u.arc), aElan = u => !!(CARTES[u.id].elan || u.vent);
const occupees = (s, k) => s.j[k].plateau.map((u, i) => u ? i : -1).filter(i => i >= 0);
function premiereLigne(s, k) {
  const o = occupees(s, k); if (!o.length) return [];
  const l = Math.floor(o[0] / s.n); return o.filter(i => Math.floor(i / s.n) === l);
}
// À chaque tour, une unité fait une seule chose : arriver, attaquer ou se déplacer
// (avec Élan, elle peut attaquer et se déplacer, dans l'ordre voulu)
const disponible = u => !u.frais && !u.att && (!u.bouge || aElan(u));
const mobile = u => !u.frais && !u.bouge && (!u.att || aElan(u));
const peutAttaquer = (s, pos) => {
  const p = s.j[s.cur], u = p.plateau[pos];
  return !!u && disponible(u) && !(s.cur === s.premier && p.tours === 1) && PORTEE[typeDe(u)].includes(Math.floor(pos / s.n)) && ciblesDe(s, pos).length > 0;
};
// Une unité n'attaque que dans sa colonne. Portée : combien d'unités ennemies elle peut viser, en partant du front ;
// les cases vides ne comptent pas. Si la colonne est vide, le champ est libre jusqu'au chef.
const colonne = (s, k, col) => [0, 1, 2].map(l => l * s.n + col).filter(i => s.j[k].plateau[i]);
const colonneVide = (s, k, col) => !colonne(s, k, col).length;
function ciblesDe(s, pos) {
  const c = colonne(s, 1 - s.cur, pos % s.n), u = s.j[s.cur].plateau[pos];
  return c.length ? c.slice(0, s.j[s.cur].brume ? 1 : CARTES[u.id].po) : ["chef"];
}

function actions(s) {
  if (s.gagnant !== null) return [];
  const k = s.cur, p = s.j[k], r = [], mes = occupees(s, k), eux = occupees(s, 1 - k);
  p.main.forEach((id, i) => {
    const c = CARTES[id];
    if (cout(s, k, id) > p.rav) return;
    if (estUnite(id)) {
      for (let pos = 0; pos < 3 * s.n; pos++)
        if (c.cible && eux.length) eux.forEach(cible => r.push({ t: "carte", i, pos, cible })); else r.push({ t: "carte", i, pos });
    } else if (c.cible === "case") {
      if (p.tombes?.length) { // l'unité rappelée revient là où elle peut attaquer, s'il reste une telle case
        const v = p.plateau.map((u, j) => u ? -1 : j).filter(j => j >= 0), bon = v.filter(j => caseUtile(s, CARTES[p.tombes[p.tombes.length - 1]].type, j));
        (bon.length ? bon : v).forEach(cible => r.push({ t: "carte", i, cible }));
      }
    } else if (c.cible) {
      (c.cible === "ennemi" ? eux : mes).forEach(cible => {
        const u = p.plateau[cible];
        if (id === "bourrasque" && cible >= 2 * s.n) return;
        if (id === "fauxordres" && s.j[1 - k].plateau[cible].trompe) return;
        if (id === "miroirs" && mes.length === 3 * s.n) return;
        if (id === "assaut" && !u.att) return;
        if (id === "serment" && (CARTES[u.id].releve || u.serment) && !u.revenu) return;
        if (id === "reparations" && u.pv >= u.max && !enclenchable(u)) return;
        r.push({ t: "carte", i, cible });
      });
    } else if ((id === "butin" && !s.tues) || (id === "offrande" && p.pv <= 2) || (id === "contrat" && p.pv <= 1) || p.log === id || (id === "maree" && mes.length === 3 * s.n) || (id === "bal" && mes.every(i => p.plateau[i].masque)) || (id === "larcin" && !s.j[1 - k].main.length)) return;
    else r.push({ t: "carte", i });
  });
  if (!p.pouvoir && p.rav >= COUT_POUVOIR && p.f === "brumes") p.plateau.forEach((u, cible) => { if (!u) r.push({ t: "pouvoir", cible }); });
  else if (!p.pouvoir && p.rav >= COUT_POUVOIR && p.f === "orage") eux.forEach(cible => r.push({ t: "pouvoir", cible }));
  else if (!p.pouvoir && p.rav >= COUT_POUVOIR && p.f === "masques") mes.forEach(cible => { if (!p.plateau[cible].masque) r.push({ t: "pouvoir", cible }); });
  else if (!p.pouvoir && p.rav >= COUT_POUVOIR) mes.forEach(cible => { const u = p.plateau[cible]; if (p.f === "clans" || u.pv < u.max || enclenchable(u)) r.push({ t: "pouvoir", cible }); });
  // Se déplacer d'une case, ou échanger deux unités voisines si les deux sont disponibles
  mes.forEach(a => { if (mobile(p.plateau[a])) pasDe(s.n, a).forEach(b => { const v = p.plateau[b]; if (!v || (a < b && mobile(v))) r.push({ t: "man", a, b }); }); });
  mes.forEach(pos => { if (peutAttaquer(s, pos)) ciblesDe(s, pos).forEach(cible => r.push({ t: "att", pos, cible })); });
  return r;
}

function jouer(s, x) {
  const k = s.cur, e = 1 - k, p = s.j[k];
  s.ev = [];
  if (x.t === "fin") {
    for (const u of p.plateau) if (u) { u.tmp = 0; u.vent = 0; if (u.effets) u.effets = u.effets.filter(x => !x.t); }
    s.cur = e; debutTour(s);
  } else if (x.t === "man") {
    [p.plateau[x.a], p.plateau[x.b]] = [p.plateau[x.b], p.plateau[x.a]];
    for (const i of [x.a, x.b]) if (p.plateau[i]) p.plateau[i].bouge = 1;
  } else if (x.t === "pouvoir") {
    p.rav -= COUT_POUVOIR; p.pouvoir = 1;
    if (p.f === "pacte") reparer(s, k, x.cible, 2); else if (p.f === "brumes") invoquer(s, k, "revenant", 1, x.cible); else if (p.f === "orage") infliger(s, [[e, x.cible, subis(s, e, x.cible, 1)]]); else if (p.f === "masques") masquer(s, k, x.cible); else { p.plateau[x.cible].tmp += 1; effet(p.plateau[x.cible], { de: "pouvoir", a: 1, t: 1 }); }
    tempete(s, k);
  } else if (x.t === "att") {
    const u = p.plateau[x.pos], t = typeDe(u), cache = u.masque; u.att = 1; demasquer(s, k, x.pos);
    const revele = cache && CARTES[u.id].revelation && !(u.id === "assassins"); // celle des Assassins attend la mort de leur cible
    if (revele) { combo(s, k, x.pos, "revelation"); if (u.id === "spadassins") u.tmp += 2; else if (u.id === "courriers") piocher(s, k); else if (u.id === "arlequins") voisins(s.n, x.pos).forEach(i => masquer(s, k, i)); }
    if (x.cible === "chef") { const d = attaque(s, k, x.pos, null, true); blesserChef(s, e, d); if (CARTES[u.id].vol) soigner(s, k, x.pos, d); }
    else {
      const v = s.j[e].plateau[x.cible], d = subis(s, e, x.cible, attaque(s, k, x.pos, v, true)), exces = d - v.pv, pris = Math.min(d, v.pv), coups = aArc(u) ? [[e, x.cible, d], ...chaineDe(s, e, x.cible, [0, 1]).slice(1)] : [[e, x.cible, d]];
      if (t !== "art" && typeDe(v) !== "art" && !cache) coups.push([k, x.pos, subis(s, k, x.pos, attaque(s, e, x.cible, u, false))]);
      infliger(s, coups);
      if (s.j[e].plateau[x.cible]?.uid !== v.uid && p.plateau[x.pos] === u) { // cible détruite
        if (u.id === "berserkers") { u.att = 0; combo(s, k, x.pos, "carnage"); }
        if (u.id === "primes") { piocher(s, k); s.ev.push({ k, pos: x.pos, prime: 1 }); }
        if (u.id === "assassins" && cache) { masquer(s, k, x.pos); combo(s, k, x.pos, "revelation"); }
      }
      if (CARTES[u.id].vol && p.plateau[x.pos] === u && !u.frais) soigner(s, k, x.pos, pris);
      if (t === "veh" && exces > 0) blesserChef(s, e, exces, true); // Ricochet
    }
    if (revele && u.id === "spadassins") u.tmp -= 2;
  } else {
    const id = p.main.splice(x.i, 1)[0], c = CARTES[id], tous = d => infliger(s, occupees(s, e).map(i => [e, i, subis(s, e, i, d)]));
    const sang = carnage(s, k); p.rav -= cout(s, k, id); const deja = p.sorts || 0; // effets déjà joués ce tour-ci
    if (c.tempete && deja && id !== "novices" && id !== "carillon") combo(s, k, estUnite(id) ? x.pos : "main", "tempete");
    if (c.carnage && sang) combo(s, k, estUnite(id) ? x.pos : "main", "carnage");
    const avant = estUnite(id) && p.plateau[x.pos]; // l'unité remplacée revient en main ; un Revenant ou un Reflet se dissipe
    if (avant && !estJeton(avant)) { p.main.push(avant.id); s.ev.push({ k, pos: "main", retour: avant.id, de: x.pos, ...(avant.masque && { cache: 1 }) }); }
    if (estUnite(id)) p.plateau[x.pos] = { ...nouvelle(s, id, c.pv), frais: c.charge || (id === "cavaliers" && sang) ? 0 : 1 };
    if (c.type === "log") p.log = id;
    const cible = p.plateau[x.cible];
    switch (id) {
      case "sapeurs": voisins(s.n, x.pos).forEach(i => { if (p.plateau[i]) reparer(s, k, i, 1); }); break;
      case "vivandiere": piocher(s, k); break;
      case "contrat": blesserChef(s, k, 1); piocher(s, k); piocher(s, k); break;
      case "rebouteuse": { const o = occupees(s, k).filter(i => p.plateau[i].pv < p.plateau[i].max); if (o.length) reparer(s, k, o.reduce((m, i) => p.plateau[i].max - p.plateau[i].pv > p.plateau[m].max - p.plateau[m].pv ? i : m), 3); break; }
      case "contrebande": { const pos = premiere(s, e); if (pos !== undefined) infliger(s, [[e, pos, subis(s, e, pos, 1)]]); break; }
      case "dragon": case "barrage": tous(2); break;
      case "ligne": p.ligne = 1; break;
      case "reparations": reparer(s, k, x.cible, typeDe(cible) === "veh" ? 99 : 4); break;
      case "convoi": case "butin": piocher(s, k); piocher(s, k); break;
      case "cri": p.plateau.forEach(u => { if (u) { const a = sang ? 2 : 1; u.tmp += a; effet(u, { de: "cri", a, t: 1 }); } }); break;
      case "embuscade": infliger(s, [[e, x.cible, subis(s, e, x.cible, 4)]]); break;
      case "assaut": cible.att = 0; break;
      case "offrande": blesserChef(s, k, 2); p.rav += 2; break;
      case "esprit": cible.plus++; cible.pv += 2; cible.max += 2; effet(cible, { de: "esprit", a: 1, pv: 2 }); break;
      case "necromants": if (p.tombes?.length && p.main.length < 8) { const m = p.tombes.pop(); p.main.push(m); s.ev.push({ k, pos: "main", repris: m }); } break;
      case "vaisseau": for (let i = 0; i < 2 && p.tombes?.length; i++) { // sans case d'où attaquer, l'unité revient en main
        const m = p.tombes.pop(), ou = caseLibre(s, k, CARTES[m].type, true);
        if (ou !== undefined) invoquer(s, k, m, 1, ou); else if (p.main.length < 8) { p.main.push(m); s.ev.push({ k, pos: "main", repris: m }); }
      } break;
      case "epaves": p.plateau.forEach((u, i) => {
        if (u?.id !== "revenant") return; u.pv = 0; infliger(s, []); const pos = premiere(s, e);
        if (pos !== undefined) { combo(s, k, x.pos, "epaves", pos); infliger(s, [[e, pos, subis(s, e, pos, 2)]]); }
      }); break;
      case "moisson": cible.pv = 0; infliger(s, []); piocher(s, k); piocher(s, k); break;
      case "brouillard": s.j[e].brume = 1; break;
      case "maree": invoquer(s, k, "revenant", 1); invoquer(s, k, "revenant", 1); break;
      case "levee": { const m = p.tombes.pop(); invoquer(s, k, m, Math.ceil(CARTES[m].pv / 2), x.cible); break; }
      case "drain": infliger(s, [[e, x.cible, subis(s, e, x.cible, 3)]]); soignerChef(s, k, 3); break;
      case "malediction": s.j[e].plateau[x.cible].plus -= 2; effet(s.j[e].plateau[x.cible], { de: "malediction", a: -2 }); infliger(s, [[e, x.cible, 1]]); break;
      case "serment": cible.plus++; effet(cible, { de: "serment", a: 1 }); cible.serment = 1; cible.revenu = 0; break;
      case "leviathan": if (x.cible === undefined) break; // sinon, le même éclair que la Foudre en chaîne
      case "chaine": infliger(s, chaineDe(s, e, x.cible, [3, 2, 1, ...Array(id === "chaine" ? deja : 0).fill(1)])); break;
      case "eclair": infliger(s, [[e, x.cible, subis(s, e, x.cible, 2 + deja)]]); break;
      case "bourrasque": { const q = s.j[e].plateau; [q[x.cible], q[x.cible + s.n]] = [q[x.cible + s.n], q[x.cible]]; break; }
      case "vent": p.plateau.forEach(u => { if (u) u.vent = 1; }); piocher(s, k); break;
      case "nuages": piocher(s, k); piocher(s, k); p.pouvoir = 0; break;
      case "surcharge": cible.plus++; cible.arc = 1; effet(cible, { de: "surcharge", a: 1 }); break;
      case "espionnes": { const m = s.j[e].main; if (m.length && p.main.length < 8) { const v = m[alea(s, m.length)]; p.main.push(v); s.ev.push({ k, pos: "main", copie: v }); } break; }
      case "jumeaux": refleter(s, k, p.plateau[x.pos], x.pos); break;
      case "orgue": voisins(s.n, x.pos).forEach(i => masquer(s, k, i)); break;
      case "marionnette": if (x.cible !== undefined) refleter(s, k, s.j[e].plateau[x.cible]); break;
      case "fauxordres": { const q = s.j[e].plateau, c = x.cible % s.n, v = s.n > 1 ? c < s.n - 1 ? x.cible + 1 : x.cible - 1 : x.cible; q[x.cible].trompe = 1; s.ev.push({ k: e, pos: v, trompe: 1 }); [q[x.cible], q[v]] = [q[v], q[x.cible]]; break; }
      case "larcin": { const m = s.j[e].main, v = m.splice(alea(s, m.length), 1)[0]; p.main.push(v); s.ev.push({ k, pos: "main", vole: v }); break; }
      case "bal": occupees(s, k).forEach(i => masquer(s, k, i)); break;
      case "miroirs": refleter(s, k, cible, x.cible); break;
      case "baiser": infliger(s, [[e, x.cible, subis(s, e, x.cible, p.plateau.some(u => u?.masque) ? 5 : 3)]]); break;
      case "pluie": tous(1); s.j[e].malus = 1; break;
    }
    if (c.type === "ord" || c.type === "mag") tempete(s, k);
  }
  return s;
}

// --- Adversaire : essaie chaque action, imagine les attaques qui suivent, garde la meilleure ---
const POIDS = [0.2, 0.4, 0.4], MENACE = 0.5, COUVERT = 5; // valeur d'une ligne de défense complète devant le chef
const LARGEUR = 4, ASSAUTS = 2; // débuts de tour prolongés : ceux qui jouent une carte ou le pouvoir, et ceux qui attaquent d'abord
const copie = s => ({ ...s, ev: [], j: s.j.map(p => ({ ...p, deck: p.deck.slice(), main: p.main.slice(), tombes: (p.tombes || []).slice(), plateau: p.plateau.map(u => u && { ...u }) })) });
function note(s, k) {
  if (s.gagnant !== null) return s.gagnant === k ? 1e4 : -1e4;
  const camp = q => {
    const p = s.j[q]; let v = p.pv * 0.9 + Math.min(0, p.pv - 8) + p.main.length * 1.6 + (p.log ? 2.5 : 0) - p.malus * 1.5 + p.ligne * 1.2 + Math.min(4, p.tombes?.length || 0) * (p.f === "brumes" ? 0.35 : 0);
    p.plateau.forEach((u, i) => {
      if (!u) return;
      const l = Math.floor(i / s.n), c = CARTES[u.id];
      v += (c.a + u.plus) * (PORTEE[c.type].includes(l) ? 1 : 0.45) + Math.min(u.pv, 10) * 0.8;
      if (c.type === "art" && l === 1) v -= 0.4;
      if ((c.releve || u.serment) && !u.revenu) v += 0.8 + (c.a + u.plus) * 0.35;
      if (c.vol) v += 0.5;
      if (aArc(u)) v += 0.8;
      if (c.elan) v += 0.6;
      if (u.masque) v += c.type === "art" ? 0.3 : 1.2;
      if (PORTEE[c.type].includes(l) && colonneVide(s, 1 - q, i % s.n)) v += (c.a + u.plus) * MENACE; // champ libre vers le chef
      v += 0.8 * reduction(s, q, i) + (c.type === "inf" && relie(s, q, i, "cav") ? 0.8 : 0) + (c.type === "cav" && relie(s, q, i, "art") ? 0.6 : 0);
    });
    for (let c = 0; c < s.n; c++) if (!colonneVide(s, q, c)) v += COUVERT / s.n;
    return v;
  };
  return camp(k) - camp(1 - k);
}
function meilleureAttaque(s) {
  const k = s.cur; let m = null, base = note(s, k) + 0.01;
  for (const x of actions(s)) if (x.t === "att") { const v = note(jouer(copie(s), x), k); if (v > base) { base = v; m = x; } }
  return m;
}
function assauts(c) { for (let i = 0; i < 9; i++) { const x = meilleureAttaque(c); if (!x) break; jouer(c, x); } }
// Tour suivant imaginé avec les seules unités déjà en jeu : personne ne pioche ni ne joue de carte
function passer(c) {
  for (const u of c.j[c.cur].plateau) if (u) u.tmp = u.vent = 0;
  c.cur = 1 - c.cur; const p = c.j[c.cur]; p.tours++; p.sorts = 0; p.ligne = 0; c.tues = 0; c.j[1 - c.cur].brume = 0;
  for (const u of p.plateau) if (u) { eveiller(u); u.att = u.bouge = 0; }
}
// Mes attaques, la réponse adverse, puis mes attaques suivantes : c'est ce qui donne sa valeur à un déplacement
function apresCombat(s) {
  const k = s.cur, c = copie(s); let v = 0;
  assauts(c); v += note(c, k) * POIDS[0]; if (c.gagnant !== null) return note(c, k);
  passer(c); assauts(c); v += note(c, k) * POIDS[1]; if (c.gagnant !== null) return v + note(c, k);
  passer(c); assauts(c); return v + note(c, k) * POIDS[2];
}
// L'ordinateur ne triche pas : à la place d'une unité masquée, il imagine une unité ordinaire, d'après sa ligne
const SUPPOSEE = ["spadassins", "arlequins", "feux"];
function devant(s) {
  const e = 1 - s.cur; if (!s.j[e].plateau.some(u => u?.masque)) return s; const c = copie(s);
  c.j[e].plateau.forEach((u, i) => { if (!u?.masque) return; const id = SUPPOSEE[Math.floor(i / s.n)]; c.j[e].plateau[i] = { ...nouvelle(c, id, CARTES[id].pv), uid: u.uid, masque: 1, trompe: u.trompe }; });
  return c;
}
function choisirAction(vrai) {
  const s = devant(vrai);
  let base = apresCombat(s) + 0.05, m = null;
  const pistes = [];
  for (const x of actions(s)) if (x.t !== "att") {
    // Piocher ne révèle pas la carte : seule la taille de la main compte dans la note.
    const t = jouer(copie(s), x), v = apresCombat(t) + (x.t === "carte" && s.j[s.cur].main[x.i] === "offrande" ? -1 : 0) + (x.t === "carte" && s.j[s.cur].main[x.i] === "vent" ? Math.min(3, s.j[s.cur].plateau.filter(u => u && !u.frais && !aElan(u)).length) * 0.25 - 0.4 : 0);
    if (v > base) { base = v; m = x; }
    if (x.t !== "man" && t.gagnant === null) pistes.push({ x, t, v, sues: s.j[s.cur].main.length - (x.t === "carte") });
  }
  // Enchaînement : prolonge les débuts de tour les plus prometteurs de deux actions, et joue la première du meilleur.
  // Une carte piochée en route arrive en fin de main, au-delà de « sues » : l'ordinateur ne la regarde pas.
  // Attaquer d'abord compte aussi : le Carnage, une Révélation ou un Rouage se préparent par une attaque.
  const trie = l => l.sort((a, b) => b.v - a.v), frappes = [];
  for (const x of actions(s)) if (x.t === "att") { const t = jouer(copie(s), x); if (t.gagnant === null) frappes.push({ x, t, v: note(t, s.cur), sues: s.j[s.cur].main.length }); }
  for (let l = [...trie(pistes).slice(0, LARGEUR), ...trie(frappes).slice(0, ASSAUTS)], n = 0; n < 2; n++) {
    const suite = [];
    for (const d of l) for (const y of actions(d.t)) {
      if (y.t === "att" || y.t === "man" || (y.t === "carte" && y.i >= d.sues)) continue;
      const t = jouer(copie(d.t), y), v = apresCombat(t); if (v > base + 0.3) { base = v; m = d.x; }
      if (t.gagnant === null) suite.push({ x: d.x, t, v, sues: d.sues - (y.t === "carte") });
    }
    l = trie(suite).slice(0, LARGEUR);
  }
  return m || meilleureAttaque(s) || { t: "fin" };
}
// Le résultat d'une attaque sans la jouer : le vrai moteur sur une copie. genre : mort, releve si l'unité revient aussitôt,
// ou reste avec les pv qui restent, pour l'attaquant, sa cible et tout ce que le combat a blessé
function prevoir(s, x) {
  const c = JSON.parse(JSON.stringify(s)), k = s.cur, r = []; jouer(c, x);
  for (const j of [0, 1]) {
    s.j[j].plateau.forEach((u, pos) => {
      if (!u) return;
      const v = c.j[j].plateau[pos], engage = pos === (j === k ? x.pos : x.cible);
      if (!v || v.uid !== u.uid) r.push({ k: j, pos, genre: "mort" });
      else if (v.revenu && !u.revenu) r.push({ k: j, pos, genre: "releve" });
      else if (engage || v.pv !== u.pv) r.push({ k: j, pos, genre: "reste", pv: v.pv });
    });
    if (c.j[j].pv <= 0) r.push({ k: j, pos: "chef", genre: "mort" });
    else if (c.j[j].pv !== s.j[j].pv) r.push({ k: j, pos: "chef", genre: "reste", pv: c.j[j].pv });
  }
  return r;
}
if (typeof module !== "undefined") module.exports = { prevoir, nouvellePartie, jouer, actions, choisirAction, CARTES, attaque, reduction, devant, cout, carnage };
