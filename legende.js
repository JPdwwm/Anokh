// Entrée de légende : quand une carte marquée « legende » est jouée, sa créature traverse l'écran avec son nom, puis tombe sur sa case.
// montrer() rend une promesse tenue à la fin ; un clic ou une touche passe la scène. Utilise le décor et le masque d'images/relief/grand/.
const Legende = (() => {
  const h = (a, b) => a + Math.random() * (b - a), charges = new Map(); let adresses = null, active = null, criee = null;
  const COULEUR = { pacte: ["#ffcf6b", "#17626b", "255,200,110"], clans: ["#ff8a3c", "#8c1d0c", "255,120,40"], brumes: ["#8ff7c6", "#3b2a78", "130,255,190"], orage: ["#a5d8ff", "#1b4a9a", "170,215,255"], masques: ["#ff8fc2", "#7a1248", "255,130,185"] };
  function charger(id) {
    if (!charges.has(id)) charges.set(id, Promise.all(Object.values(adresses(id, true)).map(src => { const i = new Image(); i.src = src; return i.decode(); })).then(() => true, () => { charges.delete(id); return false; }));
    return charges.get(id);
  }
  // Étincelles, brume ou éclairs qui filent dans le sens inverse de la créature
  function animer(toile, armee, sens, fini) {
    const g = toile.getContext("2d"), e = Math.min(1.25, devicePixelRatio || 1), L = innerWidth, H = innerHeight, [, , rgb] = COULEUR[armee]; toile.width = L * e; toile.height = H * e;
    const doux = armee === "brumes", P = Array.from({ length: Math.round((doux ? 46 : 90) * Math.min(1, L / 900 + .3)) }, () => ({ x: h(0, L), y: h(.1, .9) * H, v: h(.5, 1.9) * L, t: doux ? h(20, 70) : h(1, 3), s: h(0, 9) })); let avant = performance.now(), eclair = 0, traits = [];
    requestAnimationFrame(function pas(t) {
      if (fini()) return; const dt = Math.max(0, Math.min(.05, (t - avant) / 1000)); avant = t; g.setTransform(e, 0, 0, e, 0, 0); g.clearRect(0, 0, L, H); g.globalCompositeOperation = "lighter";
      for (const p of P) {
        p.x -= sens * p.v * dt * (doux ? .35 : 1); p.y += (armee === "clans" ? -90 : armee === "orage" ? 120 : Math.sin(t / 300 + p.s) * 30) * dt; if (p.x < -90) p.x = L + 80; if (p.x > L + 90) p.x = -80; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        if (doux) { const f = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.t); f.addColorStop(0, `rgba(${rgb},.2)`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(p.x - p.t, p.y - p.t, p.t * 2, p.t * 2); }
        else { g.strokeStyle = `rgba(${rgb},${.45 + .4 * Math.sin(p.s + t / 90)})`; g.lineWidth = p.t; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + sens * p.v * .035, p.y + (armee === "clans" ? 4 : armee === "orage" ? -5 : 0)); g.stroke(); }
      }
      if (armee === "orage") {
        if ((eclair -= dt) < 0) { eclair = h(.45, .7); traits = []; let x = h(.15, .85) * L, y = 0; while (y < H) { traits.push([x, y]); x += h(-50, 50); y += h(25, 70); } }
        g.globalAlpha = Math.max(0, eclair - .2) * 1.6; g.lineJoin = "round"; for (const [w, c] of [[12, "#3f8cff"], [3, "#f2f9ff"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); traits.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } g.globalAlpha = 1;
      }
      requestAnimationFrame(pas);
    });
  }
  // sens : 1 si la créature arrive de la gauche (la vôtre), -1 de la droite (adverse)
  async function montrer({ id, nom, armee, sous, sens }) {
    const pret = await Promise.race([charger(id), new Promise(r => setTimeout(r, 700, false))]); if (!pret || document.hidden || Mouvement.matches) return;
    const leger = Mouvement.leger, D = leger ? 1700 : 2300, a = adresses(id, true), [vif, fond] = COULEUR[armee], b = document.createElement("div");
    vider(); b.className = `legende ${armee}${leger ? " legere" : ""}`; b.setAttribute("role", "status"); b.style.setProperty("--vif", vif); b.style.setProperty("--fond", fond); b.style.setProperty("--sens", sens);
    b.innerHTML = `<div class="bande"><i class="lieu"></i><i class="stries"></i></div><div class="heros"><i></i></div><canvas></canvas><p class="nom"><small></small><b></b></p>`;
    const q = s => b.querySelector(s); q("small").textContent = sous; q("b").textContent = nom; q(".lieu").style.backgroundImage = `url("${a.decor}")`;
    const i = q(".heros i"); i.style.backgroundImage = `url("${a.image}")`; i.style.maskImage = `url("${a.masque}")`;
    let finir; const promesse = new Promise(r => { finir = r; }), scene = { b, oter() { if (active !== scene) return; active = null; b.remove(); clearTimeout(fin); finir(); } }; active = scene; document.body.append(b);
    const jouer = (el, pas, o) => el.animate(pas, { duration: D, fill: "both", ...o }), X = v => `translateX(${v * sens}vw)`;
    jouer(b, [{ opacity: 0 }, { opacity: 1, offset: .07 }, { opacity: 1, offset: .9 }, { opacity: 0 }]);
    jouer(q(".bande"), [{ transform: "skewY(-5deg) scaleY(0)", easing: "cubic-bezier(.2,.9,.3,1)" }, { transform: "skewY(-5deg) scaleY(1)", offset: .14 }, { transform: "skewY(-5deg) scaleY(1)", offset: .86, easing: "ease-in" }, { transform: "skewY(-5deg) scaleY(0)" }]);
    jouer(q(".lieu"), [{ transform: X(5) }, { transform: X(-5) }]);
    // Entrée brusque, presque arrêt sur image, puis sortie de l'autre côté
    jouer(q(".heros"), [{ transform: X(-125) + " scale(1.15)", easing: "cubic-bezier(.12,.8,.3,1)" }, { transform: X(-5), offset: .24 }, { transform: X(4) + " scale(1.05)", offset: .8, easing: "cubic-bezier(.7,0,.9,.4)" }, { transform: X(130) + " scale(1.2)" }]);
    jouer(q(".nom"), [{ transform: X(110), easing: "cubic-bezier(.12,.8,.3,1)" }, { transform: X(110), offset: .1, easing: "cubic-bezier(.12,.8,.3,1)" }, { transform: X(2.5), offset: .3 }, { transform: X(-2.5), offset: .82, easing: "cubic-bezier(.7,0,.9,.4)" }, { transform: X(-120) }]);
    if (!leger) { animer(q("canvas"), armee, sens, () => active !== scene); setTimeout(() => { if (active === scene) for (const s of ["main"]) document.querySelector(s).animate([{ transform: "none" }, { transform: "translate(-7px,5px)" }, { transform: "translate(6px,-4px)" }, { transform: "translate(-3px,2px)" }, { transform: "none" }], { duration: 300 }); }, D * .22); }
    Sons.jouer("divers.chute"); Sons.jouer("divers.sol2", D * .22 / 1000); Sons.jouer("arrivee." + id, D * .24 / 1000); criee = id;
    const fin = setTimeout(scene.oter, D); return promesse;
  }
  const vider = () => active?.oter();
  addEventListener("pointerdown", ev => { if (active) { ev.preventDefault(); ev.stopPropagation(); vider(); } }, true);
  addEventListener("keydown", ev => { if (active && [" ", "Escape", "Enter"].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); vider(); } }, true);
  return {
    montrer, vider, brancher(f) { adresses = f; }, preparer(ids) { if (!Mouvement.matches) ids.forEach(charger); }, enCours: () => !!active,
    dejaCriee(id) { const o = criee === id; criee = null; return o; }, // son cri a déjà retenti pendant la scène
  };
})();
