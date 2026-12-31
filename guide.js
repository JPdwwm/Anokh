// Partie guidée : cinq tours écrits d'avance contre Sarka, une règle à la fois. Le vrai moteur joue ; ici on choisit
// seulement les cartes distribuées, les coups de l'adversaire, l'action attendue à chaque étape et ce qui est montré.
// Changer un chiffre de cartes.js peut casser le scénario : guide-test.js le rejoue en entier.
const Guide = (() => {
  const CLE = "anokh-guide", TOURS = 5, PORTEE_2 = '<span class="po"><svg aria-hidden="true"><use href="#po-2"/></svg><b>2</b></span>';
  // attendu : l'action demandée (celles qui manquent de précision acceptent tout) ; rien = lire, puis « Suivant »
  // montre : ce que le halo entoure en plus ; degage : ce que le panneau ne doit pas couvrir
  const ETAPES = [
    { tour: 1, titre: "Votre but", texte: "Mettez le chef adverse à 0 PV. Sarka sort blessée d'une autre bataille : il lui en reste 7.", montre: ['#chef1'] },
    { tour: 1, titre: "Piocher", texte: "Au début de chaque tour, une carte sort de votre deck et rejoint votre main.", montre: ['#deck'] },
    { tour: 1, titre: "Poser une unité", texte: "Glissez les <b>Conscrits</b> sur la case jaune, ou touchez la carte puis la case. Ils coûtent 1 ravitaillement, le chiffre en haut à gauche. L'infanterie attaque depuis le front.", attendu: { t: "carte", id: "conscrits", pos: 0 } },
    { tour: 1, titre: "Finir le tour", texte: "Une unité qui arrive attend le tour suivant pour agir. Vous n'avez plus de ravitaillement : finissez le tour.", attendu: { t: "fin" } },

    { tour: 2, titre: "Un ennemi en face", texte: "Sarka a posé des Pillards devant vos Conscrits. Vous avez maintenant 2 ravitaillements : on en gagne 1 de plus à chaque tour.", montre: ['#camp1 [data-pos="0"]'] },
    { tour: 2, titre: "Attaquer", texte: "Touchez vos <b>Conscrits</b>, puis les Pillards. Une unité attaque droit devant elle, dans son couloir. La tête de mort montre qui va tomber, et « reste » les PV de vos Conscrits après la riposte.", attendu: { t: "att", pos: 0, cible: 0 } },
    { tour: 2, titre: "L'artillerie, à l'abri", texte: "Posez le <b>Mortier</b> derrière les Conscrits. L'artillerie tire depuis le soutien ou l'arrière, et ne subit jamais de riposte.", attendu: { t: "carte", id: "mortier", pos: 2 } },
    { tour: 2, titre: "Les liens", texte: "Le lien jaune relie deux unités côte à côte qui s'entraident. Ici, l'infanterie protège l'artillerie : le Mortier subit 1 dégât de moins. Finissez le tour.", montre: ['#camp0 .lien'], degage: ['#camp0 .plein'], attendu: { t: "fin" } },

    { tour: 3, titre: "Un couloir vide est un danger", texte: "Un de vos couloirs était vide, alors les loups ont frappé votre chef : 2 PV perdus. On va réagir.", montre: ['#camp1 [data-pos="1"]'] },
    { tour: 3, titre: "Frapper le chef", texte: "Dans l'autre couloir, c'est Sarka qui n'a plus personne. Touchez votre <b>Mortier</b>, puis Sarka.", attendu: { t: "att", pos: 2, cible: "chef" } },
    { tour: 3, titre: "Fermer le couloir", texte: "Posez les <b>Lanciers</b> face aux loups : ils ne pourront plus atteindre votre chef.", attendu: { t: "carte", id: "lanciers", pos: 1 } },
    { tour: 3, titre: "Se déplacer", texte: "Avec 1 PV, vos <b>Conscrits</b> tomberaient au prochain coup. Reculez-les en diagonale, à côté du Mortier. À chaque tour, une unité attaque ou se déplace, pas les deux.", attendu: { t: "man", a: 0, b: 3 } },
    { tour: 3, titre: "Finir le tour", texte: "Vos deux couloirs sont gardés. Finissez le tour.", attendu: { t: "fin" } },

    { tour: 4, titre: "Le lien a servi", texte: "D'autres loups ont attaqué votre Mortier : 1 dégât au lieu de 2, grâce aux Conscrits juste à côté.", montre: ['#camp0 [data-pos="2"]'] },
    { tour: 4, titre: "L'avantage de type", texte: "Le <b>Mortier</b> tire sur les loups en face de lui avec +1 attaque : l'artillerie bat la cavalerie. De même, la cavalerie bat l'infanterie, et l'infanterie bat l'artillerie.", attendu: { t: "att", pos: 2, cible: 0 } },
    { tour: 4, titre: "La portée", texte: `La portée ${PORTEE_2} est le nombre d'ennemis que l'unité peut viser dans son couloir, en partant du front. Avec 2, vos <b>Lanciers</b> atteignent les Pillards cachés derrière les loups. Attaquez-les.`, montre: ['#camp0 [data-pos="1"] .po'], attendu: { t: "att", pos: 1, cible: 3 } },
    { tour: 4, titre: "Le pouvoir du chef", texte: "Les Pillards ont riposté. Une fois par tour, pour 2 ravitaillements, votre chef agit. Touchez son <b>pouvoir</b>, puis les Lanciers, pour leur rendre 2 PV.", attendu: { t: "pouvoir", cible: 1 } },
    { tour: 4, titre: "Finir le tour", texte: "Aucune de vos cartes n'est jouable avec 2 ravitaillements. Finissez le tour.", attendu: { t: "fin" } },

    { tour: 5, titre: "Sarka se défend", texte: "Des Guerriers arrivent en renfort, et ses deux couloirs sont gardés. La carte que vous venez de piocher est la réponse.", montre: ['#main .carte:last-child'] },
    { tour: 5, titre: "Jouer un ordre", texte: "Le <b>Tir de barrage</b> touche toutes les unités ennemies, sans se soucier des couloirs. Glissez-le sur le terrain, ou touchez-le deux fois.", attendu: { t: "carte", id: "barrage" } },
    { tour: 5, titre: "Le coup final", texte: "La voie est libre. Attaquez Sarka avec les <b>Lanciers</b> et le <b>Mortier</b>, dans l'ordre que vous voulez.", attendu: { t: "att", cible: "chef" }, reste: true },
  ];
  // Ce que joue Sarka, tour par tour
  const ADVERSAIRE = [
    [{ t: "carte", id: "pillards", pos: 0 }],
    [{ t: "carte", id: "loups", pos: 1 }, { t: "att", pos: 1, cible: "chef" }],
    [{ t: "carte", id: "pillards", pos: 3 }, { t: "carte", id: "loups", pos: 0 }, { t: "att", pos: 0, cible: 2 }],
    [{ t: "carte", id: "guerriers", pos: 0 }, { t: "carte", id: "guerriers", pos: 3 }],
  ];
  // Mains de départ, puis cartes piochées dans l'ordre. La première carte piochée est déjà dans la main, face cachée.
  const MAINS = [["garde", "canon", "conscrits"], ["pillards", "loups", "loups", "pillards", "guerriers", "guerriers"]], PIOCHE = ["mortier", "lanciers", "marcheur", "barrage"];

  let i = -1, coups = 0, vuLe = 0, etat = null, minuteur = 0, montree = -1, quitter = () => {}, redessiner = () => {};
  const etape = () => ETAPES[i];
  const correspond = (a, x, id) => !!a && a.t === x.t && (a.id === undefined || a.id === id) && ["pos", "cible", "a", "b"].every(c => a[c] === undefined || a[c] === x[c]);
  function preparer() {
    const s = nouvellePartie("pacte", "clans", 2, 0);
    [0, 1].forEach(k => {
      const p = s.j[k], reste = [...p.deck, ...p.main], prendre = l => l.map(id => reste.splice(reste.indexOf(id), 1)[0]), main = prendre(MAINS[k]), suite = k ? [] : prendre(PIOCHE);
      p.main = main; p.deck = [...reste, ...suite.reverse()];
    });
    s.j[1].pv = 7; i = 0; coups = 0; montree = -1; return s;
  }

  // --- Le panneau et les halos ---
  let panneau, halos;
  function creer() {
    if (panneau) return;
    panneau = document.createElement("section"); panneau.id = "guide"; panneau.hidden = true; panneau.setAttribute("aria-label", "Partie guidée");
    panneau.innerHTML = '<header><span></span><button type="button" class="sortir">Quitter</button></header><div aria-live="polite"><h2></h2><p></p></div><button type="button" class="fort suivant">Suivant</button>';
    halos = document.createElement("div"); halos.id = "halos"; halos.setAttribute("aria-hidden", "true"); document.body.append(halos, panneau);
    panneau.querySelector(".suivant").addEventListener("click", () => { if (etape() && !etape().attendu) { avancer(0); redessiner(); } });
    panneau.querySelector(".sortir").addEventListener("click", () => quitter());
    for (const t of ["resize", "scroll"]) addEventListener(t, () => { if (i >= 0) { placer(); entourer(); } }, { capture: true, passive: true });
  }
  const $$ = q => [...document.querySelectorAll(q)], case_ = (k, pos) => pos === "chef" ? "#chef" + k : `#camp${k} [data-pos="${pos}"]`;
  const carte = id => { const n = etat.s.j[0].main.indexOf(id); return n < 0 ? null : `#main [data-i="${n}"]`; };
  // Ce qu'il faut toucher : [d'abord, ensuite]
  function reperes() {
    const e = etape(), a = e.attendu; if (e.reste) return [etat.s.j[0].plateau.map((u, p) => u && !u.att && p !== 3 ? case_(0, p) : null).filter(Boolean).join(), "#chef1"];
    if (!a) return [e.montre.join()];
    return a.t === "fin" ? ["#b-fin"] : a.t === "carte" ? [carte(a.id), a.pos === undefined ? carte(a.id) : case_(0, a.pos)] : a.t === "att" ? [case_(0, a.pos), case_(1, a.cible)] : a.t === "man" ? [case_(0, a.a), case_(0, a.b)] : ["#b-pouvoir", case_(0, a.cible)];
  }
  function choisi() { // la première moitié du geste est-elle faite ?
    const { sel, s } = etat, a = etape().attendu; if (!sel || !a) return false;
    return a.t === "carte" ? sel.t === "carte" && s.j[0].main[sel.i] === a.id : a.t === "pouvoir" ? sel.t === "pouvoir" && !sel.refus : sel.t === "unite" && (a.t === "man" ? sel.pos === a.a : a.pos === undefined ? sel.pos !== 3 : sel.pos === a.pos);
  }
  const visible = () => i >= 0 && etat && !etat.occupe && etat.s.cur === 0 && etat.s.gagnant === null;
  function entourer() {
    if (!visible() || montree !== i) return halos.replaceChildren();
    const r = reperes(), q = [(choisi() && r[1]) || r[0], ...(etape().attendu ? etape().montre || [] : [])].filter(Boolean).join(); if (!q) return halos.replaceChildren();
    const l = $$(q).map(e => e.getBoundingClientRect()).filter(b => b.width);
    while (halos.children.length > l.length) halos.lastChild.remove(); while (halos.children.length < l.length) halos.append(document.createElement("i"));
    l.forEach((b, n) => { halos.children[n].style.cssText = `left:${b.left - 5}px;top:${b.top - 5}px;width:${b.width + 10}px;height:${b.height + 10}px`; });
  }
  // Le panneau se pose là où il ne cache ni ce qu'il faut toucher, ni le chemin entre les deux
  function placer() {
    if (panneau.hidden) return;
    const L = document.documentElement.clientWidth, H = innerHeight, w = panneau.offsetWidth, h = panneau.offsetHeight, m = 8, e = etape();
    const B = [...reperes(), ...(e.montre || []), ...(e.degage || [])].filter(Boolean).flatMap(q => $$(q)).map(x => x.getBoundingClientRect()).filter(b => b.width); if (!B.length) return;
    const tout = { left: Math.min(...B.map(b => b.left)), right: Math.max(...B.map(b => b.right)), top: Math.min(...B.map(b => b.top)), bottom: Math.max(...B.map(b => b.bottom)) }, cx = (tout.left + tout.right) / 2, cy = (tout.top + tout.bottom) / 2;
    const commun = (b, x, y, g) => Math.max(0, Math.min(b.right + g, x + w) - Math.max(b.left - g, x)) * Math.max(0, Math.min(b.bottom + g, y + h) - Math.max(b.top - g, y));
    const main = document.getElementById("rangee").getBoundingClientRect(), table = document.getElementById("table").getBoundingClientRect(), droite = Math.min(L, table.right) - w - m, gauche = Math.max(m, table.left + m);
    let mieux = null;
    for (let y = m; y <= Math.max(m, H - h - m); y += 12) for (let c = 0; c <= 8; c++) {
      const x = Math.max(m, gauche + (droite - gauche) * c / 8), v = B.reduce((t, b) => t + commun(b, x, y, 10) * 60, 0) + commun(tout, x, y, 0) * 4 + commun(main, x, y, 0) * 3 + Math.hypot(x + w / 2 - cx, y + h / 2 - cy) * 40;
      if (!mieux || v < mieux.v) mieux = { v, x, y };
    }
    panneau.style.left = mieux.x + "px"; panneau.style.top = mieux.y + "px";
  }
  function montrer() {
    clearTimeout(minuteur); if (!visible()) return; const e = etape();
    if (montree !== i) {
      montree = i; panneau.querySelector("header span").textContent = `Partie guidée, tour ${e.tour} sur ${TOURS}`; panneau.querySelector("h2").textContent = e.titre; panneau.querySelector("p").innerHTML = e.texte; panneau.querySelector(".suivant").hidden = !!e.attendu;
      panneau.hidden = false; if (e.attendu?.id) document.querySelector(carte(e.attendu.id))?.scrollIntoView({ block: "nearest", inline: "center" }); placer();
      if (!Mouvement.matches) panneau.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
    }
    entourer();
  }
  function cacher() { panneau.hidden = true; halos.replaceChildren(); }
  function avancer(delai) { i++; cacher(); clearTimeout(minuteur); vuLe = performance.now() + delai; suivre(etat); }
  // Appelé après chaque dessin du jeu : { s, sel, occupe, aPiocher }
  function suivre(e) {
    if (i < 0) return; etat = e;
    if (!visible()) { clearTimeout(minuteur); return cacher(); }
    if (e.aPiocher) return cacher(); // la carte arrive, le panneau attend
    const reste = vuLe - performance.now(); if (montree === i && !panneau.hidden) return entourer();
    montree = -1; clearTimeout(minuteur); if (reste > 0) { cacher(); minuteur = setTimeout(montrer, reste); } else montrer();
  }
  return {
    get actif() { return i >= 0; },
    get deja() { try { return localStorage.getItem(CLE) === "fait"; } catch { return false; } },
    brancher(f, g) { quitter = f; redessiner = g; },
    preparer() { creer(); return preparer(); },
    arreter() { if (i < 0) return; i = -1; etat = null; clearTimeout(minuteur); cacher(); },
    finir() { try { localStorage.setItem(CLE, "fait"); } catch {} },
    permet: (s, x) => i < 0 || correspond(etape().attendu, x, x.t === "carte" ? s.j[0].main[x.i] : undefined),
    // Le joueur vient d'agir : étape suivante, sauf si celle-ci demande plusieurs coups
    apres(x, id) { if (x.t === "pioche") { vuLe = performance.now() + (Mouvement.matches ? 0 : 2050); montree = -1; return; } if (i >= 0 && correspond(etape().attendu, x, id) && !etape().reste) { i++; vuLe = performance.now() + ({ fin: 0 }[x.t] ?? 1100); } },
    adversaire(s) {
      if (i < 0) return null; const p = s.j[1], c = ADVERSAIRE[p.tours - 1]?.[coups++]; if (!c) { coups = 0; return { t: "fin" }; }
      return c.t === "carte" ? { t: "carte", i: p.main.indexOf(c.id), pos: c.pos } : { ...c };
    },
    suivre,
    // Une action hors de l'étape : le panneau se rappelle au joueur
    rappeler() { if (i >= 0 && !panneau.hidden && !Mouvement.matches) panneau.animate([0, -7, 7, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), 280); },
    etat: () => ({ i, total: ETAPES.length, titre: etape()?.titre, attendu: etape()?.attendu, visible: !!panneau && !panneau.hidden }),
  };
})();
