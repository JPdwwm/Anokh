// Visée : la ligne et l'arme qui relient l'unité choisie à sa cible, puis le tir. Dessins : symboles arme-* dans index.html.
const Visee = (() => {
  const NS = "http://www.w3.org/2000/svg", calque = document.createElementNS(NS, "svg"), calme = matchMedia("(prefers-reduced-motion:reduce)");
  calque.id = "visee"; calque.setAttribute("aria-hidden", "true");
  calque.innerHTML = '<path class="ombre"/><path class="trait"/><circle class="mire" r="24"/><use width="84" height="34" x="-60" y="-17"/>';
  const [ombre, trait, mire, arme] = calque.children, COURBE = { obus: .2, feu: .16, fleche: .1 };
  const centre = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  const milieu = (a, b, nom) => { const c = COURBE[nom] || 0; return [(a[0] + b[0]) / 2 + Math.abs(b[1] - a[1]) * c, (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * c * .4]; };
  function placer(p, d) { arme.setAttribute("transform", `translate(${p[0]},${p[1]}) rotate(${Math.atan2(d[1], d[0]) * 180 / Math.PI})`); }
  function ouvrir(nom) { if (!calque.isConnected) document.body.append(calque); arme.setAttribute("href", "#arme-" + nom); calque.classList.remove("tir"); }
  function montrer(de, vers, nom, etat) { // etat : cible (verrouillée), attente (cible proposée) ou libre
    ouvrir(nom);
    const m = milieu(de, vers, nom), t = `M${de}Q${m} ${vers}`;
    ombre.setAttribute("d", t); trait.setAttribute("d", t); calque.setAttribute("class", etat);
    mire.setAttribute("cx", vers[0]); mire.setAttribute("cy", vers[1]); placer(vers, [vers[0] - m[0], vers[1] - m[1]]);
  }
  const cacher = () => { if (!calque.classList.contains("tir")) calque.remove(); };
  function tirer(elA, elB, nom, suivre) {
    if (calme.matches || !elA || !elB) return null;
    const a = centre(elA), b = centre(elB), m = milieu(a, b, nom), duree = Math.min(420, 230 + Math.hypot(b[0] - a[0], b[1] - a[1]) * .35);
    ouvrir(nom); calque.setAttribute("class", "tir"); placer(a, [m[0] - a[0], m[1] - a[1]]);
    return new Promise(fin => {
      const t0 = performance.now(); let clos = false;
      const finir = () => { if (clos) return; clos = true; calque.setAttribute("class", ""); calque.remove(); fin(); };
      setTimeout(finir, duree + 400); // au cas où l'onglet serait en arrière-plan
      requestAnimationFrame(function pas(t) {
        if (clos) return;
        const k = Math.min(1, Math.max(0, (t - t0) / duree)), q = k * k * (1.6 - .6 * k), i = 1 - q, p = [0, 1].map(j => i * i * a[j] + 2 * i * q * m[j] + q * q * b[j]), d = [0, 1].map(j => 2 * i * (m[j] - a[j]) + 2 * q * (b[j] - m[j]));
        placer(p, d); suivre?.(p, d); if (k < 1) requestAnimationFrame(pas); else finir();
      });
    });
  }
  return { montrer, cacher, tirer, centre };
})();
