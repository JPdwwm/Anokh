// Bruitages enregistrés (sons-data.js) et musiques (musique-<nom>.js). Sources et licences : son-src/SOURCES.md.
// Si un fichier manque ou n'est pas encore prêt, le navigateur fabrique lui-même un son de remplacement.
// Le contexte audio ne démarre qu'au premier geste du joueur, comme l'exigent les navigateurs.
const Sons = (() => {
  const CLE = "chefs-de-guerre-son", vol = { musique: 45, effets: 70 };
  try { Object.assign(vol, JSON.parse(localStorage.getItem(CLE))); } catch {}
  let ctx = null, bus = null;
  const h = (a, b) => a + Math.random() * (b - a);

  // --- Boîte à outils : A = { c: contexte, s: sortie, n: bruit blanc } ---
  function atelier(c, sortie) {
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return { c, s: sortie, n };
  }
  function salle(c, duree) { // réverbération
    const b = c.createBuffer(2, c.sampleRate * duree, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < d.length; i++) { y += ((Math.random() * 2 - 1) - y) * .35; d[i] = y * Math.pow(1 - i / d.length, 3); } }
    const r = c.createConvolver(); r.buffer = b; return r;
  }
  function enveloppe(A, t, dur, g, a) { const v = A.c.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0008, t + Math.max(dur, a + .01)); v.connect(A.s); return v; }
  function bruit(A, t, dur, { type = "bandpass", f = 800, f2 = f, q = 1, g = .5, a = .004 }) {
    const s = A.c.createBufferSource(), x = A.c.createBiquadFilter(); s.buffer = A.n; s.loop = true;
    x.type = type; x.Q.value = q; x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(x).connect(enveloppe(A, t, dur, g, a)); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  function ton(A, t, dur, { type = "sine", f = 200, f2 = f, g = .4, a = .004, vib = 0, vf = 6, coupe = 0 }) {
    const o = A.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    if (vib) { const l = A.c.createOscillator(), p = A.c.createGain(); l.frequency.value = vf; p.gain.value = f * vib; l.connect(p).connect(o.frequency); l.start(t); l.stop(t + dur); }
    let d = o; if (coupe) { const x = A.c.createBiquadFilter(); x.type = "lowpass"; x.frequency.value = coupe; d = o.connect(x); }
    d.connect(enveloppe(A, t, dur, g, a)); o.start(t); o.stop(t + dur + .02);
  }
  // Gorge : dents de scie filtrées par trois formants. courbe = [[instant de 0 à 1, hauteur], ...]
  function gorge(A, t, dur, { courbe, formants = [500, 1100, 2400], g = .5, a = .05, souffle = .1, rauque = 0 }) {
    const v = enveloppe(A, t, dur, g, a), e = A.c.createGain(); v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setValueAtTime(g, t + dur * .6); v.gain.exponentialRampToValueAtTime(.0008, t + dur);
    formants.forEach((f, i) => { const x = A.c.createBiquadFilter(), p = A.c.createGain(); x.type = "bandpass"; x.frequency.value = f; x.Q.value = 5; p.gain.value = [1.4, .9, .5][i]; e.connect(x).connect(p).connect(v); });
    for (const de of [-9, 7]) { const o = A.c.createOscillator(); o.type = "sawtooth"; o.detune.value = de; courbe.forEach(([k, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f, t + k * dur) : o.frequency.setValueAtTime(f, t));
      if (rauque) { const l = A.c.createOscillator(), p = A.c.createGain(); l.type = "square"; l.frequency.value = h(24, 34); p.gain.value = courbe[0][1] * rauque; l.connect(p).connect(o.frequency); l.start(t); l.stop(t + dur); }
      o.connect(e); o.start(t); o.stop(t + dur + .02); }
    if (souffle) bruit(A, t, dur, { f: formants[1], f2: formants[0], q: .8, g: g * souffle, a });
  }
  const metal = (A, t, f, dur, g) => [1, 1.51, 2.27, 2.93, 4.18, 5.4].forEach((r, i) => ton(A, t, dur * (1 - i * .12), { type: i % 2 ? "triangle" : "sine", f: f * r * h(.99, 1.01), g: g / (1 + i * .5), a: .001 }));
  const peau = (A, t, f, g, dur = .5) => { ton(A, t, dur, { f: f * 1.9, f2: f, g, a: .002 }); bruit(A, t, .07, { type: "lowpass", f: 1400, f2: 300, g: g * .6, a: .001 }); };
  const boum = (A, t, g, k = 1) => { ton(A, t, .55 * k, { f: 130, f2: 32, g, a: .002 }); bruit(A, t, .8 * k, { type: "lowpass", f: 2600, f2: 90, g: g * .9, a: .002 }); bruit(A, t, .05, { type: "highpass", f: 1800, g: g * .5, a: .001 }); };
  const pas = (A, t, g, f = 160) => { bruit(A, t, .08, { type: "lowpass", f: 900, f2: 200, g, a: .002 }); ton(A, t, .07, { f, f2: 60, g: g * .8, a: .002 }); };
  const sabot = (A, t, g) => { ton(A, t, .06, { type: "triangle", f: h(300, 380), f2: 130, g, a: .001 }); bruit(A, t, .05, { f: h(900, 1300), q: 2, g: g * .8, a: .001 }); };
  const galop = (A, t, tours, g) => { for (let i = 0; i < tours; i++) for (const [d, v] of [[0, .7], [.085, .8], [.17, 1]]) sabot(A, t + i * .32 + d, g * v); };
  const vapeur = (A, t, dur, g) => bruit(A, t, dur, { type: "highpass", f: 3200, f2: 5200, g, a: .03 });
  const roues = (A, t, dur, g) => { for (let x = 0; x < dur; x += .075) bruit(A, t + x, .06, { f: h(260, 520), q: 3, g: g * h(.5, 1), a: .004 }); };
  const moteur = (A, t, dur, g, f = 46) => { for (let x = 0; x < dur; x += 1 / 17) { ton(A, t + x, .07, { type: "sawtooth", f: f * h(.96, 1.04), f2: f * .7, g, a: .004, coupe: 420 }); bruit(A, t + x, .04, { type: "lowpass", f: 700, g: g * .5 }); } };
  const hurlement = (A, t, f, dur, g) => gorge(A, t, dur, { courbe: [[0, f * .62], [.22, f], [.65, f * 1.04], [1, f * .7]], formants: [f * 1.05, f * 2.1, 2600], g, a: .12, souffle: .04 });
  const cri = (A, t, g) => [118, 141, 166].forEach((f, i) => gorge(A, t + i * .025, .42, { courbe: [[0, f], [.25, f * 1.45], [1, f * .85]], formants: [680, 1150, 2500], g: g * .6, a: .03, souffle: .25, rauque: .08 }));
  const rugir = (A, t, dur, g, f = 62) => { gorge(A, t, dur, { courbe: [[0, f], [.3, f * 1.8], [1, f * .75]], formants: [330, 760, 1900], g, a: .08, souffle: .7, rauque: .3 }); ton(A, t, dur, { type: "sawtooth", f: f * .9, f2: f * .5, g: g * .5, a: .08, coupe: 260 }); };
  const flamme = (A, t, dur, g) => { bruit(A, t, dur, { f: 420, f2: 1100, q: .6, g, a: .08 }); for (let i = 0; i < dur * 22; i++) bruit(A, t + h(0, dur), .025, { type: "highpass", f: 2400, g: g * h(.1, .45), a: .001 }); };
  const ailes = (A, t, n, g) => { for (let i = 0; i < n; i++) bruit(A, t + i * .2, .17, { type: "lowpass", f: 260, f2: 900, g, a: .07 }); };

  const foudre = (A, t, g) => { for (let i = 0; i < 7; i++) bruit(A, t + i * .03 + h(0, .02), .03, { type: "highpass", f: 2600, g: g * h(.5, 1.2), a: .001 }); boum(A, t + .05, g, .9); };

  // --- Arrivée des unités, au moment où elles touchent le sol ---
  const ARRIVEE = {
    conscrits: (A, t) => { for (let i = 0; i < 5; i++) pas(A, t + .08 + i * .15, .5); metal(A, t + .12, 1300, .18, .05); },
    arquebusiers: (A, t) => { for (let i = 0; i < 3; i++) pas(A, t + .08 + i * .15, .5); for (const [d, f] of [[.52, 1900], [.64, 1300]]) { bruit(A, t + d, .04, { f, q: 4, g: .6, a: .001 }); metal(A, t + d, f, .09, .07); } },
    garde: (A, t) => { for (let i = 0; i < 3; i++) { pas(A, t + .08 + i * .2, .7, 110); metal(A, t + .09 + i * .2, 620, .22, .07); } metal(A, t + .68, 430, .8, .16); },
    sapeurs: (A, t) => { for (let i = 0; i < 3; i++) metal(A, t + .1 + i * .16, 900 + i * 90, .16, .12); boum(A, t + .62, .55, .7); },
    lanciers: (A, t) => { galop(A, t + .04, 3, .5); vapeur(A, t + .7, .6, .22); },
    mortier: (A, t) => { roues(A, t, .45, .5); metal(A, t + .5, 340, .4, .16); peau(A, t + .5, 75, .5, .3); },
    canon: (A, t) => { roues(A, t, .6, .6); metal(A, t + .65, 260, .6, .18); ton(A, t + .7, .7, { type: "triangle", f: 440, f2: 880, g: .1, a: .3 }); },
    bombarde: (A, t) => { roues(A, t, .8, .8); boum(A, t + .8, .5, .8); metal(A, t + .82, 170, 1, .22); },
    chariot: (A, t) => { moteur(A, t + .05, 1, .4); for (let i = 0; i < 7; i++) metal(A, t + .1 + i * .13, 700, .06, .05); },
    marcheur: (A, t) => { for (let i = 0; i < 3; i++) { boum(A, t + .1 + i * .36, .5, .5); metal(A, t + .13 + i * .36, 210, .3, .1); vapeur(A, t + .28 + i * .36, .16, .13); } },
    colosse: (A, t) => { for (let i = 0; i < 2; i++) { boum(A, t + .1 + i * .55, .9, .9); metal(A, t + .12 + i * .55, 120, .9, .22); } vapeur(A, t + .95, .8, .2); ton(A, t + 1, .9, { type: "sawtooth", f: 73, g: .3, a: .2, coupe: 500 }); },
    pillards: (A, t) => { for (let i = 0; i < 5; i++) pas(A, t + .02 + i * .09, .35, 200); cri(A, t + .25, .4); },
    guerriers: (A, t) => { cri(A, t + .05, .5); cri(A, t + .55, .6); peau(A, t + .05, 85, .5); peau(A, t + .55, 85, .6); },
    braises: (A, t) => { flamme(A, t + .05, .9, .55); peau(A, t + .1, 90, .4); },
    berserkers: (A, t) => { rugir(A, t + .05, .8, .45, 95); for (let i = 0; i < 3; i++) metal(A, t + .3 + i * .17, 760, .14, .1); },
    loups: (A, t) => { hurlement(A, t + .05, 520, 1.1, .35); for (let i = 0; i < 6; i++) pas(A, t + i * .07, .2, 210); },
    cavaliers: (A, t) => { galop(A, t + .03, 4, .55); cri(A, t + .8, .3); },
    meute: (A, t) => { hurlement(A, t, 430, 1.3, .25); hurlement(A, t + .22, 560, 1.2, .2); hurlement(A, t + .4, 660, 1, .15); },
    wyvernes: (A, t) => { ailes(A, t, 4, .7); gorge(A, t + .25, .7, { courbe: [[0, 700], [.2, 1500], [1, 620]], formants: [1400, 2700, 4100], g: .3, a: .03, souffle: .5, rauque: .12 }); },
    catapulte: (A, t) => { for (let i = 0; i < 6; i++) ton(A, t + .05 + i * .06, .07, { type: "sawtooth", f: 150 + i * 22, g: .14, coupe: 900 }); peau(A, t + .5, 100, .6, .25); for (let i = 0; i < 4; i++) bruit(A, t + .55 + i * .06, .04, { f: 1700 + i * 200, q: 6, g: .5, a: .001 }); },
    mammouth: (A, t) => { boum(A, t + .02, .7, .7); gorge(A, t + .2, 1.1, { courbe: [[0, 210], [.2, 430], [.6, 470], [1, 260]], formants: [620, 1250, 2300], g: .45, a: .06, souffle: .2, rauque: .06 }); boum(A, t + .75, .5, .6); },
    ...Object.fromEntries(["squelettes", "goules", "archers", "gardiens", "necromants", "spectres", "sanstete", "lanterne", "epaves", "charrette", "vaisseau"].map((id, i) => [id, (A, t) => { ton(A, t, 1.3, { f: 294 - i * 14, f2: 196 - i * 8, g: .2, a: .25, vib: .02, vf: 5 }); bruit(A, t, 1.1, { f: 900 - i * 40, f2: 300, q: 2, g: .3, a: .3 }); peau(A, t + .1, 70, .5, .3); }])),
    ...Object.fromEntries(["novices", "foudriers", "paratonnerres", "lames", "faucons", "nuees", "griffons", "baliste", "carillon", "nef", "leviathan"].map((id, i) => [id, (A, t) => { bruit(A, t, .7, { f: 500, f2: 1600, q: 1.2, g: .3, a: .2 }); foudre(A, t + .35, .25 + i * .03); }])),
    dragon: (A, t) => { boum(A, t, .7, 1); rugir(A, t + .1, 1.7, .7, 55); ailes(A, t + .1, 3, .5); flamme(A, t + .9, 1, .5); },
  };
  // --- Tir, puis choc, selon l'arme ---
  const TIR = {
    epee: (A, t) => { bruit(A, t, .22, { f: 900, f2: 4200, q: 1.4, g: .6, a: .06 }); metal(A, t + .02, 1900, .3, .05); },
    lance: (A, t) => bruit(A, t, .28, { f: 500, f2: 2200, q: 1.6, g: .7, a: .1 }),
    hache: (A, t) => { bruit(A, t, .16, { f: 500, f2: 1700, q: 1.3, g: .7, a: .05 }); bruit(A, t + .16, .16, { f: 600, f2: 2000, q: 1.3, g: .7, a: .05 }); },
    griffe: (A, t) => gorge(A, t, .34, { courbe: [[0, 120], [.4, 170], [1, 90]], formants: [420, 980, 2200], g: .5, a: .03, souffle: .5, rauque: .3 }),
    fleche: (A, t) => { ton(A, t, .16, { type: "triangle", f: 330, f2: 190, g: .6, a: .001, vib: .05, vf: 40 }); bruit(A, t + .02, .28, { f: 3400, f2: 1800, q: 3, g: .4, a: .02 }); },
    balle: (A, t) => { bruit(A, t, .3, { type: "lowpass", f: 7000, f2: 260, g: .9, a: .001 }); ton(A, t, .12, { f: 220, f2: 60, g: .7, a: .001 }); },
    obus: (A, t) => { boum(A, t, .8, .8); ton(A, t + .1, .32, { f: 1500, f2: 700, g: .07, a: .05 }); },
    feu: (A, t) => flamme(A, t, .5, .7),
    eclair: (A, t) => foudre(A, t, .35),
    ame: (A, t) => ton(A, t, .5, { f: 420, f2: 900, g: .3, a: .08, vib: .04, vf: 9 }),
  };
  const CHOC = {
    epee: (A, t) => { metal(A, t, 1150, .5, .2); bruit(A, t, .06, { f: 2600, g: .6, a: .001 }); },
    lance: (A, t) => { bruit(A, t, .1, { type: "lowpass", f: 1500, f2: 260, g: .9, a: .001 }); metal(A, t, 760, .25, .1); },
    hache: (A, t) => { peau(A, t, 95, .7, .2); metal(A, t, 640, .3, .14); bruit(A, t, .1, { f: 1300, g: .6, a: .001 }); },
    griffe: (A, t) => { for (let i = 0; i < 3; i++) bruit(A, t + i * .045, .09, { f: 3000, f2: 1100, q: 1.5, g: .7, a: .004 }); peau(A, t, 90, .5, .2); },
    fleche: (A, t) => { peau(A, t, 150, .5, .1); bruit(A, t, .07, { f: 1700, q: 2, g: .6, a: .001 }); },
    balle: (A, t) => { bruit(A, t, .09, { f: 2300, f2: 900, q: 1.5, g: .9, a: .001 }); metal(A, t, 2100, .2, .06); },
    obus: (A, t) => { boum(A, t, 1, 1.2); for (let i = 0; i < 7; i++) bruit(A, t + h(.1, .6), .05, { f: h(700, 2400), q: 3, g: h(.1, .3), a: .001 }); },
    eclair: (A, t) => foudre(A, t, .8),
    ame: (A, t) => { ton(A, t, .7, { f: 700, f2: 180, g: .4, a: .005, vib: .05, vf: 11 }); peau(A, t, 80, .5, .2); },
    feu: (A, t) => { boum(A, t, .5, .6); flamme(A, t + .02, .6, .6); },
  };
  const DEPLACEMENT = {
    pacte: { inf: (A, t) => { for (let i = 0; i < 4; i++) pas(A, t + i * .14, .5); }, cav: (A, t) => { galop(A, t, 2, .5); vapeur(A, t + .5, .3, .13); }, art: (A, t) => roues(A, t, .6, .7), veh: (A, t) => moteur(A, t, .65, .4) },
    clans: { inf: (A, t) => { for (let i = 0; i < 6; i++) pas(A, t + i * .09, .4, 200); }, cav: (A, t) => galop(A, t, 2, .55), art: (A, t) => roues(A, t, .6, .6), veh: (A, t) => { for (let i = 0; i < 2; i++) boum(A, t + i * .32, .55, .5); } },
    brumes: { inf: (A, t) => { for (let i = 0; i < 4; i++) pas(A, t + i * .19, .4, 260); }, cav: (A, t) => galop(A, t, 2, .4), art: (A, t) => roues(A, t, .7, .6), veh: (A, t) => roues(A, t, .8, .7) },
  };
  DEPLACEMENT.orage = { inf: (A, t) => { for (let i = 0; i < 5; i++) pas(A, t + i * .1, .35, 230); }, cav: (A, t) => ailes(A, t, 3, .5), art: (A, t) => roues(A, t, .6, .6), veh: (A, t) => ailes(A, t, 3, .7) };
  DEPLACEMENT.masques = { inf: (A, t) => { for (let i = 0; i < 4; i++) pas(A, t + i * .15, .3, 260); }, cav: (A, t) => galop(A, t, 2, .45), art: (A, t) => roues(A, t, .6, .6), veh: (A, t) => { roues(A, t, .7, .6); galop(A, t, 2, .3); } };
  const boiteAMusique = (A, t, notes, g = .16) => notes.forEach((f, i) => ton(A, t + i * .11, .7, { type: "triangle", f, g, a: .003 }));
  Object.assign(ARRIVEE, { masque: (A, t) => { boiteAMusique(A, t, [988, 1175, 932]); bruit(A, t, .3, { f: 1800, f2: 700, q: 1, g: .3, a: .08 }); } }, Object.fromEntries(["mimes", "spadassins", "espionnes", "hallebardiers", "assassins", "courriers", "arlequins", "jumeaux", "feux", "orgue", "carrosse", "marionnette"].map((id, i) => [id, (A, t) => { boiteAMusique(A, t, [988, 1175, 932, 784].map(f => f * (1 - i * .04))); peau(A, t + .1, 80, .4, .3); }])));
  const DIVERS = {
    masque: (A, t) => { bruit(A, t, .32, { f: 700, f2: 2400, q: 1, g: .35, a: .12 }); boiteAMusique(A, t + .08, [1175, 932]); },
    visage: (A, t) => { bruit(A, t, .16, { f: 2800, f2: 900, q: 1.2, g: .4, a: .02 }); boiteAMusique(A, t, [784, 1175, 1568], .13); },
    bris: (A, t) => { for (let i = 0; i < 9; i++) metal(A, t + h(0, .4), h(1500, 3400), .25, .06); bruit(A, t, .3, { type: "highpass", f: 2600, g: .5, a: .001 }); },
    eclair: (A, t) => foudre(A, t, .6),
    chute: (A, t) => { bruit(A, t, .4, { f: 2400, f2: 420, q: 2, g: .35, a: .12 }); ton(A, t, .38, { f: 900, f2: 240, g: .05, a: .1 }); },
    sol1: (A, t) => { peau(A, t, 72, .7, .25); bruit(A, t, .22, { type: "lowpass", f: 1100, f2: 150, g: .5, a: .002 }); },
    sol2: (A, t) => boum(A, t, .9, .9),
    prise: (A, t) => bruit(A, t, .09, { f: 1500, f2: 2600, q: 1.2, g: .35, a: .02 }),
    ord: (A, t) => [[0, 293.7, .22], [.2, 440, .55]].forEach(([d, f, l]) => { ton(A, t + d, l, { type: "sawtooth", f, g: .3, a: .03, coupe: 1500 }); ton(A, t + d, l, { type: "sawtooth", f: f * 1.004, g: .2, a: .03, coupe: 1100 }); }),
    log: (A, t) => { roues(A, t, .35, .5); peau(A, t + .38, 110, .5, .15); peau(A, t + .52, 90, .6, .15); },
    mag: (A, t) => { [587, 698, 880, 1175, 1397].forEach((f, i) => ton(A, t + i * .07, .9, { f, g: .13, a: .02, vib: .006 })); flamme(A, t, .7, .25); },
    ruine: (A, t) => { for (let i = 0; i < 12; i++) bruit(A, t + i * .045 + h(0, .03), .08, { f: h(300, 1500), q: 2, g: .5 * (1 - i / 14), a: .002 }); ton(A, t, .6, { f: 110, f2: 38, g: .6, a: .004 }); },
    legion: (A, t) => DIVERS.releve(A, t),
    deroute: (A, t) => { peau(A, t, 58, .9, .7); peau(A, t + .38, 52, .8, .8); hurlement(A, t + .2, 330, 1.3, .3); },
    releve: (A, t) => { [196, 233, 294].forEach((f, i) => ton(A, t + i * .1, 1, { f: f * .97, f2: f * 1.06, g: .16, a: .2, vib: .015 })); bruit(A, t, .9, { f: 300, f2: 1200, q: 2, g: .3, a: .3 }); },
  };
  // --- Enregistrements : chaque bruitage superpose des extraits [nom, instant, volume, vitesse (1), durée (entière)] ---
  const pasDe = (n, ecart, g, v = 1, t0 = 0) => Array.from({ length: n }, (_, i) => ["pas" + (i % 2 ? 2 : 1), t0 + i * ecart, g, v]);
  const course = (n, ecart, g, t0 = 0) => Array.from({ length: n }, (_, i) => ["pas" + (i % 2 ? 4 : 3), t0 + i * ecart, g, 1.15]);
  const sabots = (tours, g, t0 = 0) => Array.from({ length: tours }, (_, i) => [[0, .7], [.09, .8], [.18, 1]].map(([d, k], j) => ["bois" + (j === 2 ? 2 : 3), t0 + i * .33 + d, g * k, j === 2 ? 1.15 : 1.35])).flat();
  const RECETTES = {
    "arrivee.conscrits": [...pasDe(7, .16, .9), ["chaine2", .1, .3], ["chaine2", .55, .3, 1.1]],
    "arrivee.arquebusiers": [...pasDe(4, .16, .9), ["culasse", .4, .9]],
    "arrivee.garde": [...pasDe(4, .22, 1, .8), ["chaine1", .02, .35, .9], ["chaine1", .46, .35, .85], ["lame2", .75, .8], ["cloche1", .95, .35, .8]],
    "arrivee.sapeurs": [["marteau1", 0, .8], ["marteau2", .2, .8], ["marteau1", .4, .8, 1.1], ["boum0", .68, .8]],
    "arrivee.lanciers": [["cheval", 0, .7], ...sabots(4, .8, .15), ["vapeur2", 1.15, .5]],
    "arrivee.mortier": [["grince2", 0, .8], ["plaque0", .5, 1], ["declic", .75, .7]],
    "arrivee.canon": [["grince1", 0, .8], ["grince2", .3, .7, .8], ["plaque1", .75, 1, .8], ["airain", .8, .35, .7]],
    "arrivee.bombarde": [["grince2", 0, .9, .65], ["chaine2", .4, .5, .8], ["choc1", .95, 1, .7], ["airain", 1, .45, .5]],
    "arrivee.chariot": [["moteur", 0, .8, .75, 1.5], ["chaine1", .2, .4], ["chaine2", .6, .4], ["vapeur1", 1.1, .4]],
    "arrivee.marcheur": [["choc1", 0, .9, .8], ["vapeur1", .15, .4, 1.2], ["choc1", .45, .9, .75], ["metal0", .47, .5, .7], ["vapeur2", .6, .4, 1.2], ["choc1", .9, 1, .7]],
    "arrivee.colosse": [["choc1", 0, 1, .55], ["airain", .02, .5, .45], ["choc1", .65, 1, .5], ["sifflet", .85, .4, .6, 1.6], ["vapeur1", 1.2, .5, .7]],
    "arrivee.pillards": [...course(7, .09, .9), ["lame1", .25, .8], ["lame1", .5, .7, 1.2], ["criguerre", .35, .7, 1.14, 1.3]],
    "arrivee.guerriers": [["tambour5", 0, 1], ["criguerre", .08, .9, .96], ["tambour5", .5, 1], ["lame2", 1.3, .5]],
    "arrivee.braises": [["feu1", 0, .9, 1, 1.7], ["souffle1", 0, .35, .8, 1], ["tambour4", .05, .6]],
    "arrivee.berserkers": [["grogne1", 0, .9, .9], ["rugir3", .35, .8, 1.25, 1.2], ["tinte", .5, .5, .8], ["tinte", .75, .5, .9]],
    "arrivee.loups": [["loup2", .1, .9, 1.05, 2.2], ...course(8, .08, .7)],
    "arrivee.cavaliers": [["cheval", .1, .8, .9], ...sabots(4, .9), ["tambour4", 1.25, .7]],
    "arrivee.meute": [["loup2", 0, .8, .95, 2.6], ["loup1", .45, .6, 1.1, 2.3], ["grogne1", 0, .5, 1.2]],
    "arrivee.wyvernes": [["aile", 0, .9], ["aile", .25, .9, .95], ["aile", .5, .9], ["rugir1", .3, .8, 1.55]],
    "arrivee.catapulte": [["grince2", 0, .8, .9], ["grince1", .4, .7], ["bois1", .85, 1, .8], ["chaine2", .9, .4]],
    "arrivee.mammouth": [["choc1", 0, 1, .6], ["barrit", .15, .3, .92], ["choc1", .7, 1, .55], ["choc2", 1.3, .9, .55]],
    "arrivee.dragon": [["choc1", 0, 1, .5], ["rugir2", .1, 1, .72, 2.1], ["aile", .2, .7, .6], ["aile", .75, .7, .6], ["flamme", 1.25, .7, .9, 1.4]],
    "arrivee.squelettes": [["os", 0, 1], ["lame1", .9, .4], ["souffle1", 0, .3, .6, 1]],
    "arrivee.goules": [["zombie", 0, 1], ...course(5, .11, .6, .1)],
    "arrivee.archers": [["os", 0, .7, 1.12], ...pasDe(4, .2, .6, .85), ["fleche2", .85, .8, .9]],
    "arrivee.gardiens": [["glas", 0, 1], ...pasDe(3, .3, .8, .65, .1), ["chaine1", .3, .35, .7]],
    "arrivee.necromants": [["murmure", 0, 1, .92], ["magie", 0, .5, .6], ["glas", .5, .35, .8]],
    "arrivee.spectres": [["cheval", .1, .55, .7], ...sabots(3, .5), ["murmure", 0, .9]],
    "arrivee.sanstete": [["cheval", 0, .9, .62], ...sabots(4, .9, .2), ["glas", .1, .8, .85], ["lame2", 1.3, .6, .7]],
    "arrivee.lanterne": [["grince1", 0, .8, .7], ["chaine2", .35, .6, .8], ["feu1", .6, .7, .8, 1.1], ["cloche1", .7, .4, .7]],
    "arrivee.epaves": [["craque", 0, .8, .8], ["chaine2", .3, .6, .6], ["choc2", .85, 1, .6], ["glas", .9, .6, .75]],
    "arrivee.charrette": [["craque", 0, 1, 1.05], ["bois1", .7, .7, .7], ["bois3", .85, .6], ["glas", .2, .4]],
    "arrivee.vaisseau": [["choc1", 0, .8, .45], ["craque", 0, 1, .75], ["glas", .2, .9, .75], ["souffle1", 0, .5, .45, 2], ["chaine2", .8, .4, .6]],
    "tir.ame": [["souffle1", 0, .9, .9, .6], ["magie", 0, .5, 1.3, .5]], "choc.ame": [["magie", 0, .7, .7, 1.1], ["sourd0", 0, .9], ["souffle1", .05, .6, .7, .7]],
    "pas-brumes.inf": pasDe(4, .19, 1, .75), "pas-brumes.cav": [...sabots(2, .9), ["souffle1", 0, .4, .7, .8]], "pas-brumes.art": [["grince2", 0, 1, .7], ["chaine2", .3, .4, .8]], "pas-brumes.veh": [["craque", 0, 1, 1.1, 1]],
    "divers.rire": [["rire", 0, 1]], "divers.orage": [["bourrasque", 0, .6, .7], ["claque", .12, 1, .95]], // l'accueil : rire de Lysandre ; vent puis vrai coup de tonnerre pour Ylva
    "divers.rouage": [["marteau1", 0, .8, 1.1], ["lame2", .12, .5, 1.5], ["vapeur1", .18, .5, 1.3]], "divers.carnage": [["tranche1", 0, .9, .85], ["rugir1", .05, .6, 1.1], ["choc2", .05, .6, .8]], "divers.revelation": [["voile", 0, .8, 1.3], ["boite4", .08, 1.4, 1.35, .6]],
    "divers.glas": [["glas", 0, .8, 1.05]], // Glas : une unité de la Légion tombe et en réveille une autre
    "divers.legion": [["os", 0, .7, .85], ["murmure", .05, 1, .84, 1.3], ["glas", .12, .75, .72, 1.5]], // l'accueil : murmures des morts et glas, sans bruit de magie
    "divers.deroute": [["tambour5", 0, 1, .7], ["choc1", 0, .7, .55], ["loup1", .2, .8, .7, 2.2], ["tambour5", .45, .9, .6]], // chute de Sarka : tambours lourds et loup, sans magie ni feu
    "divers.releve": [["os", .1, .9], ["souffle1", 0, .7, .5, 1.6], ["glas", 0, .4, .85]],
    "carte.brouillard": [["souffle1", 0, 1, .45, 2.2], ["murmure", .1, .6, .85]], "carte.moisson": [["tranche1", 0, 1, .7], ["mou0", .08, .8], ["glas", .1, .8]],
    "carte.drain": [["murmure", 0, .9, 1.1], ["magie", 0, .7, .6]], "carte.malediction": [["murmure", 0, 1, .82], ["glas", 0, .7, .75], ["magie", .1, .4, .5]],
    "carte.serment": [["lame2", 0, .7, .8], ["murmure", .1, .8], ["glas", .15, .6, .9]], "carte.levee": [["os", .15, .9, .9], ["murmure", 0, .7, .9], ["pierre0", .1, .6, .7]], "carte.maree": [["souffle4", 0, .9, .4], ["mou0", .2, .8, .7], ["mou0", .45, .8, .6]],
    "divers.pioche": [["carte", 0, 1, 1.1], ["carte", .22, .6, .9]], "divers.piece": [["tinte", 0, .6, 1.7], ["souffle4", .1, .5, 1.3], ["tinte", 1.5, .9, 1.4], ["tinte", 1.64, .5, 1.6]],
    "tir.epee": [["tranche1", 0, 1]], "tir.lance": [["souffle4", 0, .9, .85, .45]], "tir.hache": [["tranche2", 0, .9, .75]],
    "tir.griffe": [["grogne1", 0, 1, 1.3]], "tir.fleche": [["fleche", 0, 1]], "tir.balle": [["fusil1", 0, 1], ["fusil2", 0, .5]],
    "tir.obus": [["canon", 0, 1, .85], ["sourd1", 0, .8]], "tir.feu": [["souffle1", 0, .5, .7, .8], ["flamme", 0, .7, 1.1, .7]],
    "choc.epee": [["tinte", 0, .9], ["metal0", 0, .8], ["cloche1", 0, .2, 1.3, .6]], "choc.lance": [["coup0", 0, 1], ["planche", 0, .7, .9]], "choc.hache": [["bois1", 0, 1, .9], ["coup0", 0, .9, .9]],
    "choc.griffe": [["tranche2", 0, .8, .8], ["mou0", .03, .9]], "choc.fleche": [["planche", 0, .9, 1.3], ["mou0", 0, .6, 1.3]], "choc.balle": [["pierre0", 0, 1, 1.3], ["metal0", 0, .5, 1.5]],
    "choc.obus": [["boum4", 0, 1], ["pierre1", .15, .5]], "choc.feu": [["boum2", 0, .8], ["feu2", .05, .7, 1, .9]],
    "pas-pacte.inf": pasDe(4, .16, 1), "pas-pacte.cav": [...sabots(2, 1), ["vapeur1", .55, .35, 1.3]], "pas-pacte.art": [["grince2", 0, 1], ["chaine1", .3, .4]], "pas-pacte.veh": [["moteur", 0, 1, .8, .9], ["chaine1", .2, .4]],
    "pas-clans.inf": course(6, .1, 1), "pas-clans.cav": sabots(3, 1), "pas-clans.art": [["grince1", 0, 1, .8], ["grince2", .35, .9, .9]], "pas-clans.veh": [["choc1", 0, 1, .65], ["choc1", .4, 1, .6]],
    "divers.chute": [["souffle4", 0, 1, .7, .45]], "divers.sol1": [["mou0", 0, 1], ["planche", 0, .6, .8]], "divers.sol2": [["choc1", 0, 1, .75], ["sourd1", 0, .9]], "divers.prise": [["carte", 0, 1]],
    "divers.ord": [["roulement", 0, 1, 1.1, 1.3]], "divers.log": [["grince1", 0, .6], ["bois2", .3, 1, .8], ["chaine2", .4, .6]], "divers.mag": [["magie", 0, 1]],
    "carte.cri": [["tambour5", 0, .9], ["criguerre", .05, .9], ["criguerre", .2, .6, .86], ["tambour5", .55, .9]],
    "divers.ruine": [["boum0", 0, .9], ["pierre0", .1, .8], ["pierre1", .3, .8, .8]],
    // Hérauts de l'Orage : tonnerre, étincelles, vent
    "arrivee.novices": [...pasDe(4, .15, .8, 1.1), ["elec", .4, .5, 1.3, .35]],
    "arrivee.foudriers": [...pasDe(3, .16, .8), ["elec", .2, .9, 1.1, .6], ["tonnerre", .5, .4, 1.4, 1]],
    "arrivee.paratonnerres": [...pasDe(4, .22, 1, .85), ["plaque1", .6, .7], ["elec", .85, .6, .8, .5]],
    "arrivee.lames": [["bourrasque", 0, .9, 1.25], ["lame1", .3, .7, 1.1], ["lame2", .55, .6, 1.2]],
    "arrivee.faucons": [["aile", 0, .8, 1.3], ["aile", .2, .8, 1.35], ["aile", .4, .8, 1.3], ["aigle", .1, 1.8, 1.1], ["bourrasque", 0, .4, 1.4]],
    "arrivee.nuees": [["cheval", 0, .8, 1.05], ["bourrasque", 0, .9, 1], ["aile", .5, .8], ["aile", .78, .8]],
    "arrivee.griffons": [["aile", 0, .9, .9], ["aile", .3, .9, .9], ["aigle", .15, 2, .8], ["elec", .7, .6, 1, .6], ["tonnerre", .7, .5, 1.2, 1.4]],
    "arrivee.baliste": [["grince2", 0, .8, 1.1], ["declic", .5, .8], ["elec", .6, .9, .9, .7]],
    "arrivee.carillon": [["cloche1", 0, .7, .9], ["cloche1", .3, .6, 1.2], ["airain", .6, .5, .8], ["elec", .5, .6, 1.2, .6], ["tonnerre", .6, .5, 1.1, 1.6]],
    "arrivee.nef": [["bourrasque", 0, 1, .7], ["grince1", .1, .6, .8], ["aile", .5, .7, .6], ["vapeur2", .9, .4]],
    "arrivee.leviathan": [["tonnerre", 0, .7, .8], ["abysses", .1, .45, .9], ["choc1", 0, .9, .5], ["elec", .5, .7, .8, 1.1]],
    "tir.eclair": [["elec", 0, 1, 1.2, .4]], "choc.eclair": [["tonnerre", 0, .9, 1.5, 1.2], ["elec", 0, .9, 1, .5], ["pierre0", 0, .6, 1.2]],
    "divers.eclair": [["elec", 0, 1, 1.35, .35], ["tonnerre", 0, .7, 1.6, 1]],
    "pas-orage.inf": [...course(4, .11, .9), ["bourrasque", 0, .5, 1.5, .7]], "pas-orage.cav": [["aile", 0, .9, 1.1], ["aile", .22, .9, 1.1], ["bourrasque", 0, .5, 1.4]], "pas-orage.art": [["grince2", 0, 1, 1.1], ["elec", .4, .4, 1.3, .3]], "pas-orage.veh": [["bourrasque", 0, 1, .8], ["grince1", .1, .5, .8]],
    "carte.bourrasque": [["bourrasque", 0, 1, .85], ["souffle4", .1, .7]], "carte.vent": [["bourrasque", 0, 1, 1.15], ["aile", .3, .5, 1.2]], "carte.nuages": [["bourrasque", 0, .7, .7], ["magie", .1, .6, 1.2]],
    "carte.cyclone": [["bourrasque", 0, 1, .6], ["tonnerre", .5, .7, 1]], "carte.eclair": [["elec", 0, .9, 1.1, .4], ["claque", .05, .45, 1.1, 2]],
    "carte.chaine": [["elec", 0, 1, 1, .5], ["claque", .05, .45, .95, 2.8], ["elec", .22, .8, 1.2, .4], ["elec", .42, .7, 1.4, .4]], "carte.surcharge": [["elec", 0, 1, .9, 1], ["magie", .1, .6, 1.1]],
  };
  // Cour des Masques : boîte à musique, étoffes, lames fines, sabots
  Object.assign(RECETTES, {
    "arrivee.masque": [["voile", 0, .7], ["boite1", .15, 1.6, 1, .9]],
    "arrivee.mimes": [...pasDe(3, .18, .7, 1.25), ["boite1", .1, 1.6, 1.12]],
    "arrivee.spadassins": [...pasDe(3, .15, .8, 1.1), ["lame1", .25, .8, 1.3], ["lame2", .5, .6, 1.4]],
    "arrivee.espionnes": [...pasDe(4, .2, .5, 1.3), ["murmure", 0, .8, 1.3, 1.4], ["carte", .7, .8, 1.2]],
    "arrivee.hallebardiers": [...pasDe(4, .24, 1, .85), ["planche", .1, .5, .7], ["planche", .58, .6, .7], ["lame2", .8, .5, .8]],
    "arrivee.assassins": [["souffle4", 0, .9, .8], ["murmure", .05, .6, 1.1, 1.2], ["lame1", .5, .9, 1.55]],
    "arrivee.courriers": [...sabots(4, .8), ["souffle4", .2, .5, 1.1]],
    "arrivee.arlequins": [["cheval", 0, .6, 1.1], ...sabots(3, .8, .1), ["boite3", .2, 1.6, 1.12]],
    "arrivee.jumeaux": [["cheval", 0, .6], ["cheval", .3, .5, 1.12], ...sabots(4, .8, .1), ["boite4", .25, 1.6]],
    "arrivee.feux": [["grince2", 0, .4, 1.1], ["fusee", 0, .7, 1.25], ["petards", .8, .8]],
    "arrivee.orgue": [["orgue", 0, .8], ["vapeur2", 0, .25, 1.2]],
    "arrivee.carrosse": [["attelage", 0, 2.6], ["cheval", .1, .45, .85], ["bois1", 1.2, .4, .8]],
    "arrivee.marionnette": [["pantin", 0, .9, .8], ["choc1", .9, .9, .6], ["boite5", .55, 1.7, .8]],
    "divers.masque": [["voile", 0, .7, 1.1], ["boite2", .12, 1.4, 1, .6]], "divers.visage": [["voile", 0, .6, 1.35], ["boite3", .06, 1.5, 1.3, .55]],
    "divers.bris": [["verre", 0, 1], ["boite1", .55, 1.4, .7, 1.2]],
    "pas-masques.inf": pasDe(4, .16, .8, 1.2), "pas-masques.cav": sabots(2, .9), "pas-masques.art": [["grince2", 0, 1, 1.05], ["bois2", .3, .4]], "pas-masques.veh": [...sabots(2, .8), ["grince1", .05, .6, .9]],
    "carte.fauxordres": [["carte", 0, 1, .9], ["murmure", .05, .8, 1.25, 1.1], ["roulement", .3, .4, 1.4, .8]], "carte.larcin": [["voile", 0, .7, 1.2], ["carte", .2, 1, 1.3], ["tinte", .4, .5, 1.8]],
    "carte.bal": [["valse", 0, 1]], "carte.loge": [["grince1", 0, .6, 1.2], ["murmure", .1, .7, 1.15, 1.4], ["bois2", .5, .7, 1.1]],
    "carte.miroirs": [["boite4", 0, 1.6, 1.2, .9], ["verre", .3, .45, 1.2]], "carte.baiser": [["souffle1", 0, .7, 1.1, 1], ["murmure", 0, .7, 1.2, 1], ["boite5", .25, 1.5, .85, 1.2]],
  });
  const EXTRAITS = {};
  const octets = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
  async function charger(c) { // décode tous les extraits ; un extrait illisible est ignoré
    if (typeof SONS_DATA === "undefined") return;
    await Promise.all(Object.keys(SONS_DATA).map(async k => { try { EXTRAITS[k] = await c.decodeAudioData(octets(SONS_DATA[k])); } catch {} }));
  }
  function superposer(A, t, l) {
    const vie = h(.96, 1.04); // légère variation pour que deux coups ne sonnent jamais pareil
    for (const [nom, quand, g, vitesse = 1, duree] of l) {
      const s = A.c.createBufferSource(), v = A.c.createGain(), b = EXTRAITS[nom], r = vitesse * vie, d = Math.min(duree ?? 99, b.duration / r);
      s.buffer = b; s.playbackRate.value = r; v.gain.setValueAtTime(g, t + quand); v.gain.setValueAtTime(g, t + quand + d * .75); v.gain.linearRampToValueAtTime(0, t + quand + d);
      s.connect(v).connect(A.s); s.start(t + quand); s.stop(t + quand + d + .01);
    }
  }
  const enregistre = nom => RECETTES[nom]?.every(([k]) => EXTRAITS[k]);
  // Volumes relatifs, mesurés pour que tous les sons paraissent aussi forts (voir sons-mesure.js)
  const NIVEAUX = { "arrivee.conscrits": 2.64, "arrivee.arquebusiers": 2.47, "arrivee.garde": 1.69, "arrivee.sapeurs": 1.31, "arrivee.lanciers": 1.84, "arrivee.mortier": 1.41, "arrivee.canon": 1.77, "arrivee.bombarde": 0.97, "arrivee.chariot": 2.63, "arrivee.marcheur": 1.51, "arrivee.colosse": 0.72, "arrivee.pillards": 1.3, "arrivee.guerriers": 0.78, "arrivee.braises": 1.31, "arrivee.berserkers": 1.04, "arrivee.loups": 0.52, "arrivee.cavaliers": 1.52, "arrivee.meute": 0.52, "arrivee.wyvernes": 0.72, "arrivee.catapulte": 1.4, "arrivee.mammouth": 0.79, "arrivee.dragon": 0.8, "tir.epee": 3.25, "tir.lance": 3.89, "tir.hache": 3.68, "tir.griffe": 1.07, "tir.fleche": 1.77, "tir.balle": 0.93, "tir.obus": 0.85, "tir.feu": 2.41, "choc.epee": 1.59, "choc.lance": 3.25, "choc.hache": 1, "choc.griffe": 1.65, "choc.fleche": 1.99, "choc.balle": 2.29, "choc.obus": 0.58, "choc.feu": 1.39, "pas-pacte.inf": 1.8, "pas-pacte.cav": 1.5, "pas-pacte.art": 10, "pas-pacte.veh": 1.91, "pas-clans.inf": 1.7, "pas-clans.cav": 1.38, "pas-clans.art": 15, "pas-clans.veh": 0.99, "divers.chute": 1.61, "divers.sol1": 1.37, "divers.sol2": 0.73, "divers.prise": 3.57, "divers.ord": 1.25, "divers.log": 1.37, "divers.mag": 1.37, "divers.ruine": 1.22, "divers.victoire": 0.6, "divers.defaite": 1.54 };
  const NIVEAUX_ENR = {"divers.rire": 0.45, "divers.orage": 0.29, "divers.deroute": 1.3, "divers.legion": 0.38, "divers.pioche": 0.8, "divers.piece": 1.3, "arrivee.conscrits": 1.54, "arrivee.arquebusiers": 1.67, "arrivee.garde": 1.32, "arrivee.sapeurs": 1.63, "arrivee.lanciers": 1.09, "arrivee.mortier": 1.4, "arrivee.canon": 1.36, "arrivee.bombarde": 0.96, "arrivee.chariot": 1.16, "arrivee.marcheur": 1.01, "arrivee.colosse": 1.03, "arrivee.pillards": 1.02, "arrivee.guerriers": 0.87, "arrivee.braises": 1.79, "arrivee.berserkers": 1.43, "arrivee.loups": 1.02, "arrivee.cavaliers": 0.97, "arrivee.meute": 1.08, "arrivee.wyvernes": 1.18, "arrivee.catapulte": 1.3, "arrivee.mammouth": 0.63, "arrivee.dragon": 0.95, "tir.epee": 1.17, "tir.lance": 0.91, "tir.hache": 1.31, "tir.griffe": 1.31, "tir.fleche": 1.96, "tir.balle": 1.74, "tir.obus": 1.97, "tir.feu": 1.36, "choc.epee": 1.93, "choc.lance": 1.79, "choc.hache": 1.61, "choc.griffe": 1.51, "choc.fleche": 1.69, "choc.balle": 1.65, "choc.obus": 2.3, "choc.feu": 1.31, "pas-pacte.inf": 1.51, "pas-pacte.cav": 0.83, "pas-pacte.art": 0.85, "pas-pacte.veh": 0.66, "pas-clans.inf": 1.5, "pas-clans.cav": 0.85, "pas-clans.art": 0.65, "pas-clans.veh": 0.66, "divers.chute": 0.29, "divers.sol1": 1.74, "divers.sol2": 0.94, "divers.prise": 0.85, "divers.ord": 1.52, "divers.log": 1.1, "divers.mag": 0.92, "divers.ruine": 1.51, "divers.defaite": 1.94, "carte.cri": 0.76, "arrivee.squelettes": 0.67, "arrivee.goules": 0.34, "arrivee.archers": 0.91, "arrivee.gardiens": 1.05, "arrivee.necromants": 0.39, "arrivee.spectres": 0.44, "arrivee.sanstete": 0.83, "arrivee.lanterne": 1.13, "arrivee.epaves": 0.71, "arrivee.charrette": 0.56, "arrivee.vaisseau": 0.51, "tir.ame": 0.82, "choc.ame": 0.98, "pas-brumes.inf": 1.51, "pas-brumes.cav": 0.76, "pas-brumes.art": 0.78, "pas-brumes.veh": 0.36, "divers.releve": 0.66, "carte.brouillard": 0.53, "carte.moisson": 0.81, "carte.drain": 0.43, "carte.malediction": 0.39, "carte.serment": 0.5, "carte.levee": 0.47, "carte.maree": 0.86, "arrivee.novices": 1.79, "arrivee.foudriers": 1.21, "arrivee.paratonnerres": 1.51, "arrivee.lames": 0.96, "arrivee.faucons": 0.74, "arrivee.nuees": 0.76, "arrivee.griffons": 0.64, "arrivee.baliste": 1.01, "arrivee.carillon": 1.46, "arrivee.nef": 0.84, "arrivee.leviathan": 0.57, "tir.eclair": 1.15, "choc.eclair": 0.98, "pas-orage.inf": 1.1, "pas-orage.cav": 0.85, "pas-orage.art": 0.89, "pas-orage.veh": 0.6, "divers.eclair": 1.03, "carte.bourrasque": 0.88, "carte.vent": 0.95, "carte.nuages": 1.1, "carte.cyclone": 0.9, "carte.eclair": 0.59, "carte.chaine": 0.56, "carte.surcharge": 0.94, "arrivee.masque": 0.95, "arrivee.mimes": 1.08, "arrivee.spadassins": 1.56, "arrivee.espionnes": 0.51, "arrivee.hallebardiers": 1.51, "arrivee.assassins": 0.55, "arrivee.courriers": 1.23, "arrivee.arlequins": 0.9, "arrivee.jumeaux": 0.75, "arrivee.feux": 0.62, "arrivee.orgue": 0.69, "arrivee.carrosse": 0.72, "arrivee.marionnette": 0.58, "pas-masques.inf": 1.9, "pas-masques.cav": 0.94, "pas-masques.art": 0.92, "pas-masques.veh": 0.84, "divers.masque": 0.79, "divers.visage": 1.1, "divers.bris": 0.36, "carte.fauxordres": 0.51, "carte.larcin": 0.85, "carte.bal": 0.4, "carte.loge": 0.56, "carte.miroirs": 0.68, "carte.baiser": 0.47};
  const TOUS = {};
  for (const [p, o] of Object.entries({ arrivee: ARRIVEE, tir: TIR, choc: CHOC, "pas-pacte": DEPLACEMENT.pacte, "pas-clans": DEPLACEMENT.clans, "pas-brumes": DEPLACEMENT.brumes, "pas-orage": DEPLACEMENT.orage, "pas-masques": DEPLACEMENT.masques, divers: DIVERS })) for (const k in o) TOUS[p + "." + k] = o[k];

  // --- Musique de secours : marche lente en ré mineur, 24 mesures, calculée une fois puis jouée en boucle ---
  const TEMPO = 80, NOIRE = 60 / TEMPO, MESURES = 24, DUREE = MESURES * 4 * NOIRE;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const ACCORDS = [[38, 57, 62, 65], [38, 57, 62, 65], [34, 58, 62, 65], [36, 55, 60, 64], [38, 57, 62, 65], [31, 58, 62, 67], [34, 58, 62, 65], [33, 57, 61, 64]];
  const CHANT = [[62, 2], [65, 1], [64, 1], [62, 3], [57, 1], [58, 2], [62, 1], [65, 1], [64, 3], [60, 1], [65, 2], [67, 1], [69, 1], [67, 2], [62, 2], [65, 1.5], [64, .5], [62, 1], [58, 1], [61, 2], [64, 2]];
  const REPONSE = [[69, 4], [69, 2], [65, 2], [70, 4], [67, 4], [69, 3], [65, 1], [67, 2], [70, 2], [69, 2], [65, 2], [64, 4]];
  function cor(A, t, dur, m, g) { // cuivre doux : le filtre s'ouvre avec l'attaque
    const x = A.c.createBiquadFilter(), v = A.c.createGain(); x.type = "lowpass"; x.frequency.setValueAtTime(300, t); x.frequency.linearRampToValueAtTime(1500, t + .14); x.frequency.linearRampToValueAtTime(800, t + dur);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .09); v.gain.setValueAtTime(g * .85, t + Math.max(.1, dur - .12)); v.gain.linearRampToValueAtTime(0, t + dur + .12); x.connect(v).connect(A.s);
    for (const de of [-6, 5]) { const o = A.c.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = de; o.connect(x); o.start(t); o.stop(t + dur + .15); }
  }
  function nappe(A, t, dur, m, g, coupe) { // cordes ou chœur
    const x = A.c.createBiquadFilter(), v = A.c.createGain(); x.type = "lowpass"; x.frequency.value = coupe; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + dur * .3); v.gain.linearRampToValueAtTime(g * .8, t + dur * .8); v.gain.linearRampToValueAtTime(0, t + dur + .5); x.connect(v).connect(A.s);
    for (const de of [-11, 0, 10]) { const o = A.c.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = de; o.connect(x); o.start(t); o.stop(t + dur + .55); }
  }
  function partition(A, de, a) { // mesures de à a
    for (let b = de; b < a; b++) {
      const t = (b - de) * 4 * NOIRE, [basse, ...notes] = ACCORDS[b % 8], partie = b >> 3, T = x => t + x * NOIRE;
      nappe(A, t, 4 * NOIRE, basse, .16, 260); nappe(A, t, 4 * NOIRE, basse + 12, .07, 420);
      notes.forEach(m => nappe(A, t, 4 * NOIRE, m, partie === 2 ? .04 : .022, partie === 2 ? 1300 : 800));
      // cordes graves en croches
      if (partie < 2) [0, 0, 7, 0, 12, 0, 7, 0].forEach((d, i) => ton(A, T(i / 2), NOIRE * .42, { type: "sawtooth", f: hz(basse + 12 + d), g: i % 4 ? .09 : .14, a: .012, coupe: 620 }));
      // tambours de guerre
      const frappes = partie === 2 ? [[0, .5], [2.5, .28]] : [[0, .75], [1.5, .4], [2, .55], [3, .35], [3.5, .5]];
      if (b % 8 === 7) frappes.push([3.25, .4], [3.75, .6]);
      for (const [x, g] of frappes) peau(A, T(x), 58, g, .7);
      if (partie === 1) for (let i = 0; i < 16; i++) if ([0, 3, 4, 6, 8, 11, 12, 13, 14, 15].includes(i)) bruit(A, T(i / 4), .09, { f: 2100, q: .8, g: i % 4 ? .045 : .09, a: .002 });
    }
    const chanter = (l, b, g, o) => { let x = (b - de) * 4; for (const [m, d] of l) { if (x >= 0 && x < (a - de) * 4) cor(A, x * NOIRE, d * NOIRE * .94, m + o, g); x += d; } };
    chanter(CHANT, 8, .15, 0); chanter(CHANT, 8, .07, -12); chanter(REPONSE, 16, .07, 0);
  }
  async function composer(taux = 32000) { // par groupes de 4 mesures : bien plus rapide que d'un seul bloc
    const queue = 3, G = 4, L = Math.round(DUREE * taux), b = new AudioBuffer({ numberOfChannels: 2, length: L, sampleRate: taux }), S = [b.getChannelData(0), b.getChannelData(1)];
    for (let m = 0; m < MESURES; m += G) {
      const c = new OfflineAudioContext(2, Math.ceil((G * 4 * NOIRE + queue) * taux), taux), sec = c.createGain(), rev = salle(c, 1.8), g = c.createGain(), d0 = Math.round(m * 4 * NOIRE * taux); g.gain.value = .5;
      sec.connect(c.destination); sec.connect(rev).connect(g).connect(c.destination); partition(atelier(c, sec), m, m + G);
      const r = await c.startRendering();
      for (let k = 0; k < 2; k++) { const a = r.getChannelData(k), d = S[k]; for (let i = 0; i < a.length; i++) d[(d0 + i) % L] += a[i]; } // la fin résonne sur le début : boucle sans coupure
    }
    let max = 0; for (const d of S) for (let i = 0; i < L; i++) max = Math.max(max, Math.abs(d[i]));
    for (const d of S) for (let i = 0; i < L; i++) d[i] *= .8 / max;
    return b;
  }

  // --- Lecture ---
  const courbe = v => Math.pow(v / 100, 1.6);
  function regler() { if (!ctx) return; bus.mus.gain.setTargetAtTime(courbe(vol.musique) * .8, ctx.currentTime, .08); bus.fx.gain.setTargetAtTime(courbe(vol.effets), ctx.currentTime, .03); if (vol.musique) lancerMusique(); }
  // Morceaux de fond, joués au hasard et fondus l'un dans l'autre. Chacun est dans musique-<nom>.js, chargé au moment de le jouer
  const MORCEAUX = ["theme", "chant", "choeur"], FONDU = 4;
  let musique = null, tour = 0, enCours = null;
  const fichierMusique = n => window.MUSIQUES?.[n] ? Promise.resolve() : new Promise((ok, non) => { const e = document.createElement("script"); e.src = document.querySelector(`link[href^="musique-${n}.js"]`)?.href || `musique-${n}.js`; e.onload = ok; e.onerror = non; document.head.append(e); });
  const lire = async n => { await fichierMusique(n); return ctx.decodeAudioData(octets(window.MUSIQUES[n])); };
  function repere(quand, faire) { const s = ctx.createConstantSource(), g = ctx.createGain(); g.gain.value = 0; s.connect(g).connect(bus.mus); s.onended = faire; s.start(); s.stop(Math.max(quand, ctx.currentTime + .01)); } // suit l'horloge du son, arrêtée quand la page est cachée
  function poser(b, debut, entree) {
    const s = ctx.createBufferSource(), v = ctx.createGain(), fin = debut + b.duration; s.buffer = b; s.connect(v).connect(bus.fond);
    v.gain.setValueAtTime(0, debut); v.gain.linearRampToValueAtTime(1, debut + entree); v.gain.setValueAtTime(1, fin - FONDU); v.gain.linearRampToValueAtTime(0, fin);
    s.onended = () => v.disconnect(); s.start(debut); return fin;
  }
  async function enchainer(nom, debut, entree, q) {
    let b = null; try { b = await lire(nom); } catch { try { b = await composer(); nom = "secours"; } catch {} }
    if (q !== tour || !b) return;
    const fin = poser(b, Math.max(debut, ctx.currentTime + .05), entree), autres = MORCEAUX.filter(m => m !== nom); enCours = nom;
    repere(fin - FONDU - 8, () => enchainer(autres[Math.random() * autres.length | 0], fin - FONDU, FONDU, q));
  }
  function lancerMusique() { if (musique || !ctx) return; musique = true; enchainer(MORCEAUX[Math.random() * MORCEAUX.length | 0], 0, 1.5, ++tour); }
  let fete = null; // fin de partie : { s: fanfare en lecture }
  function finale(gagne, dans = .5) { // la musique de fond se tait le temps du morceau de fin, puis revient
    finVictoire(); if (!ctx || ctx.state !== "running") return;
    const f = fete = {}, debut = ctx.currentTime + dans;
    lire(gagne ? "victoire" : "defaite").then(b => {
      if (fete !== f) return; bus.fond.gain.cancelScheduledValues(0); bus.fond.gain.setTargetAtTime(0, ctx.currentTime, .15);
      const s = f.s = ctx.createBufferSource(), v = f.v = ctx.createGain(); s.buffer = b; s.connect(v).connect(vol.musique ? bus.mus : bus.fx); s.start(Math.max(debut, ctx.currentTime)); s.onended = () => { v.disconnect(); if (fete === f) finVictoire(); };
    }).catch(() => { if (fete === f) fete = null; });
  }
  function finVictoire() { if (!fete) return; const { s, v } = fete; fete = null; if (s) { v.gain.setTargetAtTime(0, ctx.currentTime, .12); try { s.stop(ctx.currentTime + .7); } catch {} } bus.fond.gain.setTargetAtTime(1, ctx.currentTime, 1.2); }
  function reveiller() {
    if (document.hidden) return;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ctx = new C(); const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -10; limite.ratio.value = 8; limite.release.value = .18; limite.connect(ctx.destination);
      const fx = ctx.createGain(), mus = ctx.createGain(), rev = salle(ctx, 1.1), g = ctx.createGain(); fx.gain.value = mus.gain.value = 0; g.gain.value = .22;
      fx.connect(limite); mus.connect(limite); fx.connect(rev).connect(g).connect(limite); const fond = ctx.createGain(); fond.connect(mus);
      bus = { fx, mus, fond, a: atelier(ctx, fx) }; regler(); charger(ctx);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  for (const t of ["pointerup", "click", "keydown"]) addEventListener(t, reveiller, true);
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
  // Les mercenaires empruntent les bruits d'unités proches, en attendant les leurs
  const COMME = { "arrivee.chiens": "arrivee.loups", "arrivee.vivandiere": "pas-pacte.inf", "arrivee.rebouteuse": "pas-masques.inf", "arrivee.primes": "arrivee.arquebusiers", "arrivee.francs": "pas-clans.cav", "arrivee.contrebande": "arrivee.canon", "arrivee.roulotte": "pas-masques.veh", "arrivee.ogre": "arrivee.mammouth", "pas-mercenaires.inf": "pas-pacte.inf", "pas-mercenaires.cav": "pas-clans.cav", "pas-mercenaires.art": "pas-pacte.art", "pas-mercenaires.veh": "pas-masques.veh" };
  function jouer(nom, dans = 0) {
    nom = COMME[nom] || nom;
    if (!ctx || ctx.state !== "running" || !vol.effets || !(TOUS[nom] || enregistre(nom))) return false;
    const v = ctx.createGain(), A = { ...bus.a, s: v }, t = ctx.currentTime + .005 + dans, vrai = enregistre(nom);
    v.gain.value = (vrai ? NIVEAUX_ENR[nom] : NIVEAUX[nom]) ?? .5; v.connect(bus.fx); if (vrai) superposer(A, t, RECETTES[nom]); else TOUS[nom](A, t); setTimeout(() => v.disconnect(), 5000 + dans * 1000); return true;
  }
  function volume(quoi, v) { vol[quoi] = v; try { localStorage.setItem(CLE, JSON.stringify(vol)); } catch {} regler(); }
  return { jouer, finale, finVictoire, volume, vol, reveiller, outils: { lire, MORCEAUX, enCours: () => enCours, fete: () => fete, TOUS, NIVEAUX, RECETTES, EXTRAITS, charger, superposer, enregistre, atelier, composer, etat: () => ({ ctx: ctx?.state, musique: !!musique, extraits: Object.keys(EXTRAITS).length }) } };
})();
