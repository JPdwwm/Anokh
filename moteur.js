// Règles du jeu et adversaire. Aucune dépendance à la page : tout l'état est du JSON.
// Position = ligne * n + colonne. Lignes : 0 front, 1 soutien, 2 lignes arrières. n = unités par ligne.
const LIGNES = ["Front", "Soutien", "Lignes arrières"];
const PORTEE = { inf: [0], veh: [0], cav: [0, 1], art: [1, 2] };
const estUnite = id => "a" in CARTES[id];

function nouvellePartie(f0, f1, n, premier) {
  const joueur = f => {
    const deck = Object.keys(CARTES).filter(k => CARTES[k].f === f).flatMap(k => [k, k]);
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    return { f, pv: PV_CHEF, deck, main: [], plateau: Array(3 * n).fill(null), rav: 0, tours: 0, log: null, pouvoir: 0, fatigue: 0, malus: 0, ligne: 0 };
  };
  const s = { n, cur: premier, premier, j: [joueur(f0), joueur(f1)], tues: 0, gagnant: null, uid: 1, ev: [] };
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
function debutTour(s) {
  const p = s.j[s.cur];
  p.tours++; p.pouvoir = p.ligne = 0; s.tues = 0;
  p.rav = Math.max(0, Math.min(8, p.tours) + (p.log === "train" ? 1 : 0) - p.malus); p.malus = 0;
  for (const u of p.plateau) if (u) { u.frais = 0; u.charge = 0; u.att = 0; u.bouge = 0; }
  if (p.log === "atelier") {
    let pire = -1;
    p.plateau.forEach((u, i) => { if (u && u.max > u.pv && (pire < 0 || u.max - u.pv > p.plateau[pire].max - p.plateau[pire].pv)) pire = i; });
    if (pire >= 0) soigner(s, s.cur, pire, 2);
  }
  piocher(s, s.cur);
}
function voisins(n, pos) {
  const l = Math.floor(pos / n), c = pos % n, r = [];
  if (c > 0) r.push(pos - 1); if (c < n - 1) r.push(pos + 1);
  if (l > 0) r.push(pos - n); if (l < 2) r.push(pos + n);
  return r;
}
const typeDe = u => CARTES[u.id].type;
const relie = (s, k, pos, type) => voisins(s.n, pos).some(v => { const u = s.j[k].plateau[v]; return u && typeDe(u) === type; });

// Attaque d'une unité ; contre = unité visée ou null, active = elle attaque (faux en riposte)
function attaque(s, k, pos, contre, active) {
  const p = s.j[k], u = p.plateau[pos], t = typeDe(u);
  let a = CARTES[u.id].a + u.plus + u.tmp;
  if (t === "art" && p.log === "depot") a++;
  if (u.id === "meute") a += p.plateau.filter(v => v && v !== u && typeDe(v) === "cav").length;
  if (t === "inf" && contre && typeDe(contre) === "inf" && relie(s, k, pos, "cav")) a += 2;
  if (t === "cav" && active && relie(s, k, pos, "art")) a++;
  return a;
}
function reduction(s, k, pos) {
  const u = s.j[k].plateau[pos], t = typeDe(u);
  return (CARTES[u.id].blindage || 0) + s.j[k].ligne + ((t === "inf" && relie(s, k, pos, "veh")) || (t === "art" && relie(s, k, pos, "inf")) ? 1 : 0);
}
const subis = (s, k, pos, d) => d <= 0 ? 0 : Math.max(1, d - reduction(s, k, pos));
function blesserChef(s, k, d) {
  if (d <= 0) return;
  s.j[k].pv -= d; s.ev.push({ k, pos: "chef", d: -d });
  if (s.j[k].pv <= 0 && s.gagnant === null) s.gagnant = 1 - k;
}
function soigner(s, k, pos, d) {
  const u = s.j[k].plateau[pos], v = Math.min(d, u.max - u.pv);
  if (v > 0) { u.pv += v; s.ev.push({ k, pos, d: v }); }
}
// coups : [joueur, position, dégâts déjà réduits], appliqués en même temps
function infliger(s, coups) {
  for (const [k, pos, d] of coups) { const u = s.j[k].plateau[pos]; if (u && d > 0) { u.pv -= d; s.ev.push({ k, pos, d: -d }); } }
  const suite = [];
  for (const k of [0, 1]) s.j[k].plateau.forEach((u, i) => {
    if (!u || u.pv > 0) return;
    s.j[k].plateau[i] = null; s.ev.push({ k, pos: i, mort: u.id });
    if (k !== s.cur) s.tues++;
    if (u.id === "braises") suite.push([1 - k, i % s.n]);
  });
  for (const [k, col] of suite) {
    const cibles = premiereLigne(s, k); if (!cibles.length) continue;
    const pos = cibles.find(i => i % s.n === col) ?? cibles[0];
    infliger(s, [[k, pos, subis(s, k, pos, 2)]]);
  }
}
const occupees = (s, k) => s.j[k].plateau.map((u, i) => u ? i : -1).filter(i => i >= 0);
function premiereLigne(s, k) {
  const o = occupees(s, k); if (!o.length) return [];
  const l = Math.floor(o[0] / s.n); return o.filter(i => Math.floor(i / s.n) === l);
}
// À chaque tour, une unité fait une seule chose : arriver, attaquer ou se déplacer
const disponible = u => !u.frais && !u.att && !u.bouge;
const peutAttaquer = (s, pos) => {
  const p = s.j[s.cur], u = p.plateau[pos];
  return !!u && disponible(u) && !(s.cur === s.premier && p.tours === 1) && PORTEE[typeDe(u)].includes(Math.floor(pos / s.n)) && ciblesDe(s, pos).length > 0;
};
// Une unité n'attaque que dans sa colonne. Portée : combien d'unités ennemies elle peut viser, en partant du front ;
// les cases vides ne comptent pas. Si la colonne est vide, le champ est libre jusqu'au chef,
// sauf pour une unité avec Charge le tour où elle arrive : elle ne vise que des unités.
const colonne = (s, k, col) => [0, 1, 2].map(l => l * s.n + col).filter(i => s.j[k].plateau[i]);
const colonneVide = (s, k, col) => !colonne(s, k, col).length;
function ciblesDe(s, pos) {
  const c = colonne(s, 1 - s.cur, pos % s.n), u = s.j[s.cur].plateau[pos];
  return c.length ? c.slice(0, CARTES[u.id].po) : u.charge ? [] : ["chef"];
}

function actions(s) {
  if (s.gagnant !== null) return [];
  const k = s.cur, p = s.j[k], r = [], mes = occupees(s, k), eux = occupees(s, 1 - k);
  p.main.forEach((id, i) => {
    const c = CARTES[id];
    if (c.c > p.rav) return;
    if (estUnite(id)) {
      for (let pos = 0; pos < 3 * s.n; pos++)
        if (c.cible && eux.length) eux.forEach(cible => r.push({ t: "carte", i, pos, cible })); else r.push({ t: "carte", i, pos });
    } else if (c.cible) {
      (c.cible === "ennemi" ? eux : mes).forEach(cible => {
        const u = p.plateau[cible];
        if (id === "assaut" && !u.att) return;
        if (id === "reparations" && u.pv >= u.max) return;
        r.push({ t: "carte", i, cible });
      });
    } else if ((id === "butin" && !s.tues) || (id === "offrande" && p.pv <= 2) || p.log === id) return;
    else r.push({ t: "carte", i });
  });
  if (!p.pouvoir && p.rav >= COUT_POUVOIR) mes.forEach(cible => { const u = p.plateau[cible]; if (p.f === "clans" || u.pv < u.max) r.push({ t: "pouvoir", cible }); });
  // Se déplacer d'une case, ou échanger deux unités voisines si les deux sont disponibles
  mes.forEach(a => { if (disponible(p.plateau[a])) voisins(s.n, a).forEach(b => { const v = p.plateau[b]; if (!v || (a < b && disponible(v))) r.push({ t: "man", a, b }); }); });
  mes.forEach(pos => { if (peutAttaquer(s, pos)) ciblesDe(s, pos).forEach(cible => r.push({ t: "att", pos, cible })); });
  return r;
}

function jouer(s, x) {
  const k = s.cur, e = 1 - k, p = s.j[k];
  s.ev = [];
  if (x.t === "fin") {
    for (const u of p.plateau) if (u) u.tmp = 0;
    s.cur = e; debutTour(s);
  } else if (x.t === "man") {
    [p.plateau[x.a], p.plateau[x.b]] = [p.plateau[x.b], p.plateau[x.a]];
    for (const i of [x.a, x.b]) if (p.plateau[i]) p.plateau[i].bouge = 1;
  } else if (x.t === "pouvoir") {
    p.rav -= COUT_POUVOIR; p.pouvoir = 1;
    if (p.f === "pacte") soigner(s, k, x.cible, 2); else p.plateau[x.cible].tmp += 1;
  } else if (x.t === "att") {
    const u = p.plateau[x.pos], t = typeDe(u); u.att = 1;
    if (x.cible === "chef") blesserChef(s, e, attaque(s, k, x.pos, null, true));
    else {
      const v = s.j[e].plateau[x.cible], d = subis(s, e, x.cible, attaque(s, k, x.pos, v, true)), exces = d - v.pv, coups = [[e, x.cible, d]];
      if (t !== "art" && typeDe(v) !== "art") coups.push([k, x.pos, subis(s, k, x.pos, attaque(s, e, x.cible, u, false))]);
      infliger(s, coups);
      if (t === "veh" && exces > 0) blesserChef(s, e, exces);
    }
  } else {
    const id = p.main.splice(x.i, 1)[0], c = CARTES[id], tous = d => infliger(s, occupees(s, e).map(i => [e, i, subis(s, e, i, d)]));
    p.rav -= c.c;
    if (estUnite(id)) p.plateau[x.pos] = { id, uid: s.uid++, pv: c.pv, max: c.pv, plus: 0, tmp: 0, frais: c.charge ? 0 : 1, charge: c.charge ? 1 : 0, att: 0, bouge: 0 };
    if (c.type === "log") p.log = id;
    const cible = p.plateau[x.cible];
    switch (id) {
      case "sapeurs": if (x.cible !== undefined) infliger(s, [[e, x.cible, subis(s, e, x.cible, 1)]]); break;
      case "dragon": case "barrage": tous(2); break;
      case "ligne": p.ligne = 1; break;
      case "reparations": soigner(s, k, x.cible, typeDe(cible) === "veh" ? 99 : 4); break;
      case "convoi": case "butin": piocher(s, k); piocher(s, k); break;
      case "cri": p.plateau.forEach(u => { if (u) u.tmp++; }); break;
      case "embuscade": infliger(s, [[e, x.cible, subis(s, e, x.cible, 4)]]); break;
      case "assaut": cible.att = 0; break;
      case "offrande": blesserChef(s, k, 2); p.rav += 2; break;
      case "esprit": cible.plus++; cible.pv += 2; cible.max += 2; break;
      case "pluie": tous(1); s.j[e].malus = 1; break;
    }
  }
  return s;
}

// --- Adversaire : essaie chaque action, imagine les attaques qui suivent, garde la meilleure ---
const POIDS = [0.2, 0.4, 0.4], MENACE = 0.5, COUVERT = 5; // valeur d'une ligne de défense complète devant le chef
const copie = s => ({ ...s, ev: [], j: s.j.map(p => ({ ...p, deck: p.deck.slice(), main: p.main.slice(), plateau: p.plateau.map(u => u && { ...u }) })) });
function note(s, k) {
  if (s.gagnant !== null) return s.gagnant === k ? 1e4 : -1e4;
  const camp = q => {
    const p = s.j[q]; let v = p.pv * 0.9 + Math.min(0, p.pv - 8) + p.main.length * 1.6 + (p.log ? 2.5 : 0) - p.malus * 1.5 + p.ligne * 1.2;
    p.plateau.forEach((u, i) => {
      if (!u) return;
      const l = Math.floor(i / s.n), c = CARTES[u.id];
      v += (c.a + u.plus) * (PORTEE[c.type].includes(l) ? 1 : 0.45) + Math.min(u.pv, 10) * 0.8;
      if (c.type === "art" && l === 1) v -= 0.4;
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
  for (const u of c.j[c.cur].plateau) if (u) u.tmp = 0;
  c.cur = 1 - c.cur; const p = c.j[c.cur]; p.tours++; p.ligne = 0; c.tues = 0;
  for (const u of p.plateau) if (u) u.frais = u.charge = u.att = u.bouge = 0;
}
// Mes attaques, la réponse adverse, puis mes attaques suivantes : c'est ce qui donne sa valeur à un déplacement
function apresCombat(s) {
  const k = s.cur, c = copie(s); let v = 0;
  assauts(c); v += note(c, k) * POIDS[0]; if (c.gagnant !== null) return note(c, k);
  passer(c); assauts(c); v += note(c, k) * POIDS[1]; if (c.gagnant !== null) return v + note(c, k);
  passer(c); assauts(c); return v + note(c, k) * POIDS[2];
}
function choisirAction(s) {
  let base = apresCombat(s) + 0.05, m = null;
  for (const x of actions(s)) if (x.t !== "att") {
    // Piocher ne révèle pas la carte : seule la taille de la main compte dans la note.
    const v = apresCombat(jouer(copie(s), x)) + (x.t === "carte" && s.j[s.cur].main[x.i] === "offrande" ? -1 : 0);
    if (v > base) { base = v; m = x; }
  }
  return m || meilleureAttaque(s) || { t: "fin" };
}
if (typeof module !== "undefined") module.exports = { nouvellePartie, jouer, actions, choisirAction, CARTES, attaque, reduction };
