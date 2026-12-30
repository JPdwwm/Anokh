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
const EFFETS = {
  ord: svg(`<path d="M16 4h3v38h-3zM20 6q10-5 18 0t16 0v18q-8 5-16 0t-18 0z"/>`),
  log: svg(`<path d="M6 12h30v19H6zM39 18h12l8 8v5H39z"/>` + roue(16, 34, 6) + roue(48, 34, 6)),
  mag: svg(`<path d="M32 2q3 9 11 15 7 6 5 14-3 11-16 11T16 31q-1-8 6-13 2 5 5 6-1-12 5-22z"/>`),
};
// Insignes d'attaque et de vie aux couleurs de l'armée (dessins : symboles SVG dans index.html)
const insigne = (quoi, f, n, cl = "") => `<span class="ins ${cl}"><svg aria-hidden="true"><use href="#${quoi}-${f}"/></svg><b>${n}</b></span>`;
const portee = (n, f) => `<span class="po po-${f}" role="img" aria-label="Portée ${n}"><svg aria-hidden="true"><use href="#po-${n}"/></svg><b>${n}</b></span>`;
// D'où une unité attaque, selon son type : trois barres, front en haut
const DEPUIS = { inf: ["Front", "le front"], veh: ["Front", "le front"], cav: ["Front, soutien", "le front ou le soutien"], art: ["Soutien, arrière", "le soutien ou les lignes arrières"] };
const depuis = t => `<span class="depuis" title="Attaque depuis ${DEPUIS[t][1]}"><svg viewBox="0 0 14 14" aria-hidden="true">${[0, 1, 2].map(l => `<rect y="${l * 5}" width="14" height="4" rx="1" class="${PORTEE[t].includes(l) ? "oui" : ""}"/>`).join("")}</svg>${DEPUIS[t][0]}</span>`;
const PORTRAITS = {
  pacte: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M9 16q13-14 26 0v3H9zM13 20h18v7q-3 8-9 8t-9-8zM5 44q3-11 17-11t17 11z"/><path d="M20 3h4v9h-4z"/></svg>`,
  clans: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M9 24Q4 12 14 9q-1-6 5-8 0 5 5 5 9 0 12 8 2 6-1 11l-4-6-9-3-8 3zM14 21l8-3 8 3v7q-3 7-8 7t-8-7zM5 44q3-10 17-10t17 10z"/></svg>`,
  brumes: `<svg class="por" viewBox="0 0 44 44" fill="#fff" aria-hidden="true"><path d="M5 17q17-13 34 0l-6 1Q22 12 11 18z"/><path d="M12 19q10-6 20 0v7l-3 3v4H15v-4l-3-3z"/><g fill="#2b2350"><circle cx="18" cy="23.500" r="2.800"/><circle cx="26" cy="23.500" r="2.800"/><path d="M21 28h2v2h-2z"/></g><path d="M4 44q2-10 11-11l7 5 7-5q9 1 11 11z"/></svg>`,
};
const image = (f, alt = "") => `<img src="images/${f}.jpg" alt="${alt}">`;
const dessin = (id, taille = "carte") => { const c = CARTES[id]; return c.img ? image(taille + "/" + id) : estUnite(id) ? DESSINS[c.f][id] || DESSINS[c.f][c.type] : EFFETS[c.type]; };
const silhouette = d => "data:image/svg+xml," + encodeURIComponent(d.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" color="#fff" '));

let s, sel = null, occupe = false, journal = [], jeton = 0, depart = null;
const attendre = ms => new Promise(r => setTimeout(r, ms));
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify({ s, journal })); } catch {} };
window.claude?.hot?.snapshot?.(() => ({ s, journal }));
// Journal : [texte, genre, joueur]. Genre : 0 action, 1 titre, 2 conséquence de l'action. [[id]] ou [[id|nom]] ouvre la carte
const noter = (t, genre = 0, k) => { journal.push([t, genre, k]); if (journal.length > 120) journal.shift(); };
const nomU = (k, pos) => pos === "chef" ? `[[chef-${s.j[k].f}|${k === MOI ? "votre chef" : "le chef adverse"}]]` : `[[${s.j[k].plateau[pos].id}]]`;
const fiche = id => CARTES[id] || (id.startsWith("chef-") ? CHEFS[id.slice(5)] : null);
const LIEN = /\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, sansLien = t => t.replace(LIEN, (_, id, nom) => nom || fiche(id)?.nom || "");
const avecLiens = t => t.replace(LIEN, (_, id, nom) => fiche(id) ? `<button type="button" class="lien-carte ${fiche(id).f || id.slice(5)}" data-id="${id}">${nom || fiche(id).nom}</button>` : nom || "");
function ecrireJournal() {
  const blocs = []; for (const [t, genre, k] of journal) if (genre === 2 && blocs.length) blocs[blocs.length - 1].suite.push(t); else blocs.push({ t, genre, k, suite: [] });
  const html = blocs.reverse().map(b => `<li class="${b.genre === 1 ? "sep" : b.k == null ? "" : s.j[b.k].f}">${avecLiens(b.t)}${b.suite.length ? `<ul>${b.suite.map(t => `<li>${avecLiens(t)}</li>`).join("")}</ul>` : ""}</li>`).join("");
  if ($("journal").dataset.vu !== html.length + html.slice(0, 400)) { $("journal").innerHTML = html; $("journal").dataset.vu = html.length + html.slice(0, 400); }
}

// Actions possibles pour la sélection en cours
function options() {
  if (occupe || !sel || s.cur !== MOI) return [];
  return actions(s).filter(x =>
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
    } else if (x.t === "pouvoir" && k === MOI && x.cible === pos) r = "poser";
    else if (x.t === "att" && k === LUI && x.cible === pos) r = "viser";
    else if (x.t === "man" && k === MOI && pos !== sel.pos && (x.a === pos || x.b === pos)) r = "bouger";
  }
  return r;
}
function bonus(k, pos) {
  const u = s.j[k].plateau[pos], t = typeDe(u), b = [];
  if (t === "inf" && relie(s, k, pos, "cav")) b.push("+2 inf.");
  if (t === "cav" && relie(s, k, pos, "art")) b.push("+1 att.");
  if ((CARTES[u.id].releve || u.serment) && !u.revenu) b.push("Relève");
  if (s.j[k].brume) b.push("−1 att., brume");
  const r = reduction(s, k, pos); if (r) b.push(`−${r} dégât${r > 1 ? "s" : ""}`);
  return b;
}
const vue = (k, id) => s.j[k].brume ? 1 : CARTES[id].po; // portée réelle, réduite par Brume épaisse
const PAIRES = ["cav-inf", "inf-veh", "art-inf", "art-cav"];
function dessiner() {
  const n = s.n, opts = options(), libres = !occupe && s.cur === MOI && s.gagnant === null ? actions(s) : [];
  const u0 = sel?.t === "unite" && !occupe ? s.j[MOI].plateau[sel.pos] : null;
  const cibles = u0 && peutAttaquer(s, sel.pos) ? ciblesDe(s, sel.pos) : [], colonneVisee = cibles.length ? sel.pos % n : -1;
  for (const k of [LUI, MOI]) {
    const p = s.j[k], lignes = [0, 1, 2].map(l => `<div class="ligne z${l} " style="--zone:url(images/zone/${p.f}-${l}.jpg)"><span>${LIGNES[l]}</span><div class="cases" style="--n:${n}">${Array.from({ length: n }, (_, c) => {
      const pos = l * n + c, u = p.plateau[pos], cl = classe(k, pos, opts) + (k === LUI && c === colonneVisee ? " couloir" : "");
      const lab = `${k === MOI ? "Votre" : "Ennemi,"} ${LIGNES[l].toLowerCase()}, case ${c + 1}`;
      if (!u) return `<button type="button" class="case ${cl}" data-k="${k}" data-pos="${pos}" aria-label="${lab}, vide"></button>`;
      const d = CARTES[u.id], a = attaque(s, k, pos, null, false), pret = libres.some(x => x.t === "att" && k === MOI && x.pos === pos), choisi = sel?.t === "unite" && k === MOI && sel.pos === pos;
      const lie = v => v < 3 * n && p.plateau[v] && PAIRES.includes([d.type, typeDe(p.plateau[v])].sort().join("-"));
      return `<button type="button" class="case plein ${p.f} ${cl} ${pret ? "pret" : ""} ${choisi ? "choisi" : ""} ${u.frais ? "frais" : ""} ${Largage.enAir.has(u.uid) ? "chute" : ""} ${u.att || u.bouge ? "fait" : ""}" data-k="${k}" data-pos="${pos}" data-uid="${u.uid}" aria-label="${lab}, ${d.nom}, attaque ${a}, ${u.pv} PV, portée ${vue(k, u.id)}">
        <span class="u"><span class="art">${dessin(u.id, "vignette")}</span><span class="t"><span class="nom">${d.nom}</span><span class="st">${insigne("att", p.f, a, (a > d.a ? "mieux" : "") + (PORTEE[d.type].includes(l) ? "" : " hors"))}${insigne("pv", p.f, u.pv, u.pv < u.max ? "blesse" : "")}${portee(vue(k, u.id), p.f)}${bonus(k, pos).map(b => `<i>${b}</i>`).join("")}</span></span></span>
        ${c < n - 1 && lie(pos + 1) ? '<span class="lien d"></span>' : ""}${lie(pos + n) ? '<span class="lien b"></span>' : ""}</button>`;
    }).join("")}</div></div>`);
    $("camp" + k).innerHTML = (k === LUI ? lignes.reverse() : lignes).join("");
    const c = CHEFS[p.f], vise = k === LUI && opts.some(x => x.t === "att" && x.cible === "chef");
    $("chef" + k).outerHTML = `<button type="button" id="chef${k}" class="chef ${p.f} ${vise ? "viser" : ""}" data-k="${k}" data-pos="chef">${c.img ? image("vignette/chef-" + p.f) : PORTRAITS[p.f]}<span><b>${c.nom}${k ? "" : " (vous)"}</b><small>${k ? `${p.main.length} carte${p.main.length > 1 ? "s" : ""} en main` : `Ravitaillement : ${p.rav}`}${p.log ? `, ${CARTES[p.log].nom}` : ""}${p.ligne ? ", Ligne de fer" : ""}${p.brume ? ", dans la brume" : ""}${p.f === "brumes" ? `, cimetière : ${p.tombes?.length || 0}` : ""}</small></span><span class="pv">${Math.max(0, p.pv)} <small>PV</small></span></button>`;
  }
  const p = s.j[MOI];
  $("tour").textContent = s.gagnant !== null ? "Partie terminée" : s.cur === MOI ? `Votre tour ${p.tours}` : "Tour adverse";
  const gauche = $("main").scrollLeft;
  $("main").innerHTML = p.main.map((id, i) => {
    const c = CARTES[id], ok = libres.some(x => x.t === "carte" && x.i === i);
    return `<button type="button" class="carte ${c.f} illustree ${c.img ? "" : "sans"} ${ok ? "" : "non"} ${sel?.t === "carte" && sel.i === i ? "choisi" : ""}" data-i="${i}"><span class="art">${dessin(id)}</span><span class="cout">${c.c}</span>${estUnite(id) ? depuis(c.type) : ""}<span class="t"><b>${c.nom}</b>${c.txt || NOMS[c.type]}</span>${estUnite(id) ? `<span class="st">${insigne("att", c.f, c.a)}${portee(c.po, c.f)}${insigne("pv", c.f, c.pv)}</span>` : `<span class="st"><i>${NOMS[c.type]}</i></span>`}</button>`;
  }).join("");
  $("main").scrollLeft = gauche;
  informer(opts, libres);
  $("b-fin").disabled = occupe || s.cur !== MOI || s.gagnant !== null;
  viser();
  ecrireJournal();
}
// Pourquoi une de mes unités ne peut pas attaquer ce tour-ci ; vide si elle le peut
function empechement(pos) {
  const u = s.j[MOI].plateau[pos], t = typeDe(u), l = Math.floor(pos / s.n), ligne = !PORTEE[t].includes(l);
  const place = `${{ inf: "l'infanterie", cav: "la cavalerie", art: "l'artillerie", veh: "un véhicule" }[t]} attaque seulement depuis ${DEPUIS[t][1]}`;
  if (peutAttaquer(s, pos)) return "";
  if (u.att) return "Ne peut plus attaquer : cette unité a déjà attaqué ce tour-ci.";
  if (u.bouge) return "Ne peut pas attaquer : cette unité s'est déjà déplacée ce tour-ci." + (ligne ? ` De plus, ${place}.` : "");
  if (u.frais) return `Ne peut pas encore attaquer : cette unité vient d'arriver.${ligne ? ` De plus, ${place}.` : ""}`;
  if (ligne) return `Ne peut pas attaquer d'ici : ${place}.`;
  if (u.charge && !(s.cur === s.premier && s.j[MOI].tours === 1)) return "Ne peut pas attaquer le chef ce tour-ci : la Charge ne vise que les unités, et la colonne en face est vide.";
  return "Ne peut pas attaquer : le joueur qui commence n'attaque pas à son premier tour.";
}
// Pourquoi l'unité choisie ne peut pas viser cette cible
function refus(de, pos) {
  const e = empechement(de); if (e) return e;
  const col = colonne(s, LUI, de % s.n), po = vue(MOI, s.j[MOI].plateau[de].id);
  if (pos === "chef" && s.j[MOI].plateau[de].charge) return "La Charge ne vise que les unités : cette unité pourra viser le chef à partir du prochain tour.";
  if (pos === "chef") return "Le chef est protégé : videz d'abord la colonne ennemie en face.";
  if (pos % s.n !== de % s.n) return "Cible dans une autre colonne : déplacez d'abord votre unité sur le côté.";
  return `Hors de portée : portée ${po}${s.j[MOI].brume ? " à cause de la brume" : ""}, donc ${po > 1 ? `les ${po} premières unités` : "seulement la première unité"} de la colonne. Celle-ci est la ${["1re", "2e", "3e"][col.indexOf(pos)]}.`;
}
function informer(opts, libres) {
  let t;
  if (s.gagnant !== null) t = s.gagnant === MOI ? "<b>Victoire !</b> Le chef adverse est tombé." : "<b>Défaite.</b> Votre chef est tombé.";
  else if (s.cur !== MOI) { const d = journal[journal.length - 1]; t = d && d[1] !== 1 ? sansLien(journal.findLast(j => !j[1])?.[0] || d[0]) + "." : "L'adversaire réfléchit."; }
  else if (!sel) t = "Glissez une carte sur le terrain, ou touchez une de vos unités.";
  else if (sel.t === "voir") t = decrire(sel.k, sel.pos);
  else if (sel.t === "pouvoir") t = `<b>Pouvoir du chef :</b> choisissez une de vos ${s.j[MOI].f === "brumes" ? "cases vides" : "unités"}.`;
  else if (sel.t === "unite") {
    const att = opts.some(x => x.t === "att"), man = opts.some(x => x.t === "man"), non = sel.refus || empechement(sel.pos);
    t = (non ? `<b class="non-att">${non}</b> ` : "") + (sel.refus ? "" : decrire(MOI, sel.pos)) + (sel.refus ? "" : att ? " Dirigez son arme vers une cible en rouge." : "") + (man && !sel.refus ? " En jaune : se déplacer." : "");
  } else {
    const id = s.j[MOI].main[sel.i], c = CARTES[id];
    const suite = opts.length ? (sel.pos !== undefined || !estUnite(id) ? (c.cible === "case" ? "Choisissez une case vide." : c.cible ? "Choisissez la cible." : "Touchez-la encore une fois ou glissez-la sur le terrain.") : "Choisissez une case jaune, ou glissez la carte dessus.")
      : c.c > s.j[MOI].rav ? `Il faut ${c.c} ravitaillements.` : "Pas jouable pour le moment.";
    t = `<b>${c.nom}</b> (${NOMS[c.type]}${c.po ? ", portée " + c.po : ""}). ${c.po ? `Attaque depuis ${DEPUIS[c.type][1]}. ` : ""}${detail(c)}${["necromants", "levee", "vaisseau", "charrette"].includes(id) ? cimetiere(MOI) : ""}${suite}`;
  }
  const pv = !sel && libres.some(x => x.t === "pouvoir") ? `<br><button type="button" id="b-pouvoir">Pouvoir (${COUT_POUVOIR}) : ${CHEFS[s.j[MOI].f].pouvoir}</button>` : "";
  const id = sel?.t === "carte" ? s.j[MOI].main[sel.i] : sel?.pos !== undefined ? s.j[sel.t === "voir" ? sel.k : MOI].plateau[sel.pos]?.id : null;
  $("info").innerHTML = (id && CARTES[id].img ? `<button type="button" id="b-image" data-id="${id}" aria-label="Agrandir l'illustration">${image("carte/" + id)}</button>` : "") + `<span>${t}${pv}</span>`;
}
const cimetiere = k => { const t = s.j[k].tombes || []; return t.length ? `Cimetière : ${t.length} unité${t.length > 1 ? "s" : ""}, la dernière est ${CARTES[t[t.length - 1]].nom}. ` : "Votre cimetière est vide. "; };
const detail = c => c.releve ? "Relève : quand elle est détruite, cette unité revient une fois avec 1 PV. " : c.vol ? "Vol de vie : récupère autant de PV qu'elle inflige de dégâts. " : c.charge ? "Charge : peut attaquer une unité, mais pas le chef, le tour où elle arrive. " : c.txt ? c.txt + ". " : "";
function decrire(k, pos) {
  const u = s.j[k].plateau[pos], c = CARTES[u.id], b = bonus(k, pos);
  return `<b>${c.nom}</b> (${NOMS[c.type]}, portée ${vue(k, u.id)}). ${detail(c)}${u.id === "charrette" ? cimetiere(k).replace("Votre", k === MOI ? "Votre" : "Son") : ""}${b.length ? "Bonus : " + b.join(", ").replace(/\.$/, "") + "." : ""}`;
}
function raconter(x) {
  const k = s.cur, qui = k === MOI ? "Vous" : "L'adversaire", e = 1 - k, p = s.j[k];
  if (x.t === "carte") {
    const id = p.main[x.i], c = CARTES[id], cible = x.cible === undefined ? "" : c.cible === "case" ? `, ${LIGNES[Math.floor(x.cible / s.n)].toLowerCase()}` : ` sur ${nomU(c.cible === "allie" ? k : e, x.cible)}`, ou = estUnite(id) ? `, ${LIGNES[Math.floor(x.pos / s.n)].toLowerCase()}` : "";
    return `${qui} ${k === MOI ? "jouez" : "joue"} [[${id}]]${ou}${cible}`;
  }
  if (x.t === "pouvoir") return `${qui} ${k === MOI ? "utilisez" : "utilise"} le pouvoir du chef ${p.plateau[x.cible] ? "sur " + nomU(k, x.cible) : `: [[revenant]], ${LIGNES[Math.floor(x.cible / s.n)].toLowerCase()}`}`;
  if (x.t === "man") { const [a, b] = p.plateau[x.a] ? [x.a, x.b] : [x.b, x.a], v = p.plateau[b]; return `${qui} ${k === MOI ? "déplacez" : "déplace"} ${nomU(k, a)}${v ? " en échange avec " + nomU(k, b) : ""}`; }
  if (x.t === "att") return `${nomU(k, x.pos)} ${k === MOI ? "(vous) attaque" : "(ennemi) attaque"} ${nomU(e, x.cible)}`;
}
function faire(x) {
  const k = s.cur, fin = x.t === "fin", pose = x.t === "carte" ? x.pos : undefined;
  if (!fin) noter(raconter(x), 0, k);
  const quiEst = {}; for (const q of [0, 1]) { quiEst[q + "|chef"] = nomU(q, "chef"); s.j[q].plateau.forEach((u, i) => { if (u) quiEst[q + "|" + i] = nomU(q, i); }); }
  const idJoue = x.t === "carte" ? s.j[k].main[x.i] : null, joue = idJoue && CARTES[idJoue], bouge = x.t === "man" ? CARTES[(s.j[k].plateau[x.a] || s.j[k].plateau[x.b]).id] : null;
  const occ = q => s.j[q].plateau.map((u, i) => u ? i : -1).filter(i => i >= 0), eux = occ(1 - k), miens = occ(k);
  jouer(s, x);
  if (fin && s.gagnant === null) noter(s.cur === MOI ? `Votre tour ${s.j[MOI].tours}` : "Tour adverse", 1);
  // Ce que l'action a changé, unité par unité
  const bilan = {}; for (const ev of s.ev) { const b = bilan[ev.k + "|" + ev.pos] ||= { d: 0 }; b.d += ev.d || 0; if (ev.d > 0) b.plus = (b.plus || 0) + ev.d; b.mort ||= ev.mort; b.releve ||= ev.releve; if (ev.inv && !(x.t === "pouvoir")) noter(`[[${ev.inv}]] arrive, ${LIGNES[Math.floor(ev.pos / s.n)].toLowerCase()}`, 2); if (ev.repris) noter(`[[${ev.repris}]] revient en main`, 2); }
  if (fin && s.ev.length && s.gagnant !== null) noter("Fin du tour", 0, k);
  for (const c in bilan) { const { d, mort, releve, plus } = bilan[c]; if (!d && !plus && !mort && !releve) continue; const nom = quiEst[c] || (mort ? `[[${mort}]]` : ""); if (nom) noter(`${nom[0] === "[" ? nom.replace(/\|(.)/, (_, l) => "|" + l.toUpperCase()) : nom} : ${[d - (plus || 0) ? `−${(plus || 0) - d} PV` : "", plus ? `+${plus} PV` : "", mort ? "unité détruite" : releve ? "se relève avec 1 PV" : ""].filter(Boolean).join(", ")}`, 2); }
  if (s.gagnant !== null) noter(s.gagnant === MOI ? "Victoire !" : "Défaite", 1);
  sel = null; sauver(); dessiner();
  // Une unité posée tombe d'abord : son bruit, ses effets et les dégâts de son arrivée attendent le choc
  const place = pose !== undefined && document.querySelector(`.case.plein[data-k="${k}"][data-pos="${pose}"]`), evs = s.ev, d0 = depart; depart = null;
  if (place && Largage.actif()) {
    const q = jeton, id = s.j[k].plateau[pose].id, poids = joue.c >= 8 ? 2 : joue.c >= 5 ? 1.5 : 1;
    Sons.jouer("divers.chute");
    Largage.tomber(place, poids, k === MOI ? d0 : null, el => { if (q !== jeton) return; Sons.jouer(poids > 1 ? "divers.sol2" : "divers.sol1"); Sons.jouer("arrivee." + id, .12); if (el) Effets.arrivee(el, joue.f, poids, id); consequences(evs); });
    return;
  }
  if (d0?.carte) partir(d0.carte);
  if (place) Sons.jouer("arrivee." + s.j[k].plateau[pose].id);
  else if (joue) Sons.jouer("carte." + idJoue) || Sons.jouer("divers." + joue.type);
  else if (x.t === "pouvoir") Sons.jouer({ clans: "divers.mag", pacte: "divers.ord", brumes: "divers.releve" }[s.j[k].f]);
  else if (bouge) Sons.jouer(`pas-${bouge.f}.${bouge.type}`);
  let retard = 0;
  if ((joue && !place) || x.t === "pouvoir") {
    const el = (j, pos) => document.querySelector(`#table [data-k="${j}"][data-pos="${pos}"]`);
    retard = Effets.sort(idJoue || "pouvoir-" + s.j[k].f, { cibles: eux.map(p => el(1 - k, p)), allies: miens.map(p => el(k, p)), cible: x.cible === undefined ? null : el(joue?.cible === "ennemi" ? 1 - k : k, x.cible), chef: el(k, "chef"), camp: $("camp" + (["ligne", "cri", "maree"].includes(idJoue) ? k : 1 - k)) });
  }
  const jt = jeton; if (retard) setTimeout(() => { if (jt === jeton) consequences(evs); }, retard * 1000); else consequences(evs);
  if (x.t === "att") { const el = document.querySelector(`[data-k="${k}"][data-pos="${x.pos}"]`); if (el) { el.style.setProperty("--elan", k === MOI ? "-10px" : "10px"); el.classList.add("agit"); setTimeout(() => el.classList.remove("agit"), 180); } }
}
// Chiffres qui s'envolent, unités détruites et fin de partie
function consequences(evs) {
  if (evs.some(ev => ev.mort)) Sons.jouer("divers.ruine", .08);
  for (const ev of evs) if (ev.mort) Effets.detruite(document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.pos}"]`), CARTES[ev.mort].f);
  const debout = evs.filter(ev => ev.releve || ev.inv);
  if (debout.length) Sons.jouer("divers.releve", .1);
  debout.forEach((ev, i) => setTimeout(() => Effets.releve(document.querySelector(`#table [data-k="${ev.k}"][data-pos="${ev.pos}"]`)), i * 160));
  if (s.gagnant !== null) Effets.fin(s.gagnant === MOI);
  if (s.gagnant === MOI) Sons.victoire(.5); else if (s.gagnant !== null) Sons.jouer("divers.defaite", .5);
  const somme = {};
  for (const ev of evs) if (ev.d) { const c = ev.k + "|" + ev.pos; somme[c] = (somme[c] || 0) + ev.d; }
  for (const c in somme) {
    const [q, pos] = c.split("|"), el = document.querySelector(`[data-k="${q}"][data-pos="${pos}"]`); if (!el) continue;
    const f = document.createElement("span"); f.className = "flot" + (somme[c] > 0 ? " soin" : ""); f.textContent = (somme[c] > 0 ? "+" : "−") + Math.abs(somme[c]);
    el.append(f); setTimeout(() => f.remove(), 1000);
  }
}
async function tourAdverse() {
  const moi = ++jeton; occupe = true; dessiner();
  while (s.cur === LUI && s.gagnant === null) {
    await attendre(850); if (moi !== jeton) return;
    const x = choisirAction(s), vol = lancerArme(x) || presenter(x);
    if (vol) { await vol; if (moi !== jeton) return; }
    faire(x);
  }
  occupe = false; dessiner();
}
// L'arme vole vers sa cible avant que les dégâts s'appliquent
function lancerArme(x) {
  if (x.t !== "att") return null;
  const k = s.cur, q = (j, pos) => document.querySelector(`#table [data-k="${j}"][data-pos="${pos}"]`), c = CARTES[s.j[k].plateau[x.pos].id], b = q(1 - k, x.cible);
  const a = q(k, x.pos), vol = Visee.tirer(a, b, c.arme, (p, d) => Effets.trainee(c.arme, p, d)), choc = () => Sons.jouer("choc." + c.arme);
  if (a && b) Effets.depart(a, c.arme, Visee.centre(b)[1]);
  Sons.jouer("tir." + c.arme); if (!vol) choc();
  return vol && vol.then(() => { if (b.isConnected) Effets.impact(b, c.f, c.arme); choc(); });
}
// Un ordre, un sort ou une carte de logistique se montre au centre avant d'agir
function presenter(x) {
  const k = s.cur, id = x.t === "carte" ? s.j[k].main[x.i] : null, c = id && CARTES[id];
  if (!c || estUnite(id) || (k === MOI && Mouvement.matches)) return null;
  const source = k === MOI ? document.querySelector(`#main [data-i="${x.i}"]`) : $("chef" + k), b = source.getBoundingClientRect(), sur = x.cible === undefined || c.cible === "case" ? null : [c.cible === "allie" ? k : 1 - k, x.cible];
  let de = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; if (depart) { de = depart; depart.carte?.remove(); depart = null; }
  if (k === MOI) { sel = null; occupe = true; dessiner(); document.querySelector(`#main [data-i="${x.i}"]`).style.visibility = "hidden"; }
  if (sur) document.querySelector(`#table [data-k="${sur[0]}"][data-pos="${sur[1]}"]`)?.classList.add("vise-sort");
  Sons.jouer("divers.prise");
  return Scene.montrer({ armee: c.f, nom: c.nom, type: NOMS[c.type], cout: c.c, txt: c.txt, src: c.img ? `images/carte/${id}.jpg` : silhouette(EFFETS[c.type]), dessin: !c.img, de, pause: k === MOI ? 600 : 1300, legende: `${k === MOI ? "Vous jouez" : "L'adversaire joue"} ${c.nom}` + (sur ? " sur " + CARTES[s.j[sur[0]].plateau[sur[1]].id].nom : "") });
}
function agir(x) {
  const vol = lancerArme(x) || presenter(x), q = jeton; if (!vol) return conclure(x);
  occupe = true; $("b-fin").disabled = true;
  vol.then(() => { if (q !== jeton) return; occupe = false; conclure(x); });
}
function conclure(x) { faire(x); if (s.cur === LUI && s.gagnant === null) tourAdverse(); }

// Un ordre ou un sort lâché sur le terrain se dissipe
function partir(el) { el.animate([{ opacity: 1 }, { opacity: 0, filter: "brightness(2)" }], { duration: 260, fill: "both" }); setTimeout(() => el.remove(), 260); }
function agrandir(id) {
  const c = fiche(id); if (!c) return;
  const p = c.type ? [`<b>${NOMS[c.type]}</b>, coût ${c.c}${estUnite(id) ? `, attaque ${c.a}, ${c.pv} PV, portée ${c.po}` : ""}.`, estUnite(id) ? `Attaque depuis ${DEPUIS[c.type][1]}.` : "", detail(c)] : [`Chef, <b>${c.armee}</b>.`, `Pouvoir (${COUT_POUVOIR}) : ${c.pouvoir}.`];
  $("grande").innerHTML = c.img ? image(id, c.nom) : `<div class="sans-image ${c.f || id.slice(5)}">${c.type ? dessin(id) : PORTRAITS[id.slice(5)]}</div>`; $("credit-image").hidden = !c.img; $("titre-image").textContent = c.nom; $("texte-image").innerHTML = p.join(" "); if (!$("d-image").open) $("d-image").showModal();
}
$("journal").addEventListener("click", ev => { const b = ev.target.closest(".lien-carte"); if (b) agrandir(b.dataset.id); });
$("table").addEventListener("click", ev => { const el = ev.target.closest("[data-pos]"); if (el && !glisse.fini()) toucher(el); });
function toucher(el) {
  if (el.dataset.pos === "chef" && !sel) { const f = s.j[+el.dataset.k].f; agrandir("chef-" + f); return; }
  if (occupe) return;
  const k = +el.dataset.k, pos = el.dataset.pos === "chef" ? "chef" : +el.dataset.pos, opts = options();
  if (sel && opts.length && classe(k, pos, opts)) {
    if (sel.t === "carte" && sel.pos === undefined && k === MOI && opts[0].pos !== undefined) {
      const ici = opts.filter(x => x.pos === pos);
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
  const u = sel?.t === "unite" && !occupe && s.cur === MOI && s.gagnant === null && s.j[MOI].plateau[sel.pos];
  if (!u || !peutAttaquer(s, sel.pos)) return Visee.cacher();
  const de = document.querySelector(`.case[data-k="0"][data-pos="${sel.pos}"]`), sous = document.elementFromPoint(pointeur.x, pointeur.y), suivi = pointeur.type !== "touch" || pointeur.tenu;
  const camp = sous?.closest("#camp0"), survole = sous?.closest("[data-pos]"), arme = CARTES[u.id].arme, a = Visee.centre(de);
  if (suivi && camp && (pointeur.tenu || survole?.classList.contains("bouger"))) return Visee.cacher();
  if (suivi && survole?.classList.contains("viser")) return Visee.montrer(a, Visee.centre(survole), arme, "cible");
  if (suivi && !camp && sous?.closest("#table") && !sous.closest("#chef0")) return Visee.montrer(a, [pointeur.x, pointeur.y], arme, "libre");
  const c = document.querySelector("#table .viser"); if (c) Visee.montrer(a, Visee.centre(c), arme, "attente"); else Visee.cacher();
}
for (const t of ["pointermove", "pointerdown"]) addEventListener(t, ev => { pointeur.x = ev.clientX; pointeur.y = ev.clientY; pointeur.type = ev.pointerType; if (sel?.t === "unite" && !pointeur.tenu) viser(); }, true);
for (const t of ["scroll", "resize"]) addEventListener(t, () => { if (sel?.t === "unite") viser(); }, { passive: true });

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
    const dt = Math.min(.04, Math.max(.001, (t - d.t) / 1000)), k = 1 - Math.exp(-dt * 24), ax = d.px; d.t = t;
    d.px += (d.tx - d.px) * k; d.py += (d.ty - d.py) * k;
    const penche = Math.max(-20, Math.min(20, (d.px - ax) / dt * .02));
    d.vr += ((penche - d.rot) * 170 - d.vr * 13) * dt; d.rot += d.vr * dt;
    d.fantome.style.transform = `translate(${d.px}px,${d.py}px) rotate(${d.rot}deg) scale(1.07)`;
    d.image = requestAnimationFrame(balancer);
  }
  function marquer() {
    const o = options();
    document.querySelectorAll("#table [data-pos]").forEach(el => { const c = classe(+el.dataset.k, el.dataset.pos === "chef" ? "chef" : +el.dataset.pos, o); el.classList.remove("poser", "utile", "inerte", "viser", "bouger", "choisi"); if (c) el.classList.add(...c.split(" ")); });
    $("table").classList.toggle("depot", !!libre());
    informer(o, []); viser();
  }
  function finir(ev, annule) {
    if (!d) return;
    const g = d; d = null; pointeur.tenu = false; if (!g.fantome) return;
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
    const c = ev.target.closest(".carte"), u = ev.target.closest('.case.plein[data-k="0"]');
    if (!c && !u) return;
    d = { x: ev.clientX, y: ev.clientY, el: c || u, tactile: ev.pointerType === "touch", choix: c ? { t: "carte", i: +c.dataset.i } : { t: "unite", pos: +u.dataset.pos }, jeton };
  });
  addEventListener("pointermove", ev => {
    if (!d) return;
    if (!d.fantome) {
      if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 8) return;
      const avant = sel; sel = d.choix;
      if (!options().length) { sel = avant; d = null; return; }
      const r = d.el.getBoundingClientRect(); d.dx = d.x - r.left; d.dy = d.y - r.top;
      d.fantome = d.el.cloneNode(true); d.fantome.removeAttribute("data-pos"); d.fantome.removeAttribute("data-i"); d.fantome.classList.add("fantome"); d.fantome.style.width = r.width + "px"; d.fantome.style.height = r.height + "px";
      Sons.jouer("divers.prise"); d.el.classList.add("tenue"); document.body.append(d.fantome); document.body.classList.add("glisse"); pointeur.tenu = true; marquer();
    }
    d.tx = ev.clientX - d.dx; d.ty = ev.clientY - d.dy - (d.tactile ? 40 : 0);
    if (!Largage.actif()) d.fantome.style.transform = `translate(${d.tx}px,${d.ty}px) rotate(-2deg)`;
    else if (!d.image) { d.px = d.tx; d.py = d.ty; d.rot = d.vr = 0; d.t = performance.now(); balancer(d.t); }
    // Hors de son camp, une unité qui peut attaquer devient son arme ; dans son camp, elle se déplace
    if (d.choix.t === "unite") { const arme = peutAttaquer(s, d.choix.pos) && !sous(ev)?.closest("#camp0"); d.fantome.style.visibility = arme ? "hidden" : ""; d.el.classList.toggle("tenue", !arme); viser(); }
    const el = cible(ev);
    document.querySelectorAll(".survol").forEach(e => e !== el && e.classList.remove("survol")); el?.classList.add("survol");
  });
  addEventListener("pointerup", ev => finir(ev, false));
  addEventListener("pointercancel", ev => finir(ev, true));
  addEventListener("dragstart", ev => ev.preventDefault());
  return { fini: () => performance.now() - stop < 60 };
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
  if (ev.target.closest("#b-pouvoir")) { sel = { t: "pouvoir" }; dessiner(); } });
$("b-fin").addEventListener("click", () => agir({ t: "fin" }));
addEventListener("keydown", ev => { if (ev.key === "Escape" && sel) { sel = null; dessiner(); } });
$("b-son").addEventListener("click", () => $("d-son").showModal());
for (const q of ["musique", "effets"]) {
  const c = $("v-" + q), o = c.nextElementSibling, dire = () => { o.textContent = +c.value ? c.value + " %" : "Coupé"; };
  c.value = Sons.vol[q]; dire(); c.addEventListener("input", () => { Sons.volume(q, +c.value); dire(); });
  if (q === "effets") c.addEventListener("change", () => Sons.jouer("choc.epee"));
}
// Effets visuels : réglage, et proposition quand l'appareil les coupe de lui-même
const direAnim = () => { const non = Mouvement.matches; $("v-anim").checked = !non; $("v-anim").nextElementSibling.textContent = non ? "Coupés" : "Activés"; $("avis-effets").hidden = !Mouvement.aProposer; };
const essaiEffet = () => { if (!Mouvement.matches) { Effets.impact($("no-mans-land"), "pacte", "obus"); Sons.jouer("choc.obus"); } };
let animAvant = true;
$("v-anim").addEventListener("change", ev => Mouvement.choisir(ev.target.checked));
$("b-anim-oui").addEventListener("click", () => { Mouvement.choisir(true); essaiEffet(); });
$("b-anim-non").addEventListener("click", () => Mouvement.choisir(false));
$("b-son").addEventListener("click", () => { animAvant = !Mouvement.matches; });
$("d-son").addEventListener("close", () => { if (!animAvant) essaiEffet(); }); // on vient de les activer : une explosion le montre
addEventListener("mouvement", direAnim); direAnim();
$("b-regles").addEventListener("click", () => $("d-regles").showModal());
$("b-nouvelle").addEventListener("click", () => { $("d-nouvelle").returnValue = ""; $("d-nouvelle").showModal(); });
$("d-nouvelle").addEventListener("close", () => {
  if ($("d-nouvelle").returnValue !== "oui") return;
  const v = n => document.querySelector(`input[name=${n}]:checked`).value;
  lancer(v("armee"), +v("n"), v("contre"));
});
function lancer(f, n, contre = "hasard") { // au hasard : une des autres armées
  const autres = Object.keys(CHEFS).filter(a => a !== f), adv = CHEFS[contre] ? contre : autres[Math.random() * autres.length | 0];
  jeton++; occupe = false; sel = null; depart = null; Largage.enAir.clear(); Sons.finVictoire(); Scene.vider(); journal = [];
  s = nouvellePartie(f, adv, n, Math.random() < 0.5 ? 0 : 1);
  noter(s.cur === MOI ? `Vous commencez contre ${CHEFS[adv].nom}` : `${CHEFS[adv].nom} commence`, 1);
  sauver(); dessiner(); if (s.cur === LUI) tourAdverse();
}
function demarrer(d) {
  if (!d?.s) try { d = JSON.parse(localStorage.getItem(CLE)); } catch {}
  if (d?.s?.j && d.s.j.every(p => p.main.every(i => CARTES[i]) && p.deck.every(i => CARTES[i]))) {
    s = d.s; journal = d.journal || []; dessiner(); if (s.cur === LUI && s.gagnant === null) tourAdverse();
  } else { lancer("pacte", 2); }
}
// Charge les images à l'avance pour qu'une carte jouée s'affiche tout de suite
for (const id in CARTES) if (CARTES[id].img) for (const t of estUnite(id) ? ["carte", "vignette"] : ["carte"]) new Image().src = `images/${t}/${id}.jpg`;
document.querySelectorAll(".blason").forEach(e => { e.innerHTML = PORTRAITS.brumes; });
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer({});
}
