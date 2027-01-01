// Mise en scène d'un ordre, d'un sort ou d'une carte de logistique : la carte se montre au centre de l'écran,
// puis se consume (Clans de Cendre), se défait en runes (Pacte d'Airain) se dissipe en brume (Légion des Brumes) est foudroyée (Hérauts de l'Orage) ou s'effeuille en losanges (Cour des Masques). Tout est dessiné sur un canvas 2D ;
// Effets y ajoute flammes et lumière. montrer() rend une promesse tenue quand la carte a à moitié disparu.
const Scene = (() => {
  const h = (a, b) => a + Math.random() * (b - a), borne = x => Math.max(0, Math.min(1, x)), titre = '"Saira Condensed","Arial Narrow",sans-serif', PAS = 3, DUREE = 1000;
  const COULEUR = { pacte: { bord: "#d9a441", fond: "#17626b" }, clans: { bord: "#ff7a2a", fond: "#b5362a" }, brumes: { bord: "#a6f2cd", fond: "#4a3d7a" }, orage: { bord: "#8fd0ff", fond: "#1d4a8c" }, masques: { bord: "#ff8fc2", fond: "#7a1248" }, mercenaires: { bord: "#e3c48f", fond: "#6b4a2a" } };
  // Runes : traits dans un carré de 0 à 1
  const RUNES = ["M.3 0V1M.3 .1L.8 .35M.3 .4L.8 .65", "M.25 1V0L.75 .3V1", "M.3 0V1M.3 .2L.75 .5 .3 .8", "M.5 0V1M.2 .3L.8 .7", "M.5 0V1M.15 .3L.5 0 .85 .3", "M.25 0V1M.75 0V1M.25 .35L.75 .65", "M.7 0L.3 .35 .7 .65 .3 1", "M.5 0L.85 .35 .15 1M.5 0L.15 .35 .85 1", "M.5 0V1M.15 0L.5 .4 .85 0", "M.2 0V1L.8 0V1"].map(d => new Path2D(d));
  const actives = new Set();
  function bruit(l, H, maille) { // bruit doux à deux échelles
    const g = [maille, maille / 2.6].map(m => ({ m, n: Math.ceil(l / m) + 2, v: Float32Array.from({ length: (Math.ceil(l / m) + 2) * (Math.ceil(H / m) + 2) }, Math.random) }));
    return (x, y) => g.reduce((s, { m, n, v }, i) => { const a = x / m | 0, b = y / m | 0, u = x / m - a, w = y / m - b, q = u * u * (3 - 2 * u), r = w * w * (3 - 2 * w); return s + ((v[b * n + a] * (1 - q) + v[b * n + a + 1] * q) * (1 - r) + (v[(b + 1) * n + a] * (1 - q) + v[(b + 1) * n + a + 1] * q) * r) * (i ? .35 : .65); }, 0);
  }
  // Ordre de disparition de chaque point de la carte, de 0 (d'abord) à 1 (à la fin)
  function champ(armee, l, H) {
    const f = new Float32Array(l * H), n = bruit(l, H, 17), B = 5, blocs = Float32Array.from({ length: (l / B + 2 | 0) * (H / B + 2 | 0) }, Math.random); let a = 9, b = -9;
    // Orage : la carte se fend le long d'un éclair, du haut vers le bas, puis chaque moitié s'efface depuis la fente
    const fente = []; if (armee === "orage") { let x = l * .5, d = 1; for (let y = 0; y < H; y++) { if (y % Math.ceil(H / 9) === 0) d = -d * (.6 + Math.random() * .8); x += d * l / H * 1.6; fente.push(x = Math.max(l * .22, Math.min(l * .78, x))); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < l; x++) {
      const bord = Math.min(x, l - x) / l, v = armee === "masques" ? (() => { const a = Math.floor((x + y * .62) / 9), b = Math.floor((x - y * .62) / 9); return .5 * (a - b) / 14 + .5 * Math.abs(Math.sin(a * 12.99 + b * 78.23) * 43758.5 % 1); })() : armee === "orage" ? .95 * Math.abs(x - fente[y]) / l + .16 * y / H + .22 * n(x, y) : armee === "brumes" ? .7 * n(x, y) + .45 * bord + .2 * (1 - y / H) : armee === "clans" ? .62 * (1 - y / H) + .55 * n(x, y) + .3 * Math.min(.3, bord) : .6 * ((y / B | 0) * B / H) + .4 * blocs[(y / B | 0) * (l / B + 2 | 0) + (x / B | 0)];
      f[y * l + x] = v; a = Math.min(a, v); b = Math.max(b, v);
    }
    return f.map(v => (v - a) / (b - a));
  }
  const couper = (c, t, max) => { const r = []; let l = ""; for (const m of t.split(" ")) { if (l && c.measureText(l + " " + m).width > max) { r.push(l); l = m; } else l = l ? l + " " + m : m; } return l ? [...r, l] : r; };
  function peindre(carte, img, l, H, e) {
    const t = document.createElement("canvas"), c = t.getContext("2d"), C = COULEUR[carte.armee], u = l / 230; t.width = l * e; t.height = H * e; c.scale(e, e);
    c.beginPath(); c.roundRect(0, 0, l, H, 12 * u); c.clip(); c.fillStyle = C.fond; c.fillRect(0, 0, l, H);
    if (img.naturalWidth && carte.dessin) { const f = c.createRadialGradient(l / 2, H * .36, 0, l / 2, H * .36, l * .8); f.addColorStop(0, C.bord + "80"); f.addColorStop(1, C.fond); c.fillStyle = f; c.fillRect(0, 0, l, H); const w = l * .6; c.globalAlpha = .92; c.drawImage(img, (l - w) / 2, H * .2, w, w * .6875); c.globalAlpha = 1; }
    else if (img.naturalWidth) { const z = Math.max(l / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * z, k = img.naturalHeight * z; c.drawImage(img, (l - w) / 2, 0, w, k); }
    c.font = `500 ${17 * u}px ${titre}`; const txt = couper(c, carte.txt, l - 30 * u); c.font = `700 ${26 * u}px ${titre}`; const nom = couper(c, carte.nom, l - 30 * u);
    const haut = H - (22 + txt.length * 20 + 26 + nom.length * 27) * u, g = c.createLinearGradient(0, haut - 60 * u, 0, haut + 26 * u); g.addColorStop(0, "#0f150f00"); g.addColorStop(1, "#0f150fe6"); c.fillStyle = g; c.fillRect(0, haut - 60 * u, l, H);
    c.textBaseline = "top"; let y = haut; c.fillStyle = "#fff"; for (const m of nom) { c.fillText(m, 15 * u, y); y += 27 * u; }
    c.font = `600 ${15 * u}px ${titre}`; c.fillStyle = C.bord; c.fillText(carte.type, 15 * u, y + 2 * u); y += 24 * u;
    c.font = `500 ${17 * u}px ${titre}`; c.fillStyle = "#f3f4ec"; for (const m of txt) { c.fillText(m, 15 * u, y); y += 20 * u; }
    c.beginPath(); c.arc(27 * u, 27 * u, 18 * u, 0, 7); c.fillStyle = "#ffd93b"; c.fill(); c.fillStyle = "#1c241c"; c.font = `700 ${25 * u}px ${titre}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(carte.cout, 27 * u, 28.5 * u);
    c.beginPath(); c.roundRect(2 * u, 2 * u, l - 4 * u, H - 4 * u, 10 * u); c.lineWidth = 4 * u; c.strokeStyle = C.bord; c.stroke();
    return t;
  }
  function montrer(carte) { // { armee, nom, type, cout, txt, src, legende, de: {x, y}, pause }
    if (document.hidden) return Promise.resolve();
    const calme = Mouvement.matches, H = Math.round(Math.min(innerHeight * .56, 440, innerWidth * .95)), l = Math.round(H * .72), M = Math.round(l * .4), e = Math.min(2, devicePixelRatio || 1), feu = carte.armee === "clans", brume = carte.armee === "brumes", foudre = carte.armee === "orage", rose = carte.armee === "masques";
    const boite = document.createElement("div"), toile = document.createElement("canvas"), dit = document.createElement("p"), g = toile.getContext("2d");
    boite.className = "scene " + carte.armee; boite.setAttribute("aria-hidden", "true"); dit.textContent = carte.legende; boite.append(toile, dit);
    toile.width = (l + 2 * M) * e; toile.height = (H + 2 * M) * e; Object.assign(toile.style, { width: l + 2 * M + "px", height: H + 2 * M + "px", left: `calc(50% - ${l / 2 + M}px)`, top: `calc(50% - ${H / 2 + M}px)` }); dit.style.bottom = `calc(50% + ${H / 2 + 12}px)`;
    const img = new Image(); let base; const poser = () => { base = peindre(carte, img, l, H, e); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, toile.width, toile.height); g.drawImage(base, M * e, M * e); };
    let etat = 0, tenir; const promesse = new Promise(r => { tenir = r; });
    const oter = () => { boite.remove(); actives.delete(vie); tenir(); };
    img.onload = () => { if (!etat) poser(); }; img.src = carte.src; poser();
    document.body.append(boite);
    if (!calme) {
      const d = carte.de || { x: innerWidth / 2, y: innerHeight / 2 };
      toile.animate([{ transform: `translate(${d.x - innerWidth / 2}px,${d.y - innerHeight / 2}px) scale(.3) rotate(-8deg)`, opacity: .4 }, { transform: "scale(1.06)", opacity: 1, offset: .75 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
      dit.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
    }
    function disparaitre() {
      if (etat) return; etat = 1; boite.classList.add("part");
      if (calme) return oter();
      setTimeout(tenir, DUREE * .5); // l'effet part quand la carte ne cache plus le terrain
      const lp = Math.ceil(l / PAS), hp = Math.ceil(H / PAS), f = champ(carte.armee, lp, hp), masque = document.createElement("canvas"), bande = document.createElement("canvas");
      for (const c of [masque, bande]) { c.width = lp; c.height = hp; }
      const cm = masque.getContext("2d"), cb = bande.getContext("2d"), dm = cm.createImageData(lp, hp), db = cb.createImageData(lp, hp), envol = [];
      const graines = Array.from({ length: feu ? 46 : brume ? 40 : 64 }, () => { const x = Math.random() * lp | 0, y = Math.random() * hp | 0; return { x: x * PAS, y: y * PAS, f: f[y * lp + x] }; }).sort((a, b) => a.f - b.f);
      const t0 = performance.now(); let avant = t0; setTimeout(() => { if (actives.has(vie)) oter(); }, DUREE + 1500);
      requestAnimationFrame(function pas(t) {
        if (!actives.has(vie)) return;
        const k = Math.max(0, (t - t0) / DUREE), p = k * 1.08 - .02, dt = Math.max(0, Math.min(.05, (t - avant) / 1000)); avant = t;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, toile.width, toile.height);
        if (p < 1.02) {
          for (let i = 0, j = 0; i < f.length; i++, j += 4) {
            const r = f[i] - p; dm.data[j + 3] = r <= 0 ? 0 : brume ? Math.min(255, r * 1400) : r > .025 ? 255 : r * 10200;
            let R = 0, V = 0, B = 0, A = 0;
            if (feu) { if (r > 0 && r < .035) { R = 255; V = 235 - r * 3600; B = 120 - r * 3400; A = 255; } else if (r < .075 && r > 0) { R = 230 - (r - .035) * 4500; V = 70 - (r - .035) * 1700; A = 245; } else if (r > 0 && r < .2) { R = 18; V = 10; B = 6; A = 235 * (1 - (r - .075) / .125); } }
            else if (brume) { if (r > 0 && r < .4) { const q = 1 - r / .4; R = 190; V = 245; B = 222; A = 235 * q; } }
            else if (foudre) { if (r > 0 && r < .16) { const q = 1 - r / .16; R = 120 + 135 * q; V = 200 + 55 * q; B = 255; A = 255 * Math.min(1, q * 1.6) * (Math.sin(t * .09 + i * .001) > -.5 ? 1 : .55); } }
            else if (rose) { if (r > 0 && r < .12) { const q = 1 - r / .12; R = 255; V = 90 + 130 * q; B = 160 + 60 * q; A = 235 * q; } }
            else if (r > 0 && r < .22) { const q = 1 - r / .22; R = 120 * q + 60; V = 215; B = 255; A = 255 * q * q; }
            db.data[j] = R; db.data[j + 1] = V; db.data[j + 2] = B; db.data[j + 3] = A;
          }
          cm.putImageData(dm, 0, 0); cb.putImageData(db, 0, 0); g.imageSmoothingEnabled = true;
          g.drawImage(base, M * e, M * e); g.globalCompositeOperation = "destination-in"; g.imageSmoothingEnabled = feu || brume || foudre; g.drawImage(masque, M * e, M * e, l * e, H * e);
          g.globalCompositeOperation = "source-atop"; g.drawImage(bande, M * e, M * e, l * e, H * e); g.globalCompositeOperation = "source-over";
        }
        while (graines.length && graines[0].f < p) { const s = graines.shift(); envol.push({ x: s.x, y: s.y, vx: brume ? h(-55, 55) : h(-26, 26), vy: brume ? h(-46, -8) : h(-110, -45), a: feu ? h(0, 6) : h(-.3, .3), va: h(-3, 3), t: feu ? h(3, 9) : brume ? h(26, 60) : h(13, 27), vie: h(.6, 1), age: 0, r: RUNES[Math.random() * RUNES.length | 0] }); }
        for (const q of envol) {
          q.age += dt; if (q.age > q.vie) continue; q.x += q.vx * dt; q.y += q.vy * dt; const o = 1 - q.age / q.vie;
          g.setTransform(e, 0, 0, e, (M + q.x) * e, (M + q.y) * e); g.globalAlpha = o;
          if (feu) { g.rotate(q.a + q.va * q.age); g.fillStyle = o > .6 ? "#ff8a32" : "#2a1c16"; g.fillRect(-q.t / 2, -q.t / 3, q.t, q.t * .66); }
          else if (brume) { const z = q.t * (1 + q.age * 1.3), d = g.createRadialGradient(0, 0, 0, 0, 0, z); d.addColorStop(0, "#d3f5e6"); d.addColorStop(1, "#b9a9ea00"); g.globalAlpha = o * .3; g.fillStyle = d; g.fillRect(-z, -z, 2 * z, 2 * z); }
          else if (foudre) { g.rotate(q.a * 9); g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(-q.t * .7, -q.t * .2); g.lineTo(-q.t * .1, q.t * .16); g.lineTo(q.t * .05, -q.t * .14); g.lineTo(q.t * .7, q.t * .2); g.strokeStyle = "#4da6ff"; g.globalAlpha = o * .5; g.lineWidth = 5; g.stroke(); g.globalAlpha = o; g.strokeStyle = "#f2fbff"; g.lineWidth = 1.8; g.stroke(); }
          else if (rose) { g.rotate(q.a * 9 + q.age * 3); g.scale(1, .3 + .7 * Math.abs(Math.sin(q.age * 5 + q.x))); g.fillStyle = q.t > 21 ? "#ff5fa8" : q.t > 16 ? "#ffd9ea" : "#2a0a1b"; g.beginPath(); g.moveTo(0, -q.t * .55); g.lineTo(q.t * .36, 0); g.lineTo(0, q.t * .55); g.lineTo(-q.t * .36, 0); g.fill(); }
          else { g.rotate(q.a); g.scale(q.t, q.t); g.translate(-.5, -.5); g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#37b8ff"; g.globalAlpha = o * .35; g.lineWidth = .3; g.stroke(q.r); g.globalAlpha = o; g.strokeStyle = "#e4faff"; g.lineWidth = .09; g.stroke(q.r); }
        }
        const b = toile.getBoundingClientRect(); if (p < 1) Effets.carte({ x: b.left + M, y: b.top + M, l, h: H }, carte.armee, Math.max(0, p), dt);
        if (p > 1.02 && envol.every(q => q.age > q.vie)) oter(); else requestAnimationFrame(pas);
      });
    }
    const vie = { oter }; actives.add(vie); toile.addEventListener("click", disparaitre);
    setTimeout(disparaitre, (calme ? 0 : 320) + carte.pause);
    return promesse;
  }
  return { montrer, vider: () => { for (const v of [...actives]) v.oter(); }, nombre: () => actives.size };
})();
