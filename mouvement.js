// Effets et animations : suit le réglage « réduire les animations » de l'appareil, sauf si le joueur a choisi dans le jeu.
const Mouvement = (() => {
  const systeme = matchMedia("(prefers-reduced-motion:reduce)"), CLE = "anokh-effets", CLE_LEGER = "anokh-leger", CLE_AUTO = "anokh-leger-auto"; let choix = null, leger = null, auto = false;
  try { choix = localStorage.getItem(CLE); leger = localStorage.getItem(CLE_LEGER); auto = localStorage.getItem(CLE_AUTO) === "oui"; } catch {}
  const M = {
    get matches() { return choix ? choix === "non" : systeme.matches; }, // vrai : pas d'effets
    get aProposer() { return !choix && systeme.matches; },
    choisir(oui) { choix = oui ? "oui" : "non"; try { localStorage.setItem(CLE, choix); } catch {} poser(); },
  };
  // Effets allégés : au choix du joueur, sinon d'office sur un téléphone modeste, ou dès que le jeu saccade (voir juger)
  const modeste = matchMedia("(pointer:coarse)").matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
  Object.defineProperty(M, "leger", { get: () => leger ? leger === "oui" : modeste || auto });
  M.tactile = matchMedia("(pointer:coarse)").matches;
  M.alleger = oui => { leger = oui ? "oui" : "non"; try { localStorage.setItem(CLE_LEGER, leger); } catch {} poser(); };
  // Les animations de fond donnent ici l'heure de chaque image. Moins de 45 images par seconde pendant deux périodes de 2 s de suite : on allège
  let avant = 0, debut = 0, n = 0, lentes = 0;
  M.juger = t => {
    if (leger || M.leger || M.matches) return; const d = t - avant; if (!d) return; avant = t;
    if (d > 400 || d < 0 || t < 2500) { n = lentes = 0; debut = t; return; } // page cachée, ou encore en chargement
    n++; if (t - debut < 2000) return; const ips = n * 1000 / (t - debut); n = 0; debut = t; lentes = ips < 45 ? lentes + 1 : 0;
    if (lentes === 2) { auto = true; try { localStorage.setItem(CLE_AUTO, "oui"); } catch {} poser(); }
  };
  const poser = () => { document.documentElement.classList.toggle("leger", M.leger); document.documentElement.classList.toggle("calme", M.matches); dispatchEvent(new Event("mouvement")); };
  systeme.addEventListener?.("change", poser); poser();
  return M;
})();
