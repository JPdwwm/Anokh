// Effets et animations : suit le réglage « réduire les animations » de l'appareil, sauf si le joueur a choisi dans le jeu.
const Mouvement = (() => {
  const systeme = matchMedia("(prefers-reduced-motion:reduce)"), CLE = "anokh-effets", CLE_LEGER = "anokh-leger"; let choix = null, leger = null;
  try { choix = localStorage.getItem(CLE); leger = localStorage.getItem(CLE_LEGER); } catch {}
  const M = {
    get matches() { return choix ? choix === "non" : systeme.matches; }, // vrai : pas d'effets
    get aProposer() { return !choix && systeme.matches; },
    choisir(oui) { choix = oui ? "oui" : "non"; try { localStorage.setItem(CLE, choix); } catch {} poser(); },
  };
  // Effets allégés : au choix du joueur, sinon d'office sur un téléphone modeste
  const modeste = matchMedia("(pointer:coarse)").matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
  Object.defineProperty(M, "leger", { get: () => leger ? leger === "oui" : modeste });
  M.alleger = oui => { leger = oui ? "oui" : "non"; try { localStorage.setItem(CLE_LEGER, leger); } catch {} poser(); };
  const poser = () => { document.documentElement.classList.toggle("calme", M.matches); dispatchEvent(new Event("mouvement")); };
  systeme.addEventListener?.("change", poser); poser();
  return M;
})();
