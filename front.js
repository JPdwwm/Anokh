// Ligne de front entre les deux camps : les éléments de chaque armée poussent l'un contre l'autre et se heurtent sur une ligne mouvante.
// Flammes (Clans), arcs électriques (Orage), brume et âmes (Légion), vapeur et étincelles d'or (Pacte), rubans et pétales (Cour).
// La ligne penche vers le chef le plus blessé. Repère du dessin : u le long de la ligne, v en travers, négatif du côté du joueur.
const Front = (() => {
  const h = (a, b) => a + Math.random() * (b - a), un = l => l[Math.random() * l.length | 0], TAU = Math.PI * 2, borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const accueil = document.getElementById("d-nouvelle"), table = document.getElementById("table"), sol = document.getElementById("no-mans-land"), camp = document.getElementById("camp0");
  const toile = document.createElement("canvas"), G = toile.getContext("2d"); toile.className = "front"; toile.setAttribute("aria-hidden", "true");
  const DEBORD = 22; // la toile mord un peu sur les deux camps, sous les cases
  const cotes = [{ f: null, P: [], du: 0 }, { f: null, P: [], du: 0 }];
  let U = 0, W = 0, couche = false, e = 1, T = h(0, 99), penche = 0, but = 0, avant = 0, actif = false, chocs = [], etincelles = [];

  const taches = {};
  function tache(coul, coeur) {
    const cle = coul + coeur; if (taches[cle]) return taches[cle];
    const c = document.createElement("canvas"), g = c.getContext("2d"), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); c.width = c.height = 64;
    if (coeur) f.addColorStop(0, "#fff"); f.addColorStop(coeur ? .16 : 0, `rgba(${coul},.9)`); f.addColorStop(.45, `rgba(${coul},.3)`); f.addColorStop(1, `rgba(${coul},0)`); g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    return taches[cle] = c;
  }
  const poser = (img, u, v, ru, rv, o) => { if (o < .01) return; G.globalAlpha = Math.min(1, o); G.drawImage(img, u - ru, v - rv, 2 * ru, 2 * rv); };
  // La ligne de contact : une houle lente, un frisson, et les bosses des chocs
  const ligne = u => {
    let v = penche + W * (.13 * Math.sin(u * .017 + T * .9) + .09 * Math.sin(u * .041 - T * 1.7) + .05 * Math.sin(u * .11 + T * 3.1));
    for (const c of chocs) { const d = (u - c.u) / 26; if (d > -3 && d < 3) v += c.s * W * .34 * Math.exp(-d * d) * Math.sin(Math.PI * c.age); }
    return borne(v, -W * .6, W * .6);
  };
  const trace = (ecart = 0, pas = 7) => { G.beginPath(); for (let u = 0; ; u += pas) { const x = Math.min(u, U); u ? G.lineTo(x, ligne(x) + ecart) : G.moveTo(x, ligne(x) + ecart); if (u >= U) break; } };

  // Une armée : couleurs, débit de particules pour 100 px, naissance et dessin. s vaut -1 du côté du joueur, 1 en face.
  const lancer = (c, s, p) => c.P.push({ u: h(0, U), v: s * W * h(.55, 1), vu: h(-8, 8), vv: -s * h(24, 52), age: 0, vie: h(.7, 1.3), a: h(0, 9), ...p });
  const ARMEES = {
    clans: {
      c: "255,96,24", vif: "255,190,90", debit: 17, naitre: (c, s) => lancer(c, s, { r: h(9, 18), monte: h(20, 60) }),
      dessin(p, k) { G.globalCompositeOperation = "lighter"; poser(tache(k < .35 ? "255,170,60" : "255,84,20", 0), p.u, p.v, p.r * (couche ? 1.5 : .8) * (1 - .5 * k), p.r * (couche ? .8 : 1.5) * (1 - .5 * k), .75 * Math.sin(Math.PI * k ** .6)); if (p.a > 6) poser(tache("255,170,70", 1), p.u, p.v, 3.5, 3.5, 1 - k); },
    },
    orage: {
      c: "70,150,255", vif: "190,226,255", debit: 3, naitre: (c, s) => lancer(c, s, { r: h(9, 15) }),
      dessin(p, k) { G.globalCompositeOperation = "lighter"; poser(tache("80,160,255", 0), p.u, p.v, p.r, p.r, .5 * Math.sin(Math.PI * k)); },
      // Deux ou trois arcs qui rampent derrière la ligne ; chacun s'éteint en douceur pendant qu'un autre naît
      fond(c, s, dt) {
        c.arcs ??= []; const n = Math.max(2, Math.round(U / 95)); while (c.arcs.length < n) { const l = h(70, 150), u0 = h(-20, U - l + 20), pts = []; for (let u = 0; u <= l; u += h(7, 14)) pts.push([u0 + u, h(-.26, .26) * W]); c.arcs.push({ pts, d: h(.12, .5) * W, age: 0, vie: h(.45, .9) }); }
        c.arcs = c.arcs.filter(a => (a.age += dt) < a.vie); G.globalCompositeOperation = "lighter"; G.lineJoin = "round";
        for (const a of c.arcs) { const o = Math.sin(Math.PI * a.age / a.vie); G.beginPath(); a.pts.forEach(([u, v], i) => { const y = ligne(u) + s * a.d + v; i ? G.lineTo(u, y) : G.moveTo(u, y); }); for (const [l, t, q] of [[6, "#3f8dff", .35], [1.6, "#e9f5ff", .95]]) { G.lineWidth = l; G.strokeStyle = t; G.globalAlpha = o * q; G.stroke(); } }
      },
    },
    brumes: {
      c: "70,214,140", vif: "190,255,220", debit: 8, naitre: (c, s) => lancer(c, s, Math.random() < .25 ? { r: h(5, 8), ame: 1, vie: h(1.2, 2) } : { r: h(16, 28), vie: h(1.4, 2.4), vv: -s * h(12, 26) }),
      dessin(p, k) { const o = Math.sin(Math.PI * k); G.globalCompositeOperation = "lighter"; if (p.ame) { p.u += Math.sin(T * 5 + p.a) * .6; poser(tache("110,255,176", 1), p.u, p.v, p.r, p.r, o); } else poser(tache(p.a > 5 ? "150,120,230" : "120,210,170", 0), p.u, p.v, p.r * 1.6, p.r * .8, .6 * o); },
    },
    pacte: {
      c: "255,178,64", vif: "255,226,150", debit: 18, naitre: (c, s) => lancer(c, s, Math.random() < .4 ? { r: h(10, 18), vapeur: 1, monte: h(10, 30) } : { r: h(6, 11), vv: -s * h(60, 110), vu: h(-30, 30), vie: h(.4, .8) }),
      dessin(p, k) { if (p.vapeur) { G.globalCompositeOperation = "source-over"; poser(tache("214,220,214", 0), p.u, p.v, p.r * (1 + k), p.r * (1 + k), .42 * Math.sin(Math.PI * k)); return; } G.globalCompositeOperation = "lighter"; const n = Math.hypot(p.vu, p.vv); G.globalAlpha = 1 - k; G.strokeStyle = "#ffd070"; G.lineWidth = 1.5; G.beginPath(); G.moveTo(p.u, p.v); G.lineTo(p.u - p.vu / n * p.r, p.v - p.vv / n * p.r); G.stroke(); },
    },
    masques: {
      c: "255,70,150", vif: "255,190,222", debit: 9, naitre: (c, s) => lancer(c, s, { r: h(3.5, 6), t: un(["#ff5fa8", "#ff9cc9", "#e8307f", "#ffd9ea"]), vie: h(1, 1.8), vv: -s * h(16, 34) }),
      dessin(p, k) { G.globalCompositeOperation = "source-over"; G.save(); G.translate(p.u, p.v); G.rotate(T * 2 + p.a); G.scale(1, .3 + .7 * Math.abs(Math.sin(T * 2.4 + p.a))); G.globalAlpha = Math.sin(Math.PI * k ** .7); G.fillStyle = p.t; G.beginPath(); G.ellipse(0, 0, p.r, p.r * .6, 0, 0, TAU); G.fill(); G.restore(); },
      fond(c, s) { // deux rubans de soie qui ondulent le long de la ligne
        G.globalCompositeOperation = "lighter"; for (const [d, q, l, t] of [[.2, 0, 3, "#ff4a9c"], [.4, 2, 2, "#ff9cc9"]]) { G.beginPath(); for (let u = 0; u <= U + 7; u += 7) { const v = ligne(u) + s * W * (d + .14 * Math.sin(u * .045 + T * 1.6 + q)); u ? G.lineTo(u, v) : G.moveTo(u, v); } G.lineWidth = l; G.strokeStyle = t; G.globalAlpha = .6; G.stroke(); }
      },
    },
  };

  function mesurer() {
    const t = table.getBoundingClientRect(), r = sol.getBoundingClientRect(); couche = r.height > r.width; const l = r.width + (couche ? 2 * DEBORD : 0), ht = r.height + (couche ? 0 : 2 * DEBORD); if (l < 2 || ht < 2) return;
    U = couche ? ht : l; W = (couche ? l : ht) / 2; e = Math.min(devicePixelRatio || 1, Mouvement.leger ? 1 : 1.5); const x = Math.round(l * e), y = Math.round(ht * e);
    if (toile.width !== x || toile.height !== y) { toile.width = x; toile.height = y; }
    Object.assign(toile.style, { left: r.left - t.left - table.clientLeft - (couche ? DEBORD : 0) + "px", top: r.top - t.top - table.clientTop - (couche ? 0 : DEBORD) + "px", width: l + "px", height: ht + "px" });
  }
  function avancer(dt, q) {
    T += dt; penche += (but * W * .3 - penche) * Math.min(1, dt * 1.5);
    chocs = chocs.filter(c => (c.age += dt * 1.4) < 1);
    if (Math.random() < dt * U / 200) { const s = un([-1, 1]), u = h(0, U), v = ligne(u); chocs.push({ u, s, age: 0 }); for (let i = Math.round(9 * q); i--;) etincelles.push({ u, v, vu: h(-90, 90), vv: s * h(-10, 90), age: 0, vie: h(.25, .6), k: i % 2 }); }
    cotes.forEach((c, k) => {
      const A = ARMEES[c.f], s = k ? 1 : -1; if (!A) return;
      for (c.du += A.debit * U / 100 * q * dt; c.du > 1; c.du--) A.naitre(c, s);
      c.P = c.P.filter(p => {
        p.age += dt / p.vie; p.u += p.vu * dt; p.v += p.vv * dt; if (p.monte) couche ? p.u -= p.monte * dt : p.v += p.monte * .3 * dt;
        const d = (p.v - ligne(p.u)) * s; if (d < 0) { p.v = ligne(p.u); p.vv = s * Math.abs(p.vv) * .35; p.vu *= 1.6; p.age += .12; } // arrêté net par l'autre armée
        return p.age < 1;
      });
    });
    etincelles = etincelles.filter(p => { p.age += dt / p.vie; p.u += p.vu * dt; p.v += p.vv * dt; return p.age < 1; });
  }
  function peindre(dt) {
    G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = "source-over"; G.clearRect(0, 0, toile.width, toile.height);
    couche ? G.setTransform(0, e, e, 0, W * e, 0) : G.setTransform(e, 0, 0, -e, 0, W * e);
    cotes.forEach((c, k) => {
      const A = ARMEES[c.f], s = k ? 1 : -1; if (!A) return; G.save();
      trace(); G.lineTo(U, s * W); G.lineTo(0, s * W); G.closePath(); G.clip();
      const f = G.createLinearGradient(0, penche, 0, s * W); f.addColorStop(0, `rgba(${A.c},.62)`); f.addColorStop(.45, `rgba(${A.c},.24)`); f.addColorStop(1, `rgba(${A.c},0)`); G.globalAlpha = 1; G.fillStyle = f; G.fillRect(0, -W, U, 2 * W);
      A.fond?.(c, s, dt); for (const p of c.P) A.dessin(p, p.age); G.restore();
    });
    // Le contact : un halo de chaque couleur de son côté, puis un cœur presque blanc
    G.globalCompositeOperation = "lighter"; G.lineJoin = G.lineCap = "round";
    cotes.forEach((c, k) => { const A = ARMEES[c.f]; if (!A) return; trace((k ? 1 : -1) * 4); G.strokeStyle = `rgb(${A.c})`; G.lineWidth = 9; G.globalAlpha = .26; G.stroke(); });
    // Le trait s'épaissit et s'éteint par endroits, pour rester une mêlée et non un tube de néon
    for (let u = 0, v = ligne(0); u < U; u += 6) {
      const x = Math.min(u + 6, U), y = ligne(x), f = .5 + .3 * Math.sin(u * .05 + T * 2.3) + .2 * Math.sin(u * .023 - T * 1.4), k = Math.sin(u * .031 + T * 1.1) > 0 ? 1 : 0;
      G.beginPath(); G.moveTo(u, v); G.lineTo(x, y); G.strokeStyle = `rgb(${ARMEES[cotes[k].f]?.vif || "255,255,255"})`; G.globalAlpha = .12 + .5 * f; G.lineWidth = .8 + 3.4 * f * f; G.stroke(); v = y;
    }
    for (const c of chocs) { const o = Math.sin(Math.PI * c.age); poser(tache(ARMEES[cotes[c.s > 0 ? 0 : 1].f]?.vif || "255,255,255", 1), c.u, ligne(c.u), 20 * o, 20 * o, .7 * o); }
    for (const p of etincelles) poser(tache(ARMEES[cotes[p.k].f]?.vif || "255,255,255", 1), p.u, p.v, 3, 3, 1 - p.age);
  }
  function fixe() { mesurer(); if (!W || !cotes[0].f) return; for (let i = 45; i--;) avancer(.033, 1); peindre(0); } // effets coupés : une image arrêtée
  function image(t) {
    if (!actif) return; requestAnimationFrame(image); if (accueil.open || !W) { avant = t; return; }
    const brut = (t - avant) / 1000; if (brut < 1 / (Mouvement.leger || Mouvement.tactile ? 30 : 60) - .004) return; avant = t; const dt = borne(brut, 0, .05);
    try { avancer(dt, Mouvement.leger ? .5 : 1); peindre(dt); } catch (x) { console.warn("Front :", x.message); actif = false; } // jamais de blocage de la partie
  }
  function regler() {
    if (!toile.isConnected) table.append(toile); mesurer();
    if (Mouvement.matches) { actif = false; fixe(); return; }
    if (!actif) { actif = true; avant = performance.now(); requestAnimationFrame(image); }
  }
  addEventListener("mouvement", regler);
  const oeil = new ResizeObserver(() => Mouvement.matches ? fixe() : mesurer()); for (const x of [table, sol, camp]) oeil.observe(x);
  regler();
  return {
    // Appelé à chaque affichage du jeu : armées présentes, et la ligne penche vers le chef le plus blessé
    suivre(s) {
      let neuf = false; s.j.forEach((p, k) => { const c = cotes[k]; if (c.f !== p.f) { c.f = p.f; c.P = []; c.arcs = null; neuf = true; } });
      const b = borne((s.j[0].pv - s.j[1].pv) / 15, -1, 1); if (b !== but) neuf = true; but = b; if (neuf && Mouvement.matches) { penche = but * W * .3; fixe(); }
    },
    etat: () => ({ actif, U: Math.round(U), W: Math.round(W), couche, penche: +penche.toFixed(1), n: cotes.map(c => c.P.length), f: cotes.map(c => c.f) }),
  };
})();
