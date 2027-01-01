// Infobulles : d'où viennent l'attaque, la portée et les PV d'une unité, et ce que fait chaque lien.
// Les calculs reprennent ceux du moteur ; bulles-test.js vérifie que les deux donnent toujours le même total.
const MOTS = {
  Charge: "peut agir dès le tour où elle arrive, même contre le chef si le couloir en face est vide",
  Blindage: "subit 1 dégât de moins à chaque coup",
  Relève: "détruite, elle revient une fois sur sa case, avec 1 PV",
  "Vol de vie": "récupère autant de PV qu'elle inflige de dégâts en attaquant",
  Élan: "peut se déplacer et attaquer au même tour, dans l'ordre voulu",
  Arc: "quand elle attaque une unité, l'éclair fait aussi 1 dégât à une voisine de la cible, celle qui a le moins de PV",
  Glas: "chaque fois qu'une autre de vos unités tombe, même sacrifiée",
  Tempête: "chaque fois que vous jouez un ordre, une magie ou votre pouvoir",
  Rouage: "quand elle est réparée, même intacte, une fois par tour",
  Carnage: "si une unité ennemie a déjà été détruite ce tour-ci",
  Révélation: "quand elle attaque en étant masquée",
  Masque: "l'adversaire ne voit ni son nom ni ses chiffres, et elle attaque sans subir de riposte. Le masque tombe quand elle attaque ou subit des dégâts",
  Reflet: "copie d'une unité, avec la même attaque et 1 PV. Détruit ou remplacé, il disparaît",
  Ricochet: "si son attaque détruit une unité, les dégâts en trop touchent le chef adverse",
};
const motsDe = c => [c.charge && "Charge", c.blindage && "Blindage", c.releve && "Relève", c.vol && "Vol de vie", c.elan && "Élan", c.arc && "Arc", c.masque && "Masque", c.glas && "Glas", c.tempete && "Tempête", c.rouage && "Rouage", c.carnage && "Carnage", c.revelation && "Révélation", c.type === "veh" && "Ricochet"].filter(Boolean);
// L'effet de combo écrit sur la carte : « Glas : +1 attaque pour de bon »
const comboDe = c => blocsDe(c).filter(x => x.quand).map(x => `${x.mot} : ${x.quand}, ${x.effet}`)[0];
// Un texte de carte découpé en morceaux : { mot, cl, quand, effet }. « cl » donne la couleur du mot.
const COULEUR = { Glas: "glas", Tempête: "tempete", Rouage: "rouage", Carnage: "carnage", Révélation: "revelation", Arrivée: "moment", Détruite: "moment", Détruit: "moment", Masque: "masque", Reflet: "masque" };
const QUAND = { Arrivée: "quand elle arrive sur le terrain", Détruite: "quand elle est détruite", Détruit: "quand il est détruit" };
const morceaux = t => (t || "").split(". ").filter(Boolean).map(x => { const m = /^([^ ]+(?: de vie)?)(?: : (.*))?$/.exec(x); return m && (MOTS[m[1]] || QUAND[m[1]]) ? { mot: m[1], cl: COULEUR[m[1]] || "regle", effet: m[2] } : { effet: x }; });
function blocsDe(c) {
  const l = morceaux(c.txt); for (const m of motsDe(c)) if (!l.some(x => x.mot === m)) l.push({ mot: m, cl: COULEUR[m] || "regle" });
  return l.map(x => !x.mot ? x : x.mot === "Tempête" && !["novices", "carillon"].some(k => CARTES[k] === c) ? { ...x, quand: "pour chaque ordre, magie ou pouvoir déjà joué ce tour-ci" } : x.effet ? { ...x, quand: QUAND[x.mot] || MOTS[x.mot] } : { ...x, effet: MOTS[x.mot] });
}
const grand1 = t => t.replace(/^./, l => l.toUpperCase()), etiquette = x => `<b class="mot ${x.cl}">${x.mot}</b>`;
// Texte complet, un bloc par effet ; résumé en couleurs pour la main
const blocs = c => blocsDe(c).map(x => `<span class="bloc">${x.mot ? etiquette(x) : ""}<span>${x.quand ? `${grand1(x.quand)} : <b>${x.effet}</b>` : x.mot ? grand1(x.effet) : `<b>${x.effet}</b>`}.</span></span>`).join("");
const resume = c => morceaux(c.court || c.txt).map(x => x.mot ? `<em class="${x.cl}">${x.mot}</em>${x.effet ? " " + x.effet : ""}` : x.effet).join(" · ").replace(/ · (?=<em class="(glas|tempete|moment|rouage|carnage|revelation)")/g, "<br>");
const Bulles = (() => {
  const LES = { inf: "l'infanterie", cav: "la cavalerie", art: "l'artillerie", veh: "les véhicules" };
  const DE = { inf: "le front", veh: "le front", cav: "le front ou le soutien", art: "le soutien ou les lignes arrières" };
  const CRAINT = { inf: "cav", art: "inf", cav: "art" };
  const signe = n => n > 0 ? "+" + n : n < 0 ? "−" + -n : "";
  const L = (n, t) => ({ n, v: signe(n), t }), T = t => ({ n: 0, v: "", t });
  const noms = (s, k, pos, type) => [...new Set(voisins(s.n, pos).map(v => s.j[k].plateau[v]).filter(u => u && CARTES[u.id].type === type).map(u => CARTES[u.id].nom))].join(" et ");
  const origine = (s, k, de) => de === "pouvoir" ? `pouvoir de ${CHEFS[s.j[k].f].nom}` : { glas: "Glas", tempete: "Tempête", rouage: "Rouage" }[de] || CARTES[de].nom;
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
    const combo = comboDe(c); if (combo) cas.push(T(combo + "."));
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
  // Carte complète : son genre et ses chiffres, puis chaque effet à part
  const GENRE = { inf: "Infanterie", cav: "Cavalerie", art: "Artillerie", veh: "Véhicule", ord: "Ordre", log: "Logistique", mag: "Magie" };
  const lieu = id => { const t = CARTES[id].type; return estUnite(id) ? `<p class="lieu">Attaque depuis ${DE[t]}${AVANTAGE[t] ? `, +1 contre ${LES[AVANTAGE[t]]}` : ""}.</p>` : ""; };
  function fiche(id) {
    const c = CARTES[id], t = c.type, u = "a" in c;
    return `<p class="genre"><b>${GENRE[t]}</b><span>Coût <b>${c.c}</b></span>${u ? `<span>Attaque <b>${c.a}</b></span><span>PV <b>${c.pv}</b></span><span>Portée <b>${c.po}</b></span>` : ""}</p>${lieu(id)}${blocs(c)}`;
  }
  // Carte en main : valeurs de départ
  function carte(id, q) {
    const c = CARTES[id], t = c.type;
    if (q === "att") return { titre: "Attaque", total: c.a, l: [], cas: [AVANTAGE[t] && L(1, `contre ${LES[AVANTAGE[t]]}, avantage de type`), t === "veh" && T(`Ricochet : ${MOTS.Ricochet}.`), t === "art" && T("Ne subit pas de riposte quand elle attaque.")].filter(Boolean) };
    if (q === "po") return { titre: "Portée", total: c.po, l: [], cas: [T(visees(c.po)), T("Si le couloir est vide, elle vise le chef."), T(`Attaque depuis ${DE[t]}.`)] };
    if (q === "pv") return { titre: "Défense", total: c.pv, unite: " PV", l: [], cas: [c.blindage && Object.assign(L(-1, "dégât à chaque coup reçu, Blindage"), { bien: 1 }), CRAINT[t] && { n: -1, v: "+1", t: `dégât reçu de ${LES[CRAINT[t]]}, avantage de type` }, t === "art" && T("Ne riposte pas quand on l'attaque.")].filter(Boolean) };
    return { fiche: fiche(id) };
  }
  const rang = x => `<li class="${x.bien || x.n > 0 ? "bon" : x.n < 0 ? "mal" : ""}">${x.v ? `<b>${x.v}</b>` : ""}<span>${x.t}</span></li>`;
  const html = b => !b ? "" : b.fiche || (b.titre ? `<h4>${b.titre}${b.total === undefined ? "" : ` <b>${b.total}${b.unite || ""}</b>`}</h4>` : "") + (b.texte ? `<p>${b.texte}</p>` : "")
    + (b.l?.length ? `<ul><li><b>${b.base}</b><span>valeur de la carte</span></li>${b.l.map(rang).join("")}</ul>` : "") + (b.cas?.length ? `<ul class="cas">${b.cas.map(rang).join("")}</ul>` : "");
  return { att, po, pv, lien, carte, html, fiche, lieu };
})();
if (typeof module !== "undefined") Object.assign(module.exports, { Bulles, MOTS, motsDe });
