// Interface : dessine l'état, traduit les clics en actions du moteur, fait jouer l'ordinateur.
{
const $ = i => document.getElementById(i), CLE = "chefs-de-guerre";
const MOI = 0, LUI = 1, NOMS = { inf: "Infanterie", cav: "Cavalerie", art: "Artillerie", veh: "Véhicule", ord: "Ordre", log: "Logistique", mag: "Magie" };
const svg = (d, v = "0 0 64 44") => `<svg viewBox="${v}" fill="currentColor" aria-hidden="true">${d}</svg>`;
const roue = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#0006"/>`;
const soldat = x => `<path d="M${x} 13a5 5 0 1 1 10 0v3h-10zM${x - 2} 18h14l1 13h-3v11h-4V33h-2v9H${x}V31h-3z"/><path d="M${x + 12} 8l2-1 1 26h-3z"/>`;
const guerrier = x => `<circle cx="${x + 5}" cy="13" r="5"/><path d="M${x - 1} 9l3 2 6-3 4 3-1-7-4 3-3-4-2 4zM${x - 3} 20l16-2-1 12 3 12h-5l-3-9-4 9h-5l3-13z"/><path d="M${x + 13} 7l7-3 1 9-6 0-2 23h-2z"/>`;
const mort = x => `<path d="M${x} 9a7 7 0 0 1 14 0v4l-2 2v3h-10v-3l-2-2z"/><g fill="#0009"><circle cx="${x + 4.2}" cy="9.500" r="1.900"/><circle cx="${x + 9.8}" cy="9.500" r="1.900"/></g><path d="M${x + 6} 18h2v3h7v2.500h-7v2h5v2.500h-5v2h4l1 12h-3l-1.500-9h-3l-1.500 9H${x + 1}l1-12h4v-2H${x + 1}v-2.500h5v-2H${x - 1}V21h7z"/><path d="M${x + 16} 4l2.500 1-2 34h-2z"/>`;
const DESSINS = {
  pacte: {
    inf: svg(soldat(8) + soldat(26) + soldat(44)),
    cav: svg(`<path d="M10 23q6-6 18-5l10-8 9-2 6 6-3 5-7-1-3 9 5 13h-4l-6-10H21l-3 11h-4l1-13-7 5z"/><circle cx="26" cy="7" r="4"/><path d="M22 12h9l3 9H22zM28 14l33-8-32 11z"/>`),
    art: svg(`<path d="M14 24L52 5l5 9-37 20z"/><path d="M4 40l18-10 3 4-17 9z"/>` + roue(25, 32, 10)),
    veh: svg(`<path d="M20 10h20l4 9h12l4 13H6l4-13h8z"/><path d="M42 12l21-3v4l-20 3z"/><rect x="4" y="30" width="56" height="12" rx="6"/><g fill="#0006"><circle cx="13" cy="36" r="3"/><circle cx="26" cy="36" r="3"/><circle cx="38" cy="36" r="3"/><circle cx="51" cy="36" r="3"/></g>`),
  },
  clans: {
    inf: svg(guerrier(7) + guerrier(37)),
    cav: svg(`<path d="M4 20l12 1q12-4 22 0l7-8 1-6 5 5 11 5-2 5-9 1-6 8 6 11h-5l-8-10H21l-6 10h-5l5-13z"/><circle cx="27" cy="6" r="4"/><path d="M23 11h8l4 9H22z"/>`),
    art: svg(`<path d="M8 37h46v4H8zM16 37L31 14l15 23h-5L31 21 21 37z"/><path d="M10 5l4-3 34 27-3 4z"/><circle cx="11" cy="6" r="6"/>` + roue(15, 38, 5) + roue(48, 38, 5)),
    veh: svg(`<path d="M8 22Q10 8 28 8q10-6 19 1 8 5 7 15 0 8 6 7l1 3q-10 4-12-7-3 3-7 2l1 13h-8l-2-11H21l-1 11h-8l-1-13-5 5z"/><path d="M44 27q5 10 15 5-8 10-18-2z" fill="#fff"/><path d="M20 3h12v6H20z"/>`),
  },
  brumes: {
    inf: svg(mort(8) + mort(36)),
    cav: svg(`<path d="M8 24q8-7 20-5l9-9 10-3 7 8-3 4-8-1-4 8 4 8q-9-4-15-1-9 5-19 2 6-2 7-5-6 2-12 1 5-3 4-7z"/><path d="M20 14l5-9h8l4 13-13 2z"/><path d="M36 9l2-1-6 24-2-1z"/><path d="M36 7q9-7 17 0-9-2-14 3z"/>`),
    art: svg(`<path d="M10 26L50 7l5 9-39 18z"/><path d="M4 38l20-7 3 4-19 8z"/>` + roue(26, 33, 9) + `<path d="M40 34q4-6 8 0t8 0v3q-4 5-8 0t-8 0z"/>`),
    veh: svg(`<path d="M6 16h40l6 14H12z"/><path d="M50 27l13-4 1 3-13 5z"/>` + roue(20, 34, 9) + roue(42, 34, 9) + `<circle cx="17" cy="12" r="5"/><circle cx="28" cy="9" r="5"/><circle cx="38" cy="12" r="5"/>`),
    vaisseau: svg(`<path d="M4 28h54l5-6-5 16q-24 6-46 0z"/><path d="M29 3h2v25h-2zM15 8h2v20h-2zM44 8h2v20h-2z"/><path d="M32 5q14 5 11 19l-4-3-3 3-4-3zM18 10q9 4 8 14l-4-3-4 3zM47 10q9 4 8 14l-4-3-4 3z"/>`),
    lanterne: svg(`<path d="M10 42l10-26h4l10 26h-4l-3-9H17l-3 9zM18 29h8l-4-10z"/><path d="M24 14L40 5v4L26 18z"/><path d="M36 8h10l2 4H34zM35 13h12l-2 14h-8zM36 28h10v3H36z"/><path d="M50 14l10-4M50 20h11M50 25l10 4" stroke="currentColor" stroke-width="2.5"/>`),
  },
};
DESSINS.orage = {
  inf: svg([8, 36].map(x => `<circle cx="${x + 6}" cy="11" r="5"/><path d="M${x - 3} 17q9-3 18 0l3 17-6-2-1 10h-9l-1-10-7 3z"/><path d="M${x + 16} 4l5 0-3 7h4l-8 13 2-9h-4z"/>`).join("")),
  cav: svg(`<path d="M8 27q8-5 17-3l10-7 4-7 8-3 9 5-5 4-7 0-4 9 6 13h-4l-8-10H22l-5 10h-4l3-11z"/><path d="M27 21Q20 8 3 3q3 13 14 18z"/><path d="M31 17Q29 6 17 1q0 10 9 17z"/><path d="M47 4l3-3v5z"/>`),
  art: svg(`<path d="M6 40l18-14 4 4-16 12z"/><path d="M20 25L46 10l4 6-26 15z"/><path d="M30 6q16 2 20 24l-4 1Q42 12 28 10z"/><path d="M50 4h7l-4 7h6L47 24l3-10h-5z"/>` + roue(24, 35, 8)),
  veh: svg(`<path d="M6 12Q32-6 58 12q-26 17-52 0z"/><path d="M16 27h34l6-4-5 13q-15 5-31 0z"/><path d="M18 17l3 11M46 17l-3 11M32 20v8" stroke="currentColor" stroke-width="2"/><path d="M2 30l12 2-11 5z"/>`),
  leviathan: svg(`<path d="M3 15q13-14 33-9 17 3 25 17-12-3-17 4-10 11-24 5-5 8-13 9 4-7 2-13Q3 24 3 15z"/><path d="M22 7q4-7 13-6-1 5-4 7zM26 31q2 9 12 10-1-7-5-11z"/><circle cx="50" cy="16" r="2" fill="#0009"/>`),
  carillon: svg(`<path d="M8 40V8h48v32h-4V12H12v28z"/><path d="M18 14h4v5q5 2 5 13H13q0-11 5-13zM41 14h4v5q5 2 5 13H36q0-11 5-13z"/><path d="M33 3l-6 11h4l-2 9 8-12h-5z"/>`),
};
DESSINS.masques = {
  inf: svg([9, 37].map(x => `<path d="M${x - 3} 8q10-9 20 0l3 3H${x - 6}z"/><path d="M${x + 1} 12h12v4q-1 6-6 6t-6-6z"/><path d="M${x + 7} 23q9 1 11 20H${x - 4}q2-19 11-20z"/><path d="M${x + 17} 14l2-1 3 20-2 .5z"/><path d="M${x + 2} 14h4v2h-4zM${x + 8} 14h4v2H${x + 8}z" fill="#0009"/>`).join("")),
  cav: svg(`<path d="M10 24q6-6 18-5l10-8 9-3 7 7-3 5-8-1-3 8 5 14h-4l-6-10H21l-3 11h-4l1-13-7 5z"/><path d="M40 9l2-8 4 7z"/><path d="M20 4q7-5 14 0l2 2H18z"/><circle cx="27" cy="9" r="4"/><path d="M23 13h8l6 10-20-2z"/><path d="M31 15l28-9-27 12z"/>`),
  art: svg(`<path d="M15 26L46 6l7 9-32 18z"/>` + roue(24, 34, 9) + `<path d="M56 2l1.500 4L62 7.500 57.500 9 56 13l-1.500-4L50 7.500 54.500 6zM60 16l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM44 1l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>`),
  veh: svg(`<path d="M12 10q20-10 40 0l-2 4 4 14q-22 8-44 0l4-14z"/><path d="M20 14h9v9h-9zM35 14h9v9h-9z" fill="#0009"/><path d="M6 27h52v3H6z"/>` + roue(17, 34, 8) + roue(47, 34, 8) + `<path d="M29 2h6v4h-6z"/>`),
  marionnette: svg(`<path d="M12 1h40v3H12z"/><path d="M17 4v14M47 4v14M32 4v5" stroke="currentColor" stroke-width="1"/><path d="M25 9h14v6q-2 7-7 7t-7-7z"/><path d="M27 13h4v2h-4zM33 13h4v2h-4z" fill="#0009"/><path d="M24 23h16l3 12H21zM14 18l4-2 7 8-3 4zM50 18l-4-2-7 8 3 4zM24 36h6l-1 8h-5zM34 36h6v8h-5z"/>`),
};
// Silhouettes des mercenaires, en attendant leurs images
DESSINS.mercenaires = { inf: DESSINS.clans.inf, cav: DESSINS.clans.cav, art: DESSINS.pacte.art, veh: DESSINS.brumes.veh };
const NOM_ARMEE = f => f === "mercenaires" ? "Mercenaires" : CHEFS[f].armee;
// Ce que l'on voit d'une unité ennemie masquée, à la place de son image
const MASQUE = svg(`<path d="M8 14q12-9 24-2 12-7 24 2 0 20-14 21-8-1-10-9-2 8-10 9Q8 34 8 14z"/><path d="M15 19q6-4 12 2-5 5-12-2zM49 19q-6-4-12 2 5 5 12-2z" fill="#16060f"/><path d="M32 12q-3-7 0-12 3 5 0 12zM27 11Q20 7 19 1q7 2 8 10zM37 11q7-4 8-10-7 2-8 10z"/>`);
const EFFETS = {
  ord: svg(`<path d="M16 4h3v38h-3zM20 6q10-5 18 0t16 0v18q-8 5-16 0t-18 0z"/>`),
  log: svg(`<path d="M6 12h30v19H6zM39 18h12l8 8v5H39z"/>` + roue(16, 34, 6) + roue(48, 34, 6)),
  mag: svg(`<path d="M32 2q3 9 11 15 7 6 5 14-3 11-16 11T16 31q-1-8 6-13 2 5 5 6-1-12 5-22z"/>`),
};
// Insignes d'attaque et de vie, les mêmes pour toutes les armées (dessins : symboles SVG dans index.html)
const insigne = (quoi, n, cl = "") => `<span class="ins ${cl}" data-q="${quoi}"><svg aria-hidden="true"><use href="#ins-${quoi}"/></svg><b>${n}</b></span>`;
const portee = n => `<span class="po" data-q="po" role="img" aria-label="Portée ${n}"><svg aria-hidden="true"><use href="#po-${n}"/></svg><b>${n}</b></span>`;
// D'où une unité attaque, selon son type : trois barres, front en haut
const DEPUIS = { inf: ["Front", "le front"], veh: ["Front", "le front"], cav: ["Front, soutien", "le front ou le soutien"], art: ["Soutien, arrière", "le soutien ou les lignes arrières"] };
const depuis = t => `<span class="depuis" title="Attaque depuis ${DEPUIS[t][1]}"><svg viewBox="0 0 14 14" aria-hidden="true">${[0, 1, 2].map(l => `<rect y="${l * 5}" width="14" height="4" rx="1" class="${PORTEE[t].includes(l) ? "oui" : ""}"/>`).join("")}</svg>${DEPUIS[t][0]}</span>`;
const PORTRAITS = {
  pacte: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M9 16q13-14 26 0v3H9zM13 20h18v7q-3 8-9 8t-9-8zM5 44q3-11 17-11t17 11z"/><path d="M20 3h4v9h-4z"/></svg>`,
  clans: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M9 24Q4 12 14 9q-1-6 5-8 0 5 5 5 9 0 12 8 2 6-1 11l-4-6-9-3-8 3zM14 21l8-3 8 3v7q-3 7-8 7t-8-7zM5 44q3-10 17-10t17 10z"/></svg>`,
  brumes: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M5 17q17-13 34 0l-6 1Q22 12 11 18z"/><path d="M12 19q10-6 20 0v7l-3 3v4H15v-4l-3-3z"/><g fill="#2b2350"><circle cx="18" cy="23.500" r="2.800"/><circle cx="26" cy="23.500" r="2.800"/><path d="M21 28h2v2h-2z"/></g><path d="M4 44q2-10 11-11l7 5 7-5q9 1 11 11z"/></svg>`,
};
PORTRAITS.orage = `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M10 22Q7 6 22 5t12 17q5 3 6 10-6-1-8-6-2 9-10 9t-10-9q-2 5-8 6 1-7 6-10z"/><path d="M15 19q7-4 14 0l-1 7q-2 5-6 5t-6-5z" fill="#235aa6"/><path d="M5 44q3-8 17-8t17 8z"/><path d="M37 2h5l-3 5h4l-8 10 2-7h-4z"/></svg>`;
PORTRAITS.masques = `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M5 12q17-12 34 0l3 3H2z"/><path d="M12 17h20v7q-2 10-10 12-8-2-10-12z"/><path d="M15 21h5v3h-5zM24 21h5v3h-5z" fill="#4a1030"/></svg>`;
const image = (f, alt = "") => `<img src="images/${f}.jpg" alt="${alt}">`;
const fichier = id => typeof CARTES[id]?.img === "string" ? CARTES[id].img : id; // le Revenant emprunte l'image de la Marée
// Calques d'une carte en relief
const calques = n => ({ image: `images/${n}.jpg`, masque: `images/relief/grand/${n}-m.jpg`, decor: `images/relief/grand/${n}-d.jpg` });
Legende.brancher(calques);
Chefs.brancher(f => `images/chef-${f}.jpg`);
Accueil.brancher(f => ({ image: `images/accueil/${f}.jpg`, masque: `images/relief/grand/chef-${f}-m.jpg`, decor: `images/relief/grand/chef-${f}-d.jpg`, pouvoir: `images/pouvoir/${f}.jpg` }));
const dessin = (id, taille = "carte") => { const c = CARTES[id]; return c.img ? image(taille + "/" + fichier(id)) : estUnite(id) ? DESSINS[c.f][id] || DESSINS[c.f][c.type] : EFFETS[c.type]; };
// Le personnage détouré, posé sur le cadre de sa case et plus grand que lui. decoding=sync : pas de clignotement quand le terrain se redessine
const sortant = id => CARTES[id].img ? `<span class="sortant"><img src="images/decoupe/${fichier(id)}.webp" alt="" decoding="sync"></span>` : "";
const silhouette = d => "data:image/svg+xml," + encodeURIComponent(d.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" color="#fff" '));

const clavier = matchMedia("(hover:hover) and (pointer:fine)").matches; document.documentElement.classList.toggle("clavier", clavier);
let s, sel = null, occupe = false, journal = [], jeton = 0, depart = null, aPiocher = 0;
const attendre = ms => new Promise(r => setTimeout(r, ms));
const sauver = () => { if (!Guide.actif) try { localStorage.setItem(CLE, JSON.stringify({ s, journal, aPiocher })); } catch {} };
window.claude?.hot?.snapshot?.(() => Guide.actif ? {} : { s, journal, aPiocher });
// Journal : [texte, genre, joueur]. Genre : 0 action, 1 titre, 2 conséquence de l'action. [[id]] ou [[id|nom]] ouvre la carte
const noter = (t, genre = 0, k) => { journal.push([t, genre, k]); if (journal.length > 120) journal.shift(); };
// Une unité ennemie masquée : tout ce qui la décrirait doit passer par ici
const cache = (k, pos) => k === LUI && s.gagnant === null && !!s.j[k].plateau[pos]?.masque;
const SOUS_MASQUE = "Vous saurez qui elle est quand elle attaquera ou subira des dégâts. Tant qu'elle est masquée, son attaque ne subit pas de riposte.";
const majuscule = t => t[0] === "[" ? t.replace(/\|(.)/, (_, l) => "|" + l.toUpperCase()) : t[0].toUpperCase() + t.slice(1);
const nomU = (k, pos) => cache(k, pos) ? "une unité masquée" : pos === "chef" ? `[[chef-${s.j[k].f}|${k === MOI ? "votre chef" : "le chef adverse"}]]` : `[[${s.j[k].plateau[pos].id}]]`;
const fiche = id => CARTES[id] || (id.startsWith("chef-") ? CHEFS[id.slice(5)] : null);
const LIEN = /\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, sansLien = t => t.replace(LIEN, (_, id, nom) => nom || fiche(id)?.nom || "");
const avecLiens = t => t.replace(LIEN, (_, id, nom) => fiche(id) ? `<button type="button" class="lien-carte ${fiche(id).f || id.slice(5)}" data-id="${id}">${nom || fiche(id).nom}</button>` : nom || "");
function ecrireJournal() {
  const blocs = []; for (const [t, genre, k] of journal) if (genre === 2 && blocs.length) blocs[blocs.length - 1].suite.push(t); else blocs.push({ t, genre, k, suite: [] });
  const html = blocs.reverse().map(b => `<li class="${b.genre === 1 ? "sep" : b.k == null ? "" : s.j[b.k].f}">${avecLiens(b.t)}${b.suite.length ? `<ul>${b.suite.map(t => `<li>${avecLiens(t)}</li>`).join("")}</ul>` : ""}</li>`).join("");
  if ($("journal").dataset.vu !== html.length + html.slice(0, 400)) { $("journal").innerHTML = html; $("journal").dataset.vu = html.length + html.slice(0, 400); }
}

// Actions du joueur : toutes, ou la seule attendue pendant la partie guidée
const actionsMoi = () => Guide.actif ? actions(s).filter(x => Guide.permet(s, x)) : actions(s);
const peutViser = pos => peutAttaquer(s, pos) && (!Guide.actif || actionsMoi().some(x => x.t === "att" && x.pos === pos));
const HORS_ETAPE = "Suivez d'abord l'étape en cours.";
// Actions possibles pour la sélection en cours
function options() {
  if (occupe || !sel || sel.t === "voir" || sel.refus && sel.t === "pouvoir" || s.cur !== MOI) return [];
  return actionsMoi().filter(x =>
    sel.t === "carte" ? x.t === "carte" && x.i === sel.i && (sel.pos === undefined || x.pos === sel.pos)
    : sel.t === "pouvoir" ? x.t === "pouvoir"
    : (x.t === "att" && x.pos === sel.pos) || (x.t === "man" && (x.a === sel.pos || x.b === sel.pos)));
}
function classe(k, pos, opts) {
  let r = "";
  for (const x of opts) {
    if (x.t === "carte") {
      const c = CARTES[s.j[MOI].main[x.i]];
      if (x.pos !== undefined && sel.pos === undefined) { if (k === MOI && x.pos === pos) r = PORTEE[c.type].includes(Math.floor(pos / s.n)) ? "poser utile" : "poser inerte"; }
      else if (x.cible === pos && k === (c.cible === "ennemi" ? LUI : MOI)) r = k === MOI ? "poser" : "viser";
    } else if (x.t === "pouvoir" && k === (s.j[MOI].f === "orage" ? LUI : MOI) && x.cible === pos) r = k === MOI ? "poser" : "viser";
    else if (x.t === "att" && k === LUI && x.cible === pos) r = "viser";
    else if (x.t === "man" && k === MOI && pos !== sel.pos && (x.a === pos || x.b === pos)) r = "bouger";
  }
  return r;
}
function bonus(k, pos) {
  const u = s.j[k].plateau[pos], t = typeDe(u), b = []; // [texte, infobulle]
  if (t === "inf" && relie(s, k, pos, "cav")) b.push(["+2 inf.", "att"]);
  if (t === "cav" && relie(s, k, pos, "art")) b.push(["+1 att.", "att"]);
  if ((CARTES[u.id].releve || u.serment) && !u.revenu) b.push(["Relève", "pv"]);
  if (s.j[k].brume) b.push(["−1 att., brume", "att"]);
  const r = reduction(s, k, pos); if (r) b.push([`−${r} dégât${r > 1 ? "s" : ""}`, "pv"]);
  if (CARTES[u.id].elan || u.vent) b.push(["Élan", "att"]);
  if (aArc(u)) b.push(["Arc", "att"]);
  if (t === "veh") b.push(["Ricochet", "att"]);
  if (CARTES[u.id].glas) b.push(["Glas", "att"]); if (CARTES[u.id].tempete) b.push(["Tempête", "att"]); if (CARTES[u.id].rouage && !u.rouage) b.push(["Rouage", "att"]); if (CARTES[u.id].revelation && u.masque) b.push(["Révélation", "att"]);
  if (u.reflet) b.push(["Reflet", "pv"]);
  if (u.masque) b.push(["Masque", "att"]);
  if (u.trompe || u.egare) b.push(["Trompée", "att"]);
  return b;
}
const vue = (k, id) => s.j[k].brume ? 1 : CARTES[id].po; // portée réelle, réduite par Brume épaisse
const FORT = { cav: "l'infanterie", inf: "l'artillerie", art: "la cavalerie" };
const PAIRES = ["cav-inf", "inf-veh", "art-inf", "art-cav"];
function dessiner() {
  const n = s.n, opts = options(), libres = !occupe && s.cur === MOI && s.gagnant === null ? actionsMoi() : [];
  const u0 = sel?.t === "unite" && !occupe ? s.j[MOI].plateau[sel.pos] : null;
  const cibles = u0 && peutViser(sel.pos) ? ciblesDe(s, sel.pos) : [], colonneVisee = cibles.length ? sel.pos % n : -1;
  for (const k of [LUI, MOI]) {
    const p = s.j[k], lignes = [0, 1, 2].map(l => `<div class="ligne z${l} " style="--zone:url(images/zone/${p.f}-${l}.jpg)"><span>${LIGNES[l]}</span><div class="cases" style="--n:${n}">${Array.from({ length: n }, (_, c) => {
      const pos = l * n + c, u = p.plateau[pos], cl = classe(k, pos, opts) + (k === LUI && c === colonneVisee ? " couloir" : "");
      const lab = `${k === MOI ? "Votre" : "Ennemi,"} ${LIGNES[l].toLowerCase()}, case ${c + 1}`;
      if (!u) return `<button type="button" class="case ${cl}" data-k="${k}" data-pos="${pos}" aria-label="${lab}, vide"></button>`;
      if (cache(k, pos)) return `<button type="button" class="case plein ${p.f} masquee ${cl} ${Largage.enAir.has(u.uid) ? "chute" : ""}" data-k="${k}" data-pos="${pos}" data-uid="${u.uid}" aria-label="${lab}, unité masquée"><span class="u"><span class="art">${MASQUE}</span><span class="t"><span class="nom">Masquée</span><span class="st"><b class="inconnue">?</b>${u.trompe ? "<i>Trompée</i>" : ""}</span></span></span></button>`;
      const d = CARTES[u.id], a = attaque(s, k, pos, null, false), pret = libres.some(x => x.t === "att" && k === MOI && x.pos === pos), choisi = sel?.t === "unite" && k === MOI && sel.pos === pos;
      const lie = v => v < 3 * n && p.plateau[v] && !cache(k, v) && PAIRES.includes([d.type, typeDe(p.plateau[v])].sort().join("-"));
      return `<button type="button" class="case plein ${p.f} ${u.masque ? "porte-masque" : ""} ${u.reflet ? "reflet-de" : ""} ${cl} ${pret ? "pret" : ""} ${choisi ? "choisi" : ""} ${u.frais ? "frais" : ""} ${Largage.enAir.has(u.uid) ? "chute" : ""} ${(u.att || u.bouge) && !disponible(u) && !mobile(u) ? "fait" : ""}" data-k="${k}" data-pos="${pos}" data-uid="${u.uid}" aria-label="${lab}, ${d.nom}, attaque ${a}, ${u.pv} PV, portée ${vue(k, u.id)}">
        <span class="u"><span class="art">${dessin(u.id)}${u.masque ? `<span class="loup">${MASQUE}</span>` : ""}</span>${sortant(u.id)}<span class="t"><span class="nom">${d.nom}</span><span class="st">${insigne("att", a, (a > d.a ? "mieux" : "") + (PORTEE[d.type].includes(l) ? "" : " hors"))}${insigne("pv", u.pv, u.pv < u.max ? "blesse" : "")}${portee(vue(k, u.id))}${bonus(k, pos).map(([b, q]) => `<i class="${COULEUR[b] || ""}" data-q="${q}">${b}</i>`).join("")}</span></span></span>
        ${k === LUI && u0 && cl.includes("viser") && AVANTAGE[typeDe(u0)] === d.type ? '<span class="atout">+1</span>' : ""}${c < n - 1 && lie(pos + 1) ? `<span class="lien d" data-lien="${k},${pos},${pos + 1}"></span>` : ""}${lie(pos + n) ? `<span class="lien b" data-lien="${k},${pos},${pos + n}"></span>` : ""}</button>`;
    }).join("")}</div></div>`);
    $("camp" + k).innerHTML = (k === LUI ? lignes.reverse() : lignes).join("");
    const c = CHEFS[p.f], vise = k === LUI && opts.some(x => x.t === "att" && x.cible === "chef");
    const cristaux = k ? "" : `<span class="rav" role="img" aria-label="Ravitaillement : ${p.rav} sur ${Math.max(p.rav, p.ravMax || 0)}"><b>${p.rav}</b>${Array.from({ length: Math.max(p.rav, p.ravMax || 0) }, (_, i) => `<i class="${i < p.rav ? "plein" : ""}"></i>`).join("")}</span>`;
    if (!k) $("rav").innerHTML = cristaux;
    $("chef" + k).outerHTML = `<button type="button" id="chef${k}" class="chef ${p.f} ${vise ? "viser" : ""}" data-k="${k}" data-pos="chef">${c.img ? image("carte/chef-" + p.f) : PORTRAITS[p.f]}<span><b>${c.nom}${k ? "" : " (vous)"}</b><small>${k ? `${p.main.length} carte${p.main.length > 1 ? "s" : ""} en main, ${p.deck.length} dans le deck` : CHEFS[p.f].armee}${p.log ? `, ${CARTES[p.log].nom}` : ""}${p.ligne ? ", Ligne de fer" : ""}${p.brume ? ", dans la brume" : ""}${p.f === "brumes" ? `, cimetière : ${p.tombes?.length || 0}` : ""}</small></span><span class="pv">${Math.max(0, p.pv)} <small>PV</small></span></button>`;
  }
  const p = s.j[MOI], pouvoir = empechementPouvoir();
  $("b-pouvoir").className = `${p.f} ${pouvoir ? "eteint" : "allume"} ${sel?.t === "pouvoir" ? "choisi" : ""}`; $("b-pouvoir").title = CHEFS[p.f].pouvoir;
  $("b-pouvoir").setAttribute("aria-label", `Pouvoir du chef, ${COUT_POUVOIR} ravitaillements : ${CHEFS[p.f].pouvoir}${pouvoir ? ". " + pouvoir : ""}`);
  $("b-pouvoir").innerHTML = `${image("pouvoir/" + p.f)}<span>${p.pouvoir ? "Utilisé" : "Pouvoir"}</span><b>${COUT_POUVOIR}</b>`;
  const reste = p.deck.length + aPiocher; $("deck").className = `dos ${p.f} ${reste ? "" : "vide"}`;
  $("deck").innerHTML = `${dessinDos(p.f)}<b>${reste}</b>`; $("deck").setAttribute("aria-label", `Deck : ${reste} cartes`); $("deck").title = `${reste} carte${reste > 1 ? "s" : ""} dans votre deck`;
  $("tour").textContent = s.gagnant !== null ? "Partie terminée" : s.cur === MOI ? `Votre tour ${p.tours}` : "Tour adverse";
  // Combos du tour en cours : effets joués pour la Tempête, puis déclenchements à la suite
  const q = s.j[s.cur], orage = [...q.main, ...q.plateau.map(u => u?.id)].some(id => CARTES[id]?.tempete) && (s.cur === MOI || q.f === "orage"), sang = (s.cur === MOI ? [...q.main, ...q.plateau.map(u => u?.id)] : []).some(id => CARTES[id]?.carnage) || (s.cur === LUI && q.f === "clans"), mots = s.gagnant !== null ? [] : [orage && q.sorts && ["tempete", "Tempête", q.sorts], s.tues && sang && ["carnage", "Carnage", 0], s.chaine > 1 && ["suite", "Enchaînement", s.chaine]].filter(Boolean);
  const vu = mots.join(); if ($("combos").dataset.vu !== vu) { $("combos").dataset.vu = vu; $("combos").innerHTML = mots.map(([cl, t, n]) => `<span class="${cl}">${t}${n ? ` <b>×${n}</b>` : ""}</span>`).join(""); }
  const gauche = $("main").scrollLeft;
  $("main").innerHTML = p.main.slice(0, p.main.length - aPiocher).map((id, i) => {
    const c = CARTES[id], ok = libres.some(x => x.t === "carte" && x.i === i), prix = cout(s, MOI, id), souffle = c.tempete && !["novices", "carillon"].includes(id) && s.cur === MOI ? p.sorts || 0 : 0, pret = c.carnage && carnage(s, MOI); // Tempête : cette carte est déjà plus forte
    return `<button type="button" class="carte ${c.f} illustree ${c.img ? "" : "sans"} ${ok ? "jouable" : "non"} ${prix > p.rav ? "cher" : ""} ${souffle ? "souffle" : ""} ${pret ? "sanglant" : ""} ${sel?.t === "carte" && sel.i === i ? "choisi" : ""}" data-i="${i}" ${c.img ? `data-r="${fichier(id)}"` : ""}><span class="art">${dessin(id)}</span><span class="cout ${prix < c.c ? "reduit" : ""}">${prix}</span>${souffle ? `<span class="gain">${id === "griffons" ? `coût −${c.c - prix}` : id === "chaine" ? `+${souffle} cible${souffle > 1 ? "s" : ""}` : `+${souffle} dégât${souffle > 1 ? "s" : ""}`}</span>` : ""}${pret ? `<span class="gain">${{ cavaliers: "Charge", mammouth: `coût −${c.c - prix}`, cri: "+2 attaque" }[id] || "prêt"}</span>` : ""}${estUnite(id) ? depuis(c.type) : `<span class="depuis genre-carte">${NOMS[c.type]}</span>`}<span class="t"><b>${c.nom}</b><span class="court">${resume(c) || (c.type === "veh" ? "" : NOMS[c.type])}${c.type === "veh" ? `${c.txt ? " · " : ""}<em class="regle">Ricochet</em>` : ""}</span></span>${estUnite(id) ? `<span class="st">${insigne("att", c.a)}${portee(c.po)}${insigne("pv", c.pv)}</span>` : ""}</button>`;
  }).join("");
  $("main").scrollLeft = gauche;
  informer(opts, libres);
  $("b-fin").disabled = occupe || s.cur !== MOI || s.gagnant !== null;
  Terrain.suivre(s); Front.suivre(s); Chefs.suivre(s); Relief.reprendre(); Legende.preparer(Object.keys(CARTES).filter(id => CARTES[id].legende && CARTES[id].img && s.j.some(p => p.f === CARTES[id].f)));
  Destin.oublier(); viser(); eclairer(); Bulle.cacher(); Guide.suivre({ s, sel, occupe, aPiocher });
  ecrireJournal(); Entrees.suivre(); if (aPiocher) queueMicrotask(piocheAuto);
}
Entrees.brancher({ consequences, annoncer });
// Pourquoi le pouvoir du chef n'est pas utilisable ; vide s'il l'est
function empechementPouvoir() {
  const p = s.j[MOI];
  if (s.gagnant !== null) return "La partie est terminée.";
  if (s.cur !== MOI) return "Attendez votre tour.";
  if (p.pouvoir) return "Déjà utilisé ce tour-ci.";
  if (p.rav < COUT_POUVOIR) return `Il faut ${COUT_POUVOIR} ravitaillements.`;
  if (!actions(s).some(x => x.t === "pouvoir")) return { pacte: "Aucune de vos unités n'est blessée.", clans: "Il faut une unité sur le terrain.", brumes: "Il faut une case vide.", orage: "Il n'y a aucune unité ennemie.", masques: s.j[MOI].plateau.some(Boolean) ? "Toutes vos unités portent déjà un masque." : "Il faut une unité sur le terrain." }[p.f];
  if (!actionsMoi().some(x => x.t === "pouvoir")) return HORS_ETAPE;
  return "";
}
// Mes unités qui deviennent plus fortes si je joue cette carte (sur cette case) : { uid: gain }
function profiteurs(i, pos) {
  const id = s.j[MOI].main[i], r = {}; if (!id || s.cur !== MOI || s.gagnant !== null) return r;
  const depart = copie(s); depart.j[MOI].rav = 20;
  const mesurer = t => { const m = {}; t.j[MOI].plateau.forEach((u, q) => { if (u) m[u.uid] = { inf: attaque(t, MOI, q, { id: "conscrits" }, false) - attaque(t, MOI, q, null, false), cav: attaque(t, MOI, q, null, true), red: reduction(t, MOI, q), neuf: u.uid >= s.uid }; }); return m; };
  const av = mesurer(depart), vus = new Set(), dire = (g, d = { inf: 0, cav: 0, red: 0 }) => [g.cav > d.cav ? `+${g.cav - d.cav} att.` : "", g.inf > d.inf ? `+${g.inf - d.inf} contre l'inf.` : "", g.red > d.red ? `−${g.red - d.red} dégât` : ""].filter(Boolean).join(", ");
  for (const x of actions(depart)) {
    if (x.t !== "carte" || x.i !== i || (pos !== undefined && (x.pos ?? x.cible) !== pos)) continue;
    const cle = x.pos ?? "c" + x.cible; if (vus.has(cle)) continue; vus.add(cle);
    const t = jouer(copie(depart), x), ap = mesurer(t);
    for (const u in ap) if (av[u]) { const g = dire(ap[u], av[u]); if (g) r[u] = g; } else if (pos !== undefined && ap[u].neuf) { const g = dire(ap[u], { inf: CARTES[id].type === "cav" ? 1 : 0, cav: CARTES[id].a, red: CARTES[id].blindage || 0 }); if (g) r.neuf = g; }
  }
  return r;
}
// Éclaire ces unités pour la carte choisie, tenue ou survolée
let survolee = null, surCase;
function eclairer() {
  const i = sel?.t === "carte" ? sel.i : Guide.actif ? null : survolee, g = occupe || i === null || i === undefined || i >= s.j[MOI].main.length - aPiocher ? {} : profiteurs(i, sel?.t === "carte" ? sel.pos ?? surCase : undefined);
  document.querySelectorAll("#camp0 .case").forEach(el => {
    const t = g[el.dataset.uid]; el.classList.toggle("profite", !!t); el.querySelector(".gain")?.remove(); delete el.dataset.plus;
    if (t) { const b = document.createElement("span"); b.className = "gain"; b.textContent = t; el.append(b); }
    if (g.neuf && +el.dataset.pos === surCase) el.dataset.plus = " (" + g.neuf + ")";
  });
}
// Pourquoi une de mes unités ne peut pas attaquer ce tour-ci ; vide si elle le peut
function empechement(pos) {
  const u = s.j[MOI].plateau[pos], t = typeDe(u), l = Math.floor(pos / s.n), ligne = !PORTEE[t].includes(l);
  const place = `${{ inf: "l'infanterie", cav: "la cavalerie", art: "l'artillerie", veh: "un véhicule" }[t]} attaque seulement depuis ${DEPUIS[t][1]}`;
  if (peutAttaquer(s, pos)) return "";
  if (ligne && !u.frais && !u.att && aElan(u)) return `Ne peut pas attaquer d'ici : ${place}.`;
  if (u.egare) return "Trompée par de Faux ordres, cette unité ne fait rien ce tour-ci.";
  if (u.att) return "Ne peut plus attaquer : cette unité a déjà attaqué ce tour-ci.";
  if (u.bouge) return "Ne peut pas attaquer : cette unité s'est déjà déplacée ce tour-ci." + (ligne ? ` De plus, ${place}.` : "");
  if (u.frais) return `Ne peut pas encore attaquer : cette unité vient d'arriver.${ligne ? ` De plus, ${place}.` : ""}`;
  if (ligne) return `Ne peut pas attaquer d'ici : ${place}.`;
  return "Ne peut pas attaquer : le joueur qui commence n'attaque pas à son premier tour.";
}
// Pourquoi l'unité choisie ne peut pas viser cette cible
function refus(de, pos) {
  const e = empechement(de); if (e) return e; if (Guide.actif && ciblesDe(s, de).includes(pos)) return HORS_ETAPE;
  const col = colonne(s, LUI, de % s.n), po = vue(MOI, s.j[MOI].plateau[de].id);
  if (pos === "chef") return "Le chef est protégé : videz d'abord le couloir ennemi en face.";
  if (pos % s.n !== de % s.n) return "Cible dans un autre couloir : déplacez d'abord votre unité.";
  return `Hors de portée : portée ${po}${s.j[MOI].brume ? " à cause de la brume" : ""}, donc ${po > 1 ? `les ${po} premières unités` : "seulement la première unité"} du couloir. Celle-ci est la ${["1re", "2e", "3e"][col.indexOf(pos)]}.`;
}
function informer(opts, libres) {
  let t;
  if (s.gagnant !== null) t = s.gagnant === MOI ? "<b>Victoire !</b> Le chef adverse est tombé." : "<b>Défaite.</b> Votre chef est tombé.";
  else if (s.cur !== MOI) { const d = journal[journal.length - 1]; t = d && d[1] !== 1 ? sansLien(journal.findLast(j => !j[1])?.[0] || d[0]) + "." : "L'adversaire réfléchit."; }
  else if (aPiocher && !sel) t = "<b>À vous de jouer.</b>";
  else if (!sel) t = "Glissez une carte sur le terrain, ou touchez une de vos unités." + (clavier ? "" : " Appui long : détails.");
  else if (sel.t === "voir") t = decrire(sel.k, sel.pos);
  else if (sel.t === "pouvoir") t = sel.refus ? `<b>${CHEFS[s.j[MOI].f].nom}, pouvoir :</b> ${CHEFS[s.j[MOI].f].pouvoir}. <b class="non-att">${sel.refus}</b>` : `<b>Pouvoir du chef :</b> ${CHEFS[s.j[MOI].f].pouvoir}. Dirigez le symbole vers ${{ brumes: "une de vos cases vides", orage: "une unité ennemie" }[s.j[MOI].f] || "une de vos unités"}.`;
  else if (sel.t === "unite") {
    const att = opts.some(x => x.t === "att"), man = opts.some(x => x.t === "man"), non = sel.refus || empechement(sel.pos);
    t = (non ? `<b class="non-att">${non}</b> ` : "") + (sel.refus ? "" : decrire(MOI, sel.pos)) + (sel.refus ? "" : att ? " Dirigez son arme vers une cible en rouge." : "") + (man && !sel.refus ? " En jaune : se déplacer." : "");
  } else {
    const id = s.j[MOI].main[sel.i], c = CARTES[id];
    const suite = opts.length ? (sel.pos !== undefined || !estUnite(id) ? (c.cible === "case" ? "Choisissez une case vide." : c.cible ? "Choisissez la cible." : "Touchez-la encore une fois ou glissez-la sur le terrain.") : "Choisissez une case jaune, ou glissez la carte dessus.")
      : cout(s, MOI, id) > s.j[MOI].rav ? `Il faut ${cout(s, MOI, id)} ravitaillements.` : Guide.actif && actions(s).some(x => x.t === "carte" && x.i === sel.i) ? HORS_ETAPE : "Pas jouable pour le moment.";
    t = `<b>${c.nom}</b>. ${suite} ${["necromants", "levee", "vaisseau", "charrette"].includes(id) ? cimetiere(MOI) : ""}${detail(c)}`;
  }
  const id = sel?.t === "voir" && cache(sel.k, sel.pos) ? null : sel?.t === "carte" ? s.j[MOI].main[sel.i] : sel?.pos !== undefined ? s.j[sel.t === "voir" ? sel.k : MOI].plateau[sel.pos]?.id : null;
  $("info").innerHTML = (id && CARTES[id].img ? `<button type="button" id="b-image" data-id="${id}" aria-label="Agrandir l'illustration">${image("carte/" + fichier(id))}</button>` : "") + `<span>${t}</span>`;
}
const cimetiere = k => { const t = s.j[k].tombes || []; return t.length ? `Cimetière : ${t.length} unité${t.length > 1 ? "s" : ""}, la dernière est ${CARTES[t[t.length - 1]].nom}. ` : "Votre cimetière est vide. "; };
const detail = c => blocs(c); // un bloc par effet, mot-clé en couleur
function decrire(k, pos) {
  if (cache(k, pos)) return `<b>Unité masquée.</b> ${SOUS_MASQUE}`;
  const u = s.j[k].plateau[pos], c = CARTES[u.id], b = bonus(k, pos).map(x => x[0]).filter(x => !["Ricochet", "Élan", "Arc", "Reflet", "Masque"].includes(x));
  return `<b>${c.nom}</b> (${NOMS[c.type]}, portée ${vue(k, u.id)}). ${FORT[c.type] ? `+1 attaque contre ${FORT[c.type]}. ` : ""}${detail(c)}${u.masque && !c.masque ? `Masque : ${MOTS.Masque}. ` : ""}${u.reflet ? `Reflet : ${MOTS.Reflet}. ` : ""}${u.id === "charrette" ? cimetiere(k).replace("Votre", k === MOI ? "Votre" : "Son") : ""}${b.length ? "Bonus : " + b.join(", ").replace(/\.$/, "") + "." : ""}`;
}
function raconter(x) {
  const k = s.cur, qui = k === MOI ? "Vous" : "L'adversaire", e = 1 - k, p = s.j[k];
  if (x.t === "carte") {
    const id = p.main[x.i], c = CARTES[id], cible = x.cible === undefined ? "" : c.cible === "case" ? `, ${LIGNES[Math.floor(x.cible / s.n)].toLowerCase()}` : ` sur ${nomU(c.cible === "allie" ? k : e, x.cible)}`, ou = estUnite(id) ? `, ${LIGNES[Math.floor(x.pos / s.n)].toLowerCase()}` : "";
    if (k === LUI && c.masque) return `${qui} joue une unité masquée${ou}`;
    return `${qui} ${k === MOI ? "jouez" : "joue"} [[${id}]]${ou}${cible}`;
  }
  if (x.t === "pouvoir") return `${qui} ${k === MOI ? "utilisez" : "utilise"} le pouvoir du chef ${p.f === "orage" ? "sur " + nomU(e, x.cible) : p.plateau[x.cible] ? "sur " + nomU(k, x.cible) : `: [[revenant]], ${LIGNES[Math.floor(x.cible / s.n)].toLowerCase()}`}`;
  if (x.t === "man") { const [a, b] = p.plateau[x.a] ? [x.a, x.b] : [x.b, x.a], v = p.plateau[b]; return `${qui} ${k === MOI ? "déplacez" : "déplace"} ${nomU(k, a)}${v ? " en échange avec " + nomU(k, b) : ""}`; }
  if (x.t === "att") return `${majuscule(nomU(k, x.pos))} ${k === MOI ? "(vous) attaque" : "(ennemi) attaque"} ${nomU(e, x.cible)}`;
}
function faire(x) {
  Entrees.finir();
  const k = s.cur, fin = x.t === "fin", pose = x.t === "carte" ? x.pos : undefined;
  if (!fin) noter(raconter(x), 0, k);
  const secret = k === LUI && (pose !== undefined ? !!CARTES[s.j[k].main[x.i]].masque : x.t === "man" && [x.a, x.b].every(i => !s.j[k].plateau[i] || cache(k, i)));
  const quiEst = {}; for (const q of [0, 1]) { quiEst[q + "|chef"] = nomU(q, "chef"); s.j[q].plateau.forEach((u, i) => { if (u) quiEst[q + "|" + i] = nomU(q, i); }); }
  const idJoue = x.t === "carte" ? s.j[k].main[x.i] : null, joue = idJoue && CARTES[idJoue], bouge = x.t === "man" ? CARTES[(s.j[k].plateau[x.a] || s.j[k].plateau[x.b]).id] : null;
  const occ = q => s.j[q].plateau.map((u, i) => u ? i : -1).filter(i => i >= 0), eux = occ(1 - k), miens = occ(k);
  const ancienne = pose !== undefined && s.j[k].plateau[pose] ? document.querySelector(`.case.plein[data-k="${k}"][data-pos="${pose}"]`)?.getBoundingClientRect() : null, mainAvant = s.j[1 - k].main.length;
  jouer(s, x); if (k === MOI) Guide.apres(x, idJoue);
  if (fin && s.gagnant === null) {
    const q = s.cur, recue = s.j[q].main.length > mainAvant; if (q === MOI) aPiocher = recue ? 1 : 0;
    if (!recue && mainAvant >= 8) noter(q === MOI ? "Votre main est pleine : la carte piochée est perdue" : "Main adverse pleine : la carte piochée est perdue", 0, q);
  }
  if (fin && s.gagnant === null) noter(s.cur === MOI ? `Votre tour ${s.j[MOI].tours}` : "Tour adverse", 1);
  // Ce que l'action a changé, unité par unité
  const bilan = {}; for (const ev of s.ev) { const b = bilan[ev.k + "|" + ev.pos] ||= { d: 0 }; b.d += ev.d || 0; if (ev.d > 0) b.plus = (b.plus || 0) + ev.d; b.mort ||= ev.mort; b.releve ||= ev.releve; b.ricochet ||= ev.ricochet; if (ev.inv && !(x.t === "pouvoir")) noter(`${cache(ev.k, ev.pos) ? "Une unité masquée" : `[[${ev.inv}]]`} arrive, ${LIGNES[Math.floor(ev.pos / s.n)].toLowerCase()}`, 2); if (ev.retour) noter(ev.cache && ev.k === LUI ? "Une unité masquée revient en main" : `[[${ev.retour}]] revient en main`, 2); if (ev.repris) noter(`[[${ev.repris}]] revient en main`, 2);
    if (ev.masque && quiEst[ev.k + "|" + ev.pos]) noter(`${majuscule(quiEst[ev.k + "|" + ev.pos])} met un masque`, 2); if (ev.visage && ev.k === LUI) { noter(`Sous le masque : [[${ev.visage}]]`, 2); quiEst[ev.k + "|" + ev.pos] &&= `[[${ev.visage}]]`; }
    if (ev.reflet) noter(ev.k === LUI ? "Une autre unité masquée apparaît" : `Un Reflet de [[${ev.reflet}]] apparaît`, 2); if (ev.trompe) noter("Elle ne fera rien à son prochain tour", 2);
    if (ev.coffre) noter("[[coffre]] : 1 carte de plus", 0, ev.k); if (ev.prime) noter("Prime : 1 carte piochée", 2); if (ev.vole) noter(`Carte volée : [[${ev.vole}]]`, 2); if (ev.copie) noter(ev.k === LUI ? "Il copie une carte de votre main" : `Carte copiée : [[${ev.copie}]]`, 2); }
  const combos = {}; for (const ev of s.ev) if (ev.combo) { const id = ev.pos === "main" ? idJoue : s.j[ev.k].plateau[ev.pos]?.id; if (id && !cache(ev.k, ev.pos)) { const c = `${{ glas: "Glas", tempete: "Tempête", epaves: "Revenant englouti", rouage: "Rouage", carnage: "Carnage", revelation: "Révélation" }[ev.combo]} : [[${id}]]`; combos[c] = (combos[c] || 0) + 1; } }
  for (const c in combos) noter(c + (combos[c] > 1 ? ` ×${combos[c]}` : ""), 2);
  if (fin && s.ev.length && s.gagnant !== null) noter("Fin du tour", 0, k);
  for (const c in bilan) { const { d, mort, releve, plus, ricochet } = bilan[c]; if (!d && !plus && !mort && !releve) continue; const nom = quiEst[c] || (mort ? `[[${mort}]]` : ""); if (nom) noter(`${majuscule(nom)} : ${[d - (plus || 0) ? `−${(plus || 0) - d} PV` : "", plus ? `+${plus} PV` : "", ricochet ? "dégâts en trop par Ricochet" : mort ? "unité détruite" : releve ? "se relève avec 1 PV" : ""].filter(Boolean).join(", ")}`, 2); }
  if (s.gagnant !== null) noter(s.gagnant === MOI ? "Victoire !" : "Défaite", 1);
  const entree = pose !== undefined && Largage.actif() ? Entrees.preparer(idJoue, s.ev, { k, pose, cible: x.cible }) : null; // l'effet d'arrivée se joue après la chute
  sel = null; sauver(); dessiner();
  if (fin && s.cur === LUI && s.gagnant === null && s.j[LUI].main.length > mainAvant) Pioche.voler({ de: $("chef1").querySelector(".pv").getBoundingClientRect(), vers: $("chef1").querySelector("img,svg").getBoundingClientRect(), armee: s.j[LUI].f, petit: true });
  if (ancienne && s.ev.some(ev => ev.retour)) { // l'unité remplacée glisse vers la main
    const el = k === MOI ? $("main").lastElementChild : null; el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    Pioche.voler({ de: ancienne, vers: (el || $("chef1").querySelector("img,svg")).getBoundingClientRect(), armee: s.j[k].f, carte: el, petit: !el, duree: 620, ouverte: true });
  }
  // Une unité posée tombe d'abord : son bruit, ses effets et les dégâts de son arrivée attendent le choc
  const place = pose !== undefined && document.querySelector(`.case.plein[data-k="${k}"][data-pos="${pose}"]`), evs = s.ev, d0 = depart; depart = null;
  if (place && Largage.actif()) {
    const q = jeton, id = secret ? "masque" : idJoue, poids = secret ? 1 : joue.c >= 8 ? 2 : joue.c >= 5 ? 1.5 : 1;
    Sons.jouer("divers.chute");
    Largage.tomber(place, poids, k === MOI ? d0 : null, el => { if (q !== jeton) return; Sons.jouer(poids > 1 ? "divers.sol2" : "divers.sol1"); if (!Legende.dejaCriee(id)) Sons.jouer("arrivee." + id, .12); if (el) Effets.arrivee(el, joue.f, poids, id); if (entree) Entrees.jouer(entree, el); else consequences(evs); });
    return;
  }
  if (d0?.carte) partir(d0.carte);
  if (place) Sons.jouer("arrivee." + (secret ? "masque" : idJoue));
  else if (joue) Sons.jouer("carte." + idJoue) || Sons.jouer("divers." + joue.type);
  else if (x.t === "pouvoir") Sons.jouer({ clans: "divers.mag", pacte: "divers.ord", brumes: "divers.releve", orage: "divers.eclair", masques: "divers.masque" }[s.j[k].f]);
  else if (bouge) Sons.jouer(`pas-${bouge.f}.${secret ? "inf" : bouge.type}`);
  let retard = 0;
  if ((joue && !place) || x.t === "pouvoir") {
    const el = (j, pos) => document.querySelector(`#table [data-k="${j}"][data-pos="${pos}"]`);
    retard = Effets.sort(idJoue || "pouvoir-" + s.j[k].f, { cibles: eux.map(p => el(1 - k, p)), allies: miens.map(p => el(k, p)), cible: x.cible === undefined ? null : el(joue?.cible === "ennemi" || (!joue && s.j[k].f === "orage") ? 1 - k : k, x.cible), chef: el(k, "chef"), camp: $("camp" + (["ligne", "cri", "maree", "bal"].includes(idJoue) ? k : 1 - k)) });
  }
  const jt = jeton; if (retard) setTimeout(() => { if (jt === jeton) consequences(evs); }, retard * 1000); else consequences(evs);
  if (x.t === "att") { const el = document.querySelector(`[data-k="${k}"][data-pos="${x.pos}"]`); if (el) { el.style.setProperty("--elan", k === MOI ? "-10px" : "10px"); el.classList.add("agit"); setTimeout(() => el.classList.remove("agit"), 180); } }
}
// Chiffres qui s'envolent, unités détruites et fin de partie
function consequences(evs) {
  // Les éclairs qui sautent d'une unité à sa voisine
  const sauts = evs.filter(ev => ev.arc); sauts.forEach((ev, i) => { const [a, b] = ev.arc.map(p => document.querySelector(`#table [data-k="${ev.k}"][data-pos="${p}"]`)); if (a && b) Effets.arc(a, b, i * .1); });
  for (const ev of evs) if (ev.foudre !== undefined) { const el = document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.foudre}"]`); if (el) Effets.foudre(el); sauts.push(ev); }
  // Combos : ce qui part de l'unité déclenchée, puis un mot par unité
  const declics = {}; for (const ev of evs) if (ev.combo && ev.pos !== "main" && !cache(ev.k, ev.pos)) {
    const q = (k, pos) => document.querySelector(`#table [data-k="${k}"][data-pos="${pos}"]`), a = q(ev.k, ev.pos); if (!a) continue;
    const d = declics[ev.k + "|" + ev.pos] ||= { a, mot: ev.combo, n: 0 }; d.n++; if (ev.vers === undefined || d.n > 3) continue; // au-delà, les traits se confondent
    for (const x of (ev.tous || []).slice(1)) { const c = q(1 - ev.k, x); if (c) Effets.arc(a, c, .05); }
    const b = q(1 - ev.k, ev.vers); if (b) if (ev.combo === "tempete" || ev.combo === "rouage") { Effets.arc(a, b, d.n * .1); sauts.push(ev); } else Effets.ames(a, b);
  }
  Object.values(declics).forEach((d, i) => setTimeout(() => { if (d.a.isConnected) annoncer(d.a, { glas: "Glas", tempete: "Tempête", epaves: "Engloutis", rouage: "Rouage", carnage: "Carnage", revelation: "Révélation" }[d.mot] + (d.n > 1 ? ` ×${d.n}` : ""), "combo " + d.mot); }, 120 + i * 140));
  if (Object.values(declics).some(d => d.mot === "glas" || d.mot === "epaves")) Sons.jouer("divers.glas", .05);
  for (const m of ["rouage", "carnage", "revelation"]) if (Object.values(declics).some(d => d.mot === m)) Sons.jouer("divers." + m, .05);
  if (sauts.length) Sons.jouer("divers.eclair", .05);
  if (evs.some(ev => ev.mort)) Sons.jouer("divers.ruine", .08);
  for (const ev of evs) if (ev.mort) Effets.detruite(document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.pos}"]`), CARTES[ev.mort].f);
  // Masques mis ou tombés, Reflets, cartes volées
  const case_ = ev => document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.pos}"]`), mis = evs.filter(ev => ev.masque || ev.reflet), tombes = evs.filter(ev => ev.visage);
  if (mis.length) Sons.jouer("divers.masque", .05); if (tombes.length) Sons.jouer("divers.visage", .05);
  mis.forEach(ev => { const el = case_(ev); if (el) Effets.masque(el); });
  for (const ev of tombes) { const el = case_(ev); if (!el) continue; Effets.visage(el); if (ev.k === LUI) annoncer(el, CARTES[ev.visage].nom, "visage"); if (!Mouvement.matches) el.querySelector(".u")?.animate([{ transform: "perspective(500px) rotateY(90deg)", filter: "brightness(2)" }, { transform: "none", filter: "none" }], { duration: 420, easing: "ease-out" }); }
  for (const ev of evs) if (ev.trompe) { const el = case_(ev); if (el) annoncer(el, "Trompée !", "visage"); }
  const prise = evs.find(ev => ev.vole || ev.copie); if (prise) { const moi = prise.k === MOI, el = moi ? $("main").lastElementChild : null, bord = $("chef1").querySelector("img,svg").getBoundingClientRect(); el?.scrollIntoView({ block: "nearest", inline: "nearest" }); Pioche.voler({ de: moi ? bord : $("main").getBoundingClientRect(), vers: (el || $("chef1").querySelector("img,svg")).getBoundingClientRect(), armee: s.j[1 - prise.k].f, carte: el, petit: !moi }); }
  const debout = evs.filter(ev => ev.releve || ev.inv);
  if (debout.length) Sons.jouer("divers.releve", .1);
  debout.forEach((ev, i) => setTimeout(() => lever(document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.pos}"]`), ev), i * 260));
  if (s.gagnant !== null) { // le coup fatal se voit, le chef vaincu tombe en grand, puis vient le mot de la fin
    const jt = jeton, gagne = s.gagnant === MOI, k = 1 - s.gagnant, f = s.j[k].f, dire = () => { Effets.fin(gagne); Sons.finale(gagne); annoncerFin(gagne); };
    if (Mouvement.matches) dire(); else setTimeout(async () => { if (jt !== jeton) return; await Chefs.tomber({ armee: f, nom: CHEFS[f].nom, de: $("chef" + k).querySelector("img")?.getBoundingClientRect() }); if (jt === jeton) dire(); }, 750);
  }
  const rico = evs.find(ev => ev.ricochet); if (rico) annoncer($("chef" + rico.k), "Ricochet !", "ricochet");
  const somme = {};
  for (const ev of evs) if (ev.d) { const c = ev.k + "|" + ev.pos; somme[c] = (somme[c] || 0) + ev.d; }
  for (const c in somme) {
    const [q, pos] = c.split("|"), el = document.querySelector(`[data-k="${q}"][data-pos="${pos}"]`); if (!el) continue;
    const f = document.createElement("span"); f.className = "flot" + (somme[c] > 0 ? " soin" : ""); f.textContent = (somme[c] > 0 ? "+" : "−") + Math.abs(somme[c]);
    el.append(f); setTimeout(() => f.remove(), 1000);
  }
}
// Le mot de la fin, en grand. Un clic ailleurs que sur le bouton le referme, pour revoir le terrain
function annoncerFin(gagne) {
  const jt = jeton; setTimeout(() => {
    if (jt !== jeton) return; $("fin-partie").className = gagne ? "gagne" : "perdu"; $("mot-fin").textContent = gagne ? "Victoire" : "Défaite";
    $("texte-fin").textContent = gagne ? `${CHEFS[s.j[LUI].f].nom} est à terre` : `${CHEFS[s.j[MOI].f].nom} est à terre`; $("fin-partie").querySelector("button").textContent = Guide.actif ? "Choisir mon armée" : "Nouvelle partie";
    if (Guide.actif) { Guide.finir(); $("texte-fin").textContent = `Vous connaissez l'essentiel. En partie, ${clavier ? "laissez la souris" : "appuyez longuement"} sur une unité pour comprendre ses chiffres.`; }
    $("fin-partie").hidden = false;
  }, 500);
}
$("fin-partie").addEventListener("click", ev => { $("fin-partie").hidden = true; if (Guide.actif) return quitterGuide(); if (ev.target.closest("button")) $("b-nouvelle").click(); });
addEventListener("keydown", ev => { if (ev.key === "Escape" && !$("fin-partie").hidden) { $("fin-partie").hidden = true; if (Guide.actif) quitterGuide(); } });
// Un mot qui s'affiche un instant sur une case ou un chef
function annoncer(el, texte, cl = "") {
  const b = el.getBoundingClientRect(), m = document.createElement("div"); m.className = "releve-mot " + cl; m.textContent = texte;
  m.style.left = b.left + b.width / 2 + "px"; m.style.top = b.top + b.height / 2 + "px"; document.body.append(m); setTimeout(() => m.remove(), Mouvement.matches ? 1100 : 1500);
}
// Une unité tombée se redresse, ou sort de terre : elle s'efface, puis remonte dans une lueur verte
function lever(el, ev) {
  if (!el) return; Effets.releve(el);
  annoncer(el, ev.releve ? "Relève !" : cache(ev.k, ev.pos) ? "Une unité masquée" : ev.inv === "revenant" ? "Un Revenant se lève" : `Retour : ${CARTES[ev.inv].nom}`);
  if (Mouvement.matches) return;
  const u = el.querySelector(".u"); el.classList.add("se-leve"); setTimeout(() => el.classList.remove("se-leve"), 1500);
  u?.animate(ev.releve ? [{ transform: "none", filter: "none" }, { transform: "translateY(35%) rotate(-3deg) scale(.94)", filter: "grayscale(1) brightness(.15)", offset: .22 }, { transform: "translateY(35%) rotate(-3deg) scale(.94)", filter: "grayscale(1) brightness(.15)", offset: .42 }, { transform: "translateY(-7%) scale(1.04)", filter: "brightness(1.7) sepia(.5) hue-rotate(80deg)", offset: .78 }, { transform: "none", filter: "none" }]
    : [{ transform: "translateY(100%)", filter: "brightness(.1)" }, { transform: "translateY(100%)", filter: "brightness(.1)", offset: .15 }, { transform: "translateY(-6%)", filter: "brightness(1.7) sepia(.5) hue-rotate(80deg)", offset: .75 }, { transform: "none", filter: "none" }], { duration: 1300, easing: "ease-in-out" });
}
async function tourAdverse() {
  const moi = ++jeton; occupe = true; dessiner();
  while (s.cur === LUI && s.gagnant === null) {
    await Entrees.fini(); if (moi !== jeton) return; // il laisse l'effet d'arrivée se terminer
    await attendre(s.ev.some(ev => ev.releve || ev.inv) ? 1500 : 850); if (moi !== jeton) return;
    const x = Guide.adversaire(s) || choisirAction(s);
    if (x.t === "att" && Destin.attaque(x)) { await attendre(650); if (moi !== jeton) return; } // le temps de voir qui va tomber
    const vol = lancerArme(x) || presenter(x);
    if (vol) { await vol; if (moi !== jeton) return; }
    faire(x);
  }
  occupe = false; if (s.cur === MOI && s.gagnant === null && !aPiocher) annoncerTour(); dessiner();
}
// L'arme vole vers sa cible avant que les dégâts s'appliquent
function lancerArme(x) {
  if (x.t === "pouvoir") { // le symbole part de l'image du pouvoir, ou du chef adverse
    const k = s.cur, { f } = s.j[k], arme = CHEFS[f].arme, a = k === MOI ? $("b-pouvoir") : $("chef1"), b = document.querySelector(`#table [data-k="${f === "orage" ? 1 - k : k}"][data-pos="${x.cible}"]`);
    const vol = Visee.tirer(a, b, arme, (p, d) => Effets.trainee(arme, p, d)); if (vol) { Effets.depart(a, arme, Visee.centre(b)[1]); Sons.jouer("divers.prise"); } return vol;
  }
  if (x.t !== "att") return null;
  const k = s.cur, q = (j, pos) => document.querySelector(`#table [data-k="${j}"][data-pos="${pos}"]`), c = CARTES[s.j[k].plateau[x.pos].id], b = q(1 - k, x.cible);
  const a = q(k, x.pos), vol = Visee.tirer(a, b, c.arme, (p, d) => Effets.trainee(c.arme, p, d)), choc = () => Sons.jouer("choc." + c.arme);
  Destin.attaque(x);
  if (a && b) Effets.depart(a, c.arme, Visee.centre(b)[1]);
  Sons.jouer("tir." + c.arme); if (!vol) choc();
  return vol && vol.then(() => { if (b.isConnected) Effets.impact(b, c.f, c.arme); choc(); });
}
// Un ordre, un sort ou une carte de logistique se montre au centre avant d'agir
function presenter(x) {
  const k = s.cur, id = x.t === "carte" ? s.j[k].main[x.i] : null, c = id && CARTES[id];
  if (c?.legende && c.img && !Mouvement.matches) {
    if (depart) { depart.carte?.remove(); depart = null; } // la carte tenue s'efface : sa créature arrive par le bord, puis tombe sur sa case
    if (k === MOI) { sel = null; occupe = true; dessiner(); document.querySelector(`#main [data-i="${x.i}"]`).style.visibility = "hidden"; }
    return Legende.montrer({ id, nom: c.nom, armee: c.f, sous: NOM_ARMEE(c.f), sens: k === MOI ? 1 : -1 });
  }
  if (!c || estUnite(id) || (k === MOI && Mouvement.matches)) return null;
  const source = k === MOI ? document.querySelector(`#main [data-i="${x.i}"]`) : $("chef" + k), b = source.getBoundingClientRect(), sur = x.cible === undefined || c.cible === "case" ? null : [c.cible === "allie" ? k : 1 - k, x.cible];
  let de = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; if (depart) { de = depart; depart.carte?.remove(); depart = null; }
  if (k === MOI) { sel = null; occupe = true; dessiner(); document.querySelector(`#main [data-i="${x.i}"]`).style.visibility = "hidden"; }
  if (sur) document.querySelector(`#table [data-k="${sur[0]}"][data-pos="${sur[1]}"]`)?.classList.add("vise-sort");
  Sons.jouer("divers.prise");
  return Scene.montrer({ armee: c.f, nom: c.nom, type: NOMS[c.type], cout: c.c, txt: c.txt, src: c.img ? `images/carte/${id}.jpg` : silhouette(EFFETS[c.type]), dessin: !c.img, de, pause: k === MOI ? 600 : 1300, legende: `${k === MOI ? "Vous jouez" : "L'adversaire joue"} ${c.nom}` + (sur ? " sur " + (cache(...sur) ? "une unité masquée" : CARTES[s.j[sur[0]].plateau[sur[1]].id].nom) : "") });
}
function agir(x) {
  Entrees.finir();
  if (aPiocher) piocherCarte();
  const vol = lancerArme(x) || presenter(x), q = jeton; if (!vol) return conclure(x);
  occupe = true; $("b-fin").disabled = true;
  vol.then(() => { if (q !== jeton) return; occupe = false; conclure(x); });
}
// La pioche est automatique : dès que la main est au joueur et que rien ne recouvre le terrain
function piocheAuto() { if (aPiocher && s && !occupe && s.cur === MOI && s.gagnant === null && !document.querySelector("dialog[open]")) piocherCarte(); }
const annoncerTour = (carte = null) => Pioche.annoncer({ de: $("deck").getBoundingClientRect(), carte, armee: s.j[MOI].f, texte: "Votre tour", sous: `Tour ${s.j[MOI].tours}` });
// Montre la carte piochée au début du tour : elle sort du deck, passe au milieu de l'écran et rejoint la main
function piocherCarte() {
  if (!aPiocher || !s || s.cur !== MOI) return false;
  aPiocher = 0; Guide.apres({ t: "pioche" }); sauver(); const c = sel; dessiner(); sel = c; const el = $("main").lastElementChild; if (!el) return true;
  el.scrollIntoView({ block: "nearest", inline: "nearest" }); Sons.jouer("divers.pioche");
  annoncerTour(el); return true;
}
// Ce que le joueur peut encore faire d'utile ce tour-ci, hors déplacements
function oublis() {
  const a = actions(s), p = s.j[MOI], n = l => new Set(l).size, r = [];
  const att = n(a.filter(x => x.t === "att").map(x => x.pos)), cartes = n(a.filter(x => x.t === "carte" && p.main[x.i] !== "offrande").map(x => x.i));
  if (att) r.push(`${att} unité${att > 1 ? "s peuvent" : " peut"} encore attaquer`);
  if (cartes) r.push(`${cartes} carte${cartes > 1 ? "s sont jouables" : " est jouable"}`);
  if (a.some(x => x.t === "pouvoir")) r.push("le pouvoir de votre chef est disponible");
  return r;
}
const CLE_ALERTE = "anokh-alerte"; let alerte = true; try { alerte = localStorage.getItem(CLE_ALERTE) !== "non"; } catch {}
function reglerAlerte(oui) { alerte = oui; $("v-alerte").checked = oui; $("v-alerte").nextElementSibling.textContent = oui ? "Activée" : "Coupée"; try { localStorage.setItem(CLE_ALERTE, oui ? "oui" : "non"); } catch {} }
function finirTour() {
  if (occupe || s.cur !== MOI || s.gagnant !== null) return;
  if (!Guide.permet(s, { t: "fin" })) return Guide.rappeler();
  piocherCarte(); sel = null; const o = alerte ? oublis() : [];
  if (!o.length) return agir({ t: "fin" });
  dessiner(); $("oublis").innerHTML = o.map(t => `<li>${t[0].toUpperCase() + t.slice(1)}.</li>`).join(""); $("v-taire").checked = false; $("d-fin").returnValue = ""; $("d-fin").showModal(); $("b-finir").focus();
}
$("d-fin").addEventListener("close", () => { if ($("d-fin").returnValue !== "oui") return; if ($("v-taire").checked) reglerAlerte(false); if (!occupe && s.cur === MOI) agir({ t: "fin" }); });
function conclure(x) { faire(x); if (s.cur === LUI && s.gagnant === null) tourAdverse(); }

// Un ordre ou un sort lâché sur le terrain se dissipe
function partir(el) { el.animate([{ opacity: 1 }, { opacity: 0, filter: "brightness(2)" }], { duration: 260, fill: "both" }); setTimeout(() => el.remove(), 260); }
// Une carte montrée hors d'une partie, sur l'écran « Mes decks »
const carteFixe = id => { const c = CARTES[id]; return `<button type="button" class="carte ${c.f} illustree ${c.img ? "" : "sans"}" data-id="${id}" aria-label="${c.nom}, coût ${c.c}, agrandir"><span class="art">${dessin(id).replace("<img ", '<img loading="lazy" ')}</span><span class="cout">${c.c}</span>${estUnite(id) ? depuis(c.type) : `<span class="depuis genre-carte">${NOMS[c.type]}</span>`}<span class="t"><b>${c.nom}</b><span class="court">${resume(c) || (c.type === "veh" ? "" : NOMS[c.type])}${c.type === "veh" ? `${c.txt ? " · " : ""}<em class="regle">Ricochet</em>` : ""}</span></span>${estUnite(id) ? `<span class="st">${insigne("att", c.a)}${portee(c.po)}${insigne("pv", c.pv)}</span>` : ""}</button>`; };
Decks.brancher({ carte: carteFixe, agrandir: id => agrandir(id) });
// Une vraie grande carte : cadre de l'armée, coût, nom, illustration, genre, effets et insignes
function agrandir(id) {
  const c = fiche(id); if (!c) return;
  const f = c.f || id.slice(5), u = c.type && estUnite(id), rond = (x, mot) => `<span class="rond">${x}<small>${mot}</small></span>`, tableau = c.img ? `<div class="tableau" data-r="${fichier(id)}">${image(fichier(id), c.nom)}</div>` : `<div class="tableau sans-image ${f}">${c.type ? dessin(id) : PORTRAITS[f]}</div>`;
  $("grande").className = `${f} ${c.type ? "" : "de-chef"}`;
  $("grande").innerHTML = `<div class="papier"><header>${c.type ? `<span class="cout" role="img" aria-label="Coût ${c.c}">${c.c}</span>` : ""}<h2 id="titre-image">${c.nom}</h2></header>${tableau}<p class="ruban"><b>${c.type ? NOMS[c.type] : "Chef"}</b><span>${NOM_ARMEE(f)}</span></p><div id="texte-image">${c.type ? Bulles.lieu(id) + blocs(c) : `<span class="bloc"><b class="mot">Pouvoir</b><span>Pour ${COUT_POUVOIR} ravitaillements, une fois par tour : <b>${c.pouvoir.replace(/^./, l => l.toLowerCase())}</b>.</span></span>`}</div>${u ? `<footer>${rond(insigne("att", c.a), "Attaque")}${rond(portee(c.po), "Portée")}${rond(insigne("pv", c.pv), "PV")}</footer>` : c.type ? "" : `<footer>${rond(insigne("pv", PV_CHEF), "PV")}</footer>`}</div>`;
  $("b-fermer").textContent = Decks.ouvert() ? "Retour au deck" : "Retour au jeu"; if (!$("d-image").open) $("d-image").showModal(); $("d-image").scrollTop = 0;
  const t = $("grande").querySelector(".tableau"); if (c.img) { if (!c.type) Chefs.blesser(t, f); Relief.bercer(t); }
}
$("d-image").addEventListener("click", ev => { if (!ev.target.closest("#grande,button")) $("d-image").close(); }); // un clic à côté de la carte la repose
$("journal").addEventListener("click", ev => { const b = ev.target.closest(".lien-carte"); if (b) agrandir(b.dataset.id); });
$("table").addEventListener("click", ev => { const el = ev.target.closest("[data-pos]"); if (el && !glisse.fini()) toucher(el); });
// Poser une unité sur une case occupée renvoie l'ancienne en main : on le demande d'abord, pour qu'un clic de travers ne coûte rien
let remplacer = null, demande = null;
function demanderRemplacement(i, pos) {
  const v = s.j[MOI].plateau[pos], u = CARTES[v.id], c = CARTES[s.j[MOI].main[i]]; demande = { i, pos, jeton };
  $("titre-remplacer").textContent = `Remplacer ${u.nom} ?`;
  $("texte-remplacer").textContent = estJeton(v) ? `${c.nom} prendra sa place. ${v.reflet ? "Le Reflet" : u.nom} disparaîtra.` : `${c.nom} prendra sa place. ${u.nom} reviendra dans votre main ; la rejouer coûtera ${u.c} ravitaillement${u.c > 1 ? "s" : ""}.`;
  sel = { t: "carte", i }; dessiner(); $("d-remplacer").returnValue = ""; $("d-remplacer").showModal(); $("b-garder").focus();
}
$("d-remplacer").addEventListener("close", () => {
  const d = demande; demande = null; if (!d || d.jeton !== jeton || occupe || s.cur !== MOI) return;
  if ($("d-remplacer").returnValue !== "oui") return; // la carte reste choisie, il suffit de désigner une autre case
  sel = { t: "carte", i: d.i }; remplacer = d.pos; toucher(document.querySelector(`#table [data-k="0"][data-pos="${d.pos}"]`)); remplacer = null;
});
function toucher(el) {
  if (el.dataset.pos === "chef" && !sel) { const f = s.j[+el.dataset.k].f; agrandir("chef-" + f); return; }
  if (occupe) return;
  const k = +el.dataset.k, pos = el.dataset.pos === "chef" ? "chef" : +el.dataset.pos, opts = options();
  if (sel && opts.length && classe(k, pos, opts)) {
    if (sel.t === "carte" && sel.pos === undefined && k === MOI && opts[0].pos !== undefined) {
      const ici = opts.filter(x => x.pos === pos);
      if (s.j[MOI].plateau[pos] && remplacer !== pos) return demanderRemplacement(sel.i, pos);
      remplacer = null;
      if (ici[0].cible === undefined) return agir(ici[0]);
      sel.pos = pos; return dessiner();
    }
    const x = opts.find(x => x.t === "man" ? k === MOI && (x.a === pos || x.b === pos) : x.cible === pos);
    if (x) return agir(x);
  }
  if (sel?.t === "unite" && k === LUI && (pos === "chef" || s.j[k].plateau[pos]) && sel.sur !== pos) { sel = { ...sel, refus: refus(sel.pos, pos), sur: pos }; return dessiner(); } // un second clic décrit l'ennemi
  if (pos === "chef" || !s.j[k].plateau[pos] || (sel?.t === "unite" && sel.pos === pos && k === MOI)) sel = null;
  else sel = k === MOI && s.cur === MOI ? { t: "unite", pos } : { t: "voir", k, pos };
  dessiner();
}

// L'arme de l'unité choisie suit le pointeur. Au doigt, ou hors du terrain ennemi, elle montre la première cible.
const pointeur = { x: 0, y: 0, type: "mouse", tenu: false };
function viser() {
  if (sel?.t === "pouvoir") { viserPouvoir(); return Destin.montrer(); }
  const cible = viserArme(); if (!occupe) Destin.montrer(cible);
}
// Le symbole du pouvoir suit le pointeur, comme l'arme d'une unité
function viserPouvoir() {
  if (!options().length) return Visee.cacher();
  const sous = document.elementFromPoint(pointeur.x, pointeur.y), arme = CHEFS[s.j[MOI].f].arme, a = Visee.centre($("b-pouvoir")), ami = s.j[MOI].f === "orage" ? "" : " ami", suivi = pointeur.type !== "touch" || pointeur.tenu;
  const sur = suivi && sous?.closest("#table .viser,#table .poser"); if (sur) return Visee.montrer(a, Visee.centre(sur), arme, "cible" + ami);
  if (suivi && sous?.closest("#table") && !sous.closest(".barre-chef")) return Visee.montrer(a, [pointeur.x, pointeur.y], arme, "libre");
  const c = document.querySelector("#table .viser,#table .poser"); if (c) Visee.montrer(a, Visee.centre(c), arme, "attente" + ami); else Visee.cacher();
}
// Rend la cible visée : une position, "chef", null si aucune n'est encore précise, ou undefined si rien n'est visé
function viserArme() {
  const u = sel?.t === "unite" && !occupe && s.cur === MOI && s.gagnant === null && s.j[MOI].plateau[sel.pos];
  if (!u || !peutViser(sel.pos)) return void Visee.cacher();
  const de = document.querySelector(`.case[data-k="0"][data-pos="${sel.pos}"]`), sous = document.elementFromPoint(pointeur.x, pointeur.y), suivi = pointeur.type !== "touch" || pointeur.tenu;
  const camp = sous?.closest("#camp0"), survole = sous?.closest("[data-pos]"), arme = CARTES[u.id].arme, a = Visee.centre(de);
  if (suivi && camp && (pointeur.tenu || survole?.classList.contains("bouger"))) return void Visee.cacher();
  if (suivi && survole?.classList.contains("viser")) { Visee.montrer(a, Visee.centre(survole), arme, "cible"); return survole.dataset.pos === "chef" ? "chef" : +survole.dataset.pos; }
  if (suivi && !camp && sous?.closest("#table") && !sous.closest("#chef0")) { Visee.montrer(a, [pointeur.x, pointeur.y], arme, "libre"); return null; }
  const c = document.querySelector("#table .viser"); if (c) Visee.montrer(a, Visee.centre(c), arme, "attente"); else Visee.cacher();
  return null;
}
// Tête de mort sur ce que l'attaque détruirait, PV restants sur le reste. Cible précise : le résultat complet. Sinon : le sort de chaque cible possible,
// et celui de l'attaquant s'il est le même partout ; quand il varie, les cibles dangereuses portent « Riposte mortelle ».
const Destin = (() => {
  let cle = null;
  const MOT = { inconnu: "?", releve: "Se relève", riposte: "Riposte mortelle" };
  const poser = (k, pos, genre, pv) => {
    const el = document.querySelector(`#table [data-k="${k}"][data-pos="${pos}"]`); if (!el || el.querySelector(".destin." + genre)) return;
    el.insertAdjacentHTML("beforeend", genre === "mort" ? '<span class="destin mort"><svg aria-hidden="true"><use href="#crane"/></svg></span>' : genre === "reste" ? `<span class="destin reste"><small>reste</small><b>${pv}</b></span>` : `<span class="destin ${genre}">${MOT[genre]}</span>`);
  };
  const effacer = () => { document.querySelectorAll("#table .destin").forEach(e => e.remove()); };
  // Un combat contre une unité masquée ne dévoile rien d'avance : ni son sort, ni sa riposte
  const deviner = x => {
    const l = prevoir(s, x), k = s.cur, voit = l.filter(d => d.pos === "chef" || !cache(d.k, d.pos)); if (x.cible === "chef" || !cache(1 - k, x.cible)) return voit;
    const u = s.j[k].plateau[x.pos], sur = u.masque || typeDe(u) === "art"; // pas de riposte : le sort de l'attaquant est connu
    return [{ k: 1 - k, pos: x.cible, genre: "inconnu" }, ...(sur ? voit.filter(d => d.k === k && d.pos === x.pos) : [{ k, pos: x.pos, genre: "inconnu" }])];
  };
  const tout = l => l.forEach(d => poser(d.k, d.pos, d.genre, d.pv));
  function montrer(cible) {
    const c = cible === undefined ? "" : [sel.pos, cible].join(); if (c === cle) return; cle = c; effacer(); if (!c) return;
    const k = s.cur, moi = sel.pos, l = ciblesDe(s, moi).filter(x => Guide.permet(s, { t: "att", pos: moi, cible: x })), de = x => deviner({ t: "att", pos: moi, cible: x });
    if (cible !== null || l.length === 1) return tout(de(cible ?? l[0]));
    const sorts = l.map(x => ({ x, d: de(x) })), mien = d => d.find(e => e.k === k && e.pos === moi), id = d => `${mien(d)?.genre} ${mien(d)?.pv}`;
    for (const { x, d } of sorts) tout(d.filter(e => e.k !== k && e.pos === x));
    if (sorts.every(o => id(o.d) === id(sorts[0].d))) tout([mien(sorts[0].d)].filter(Boolean));
    else for (const { x, d } of sorts) if (mien(d)?.genre === "mort") poser(1 - k, x, "riposte");
  }
  return { montrer, attaque: x => { const c = "att" + [x.pos, x.cible]; if (c === cle) return false; cle = c; effacer(); const l = deviner(x); tout(l); return l.some(d => !["reste", "inconnu"].includes(d.genre)); }, oublier: () => { cle = null; } };
})();
for (const t of ["pointermove", "pointerdown"]) addEventListener(t, ev => { pointeur.x = ev.clientX; pointeur.y = ev.clientY; pointeur.type = ev.pointerType; if ((sel?.t === "unite" || sel?.t === "pouvoir") && !pointeur.tenu) viser(); }, true);
for (const t of ["scroll", "resize"]) addEventListener(t, () => { if (sel?.t === "unite" || sel?.t === "pouvoir") viser(); }, { passive: true });

// Glisser-déposer : une carte vers le terrain, ou une unité vers sa cible ou une case voisine.
// Le dessin n'est pas refait pendant le geste, sinon l'élément tenu disparaîtrait sous le doigt.
const glisse = (() => {
  let d = null, stop = 0, carteLachee = false;
  const sous = ev => document.elementFromPoint(ev.clientX, ev.clientY);
  const cible = ev => { const el = sous(ev)?.closest("[data-pos]"); 
    if (el) return classe(+el.dataset.k, el.dataset.pos === "chef" ? "chef" : +el.dataset.pos, options()) ? el : null;
    if (d?.choix.t !== "carte" && !carteLachee) return null;
    let m = null, min = 56; // carte lâchée entre deux cases : la plus proche l'attire
    document.querySelectorAll("#table .poser, #table .viser").forEach(c => { const b = c.getBoundingClientRect(), e = Math.hypot(Math.max(b.left - ev.clientX, 0, ev.clientX - b.right), Math.max(b.top - ev.clientY, 0, ev.clientY - b.bottom)); if (e < min) { min = e; m = c; } });
    return m; };
  const libre = () => { const o = options(); return o.length && o[0].pos === undefined && o[0].cible === undefined && o[0].t === "carte"; };
  // La carte pend sous le pointeur : elle traîne un peu et se balance selon la vitesse
  function balancer(t) {
    if (!d?.fantome) return;
    const dt = Math.min(.04, Math.max(.001, (t - d.t) / 1000)), k = 1 - Math.exp(-dt * 24), ax = d.px, ay = d.py; d.t = t;
    d.px += (d.tx - d.px) * k; d.py += (d.ty - d.py) * k;
    const penche = Math.max(-20, Math.min(20, (d.px - ax) / dt * .02));
    d.vr += ((penche - d.rot) * 170 - d.vr * 13) * dt; d.rot += d.vr * dt;
    d.fantome.style.transform = `translate(${d.px}px,${d.py}px) rotate(${d.rot}deg)${Relief.porter(d.fantome, (d.px - ax) / dt, (d.py - ay) / dt)} scale(1.07)`;
    d.image = requestAnimationFrame(balancer);
  }
  function marquer() {
    const o = options();
    document.querySelectorAll("#table [data-pos]").forEach(el => { const c = classe(+el.dataset.k, el.dataset.pos === "chef" ? "chef" : +el.dataset.pos, o); el.classList.remove("poser", "utile", "inerte", "viser", "bouger", "choisi"); if (c) el.classList.add(...c.split(" ")); });
    $("table").classList.toggle("depot", !!libre());
    informer(o, []); viser(); Guide.suivre({ s, sel, occupe, aPiocher });
  }
  function finir(ev, annule) {
    if (!d) return;
    const g = d; d = null; pointeur.tenu = false; if (g.refus) stop = performance.now(); if (!g.fantome) return;
    stop = performance.now(); cancelAnimationFrame(g.image); $("table").classList.remove("depot"); document.body.classList.remove("glisse");
    if (g.jeton !== jeton || occupe) { g.fantome.remove(); sel = null; return dessiner(); }
    carteLachee = g.choix.t === "carte"; const el = annule ? null : cible(ev); carteLachee = false;
    const r = g.fantome.getBoundingClientRect(), suite = el || (!annule && libre() && sous(ev)?.closest("#table"));
    if (suite && g.choix.t === "carte" && Largage.actif()) depart = { x: r.left + r.width / 2, y: r.top + r.height / 2, rot: g.rot, carte: g.fantome }; else g.fantome.remove();
    if (el) { toucher(el); if (depart) { depart.carte.remove(); depart = null; } return; } // sinon le joueur doit encore choisir une cible
    if (suite) return agir(options()[0]);
    const rate = !annule && g.choix.t === "unite" && sous(ev)?.closest('#table [data-k="1"]'), p = rate && (rate.dataset.pos === "chef" ? "chef" : +rate.dataset.pos);
    if (rate && (p === "chef" || s.j[LUI].plateau[p])) { sel = { ...g.choix, refus: refus(g.choix.pos, p), sur: p }; return dessiner(); }
    sel = null; dessiner();
  }
  addEventListener("pointerdown", ev => {
    if (ev.button || occupe || s.cur !== MOI || s.gagnant !== null || !ev.isPrimary) return;
    const c = ev.target.closest(".carte"), u = ev.target.closest('.case.plein[data-k="0"]'), pv = ev.target.closest("#b-pouvoir");
    if (!c && !u && !pv) return;
    d = { x: ev.clientX, y: ev.clientY, el: c || u || pv, tactile: ev.pointerType === "touch", choix: c ? { t: "carte", i: +c.dataset.i } : pv ? { t: "pouvoir" } : { t: "unite", pos: +u.dataset.pos }, jeton };
  });
  addEventListener("pointermove", ev => {
    if (!d || d.refus) return;
    if (!d.fantome) {
      if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 8) return;
      const avant = sel; sel = d.choix;
      if (!options().length) { if (d.choix.t === "pouvoir") { d.refus = true; sel = { t: "pouvoir", refus: empechementPouvoir() }; return dessiner(); } sel = avant; d = null; return; } // pouvoir indisponible : on dit pourquoi
      const r = d.el.getBoundingClientRect(); d.dx = d.x - r.left; d.dy = d.y - r.top;
      d.fantome = d.el.cloneNode(true); d.fantome.querySelectorAll(".destin").forEach(e => e.remove()); d.fantome.removeAttribute("data-pos"); d.fantome.removeAttribute("data-i"); d.fantome.classList.add("fantome"); d.fantome.style.width = r.width + "px"; d.fantome.style.height = r.height + "px";
      if (d.choix.t === "pouvoir") { d.fantome.removeAttribute("id"); d.fantome.style.display = "none"; d.el.classList.add("choisi"); } else d.el.classList.add("tenue"); // le pouvoir reste en place : seul son symbole bouge
      Sons.jouer("divers.prise"); document.body.append(d.fantome); document.body.classList.add("glisse"); pointeur.tenu = true; marquer();
    }
    d.tx = ev.clientX - d.dx; d.ty = ev.clientY - d.dy - (d.tactile ? 40 : 0);
    if (!Largage.actif()) d.fantome.style.transform = `translate(${d.tx}px,${d.ty}px) rotate(-2deg)`;
    else if (!d.image) { d.px = d.tx; d.py = d.ty; d.rot = d.vr = 0; d.t = performance.now(); balancer(d.t); }
    // Hors de son camp, une unité qui peut attaquer devient son arme ; dans son camp, elle se déplace
    if (d.choix.t === "unite") { const arme = peutViser(d.choix.pos) && !sous(ev)?.closest("#camp0"); d.fantome.style.visibility = arme ? "hidden" : ""; d.el.classList.toggle("tenue", !arme); viser(); }
    if (d.choix.t === "pouvoir") viser();
    const el = cible(ev);
    document.querySelectorAll(".survol").forEach(e => e !== el && e.classList.remove("survol")); el?.classList.add("survol");
  });
  addEventListener("pointerup", ev => finir(ev, false));
  addEventListener("pointercancel", ev => finir(ev, true));
  addEventListener("dragstart", ev => ev.preventDefault());
  return { fini: () => performance.now() - stop < 60, enCours: () => !!d?.fantome, annuler: () => { if (d && !d.fantome) d = null; } };
})();
// Infobulles : survol à la souris, appui long au doigt (l'unité entière), Tab au clavier
const Bulle = (() => {
  const boite = $("bulle"); let cle = null, attente = 0, appui = 0, tenu = false, px = 0, py = 0;
  const cacher = () => { clearTimeout(attente); clearTimeout(appui); cle = null; boite.hidden = true; };
  function montrer(html, r) {
    if (!html) return cacher();
    boite.innerHTML = html; boite.hidden = false; const b = boite.getBoundingClientRect(), m = 8;
    boite.style.left = Math.max(m, Math.min(innerWidth - b.width - m, r.left + r.width / 2 - b.width / 2)) + "px";
    boite.style.top = (r.top - b.height - m >= m ? r.top - b.height - m : r.bottom + m + b.height <= innerHeight - m ? r.bottom + m : Math.max(m, innerHeight - b.height - m)) + "px";
  }
  const unite = el => { const c = el?.closest?.(".case.plein"); return c && { k: +c.dataset.k, pos: +c.dataset.pos, el: c }; };
  const deCarte = el => { const c = el?.closest?.("#main .carte"); return c && { id: s.j[MOI].main[+c.dataset.i], el: c }; };
  const lienSous = (x, y) => [...document.querySelectorAll("#table .lien")].find(l => { const r = l.getBoundingClientRect(); return x > r.left - 7 && x < r.right + 7 && y > r.top - 5 && y < r.bottom + 5; });
  // Ce qui est sous la souris : { cle, html, r }
  function sujet(ev) {
    const l = ev.target.closest?.("#table") && lienSous(ev.clientX, ev.clientY);
    if (l) { const [k, a, b] = l.dataset.lien.split(",").map(Number); return { cle: "lien" + l.dataset.lien, html: () => Bulles.html(Bulles.lien(s, k, a, b)), el: l }; }
    const q = ev.target.closest?.("[data-q]"), u = unite(q); if (u && q) return { cle: u.k + "|" + u.pos + q.dataset.q, html: () => Bulles.html(Bulles[q.dataset.q](s, u.k, u.pos)), el: q };
    if (u && cache(u.k, u.pos)) return null; const v = unite(ev.target); if (v && cache(v.k, v.pos)) return { cle: "masque" + v.pos, html: () => `<h4>Unité masquée</h4><p>${SOUS_MASQUE}</p>`, el: v.el };
    const t = q || ev.target.closest?.("#main .carte"), c = deCarte(t); return c && { cle: "main" + c.el.dataset.i + (q?.dataset.q || "mots"), html: () => (q ? "" : `<h3>${CARTES[c.id].nom}</h3>`) + Bulles.html(Bulles.carte(c.id, q?.dataset.q)), el: q || c.el };
  }
  function entiere(el) { // l'unité ou la carte au complet
    const u = unite(el), c = deCarte(el), nom = x => `<h3>${CARTES[x].nom}</h3>`;
    if (u && cache(u.k, u.pos)) return montrer(`<h3>Unité masquée</h3><p>${SOUS_MASQUE}</p>`, u.el.getBoundingClientRect());
    if (u) {
      const id = s.j[u.k].plateau[u.pos].id, liens = [...document.querySelectorAll("#table .lien")].map(l => l.dataset.lien.split(",").map(Number)).filter(([k, a, b]) => k === u.k && (a === u.pos || b === u.pos) && Bulles.lien(s, k, a, b).gagne !== u.pos); // ce que l'unité gagne est déjà dans ses chiffres : reste ce qu'elle donne
      return montrer(nom(id) + ["att", "po", "pv"].map(q => Bulles.html(Bulles[q](s, u.k, u.pos))).join("") + liens.map(([k, a, b]) => Bulles.html({ ...Bulles.lien(s, k, a, b), titre: "" }).replace(" Le lien dure tant que les deux unités restent côte à côte.", "").replace("<p>", `<p class="un-lien">Lien avec ${CARTES[s.j[k].plateau[a === u.pos ? b : a].id].nom}. `)).join(""), u.el.getBoundingClientRect());
    }
    if (c) montrer(nom(c.id) + Bulles.fiche(c.id), c.el.getBoundingClientRect());
  }
  addEventListener("pointermove", ev => {
    if (ev.pointerType === "touch") { if (Math.hypot(ev.clientX - px, ev.clientY - py) > 8) { clearTimeout(appui); } return; }
    if (glisse.enCours() || ev.buttons) return cle !== null || !boite.hidden ? cacher() : undefined;
    const x = sujet(ev); if (!x) { if (cle !== null) cacher(); return; }
    if (x.cle === cle) return; const vite = !boite.hidden; clearTimeout(attente); if (ev.target.closest(".viser")) boite.hidden = true; cle = x.cle;
    attente = setTimeout(() => { if (cle === x.cle && x.el.isConnected) montrer(x.html(), x.el.getBoundingClientRect()); }, ev.target.closest(".viser") ? 1100 : vite ? 40 : 220); // sur une cible, le résultat du combat passe d'abord
  });
  addEventListener("pointerdown", ev => {
    cacher(); tenu = false; px = ev.clientX; py = ev.clientY; if (ev.pointerType !== "touch" || !ev.isPrimary) return;
    const el = ev.target.closest?.(".case.plein,#main .carte"); if (!el || occupe) return;
    appui = setTimeout(() => { if (glisse.enCours() || !el.isConnected) return; tenu = true; glisse.annuler(); entiere(el); navigator.vibrate?.(12); }, 420);
  }, true);
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => clearTimeout(appui));
  addEventListener("click", ev => { if (tenu) { tenu = false; ev.preventDefault(); ev.stopPropagation(); } }, true); // le doigt levé après l'appui long ne joue rien
  addEventListener("contextmenu", ev => { if (tenu || ev.target.closest?.("#table,#main,#b-pouvoir")) ev.preventDefault(); });
  document.documentElement.addEventListener("pointerleave", ev => { if (ev.pointerType !== "touch") cacher(); }); addEventListener("scroll", () => { if (!boite.hidden) cacher(); }, true);
  addEventListener("focusin", ev => { if (parTab) entiere(ev.target); }); addEventListener("focusout", () => { if (parTab) cacher(); });
  return { cacher };
})();
$("main").addEventListener("click", ev => {
  const el = ev.target.closest("[data-i]"); if (!el || occupe || glisse.fini()) return;
  const i = +el.dataset.i;
  if (sel?.t === "carte" && sel.i === i) { const o = options(); if (o.length && o[0].pos === undefined && o[0].cible === undefined) return agir(o[0]); sel = null; }
  else sel = { t: "carte", i };
  dessiner();
});
$("info").addEventListener("click", ev => {
  const b = ev.target.closest("#b-image");
  if (b) return agrandir(b.dataset.id);
});
$("b-pouvoir").addEventListener("click", () => { if (occupe || glisse.fini()) return; const non = empechementPouvoir(); sel = sel?.t === "pouvoir" ? null : { t: "pouvoir", refus: non }; dessiner(); });
$("b-fin").addEventListener("click", finirTour);
// Espace : finir le tour. Seul un bouton choisi avec Tab garde son usage normal.
// Une fenêtre qui se ferme rend le focus au bouton qui l'a ouverte : on le lui retire, sinon Espace la rouvrirait.
let parTab = false;
addEventListener("keydown", ev => { if (ev.key === "Tab") parTab = true; }, true);
addEventListener("pointerdown", () => { parTab = false; }, true);
document.addEventListener("close", ev => { if (ev.target.matches?.("dialog")) { parTab = false; if (!document.querySelector("dialog[open]")) document.activeElement?.blur(); setTimeout(piocheAuto); } }, true);
for (const t of ["keydown", "keyup"]) addEventListener(t, ev => {
  if (ev.key !== " " || document.querySelector("dialog[open]") || ev.target.matches?.("input") || (parTab && ev.target.matches?.("button:not(#b-fin,#deck)"))) return;
  ev.preventDefault(); if (t === "keyup" || ev.repeat || occupe || s.cur !== MOI) return;
  finirTour();
});
$("main").addEventListener("pointerover", ev => { const c = ev.target.closest(".carte"), i = c && ev.pointerType === "mouse" ? +c.dataset.i : null; if (i !== survolee) { survolee = i; if (!sel) eclairer(); } });
$("main").addEventListener("pointerleave", () => { if (survolee !== null) { survolee = null; if (!sel) eclairer(); } });
addEventListener("pointermove", ev => { if (sel?.t !== "carte" || sel.pos !== undefined) { surCase = undefined; return; } const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("#camp0 .case"), q = c ? +c.dataset.pos : undefined; if (q !== surCase) { surCase = q; eclairer(); } });
$("v-alerte").addEventListener("change", ev => reglerAlerte(ev.target.checked)); reglerAlerte(alerte);
addEventListener("keydown", ev => { if (ev.key === "Escape" && sel) { sel = null; dessiner(); } });
$("b-son").addEventListener("click", () => $("d-son").showModal());
for (const q of ["musique", "effets"]) {
  const c = $("v-" + q), o = c.nextElementSibling, dire = () => { o.textContent = +c.value ? c.value + " %" : "Coupé"; };
  c.value = Sons.vol[q]; dire(); c.addEventListener("input", () => { Sons.volume(q, +c.value); dire(); });
  if (q === "effets") c.addEventListener("change", () => Sons.jouer("choc.epee"));
}
// Effets visuels : réglage, et proposition quand l'appareil les coupe de lui-même
const direAnim = () => { const non = Mouvement.matches; $("v-anim").checked = !non; $("v-anim").nextElementSibling.textContent = non ? "Coupés" : "Activés"; $("avis-effets").hidden = !Mouvement.aProposer; $("v-leger").checked = Mouvement.leger; $("v-leger").disabled = non; $("v-leger").nextElementSibling.textContent = Mouvement.leger ? "Oui" : "Non"; };
const essaiEffet = () => { if (!Mouvement.matches) { Effets.impact($("no-mans-land"), "pacte", "obus"); Sons.jouer("choc.obus"); } };
let animAvant = true;
$("v-anim").addEventListener("change", ev => Mouvement.choisir(ev.target.checked));
$("v-leger").addEventListener("change", ev => Mouvement.alleger(ev.target.checked));
$("b-anim-oui").addEventListener("click", () => { Mouvement.choisir(true); essaiEffet(); });
$("b-anim-non").addEventListener("click", () => Mouvement.choisir(false));
$("b-son").addEventListener("click", () => { animAvant = !Mouvement.matches; });
for (const b of ["b-son-accueil", "b-son-jeu"]) $(b).addEventListener("click", () => $("b-son").click());
$("d-son").addEventListener("close", () => { if (!animAvant) essaiEffet(); }); // on vient de les activer : une explosion le montre
addEventListener("mouvement", direAnim); direAnim();
// Plateau horizontal : menu et journal dans un tiroir
const tiroir = oui => { $("tiroir").classList.toggle("ouvert", oui); $("b-journal").setAttribute("aria-expanded", oui); };
$("b-journal").addEventListener("click", () => tiroir(!$("tiroir").classList.contains("ouvert")));
$("tiroir").addEventListener("click", ev => { if (ev.target.closest("header button")) tiroir(false); });
addEventListener("pointerdown", ev => { if (!ev.target.closest("#tiroir,#b-journal,dialog")) tiroir(false); }, true);
addEventListener("keydown", ev => { if (ev.key === "Escape") tiroir(false); }, true);
$("b-regles").addEventListener("click", () => $("d-regles").showModal());
$("b-nouvelle").addEventListener("click", () => Accueil.ouvrir("jeu", s.j[MOI].f));
$("b-regles-accueil").addEventListener("click", () => $("d-regles").showModal());
$("d-nouvelle").addEventListener("close", () => {
  const mode = $("d-nouvelle").dataset.mode; Accueil.quitter(); if ($("d-nouvelle").returnValue === "guide") return lancerGuide();
  if ($("d-nouvelle").returnValue !== "oui" && mode !== "debut") { if (mode === "reprise") reprendre(); return; }
  const v = n => document.querySelector(`input[name=${n}]:checked`).value;
  lancer(v("armee"), +v("n"), v("contre"));
});
function lancer(f, n, contre = "hasard") { // au hasard : une des autres armées
  const autres = Object.keys(CHEFS).filter(a => a !== f), adv = CHEFS[contre] ? contre : autres[Math.random() * autres.length | 0];
  Guide.arreter(); vider();
  const mien = Decks.pour(f); s = nouvellePartie(f, adv, n, Math.random() < 0.5 ? 0 : 1, [mien?.cartes]);
  noter(s.cur === MOI ? `Vous commencez contre ${CHEFS[adv].nom}` : `${CHEFS[adv].nom} commence`, 1); if (mien) noter(`Votre deck : ${mien.nom.replace(/[&<>]/g, "")}`);
  aPiocher = s.cur === MOI ? 1 : 0; sauver(); ouvrir();
}
function vider() { jeton++; Entrees.vider(); occupe = false; sel = null; depart = null; Largage.enAir.clear(); Pioche.vider(); Sons.finVictoire(); Scene.vider(); Legende.vider(); Chefs.vider(); $("fin-partie").hidden = true; journal = []; }
// La partie guidée ne s'enregistre pas : une vraie partie en cours attend intacte, et on la retrouve en sortant
function lancerGuide() {
  vider(); s = Guide.preparer(); aPiocher = 1; noter(`Partie guidée contre ${CHEFS.clans.nom}`, 1); dessiner();
}
function quitterGuide() { Guide.arreter(); vider(); demarrer({}, true); }
Guide.brancher(quitterGuide, () => dessiner());
// Tirage au sort, puis distribution de la main
async function ouvrir() {
  const q = jeton, moi = s.j[MOI].f, lui = s.j[LUI].f, portrait = f => CHEFS[f].img ? image("vignette/chef-" + f) : PORTRAITS[f];
  if (Mouvement.matches || document.hidden) { dessiner(); if (s.cur === LUI) tourAdverse(); return; }
  occupe = true; dessiner(); $("main").classList.add("cachee");
  await Pioche.tirage({ moi: portrait(moi), lui: portrait(lui), gagne: s.cur === MOI, texte: s.cur === MOI ? "Vous commencez" : `${CHEFS[lui].nom} commence` });
  $("main").classList.remove("cachee"); if (q !== jeton) return;
  const cartes = [...$("main").children]; cartes.forEach((el, i) => Pioche.voler({ de: $("deck").getBoundingClientRect(), vers: el.getBoundingClientRect(), armee: moi, carte: el, dans: i * 110 }));
  await attendre(cartes.length * 110 + 480); if (q !== jeton) return;
  occupe = false; dessiner(); if (s.cur === LUI) tourAdverse();
}
const reprendre = () => { if (s.cur === LUI && s.gagnant === null) tourAdverse(); };
function demarrer(d, accueil) { // l'accueil s'ouvre d'abord, sauf partie transmise ou adresse terminée par #jeu, #chefs ou #legendes
  const direct = !accueil && (d?.s || /^#(jeu|chefs|legendes)$/.test(location.hash));
  if (!d?.s) try { d = JSON.parse(localStorage.getItem(CLE)); } catch {}
  const bonne = d?.s?.j && d.s.j.every(p => p.main.every(i => CARTES[i]) && p.deck.every(i => CARTES[i]));
  if (!bonne && direct) return lancer("pacte", 2);
  if (bonne) { s = d.s; journal = d.journal || []; aPiocher = d.aPiocher && s.cur === MOI && s.j[MOI].main.length ? 1 : 0; } else s = nouvellePartie("pacte", "clans", 2, MOI);
  dessiner(); if (direct) reprendre(); else Accueil.ouvrir(bonne && s.gagnant === null ? "reprise" : "debut", bonne ? s.j[MOI].f : null);
}
// Charge les images à l'avance pour qu'une carte jouée s'affiche tout de suite
for (const f in CHEFS) new Image().src = `images/dos/${f}.jpg`;
for (const id in CARTES) if (CARTES[id].img && estUnite(id)) new Image().src = `images/decoupe/${fichier(id)}.webp`;
for (const id in CARTES) if (CARTES[id].img) for (const t of estUnite(id) ? ["carte", "vignette"] : ["carte"]) new Image().src = `images/${t}/${fichier(id)}.jpg`;
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer({});
}
// Adresse terminée par #legendes : montre les entrées de légende l'une après l'autre, pour les voir sans attendre le tour 8
if (location.hash === "#legendes") addEventListener("load", async () => {
  let sens = 1; for (const id of Object.keys(CARTES).filter(i => CARTES[i].legende && CARTES[i].img)) { await Legende.montrer({ id, nom: CARTES[id].nom, armee: CARTES[id].f, sous: CHEFS[CARTES[id].f].armee, sens }); sens = -sens; await new Promise(r => setTimeout(r, 500)); }
});
// Adresse terminée par #chefs : abîme les deux chefs par étapes, puis montre les chutes, sans toucher à la partie
if (location.hash === "#chefs") addEventListener("load", async () => {
  const pause = ms => new Promise(r => setTimeout(r, ms)); await pause(2600); const avant = Chefs.etat(); for (const d of [.25, .5, .75, .9]) { avant.forEach((c, k) => Chefs.regler(k, c.f, d)); await pause(1300); }
  for (const f of Object.keys(CHEFS)) { await Chefs.tomber({ armee: f, nom: CHEFS[f].nom, depuis: .5 }); await pause(500); } Chefs.etat().forEach((c, k) => Chefs.regler(k, c.f, c.f === avant[k].f ? avant[k].d : 0));
});
