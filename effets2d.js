// Effets d'arrivée : vapeur et étincelles pour le Pacte, cendre et braises pour les Clans.
// Un seul canvas par-dessus la page, animé seulement tant qu'il reste des particules.
const Effets2D = () => {
  const toile = document.createElement("canvas"), g = toile.getContext("2d"), calme = Mouvement;
  toile.id = "effets"; toile.setAttribute("aria-hidden", "true");
  const tache = (r, v, b) => { // bouffée douce, dessinée une fois puis réutilisée
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = i ? 24 : 0, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, q = x.createRadialGradient(px, py, 0, px, py, 38);
      q.addColorStop(0, `rgba(${r},${v},${b},.34)`); q.addColorStop(1, `rgba(${r},${v},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, 128, 128);
    }
    return c;
  };
  const STYLES = {
    pacte: { fumee: [tache(226, 234, 238), tache(176, 194, 204)], monte: -46, vif: ["#fff3c4", "#ffd36b", "#e0a33a"], chute: 520 },
    clans: { fumee: [tache(58, 52, 50), tache(98, 84, 78), tache(150, 62, 26)], monte: -26, vif: ["#ffd08a", "#ff8a32", "#ff4a1c"], chute: -70 },
    brumes: { fumee: [tache(196, 232, 218), tache(168, 152, 214), tache(120, 160, 156)], monte: -18, vif: ["#d9ffee", "#86f0bd", "#b59cff"], chute: -50 },
    orage: { fumee: [tache(150, 172, 204), tache(96, 118, 158), tache(210, 226, 244)], monte: -30, vif: ["#ffffff", "#8fd0ff", "#4d9bff"], chute: 240 },
    masques: { fumee: [tache(120, 40, 84), tache(60, 22, 44), tache(236, 130, 180)], monte: -24, vif: ["#ffe3f0", "#ff8fc2", "#ff3f97"], chute: 180 },
    mercenaires: { fumee: [tache(176, 150, 116), tache(112, 92, 70)], monte: -30, vif: ["#fff0cf", "#e8c07a", "#b98345"], chute: 420 },
  };
  let l = [], avant = 0, actif = false;
  const h = (a, b) => a + Math.random() * (b - a);
  function boucle(t) {
    const dt = Math.min(.04, (t - avant) / 1000 || .016); avant = t;
    g.clearRect(0, 0, innerWidth, innerHeight);
    l = l.filter(p => (p.age += dt) < p.vie);
    for (const p of l) {
      if (p.age < 0) continue;
      const k = p.age / p.vie, f = Math.exp(-p.frein * dt);
      p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t === "fumee") {
        const r = p.r * (.45 + 1.1 * Math.sqrt(k)); p.a += p.va * dt;
        g.globalAlpha = p.o * Math.min(1, k * 9) * (1 - k); g.setTransform(e, 0, 0, e, p.x * e, p.y * e); g.rotate(p.a); g.drawImage(p.img, -r, -r, 2 * r, 2 * r); g.setTransform(e, 0, 0, e, 0, 0);
      } else if (p.t === "vif") {
        g.globalAlpha = 1 - k * k; g.globalCompositeOperation = "lighter"; g.strokeStyle = p.c; g.lineWidth = p.r; g.lineCap = "round";
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); g.stroke(); g.globalCompositeOperation = "source-over";
      } else if (p.t === "cendre") {
        g.globalAlpha = .85 * Math.min(1, (1 - k) * 2); g.fillStyle = p.c; g.save(); g.translate(p.x + Math.sin(p.age * 3 + p.a) * 7, p.y); g.rotate(p.a + p.age * p.va); g.fillRect(-p.r, -p.r * .4, 2 * p.r, p.r * .8); g.restore();
      } else { // onde de choc
        g.globalAlpha = .8 * (1 - k); g.strokeStyle = p.c; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.ellipse(p.x, p.y, p.r * Math.sqrt(k), p.r * .34 * Math.sqrt(k), 0, 0, 7); g.stroke();
      }
    }
    g.globalAlpha = 1;
    if (l.length) requestAnimationFrame(boucle); else { actif = false; toile.remove(); }
  }
  let e = 1;
  // force : 1 pour une unité ordinaire, jusqu'à 2 pour les géants
  function arrivee(el, armee, force) {
    if (calme.matches || !el) return;
    const b = el.getBoundingClientRect(), S = STYLES[armee], cx = b.left + b.width / 2, cy = b.top + b.height / 2, bas = b.bottom - 6;
    preparer();
    const n = Math.min(1.4, .7 + b.width / 500) * force;
    for (let i = 0; i < 34 * n; i++) { // bouffées chassées sur le pourtour de la carte
      const c = Math.random() * 2 - 1, haut = Math.random() < .35;
      l.push({ t: "fumee", img: S.fumee[Math.floor(Math.random() * S.fumee.length)], x: cx + c * b.width / 2, y: haut ? b.top + 6 : bas, vx: c * h(120, 330) * force, vy: haut ? h(-130, -40) : h(-30, 70), g: S.monte, frein: 2.2, r: h(18, 46) * (.7 + .4 * force), o: h(.3, .7), a: h(0, 6), va: h(-1, 1), age: -h(0, .08), vie: h(.8, 1.5) * (.8 + .2 * force) });
    }
    for (let i = 0; i < 34 * n; i++) { // étincelles ou braises
      const a = h(Math.PI * 1.05, Math.PI * 1.95), v = h(180, 560) * (.75 + .25 * force);
      l.push({ t: "vif", c: S.vif[i % 3], x: cx + h(-.48, .48) * b.width, y: h(cy, bas), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, g: S.chute, frein: armee === "clans" ? 2.4 : 1, r: h(1.6, 4), age: -h(0, .06), vie: h(.5, armee === "clans" ? 1.7 : .95) });
    }
    if (armee === "clans") for (let i = 0; i < 16 * n; i++)
      l.push({ t: "cendre", c: i % 3 ? "#8b817b" : "#3a3432", x: cx + h(-.55, .55) * b.width, y: b.top + h(-34, 20), vx: h(-26, 26), vy: h(-60, -10), g: 60, frein: 1.4, r: h(1.6, 3.8), a: h(0, 6), va: h(-3, 3), age: -h(0, .25), vie: h(1.1, 2.1) });
    if (force > 1.3) {
      l.push({ t: "onde", c: S.vif[1], x: cx, y: bas - 8, vx: 0, vy: 0, g: 0, frein: 0, r: b.width * .95, age: 0, vie: .6 });
      document.getElementById("table").animate([0, 7, -6, 4, -3, 1, 0].map((y, i) => ({ transform: `translate(${i % 2 ? 2 : -2}px,${y * force / 1.6}px)` })).concat({ transform: "none" }), { duration: 380 });
    }
    demarrer();
  }
  // Choc d'une arme sur sa cible
  function impact(el, armee) {
    if (calme.matches || !el) return;
    const b = el.getBoundingClientRect(), S = STYLES[armee], cx = b.left + b.width / 2, cy = b.top + b.height / 2; preparer();
    for (let i = 0; i < 26; i++) { const a = h(0, 6.3), v = h(120, 460); l.push({ t: "vif", c: S.vif[i % 3], x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, g: S.chute, frein: 2, r: h(1.6, 4), age: 0, vie: h(.3, .7) }); }
    for (let i = 0; i < 7; i++) l.push({ t: "fumee", img: S.fumee[i % S.fumee.length], x: cx + h(-20, 20), y: cy, vx: h(-90, 90), vy: h(-50, 20), g: S.monte, frein: 2, r: h(18, 34), o: h(.3, .6), a: h(0, 6), va: h(-1, 1), age: 0, vie: h(.5, .9) });
    demarrer();
  }
  function preparer() { if (!actif) { e = Math.min(devicePixelRatio || 1, 1.5); toile.width = innerWidth * e; toile.height = innerHeight * e; g.setTransform(e, 0, 0, e, 0, 0); document.body.append(toile); } }
  function demarrer() { if (!actif) { actif = true; avant = performance.now(); requestAnimationFrame(boucle); } }
  return { arrivee, impact, nombre: () => l.length };
};
