// Terrain vivant : chaque camp a la météo de son armée. Pluie et éclairs lointains (Orage), braises et cendres (Clans),
// brume rampante et feux follets (Légion), jets de vapeur (Pacte), pétales et lampions (Cour). Deux canvas 2D : « fond » passe sous les cases,
// « devant » passe très légèrement par-dessus. Le camp d'un chef presque mort s'assombrit et sa météo s'emballe.
const Terrain = (() => {
  const h = (a, b) => a + Math.random() * (b - a), un = l => l[Math.random() * l.length | 0], TAU = Math.PI * 2;
  const accueil = document.getElementById("d-nouvelle"), table = document.getElementById("table"), camps = [0, 1].map(k => document.getElementById("camp" + k));
  const toiles = ["fond", "devant"].map(n => { const c = document.createElement("canvas"); c.className = "terrain " + n; c.setAttribute("aria-hidden", "true"); return c; });
  const [F, D] = toiles.map(c => c.getContext("2d"));
  const cotes = [0, 1].map(() => ({ f: null, x: 0, y: 0, l: 0, h: 0, peril: 0, but: 0, P: [], T: 0, eclair: null, dans: h(2, 5) }));
  let actif = false, avant = 0, lent = .016, baisse = 0, L = 0, H = 0;
  const tactile = matchMedia("(pointer:coarse)").matches;
  const niveau = () => Mouvement.leger ? { n: .35, res: .75, ips: 30, devant: false } : baisse ? { n: .55, res: 1, ips: 30, devant: false } : { n: tactile ? .7 : 1, res: 1.25, ips: tactile ? 30 : 60, devant: true };

  // Volutes : une tache floue irrégulière par couleur, dessinée une seule fois
  const volutes = {};
  function volute(coul) {
    if (volutes[coul]) return volutes[coul];
    const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 160;
    for (let i = 0; i < 34; i++) {
      const a = h(0, TAU), d = h(0, 1) ** .7 * 44, x = 80 + Math.cos(a) * d, y = 80 + Math.sin(a) * d * .8, r = h(14, 34), f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, `rgba(${coul},.16)`); f.addColorStop(1, `rgba(${coul},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    return volutes[coul] = c;
  }
  const lueurs = {};
  function lueur(coul) {
    if (lueurs[coul]) return lueurs[coul];
    const c = document.createElement("canvas"), g = c.getContext("2d"), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); c.width = c.height = 64;
    f.addColorStop(0, "rgba(255,255,255,1)"); f.addColorStop(.14, `rgba(${coul},.95)`); f.addColorStop(.4, `rgba(${coul},.28)`); f.addColorStop(1, `rgba(${coul},0)`); g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    return lueurs[coul] = c;
  }
  const poser = (g, img, x, y, l, ht, o, a = 0) => { if (o < .004) return; g.globalAlpha = Math.min(1, o); if (a) { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(img, -l / 2, -ht / 2, l, ht); g.restore(); } else g.drawImage(img, x - l / 2, y - ht / 2, l, ht); };
  const cloche = k => Math.sin(Math.PI * Math.max(0, Math.min(1, k))); // apparaît puis s'efface

  // Une météo : semer() crée les particules permanentes, peindre() les fait vivre. d vaut 1 au calme, 2 quand le chef va tomber.
  const METEO = {
    orage: {
      semer(c, n) {
        const goutte = dev => ({ t: "goutte", dev, x: h(0, c.l), y: h(0, c.h), z: h(.55, 1), peril: Math.random() });
        for (let i = c.l * c.h / 950 * n; i-- > 0;) c.P.push(goutte(false));
        for (let i = c.l * c.h / 9000 * n; i-- > 0;) c.P.push(goutte(true));
        for (let i = 44 * n; i-- > 0;) c.P.push({ t: "rond", age: h(0, 1), x: h(0, c.l), y: h(0, c.h), v: h(1.4, 2.4) });
        for (let i = 7 * n + 2; i-- > 0;) c.P.push({ t: "nue", x: h(0, c.l), y: h(-.1, .9) * c.h, r: h(.5, 1) * c.h, v: h(-26, -12) });
      },
      peindre(c, dt, d) {
        const pluie = [[], []];
        for (const p of c.P) {
          if (p.t === "nue") { p.x += p.v * d * dt; if (p.x < -p.r * 1.3) p.x = c.l + p.r * 1.3; poser(F, volute("24,38,66"), p.x, p.y, p.r * 2.6, p.r, .75); }
          else if (p.t === "rond") { p.age += dt * p.v; if (p.age > 1) { p.age = 0; p.x = h(0, c.l); p.y = h(0, c.h); } F.globalAlpha = .75 * (1 - p.age); F.strokeStyle = "#cfe6ff"; F.lineWidth = 1; F.beginPath(); F.ellipse(p.x, p.y, 1 + 9 * p.age, .5 + 3 * p.age, 0, 0, TAU); F.stroke(); }
          else { if (d < 1.5 && p.peril > .6) continue; const v = 620 * p.z; p.y += v * dt; p.x -= v * .2 * dt; if (p.y > c.h + 20) { p.y = h(-30, -5); p.x = h(0, c.l * 1.15); } if (p.x < -10) p.x += c.l + 20; pluie[+p.dev].push(p); }
        }
        for (const [g, l, o, e] of [[F, pluie[0], .62, 1.3], [D, pluie[1], .32, 1.7]]) { g.globalAlpha = o; g.strokeStyle = "#c4deff"; g.lineWidth = e; g.beginPath(); for (const p of l) { const q = 30 * p.z; g.moveTo(p.x, p.y); g.lineTo(p.x + q * .2, p.y - q); } g.stroke(); }
        // Éclair lointain : rare, bref et doux, pour ne jamais éblouir
        if ((c.dans -= dt) < 0) {
          c.dans = d > 1.5 ? h(4, 7) : h(7, 14); const pts = [], ram = []; let x = h(.08, .92) * c.l, y = -5;
          while (y < c.h * .8) { pts.push([x, y]); if (pts.length > 2 && Math.random() < .28) { const s = un([-1, 1]), r = [[x, y]]; let a = x, b = y; for (let i = 3; i--;) r.push([a += s * h(8, 26), b += h(6, 18)]); ram.push(r); } x += h(-24, 24); y += h(9, 24); }
          c.eclair = { age: 0, traits: [pts, ...ram] };
        }
        if (c.eclair) {
          const e = c.eclair; e.age += dt; const o = Math.exp(-e.age * 5.5);
          if (e.age > .9) c.eclair = null; else {
            F.globalAlpha = o * .38; F.fillStyle = "#a9ccff"; F.fillRect(0, 0, c.l, c.h);
            F.lineJoin = F.lineCap = "round"; e.traits.forEach((l, i) => { F.beginPath(); l.forEach(([x, y], j) => j ? F.lineTo(x, y) : F.moveTo(x, y)); for (const [w, s, q] of [[i ? 5 : 11, "#4d9dff", .28], [i ? 1 : 2.2, "#f4faff", 1]]) { F.lineWidth = w; F.strokeStyle = s; F.globalAlpha = o * q; F.stroke(); } });
          }
        }
      },
    },
    clans: {
      semer(c, n) {
        for (let i = 5 * n + 2; i-- > 0;) c.P.push({ t: "fumee", x: h(0, c.l), y: h(0, c.h), r: h(.35, .7) * c.h, v: h(8, 20), s: h(0, 9) });
        for (let i = c.l * c.h / 2000 * n; i-- > 0;) c.P.push({ t: "braise", x: h(0, c.l), y: h(0, c.h), r: 4 + 9 * Math.random() ** 2, v: h(22, 70), s: h(0, 9), peril: Math.random() });
        for (let i = c.l * c.h / 3800 * n; i-- > 0;) c.P.push({ t: "cendre", x: h(0, c.l), y: h(0, c.h), r: h(1.2, 3), v: h(12, 34), s: h(0, 9) });
      },
      peindre(c, dt, d) {
        const T = c.T, pouls = .26 + .05 * Math.sin(T * 1.7) + .03 * Math.sin(T * 4.3), f = F.createLinearGradient(0, c.h, 0, c.h * .25);
        f.addColorStop(0, "#ff5a14"); f.addColorStop(1, "#ff5a1400"); F.globalCompositeOperation = "lighter"; F.globalAlpha = pouls * d; F.fillStyle = f; F.fillRect(0, 0, c.l, c.h); F.globalCompositeOperation = "source-over";
        for (const p of c.P) {
          if (p.t === "fumee") { p.x += p.v * d * dt; p.y -= p.v * .3 * dt; if (p.x > c.l + p.r * 1.3) { p.x = -p.r * 1.3; p.y = h(.2, 1) * c.h; } poser(F, volute("30,20,18"), p.x, p.y, p.r * 2.6, p.r * 1.3, .7); }
          else if (p.t === "cendre") {
            p.y += p.v * d * dt; p.x += (14 + Math.sin(T * 1.3 + p.s) * 16) * dt; if (p.y > c.h + 5) { p.y = -5; p.x = h(-.1, 1) * c.l; } if (p.x > c.l + 5) p.x = -5;
            F.globalAlpha = .8; F.fillStyle = p.s > 4.5 ? "#c9bcb2" : "#85766e"; const q = Math.abs(Math.sin(T * 2 + p.s)) * .7 + .3; F.fillRect(p.x, p.y, p.r * 1.4, p.r * q);
          } else {
            if (d < 1.5 && p.peril > .6) continue; p.y -= p.v * d * dt; p.x += Math.sin(T * 1.8 + p.s) * 22 * dt; if (p.y < -8) { p.y = c.h + 8; p.x = h(0, c.l); }
            F.globalCompositeOperation = "lighter"; poser(F, lueur("255,122,38"), p.x, p.y, p.r * 2, p.r * 2, (.7 + .3 * Math.sin(T * 7 + p.s * 5)) * Math.min(1, .4 + p.y / c.h)); F.globalCompositeOperation = "source-over";
          }
        }
      },
    },
    brumes: {
      semer(c, n) {
        for (let i = 30 * n + 4; i-- > 0;) c.P.push({ t: "brume", dev: i < 6 * n, x: h(-.1, 1.1) * c.l, y: un([.28, .61, .95]) * c.h + h(-8, 8), r: h(.26, .48) * c.h, v: h(9, 26) * un([-1, 1]), s: h(0, 9), c: un(["196,238,220", "176,160,226", "150,214,190"]) });
        for (let i = 6 * n + 2; i-- > 0;) c.P.push({ t: "feu", x: h(0, c.l), y: h(0, c.h), s: h(0, 99), r: h(13, 24) });
      },
      peindre(c, dt, d) {
        const T = c.T;
        for (const p of c.P) {
          if (p.t === "brume") { p.x += p.v * d * dt; const m = p.r * 2.4; if (p.x > c.l + m) p.x = -m; if (p.x < -m) p.x = c.l + m; poser(p.dev ? D : F, volute(p.c), p.x, p.y + Math.sin(T * .4 + p.s) * 7, p.r * 4.6, p.r * 1.7, (p.dev ? .26 : 1) * (.7 + .3 * Math.sin(T * .5 + p.s)) * (d > 1.5 ? 1.25 : 1)); }
          else { const x = c.l * (.5 + .52 * Math.sin(T * .071 * d + p.s) * Math.cos(T * .043 + p.s * 2)), y = c.h * (.5 + .46 * Math.sin(T * .13 + p.s * 3)), o = .65 + .35 * Math.sin(T * 1.6 + p.s); F.globalCompositeOperation = "lighter"; poser(F, lueur("110,255,176"), x, y, p.r * 2.6, p.r * 2.6, o); F.globalCompositeOperation = "source-over"; }
        }
      },
    },
    masques: {
      semer(c, n) {
        for (let i = 6 * n + 2; i-- > 0;) c.P.push({ t: "ombre", x: h(0, c.l), y: h(0, c.h), r: h(.35, .6) * c.h, v: h(5, 13), s: h(0, 9) });
        for (let i = 5 * n + 3; i-- > 0;) c.P.push({ t: "lampion", x: h(.04, .96) * c.l, y: h(.05, .95) * c.h, r: h(26, 54), s: h(0, 9), c: un(["255,95,168", "255,170,110", "255,120,200"]) });
        for (let i = c.l * c.h / 3600 * n; i-- > 0;) c.P.push({ t: "petale", dev: Math.random() < .12, x: h(0, c.l), y: h(0, c.h), r: h(3, 6.5), v: h(14, 34), s: h(0, 9), peril: Math.random(), c: un(["#ff5fa8", "#ff9cc9", "#e8307f", "#ffd9ea", "#1c0a14"]) });
      },
      peindre(c, dt, d) {
        const T = c.T;
        for (const p of c.P) {
          if (p.t === "ombre") { p.x += p.v * d * dt; if (p.x > c.l + p.r * 1.6) p.x = -p.r * 1.6; poser(F, volute("52,8,34"), p.x, p.y, p.r * 3, p.r * 1.4, .7); }
          else if (p.t === "lampion") { F.globalCompositeOperation = "lighter"; poser(F, lueur(p.c), p.x + Math.sin(T * .5 + p.s) * 5, p.y + Math.sin(T * .8 + p.s) * 4, p.r * 2, p.r * 2, (.3 + .1 * Math.sin(T * 1.3 + p.s)) * d); F.globalCompositeOperation = "source-over"; }
          else {
            if (d < 1.5 && p.peril > .65) continue; p.y += p.v * d * dt; p.x += Math.sin(T * .9 + p.s) * 20 * dt; if (p.y > c.h + 8) { p.y = -8; p.x = h(0, c.l); }
            const g = p.dev ? D : F; g.save(); g.translate(p.x, p.y); g.rotate(T * .6 + p.s); g.scale(1, .25 + .75 * Math.abs(Math.sin(T * 1.6 + p.s * 2))); g.globalAlpha = p.dev ? .5 : .85; g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.r, p.r * .6, 0, 0, TAU); g.fill(); g.restore();
          }
        }
      },
    },
    pacte: {
      semer(c, n) {
        c.jets = Array.from({ length: Math.round(4 + 4 * n) }, () => ({ dans: h(0, 3), reste: 0 }));
        for (let i = 7 * n + 2; i-- > 0;) c.P.push({ t: "voile", x: h(0, c.l), y: h(.1, 1) * c.h, r: h(.25, .5) * c.h, v: h(6, 16), s: h(0, 9) });
        for (let i = 34 * n; i-- > 0;) c.P.push({ t: "or", x: h(0, c.l), y: h(0, c.h), r: h(4, 9), v: h(5, 16), s: h(0, 9) });
        c.n = n;
      },
      peindre(c, dt, d) {
        const T = c.T; let reste = 0;
        for (const j of c.jets) { // soupapes : un jet de vapeur d'une seconde environ, au pied d'une ligne
          if (j.reste > 0) { j.reste -= dt; j.flux = (j.flux || 0) + dt * 26 * (.4 + .6 * c.n); while (j.flux > 1) { j.flux--; c.P.push({ t: "vapeur", dev: Math.random() < .25, x: j.x, y: j.y, vx: j.s * h(18, 60), vy: h(-95, -50), r: h(6, 11), age: 0, vie: h(1.3, 2.3), a: h(0, 6) }); } }
          else if ((j.dans -= dt * d) < 0) { j.dans = h(2, 6); j.reste = h(.8, 1.6); j.x = h(.03, .97) * c.l; j.y = un([.33, .66, 1]) * c.h; j.s = un([-1, 1]); }
        }
        for (const p of c.P) {
          if (p.t === "voile") { p.x += p.v * d * dt; if (p.x > c.l + p.r * 2) p.x = -p.r * 2; poser(F, volute("222,226,220"), p.x, p.y, p.r * 4, p.r * 1.6, .5 + .12 * Math.sin(T * .6 + p.s)); }
          else if (p.t === "or") { p.y -= p.v * d * dt; p.x += Math.sin(T + p.s) * 8 * dt; if (p.y < -6) { p.y = c.h + 6; p.x = h(0, c.l); } F.globalCompositeOperation = "lighter"; poser(F, lueur("255,196,92"), p.x, p.y, p.r * 2, p.r * 2, .4 + .4 * Math.sin(T * 2.4 + p.s * 3)); F.globalCompositeOperation = "source-over"; }
          else { p.age += dt; if (p.age > p.vie) continue; const k = p.age / p.vie; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - .9 * dt; p.vx *= 1 - .7 * dt; const r = p.r * (1 + 5 * k); poser(p.dev ? D : F, volute("240,240,232"), p.x, p.y, r * 2, r * 2, cloche(Math.sqrt(k)) * (p.dev ? .28 : .95), p.a + k); }
          c.P[reste++] = p;
        }
        c.P.length = reste;
      },
    },
  };

  function mesurer() {
    const t = table.getBoundingClientRect(), R = camps.map(c => c.getBoundingClientRect()), haut = Math.min(...R.map(r => r.top)), bas = Math.max(...R.map(r => r.bottom)), gauche = Math.min(...R.map(r => r.left)), droite = Math.max(...R.map(r => r.right)), e = Math.min(devicePixelRatio || 1, niveau().res);
    L = droite - gauche; H = bas - haut;
    for (const c of toiles) { const l = Math.max(1, Math.round(L * e)), ht = Math.max(1, Math.round(H * e)); if (c.width !== l || c.height !== ht) { c.width = l; c.height = ht; } Object.assign(c.style, { left: gauche - t.left + "px", top: haut - t.top + "px", width: L + "px", height: H + "px" }); }
    cotes.forEach((c, k) => { const y = R[k].top - haut, l = R[k].width, ht = R[k].height; if (Math.abs(c.l - l) > 1 || Math.abs(c.h - ht) > 1) c.seme = false; Object.assign(c, { x: R[k].left - gauche, y, l, h: ht }); });
  }
  function semer(c) { c.P = []; c.eclair = null; if (c.f && c.l > 0 && c.h > 0) METEO[c.f].semer(c, niveau().n); c.seme = true; }
  function image(t) {
    if (!actif) return;
    requestAnimationFrame(image); Mouvement.juger(t); if (accueil.open) { avant = t; return; } // rien à voir sous l'accueil
    const brut = (t - avant) / 1000, N = niveau(); if (brut < 1 / N.ips - .004) return; avant = t;
    // Trop lent pendant plusieurs secondes : moins de particules, sans toucher au réglage du joueur
    if (brut < .4 && !Mouvement.leger && !baisse) { lent = lent * .985 + brut * .015; if (lent > (N.ips === 30 ? .055 : .034)) { baisse = 1; mesurer(); cotes.forEach(c => c.seme = false); return; } }
    const dt = Math.max(0, Math.min(.05, brut)), e = toiles[0].width / L;
    for (const g of [F, D]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, g.canvas.width, g.canvas.height); }
    for (const c of cotes) {
      if (!c.f || !c.l) continue; if (!c.seme) semer(c);
      c.T += dt; c.peril += (c.but - c.peril) * Math.min(1, dt * 1.2);
      for (const g of [F, D]) { g.save(); g.setTransform(e, 0, 0, e, c.x * e, c.y * e); g.beginPath(); g.roundRect(0, 0, c.l, c.h, 8); g.clip(); }
      try { METEO[c.f].peindre(c, dt, 1 + c.peril); } catch (x) { console.warn("Terrain :", x.message); c.f = null; } // jamais de blocage de la partie
      for (const g of [F, D]) g.restore();
    }
  }
  function regler() {
    if (Mouvement.matches) { actif = false; toiles.forEach(c => c.remove()); return; }
    table.append(...toiles); toiles[1].hidden = !niveau().devant; mesurer(); cotes.forEach(c => c.seme = false);
    if (!actif) { actif = true; avant = performance.now(); lent = .016; requestAnimationFrame(image); }
  }
  addEventListener("mouvement", () => { baisse = 0; regler(); });
  const oeil = new ResizeObserver(() => { if (actif) mesurer(); }); for (const e of [table, ...camps]) oeil.observe(e);
  regler();
  return {
    // Appelé à chaque affichage du jeu : armées présentes et PV des chefs
    suivre(s) {
      s.j.forEach((p, k) => {
        const c = cotes[k]; if (c.f !== p.f) { c.f = p.f; c.seme = false; c.peril = 0; }
        c.but = p.pv <= 5 ? 1 : p.pv <= 10 ? .45 : 0; camps[k].style.setProperty("--peril", c.but);
      });
    },
    etat: () => ({ actif, leger: Mouvement.leger, baisse, lent, cotes: cotes.map(c => ({ f: c.f, n: c.P.length, eclair: c.eclair?.age, peril: +c.peril.toFixed(2) })) }),
  };
})();
