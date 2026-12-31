// Cartes qui volent (pioche, retour en main) et tirage au sort du premier joueur. Le jeu n'attend jamais ces animations pour rester juste.
// Dos des cartes : le même cadre doré pour toutes les armées ; les couleurs (.dos dans style.css) et l'emblème changent
const dessinDos = f => `<svg class="motif" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><use href="#dos-cadre"/><use href="#emb-${f}" x="33" y="53" width="34" height="34"/></svg>`;
const Pioche = (() => {
  const enVol = new Set(); let fermer = null;
  const poser = (el, b) => Object.assign(el.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
  // carte : élément de la main, caché pendant le vol. Sans carte, seul un dos vole. ouverte : la carte se voit dès le départ
  function voler({ de, vers, armee, carte, petit, ouverte, duree = 520, dans = 0 }) {
    if (Mouvement.matches || document.hidden || !vers.width) return;
    const boite = document.createElement("div"), dos = document.createElement("div"); boite.className = "vol"; boite.setAttribute("aria-hidden", "true");
    const L = petit ? 46 : vers.width, H = petit ? 64 : vers.height, cx = vers.left + vers.width / 2, cy = vers.top + vers.height / 2;
    poser(boite, { left: cx - L / 2, top: cy - H / 2, width: L, height: H });
    dos.className = "dos " + armee; dos.innerHTML = dessinDos(armee);
    if (carte) { const c = carte.cloneNode(true); c.removeAttribute("data-i"); c.tabIndex = -1; c.classList.add("face"); boite.append(c); carte.style.visibility = "hidden"; }
    if (!ouverte) boite.append(dos); else if (petit) boite.append(dos);
    document.body.append(boite);
    const dx = de.left + de.width / 2 - cx, dy = de.top + de.height / 2 - cy, e0 = Math.min(1.1, Math.max(.35, de.height / H)), haut = Math.min(-30, -Math.abs(dy) * .15 - 30), tourne = !ouverte && carte;
    const pas = Array.from({ length: 13 }, (_, i) => { const k = i / 12, q = k * k * (3 - 2 * k), z = tourne ? (k < .5 ? 180 * k : 180 * (k - 1)) : 0; return { offset: k, opacity: petit ? Math.min(1, (1 - k) * 3) : 1, transform: `perspective(900px) translate(${dx * (1 - q)}px,${dy * (1 - q) + haut * Math.sin(Math.PI * k)}px) scale(${e0 + (1 - e0) * q + .1 * Math.sin(Math.PI * k)}) rotateY(${z}deg)` }; });
    const a = boite.animate(pas, { duration: duree, delay: dans, fill: "both" }), fin = () => { clearTimeout(t); boite.remove(); enVol.delete(fin); if (carte) carte.style.visibility = ""; };
    if (tourne) setTimeout(() => dos.remove(), dans + duree / 2);
    const t = setTimeout(fin, dans + duree + 30); a.onfinish = fin; enVol.add(fin);
  }
  // Début du tour : le mot « Votre tour » ; la carte sort du deck, se montre au milieu de l'écran, puis va se ranger dans la main.
  // Rien n'est bloqué : un clic ou une touche envoie tout de suite la carte dans la main
  function annoncer({ de, carte, armee, texte, sous = "" }) {
    if (Mouvement.matches || document.hidden) return;
    const mot = document.createElement("div"); mot.className = "votre-tour " + armee; mot.innerHTML = `<b>${texte}</b><small>${sous}</small>`; mot.setAttribute("aria-hidden", "true");
    const vers = carte?.getBoundingClientRect(), L = innerWidth, H = innerHeight, duree = vers ? 2000 : 1300, anims = []; let boite = null;
    if (vers?.width) {
      const cx = vers.left + vers.width / 2, cy = vers.top + vers.height / 2, S = Math.min(2.3, H * .46 / vers.height, L * .62 / vers.width), mx = L / 2 - cx, my = H * .5 - cy, dx = de.left + de.width / 2 - cx, dy = de.top + de.height / 2 - cy;
      boite = document.createElement("div"); boite.className = "vol montre"; boite.setAttribute("aria-hidden", "true"); poser(boite, vers);
      const face = carte.cloneNode(true), dos = document.createElement("div"); face.removeAttribute("data-i"); face.tabIndex = -1; face.style.visibility = ""; dos.className = "dos " + armee; dos.innerHTML = dessinDos(armee); boite.append(face, dos); carte.style.visibility = "hidden";
      const T = (x, y, e, z = 0) => `perspective(1100px) translate(${x}px,${y}px) scale(${e}) rotateY(${z}deg)`, e0 = de.height / vers.height, doux = "cubic-bezier(.3,.1,.2,1)", mi = .5;
      anims.push(boite.animate([{ offset: 0, transform: T(dx, dy, e0), easing: "ease-in" }, { offset: .15, transform: T(dx + (mx - dx) * mi, dy + (my - dy) * mi - 20, e0 + (S - e0) * mi, 90), easing: "steps(1,start)" }, { offset: .1501, transform: T(dx + (mx - dx) * mi, dy + (my - dy) * mi - 20, e0 + (S - e0) * mi, -90), easing: "ease-out" }, { offset: .32, transform: T(mx, my, S), easing: "linear" }, { offset: .7, transform: T(mx, my, S * 1.04), easing: doux }, { offset: 1, transform: T(0, 0, 1) }], { duration: duree, fill: "both" }),
        dos.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: duree * .15, fill: "both" }));
      mot.style.top = Math.max(8, H * .5 - vers.height * S / 2 - 100) + "px"; document.body.append(boite);
    }
    document.body.append(mot);
    anims.push(mot.animate([{ opacity: 0, transform: "scale(1.5)" }, { offset: .14, opacity: 1, transform: "none" }, { offset: .68, opacity: 1, transform: "none" }, { offset: .82, opacity: 0, transform: "translateY(-14px)" }, { opacity: 0 }], { duration: duree, easing: "ease-out", fill: "both" }));
    const presser = () => { for (const a of anims) if (a.effect.getTiming().duration > 1 && a.currentTime < duree * .7) a.currentTime = duree * .7; };
    const fin = () => { clearTimeout(t); removeEventListener("pointerdown", presser, true); removeEventListener("keydown", presser, true); boite?.remove(); mot.remove(); enVol.delete(fin); if (carte) carte.style.visibility = ""; };
    const t = setTimeout(fin, duree + 60); anims[0].onfinish = fin; enVol.add(fin); addEventListener("pointerdown", presser, true); addEventListener("keydown", presser, true);
  }
  // Pièce lancée : une face par chef. Un clic abrège
  function tirage({ moi, lui, gagne, texte }) {
    return new Promise(tenir => {
      const b = document.createElement("div"); b.className = "tirage"; b.setAttribute("role", "status");
      b.innerHTML = `<div class="piece"><span class="cote">${moi}</span><span class="cote envers">${lui}</span></div><p>Qui commence ?</p>`; document.body.append(b);
      const piece = b.firstElementChild, tours = 1800 + (gagne ? 0 : 180), minuteurs = [];
      const clore = () => { if (fermer !== clore) return; fermer = null; minuteurs.forEach(clearTimeout); b.remove(); tenir(); }; fermer = clore;
      piece.animate([{ transform: "translateY(0) rotateX(0)" }, { transform: `translateY(-26vh) rotateX(${tours * .55}deg) scale(1.25)`, offset: .45, easing: "ease-in" }, { transform: `translateY(0) rotateX(${tours}deg)`, offset: .86 }, { transform: `translateY(-14px) rotateX(${tours}deg)`, offset: .93 }, { transform: `translateY(0) rotateX(${tours}deg)` }], { duration: 1700, easing: "ease-out", fill: "both" });
      Sons.jouer("divers.piece");
      minuteurs.push(setTimeout(() => { b.classList.add("tombe"); b.lastElementChild.textContent = texte; }, 1550), setTimeout(clore, 2900)); b.addEventListener("click", clore);
    });
  }
  return { voler, annoncer, tirage, vider: () => { for (const f of [...enVol]) f(); fermer?.(); } };
})();
