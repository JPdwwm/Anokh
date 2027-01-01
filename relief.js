// Cartes en relief : la carte s'incline sous la souris avec un reflet, et son illustration prend de la profondeur.
// L'image n'est pas découpée : chaque point glisse selon sa distance (images/relief/…-p.jpg, faites par profondeur.py),
// si bien qu'un personnage reste attaché à ce qui le porte. Cette carte n'est chargée qu'à la première inclinaison.
// Un élément concerné porte data-r (nom de l'image) ; --px et --py, de -1 à 1, disent où il regarde.
const Relief = (() => {
  const borne = x => Math.max(-1, Math.min(1, x)), etats = new Map(), pretes = new Map(); let adresses = null, boucle = 0, avant = 0, souris = null, dernier = null;
  const FORCE = { main: .045, grand: .034 }; // écart entre le plus proche et le plus lointain, en part de la largeur
  const actif = () => !Mouvement.matches;
  const charger = src => { if (!pretes.has(src)) { const i = new Image(); i.src = src; pretes.set(src, i.decode().then(() => i, () => null)); } return pretes.get(src); };
  // Un seul dessin WebGL pour toutes les cartes, recopié dans la toile de chacune
  const COTE = 1000, textures = new Map(); let gl, toile, lieux;
  function ouvrir() {
    if (gl !== undefined) return gl; toile = document.createElement("canvas"); toile.width = toile.height = COTE; gl = toile.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true }) || null; if (!gl) return gl;
    const pr = gl.createProgram(), nuance = (type, code) => { const n = gl.createShader(type); gl.shaderSource(n, code); gl.compileShader(n); gl.attachShader(pr, n); };
    nuance(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}");
    // On remonte du point affiché au point de l'image ; les bords ne bougent pas
    nuance(gl.FRAGMENT_SHADER, "precision highp float;varying vec2 v;uniform sampler2D i,p;uniform vec2 d;void main(){vec2 b=smoothstep(0.,.14,v)*smoothstep(0.,.14,1.-v),q=v;for(int n=0;n<5;n++)q=v-d*b*(texture2D(p,q).r-.5);gl_FragColor=texture2D(i,q);}");
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return gl = null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(pr, "p"), 1); lieux = gl.getUniformLocation(pr, "d");
    toile.addEventListener("webglcontextlost", () => { gl = null; textures.clear(); document.querySelectorAll("canvas.profond").forEach(c => c.remove()); });
    return gl;
  }
  function texture(i) {
    if (textures.has(i)) return textures.get(i); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
    for (const c of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, c, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    if (textures.size > 23) { const [v, x] = textures.entries().next().value; gl.deleteTexture(x); textures.delete(v); } textures.set(i, t); return t;
  }
  function peindre(c, x, y) {
    if (!gl) return; const { image, profondeur } = c, l = c.width, h = c.height, a = texture(image), b = texture(profondeur);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b);
    gl.viewport(0, 0, l, h); gl.uniform2f(lieux, x * c.force, y * c.force * l / h * .8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); c.trait.drawImage(toile, 0, COTE - h, l, h, 0, 0, l, h);
  }
  // Ajoute le reflet et l'image en profondeur ; sans WebGL, sans carte de profondeur ou en effets allégés, la carte s'incline d'un bloc
  async function habiller(el) {
    if (el.classList.contains("relief")) return; el.classList.add("relief");
    const art = el.querySelector(".art") || el, grand = el.classList.contains("tableau"), r = document.createElement("i"); r.className = "reflet"; art.append(r);
    if (Mouvement.leger || !adresses || !ouvrir()) return;
    const a = adresses(el.dataset.r, grand), [image, profondeur] = await Promise.all([a.image, a.profondeur].map(charger)); if (!image || !profondeur || !gl) return;
    if (!el.classList.contains("relief") || art.querySelector(".profond")) return;
    const c = document.createElement("canvas"), k = Math.min(1, COTE / image.naturalWidth, COTE / image.naturalHeight); c.className = "profond"; c.width = image.naturalWidth * k; c.height = image.naturalHeight * k;
    const img = art.querySelector("img"); if (img) c.style.objectPosition = getComputedStyle(img).objectPosition;
    Object.assign(c, { image, profondeur, force: grand ? FORCE.grand : FORCE.main, trait: c.getContext("2d", { alpha: false }) });
    try { peindre(c, +el.style.getPropertyValue("--px") || 0, +el.style.getPropertyValue("--py") || 0); } catch { gl = null; return; } // page ouverte depuis un dossier : images refusées par WebGL
    art.querySelector(".reflet").before(c); el.profond = c;
  }
  function deshabiller(el) { el.classList.remove("relief"); el.querySelectorAll(".reflet,.profond").forEach(e => e.remove()); el.profond = null; el.style.removeProperty("--px"); el.style.removeProperty("--py"); }
  const orienter = (el, x, y) => { el.style.setProperty("--px", x.toFixed(3)); el.style.setProperty("--py", y.toFixed(3)); if (el.profond) peindre(el.profond, x, y); };
  function pas(t) {
    boucle = 0; const dt = Math.min(.05, Math.max(.001, (t - avant) / 1000)), k = 1 - Math.exp(-dt * 13); avant = t;
    for (const [el, e] of etats) {
      if (!el.isConnected || !actif()) { etats.delete(el); if (el.isConnected) deshabiller(el); continue; }
      if (e.berce && !e.tenu) { e.tx = Math.sin(t / 1300) * .55; e.ty = Math.cos(t / 1700) * .4; } // l'image agrandie se balance seule
      e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; orienter(el, e.x, e.y);
      if (e.part && Math.abs(e.x) + Math.abs(e.y) < .02) { etats.delete(el); deshabiller(el); }
    }
    if (etats.size) relancer();
  }
  const relancer = () => { if (!boucle) { if (!etats.size) return; boucle = requestAnimationFrame(pas); } };
  function suivre(el, x, y) {
    let e = etats.get(el);
    if (!e) { const r = el.getBoundingClientRect(); etats.set(el, e = { r, x: 0, y: 0, tx: 0, ty: 0 }); if (etats.size === 1) avant = performance.now(); habiller(el); }
    e.part = false; e.tenu = true; e.tx = borne((x - e.r.left) / e.r.width * 2 - 1); e.ty = borne((y - e.r.top) / e.r.height * 2 - 1); relancer(); return e;
  }
  const lacher = el => { const e = etats.get(el); if (e) { e.tenu = false; if (!e.berce) { e.part = true; e.tx = e.ty = 0; } } };
  function survoler(el, x, y) { if (dernier && dernier !== el) lacher(dernier); dernier = el; return el && suivre(el, x, y); }
  addEventListener("pointermove", ev => {
    const cible = ev.target.closest?.(".tableau[data-r]") || (ev.pointerType === "mouse" && !ev.buttons ? ev.target.closest?.("#main .carte[data-r]") : null);
    souris = ev.pointerType === "mouse" ? { x: ev.clientX, y: ev.clientY } : null;
    if (actif()) survoler(cible || null, ev.clientX, ev.clientY);
  }, { passive: true });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, ev => { if (ev.pointerType !== "mouse") survoler(null); });
  document.documentElement.addEventListener("pointerleave", () => { souris = null; survoler(null); });
  for (const t of ["scroll", "resize"]) addEventListener(t, () => { for (const [el, e] of etats) if (e.berce) e.r = el.getBoundingClientRect(); else { etats.delete(el); deshabiller(el); } }, { capture: true, passive: true });
  return {
    brancher(f) { adresses = f; },
    // Le jeu vient de redessiner la main : la carte sous la souris reprend la même inclinaison, sans à-coup
    reprendre() {
      if (!souris || !actif()) return; const vieux = dernier && !dernier.isConnected ? etats.get(dernier) : null;
      const el = document.elementFromPoint(souris.x, souris.y)?.closest("#main .carte[data-r]"); if (!el || etats.has(el)) return;
      const e = survoler(el, souris.x, souris.y); if (vieux) { e.x = vieux.x; e.y = vieux.y; orienter(el, e.x, e.y); }
    },
    // Carte tenue : elle penche selon sa vitesse (pixels par seconde). Rend la rotation à ajouter à son déplacement
    porter(el, vx, vy) {
      if (!actif() || !el.dataset.r) return ""; habiller(el); const e = el.relief ||= { x: 0, y: 0 };
      e.x += (borne(vx / 900) - e.x) * .16; e.y += (borne(vy / 900) - e.y) * .16; orienter(el, e.x, e.y);
      return ` perspective(620px) rotateX(${(-e.y * 22).toFixed(2)}deg) rotateY(${(e.x * 26).toFixed(2)}deg)`;
    },
    // Image agrandie : bercée tant que rien ne la touche
    bercer(el) { if (!actif()) return; const e = { r: el.getBoundingClientRect(), x: 0, y: 0, tx: 0, ty: 0, berce: !Mouvement.leger }; if (Mouvement.leger) return; etats.set(el, e); avant = performance.now(); habiller(el); relancer(); },
    nombre: () => etats.size,
  };
})();
