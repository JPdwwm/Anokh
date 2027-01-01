// Mes decks : 30 cartes de l'armée et des mercenaires, 2 exemplaires au plus de chacune. Enregistrés sur l'appareil à chaque changement.
// Un deck incomplet reste enregistré, mais la partie se joue alors avec le deck d'origine.
const Decks = (() => {
  const CLE = "anokh-decks", TAILLE = 30, MAX = 2, $ = i => document.getElementById(i), boite = $("d-decks");
  let armee = "pacte", faire = null, confirme = false; // faire : ce que jeu.js prête (dessin d'une carte, agrandissement)
  const jouable = (f, id) => Object.hasOwn(CARTES, id) && !CARTES[id].jeton && (CARTES[id].f === f || CARTES[id].f === "mercenaires");
  // Ce que l'appareil a gardé peut dater d'une autre version : on écarte ce qui n'existe plus
  function nettoyer(d) {
    if (!d || !CHEFS[d.f] || !Array.isArray(d.cartes)) return null;
    const n = {}; return { id: String(d.id), f: d.f, nom: String(d.nom || "Mon deck").slice(0, 24), cartes: d.cartes.filter(c => jouable(d.f, c) && (n[c] = (n[c] || 0) + 1) <= MAX).slice(0, TAILLE) };
  }
  let etat = { decks: [], choix: {} };
  try { const e = JSON.parse(localStorage.getItem(CLE)); if (e) etat = { decks: (e.decks || []).map(nettoyer).filter(Boolean), choix: e.choix || {} }; } catch {}
  let garde = true; const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); garde = true; } catch { garde = false; } };
  const de = f => etat.decks.filter(d => d.f === f), choisi = f => de(f).find(d => d.id === etat.choix[f]), combien = (d, id) => d.cartes.filter(c => c === id).length, plein = d => d.cartes.length === TAILLE;
  const origine = f => Object.keys(CARTES).filter(k => CARTES[k].f === f && !CARTES[k].jeton), echapper = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const parCout = l => l.sort((a, b) => CARTES[a].c - CARTES[b].c || CARTES[a].nom.localeCompare(CARTES[b].nom));

  // Le bouton de l'accueil, qui dit avec quel deck on va jouer
  function dire(f = armee) {
    armee = f; const d = choisi(f), b = $("b-decks");
    b.innerHTML = `<span>Deck</span><b>${d ? echapper(d.nom) : "Deck d'origine"}</b><small>${d ? plein(d) ? `${TAILLE} cartes` : `${d.cartes.length}/${TAILLE}, pas encore jouable` : `${origine(f).length * 2} cartes`}</small><em>Mes decks</em>`; b.classList.toggle("incomplet", !!d && !plein(d));
  }
  const pas = (d, id) => { const n = combien(d, id); return `<div class="pas" data-id="${id}"><button type="button" data-v="-1" aria-label="Retirer ${CARTES[id].nom}" ${n ? "" : "disabled"}>−</button><output aria-label="${n} sur ${MAX}">${n}<small>/${MAX}</small></output><button type="button" data-v="1" aria-label="Ajouter ${CARTES[id].nom}" ${n < MAX && !plein(d) ? "" : "disabled"}>+</button></div>`; };
  function bilan(d) {
    const l = d.cartes, cout = Array(9).fill(0); l.forEach(c => cout[Math.min(8, CARTES[c].c)]++); const haut = Math.max(4, ...cout), u = l.filter(c => "a" in CARTES[c]).length, m = l.filter(c => CARTES[c].f === "mercenaires").length;
    return `<p class="compte ${plein(d) ? "plein" : ""}" role="status"><b>${l.length}<small>/${TAILLE}</small></b><span>${plein(d) ? "Deck prêt à jouer" : `Encore ${TAILLE - l.length} carte${TAILLE - l.length > 1 ? "s" : ""}`}<small>${u} unité${u > 1 ? "s" : ""}, ${l.length - u} effet${l.length - u > 1 ? "s" : ""}${m ? `, dont ${m} mercenaire${m > 1 ? "s" : ""}` : ""}</small></span></p>
      <div class="courbe" role="img" aria-label="Cartes par coût : ${cout.map((n, i) => n ? `${n} à ${i}` : "").filter(Boolean).join(", ") || "aucune"}">${cout.map((n, i) => `<span><i style="height:${n / haut * 100}%"></i><b>${i}</b></span>`).join("")}</div>`;
  }
  function dessiner() {
    const d = choisi(armee), onglet = (x, id, nom, n) => `<button type="button" role="radio" aria-checked="${x}" data-deck="${id}"><b>${nom}</b><small>${n}</small></button>`; confirme = false;
    boite.className = armee; $("titre-decks").innerHTML = `Mes decks<small>${CHEFS[armee].armee}</small>`;
    $("liste-decks").innerHTML = onglet(!d, "", "Deck d'origine", `${origine(armee).length * 2} cartes`) + de(armee).map(x => onglet(x === d, x.id, echapper(x.nom), `${x.cartes.length}/${TAILLE}`)).join("") + `<button type="button" id="b-nouveau-deck">+ Nouveau deck</button>`;
    $("outils-deck").innerHTML = d ? `<label for="nom-deck">Nom<input id="nom-deck" maxlength="24" autocomplete="off" value="${echapper(d.nom)}"></label><button type="button" id="b-completer" ${plein(d) ? "disabled" : ""}>Compléter pour moi</button><button type="button" id="b-supprimer-deck">Supprimer</button>` : `<p>Toutes les cartes de l'armée, en 2 exemplaires. Créez un nouveau deck pour choisir vos cartes et recruter des mercenaires.</p>`;
    $("bilan-deck").innerHTML = (d ? bilan(d) : "") + (garde ? "" : `<p class="souci">Votre navigateur refuse d'enregistrer : ce deck sera perdu en fermant la page.</p>`);
    const rayon = (titre, ids, aide = "") => `<section><h3>${titre}</h3>${aide}<div class="rayon">${parCout(ids).map(id => `<div class="article ${d && !combien(d, id) ? "absent" : ""}" data-article="${id}">${faire.carte(id)}${d ? pas(d, id) : `<p class="pas fixe">×2</p>`}</div>`).join("")}</div></section>`;
    $("cartes-deck").innerHTML = rayon(CHEFS[armee].armee, origine(armee)) + (d ? rayon("Mercenaires", origine("mercenaires"), "<p>Ils se battent pour toutes les armées.</p>") : "");
  }
  // Ajouter ou retirer ne redessine que les compteurs : la page ne saute pas et le doigt garde son bouton
  function maj(d) {
    sauver(); $("bilan-deck").innerHTML = bilan(d); $("b-completer").disabled = plein(d); boite.querySelector('#liste-decks [aria-checked="true"] small').textContent = `${d.cartes.length}/${TAILLE}`;
    const actif = document.activeElement?.closest?.(".pas"), v = document.activeElement?.dataset?.v;
    boite.querySelectorAll("[data-article]").forEach(a => { const id = a.dataset.article; a.classList.toggle("absent", !combien(d, id)); a.querySelector(".pas").outerHTML = pas(d, id); });
    if (actif) { const p = boite.querySelector(`.pas[data-id="${actif.dataset.id}"]`); (p.querySelector(`[data-v="${v}"]:enabled`) || p.querySelector("button:enabled"))?.focus({ preventScroll: true }); }
  }
  // Complète avec des cartes de l'armée : une de chaque d'abord, et peu de cartes chères tant qu'il y a le choix
  function completer(d) {
    const l = origine(armee).map(id => [Math.random(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (const cheres of [4, 99]) for (const n of [1, 2]) for (const id of l) if (!plein(d) && combien(d, id) < n && (CARTES[id].c < 6 || d.cartes.filter(c => CARTES[c].c >= 6).length < cheres)) d.cartes.push(id);
  }
  boite.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return; const d = choisi(armee);
    if (b.id !== "b-supprimer-deck" && confirme) { confirme = false; const x = $("b-supprimer-deck"); if (x) x.textContent = "Supprimer"; }
    if (b.dataset.v && d) { const id = b.closest(".pas").dataset.id; if (+b.dataset.v > 0) { if (!plein(d) && combien(d, id) < MAX) d.cartes.push(id); } else { const i = d.cartes.lastIndexOf(id); if (i >= 0) d.cartes.splice(i, 1); } return maj(d); }
    if (b.dataset.deck !== undefined) { etat.choix[armee] = b.dataset.deck; sauver(); dessiner(); return boite.querySelector('#liste-decks [aria-checked="true"]').focus(); }
    if (b.id === "b-nouveau-deck") { let n = 1; while (de(armee).some(x => x.nom === `Mon deck ${n}`)) n++; const x = { id: Date.now().toString(36) + n, f: armee, nom: `Mon deck ${n}`, cartes: [] }; etat.decks.push(x); etat.choix[armee] = x.id; sauver(); dessiner(); return boite.querySelector('#liste-decks [aria-checked="true"]').focus(); }
    if (b.id === "b-completer") { completer(d); return maj(d); }
    if (b.id === "b-supprimer-deck") { if (!confirme) { confirme = true; b.textContent = "Supprimer pour de bon ?"; return; } etat.decks = etat.decks.filter(x => x !== d); delete etat.choix[armee]; sauver(); dessiner(); return boite.querySelector('#liste-decks [aria-checked="true"]').focus(); }
    if (b.matches(".carte")) faire.agrandir(b.dataset.id);
  });
  boite.addEventListener("input", ev => { if (ev.target.id !== "nom-deck") return; const d = choisi(armee); d.nom = ev.target.value.trim() || "Mon deck"; sauver(); boite.querySelector('#liste-decks [aria-checked="true"] b').textContent = d.nom; });
  boite.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.id === "nom-deck") { ev.preventDefault(); ev.target.blur(); } }); // Entrée valide le nom, sans fermer l'écran
  boite.addEventListener("close", () => { dire(); $("cartes-deck").innerHTML = ""; });
  $("b-decks").addEventListener("click", () => { dessiner(); boite.showModal(); boite.scrollTop = 0; });
  return {
    brancher(x) { faire = x; }, dire, ouvert: () => boite.open,
    // Les cartes avec lesquelles jouer, ou rien pour le deck d'origine
    pour(f) { const d = choisi(f); return d && plein(d) ? { nom: d.nom, cartes: d.cartes.slice() } : null; },
  };
})();
