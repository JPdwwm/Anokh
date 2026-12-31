// Effets d'arrivée des unités : la charge des Sapeurs, le souffle du Dragon, les fils de la Marionnette…
// Le moteur a déjà tout calculé. Ici, les cases touchées gardent leur ancien aspect jusqu'à ce que l'effet les atteigne ;
// puis conséquences() montre les dégâts, les retours et les masques. Si le joueur agit avant la fin, tout s'affiche aussitôt.
const Entrees = (() => {
  const NS = "http://www.w3.org/2000/svg", COURBE = { charge: .5, ame: .28, masque: .3 };
  let P = null, H = null; // P : effet en cours ; H : ce que jeu.js prête (conséquences, mot affiché)
  const att = ms => new Promise(r => setTimeout(r, ms)), cle = (k, pos) => k + "|" + pos;
  const caseDe = c => { const [k, pos] = c.split("|"); return document.querySelector(`#table [data-k="${k}"][data-pos="${pos}"]`); };
  const main = () => document.getElementById("main"), centre = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

  // Les cases que l'effet atteint, dans l'ordre. Un lot = une case et tout ce qui lui arrive ; le reste suit le dernier lot
  function decouper(id, evs, k, pose, cible) {
    const e = 1 - k, veut = {
      sapeurs: ev => ev.k === e && ev.pos === cible, leviathan: ev => ev.k === e && (ev.pos === cible || ev.arc), dragon: ev => ev.k === e,
      necromants: ev => ev.repris, vaisseau: ev => ev.inv || ev.repris, espionnes: ev => ev.copie, jumeaux: ev => ev.reflet, marionnette: ev => ev.reflet, orgue: ev => ev.masque,
    }[id];
    if (!veut) return null;
    const lots = new Map(), reste = []; let n = 0;
    if (cible !== undefined && ["sapeurs", "leviathan"].includes(id)) lots.set(cle(e, cible), []); // la cible d'abord, puis la chaîne
    for (const ev of evs) if (veut(ev) && (ev.arc || Number.isInteger(ev.pos))) { const c = cle(ev.k, ev.arc ? ev.arc[1] : ev.pos); if (!lots.has(c)) lots.set(c, []); }
    for (const ev of evs) {
      const c = ev.arc ? cle(ev.k, ev.arc[1]) : Number.isInteger(ev.pos) ? cle(ev.k, ev.pos) : null;
      if (ev.pos === "main" && veut(ev)) lots.set("main" + n++, [ev]); else if (c && lots.has(c)) lots.get(c).push(ev); else reste.push(ev);
    }
    const l = [...lots].map(([c, evs]) => ({ c, evs })).filter(x => x.evs.length); if (!l.length) return null;
    l[l.length - 1].evs.push(...reste); return l;
  }
  // Avant que la page soit redessinée : retient l'ancien aspect des cases touchées
  function preparer(id, evs, { k, pose, cible }) {
    finir(); if (Mouvement.matches || document.hidden) return null;
    const lots = decouper(id, evs, k, pose, cible); if (!lots) return null;
    const q = { id, k, cible, lots, tenues: new Map(), main: 0, vivant: true }; q.fini = new Promise(r => { q.clore = r; });
    for (const ev of evs) if (Number.isInteger(ev.pos) && !(ev.k === k && ev.pos === pose) && !q.tenues.has(cle(ev.k, ev.pos))) {
      const el = caseDe(cle(ev.k, ev.pos)), lot = lots.find(l => l.evs.includes(ev)); if (!el) continue;
      const c = el.cloneNode(true); for (const a of ["data-k", "data-pos", "data-uid", "aria-label", "data-plus"]) c.removeAttribute(a);
      c.classList.remove("viser", "poser", "bouger", "couloir", "utile", "inerte", "survol", "choisi", "profite", "pret", "atterri", "chute"); c.classList.add("avant-effet"); c.tabIndex = -1; c.setAttribute("aria-hidden", "true");
      c.querySelectorAll(".lien,.gain,.destin,.atout,.flot").forEach(x => x.remove()); q.tenues.set(cle(ev.k, ev.pos), { c, lot });
    }
    if (k === 0) q.main = lots.filter(l => l.c.startsWith("main")).length;
    return P = q;
  }
  // Après chaque dessin de la page : remet les anciennes cases par-dessus les nouvelles
  function suivre() {
    if (!P) return;
    for (const [c, { c: vieux }] of P.tenues) {
      const el = caseDe(c); if (!el) continue;
      if (el.matches(".viser,.poser,.bouger")) return finir(); // le joueur vise déjà : il doit voir le vrai terrain
      el.classList.add("attend"); Object.assign(vieux.style, { left: el.offsetLeft + "px", top: el.offsetTop + "px", width: el.offsetWidth + "px", height: el.offsetHeight + "px" }); el.after(vieux);
    }
    const l = main().children; for (let i = 1; i <= P.main; i++) if (l[l.length - i]) l[l.length - i].style.visibility = "hidden";
  }
  function lacher(q, lots) {
    for (const [c, t] of [...q.tenues]) if (!t.lot || lots.includes(t.lot)) { t.c.remove(); q.tenues.delete(c); caseDe(c)?.classList.remove("attend"); }
    const l = main().children; for (const x of lots) if (x.c.startsWith("main") && q.main) { const el = l[l.length - q.main--]; if (el) { el.style.visibility = ""; x.carte = el; } }
  }
  // Montre le résultat d'un ou plusieurs lots
  function donner(q, ...lots) {
    lots = lots.filter(l => l && q.lots.includes(l)); if (!lots.length) return;
    q.lots = q.lots.filter(l => !lots.includes(l)); lacher(q, lots); H.consequences(lots.flatMap(l => l.evs));
  }
  function finir(sans) { // sans : la partie change, rien à montrer
    const q = P; if (!q) return; P = null; q.vivant = false; const l = q.lots; q.lots = []; lacher(q, l);
    document.querySelectorAll(".entree").forEach(x => x.remove()); if (!sans && l.length) H.consequences(l.flatMap(x => x.evs)); q.clore();
  }

  // Un objet qui part d'une unité et retombe sur une autre, avec sa traînée
  function lancer(arme, a, b, { duree = 420, tourne = 0, trainee = arme } = {}) {
    const svg = document.createElementNS(NS, "svg"), haut = Math.min(170, Math.max(50, Math.hypot(b.x - a.x, b.y - a.y) * (COURBE[arme] ?? .2))); svg.setAttribute("class", "entree"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `<use href="#arme-${arme}" width="84" height="34" x="-42" y="-17"/>`; document.body.append(svg); const obj = svg.firstChild;
    return image(duree, k => {
      const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - haut * 4 * k * (1 - k), dx = b.x - a.x, dy = b.y - a.y - haut * 4 * (1 - 2 * k), z = 1 + .5 * Math.sin(Math.PI * k);
      obj.setAttribute("transform", `translate(${x},${y}) rotate(${tourne ? tourne * k : Math.atan2(dy, dx) * 180 / Math.PI}) scale(${z})`); Effets.trainee(trainee, [x, y], [dx, dy]);
    }).then(() => svg.remove());
  }
  // Appelle pas(avancement) à chaque image. Le minuteur prend le relais si l'onglet est caché
  const image = (duree, pas) => new Promise(ok => {
    const t0 = performance.now(); let clos = false; const fin = () => { if (!clos) { clos = true; ok(); } }; setTimeout(fin, duree + 300); pas(0);
    requestAnimationFrame(function suite(t) { if (clos) return; const k = Math.min(1, Math.max(0, (t - t0) / duree)); pas(k); if (k < 1) requestAnimationFrame(suite); else fin(); });
  });
  const elan = (el, b) => { const a = centre(el), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (b.x - a.x) / d * 16, y = (b.y - a.y) / d * 16; el.animate([{ transform: "none" }, { transform: `translate(${-x * .6}px,${-y * .6}px) scale(.97)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(1.05)`, offset: .7 }, { transform: "none" }], { duration: 420, easing: "ease-in-out" }); return att(270); };
  const encaisser = el => el?.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 });
  // Une carte qui revient du cimetière : elle vole de l'unité jusqu'à la main
  function reprendre(q, lot, de, dans = 0) {
    const ev = lot.evs[0], bord = document.querySelector("#chef1 img,#chef1 svg"); H.annoncer(de, `Retour : ${CARTES[ev.repris].nom}`); donner(q, lot); const el = lot.carte;
    el?.scrollIntoView({ block: "nearest", inline: "nearest" }); Pioche.voler({ de: de.getBoundingClientRect(), vers: (el || bord).getBoundingClientRect(), armee: "brumes", carte: el, petit: !el, duree: 760, dans });
  }

  const RECETTES = {
    async sapeurs(q, el) { // une charge runique, lancée en cloche
      const [lot] = q.lots, but = caseDe(lot.c), b = centre(but); await elan(el, b); if (!q.vivant) return; Sons.jouer("tir.obus");
      await lancer("charge", centre(el), b, { duree: 480, tourne: 540, trainee: "obus" }); if (!q.vivant) return;
      Effets.impact(but, "pacte", "obus"); Effets.rune(but); Sons.jouer("choc.obus"); donner(q, lot); encaisser(caseDe(lot.c));
    },
    async dragon(q, el) { // le souffle balaie tout le camp adverse, de gauche à droite, ou de haut en bas si les armées se font face côte à côte
      const [c0, c1] = [0, 1].map(k => centre(document.getElementById("camp" + k))), axe = Math.abs(c0.x - c1.x) > Math.abs(c0.y - c1.y) ? "y" : "x", lots = [...q.lots].sort((a, b) => centre(caseDe(a.c))[axe] - centre(caseDe(b.c))[axe]); await elan(el, centre(caseDe(lots[0].c))); if (!q.vivant) return;
      Sons.jouer("tir.feu"); lots.forEach((l, i) => Effets.souffle(el, caseDe(l.c), i * .13)); await att(300);
      await Promise.all(lots.map(async (l, i) => { await att(i * 130); if (!q.vivant) return; const but = caseDe(l.c); Effets.impact(but, "clans", "feu"); if (i % 2 === 0) Sons.jouer("choc.feu"); donner(q, l); encaisser(caseDe(l.c)); }));
    },
    async leviathan(q, el) { // la foudre part du Léviathan, puis saute de voisine en voisine
      const but = caseDe(q.lots[0].c); await elan(el, centre(but)); if (!q.vivant) return; Effets.decharge(el, but); Sons.jouer("choc.eclair"); await att(90);
      while (q.vivant && q.lots.length) { const l = q.lots[0]; donner(q, l); encaisser(caseDe(l.c)); await att(260); }
    },
    async necromants(q, el) { // les âmes du cimetière se rassemblent, puis la carte regagne la main
      Effets.ames(document.getElementById("chef" + q.k), el); await att(560); if (!q.vivant) return; Effets.releve(el); Sons.jouer("divers.releve"); await att(260); if (!q.vivant) return; reprendre(q, q.lots[0], el); await att(760);
    },
    async vaisseau(q, el) { // une âme débarque pour chaque unité rappelée
      await Promise.all([...q.lots].map(async (l, i) => { await att(i * 330); if (!q.vivant) return; if (l.c.startsWith("main")) { Effets.releve(el); return reprendre(q, l, el); } Sons.jouer("tir.ame"); await lancer("ame", centre(el), centre(caseDe(l.c)), { duree: 560 }); if (q.vivant) donner(q, l); }));
    },
    async espionnes(q, el) { // un masque file chez l'adversaire et en rapporte une carte
      const but = q.k === 0 ? document.querySelector("#chef1 img,#chef1 svg") : main(), b = centre(but); await elan(el, b); if (!q.vivant) return; Sons.jouer("divers.prise");
      await lancer("masque", centre(el), b, { duree: 460, tourne: 360 }); if (!q.vivant) return; Effets.masque(but); donner(q, q.lots[0]); await att(420);
    },
    async jumeaux(q, el) { // le Reflet sort de l'unité comme d'un miroir et glisse jusqu'à sa case
      const lot = q.lots[0], a = el.getBoundingClientRect(), but = caseDe(lot.c); Effets.miroir(el); Sons.jouer("divers.masque"); await glisser(double(el, "reflet-vol"), a, but, 560); if (q.vivant) { Effets.miroir(but); donner(q, lot); }
    },
    async orgue(q, el) { // un masque s'envole vers chaque voisine
      const a = centre(el); Effets.onde(el); await Promise.all(q.lots.map(l => lancer("masque", a, centre(caseDe(l.c)), { duree: 460, tourne: 360 }))); if (q.vivant) donner(q, ...q.lots);
    },
    async marionnette(q, el) { // des fils attrapent l'unité visée ; son Reflet est tiré jusqu'à l'autre camp
      const lot = q.lots[0], cible = caseDe(cle(1 - q.k, q.cible)), but = caseDe(lot.c), b = cible.getBoundingClientRect(), f = document.createElementNS(NS, "svg"), main_ = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .3]; };
      f.setAttribute("class", "entree fils"); f.innerHTML = "<path/><path/><path/>"; document.body.append(f); Sons.jouer("divers.prise");
      const tendre = (r, k) => [.12, .5, .88].forEach((c, i) => { const [x, y] = main_(), X = r.left + r.width * c, Y = r.top + 6; f.children[i].setAttribute("d", `M${x + (i - 1) * 14},${y}Q${(x + X) / 2},${(y + Y) / 2 + 40 * (1 - k)} ${x + (X - x) * k},${y + (Y - y) * k}`); });
      await image(340, k => tendre(b, k)); if (!q.vivant) return; Effets.miroir(cible); Sons.jouer("divers.masque"); const d = double(cible, "reflet-vol"); await glisser(d, b, but, 720, () => tendre(d.getBoundingClientRect(), 1)); f.remove(); if (q.vivant) donner(q, lot);
    },
  };
  // Copie volante d'une case, qui glisse d'un endroit à un autre
  function double(el, classe) {
    const d = el.cloneNode(true); for (const a of ["data-k", "data-pos", "data-uid", "aria-label"]) d.removeAttribute(a); d.className = `${el.className.replace(/\b(viser|poser|bouger|choisi|pret|atterri|chute|attend|utile|inerte|couloir)\b/g, "")} entree ${classe}`;
    d.style.setProperty("--tete", getComputedStyle(el).getPropertyValue("--tete")); d.setAttribute("aria-hidden", "true"); d.tabIndex = -1; d.querySelectorAll(".lien,.gain,.destin,.atout,.flot").forEach(x => x.remove()); document.body.append(d); return d;
  }
  const glisser = (d, a, but, duree, suivi) => { const v = but.getBoundingClientRect(); Object.assign(d.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" }); return image(duree, k => { const q = k * k * (3 - 2 * k), s = Math.sin(Math.PI * k); d.style.transform = `translate(${(v.left - a.left) * q}px,${(v.top - a.top) * q - 34 * s}px) rotate(${Math.sin(k * 9) * 5 * (1 - k)}deg) scale(${1 + (v.width / a.width - 1) * q + .06 * s})`; suivi?.(); }).then(() => d.remove()); };

  // L'unité vient de toucher le sol
  async function jouer(q, el) {
    if (!q || !q.vivant) return;
    try { await att(330); if (q.vivant && el?.isConnected === false) el = document.querySelector(`#table [data-uid="${el.dataset.uid}"]`); if (q.vivant && el) await RECETTES[q.id](q, el); }
    catch (e) { console.warn("Entrées :", e.message); } // un effet ne doit jamais bloquer la partie
    if (P === q) finir();
  }
  return { brancher: h => { H = h; }, preparer, suivre, jouer, finir, vider: () => finir(true), fini: () => P ? P.fini : Promise.resolve() };
})();
