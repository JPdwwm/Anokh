// Toutes les cartes. Pour ajuster l'équilibre, modifier les chiffres ici.
// img: 1 affiche l'illustration à la place de la silhouette. Trois fichiers par carte : images/<identifiant>.jpg
// (entière), images/carte/ (portrait) et images/vignette/ (carré, unités et chefs). Chefs : chef-<armée>.jpg
// Pouvoirs des chefs : images/pouvoir/<armée>.jpg ; arme : symbole qui part du pouvoir vers sa cible
// po : portée, nombre de lignes ennemies occupées que l'unité peut frapper (1 à 3)
// arme : dessin utilisé pour viser et attaquer (symboles arme-* dans index.html)
// releve : Relève, l'unité revient une fois avec 1 PV ; vol : Vol de vie ; jeton : unité invoquée, absente des decks
// elan : Élan, peut se déplacer et attaquer au même tour ; arc : Arc, son attaque touche aussi une voisine de la cible
// glas : Glas, son effet part quand une autre unité de son camp tombe ; tempete : Tempête, son effet compte les ordres, magies et pouvoirs du tour
// rouage : Rouage, son effet part quand l'unité est réparée ; carnage : Carnage, bonus si un ennemi est déjà tombé ce tour-ci
// revelation : Révélation, son effet part quand l'unité attaque masquée
// masque : Masque, l'unité arrive cachée ; l'adversaire ne voit que sa case, et sa première attaque ne subit pas de riposte
// court : résumé de txt pour la carte en main, 38 signes au plus ; txt reste le texte complet, montré au survol et en grand
// legende : la créature traverse l'écran quand la carte est jouée (legende.js)
// cible : "ennemi", "allie" ou "case" (une de vos cases vides)
// type : inf, cav, art, veh (unités) ; ord, log, mag (effets)
const CHEFS = {
  pacte: { armee: "Pacte d'Airain", nom: "Odrane Voss", pouvoir: "Une unité alliée récupère 2 PV", arme: "cle", img: 1 },
  clans: { armee: "Clans de Cendre", nom: "Sarka l'Embrasée", pouvoir: "Une unité alliée gagne +1 attaque pour ce tour", arme: "feu", img: 1 },
  brumes: { armee: "Légion des Brumes", nom: "Morvan le Noyé", pouvoir: "Un Revenant (1 attaque, 1 PV) se lève sur une de vos cases vides", arme: "ame", img: 1 },
  orage: { armee: "Hérauts de l'Orage", nom: "Ylva Haut-Vent", pouvoir: "Un éclair fait 1 dégât à une unité ennemie", arme: "eclair", img: 1 },
  masques: { armee: "Cour des Masques", nom: "Lysandre Mille-Visages", pouvoir: "Masque une unité alliée : cachée, elle attaque sans riposte", arme: "masque", img: 1 },
};
const COUT_POUVOIR = 2, PV_CHEF = 20;
const CARTES = {
  conscrits: { f: "pacte", nom: "Conscrits du Pacte", type: "inf", c: 1, a: 1, pv: 3, po: 1, arme: "lance", img: 1 },
  arquebusiers: { f: "pacte", nom: "Arquebusiers", type: "inf", c: 2, a: 2, pv: 4, po: 2, arme: "balle", img: 1 },
  garde: { f: "pacte", nom: "Garde d'airain", type: "inf", c: 3, a: 2, pv: 7, po: 1, arme: "epee", rouage: 1, txt: "Rouage : +1 attaque pour de bon", court: "Rouage : +1 attaque", img: 1 },
  sapeurs: { f: "pacte", nom: "Sapeurs runiques", type: "inf", c: 3, a: 3, pv: 3, po: 1, arme: "obus", txt: "Arrivée : répare 1 PV à chacune de vos unités voisines", court: "Arrivée : répare les voisines", img: 1 },
  lanciers: { f: "pacte", nom: "Lanciers à vapeur", type: "cav", c: 3, a: 3, pv: 5, po: 2, arme: "lance", img: 1 },
  mortier: { f: "pacte", nom: "Mortier de campagne", type: "art", c: 2, a: 2, pv: 3, po: 3, arme: "obus", img: 1 },
  canon: { f: "pacte", nom: "Canon runique", type: "art", c: 4, a: 5, pv: 4, po: 3, arme: "obus", rouage: 1, txt: "Rouage : 2 dégâts à l'unité ennemie la plus avancée", court: "Rouage : 2 dégâts", img: 1 },
  bombarde: { f: "pacte", nom: "Grande bombarde", type: "art", c: 6, a: 6, pv: 4, po: 3, arme: "obus", img: 1 },
  chariot: { f: "pacte", nom: "Chariot blindé", type: "veh", c: 3, a: 3, pv: 5, po: 1, arme: "obus", blindage: 1, txt: "Blindage", img: 1 },
  marcheur: { f: "pacte", nom: "Marcheur de siège", type: "veh", c: 5, a: 5, pv: 6, po: 2, arme: "obus", rouage: 1, txt: "Rouage : s'il a déjà attaqué, il peut attaquer encore", court: "Rouage : attaque encore", img: 1 },
  colosse: { f: "pacte", nom: "Colosse d'airain", type: "veh", c: 8, a: 8, pv: 8, po: 1, arme: "epee", blindage: 1, legende: 1, rouage: 1, txt: "Blindage. Rouage : 1 dégât à chaque unité ennemie", court: "Blindage. Rouage : 1 dégât à tous", img: 1 },
  ligne: { f: "pacte", nom: "Ligne de fer", type: "ord", c: 2, txt: "Vos unités subissent 1 dégât de moins à chaque coup jusqu'à votre prochain tour", court: "Vos unités : −1 dégât par coup", img: 1 },
  reparations: { f: "pacte", nom: "Réparations", type: "ord", c: 2, cible: "allie", txt: "Une unité alliée récupère 4 PV, ou tous ses PV si c'est un véhicule", court: "+4 PV, ou tous pour un véhicule", img: 1 },
  convoi: { f: "pacte", nom: "Convoi", type: "ord", c: 3, txt: "Piochez 2 cartes", img: 1 },
  barrage: { f: "pacte", nom: "Tir de barrage", type: "ord", c: 4, txt: "2 dégâts à chaque unité ennemie", court: "2 dégâts à tous les ennemis", img: 1 },
  train: { f: "pacte", nom: "Train de ravitaillement", type: "log", c: 2, txt: "Vous recevez 1 ravitaillement de plus à chaque tour", court: "+1 ravitaillement par tour", img: 1 },
  atelier: { f: "pacte", nom: "Atelier de campagne", type: "log", c: 2, txt: "Au début de votre tour, l'unité alliée la plus abîmée récupère 2 PV", court: "Répare 2 PV par tour", img: 1 },
  depot: { f: "pacte", nom: "Dépôt de munitions", type: "log", c: 2, txt: "Votre artillerie gagne +1 attaque", court: "Artillerie : +1 attaque", img: 1 },

  pillards: { f: "clans", nom: "Pillards", type: "inf", c: 1, a: 2, pv: 1, po: 1, arme: "epee", img: 1 },
  guerriers: { f: "clans", nom: "Guerriers des dunes", type: "inf", c: 2, a: 3, pv: 2, po: 1, arme: "lance", img: 1 },
  braises: { f: "clans", nom: "Porte-braises", type: "inf", c: 2, a: 2, pv: 2, po: 1, arme: "feu", txt: "Détruite : 2 dégâts à l'unité ennemie la plus avancée", court: "Détruite : 2 dégâts", img: 1 },
  berserkers: { f: "clans", nom: "Berserkers", type: "inf", c: 4, a: 4, pv: 3, po: 1, arme: "hache", txt: "Chaque fois qu'ils détruisent leur cible, ils peuvent attaquer encore", court: "Cible détruite : attaquent encore", img: 1 },
  loups: { f: "clans", nom: "Éclaireurs sur loups", type: "cav", c: 2, a: 2, pv: 2, po: 1, arme: "fleche", charge: 1, txt: "Charge", img: 1 },
  cavaliers: { f: "clans", nom: "Cavaliers de cendre", type: "cav", c: 3, a: 3, pv: 2, po: 2, arme: "lance", carnage: 1, txt: "Carnage : ils ont Charge et peuvent agir aussitôt", court: "Carnage : Charge", img: 1 },
  meute: { f: "clans", nom: "Meute hurlante", type: "cav", c: 4, a: 3, pv: 5, po: 1, arme: "griffe", txt: "+1 attaque pour chaque autre cavalerie alliée", court: "+1 attaque par autre cavalerie", img: 1 },
  wyvernes: { f: "clans", nom: "Dresseurs de wyvernes", type: "cav", c: 6, a: 5, pv: 3, po: 3, arme: "feu", charge: 1, txt: "Charge", img: 1 },
  catapulte: { f: "clans", nom: "Catapulte d'os", type: "art", c: 3, a: 3, pv: 2, po: 3, arme: "feu", img: 1 },
  mammouth: { f: "clans", nom: "Mammouth de guerre", type: "veh", c: 5, a: 4, pv: 6, po: 1, arme: "griffe", carnage: 1, txt: "Carnage : il coûte 2 de moins", court: "Carnage : coût −2", img: 1 },
  dragon: { f: "clans", nom: "Dragon des cendres", type: "veh", c: 8, a: 8, pv: 7, po: 3, arme: "feu", txt: "Arrivée : 2 dégâts à chaque unité ennemie", court: "Arrivée : 2 dégâts à tous", legende: 1, img: 1 },
  butin: { f: "clans", nom: "Butin", type: "ord", c: 1, carnage: 1, txt: "Carnage : piochez 2 cartes", court: "Carnage : piochez 2", img: 1 },
  cri: { f: "clans", nom: "Cri de guerre", type: "ord", c: 2, carnage: 1, txt: "Vos unités gagnent +1 attaque pour ce tour. Carnage : +2 au lieu de +1", court: "+1 attaque. Carnage : +2", img: 1 },
  embuscade: { f: "clans", nom: "Embuscade", type: "ord", c: 3, cible: "ennemi", txt: "4 dégâts à une unité ennemie", court: "4 dégâts", img: 1 },
  assaut: { f: "clans", nom: "Second assaut", type: "ord", c: 3, cible: "allie", txt: "Une unité alliée qui a déjà attaqué peut attaquer une fois de plus", court: "Une unité attaque encore", img: 1 },
  offrande: { f: "clans", nom: "Offrande de sang", type: "mag", c: 0, txt: "Votre chef perd 2 PV et vous gagnez 2 ravitaillements pour ce tour", court: "−2 PV au chef, +2 ravitaillements", img: 1 },
  esprit: { f: "clans", nom: "Esprit du loup", type: "mag", c: 2, cible: "allie", txt: "Une unité alliée gagne +1 attaque et +2 PV", court: "+1 attaque et +2 PV", img: 1 },
  pluie: { f: "clans", nom: "Pluie de cendres", type: "mag", c: 3, txt: "1 dégât à chaque unité ennemie, et l'adversaire a 1 ravitaillement de moins à son prochain tour", court: "1 dégât à tous, −1 ravitaillement", img: 1 },

  squelettes: { f: "brumes", nom: "Squelettes", type: "inf", c: 1, a: 1, pv: 1, po: 1, arme: "epee", releve: 1, txt: "Relève", img: 1 },
  goules: { f: "brumes", nom: "Goules affamées", type: "inf", c: 2, a: 2, pv: 3, po: 1, arme: "griffe", vol: 1, glas: 1, txt: "Vol de vie. Glas : +1 attaque pour de bon", court: "Vol de vie. Glas : +1 attaque", img: 1 },
  archers: { f: "brumes", nom: "Archers d'outre-tombe", type: "inf", c: 2, a: 2, pv: 4, po: 2, arme: "fleche", glas: 1, txt: "Glas : ils peuvent attaquer encore, une fois par tour", court: "Glas : attaquent encore", img: 1 },
  gardiens: { f: "brumes", nom: "Gardiens du tombeau", type: "inf", c: 3, a: 2, pv: 4, po: 1, arme: "lance", releve: 1, txt: "Relève", img: 1 },
  necromants: { f: "brumes", nom: "Nécromants", type: "inf", c: 4, a: 3, pv: 3, po: 2, arme: "ame", txt: "Arrivée : reprenez votre dernière unité détruite en main", court: "Arrivée : reprend votre dernier mort", img: 1 },
  spectres: { f: "brumes", nom: "Cavaliers spectraux", type: "cav", c: 3, a: 3, pv: 3, po: 2, arme: "lance", vol: 1, txt: "Vol de vie", img: 1 },
  sanstete: { f: "brumes", nom: "Chevaliers sans tête", type: "cav", c: 5, a: 4, pv: 4, po: 2, arme: "hache", releve: 1, txt: "Relève", img: 1 },
  lanterne: { f: "brumes", nom: "Lanterne des naufrageurs", type: "art", c: 3, a: 3, pv: 4, po: 3, arme: "ame", glas: 1, txt: "Glas : 1 dégât à l'unité ennemie la plus avancée", court: "Glas : 1 dégât", img: 1 },
  epaves: { f: "brumes", nom: "Canons engloutis", type: "art", c: 5, a: 4, pv: 5, po: 3, arme: "obus", txt: "Arrivée : engloutit vos Revenants ; chacun fait 2 dégâts à l'unité ennemie la plus avancée", court: "Arrivée : 2 dégâts par Revenant", img: 1 },
  charrette: { f: "brumes", nom: "Charrette des morts", type: "veh", c: 4, a: 3, pv: 6, po: 1, arme: "griffe", txt: "+1 attaque pour 2 unités dans votre cimetière", court: "+1 attaque pour 2 morts", img: 1 },
  vaisseau: { f: "brumes", nom: "Vaisseau fantôme", type: "veh", c: 8, a: 6, pv: 8, po: 2, arme: "obus", txt: "Arrivée : vos 2 dernières unités détruites reviennent avec 1 PV", court: "Arrivée : rappelle 2 morts", legende: 1, img: 1 },
  moisson: { f: "brumes", nom: "Moisson", type: "ord", c: 1, cible: "allie", txt: "Détruisez une de vos unités, puis piochez 2 cartes", court: "Sacrifiez une unité, piochez 2", img: 1 },
  brouillard: { f: "brumes", nom: "Brume épaisse", type: "ord", c: 2, txt: "Unités ennemies : −1 attaque et portée 1 jusqu'à votre prochain tour", court: "Ennemis : −1 attaque, portée 1", img: 1 },
  maree: { f: "brumes", nom: "Marée des noyés", type: "ord", c: 2, txt: "2 Revenants (1 attaque, 1 PV) se lèvent, au front d'abord", court: "2 Revenants se lèvent", img: 1 },
  levee: { f: "brumes", nom: "Levée des morts", type: "mag", c: 3, cible: "case", txt: "Votre dernière unité détruite revient avec la moitié de ses PV", court: "Votre dernier mort revient", img: 1 },
  drain: { f: "brumes", nom: "Drain de vie", type: "mag", c: 3, cible: "ennemi", txt: "3 dégâts à une unité ennemie, et votre chef récupère 3 PV", court: "3 dégâts, +3 PV au chef", img: 1 },
  malediction: { f: "brumes", nom: "Malédiction", type: "mag", c: 2, cible: "ennemi", txt: "Une unité ennemie perd 1 PV et 2 attaque pour de bon", court: "−1 PV et −2 attaque", img: 1 },
  serment: { f: "brumes", nom: "Serment d'outre-tombe", type: "mag", c: 2, cible: "allie", txt: "Une unité alliée gagne +1 attaque et Relève", court: "+1 attaque et Relève", img: 1 },
  revenant: { f: "brumes", nom: "Revenant", type: "inf", c: 0, a: 1, pv: 1, po: 1, arme: "griffe", jeton: 1, img: "maree" },

  novices: { f: "orage", nom: "Novices de l'averse", type: "inf", c: 1, a: 1, pv: 2, po: 2, arme: "eclair", tempete: 1, txt: "Tempête : +1 attaque pour ce tour", court: "Tempête : +1 attaque", img: 1 },
  foudriers: { f: "orage", nom: "Lanceuses d'éclairs", type: "inf", c: 2, a: 2, pv: 2, po: 2, arme: "eclair", arc: 1, txt: "Arc", img: 1 },
  paratonnerres: { f: "orage", nom: "Garde-tonnerre", type: "inf", c: 3, a: 2, pv: 6, po: 1, arme: "lance", img: 1 },
  lames: { f: "orage", nom: "Lames du vent", type: "inf", c: 3, a: 3, pv: 3, po: 1, arme: "epee", elan: 1, txt: "Élan", img: 1 },
  faucons: { f: "orage", nom: "Éclaireuses ailées", type: "cav", c: 2, a: 2, pv: 2, po: 1, arme: "fleche", elan: 1, txt: "Élan", img: 1 },
  nuees: { f: "orage", nom: "Cavalières des nuées", type: "cav", c: 4, a: 3, pv: 3, po: 2, arme: "lance", elan: 1, txt: "Élan", img: 1 },
  griffons: { f: "orage", nom: "Griffons d'orage", type: "cav", c: 6, a: 4, pv: 3, po: 2, arme: "eclair", arc: 1, charge: 1, tempete: 1, txt: "Charge. Arc. Tempête : ils coûtent 1 de moins", court: "Charge. Arc. Tempête : coût −1", img: 1 },
  baliste: { f: "orage", nom: "Baliste à foudre", type: "art", c: 3, a: 3, pv: 3, po: 3, arme: "eclair", img: 1 },
  carillon: { f: "orage", nom: "Carillon des tempêtes", type: "art", c: 5, a: 4, pv: 4, po: 3, arme: "eclair", arc: 1, tempete: 1, txt: "Arc. Tempête : 1 dégât à l'unité ennemie qui a le moins de PV", court: "Arc. Tempête : 1 dégât", img: 1 },
  nef: { f: "orage", nom: "Nef des vents", type: "veh", c: 5, a: 4, pv: 5, po: 2, arme: "obus", elan: 1, txt: "Élan", img: 1 },
  leviathan: { f: "orage", nom: "Léviathan des cieux", type: "veh", c: 8, a: 5, pv: 7, po: 3, arme: "eclair", cible: "ennemi", txt: "Arrivée : 3 dégâts à une unité, puis 2 et 1 en chaîne", court: "Arrivée : 3, 2 puis 1 dégâts", legende: 1, img: 1 },
  bourrasque: { f: "orage", nom: "Bourrasque", type: "ord", c: 1, cible: "ennemi", txt: "Une unité ennemie recule d'une ligne, ou échange sa place avec celle de derrière", court: "Recule un ennemi d'une ligne", img: 1 },
  vent: { f: "orage", nom: "Vent porteur", type: "ord", c: 1, txt: "Vos unités gagnent Élan pour ce tour, et vous piochez 1 carte", court: "Élan pour tous, piochez 1", img: 1 },
  nuages: { f: "orage", nom: "Lire les nuages", type: "ord", c: 3, txt: "Piochez 2 cartes ; le pouvoir de votre chef redevient disponible", court: "Piochez 2, pouvoir relancé", img: 1 },
  cyclone: { f: "orage", nom: "Œil du cyclone", type: "log", c: 2, txt: "Au début de votre tour, 1 dégât à l'unité ennemie qui a le moins de PV", court: "1 dégât au plus faible par tour", img: 1 },
  eclair: { f: "orage", nom: "Éclair", type: "mag", c: 2, cible: "ennemi", tempete: 1, txt: "2 dégâts à une unité ennemie. Tempête : 1 dégât de plus", court: "2 dégâts. Tempête : +1 dégât", img: 1 },
  chaine: { f: "orage", nom: "Foudre en chaîne", type: "mag", c: 4, cible: "ennemi", tempete: 1, txt: "3 dégâts à une unité ennemie, puis 2 à une voisine et 1 à la suivante. Tempête : 1 dégât à une voisine de plus", court: "3, 2, 1 dégâts. Tempête : +1 cible", img: 1 },
  surcharge: { f: "orage", nom: "Surcharge", type: "mag", c: 2, cible: "allie", txt: "Une unité alliée gagne +1 attaque et Arc", court: "+1 attaque et Arc", img: 1 },

  mimes: { f: "masques", nom: "Mimes du parvis", type: "inf", c: 1, a: 1, pv: 2, po: 1, arme: "epee", masque: 1, txt: "Masque", img: 1 },
  spadassins: { f: "masques", nom: "Spadassins", type: "inf", c: 2, a: 2, pv: 3, po: 1, arme: "epee", masque: 1, revelation: 1, txt: "Masque. Révélation : +2 attaque pour ce coup", court: "Masque. Révélation : +2 attaque", img: 1 },
  espionnes: { f: "masques", nom: "Espionnes de cour", type: "inf", c: 3, a: 2, pv: 3, po: 1, arme: "epee", txt: "Arrivée : copiez une carte de la main adverse, au hasard", court: "Arrivée : copie une carte", img: 1 },
  hallebardiers: { f: "masques", nom: "Gardes du palais", type: "inf", c: 3, a: 3, pv: 5, po: 1, arme: "lance", img: 1 },
  assassins: { f: "masques", nom: "Assassins au stylet", type: "inf", c: 4, a: 4, pv: 2, po: 3, arme: "epee", masque: 1, revelation: 1, txt: "Masque. Révélation : s'ils détruisent leur cible, ils remettent leur masque", court: "Masque. Révélation : remasqués", img: 1 },
  courriers: { f: "masques", nom: "Courriers de minuit", type: "cav", c: 2, a: 2, pv: 2, po: 2, arme: "fleche", masque: 1, revelation: 1, txt: "Masque. Révélation : piochez 1 carte", court: "Masque. Révélation : piochez 1", img: 1 },
  arlequins: { f: "masques", nom: "Arlequins montés", type: "cav", c: 3, a: 3, pv: 4, po: 1, arme: "lance", masque: 1, revelation: 1, txt: "Masque. Révélation : vos unités voisines mettent un masque", court: "Masque. Révélation : +masques", img: 1 },
  jumeaux: { f: "masques", nom: "Cavaliers jumeaux", type: "cav", c: 5, a: 3, pv: 3, po: 2, arme: "lance", masque: 1, txt: "Masque. Arrivée : son Reflet apparaît", court: "Masque. Arrivée : un Reflet", img: 1 },
  feux: { f: "masques", nom: "Mortier à feux d'artifice", type: "art", c: 3, a: 3, pv: 3, po: 3, arme: "feu", img: 1 },
  orgue: { f: "masques", nom: "Orgue de barbarie", type: "art", c: 5, a: 5, pv: 4, po: 3, arme: "obus", txt: "Arrivée : vos unités voisines mettent un masque", court: "Arrivée : masque les voisines", img: 1 },
  carrosse: { f: "masques", nom: "Carrosse noir", type: "veh", c: 4, a: 3, pv: 5, po: 1, arme: "epee", txt: "Détruit : des Mimes masqués en sortent", court: "Détruit : libère des Mimes", img: 1 },
  marionnette: { f: "masques", nom: "Grande Marionnette", type: "veh", c: 8, a: 5, pv: 6, po: 2, arme: "griffe", cible: "ennemi", txt: "Arrivée : le Reflet d'une unité ennemie rejoint votre camp", court: "Arrivée : Reflet d'un ennemi", legende: 1, img: 1 },
  fauxordres: { f: "masques", nom: "Faux ordres", type: "ord", c: 2, cible: "ennemi", txt: "Une unité ennemie change de couloir et ne fera rien à son prochain tour", court: "Déplace et bloque un ennemi", img: 1 },
  larcin: { f: "masques", nom: "Vol à la tire", type: "ord", c: 2, txt: "Volez une carte de la main adverse, au hasard", court: "Volez une carte adverse", img: 1 },
  bal: { f: "masques", nom: "Bal masqué", type: "ord", c: 4, txt: "Toutes vos unités mettent un masque", court: "Masque toutes vos unités", img: 1 },
  loge: { f: "masques", nom: "Loge secrète", type: "log", c: 3, txt: "Au début de votre tour, votre unité la plus forte met un masque", court: "Masque une unité par tour", img: 1 },
  miroirs: { f: "masques", nom: "Jeu de miroirs", type: "mag", c: 2, cible: "allie", txt: "Un Reflet d'une unité alliée apparaît. Les deux se masquent et se mélangent", court: "Un Reflet, puis deux masques", img: 1 },
  baiser: { f: "masques", nom: "Baiser empoisonné", type: "mag", c: 3, cible: "ennemi", txt: "3 dégâts à une unité ennemie, ou 5 si vous avez une unité masquée", court: "3 dégâts, 5 avec un masque", img: 1 },

  // Mercenaires : neutres, jouables dans toutes les armées, absents des decks d'origine
  chiens: { f: "mercenaires", nom: "Chiens de guerre", type: "cav", c: 1, a: 1, pv: 2, po: 1, arme: "griffe", img: 1 },
  vivandiere: { f: "mercenaires", nom: "Vivandière", type: "inf", c: 2, a: 1, pv: 3, po: 1, arme: "epee", txt: "Arrivée : piochez 1 carte", img: 1 },
  rebouteuse: { f: "mercenaires", nom: "Rebouteuse", type: "inf", c: 3, a: 2, pv: 4, po: 1, arme: "epee", txt: "Arrivée : votre unité la plus abîmée récupère 3 PV", court: "Arrivée : répare 3 PV", img: 1 },
  primes: { f: "mercenaires", nom: "Chasseurs de primes", type: "inf", c: 3, a: 3, pv: 4, po: 2, arme: "fleche", txt: "Chaque fois qu'ils détruisent leur cible, piochez 1 carte", court: "Cible détruite : piochez 1", img: 1 },
  francs: { f: "mercenaires", nom: "Francs-cavaliers", type: "cav", c: 4, a: 3, pv: 2, po: 1, arme: "lance", charge: 1, txt: "Charge", img: 1 },
  contrebande: { f: "mercenaires", nom: "Canon de contrebande", type: "art", c: 4, a: 3, pv: 3, po: 2, arme: "obus", txt: "Arrivée : 1 dégât à l'unité ennemie la plus avancée", court: "Arrivée : 1 dégât", img: 1 },
  roulotte: { f: "mercenaires", nom: "Roulotte blindée", type: "veh", c: 4, a: 2, pv: 6, po: 1, arme: "obus", blindage: 1, txt: "Blindage", img: 1 },
  ogre: { f: "mercenaires", nom: "Ogre à gages", type: "inf", c: 5, a: 5, pv: 6, po: 1, arme: "hache", img: 1 },
  contrat: { f: "mercenaires", nom: "Contrat de sang", type: "ord", c: 2, txt: "Votre chef perd 1 PV et vous piochez 2 cartes", court: "−1 PV au chef, piochez 2", img: 1 },
  coffre: { f: "mercenaires", nom: "Coffre de guerre", type: "log", c: 2, txt: "Au début de votre tour, si vous avez 2 cartes en main ou moins, piochez 1 carte de plus", court: "Main presque vide : +1 carte", img: 1 },
};
