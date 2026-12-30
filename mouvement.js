// Effets et animations : suit le réglage « réduire les animations » de l'appareil, sauf si le joueur a choisi dans le jeu.
const Mouvement = (() => {
  const systeme = matchMedia("(prefers-reduced-motion:reduce)"), CLE = "anokh-effets"; let choix = null;
  try { choix = localStorage.getItem(CLE); } catch {}
  const M = {
    get matches() { return choix ? choix === "non" : systeme.matches; }, // vrai : pas d'effets
    get aProposer() { return !choix && systeme.matches; },
    choisir(oui) { choix = oui ? "oui" : "non"; try { localStorage.setItem(CLE, choix); } catch {} poser(); },
  };
  const poser = () => { document.documentElement.classList.toggle("calme", M.matches); dispatchEvent(new Event("mouvement")); };
  systeme.addEventListener?.("change", poser); poser();
  return M;
})();
