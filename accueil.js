// Écran d'accueil : le chef de l'armée choisie en grand, devant son décor et sa météo, avec le titre et les réglages de la partie.
// C'est la fenêtre #d-nouvelle : elle s'ouvre au chargement, puis par « Nouvelle partie ». #jeu au bout de l'adresse la saute.
// Images : images/accueil/<armée>.jpg (entière), plus le masque et le décor d'images/relief/grand/.
const Accueil = (() => {
  const TAU = Math.PI * 2, h = (a, b) => a + Math.random() * (b - a), un = l => l[Math.random() * l.length | 0];
  const boite = document.getElementById("d-nouvelle"), decorum = boite.querySelector(".scene-accueil"), toile = boite.querySelector("canvas"), g = toile.getContext("2d"), fiche = boite.querySelector(".fiche-chef");
  const STYLE = { pacte: "Tient le front, bombarde, écrase avec ses machines.", clans: "Frappent vite et contournent le front.", brumes: "Ses morts se relèvent et volent la vie.", orage: "Leurs éclairs sautent d'une unité à l'autre, et ils attaquent en mouvement.", masques: "Avance masquée, trompe et vole les cartes." };
  let adresses = null, armee = null, tourne = false;

  // --- Le titre : chaque trait est une lame biseautée, une face au jour et une face à l'ombre ---
  const LETTRES = { A: [70, [22, 64, 54, 64], [4, 100, 38, 0], [38, 0, 72, 100]], N: [72, [10, 100, 10, 0], [62, 100, 62, 0], [10, 0, 62, 100]], O: [72, [36, 0, 8, 30], [8, 70, 36, 100], [36, 100, 64, 70], [64, 30, 36, 0], [8, 30, 8, 70], [64, 70, 64, 30]], K: [64, [22, 58, 58, 0], [28, 46, 62, 100], [10, 0, 10, 100]], H: [70, [10, 52, 60, 52], [10, 0, 10, 100], [60, 0, 60, 100]] };
  function graver() {
    let x = 14, fond = "", faces = ""; const w = 7.4, P = l => l.map(p => p.map(v => v.toFixed(1)).join()).join(" ");
    for (const c of "ANOKH") { const [l, ...T] = LETTRES[c]; for (const [a, b, d, e] of T) { const z = Math.hypot(d - a, e - b), u = (d - a) / z, v = (e - b) / z, p = [a + x, b + 12], q = [d + x, e + 12], o = (s, t, k) => [s[0] + u * t * w - v * k * w, s[1] + v * t * w + u * k * w], face = k => [o(p, -1, 0), o(p, 0, k), o(q, 0, k), o(q, 1, 0)], jour = k => (-v * k * -.5 + u * k * -.86) > 0;
        fond += `<polygon points="${P([o(p, -1, 0), o(p, 0, 1), o(q, 0, 1), o(q, 1, 0), o(q, 0, -1), o(p, 0, -1)])}"/>`; for (const k of [1, -1]) faces += `<polygon class="${jour(k) ? "jour" : "ombre"}" points="${P(face(k))}"/>`; } x += l + 16; }
    boite.querySelector(".titre-jeu").innerHTML = `<svg viewBox="0 0 ${x} 124" preserveAspectRatio="xMinYMid" role="img" aria-label="Anokh"><defs><linearGradient id="ti-jour" x2="0" y2="124" gradientUnits="userSpaceOnUse"><stop/><stop offset=".55"/><stop offset="1"/></linearGradient><linearGradient id="ti-ombre" x2="0" y2="124" gradientUnits="userSpaceOnUse"><stop/><stop offset="1"/></linearGradient></defs><g class="dos">${fond}</g>${faces}</svg>`;
  }

  // --- La météo, devant le chef ---
  const taches = {}; function tache(c, dur) { // lueur ronde, ou volute irrégulière
    const cle = c + dur; if (taches[cle]) return taches[cle]; const t = document.createElement("canvas"), k = t.getContext("2d"); t.width = t.height = 128;
    for (let i = dur ? 1 : 26; i--;) { const a = h(0, TAU), d = dur ? 0 : h(0, 34), r = dur ? 64 : h(14, 28), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, f = k.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${dur ? 1 : .13})`); if (dur) f.addColorStop(.25, `rgba(${c},.45)`); f.addColorStop(1, `rgba(${c},0)`); k.fillStyle = f; k.fillRect(0, 0, 128, 128); } return taches[cle] = t; }
  const poser = (t, x, y, l, k, o) => { if (o <= .004) return; g.globalAlpha = Math.min(1, o); g.drawImage(t, x - l / 2, y - k / 2, l, k); };
  let L = 0, H = 0, P = [], T = 0, avant = 0, foudre = null, dans = 2, flash = 0;
  const VAPEUR = { pacte: ["214,205,185", .5], clans: ["70,40,34", .8], brumes: ["150,215,190", .8], orage: ["120,140,175", .5], masques: ["120,24,74", .75] };
  function semer() {
    const n = Mouvement.leger ? .25 : Mouvement.tactile ? .5 : Math.min(1.3, .45 + L / 1500); P = []; foudre = null; const [c, o] = VAPEUR[armee];
    for (let i = 5 + 5 * n; i-- > 0;) P.push({ t: "v", c, o: o * h(.5, 1), x: h(0, L), y: H * h(.55, 1.05), r: H * h(.3, .55), v: h(6, 20) * un([-1, 1]), s: h(0, 9) });
    if (armee === "orage") for (let i = 130 * n; i-- > 0;) P.push({ t: "p", x: h(0, L * 1.2), y: h(0, H), z: h(.4, 1) });
    if (armee === "clans" || armee === "pacte") for (let i = (armee === "clans" ? 90 : 46) * n; i-- > 0;) P.push({ t: "b", x: h(0, L), y: h(0, H), z: h(.35, 1) ** 2, s: h(0, 9) });
    if (armee === "masques") for (let i = 64 * n; i-- > 0;) P.push({ t: "c", x: h(0, L), y: h(0, H), z: h(.4, 1), s: h(0, 9), c: un(["#ff5fa8", "#ff9cc9", "#e8307f", "#ffd9ea", "#d9a441"]) });
    if (armee === "brumes") for (let i = 12 * n; i-- > 0;) P.push({ t: "f", x: h(0, L), y: h(.2, 1) * H, s: h(0, 99), r: h(14, 34) });
  }
  function mesurer() { const e = Mouvement.leger ? .5 : Math.min(Mouvement.tactile ? .8 : 1.25, devicePixelRatio || 1); L = boite.clientWidth; H = boite.clientHeight; toile.width = L * e; toile.height = H * e; g.setTransform(e, 0, 0, e, 0, 0); if (armee) semer(); }
  function image(t) {
    if (!boite.open || Mouvement.matches) { tourne = false; g.clearRect(0, 0, L, H); return; } requestAnimationFrame(image); Mouvement.juger(t); if ((Mouvement.leger || Mouvement.tactile) && t - avant < 30) return;
    const dt = Math.max(0, Math.min(.05, (t - avant) / 1000)); avant = t; T += dt; g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, L, H);
    vue.x += (vue.tx - vue.x) * Math.min(1, dt * 4); vue.y += (vue.ty - vue.y) * Math.min(1, dt * 4); if (!Mouvement.leger) { decorum.style.setProperty("--px", (vue.x + Math.sin(T / 3.1) * .35).toFixed(3)); decorum.style.setProperty("--py", (vue.y + Math.cos(T / 4.3) * .3).toFixed(3)); }
    for (const p of P) if (p.t === "v") { p.x += p.v * dt; const m = p.r * 1.3; if (p.x > L + m) p.x = -m; if (p.x < -m) p.x = L + m; poser(tache(p.c, 0), p.x, p.y + Math.sin(T * .3 + p.s) * 12, p.r * 2.8, p.r * 1.3, p.o * (.8 + .2 * Math.sin(T * .5 + p.s))); }
    g.globalCompositeOperation = "lighter";
    for (const p of P) {
      if (p.t === "b") { const d = armee === "clans"; p.y -= (d ? 120 : 34) * p.z * dt; p.x += ((d ? 34 : 6) + Math.sin(T * 1.4 + p.s) * 26) * p.z * dt; if (p.y < -9) { p.y = H + 9; p.x = h(-.1, 1) * L; } const r = p.z * (d ? 15 : 13) + 3; poser(tache(d ? "255,130,40" : "255,200,105", 1), p.x, p.y, r, r, .35 + .65 * Math.abs(Math.sin(T * 2 + p.s * 3))); }
      if (p.t === "f") { const x = p.x + Math.sin(T * .21 + p.s) * 130, y = p.y + Math.sin(T * .34 + p.s * 2) * 60; poser(tache("110,255,176", 1), x, y, p.r * 2, p.r * 2, .45 + .4 * Math.sin(T * 1.5 + p.s)); }
    }
    if (armee === "masques") { // pétales et confettis qui tournent en tombant
      g.globalCompositeOperation = "source-over";
      for (const p of P) if (p.t === "c") { p.y += 62 * p.z * dt; p.x += Math.sin(T * .8 + p.s) * 34 * p.z * dt; if (p.y > H + 12) { p.y = -12; p.x = h(0, L); } const a = 9 * p.z; g.save(); g.translate(p.x, p.y); g.rotate(T * .7 + p.s); g.scale(1, .25 + .75 * Math.abs(Math.sin(T * 1.7 + p.s * 2))); g.globalAlpha = .35 + .55 * p.z; g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, a, a * .6, 0, 0, TAU); g.fill(); g.restore(); }
    }
    if (armee === "orage") {
      g.globalCompositeOperation = "source-over"; g.strokeStyle = "#cfe2ff"; g.lineWidth = 1; for (const c of [0, 1]) { g.globalAlpha = c ? .38 : .2; g.beginPath(); for (const p of P) if (p.t === "p" && (p.z > .7) == c) { p.y += 1150 * p.z * dt; p.x -= 210 * p.z * dt; if (p.y > H) { p.y = -30; p.x = h(0, L * 1.2); } g.moveTo(p.x, p.y); g.lineTo(p.x + 5 * p.z, p.y - 27 * p.z); } g.stroke(); }
      if ((dans -= dt) < 0) { dans = h(3.5, 8); let x = L * h(.45, .97), y = -10; const l = [[x, y]], b = H * h(.35, .6); while (y < b) { y += h(9, 32); x += h(-26, 26); l.push([x, y]); } foudre = { l, a: 0 }; }
      if (foudre) { const a = foudre.a += dt, o = Math.max(0, 1 - a / .5) * (a > .09 && a < .15 ? .2 : 1); g.globalCompositeOperation = "lighter"; g.fillStyle = "#6f9fff"; g.globalAlpha = .13 * o; g.fillRect(0, 0, L, H); g.lineJoin = "round"; for (const [w, c, k] of [[14, "#3b7dff", .3], [2.6, "#f0f8ff", 1]]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = k * o; g.beginPath(); foudre.l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } if (a > .5) foudre = null; }
    }
  }
  const vue = { x: 0, y: 0, tx: 0, ty: 0 };
  boite.addEventListener("pointermove", ev => { if (ev.pointerType === "mouse") { vue.tx = ev.clientX / L * 2 - 1; vue.ty = ev.clientY / H * 2 - 1; } }, { passive: true });
  function animer() { if (!boite.open) return; mesurer(); if (Mouvement.matches) { for (const v of ["--px", "--py"]) decorum.style.removeProperty(v); g.clearRect(0, 0, L, H); } else if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(image); } }

  // --- Les images : personnage découpé, décor et flou du fond sont dessinés une seule fois, pour que le téléphone n'ait plus que des images à déplacer ---
  const haut = matchMedia("(max-width:760px),(max-aspect-ratio:1/1)"), faites = new Map();
  const charger = src => new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = non; i.src = src; });
  const feuille = (l, k) => { const c = document.createElement("canvas"); c.width = l; c.height = k; return c; };
  function bords(k, l, ht) { // les bords se fondent dans le noir, et le coin en haut à droite s'efface
    k.globalCompositeOperation = "destination-in"; const f = haut.matches ? k.createLinearGradient(0, 0, 0, ht) : k.createLinearGradient(0, 0, l, 0); for (const [p, o] of haut.matches ? [[0, 0], [.09, 1], [.74, 1], [1, 0]] : [[.02, 0], [.26, 1]]) f.addColorStop(p, `rgba(0,0,0,${o})`); k.fillStyle = f; k.fillRect(0, 0, l, ht);
    k.globalCompositeOperation = "destination-out"; k.save(); k.translate(l, 0); k.scale(l * .24, ht * .15); const c = k.createRadialGradient(0, 0, 0, 0, 0, 1); c.addColorStop(.72, "#000"); c.addColorStop(1, "#0000"); k.fillStyle = c; k.fillRect(-1, 0, 1, 1); k.restore();
  }
  function preparer(f) {
    const cle = f + haut.matches; if (faites.has(cle)) return faites.get(cle); const a = adresses(f);
    const p = Promise.all([a.image, a.masque, a.decor].map(charger)).then(([im, ma, de]) => {
      const l = im.naturalWidth, k = im.naturalHeight, flou = feuille(36, 24), derriere = feuille(de.naturalWidth, de.naturalHeight), heros = feuille(l, k); let g = flou.getContext("2d"); g.drawImage(de, 0, 0, 36, 24); g.fillStyle = "#0008"; g.fillRect(0, 0, 36, 24);
      const m = feuille(ma.naturalWidth, ma.naturalHeight); let decoupe = true; g = m.getContext("2d", { willReadFrequently: true }); g.drawImage(ma, 0, 0);
      try { const d = g.getImageData(0, 0, m.width, m.height); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i]; g.putImageData(d, 0, 0); } catch { decoupe = false; } // page ouverte sans serveur : l'image reste entière
      g = derriere.getContext("2d"); g.drawImage(decoupe ? de : im, 0, 0, derriere.width, derriere.height); if (decoupe) { g.fillStyle = "#0000002e"; g.fillRect(0, 0, derriere.width, derriere.height); } bords(g, derriere.width, derriere.height);
      if (decoupe) { g = heros.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(m, 0, 0, l, k); bords(g, l, k); }
      flou.className = "fond"; derriere.className = "derriere"; heros.className = "devant"; return [flou, derriere, heros];
    }); p.catch(() => faites.delete(cle)); faites.set(cle, p); return p;
  }
  function monter(f, anime) { // pose le nouveau décor quand il est prêt, et retire l'ancien
    preparer(f).then(([flou, derriere, heros]) => {
      if (f !== armee) return; const n = document.createElement("div"), c = document.createElement("div"), pl = [...decorum.querySelectorAll(".plan")]; n.className = "plan"; c.className = "cadre"; c.append(derriere, heros); n.append(flou, c); toile.before(n);
      if (!anime || !pl.length) return pl.forEach(e => e.remove());
      n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: "ease-out" }).onfinish = () => pl.forEach(e => e.remove()); if (!Mouvement.leger) heros.animate([{ translate: "7% 0" }, { translate: "0 0" }], { duration: 750, easing: "cubic-bezier(.16,.9,.3,1)" });
    }, () => {});
  }
  haut.addEventListener("change", () => { if (armee) monter(armee, false); });

  // --- Le chef choisi ---
  function choisir(f, sec) {
    if (f === armee) return; const premier = !armee; armee = f; boite.dataset.armee = f; Decks.dire(f); const c = CHEFS[f], a = adresses(f);
    const anime = !Mouvement.matches && !sec && !premier; monter(f, anime);
    fiche.innerHTML = `<h3>${c.nom}</h3><p class="armee"><svg aria-hidden="true"><use href="#emb-${f}"/></svg>${c.armee}</p><p>${STYLE[f]}</p><p class="don"><img src="${a.pouvoir}" alt=""><span><b>Pouvoir</b>${c.pouvoir}</span></p>`;
    if (anime) [...fiche.children].forEach((e, i) => e.animate([{ opacity: 0, transform: "translateX(-18px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: i * 55, fill: "backwards", easing: "ease-out" }));
    if (L) semer();
  }
  // Au tout premier clic, les sons se chargent encore : on réessaie un instant, tant que cette armée reste choisie
  let ri = -1e4, essai = 0;
  const saluer = (f, n = 8) => { clearTimeout(essai); if (Sons.jouer({ pacte: "choc.epee", clans: "choc.feu", brumes: "divers.legion", orage: "divers.orage", masques: "divers.rire" }[f])) { if (f === "masques") ri = performance.now(); } else if (n) essai = setTimeout(() => { if (boite.open && boite.querySelector("#a-" + f).checked) saluer(f, n - 1); }, 200); };
  boite.addEventListener("click", ev => { if (ev.target.id === "a-masques" && performance.now() - ri > 1500) saluer("masques"); }); // Lysandre rit à chaque clic, même déjà choisi, sans se couper la parole
  boite.addEventListener("change", ev => { if (ev.target.name === "armee") { choisir(ev.target.value); if (ev.target.value !== "masques") saluer(ev.target.value); } });
  boite.addEventListener("cancel", ev => { if (boite.dataset.mode === "debut") ev.preventDefault(); });
  addEventListener("mouvement", animer); addEventListener("resize", () => { if (boite.open) animer(); });
  graver();
  return {
    brancher(f) { adresses = f; },
    // mode : « debut » (aucune partie), « reprise » (une partie enregistrée attend) ou « jeu » (ouvert pendant une partie)
    ouvrir(mode, f) {
      if (boite.open) return; if (f) document.getElementById("a-" + f).checked = true; boite.dataset.mode = mode; boite.returnValue = ""; const non = document.getElementById("b-annuler"), oui = document.getElementById("b-lancer"), rep = mode === "reprise";
      non.hidden = mode === "debut"; non.textContent = rep ? "Reprendre la partie" : "Retour au jeu"; oui.textContent = rep ? "Nouvelle partie" : "Lancer la partie"; const guide = document.getElementById("b-guide"), neuf = mode === "debut" && !Guide.deja; // première visite : la partie guidée passe devant
      guide.textContent = neuf ? "Première partie guidée" : "Partie guidée"; guide.classList.toggle("fort", neuf); oui.classList.toggle("fort", !rep && !neuf); non.classList.toggle("fort", rep);
      choisir(boite.querySelector("input[name=armee]:checked").value, true); boite.showModal(); boite.scrollTop = 0; (rep ? non : neuf ? guide : oui).focus({ preventScroll: true, focusVisible: false }); animer();
    },
    // L'accueil s'efface en s'approchant du chef, pendant que le jeu démarre dessous
    quitter() {
      if (Mouvement.matches || document.hidden) return; const v = document.createElement("div"); v.className = "scene-accueil adieu"; v.append(...decorum.querySelectorAll(".plan")); armee = null; document.body.append(v); // le décor sera remonté à la prochaine ouverture
      v.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.16)" }], { duration: 620, easing: "ease-in", fill: "forwards" }).onfinish = () => v.remove(); setTimeout(() => v.remove(), 900);
    },
    etat: () => ({ ouvert: boite.open, mode: boite.dataset.mode, armee, tourne, n: P.length, plans: decorum.querySelectorAll(".plan").length }),
  };
})();
