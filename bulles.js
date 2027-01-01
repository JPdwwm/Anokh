// Infobulles : d'où viennent l'attaque, la portée et les PV d'une unité, et ce que fait chaque lien.
// Les calculs reprennent ceux du moteur ; bulles-test.js vérifie que les deux donnent toujours le même total.
const MOTS = {
  Charge: "peut agir dès le tour où elle arrive, même contre le chef si le couloir en face est vide",
  Blindage: "subit 1 dégât de moins à chaque coup",
  Relève: "détruite, elle revient une fois sur sa case, avec 1 PV",
  "Vol de vie": "récupère autant de PV qu'elle inflige de dégâts en attaquant",
  Élan: "peut se déplacer et attaquer au même tour, dans l'ordre voulu",
  Arc: "quand elle attaque une unité, l'éclair fait aussi 1 dégât à une voisine de la cible, celle qui a le moins de PV",
  Glas: "son effet se déclenche chaque fois qu'une autre de vos unités tombe, même si elle se relève",
  Tempête: "son effet grandit avec chaque ordre, magie ou pouvoir de chef que vous avez joué ce tour-ci",
  Masque: "l'adversaire ne voit ni son nom ni ses chiffres, et elle attaque sans subir de riposte. Le masque tombe quand elle attaque ou subit des dégâts",
  Reflet: "copie d'une unité, avec la même attaque et 1 PV. Détruit ou remplacé, il disparaît",
  Ricochet: "si son attaque détruit une unité, les dégâts en trop touchent le chef adverse",
};
const motsDe = c => [c.charge && "Charge", c.blindage && "Blindage", c.releve && "Relève", c.vol && "Vol de vie", c.elan && "Élan", c.arc && "Arc", c.masque && "Masque", c.glas && "Glas", c.tempete && "Tempête", c.type === "veh" && "Ricochet"].filter(Boolean);
// L'effet de combo écrit sur la carte : « Glas : +1 attaque pour de bon »
const comboDe = c => (c.txt || "").split(". ").find(t => /^(Glas|Tempête) :/.test(t));
const Bulles = (() => {
  const LES = { inf: "l'infanterie", cav: "la cavalerie", art: "l'artillerie", veh: "les véhicules" };
  const DE = { inf: "le front", veh: "le front", cav: "le front ou le soutien", art: "le soutien ou les lignes arrières" };
  const CRAINT = { inf: "cav", art: "inf", cav: "art" };
  const signe = n => n > 0 ? "+" + n : n < 0 ? "−" + -n : "";
  const L = (n, t) => ({ n, v: signe(n), t }), T = t => ({ n: 0, v: "", t });
  const noms = (s, k, pos, type) => [...new Set(voisins(s.n, pos).map(v => s.j[k].plateau[v]).filter(u => u && CARTES[u.id].type === type).map(u => CARTES[u.id].nom))].join(" et ");
  const origine = (s, k, de) => de === "pouvoir" ? `pouvoir de ${CHEFS[s.j[k].f].nom}` : { glas: "Glas", tempete: "Tempête" }[de] || CARTES[de].nom;
  const visees = n => n === 1 ? "Vise la première unité ennemie de son couloir, en partant du front." : `Vise l'une des ${n} premières unités ennemies de son couloir, en partant du front.`;

  function att(s, k, pos) {
    const p = s.j[k], u = p.plateau[pos], c = CARTES[u.id], t = c.type, l = [], cas = [];
    let connu = 0;
    for (const e of u.effets || []) if (e.a) { l.push(L(e.a, origine(s, e.t ? k : e.a < 0 ? 1 - k : k, e.de) + (e.t ? ", pour ce tour" : ""))); connu += e.a; }
    if (u.plus + u.tmp - connu) l.push(L(u.plus + u.tmp - connu, "effets de cartes"));
    if (t === "art" && p.log === "depot") l.push(L(1, CARTES.depot.nom));
    if (u.id === "meute") { const n = p.plateau.filter(v => v && v !== u && CARTES[v.id].type === "cav").length; if (n) l.push(L(n, `${n} autre${n > 1 ? "s" : ""} cavalerie${n > 1 ? "s" : ""} alliée${n > 1 ? "s" : ""}`)); }
    if (u.id === "charrette") { const n = Math.floor((p.tombes?.length || 0) / 2); if (n) l.push(L(n, `${p.tombes.length} unités au cimetière`)); }
    if (p.brume) l.push(L(-1, CARTES.brouillard.nom + ", jusqu'à la fin de son tour"));
    if (t === "inf" && relie(s, k, pos, "cav")) cas.push(L(2, `contre l'infanterie, grâce au lien avec ${noms(s, k, pos, "cav")}`));
    if (t === "cav" && relie(s, k, pos, "art")) cas.push(L(1, `quand elle attaque, grâce au lien avec ${noms(s, k, pos, "art")}`));
    if (AVANTAGE[t]) cas.push(L(1, `contre ${LES[AVANTAGE[t]]}, avantage de type`));
    const brut = c.a + l.reduce((a, x) => a + x.n, 0), n = Math.max(0, brut); if (brut < 0) l.push(T("L'attaque ne descend jamais sous 0."));
    if (t === "veh") cas.push(T(`Ricochet : ${MOTS.Ricochet}.`));
    if (aArc(u)) cas.push(T(`Arc${c.arc ? "" : `, de ${CARTES.surcharge.nom}`} : ${MOTS.Arc}.`));
    if (aElan(u)) cas.push(T(`Élan${c.elan ? "" : `, de ${CARTES.vent.nom}, pour ce tour`} : ${MOTS["Élan"]}.`));
    if (t === "art") cas.push(T("Ne subit pas de riposte quand elle attaque."));
    const combo = comboDe(c); if (combo) cas.push(T(`${combo}. ${MOTS[c.glas ? "Glas" : "Tempête"].replace(/^./, l => l.toUpperCase())}.`));
    if (u.masque) cas.push(T(`Masque : ${MOTS.Masque}.`));
    if (u.trompe || u.egare) cas.push({ n: -1, v: "", t: `Trompée par ${CARTES.fauxordres.nom} : ne fait rien ${u.trompe ? "à son prochain tour" : "ce tour-ci"}.` });
    if (!PORTEE[t].includes(Math.floor(pos / s.n))) cas.push({ n: -1, v: "", t: `Ne peut pas attaquer d'ici : seulement depuis ${DE[t]}.` });
    return { titre: "Attaque", total: n, base: c.a, l, cas };
  }
  function po(s, k, pos) {
    const c = CARTES[s.j[k].plateau[pos].id], n = s.j[k].brume ? 1 : c.po, l = n < c.po ? [L(n - c.po, CARTES.brouillard.nom + ", jusqu'à la fin de son tour")] : [];
    return { titre: "Portée", total: n, base: c.po, l, cas: [T(visees(n)), T("Si le couloir est vide, elle vise le chef."), T(`Attaque depuis ${DE[c.type]}.`)] };
  }
  function pv(s, k, pos) {
    const p = s.j[k], u = p.plateau[pos], c = CARTES[u.id], t = c.type, l = [], cas = [];
    let connu = 0; for (const e of u.effets || []) if (e.pv) { l.push(L(e.pv, origine(s, k, e.de))); connu += e.pv; }
    if (u.reflet) { l.push(L(1 - c.pv, "Reflet, toujours 1 PV")); connu += 1 - c.pv; }
    if (u.max - c.pv - connu) l.push(L(u.max - c.pv - connu, "effets de cartes"));
    if (u.pv < u.max) l.push(L(u.pv - u.max, "PV perdus"));
    if (c.blindage) cas.push(L(-c.blindage, "Blindage"));
    if (p.ligne) cas.push(L(-1, CARTES.ligne.nom + ", jusqu'à son prochain tour"));
    if (t === "inf" && relie(s, k, pos, "veh")) cas.push(L(-1, `lien avec ${noms(s, k, pos, "veh")}`));
    if (t === "art" && relie(s, k, pos, "inf")) cas.push(L(-1, `lien avec ${noms(s, k, pos, "inf")}`));
    for (const x of cas) { x.t = `dégât à chaque coup reçu, ${x.t[0] === "l" ? "grâce au " : ""}${x.t}`; x.bien = 1; }
    if (cas.length) cas.push(T("Un coup inflige toujours au moins 1 dégât."));
    if (CRAINT[t]) cas.push({ n: -1, v: "+1", t: `dégât reçu de ${LES[CRAINT[t]]}, avantage de type` });
    if (t === "art") cas.push(T("Ne riposte pas quand on l'attaque."));
    if ((c.releve || u.serment)) cas.push(T(u.revenu ? "Relève déjà utilisée." : `Relève${c.releve ? "" : `, de ${CARTES.serment.nom}`} : ${MOTS.Relève}.`));
    return { titre: "Défense", total: u.pv, unite: " PV", base: c.pv, l, cas };
  }
  // Lien entre deux unités voisines : qui y gagne, et quoi
  const GAINS = { "cav-inf": ["inf", "+2 attaque contre l'infanterie, en attaque comme en riposte"], "inf-veh": ["inf", "subit 1 dégât de moins à chaque coup"], "art-inf": ["art", "subit 1 dégât de moins à chaque coup"], "art-cav": ["cav", "+1 attaque quand elle attaque"] };
  function lien(s, k, a, b) {
    const A = CARTES[s.j[k].plateau[a].id], B = CARTES[s.j[k].plateau[b].id], [qui, quoi] = GAINS[[A.type, B.type].sort().join("-")], gagne = A.type === qui ? A : B;
    return { gagne: gagne === A ? a : b, titre: `Lien : ${A.nom} et ${B.nom}`, texte: `<b>${gagne.nom}</b> : ${quoi}. Le lien dure tant que les deux unités restent côte à côte.` };
  }
  // Carte en main : valeurs de départ
  function carte(id, q) {
    const c = CARTES[id], t = c.type;
    if (q === "att") return { titre: "Attaque", total: c.a, l: [], cas: [AVANTAGE[t] && L(1, `contre ${LES[AVANTAGE[t]]}, avantage de type`), t === "veh" && T(`Ricochet : ${MOTS.Ricochet}.`), t === "art" && T("Ne subit pas de riposte quand elle attaque.")].filter(Boolean) };
    if (q === "po") return { titre: "Portée", total: c.po, l: [], cas: [T(visees(c.po)), T("Si le couloir est vide, elle vise le chef."), T(`Attaque depuis ${DE[t]}.`)] };
    if (q === "pv") return { titre: "Défense", total: c.pv, unite: " PV", l: [], cas: [c.blindage && Object.assign(L(-1, "dégât à chaque coup reçu, Blindage"), { bien: 1 }), CRAINT[t] && { n: -1, v: "+1", t: `dégât reçu de ${LES[CRAINT[t]]}, avantage de type` }, t === "art" && T("Ne riposte pas quand on l'attaque.")].filter(Boolean) };
    const m = motsDe(c).filter(x => q !== "reste" || !["Ricochet", "Blindage"].includes(x)); return m.length ? { titre: "", texte: m.map(x => `<b>${x}</b> : ${MOTS[x]}.`).join("<br>") } : null;
  }
  const rang = x => `<li class="${x.bien || x.n > 0 ? "bon" : x.n < 0 ? "mal" : ""}">${x.v ? `<b>${x.v}</b>` : ""}<span>${x.t}</span></li>`;
  const html = b => !b ? "" : (b.titre ? `<h4>${b.titre}${b.total === undefined ? "" : ` <b>${b.total}${b.unite || ""}</b>`}</h4>` : "") + (b.texte ? `<p>${b.texte}</p>` : "")
    + (b.l?.length ? `<ul><li><b>${b.base}</b><span>valeur de la carte</span></li>${b.l.map(rang).join("")}</ul>` : "") + (b.cas?.length ? `<ul class="cas">${b.cas.map(rang).join("")}</ul>` : "");
  return { att, po, pv, lien, carte, html };
})();
if (typeof module !== "undefined") Object.assign(module.exports, { Bulles, MOTS, motsDe });
