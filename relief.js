// Cartes en relief : la carte s'incline sous la souris avec un reflet, et le personnage glisse devant son décor.
// Le décor et le masque du personnage (images/relief/, faits par relief.py) ne sont chargés qu'à la première inclinaison.
// Un élément concerné porte data-r (nom de l'image) ; --px et --py, de -1 à 1, disent où il regarde.
const Relief = (() => {
  const borne = x => Math.max(-1, Math.min(1, x)), etats = new Map(), pretes = new Map(); let adresses = null, boucle = 0, avant = 0, souris = null, dernier = null;
  const actif = () => !Mouvement.matches;
  const charger = src => { if (!pretes.has(src)) { const i = new Image(); i.src = src; pretes.set(src, i.decode().then(() => true, () => false)); } return pretes.get(src); };
  // Ajoute reflet, décor et personnage ; sans les images, ou en effets allégés, la carte s'incline d'un bloc
  async function habiller(el) {
    if (el.classList.contains("relief")) return; el.classList.add("relief");
    const art = el.querySelector(".art") || el, grand = el.classList.contains("tableau"), r = document.createElement("i"); r.className = "reflet"; art.append(r);
    if (Mouvement.leger || !adresses) return;
    const { image, masque, decor } = adresses(el.dataset.r, grand); if (!(await Promise.all([image, masque, decor].map(charger))).every(Boolean)) return;
    if (!el.classList.contains("relief") || art.querySelector(".sujet")) return;
    const d = document.createElement("i"), p = document.createElement("i"); d.className = "decor"; p.className = "sujet"; d.style.backgroundImage = `url("${decor}")`; p.style.backgroundImage = `url("${image}")`; p.style.maskImage = `url("${masque}")`;
    art.querySelector(".reflet").before(d, p);
  }
  function deshabiller(el) { el.classList.remove("relief"); el.querySelectorAll(".reflet,.decor,.sujet").forEach(e => e.remove()); el.style.removeProperty("--px"); el.style.removeProperty("--py"); }
  const orienter = (el, x, y) => { el.style.setProperty("--px", x.toFixed(3)); el.style.setProperty("--py", y.toFixed(3)); };
  function pas(t) {
    boucle = 0; const dt = Math.min(.05, Math.max(.001, (t - avant) / 1000)), k = 1 - Math.exp(-dt * 13); avant = t;
    for (const [el, e] of etats) {
      if (!el.isConnected || !actif()) { etats.delete(el); if (el.isConnected) deshabiller(el); continue; }
      if (e.berce && !e.tenu) { e.tx = Math.sin(t / 1300) * .55; e.ty = Math.cos(t / 1700) * .4; } // l'image agrandie se balance seule
      e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; orienter(el, e.x, e.y);
      if (e.part && Math.abs(e.x) + Math.abs(e.y) < .02) { etats.delete(el); deshabiller(el); }
    }
    if (etats.size) relancer();
  }
  const relancer = () => { if (!boucle) { if (!etats.size) return; boucle = requestAnimationFrame(pas); } };
  function suivre(el, x, y) {
    let e = etats.get(el);
    if (!e) { const r = el.getBoundingClientRect(); etats.set(el, e = { r, x: 0, y: 0, tx: 0, ty: 0 }); if (etats.size === 1) avant = performance.now(); habiller(el); }
    e.part = false; e.tenu = true; e.tx = borne((x - e.r.left) / e.r.width * 2 - 1); e.ty = borne((y - e.r.top) / e.r.height * 2 - 1); relancer(); return e;
  }
  const lacher = el => { const e = etats.get(el); if (e) { e.tenu = false; if (!e.berce) { e.part = true; e.tx = e.ty = 0; } } };
  function survoler(el, x, y) { if (dernier && dernier !== el) lacher(dernier); dernier = el; return el && suivre(el, x, y); }
  addEventListener("pointermove", ev => {
    const cible = ev.target.closest?.(".tableau[data-r]") || (ev.pointerType === "mouse" && !ev.buttons ? ev.target.closest?.("#main .carte[data-r]") : null);
    souris = ev.pointerType === "mouse" ? { x: ev.clientX, y: ev.clientY } : null;
    if (actif()) survoler(cible || null, ev.clientX, ev.clientY);
  }, { passive: true });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, ev => { if (ev.pointerType !== "mouse") survoler(null); });
  document.documentElement.addEventListener("pointerleave", () => { souris = null; survoler(null); });
  for (const t of ["scroll", "resize"]) addEventListener(t, () => { for (const [el, e] of etats) if (e.berce) e.r = el.getBoundingClientRect(); else { etats.delete(el); deshabiller(el); } }, { capture: true, passive: true });
  return {
    brancher(f) { adresses = f; },
    // Le jeu vient de redessiner la main : la carte sous la souris reprend la même inclinaison, sans à-coup
    reprendre() {
      if (!souris || !actif()) return; const vieux = dernier && !dernier.isConnected ? etats.get(dernier) : null;
      const el = document.elementFromPoint(souris.x, souris.y)?.closest("#main .carte[data-r]"); if (!el || etats.has(el)) return;
      const e = survoler(el, souris.x, souris.y); if (vieux) { e.x = vieux.x; e.y = vieux.y; orienter(el, e.x, e.y); }
    },
    // Carte tenue : elle penche selon sa vitesse (pixels par seconde). Rend la rotation à ajouter à son déplacement
    porter(el, vx, vy) {
      if (!actif() || !el.dataset.r) return ""; habiller(el); const e = el.relief ||= { x: 0, y: 0 };
      e.x += (borne(vx / 900) - e.x) * .16; e.y += (borne(vy / 900) - e.y) * .16; orienter(el, e.x, e.y);
      return ` perspective(620px) rotateX(${(-e.y * 22).toFixed(2)}deg) rotateY(${(e.x * 26).toFixed(2)}deg)`;
    },
    // Image agrandie : bercée tant que rien ne la touche
    bercer(el) { if (!actif()) return; const e = { r: el.getBoundingClientRect(), x: 0, y: 0, tx: 0, ty: 0, berce: !Mouvement.leger }; if (Mouvement.leger) return; etats.set(el, e); avant = performance.now(); habiller(el); relancer(); },
    nombre: () => etats.size,
  };
})();
