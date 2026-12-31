// Les chefs réagissent : leur portrait et leur bandeau se fissurent, brûlent, s'embrument ou s'électrisent à mesure qu'ils perdent des PV,
// puis le chef vaincu tombe en grand avant le mot de la fin. Le dessin des fissures est toujours le même pour une armée : il grandit, il ne change pas.
const Chefs = (() => {
  const PLEIN = 20, TAU = Math.PI * 2, h = (a, b) => a + Math.random() * (b - a), borne = x => Math.max(0, Math.min(1, x)), doux = x => { x = borne(x); return x * x * (3 - 2 * x); };
  // creux : la fissure ; bord : son arête éclairée ; feu : la lueur qui en sort
  const TON = { pacte: { creux: "#120c04", bord: "#ffe2a0", feu: "#ffb53d", rgb: "255,190,90" }, clans: { creux: "#140402", bord: "#ffb35c", feu: "#ff5a14", rgb: "255,110,30" }, brumes: { creux: "#06140f", bord: "#c9ffe6", feu: "#4dffaa", rgb: "120,255,190" }, orage: { creux: "#04102a", bord: "#f2faff", feu: "#4d9dff", rgb: "150,205,255" }, masques: { creux: "#14020c", bord: "#ffe3f0", feu: "#ff3f97", rgb: "255,95,168" } };
  const hasard = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const memo = new Map();
  // Fissures dans un cadre de rapport r (largeur / hauteur), hauteur 1. n points d'impact ; un impact naît quand les dégâts passent « seuil »
  function fissures(armee, r, n, gauche) {
    const cle = [armee, r.toFixed(1), n].join(); if (memo.has(cle)) return memo.get(cle);
    const a = hasard([...armee].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, n * 7)), R = [];
    for (let i = 0; i < n; i++) {
      const x = gauche ? r * ((i + a() * .9) / n) ** 1.25 : r * (.12 + .76 * a()), y = .1 + .8 * a(), rayons = 3 + (a() * 3 | 0), base = a() * TAU, seuil = .06 + .74 * i / n;
      for (let k = 0; k < rayons; k++) {
        let dir = base + TAU * k / rayons + (a() - .5) * .7, p = [x, y]; const l = [p], long = (gauche ? .5 + a() * 1.1 : .2 + a() * .5), pas = 14 + (a() * 8 | 0), enfants = [], vif = armee === "orage" ? 1.9 : 1.25, cap = dir;
        const avancer = (q, d, u, ex) => [q[0] + Math.cos(d) * u * ex, q[1] + Math.sin(d) * u];
        for (let j = 0; j < pas; j++) { dir = cap + (dir - cap) * .55 + (a() - .5) * vif; p = avancer(p, dir, long / pas * (.6 + a() * .8), gauche ? 1.7 : 1); l.push(p); if (j > 2 && a() < .2) { let d = dir + (a() < .5 ? 1 : -1) * (.6 + a() * .5), q = p; const b = [p], m = 4 + (a() * 4 | 0), v = d; for (let i = 0; i < m; i++) { d = v + (a() - .5) * vif; q = avancer(q, d, long / pas * .8, 1); b.push(q); } enfants.push({ de: j / pas, l: b }); } }
        R.push({ seuil, l, enfants });
      }
    }
    memo.set(cle, R); return R;
  }
  // Chaque fissure est un éclat plein, large au point d'impact et effilé au bout ; e : largeur au départ, plus : débord pour la lueur
  function chemin(g, F, d, H, e, plus = 0) {
    const lame = (l, k, w) => {
      const n = (l.length - 1) * borne(k); if (n < .2) return; const G = [], D = [], m = Math.ceil(n);
      for (let i = 0; i <= m; i++) { const q = i === m ? n - m + 1 : 1, a = l[Math.max(0, i - 1)], b = l[i], c = l[Math.min(l.length - 1, i + 1)], x = (a[0] + (b[0] - a[0]) * q) * H, y = (a[1] + (b[1] - a[1]) * q) * H, dx = c[0] - a[0], dy = c[1] - a[1], z = Math.hypot(dx, dy) || 1, o = w * (1 - i / m) * (i % 2 ? 1.25 : .8) + plus; G.push([x - dy / z * o, y + dx / z * o]); D.push([x + dy / z * o, y - dx / z * o]); }
      [...G, ...D.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    };
    g.beginPath(); for (const f of F) { const k = (d - f.seuil) / .28; if (k <= 0) continue; lame(f.l, k, e * (.6 + .7 * d)); for (const c of f.enfants) lame(c.l, (k - c.de) * 2, e * .5); }
  }
  // Dessine les dégâts d (0 à 1) dans un cadre de L sur H ; e : épaisseur des fissures en pixels
  function abimer(g, armee, d, L, H, e, n, gauche) {
    if (d <= .04) return; const T = TON[armee], F = fissures(armee, L / H, n, gauche); g.save(); g.lineCap = g.lineJoin = "round";
    if (!gauche) { // les bords noircissent, puis brûlent, s'embrument ou bleuissent
      const f = g.createRadialGradient(L / 2, H * .45, H * (.75 - .45 * d), L / 2, H * .5, Math.hypot(L, H) * .56); f.addColorStop(0, `rgba(${T.rgb},0)`); f.addColorStop(.55, `rgba(${T.rgb},${(armee === "brumes" ? .22 : .25) * d})`); f.addColorStop(1, armee === "brumes" ? `rgba(120,185,165,${.6 * d})` : `rgba(8,4,3,${.95 * d})`); g.fillStyle = f; g.fillRect(0, 0, L, H);
    }
    const foudre = armee === "orage", sombre = armee === "pacte" ? 1 : .85;
    g.globalCompositeOperation = "lighter"; g.fillStyle = T.feu; for (const [w, o] of [[3.2, .1], [1.3, .3]]) { g.globalAlpha = o * (.4 + d * .8); chemin(g, F, d, H, e * 1.5, e * w); g.fill("nonzero"); }
    g.globalCompositeOperation = "source-over"; if (!foudre) { g.save(); g.translate(-e * .45, -e * .45); g.globalAlpha = .35 + .45 * d; g.fillStyle = T.bord; chemin(g, F, d, H, e * 1.5, e * .1); g.fill(); g.restore(); }
    g.globalAlpha = foudre ? .95 : sombre; g.fillStyle = foudre ? T.bord : T.creux; chemin(g, F, d, H, e * (foudre ? .8 : 1.5), foudre ? e * .12 : 0); g.fill();
    if (!foudre && d > .3) { g.globalCompositeOperation = "lighter"; g.globalAlpha = borne((d - .3) * 1.8); g.fillStyle = T.feu; chemin(g, F, d, H, e * .75); g.fill(); }
    g.restore();
  }

  // --- Sur le terrain ---
  const cotes = [0, 1].map(() => { const fait = n => { const c = document.createElement("canvas"); c.className = "degats " + n; c.setAttribute("aria-hidden", "true"); return c; }; return { d: 0, vu: 0, f: null, bandeau: fait("bandeau"), portrait: fait("portrait"), anim: 0, tailles: "" }; });
  function poser(c, el) {
    const img = el.querySelector(":scope > img, :scope > svg"); if (!img) return; el.prepend(c.bandeau); img.after(c.portrait);
    const b = el.getBoundingClientRect(), p = img.getBoundingClientRect(), t = [b.width, b.height, p.width, p.height].map(Math.round).join(); Object.assign(c.portrait.style, { left: p.left - b.left + "px", top: p.top - b.top + "px", width: p.width + "px", height: p.height + "px" });
    const neuf = t !== c.tailles; c.tailles = t; const n = el.querySelector("b")?.parentNode.getBoundingClientRect(); c.texte = n && [n.left - b.left, Math.min(n.width, 260)]; img.style.filter = c.d > .2 ? `saturate(${1 - .45 * c.d}) brightness(${1 - .22 * c.d})` : ""; return neuf;
  }
  function peindre(c) {
    const e = Math.min(2, devicePixelRatio || 1); for (const [toile, i] of [[c.bandeau, 0], [c.portrait, 2]]) { const [L, H] = c.tailles.split(",").slice(i, i + 2).map(Number); if (!L) continue; toile.width = L * e; toile.height = H * e; const g = toile.getContext("2d"); g.scale(e, e); abimer(g, c.f, c.vu, L, H, i ? .75 : 1.25, i ? 3 : Math.max(5, Math.round(L / 75)), !i); if (!i && c.texte) { const [x, l] = c.texte, f = g.createLinearGradient(x - 8, 0, x + l + 26, 0); f.addColorStop(0, "#0000"); f.addColorStop(.06, "#000b"); f.addColorStop(.88, "#000b"); f.addColorStop(1, "#0000"); g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.fillRect(x - 8, 0, l + 34, H); } }
  }
  function grandir(c) { // les fissures courent jusqu'à leur nouvelle longueur
    const de = c.vu, a = c.d, t0 = performance.now(), moi = ++c.anim; if (Mouvement.matches || a < de) { c.vu = a; return peindre(c); }
    requestAnimationFrame(function pas(t) { if (moi !== c.anim) return; const k = borne((t - t0) / 520); c.vu = de + (a - de) * (1 - (1 - k) ** 3); peindre(c); if (k < 1) requestAnimationFrame(pas); });
  }
  function regler(k, f, d) {
    const c = cotes[k], el = document.getElementById("chef" + k), autre = c.f !== f; if (autre) { c.f = f; c.vu = d; c.anim++; } const avant = autre ? d : c.d; c.d = d; const neuf = poser(c, el);
    for (const x of ["blesse", "mourant"]) el.classList.toggle(x, d >= (x === "blesse" ? .5 : .75) && d < 1);
    if (autre || neuf) peindre(c); if (avant !== d) grandir(c);
    if (d > avant && !Mouvement.matches) { // le coup : le portrait encaisse, le bandeau tremble
      const v = Math.min(1, .35 + (d - avant) * 2.4), s = x => `translate(${x * v}px,${-x * .4 * v}px)`; c.portrait.animate([{ backgroundColor: "#ff3a20cc" }, { backgroundColor: "#ff3a2000" }], { duration: 480 });
      el.animate([{ transform: "none" }, { transform: s(-9) }, { transform: s(8) }, { transform: s(-5) }, { transform: s(3) }, { transform: "none" }], { duration: 380 });
      el.querySelector(".pv")?.animate([{ transform: "none" }, { transform: `scale(${1 + .5 * v})`, color: "#ff8a7a" }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    }
  }
  new ResizeObserver(() => cotes.forEach((c, k) => { const el = document.getElementById("chef" + k); if (c.f && el && poser(c, el)) peindre(c); })).observe(document.getElementById("table"));

  // --- L'image agrandie du chef porte les mêmes blessures ---
  function blesser(cadre, armee) { const c = cotes.find(x => x.f === armee && x.d > .04); if (!c || !cadre) return; const t = document.createElement("canvas"); t.className = "blessures"; t.width = 1200; t.height = 800; abimer(t.getContext("2d"), armee, Math.min(c.d, .95), 1200, 800, 3.2, 9); cadre.append(t); }

  // --- La chute ---
  let chute = null; const images = new Map();
  const charger = f => { if (!images.has(f)) { const i = new Image(); i.src = adresse(f); images.set(f, i.decode().then(() => i, () => { images.delete(f); return null; })); } return images.get(f); }; let adresse = null;
  function bruit(l, H, m) { const n = Math.ceil(l / m) + 2, v = Float32Array.from({ length: n * (Math.ceil(H / m) + 2) }, Math.random); return (x, y) => { const a = x / m | 0, b = y / m | 0, u = doux(x / m - a), w = doux(y / m - b); return (v[b * n + a] * (1 - u) + v[b * n + a + 1] * u) * (1 - w) + (v[(b + 1) * n + a] * (1 - u) + v[(b + 1) * n + a + 1] * u) * w; }; }
  async function tomber({ armee, nom, de, depuis = .8 }) {
    if (Mouvement.matches || document.hidden) return; const img = await Promise.race([charger(armee), new Promise(r => setTimeout(r, 700, null))]); if (!img) return; vider();
    const boite = document.createElement("div"), toile = document.createElement("canvas"), dit = document.createElement("p"), leger = Mouvement.leger, e = Math.min(leger ? 1 : 1.5, devicePixelRatio || 1), VL = innerWidth, VH = innerHeight, g = toile.getContext("2d"), T = TON[armee];
    boite.className = "chute-chef"; boite.setAttribute("aria-hidden", "true"); dit.textContent = nom; boite.append(toile, dit); toile.width = VL * e; toile.height = VH * e;
    const H = Math.round(Math.min(VH * .66, VL * .94 / 1.5)), L = Math.round(H * 1.5), X = (VL - L) / 2, Y = (VH - H) / 2 - VH * .03; dit.style.top = Y + H + 10 + "px"; dit.style.fontSize = Math.min(64, H * .17) + "px";
    let finir; const promesse = new Promise(r => { finir = r; }), scene = { oter() { if (chute !== scene) return; chute = null; clearTimeout(garde); boite.remove(); finir(); } }; chute = scene; document.body.append(boite); boite.addEventListener("click", scene.oter);
    const ZOOM = 480, FELER = 1050, CASSE = ZOOM + FELER, FIN = CASSE + 1500, garde = setTimeout(scene.oter, FIN + 1200);
    const fait = (l, k) => { const c = document.createElement("canvas"); c.width = l; c.height = k; return c; }, plein = fait(L * e, H * e), gp = plein.getContext("2d"), eclats = ["pacte", "orage", "masques"].includes(armee), P = [];
    const composer = d => { gp.setTransform(e, 0, 0, e, 0, 0); gp.globalAlpha = 1; gp.drawImage(img, 0, 0, L, H); abimer(gp, armee, d, L, H, Math.max(1.3, H / 260), 9); };
    // Éclats : une grille de points déplacés, coupée en triangles
    const morceaux = []; if (eclats) { const nx = leger ? 6 : 9, ny = leger ? 4 : 6, pt = Array.from({ length: (nx + 1) * (ny + 1) }, (_, i) => { const x = i % (nx + 1), y = i / (nx + 1) | 0; return [(x + (x && x < nx ? h(-.38, .38) : 0)) * L / nx, (y + (y && y < ny ? h(-.38, .38) : 0)) * H / ny]; });
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = pt[y * (nx + 1) + x], b = pt[y * (nx + 1) + x + 1], c = pt[(y + 1) * (nx + 1) + x], d = pt[(y + 1) * (nx + 1) + x + 1]; for (const t of Math.random() < .5 ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]]) { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3, dx = cx - L / 2, dy = cy - H * .45, r = Math.hypot(dx, dy) || 1, v = armee === "orage" ? h(260, 620) : h(60, 240); morceaux.push({ t, cx, cy, vx: dx / r * v, vy: dy / r * v - (armee === "orage" ? 60 : 130), va: h(-3.4, 3.4), dans: r / L * .3 + h(0, .1) }); } } }
    // Feu et brume : l'image disparaît point par point
    const S = leger ? 6 : 4, lp = Math.ceil(L / S), hp = Math.ceil(H / S); let champ, masque, bande, dm, db, tmp;
    if (!eclats) { const n1 = bruit(lp, hp, 26), n2 = bruit(lp, hp, 8); champ = new Float32Array(lp * hp); let a = 9, b = -9; for (let y = 0; y < hp; y++) for (let x = 0; x < lp; x++) { const v = .6 * n1(x, y) + .25 * n2(x, y) + (armee === "clans" ? .75 * (1 - Math.min(1, Math.hypot((x / lp - .5) * 1.5, y / hp - .5) * 1.35)) : .5 * (1 - y / hp) - .55 * (1 - doux(Math.min(x, lp - x, y, hp - y) / hp / .22))); champ[y * lp + x] = v; a = Math.min(a, v); b = Math.max(b, v); } champ = champ.map(v => (v - a) / (b - a)); masque = fait(lp, hp); bande = fait(lp, hp); dm = masque.getContext("2d").createImageData(lp, hp); db = bande.getContext("2d").createImageData(lp, hp); tmp = fait(plein.width, plein.height); }
    const semer = (n, x0, x1, y0, y1) => { for (let i = n * (leger ? .4 : 1); i-- > 0;) P.push({ x: h(x0, x1), y: h(y0, y1), vx: h(-60, 60) * (eclats ? 5 : 1), vy: eclats ? h(-380, 60) : armee === "clans" ? h(-240, -60) : h(-60, 10), g: eclats ? 700 : 0, r: armee === "brumes" ? h(24, 70) : h(1.5, 4), vie: h(.6, 1.5), age: 0 }); };
    const eclair = armee === "orage" ? (() => { const l = []; let x = VL / 2 + h(-90, 90), y = -10; while (y < Y + H * .5) { l.push([x, y]); y += h(18, 46); x += (VL / 2 - x) * .2 + h(-34, 34); } return l; })() : null;
    composer(depuis); Sons.jouer("divers.chute"); let avant = performance.now(), casse = false, dernier = -1, secousse = 0; const t0 = avant; dit.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: 300, fill: "both" });
    requestAnimationFrame(function image(t) {
      if (chute !== scene) return; const m = t - t0, dt = Math.max(0, Math.min(.05, (t - avant) / 1000)); avant = t; if (m > FIN) return scene.oter();
      g.setTransform(e, 0, 0, e, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, VL, VH);
      if (m < CASSE) {
        const z = 1 - (1 - borne(m / ZOOM)) ** 3, f = borne((m - ZOOM) / FELER), cran = Math.floor(f * 4); let l = L, k = H, x = X, y = Y;
        if (de && z < 1) { l = de.width + (L - de.width) * z; k = de.height + (H - de.height) * z; x = de.left + (X - de.left) * z; y = de.top + (Y - de.top) * z; }
        if (f > 0) { composer(depuis + (1.12 - depuis) * (cran + doux(f * 4 - cran) * .999) / 4); if (cran !== dernier) { dernier = cran; secousse = 1; Sons.jouer(cran % 2 ? "divers.sol1" : "divers.ruine"); semer(12, X, X + L, Y, Y + H); } }
        secousse *= Math.exp(-dt * 9); g.drawImage(plein, x + h(-1, 1) * 12 * secousse, y + h(-1, 1) * 9 * secousse, l, k);
      } else {
        const q = (m - CASSE) / 1000; if (!casse) { casse = true; composer(1.12); semer(eclats ? 70 : 40, X, X + L, Y, Y + H); Sons.jouer("divers.ruine"); Sons.jouer({ pacte: "divers.sol2", orage: "divers.eclair", clans: "divers.deroute", brumes: "divers.releve", masques: "divers.bris" }[armee]); boite.classList.add("part"); dit.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 350, fill: "both" }); }
        if (eclats) for (const s of morceaux) {
          const a = Math.max(0, q - s.dans), o = 1 - borne((a - .55) / .6); if (o <= 0) continue; g.save(); g.globalAlpha = o; g.translate(X + s.cx + s.vx * a, Y + s.cy + s.vy * a + (armee === "orage" ? 260 : 900) * a * a); g.rotate(s.va * a); const z = 1 - a * .25; g.scale(z, z);
          g.beginPath(); s.t.forEach(([x, y], i) => i ? g.lineTo(x - s.cx, y - s.cy) : g.moveTo(x - s.cx, y - s.cy)); g.closePath(); g.save(); g.clip(); g.drawImage(plein, -s.cx, -s.cy, L, H); g.restore(); if (a > 0) { g.strokeStyle = T.feu; g.lineWidth = 1.5; g.stroke(); } g.restore();
        } else {
          const p = q / 1.15 * 1.1 - .03, clans = armee === "clans", M = dm.data, B = db.data; for (let i = 0, j = 0; i < champ.length; i++, j += 4) {
            const r = champ[i] - p; M[j + 3] = r <= 0 ? 0 : Math.min(255, r * (clans ? 9000 : 700)); let A = 0; if (clans) { if (r > 0 && r < .03) { B[j] = 255; B[j + 1] = 225 - r * 3500; B[j + 2] = 110 - r * 3300; A = 255; } else if (r > 0 && r < .07) { B[j] = 225; B[j + 1] = 70; B[j + 2] = 10; A = 235; } else if (r > 0 && r < .24) { B[j] = 14; B[j + 1] = 7; B[j + 2] = 4; A = 240 * (1 - (r - .07) / .17); } } else if (r > 0 && r < .45) { B[j] = 170; B[j + 1] = 240; B[j + 2] = 210; A = 225 * (1 - r / .45); } B[j + 3] = A;
          }
          if (p < 1) { masque.getContext("2d").putImageData(dm, 0, 0); bande.getContext("2d").putImageData(db, 0, 0); const c = tmp.getContext("2d"), w = tmp.width, v = tmp.height; c.globalCompositeOperation = "copy"; c.drawImage(plein, 0, 0); c.globalCompositeOperation = "destination-in"; c.drawImage(masque, 0, 0, w, v); c.globalCompositeOperation = "source-atop"; c.drawImage(bande, 0, 0, w, v); g.drawImage(tmp, X, Y + (clans ? 0 : 30 * q), L, H); if (q < .9) semer(2.4, X, X + L, Y + H * .2, Y + H); }
        }
        if (eclair && q < .4) { g.globalCompositeOperation = "lighter"; g.lineJoin = "round"; for (const [w, c, o] of [[26, "#3f8cff", .35], [6, "#eaf6ff", 1]]) { g.globalAlpha = o * (1 - q / .4); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); eclair.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
      }
      g.globalCompositeOperation = armee === "brumes" ? "source-over" : "lighter";
      for (const p of P) { if ((p.age += dt) > p.vie) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const o = 1 - p.age / p.vie; g.globalAlpha = o * (armee === "brumes" ? .2 : 1); if (armee === "brumes") { const r = p.r * (1 + p.age), f = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); f.addColorStop(0, "#c9f5e2"); f.addColorStop(1, "#8fd8b800"); g.fillStyle = f; g.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); } else { g.fillStyle = o > .5 ? T.bord : T.feu; g.beginPath(); g.arc(p.x, p.y, p.r * (.4 + .6 * o), 0, TAU); g.fill(); } }
      requestAnimationFrame(image);
    });
    return promesse;
  }
  const vider = () => chute?.oter();
  addEventListener("keydown", ev => { if (chute && [" ", "Escape", "Enter"].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); vider(); } }, true);
  return {
    brancher(f) { adresse = f; }, regler, blesser, tomber, vider, enCours: () => !!chute,
    // Appelé à chaque affichage du jeu
    suivre(s) { s.j.forEach((p, k) => { regler(k, p.f, borne(1 - Math.max(0, p.pv) / PLEIN)); if (p.pv <= 10 && !Mouvement.matches) charger(p.f); }); },
    etat: () => cotes.map(c => ({ f: c.f, d: +c.d.toFixed(2), vu: +c.vu.toFixed(2) })),
  };
})();
