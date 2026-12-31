// Largage : une unité tombe sur sa case, s'écrase un peu et rebondit. Le vrai dessin reste caché jusqu'au choc.
const Largage = (() => {
  const calme = Mouvement, enAir = new Set();
  // depart : { x, y, rot, carte } quand le joueur lâche une carte ; sinon l'unité tombe du ciel
  function tomber(el, poids, depart, auSol) {
    const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, uid = +el.dataset.uid;
    const duree = depart ? 300 + 60 * poids : 380 + 60 * poids, x0 = depart ? depart.x : cx + (Math.random() * 50 - 25), y0 = depart ? depart.y : cy - Math.min(300, cy + 60), r0 = depart ? depart.rot : Math.random() * 14 - 7;
    const corps = el.cloneNode(true); for (const a of ["data-pos", "data-k", "data-uid"]) corps.removeAttribute(a);
    corps.className = `case plein ${["clans", "brumes", "orage", "masques", "pacte"].find(f => el.classList.contains(f))} ${el.classList.contains("masquee") ? "masquee " : ""}en-chute`; corps.setAttribute("aria-hidden", "true"); corps.tabIndex = -1; corps.querySelectorAll(".lien").forEach(l => l.remove());
    Object.assign(corps.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
    const ombre = document.createElement("div"); ombre.className = "ombre-chute"; Object.assign(ombre.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
    enAir.add(uid); el.classList.add("chute"); document.body.append(ombre, corps);
    const N = 14, dx = x0 - cx, dy = y0 - cy, haut = depart ? 1.35 : 1.7;
    const etapes = Array.from({ length: N + 1 }, (_, i) => { // montée brève quand on lâche, puis chute accélérée
      const k = i / N, q = k * k, lancer = depart ? Math.sin(Math.min(1, k * 1.6) * Math.PI) * -26 : 0;
      return { transform: `translate(${dx * (1 - k) ** 1.6}px,${dy * (1 - q) + lancer}px) rotate(${r0 * (1 - q)}deg) scale(${haut + (1 - haut) * q})`, opacity: depart ? Math.min(1, .25 + k * 3) : Math.min(1, k * 5) };
    });
    corps.animate(etapes, { duration: duree, fill: "both" });
    ombre.animate([{ transform: "scale(.35)", opacity: 0 }, { transform: "scale(1.04)", opacity: .75 }], { duration: duree, easing: "ease-in", fill: "both" });
    if (depart?.carte) { const c = depart.carte, w = parseFloat(c.style.width), h = parseFloat(c.style.height); c.animate([{ transform: c.style.transform, opacity: 1 }, { transform: `translate(${(x0 + cx) / 2 - w / 2}px,${(y0 + cy) / 2 - h / 2}px) scale(.6)`, opacity: 0 }], { duration: duree * .6, easing: "ease-in", fill: "both" }); setTimeout(() => c.remove(), duree * .6); }
    setTimeout(() => {
      ombre.remove(); corps.remove(); enAir.delete(uid);
      const ici = document.querySelector(`.case[data-uid="${uid}"]`); if (!ici) return auSol(null);
      ici.classList.remove("chute"); ici.classList.add("atterri");
      const p = .05 + .035 * poids;
      ici.animate([{ transform: `scale(${1 + p},${1 - 2.2 * p})` }, { transform: `translateY(${-5 * poids}px) scale(${1 - p * .5},${1 + p})`, offset: .32 }, { transform: `scale(${1 + p * .5},${1 - p})`, offset: .58 }, { transform: `translateY(${-1.5 * poids}px)`, offset: .78 }, { transform: "none" }], { duration: 380 + 70 * poids, easing: "ease-out" });
      setTimeout(() => ici.classList.remove("atterri"), 720);
      // le choc fait sauter les unités voisines
      ici.closest(".camp").querySelectorAll(".case.plein").forEach(v => { if (v !== ici) v.animate([{ transform: "none" }, { transform: `translateY(${-3 * poids}px) rotate(${Math.random() < .5 ? -.7 : .7}deg)` }, { transform: "none" }], { duration: 230, delay: 40, easing: "ease-out" }); });
      auSol(ici);
    }, duree);
    return duree;
  }
  return { tomber, enAir, actif: () => !calme.matches };
})();
