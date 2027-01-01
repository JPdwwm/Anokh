// Moteur graphique des effets : WebGL 2, sans bibliothèque. Un canvas transparent couvre la page.
// Toutes les particules partent en un seul dessin par image ; le type choisit le rendu dans le fragment shader.
// Les couleurs « lumière » sortent avec un alpha nul : elles s'ajoutent au jeu au lieu de le masquer.
// Sans WebGL 2, ou si la carte graphique décroche, Effets2D (effets2d.js) prend le relais.
const Effets = (() => {
  const calme = Mouvement, secours = Effets2D();
  const T = { trait: 0, fumee: 1, feu: 2, eclat: 3, onde: 4, debris: 5, taille: 6, rune: 7, braise: 8, rayon: 9, ombre: 10 };
  const VS = `#version 300 es
  layout(location=0) in vec2 coin; layout(location=1) in vec4 pos; layout(location=2) in vec4 par; layout(location=3) in vec4 cou;
  uniform vec2 ecran; out vec2 uv; flat out vec4 p; flat out vec4 c;
  void main(){ uv=coin; p=par; c=cou; float a=par.x; vec2 q=coin*pos.zw; q=vec2(q.x*cos(a)-q.y*sin(a), q.x*sin(a)+q.y*cos(a))+pos.xy; gl_Position=vec4(q/ecran*2.-1.,0.,1.); gl_Position.y*=-1.; }`;
  // p = (angle, type, avancement 0-1, graine)
  const FS = `#version 300 es
  precision highp float; in vec2 uv; flat in vec4 p; flat in vec4 c; uniform sampler2D bruit; out vec4 o;
  float doux(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
  vec3 chaleur(float t){ return vec3(doux(0.,.42,t)*1.5, pow(doux(.06,1.05,t),1.6)*1.3, pow(doux(.5,1.2,t),2.5)*.85); }
  void main(){
    int t=int(p.y+.5); float k=p.z, s=p.w, r=length(uv);
    if(t==0){ float i=exp(-uv.y*uv.y*7.)*doux(1.,-.2,-uv.x)*doux(1.,.75,uv.x); o=vec4((c.rgb*i+vec3(1.)*pow(i,4.)*.6)*c.a*(1.-k*k),0.); }
    else if(t==1){ if(r>1.) discard; vec2 q=uv*.22+vec2(s,s*1.7); float n=texture(bruit,q+vec2(0.,k*.06)).r, m=texture(bruit,q*2.3-vec2(k*.09,0.)).g;
      float d=doux(1.,.15,r+(n-.5)*1.3+(m-.5)*.5+k*.25)*c.a*min(1.,k*10.)*pow(1.-k,1.3); o=vec4(c.rgb*(.55+.9*m-.25*uv.y)*d,d); }
    else if(t==2){ if(r>1.) discard; vec2 q=uv*.28+vec2(s*1.3,s); float n=texture(bruit,q+vec2(0.,k*.35)).r, m=texture(bruit,q*2.1+vec2(0.,k*.5)).g;
      float h=(1.-r)*1.25+(n-.5)*1.5+(m-.5)*.7-k*1.15+.12; h*=doux(1.,.7,r); vec3 f=chaleur(clamp(h,0.,1.2)); float a=doux(.03,.4,h)*c.a; o=vec4(f*mix(vec3(1.),c.rgb*1.3,.25)*a,a*(.92-.5*k)); }
    else if(t==3){ float i=pow(max(0.,1.-r),2.2)*pow(1.-k,2.); o=vec4(c.rgb*i*c.a,0.); }
    else if(t==4){ if(r>1.) discard; float n=texture(bruit,vec2(atan(uv.y,uv.x)*.16,s+k*.2)).r, e=.05+.12*(1.-k), i=doux(e,0.,abs(r-.86+(n-.5)*.08))+.25*doux(.45,.86,r)*step(r,.86); o=vec4(c.rgb*i*c.a*pow(1.-k,1.5),0.); }
    else if(t==5){ float n=texture(bruit,uv*.12+s).r; float d=step(max(abs(uv.x),abs(uv.y)*1.25)+(n-.5)*.9,.72)*min(1.,(1.-k)*4.)*c.a; o=vec4(c.rgb*(.6+.8*n+max(0.,.3-uv.y*.4))*d,d); }
    else if(t==6){ vec2 q=uv+vec2(0.,1.08); float b=length(q), an=atan(q.x,q.y), tete=mix(-1.05,1.25,min(1.,k*2.6)), l=doux(tete-1.5,tete,an)*doux(tete+.05,tete,an)*doux(1.15,.7,abs(an));
      float e=.03+.17*l*(1.-k), i=doux(e,0.,abs(b-1.25))*l; o=vec4((c.rgb*i*1.5+vec3(1.)*pow(i,3.))*c.a*pow(1.-k,.7),0.); }
    else if(t==7){ if(r>1.) discard; float a=atan(uv.y,uv.x)+k*1.6*(s>.5?1.:-1.), g=floor((a+3.1416)*12./6.2832), f=fract((a+3.1416)*12./6.2832), n=fract(sin(g*12.9+floor(s*40.))*43758.5);
      float i=doux(.022,0.,abs(r-.94))+doux(.016,0.,abs(r-.7))+doux(.014,0.,abs(r-.3));
      i+=step(.7,r)*step(r,.94)*(doux(.05,0.,abs(f-.5))*step(.25,n)+doux(.02,0.,abs(r-.82))*step(.25,f)*step(f,.75)*step(n,.7));
      float tr=abs(fract((a+3.1416)*3./6.2832)-.5)*2.; i+=doux(.03,0.,abs(r*cos((tr-.0)*1.047-.0)-.36))*step(r,.7);
      o=vec4(c.rgb*i*c.a*min(1.,k*7.)*pow(1.-k,.8),0.); }
    else if(t==8){ float v=.65+.35*sin(k*40.+s*60.), i=exp(-r*r*5.); o=vec4((c.rgb*i+vec3(1.,.8,.5)*pow(i,6.)*.7)*c.a*v*min(1.,(1.-k)*2.5)*min(1.,k*12.),0.); }
    else if(t==9){ float n=texture(bruit,vec2(uv.x*.3+s,uv.y*.15+k*.5)).r, i=exp(-uv.x*uv.x*5.)*doux(-1.,.4,uv.y)*doux(1.,.85,uv.y)*(.55+.9*n); o=vec4(c.rgb*i*c.a*min(1.,k*8.)*pow(1.-k,1.2),0.); }
    else { float d=doux(1.,.2,r)*c.a*min(1.,k*6.)*min(1.,(1.-k)*2.5); o=vec4(c.rgb*d,d); }
  }`;
  const PLEIN = `#version 300 es
  layout(location=0) in vec2 coin; out vec2 uv; void main(){ uv=coin*.5+.5; gl_Position=vec4(coin,0.,1.); }`;
  const FLOU = `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D image; uniform vec2 pas; uniform float seuil; out vec4 o;
  void main(){ vec3 s=texture(image,uv).rgb*4.; for(int i=0;i<4;i++){ vec2 d=vec2(i<2?-1.:1., (i&1)==0?-1.:1.)*pas; s+=texture(image,uv+d).rgb*2.; s+=texture(image,uv+vec2(d.x*2.,0.)*float(i&1)+vec2(0.,d.y*2.)*float(1-(i&1))).rgb; } o=vec4(max(vec3(0.),s/16.-seuil),1.); }`;
  const FINAL = `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D image, halo; uniform float force; out vec4 o;
  void main(){ vec4 s=texture(image,uv); vec3 l=s.rgb+texture(halo,uv).rgb*force; o=vec4(1.-exp(-l*1.15), clamp(s.a,0.,1.)); }`;

  const toile = document.createElement("canvas"); toile.id = "effets"; toile.setAttribute("aria-hidden", "true");
  let gl = null, G = null, mort = false;
  const NIVEAU = [{ res: 1.5, n: 1, halo: 1 }, { res: 1, n: .75, halo: 1 }, { res: .7, n: .5, halo: 0 }]; // baisse tout seul si l'image ralentit
  let q = matchMedia("(pointer:coarse)").matches ? 1 : 0, lent = 0;

  function ouvrir() {
    if (mort) return false; if (G) return true;
    gl = toile.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) { mort = true; return false; }
    const prog = (v, f) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); return { P, u: n => gl.getUniformLocation(P, n) }; };
    try {
      const flottant = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
      G = { part: prog(VS, FS), flou: prog(PLEIN, FLOU), fin: prog(PLEIN, FINAL), flottant, max: 0, cibles: [], l: 0, h: 0 };
    } catch (e) { console.warn("Effets : WebGL indisponible.", e.message); mort = true; return false; }
    G.coins = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.coins); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    G.inst = gl.createBuffer(); G.vao = gl.createVertexArray(); gl.bindVertexArray(G.vao);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.inst); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    G.vide = gl.createVertexArray(); gl.bindVertexArray(G.vide); gl.bindBuffer(gl.ARRAY_BUFFER, G.coins); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // bruit fractal qui se répète sans couture
    const N = 256, px = new Uint8Array(N * N * 4), doux = t => t * t * (3 - 2 * t);
    for (const [c, base] of [[0, 4], [1, 8]]) { const v = new Float32Array(N * N); let amp = .5; for (let o = 0; o < 5; o++, amp *= .5) { const g = base << o, r = Float32Array.from({ length: g * g }, Math.random); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * g / N, Y = y * g / N, a = X | 0, b = Y | 0, a1 = (a + 1) % g, b1 = (b + 1) % g, fx = doux(X - a), fy = doux(Y - b); v[y * N + x] += amp * ((r[b * g + a] * (1 - fx) + r[b * g + a1] * fx) * (1 - fy) + (r[b1 * g + a] * (1 - fx) + r[b1 * g + a1] * fx) * fy); } } for (let i = 0; i < N * N; i++) px[i * 4 + c] = Math.max(0, Math.min(255, ((v[i] / .97 - .5) * 1.7 + .5) * 255)); }
    G.bruit = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.bruit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return true;
  }
  toile.addEventListener("webglcontextlost", () => { mort = true; G = null; P.length = 0; actif = false; toile.remove(); });
  function dimensionner() {
    const e = Math.min(devicePixelRatio || 1, NIVEAU[Mouvement.leger ? 2 : q].res) * (NIVEAU[Mouvement.leger ? 2 : q].res < 1 ? NIVEAU[Mouvement.leger ? 2 : q].res : 1), l = Math.max(2, Math.round(innerWidth * e)), h = Math.max(2, Math.round(innerHeight * e));
    if (l === G.l && h === G.h) return; G.l = toile.width = l; G.h = toile.height = h;
    for (const c of G.cibles) { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.f); }
    G.cibles = [1, 2, 4, 8].map(d => { // l'image, puis trois tailles de halo
      const w = Math.max(1, l / d | 0), y = Math.max(1, h / d | 0), t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (G.flottant) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, y, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, y, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h: y };
    });
  }

  // --- Particules ---
  const P = [], MAX = 3500; let actif = false, avant = 0, tampon = new Float32Array(0);
  const h = (a, b) => a + Math.random() * (b - a), un = l => l[Math.floor(Math.random() * l.length)];
  // x,y ; vx,vy vitesse ; g gravité ; f frein ; r rayon (ou [largeur, hauteur]) ; r2 rayon final ; c couleur [r,v,b,force] ; vie ; dans = retard
  function ajouter(t, o) { if (P.length < MAX) P.push({ t: T[t], x: 0, y: 0, vx: 0, vy: 0, g: 0, f: 0, a: 0, va: 0, r: 10, c: [1, 1, 1, 1], vie: 1, s: Math.random(), ...o, age: -(o.dans || 0) }); }
  function dessiner(t) {
    if (!actif) return;
    const brut = (t - avant) / 1000 || .016, dt = Math.max(0, Math.min(.04, brut)); avant = t;
    if (brut < .5) { lent = lent * .92 + Math.min(brut, .08) * .08; if (lent > .03 && q < 2) { q++; lent = .016; } }
    let n = 0; for (const p of P) if ((p.age += dt) < p.vie) P[n++] = p; P.length = n;
    if (!n) { actif = false; toile.remove(); return; }
    dimensionner(); if (tampon.length < n * 12) tampon = new Float32Array(n * 24);
    let i = 0;
    for (const sombre of [true, false]) for (const p of P) { // d'abord ce qui masque, ensuite ce qui éclaire
      if (p.age < 0 || (p.t === 1 || p.t === 5 || p.t === 10) !== sombre) continue;
      const k = p.age / p.vie, e = Math.exp(-p.f * dt); p.vx *= e; p.vy = p.vy * e + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      if (p.sol && p.y > p.sol && p.vy > 0) { p.y = p.sol; p.vy *= -.35; p.vx *= .6; p.va *= .4; }
      if (p.onde) p.x += Math.sin(p.age * 3 + p.s * 9) * p.onde * dt;
      let rx = p.r, ry = p.r, a = p.a; if (Array.isArray(p.r)) [rx, ry] = p.r; if (p.r2) { const z = 1 + (p.r2 - 1) * (1 - (1 - k) ** 2.2); rx *= z; ry *= z; }
      if (p.t === 0) { const v = Math.hypot(p.vx, p.vy); a = Math.atan2(p.vy, p.vx); rx = Math.max(ry * 1.2, v * (p.traine || .035)); }
      tampon.set([p.x, p.y, rx, ry, a, p.t, k, p.s, p.c[0], p.c[1], p.c[2], p.c[3] ?? 1], i * 12); i++;
    }
    const C = G.cibles, lier = (u, x, s) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(s, u); }, vers = c => { gl.bindFramebuffer(gl.FRAMEBUFFER, c ? c.f : null); gl.viewport(0, 0, c ? c.w : G.l, c ? c.h : G.h); };
    vers(C[0]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(G.part.P); gl.uniform2f(G.part.u("ecran"), innerWidth, innerHeight); lier(0, G.bruit, G.part.u("bruit"));
    gl.bindVertexArray(G.vao); gl.bindBuffer(gl.ARRAY_BUFFER, G.inst); gl.bufferData(gl.ARRAY_BUFFER, tampon.subarray(0, i * 12), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i);
    gl.bindVertexArray(G.vide); gl.disable(gl.BLEND);
    if (NIVEAU[Mouvement.leger ? 2 : q].halo) {
      gl.useProgram(G.flou.P); const pas = (de, a, s) => { vers(a); lier(0, de.t, G.flou.u("image")); gl.uniform2f(G.flou.u("pas"), 1 / de.w, 1 / de.h); gl.uniform1f(G.flou.u("seuil"), s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      pas(C[0], C[1], .35); pas(C[1], C[2], 0); pas(C[2], C[3], 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pas(C[3], C[2], 0); pas(C[2], C[1], 0); gl.disable(gl.BLEND);
    }
    vers(null); gl.useProgram(G.fin.P); lier(0, C[0].t, G.fin.u("image")); lier(1, C[1].t, G.fin.u("halo")); gl.uniform1f(G.fin.u("force"), NIVEAU[Mouvement.leger ? 2 : q].halo ? .55 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(dessiner);
  }
  function demarrer() { if (actif || !P.length) return; document.body.append(toile); actif = true; avant = performance.now(); lent = .016; requestAnimationFrame(dessiner); }
  const nb = n => Math.max(1, Math.round(n * NIVEAU[Mouvement.leger ? 2 : q].n));
  const cadre = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, l: b.width, h: b.height, haut: b.top, bas: b.bottom, gauche: b.left }; };
  const rond = (b, z) => { const r = Math.min(b.h, b.l * .72) * z; return [r, r]; }; // cercle à la taille d'une case, qu'elle soit large ou haute
  function secouer(force, dans = 0) { document.getElementById("table").animate([0, 7, -6, 4, -3, 1, 0].map((y, i) => ({ transform: `translate(${(i % 2 ? 3 : -3) * force}px,${y * force}px)` })), { duration: 260 + 120 * force, delay: dans * 1000 }); }

  // --- Briques ---
  const OR = [1, .72, .25], BLANC = [1, .95, .8], BRAISE = [1, .38, .08], ROUGE = [1, .12, .06], BLEU = [.35, .75, 1], VERT = [.45, 1, .5], SPECTRE = [.4, 1, .72], VIOLET = [.6, .42, 1], ELEC = [.5, .78, 1], ROSE = [1, .32, .62];
  const teinte = (c, f = 1) => [c[0], c[1], c[2], f];
  const ARMEE = { pacte: { vif: [OR, BLANC, [1, .55, .15]], fumee: [[.62, .66, .7], [.42, .47, .53]], onde: [.75, .85, 1] }, clans: { vif: [BRAISE, OR, ROUGE], fumee: [[.2, .17, .16], [.34, .27, .24]], onde: [1, .45, .12] }, brumes: { vif: [SPECTRE, VIOLET, [.85, 1, .95]], fumee: [[.6, .78, .72], [.5, .44, .68]], onde: [.5, 1, .8] }, orage: { vif: [ELEC, BLANC, [.35, .6, 1]], fumee: [[.42, .5, .64], [.26, .32, .46]], onde: [.55, .8, 1] }, masques: { vif: [ROSE, [1, .85, .93], [.95, .15, .45]], fumee: [[.42, .1, .28], [.16, .05, .12]], onde: [1, .45, .7] }, mercenaires: { vif: [OR, [1, .9, .7], [.8, .5, .25]], fumee: [[.6, .5, .38], [.38, .3, .22]], onde: [1, .85, .6] } };
  const etincelles = (x, y, n, v, coul, o = {}) => { for (let i = 0; i < nb(n); i++) { const a = o.a === undefined ? h(0, 6.283) : o.a + h(-1, 1) * (o.cone ?? .5), w = v * h(.25, 1); ajouter("trait", { x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 620, f: 1.6, r: [1, h(1.3, 3)], c: teinte(un(coul), 1.3), vie: h(.3, .85), ...o.p }); } };
  const fumer = (x, y, n, o = {}) => { for (let i = 0; i < nb(n); i++) { const a = h(0, 6.283), v = h(.1, 1) * (o.v ?? 90); ajouter("fumee", { x: x + h(-1, 1) * (o.l ?? 10), y: y + h(-1, 1) * (o.ht ?? 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, g: o.g ?? -50, f: 1.8, r: h(.6, 1.2) * (o.r ?? 34), r2: 2.1, a: h(0, 6), va: h(-.6, .6), c: teinte(un(o.c), h(.35, .75) * (o.o ?? 1)), vie: h(.7, 1.5) * (o.vie ?? 1), dans: (o.dans || 0) + h(0, .06) }); } };
  const bruler = (x, y, n, o = {}) => { for (let i = 0; i < nb(n); i++) { const a = h(0, 6.283), v = h(0, 1) * (o.v ?? 70); ajouter("feu", { x: x + h(-1, 1) * (o.l ?? 8), y: y + h(-1, 1) * (o.ht ?? 5), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.monte ?? 30), g: o.g ?? -90, f: 1.7, r: h(.6, 1.2) * (o.r ?? 30), r2: 1.6, a: h(0, 6), va: h(-1.4, 1.4), c: teinte(o.c || OR, o.o ?? 1), vie: h(.35, .8) * (o.vie ?? 1), dans: (o.dans || 0) + h(0, o.etale ?? .06) }); } };
  const flash = (x, y, r, c, f = 1, vie = .28, dans = 0) => ajouter("eclat", { x, y, r, c: teinte(c, f), vie, dans });
  const onde = (x, y, r, c, f = 1, vie = .5, plat = .4, dans = 0) => ajouter("onde", { x, y, r: [r * .25, r * .25 * plat], r2: 4, c: teinte(c, f), vie, dans });
  const gravats = (x, y, n, v, coul, sol) => { for (let i = 0; i < nb(n); i++) { const a = h(Math.PI * 1.05, Math.PI * 1.95), w = v * h(.3, 1); ajouter("debris", { x: x + h(-14, 14), y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 900, f: .4, r: h(2.5, 7), a: h(0, 6), va: h(-14, 14), c: teinte(un(coul)), vie: h(.6, 1.2), sol }); } };
  // Voile sombre très bref : sans lui, une lumière posée sur une carte claire ne se verrait pas
  const voile = (b, f = .6, vie = .42, dans = 0) => ajouter("ombre", { x: b.x, y: b.y, r: [b.l * .62, b.h * 1.25], c: [.04, .02, .03, f], vie, dans });
  const taillade = (x, y, r, a, c, f = 1, dans = 0) => ajouter("taille", { x, y, r: [r, r * .8], a, c: teinte(c, f), vie: .34, dans });
  const monter = (b, n, c, o = {}) => { for (let i = 0; i < nb(n); i++) ajouter("braise", { x: b.x + h(-.5, .5) * b.l, y: h(b.y, b.bas), vx: h(-14, 14), vy: h(-150, -40), f: .6, onde: 40, r: h(2.5, 6), c: teinte(un(c), 1.5), vie: h(.7, 1.6), dans: h(0, o.etale ?? .35) }); };
  const brume = (b, n, o = {}) => fumer(b.x, b.bas - 8, n, { c: ARMEE.brumes.fumee, r: 38, l: b.l * .46, ht: 10, v: 55, g: -22, vie: 1.5, o: .8, ...o });
  // Âmes qui filent d'une carte à une autre (vol de vie)
  const ames = (a, b, n, dans = 0) => { for (let i = 0; i < nb(n); i++) { const v = h(.45, .75), x = a.x + h(-.3, .3) * a.l, y = a.y + h(-.3, .3) * a.h; ajouter("braise", { x, y, vx: (b.x - x) / v, vy: (b.y - y) / v, onde: 60, r: h(3, 7), c: teinte(un([SPECTRE, VIOLET, BLANC]), 1.5), vie: v, dans: dans + h(0, .35) }); } };
  // Éclair en zigzag d'un point à un autre : des traits courts, un halo large et un cœur blanc, qui claquent deux fois
  function zigzag(x1, y1, x2, y2, f = 1, dans = 0, branches = true) {
    const D = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, Math.min(16, Math.round(D / 24))), px = -(y2 - y1) / (D || 1), py = (x2 - x1) / (D || 1);
    for (const [quand, vie] of [[0, .13], [.12, .24]]) {
      let ax = x1, ay = y1;
      for (let i = 1; i <= n; i++) {
        const k = i / n, e = i === n ? 0 : h(-1, 1) * Math.min(26, D * .13), bx = x1 + (x2 - x1) * k + px * e, by = y1 + (y2 - y1) * k + py * e, L = Math.hypot(bx - ax, by - ay) || 1, vx = (bx - ax) / L, vy = (by - ay) / L, o = { x: (ax + bx) / 2, y: (ay + by) / 2, vx, vy, traine: L * .72, vie, dans: dans + quand };
        ajouter("trait", { ...o, r: [1, 15 * f], c: teinte(ELEC, .55) }); ajouter("trait", { ...o, r: [1, 4.5 * f], c: teinte([.85, .95, 1], 2) });
        if (branches && quand && i < n && Math.random() < .3) { const a = Math.atan2(vy, vx) + un([-1, 1]) * h(.5, 1), l = h(.12, .28) * D; zigzag(bx, by, bx + Math.cos(a) * l, by + Math.sin(a) * l, f * .5, dans + quand, false); }
        ax = bx; ay = by;
      }
    }
  }
  function foudroyer(b, dans = 0, f = 1) { // la foudre tombe du ciel sur une carte
    voile(b, .7, .75, dans); zigzag(b.x + h(-90, 90), Math.max(-20, b.haut - h(260, 420)), b.x, b.y, f, dans); flash(b.x, b.y, 170 * f, ELEC, 1.5, .3, dans); flash(b.x, b.y, 60 * f, [1, 1, 1], 2, .16, dans);
    etincelles(b.x, b.y, 26 * f, 480, [ELEC, BLANC], { p: { dans } }); onde(b.x, b.bas - 8, b.l * .45, ELEC, .9, .4, .3, dans); fumer(b.x, b.y, 4, { c: ARMEE.orage.fumee, r: 26, dans: dans + .08 });
  }
  function arc(elA, elB, dans = 0) { const a = cadre(elA), b = cadre(elB); voile(b, .55, .55, dans); zigzag(a.x, a.y, b.x, b.y, .85, dans); flash(b.x, b.y, 110, ELEC, 1.2, .26, dans + .04); etincelles(b.x, b.y, 14, 340, [ELEC, BLANC], { p: { dans: dans + .04 } }); }
  // Confettis et pétales : ils jaillissent, puis retombent en tournant
  const PETALES = [[1, .37, .66], [1, .62, .8], [.9, .16, .48], [1, .88, .94], [.12, .04, .08]];
  const petales = (x, y, n, v, o = {}) => { for (let i = 0; i < nb(n); i++) { const a = h(0, 6.283), w = v * h(.25, 1); ajouter("debris", { x: x + h(-1, 1) * (o.l ?? 8), y: y + h(-1, 1) * (o.ht ?? 6), vx: Math.cos(a) * w, vy: Math.sin(a) * w - (o.monte ?? 60), g: 210, f: 2.2, r: h(3, 7), a: h(0, 6), va: h(-9, 9), c: teinte(un(o.c || PETALES)), vie: h(.7, 1.5), dans: (o.dans || 0) + h(0, o.etale ?? .05) }); } };
  function masque(el, dans = 0) { const b = cadre(el); voile(b, .6, .6, dans); flash(b.x, b.y, b.l * .5, ROSE, .8, .4, dans); fumer(b.x, b.y, 9, { c: ARMEE.masques.fumee, r: 30, l: b.l * .36, ht: b.h * .25, dans }); petales(b.x, b.y, 16, 220, { l: b.l * .35, dans }); }
  function visage(el) { const b = cadre(el); flash(b.x, b.y, b.l * .55, [1, .8, .9], 1, .3); onde(b.x, b.y, b.l * .4, ROSE, .9, .4, .6); petales(b.x, b.y, 24, 380, { l: b.l * .3 }); etincelles(b.x, b.y, 12, 380, [ROSE, BLANC]); }
  function explosion(x, y, z, sol, dans = 0) { // z : taille, 1 pour un obus
    flash(x, y, 190 * z, [1, .75, .4], 1.5, .3, dans); flash(x, y, 60 * z, BLANC, 2, .16, dans); onde(x, y, 125 * z, [1, .7, .35], 1, .45, .55, dans);
    bruler(x, y, 15 * z, { r: 34 * z, v: 150 * z, l: 12, dans, etale: .05 }); fumer(x, y - 6, 9 * z, { r: 34 * z, v: 100 * z, c: [[.16, .14, .13], [.3, .26, .23]], dans: dans + .08, vie: 1.15, g: -70 });
    etincelles(x, y, 30 * z, 620 * z, [OR, BLANC, BRAISE], { p: { dans } }); if (!dans) gravats(x, y, 11 * z, 430 * z, [[.2, .17, .14], [.35, .3, .25]], sol);
  }

  // --- Tir : départ, traînée, choc ---
  function depart(el, arme, versY) {
    const b = cadre(el), s = Math.sign(versY - b.y) || -1, y = b.y + s * b.h * .4, a = s * Math.PI / 2;
    if (arme === "obus") { flash(b.x, y, 120, OR, 1.4, .2); bruler(b.x, y, 8, { r: 22, v: 40, monte: -s * 160 }); fumer(b.x, y, 8, { c: ARMEE.pacte.fumee, r: 30, v: 120 }); etincelles(b.x, y, 14, 480, [OR, BLANC], { a, cone: .45 }); }
    else if (arme === "balle") { flash(b.x, y, 80, BLANC, 1.4, .13); etincelles(b.x, y, 10, 520, [BLANC, OR], { a, cone: .25 }); fumer(b.x, y, 4, { c: ARMEE.pacte.fumee, r: 18, v: 60 }); }
    else if (arme === "ame") { flash(b.x, y, 110, SPECTRE, 1, .35); fumer(b.x, y, 5, { c: ARMEE.brumes.fumee, r: 20, v: 50 }); }
    else if (arme === "eclair") { flash(b.x, y, 120, ELEC, 1.2, .2); etincelles(b.x, y, 14, 380, [ELEC, BLANC], { a, cone: .8 }); }
    else if (arme === "masque") { flash(b.x, y, 100, ROSE, 1, .3); petales(b.x, y, 8, 160); }
    else if (arme === "feu") { flash(b.x, y, 110, BRAISE, 1.1, .3); bruler(b.x, y, 8, { r: 24, v: 60 }); }
  }
  function trainee(arme, [x, y], [dx, dy]) {
    const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, bx = x - ux * 30, by = y - uy * 30;
    if (arme === "obus") { fumer(bx, by, 1, { c: [[.5, .48, .46]], r: 13, v: 14, l: 3, g: -14, vie: .6 }); bruler(bx, by, 1, { r: 11, v: 10, l: 2, vie: .5 }); }
    else if (arme === "ame") { fumer(bx, by, 1, { c: ARMEE.brumes.fumee, r: 15, v: 16, l: 4, vie: .6 }); for (let i = 0; i < 2; i++) ajouter("braise", { x: bx + h(-8, 8), y: by + h(-8, 8), vx: h(-40, 40), vy: h(-40, 40), onde: 60, r: h(3, 6), c: teinte(un([SPECTRE, VIOLET]), 1.4), vie: h(.3, .6) }); flash(x, y, 60, SPECTRE, .3, .12); }
    else if (arme === "feu") { bruler(bx, by, 3, { r: 20, v: 34, l: 6 }); etincelles(bx, by, 1, 120, [BRAISE, OR], { p: { g: -40 } }); flash(x, y, 70, BRAISE, .35, .12); }
    else if (arme === "eclair") { zigzag(bx - ux * 34, by - uy * 34, x, y, .55, 0, false); flash(x, y, 70, ELEC, .4, .12); }
    else if (arme === "masque") { petales(bx, by, 2, 50, { monte: 0 }); flash(x, y, 60, ROSE, .35, .12); }
    else if (arme === "balle") ajouter("trait", { x, y, vx: ux * 900, vy: uy * 900, f: 6, r: [1, 3], traine: .09, c: teinte(BLANC, 1.4), vie: .12 });
    else ajouter("trait", { x: bx, y: by, vx: ux * 260, vy: uy * 260, f: 7, r: [1, arme === "fleche" ? 2 : 4], traine: .16, c: teinte(arme === "griffe" ? ROUGE : BLANC, .35), vie: .16 });
  }
  function choc(el, armee, arme) {
    const b = cadre(el), { x, y } = b, sol = b.bas + 6, V = ARMEE[armee].vif; voile(b, arme === "fleche" || arme === "balle" ? .45 : .65, arme === "obus" || arme === "feu" ? .75 : .42);
    if (arme === "obus") { explosion(x, y, 1, sol); secouer(1); }
    else if (arme === "eclair") { foudroyer(b); for (const s of [-1, 1]) zigzag(x, y, x + s * b.l * .42, y + h(-.4, .4) * b.h, .6, .06); secouer(.5); }
    else if (arme === "ame") { flash(x, y, 160, SPECTRE, 1.2, .4); onde(x, y, 110, VIOLET, 1, .5, .8); monter(b, 26, [SPECTRE, VIOLET, BLANC], { etale: .25 }); fumer(x, y, 9, { c: ARMEE.brumes.fumee, r: 34, l: b.l * .25 }); secouer(.35); }
    else if (arme === "feu") { flash(x, y, 170, BRAISE, 1.3, .4); bruler(x, y, 20, { r: 36, v: 150, l: b.l * .18, vie: 1.15 }); bruler(x, b.bas - 8, 14, { r: 20, v: 20, l: b.l * .4, etale: .5, vie: 1.2 }); fumer(x, y, 6, { c: ARMEE.clans.fumee, r: 34, dans: .15 }); etincelles(x, y, 24, 380, [BRAISE, OR], { p: { g: -60, vie: .9 } }); secouer(.6); }
    else if (arme === "balle") { flash(x, y, 90, BLANC, 1.2, .16); etincelles(x, y, 22, 520, [BLANC, OR]); fumer(x, y, 4, { c: [[.5, .47, .43]], r: 20, v: 50 }); gravats(x, y, 5, 260, [[.35, .3, .25]], sol); }
    else if (arme === "fleche") { flash(x, y, 60, BLANC, .8, .16); etincelles(x, y, 12, 330, [BLANC, OR]); fumer(x, y, 4, { c: [[.55, .5, .44]], r: 16, v: 60 }); }
    else if (arme === "lance") { flash(x, y, 100, V[0], 1.1, .2); for (const s of [-1, 1]) etincelles(x, y, 13, 560, V, { a: s * Math.PI / 2, cone: .3 }); onde(x, y, 80, V[1], .9, .32, .8); }
    else if (arme === "griffe") { for (let i = -1; i < 2; i++) taillade(x + i * 24, y, 74, .5, [1, .25, .1], 1.2, (i + 1) * .045); flash(x, y, 100, ROUGE, .8, .25); etincelles(x, y, 16, 380, [ROUGE, BRAISE]); secouer(.35); }
    else if (arme === "hache") { taillade(x, y, 96, .7, V[0], 1.5); taillade(x, y, 88, -.8, V[1], 1.3, .1); flash(x, y, 130, V[0], 1, .25); etincelles(x, y, 28, 540, V); gravats(x, y, 6, 300, [[.4, .35, .3]], sol); secouer(.6); }
    else { taillade(x, y, 92, -.6, [.8, .9, 1], 1.5); flash(x, y, 110, BLANC, .9, .2); etincelles(x, y, 24, 520, [BLANC, OR]); }
  }

  // --- Arrivée sur le terrain ---
  function arrivee(el, armee, force, id) {
    const b = cadre(el), S = ARMEE[armee], bas = b.bas - 6, z = Math.min(1.35, .7 + b.l / 500) * force; if (force > 1.3 || ["canon", "sapeurs", "braises", "wyvernes"].includes(id)) voile(b, .5, .9);
    flash(b.x, bas, b.l * .55 * force, S.vif[0], .6, .3); onde(b.x, bas, b.l * .62 * force, S.onde, .9, .55, .32);
    for (let i = 0; i < nb(26 * z); i++) { const c = h(-1, 1); ajouter("fumee", { x: b.x + c * b.l / 2, y: bas + h(-6, 6), vx: c * h(90, 260) * force, vy: h(-50, 10), g: -40, f: 2, r: h(16, 34) * (.7 + .4 * force), r2: 2, a: h(0, 6), va: h(-.6, .6), c: teinte(un(S.fumee), h(.35, .75)), vie: h(.7, 1.4) * (.8 + .2 * force), dans: h(0, .06) }); }
    for (let i = 0; i < nb(30 * z); i++) { const a = h(Math.PI * 1.08, Math.PI * 1.92), v = h(160, 560) * (.75 + .25 * force); ajouter("trait", { x: b.x + h(-.48, .48) * b.l, y: bas, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, g: armee === "clans" ? 200 : armee === "brumes" ? 60 : 700, f: 1.4, r: [1, h(1.3, 3)], c: teinte(un(S.vif), 1.3), vie: h(.35, .95) }); }
    if (armee === "clans") monter(b, 14 * z, [BRAISE, OR], { etale: .2 });
    if (armee === "brumes") { brume(b, 14 * z); monter(b, 16 * z, [SPECTRE, VIOLET], { etale: .4 }); }
    if (armee === "orage") { for (let i = 0; i < (force > 1.3 ? 4 : 2); i++) zigzag(b.x, bas, b.x + (i % 2 ? 1 : -1) * b.l * h(.3, .5), bas - h(0, .8) * b.h, .55, .03 + i * .04); if (["foudriers", "baliste", "carillon", "griffons", "leviathan"].includes(id)) foudroyer(b, .08, force); if (["faucons", "nuees", "griffons", "nef", "lames"].includes(id)) for (let i = 0; i < nb(16); i++) ajouter("trait", { x: b.gauche - 20, y: h(b.haut, b.bas), vx: h(500, 900), vy: h(-30, 30), f: 1.2, r: [1, h(2, 4)], traine: .12, c: teinte([.8, .9, 1], .5), vie: h(.3, .6), dans: h(0, .25) }); }
    if (armee === "masques") { petales(b.x, bas, 26 * z, 330 * force, { l: b.l * .42, monte: 190 }); if (id === "feux") for (let i = 0; i < 3; i++) { const x = b.x + (i - 1) * b.l * .32, y = b.y - h(.5, .9) * b.h, c = un([ROSE, OR, [.7, .5, 1]]); flash(x, y, 90, c, 1, .35, .15 + i * .14); etincelles(x, y, 20, 300, [c, BLANC], { p: { g: 160, dans: .15 + i * .14 } }); } }
    if (id === "marionnette") { ajouter("ombre", { x: b.x, y: b.y, r: Math.max(innerWidth, innerHeight) * .8, c: [.05, 0, .03, .6], vie: 1.6 }); for (const s of [-.4, -.15, .15, .4]) ajouter("trait", { x: b.x + s * b.l, y: b.y - 200, vx: 0, vy: 1, r: [1, 2.5], traine: 260, c: teinte([1, .8, .9], .8), vie: 1.1 }); }
    if (id === "leviathan") ajouter("ombre", { x: b.x, y: b.y, r: Math.max(innerWidth, innerHeight) * .8, c: [.01, .02, .07, .6], vie: 1.5 });
    if (["necromants", "sanstete", "vaisseau", "lanterne"].includes(id)) { voile(b, .5, .9); ajouter("rayon", { x: b.x, y: b.y - b.h * .3, r: [b.l * .4, b.h * 1.2], c: teinte(id === "lanterne" ? OR : SPECTRE, .6), vie: 1 }); }
    if (id === "vaisseau") { ajouter("ombre", { x: b.x, y: b.y, r: Math.max(innerWidth, innerHeight) * .8, c: [.02, .04, .06, .55], vie: 1.7 }); for (let i = 0; i < nb(40); i++) fumer(h(0, innerWidth), b.bas + h(-20, 30), 1, { c: S.fumee, r: 60, v: 60, g: -10, vie: 1.6, dans: h(0, .5) }); }
    if (["dragon", "braises", "wyvernes"].includes(id)) { const g = id === "dragon" ? 1.8 : 1; bruler(b.x, bas, 26 * g, { r: 26 * g, v: 40 * g, l: b.l * .46, etale: .45, monte: 70 * g }); flash(b.x, b.y, 200 * g, BRAISE, 1, .7); }
    if (["canon", "sapeurs", "colosse", "bombarde"].includes(id)) { ajouter("rune", { x: b.x, y: b.y, r: rond(b, .9 * force), r2: 1.25, c: teinte(id === "colosse" ? OR : BLEU, 1), vie: 1.1 }); flash(b.x, b.y, 130 * force, id === "colosse" ? OR : BLEU, .7, .6); }
    if (["lanciers", "chariot", "marcheur", "colosse"].includes(id)) for (const s of [-1, 1]) for (let i = 0; i < nb(9); i++) ajouter("fumee", { x: b.x + s * b.l * .47, y: b.y, vx: s * h(160, 380), vy: h(-60, 10), g: -90, f: 2.4, r: h(10, 20), r2: 2.6, a: h(0, 6), c: [.92, .95, .98, h(.4, .8)], vie: h(.5, 1), dans: .15 + i * .035 });
    if (id === "dragon") { ajouter("ombre", { x: b.x, y: b.y, r: Math.max(innerWidth, innerHeight) * .8, c: [0, 0, 0, .55], vie: 1.5 }); etincelles(b.x, bas, 50, 700, [BRAISE, OR], { a: -Math.PI / 2, cone: 1.3, p: { g: 60, vie: 1.4 } }); }
    if (force > 1.3) { gravats(b.x, bas, 14 * force, 420, [[.22, .19, .16], [.38, .33, .28]], b.bas + 10); secouer(force * .75); }
  }

  // --- Effets d'arrivée (entrees.js) ---
  // Jet de flammes d'une unité à une autre
  function souffle(elA, elB, dans = 0) {
    const a = cadre(elA), b = cadre(elB), dx = b.x - a.x, dy = b.y - a.y, v = .34; flash(a.x, a.y, 190, BRAISE, .9, .5, dans);
    for (let i = 0; i < nb(34); i++) { const d = dans + i / 34 * .3, e = h(-1, 1); ajouter("feu", { x: a.x + h(-10, 10), y: a.y + h(-10, 10), vx: (dx + e * b.l * .34) / v, vy: (dy + h(-.4, .4) * b.h) / v, r: h(14, 24), r2: 2.6, a: h(0, 6), va: h(-3, 3), c: teinte(OR, 1), vie: v * h(.95, 1.25), dans: d }); if (i % 2) ajouter("trait", { x: a.x, y: a.y, vx: (dx + e * b.l * .5) / v, vy: (dy + h(-.5, .5) * b.h) / v, r: [1, h(1.5, 3)], c: teinte(un([BRAISE, OR]), 1.3), vie: v, dans: d }); }
  }
  // Le corps se charge, puis la foudre frappe la cible
  function decharge(elA, elB) {
    const a = cadre(elA), b = cadre(elB); flash(a.x, a.y, 240, ELEC, 1.2, .35); for (let i = 0; i < 5; i++) zigzag(a.x, a.y, a.x + h(-.5, .5) * a.l, a.y + h(-.6, .6) * a.h, .6, i * .03, false);
    zigzag(a.x, a.y, b.x, b.y, 1.5, .06); zigzag(a.x, a.y, b.x, b.y, .8, .1); voile(b, .6, .6, .06); flash(b.x, b.y, 190, ELEC, 1.5, .3, .1); etincelles(b.x, b.y, 30, 520, [ELEC, BLANC], { p: { dans: .1 } }); onde(b.x, b.y, b.l * .5, ELEC, 1, .45, .5, .1); secouer(1, .08);
  }
  function rune(el) { const b = cadre(el); ajouter("rune", { x: b.x, y: b.y, r: rond(b, .8), r2: 1.4, c: teinte(BLEU, 1.3), vie: .9 }); etincelles(b.x, b.y, 16, 460, [BLEU, BLANC]); }
  function miroir(el) { const b = cadre(el); voile(b, .45, .6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ajouter("taille", { x: b.x + s * b.l * .28, y: b.y, r: [b.h * .7, b.h * .5], a: 1.57 + s * .16, c: [1, .85, .95, .7], vie: .4, dans: i * .06 }); etincelles(b.x, b.y, 22, 380, [[1, .9, .97], ROSE]); petales(b.x, b.y, 10, 200, { l: b.l * .3 }); }
  function musique(el) { const b = cadre(el); for (let i = 0; i < 3; i++) onde(b.x, b.y, b.l * .55, un([ROSE, OR]), .9, .7, .6, i * .13); petales(b.x, b.y, 16, 300, { l: b.l * .3 }); }

  // --- Ordres, magie, logistique, pouvoirs. Rend le délai (s) avant d'afficher les dégâts ---
  function sort(id, { cibles, cible, allies, chef, chefEnnemi, camp }) {
    const C = cible && cadre(cible), chefB = cadre(chef);
    const aura = (el, c, runes) => { const b = cadre(el); voile(b, .6, 1); ajouter("rayon", { x: b.x, y: b.y - b.h * .3, r: [b.l * .38, b.h * 1.15], c: teinte(c, .75), vie: .95 }); if (runes) ajouter("rune", { x: b.x, y: b.y, r: rond(b, .85), r2: 1.2, c: teinte(c, 1), vie: 1 }); monter(b, 18, [c, BLANC]); flash(b.x, b.y, b.l * .5, c, .6, .5); };
    if (id === "barrage") { ajouter("ombre", { x: innerWidth / 2, y: cadre(camp).y, r: innerWidth, c: [0, 0, 0, .35], vie: 1 });
      cibles.forEach((el, i) => { const b = cadre(el), d = .16 + i * .07; ajouter("trait", { x: b.x - 60 * (d / .16), y: b.y - 700, vx: 60 / .16, vy: 700 / .16, r: [1, 5], traine: .03, c: teinte(OR, 1.6), vie: .16, dans: d - .16 }); voile(b, .6, .6, d); explosion(b.x, b.y, .85, b.bas + 6, d); }); secouer(1.2, .16); return .2; }
    if (id === "pluie") { const b = cadre(camp); ajouter("ombre", { x: b.x, y: b.y, r: [b.l * .75, b.h * 1.1], c: [.05, .02, .02, .6], vie: 1.9 });
      for (let i = 0; i < nb(150); i++) ajouter(i % 3 ? "trait" : "braise", { x: b.gauche + h(-.05, 1.1) * b.l, y: b.haut - h(20, 160), vx: h(-110, -50), vy: h(420, 760), r: i % 3 ? [1, h(1.2, 2.6)] : h(3, 6), c: teinte(un([BRAISE, OR, [.6, .3, .2]]), 1.2), vie: h(.45, .9), dans: h(0, .8) }); cibles.forEach((el, i) => { const e = cadre(el); bruler(e.x, e.bas - 10, 9, { r: 18, v: 20, l: e.l * .4, dans: .22 + i * .06, etale: .4 }); }); return .22; }
    if (id === "eclair" || id === "pouvoir-orage" || id === "chaine") { if (id !== "pouvoir-orage") ajouter("ombre", { x: innerWidth / 2, y: innerHeight / 2, r: innerWidth, c: [.01, .02, .06, .5], vie: .9 }); if (id === "pouvoir-orage") { zigzag(chefB.x, chefB.y, C.x, C.y, .9, .02); flash(C.x, C.y, 130, ELEC, 1.3, .3, .06); etincelles(C.x, C.y, 18, 380, [ELEC, BLANC], { p: { dans: .06 } }); } else { foudroyer(C, .06, id === "chaine" ? 1.35 : 1.1); secouer(id === "chaine" ? 1 : .6, .06); } return .1; }
    if (id === "bourrasque" || id === "vent") { const b = cadre(id === "vent" ? chef.closest("#table") || chef : cible); for (let i = 0; i < nb(id === "vent" ? 60 : 34); i++) ajouter("trait", { x: b.gauche + h(-.2, .5) * b.l, y: h(b.haut, b.bas), vx: h(500, 1000), vy: h(-60, 60), f: .9, r: [1, h(2, 5)], traine: .14, c: teinte([.8, .92, 1], .6), vie: h(.35, .8), dans: h(0, .35) }); fumer(b.x, b.y, 10, { c: ARMEE.orage.fumee, r: 34, v: 200, l: b.l * .4, o: .6 }); return id === "vent" ? 0 : .1; }
    if (id === "surcharge") { foudroyer(C, .04, 1.1); aura(cible, ELEC, true); for (let i = 0; i < 4; i++) zigzag(C.x, C.y, C.x + (i % 2 ? 1 : -1) * C.l * .45, C.y + h(-.5, .5) * C.h, .6, .2 + i * .1); return 0; }
    if (id === "cyclone" || id === "nuages") { ajouter("ombre", { x: chefB.x, y: chefB.y, r: [chefB.l * .7, chefB.h * 2], c: [.03, .05, .1, .6], vie: 1.4 }); for (let i = 0; i < nb(34); i++) { const a = i / 34 * 12.6; ajouter("fumee", { x: chefB.x + Math.cos(a) * chefB.l * .3, y: chefB.y + Math.sin(a) * chefB.h * .6, vx: -Math.sin(a) * 190, vy: Math.cos(a) * 60, f: .8, r: h(18, 36), r2: 1.6, a, c: teinte(un(ARMEE.orage.fumee), .6), vie: h(.8, 1.4), dans: i * .012 }); } zigzag(chefB.x - chefB.l * .2, chefB.y - 90, chefB.x, chefB.y, .8, .3); return 0; }
    if (id === "brouillard") { const b = cadre(camp); for (let i = 0; i < nb(75); i++) ajouter("fumee", { x: b.gauche + h(-.05, 1) * b.l, y: h(b.haut, b.bas), vx: h(20, 90), vy: h(-12, 8), f: .5, r: h(50, 105), r2: 1.6, a: h(0, 6), va: h(-.3, .3), c: teinte(un(ARMEE.brumes.fumee), h(.3, .6)), vie: h(1.3, 2.4), dans: h(0, .5) }); return 0; }
    if (id === "maree" || id === "levee" || id === "pouvoir-brumes") { flash(chefB.x, chefB.y, 220, SPECTRE, .7, .5); brume(chefB, 8); return 0; }
    if (id === "moisson") { voile(C, .7, .6); taillade(C.x, C.y, 120, -.5, SPECTRE, 1.6); ames(C, chefB, 26, .1); return .12; }
    if (id === "drain") { voile(C, .7, 1); flash(C.x, C.y, 150, VIOLET, 1.1, .5); onde(C.x, C.y, 100, SPECTRE, 1, .5, .8); ames(C, chefB, 44); flash(chefB.x, chefB.y, 200, SPECTRE, .9, .5, .6); return .12; }
    if (id === "pouvoir-masques") { petales(C.x, C.y, 14, 260, { l: C.l * .3 }); return 0; }
    if (id === "baiser") { voile(C, .75, 1); flash(C.x, C.y, 160, ROSE, 1.2, .5); fumer(C.x, C.y, 16, { c: [[.5, .08, .3], [.2, .32, .1], [.24, .04, .16]], r: 36, l: C.l * .36, vie: 1.3 }); monter(C, 22, [ROSE, [.6, .9, .3]]); petales(C.x, C.y, 14, 240); return .14; }
    if (id === "miroirs") { voile(C, .5, .8); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ajouter("taille", { x: C.x + s * C.l * .3, y: C.y, r: [C.h * .7, C.h * .5], a: 1.57 + s * .16, c: [1, .85, .95, .7], vie: .4, dans: i * .07 }); etincelles(C.x, C.y, 30, 420, [[1, .9, .97], ROSE]); return .1; }
    if (id === "bal") { const b = cadre(camp); petales(b.x, b.haut + 20, 70, 260, { l: b.l * .48, ht: 20, etale: .6 }); flash(b.x, b.y, b.l * .5, ROSE, .5, .7); return .12; }
    if (id === "fauxordres") { voile(C, .5, .7); fumer(C.x, C.y, 14, { c: ARMEE.masques.fumee, r: 34, v: 190, l: C.l * .4 }); petales(C.x, C.y, 12, 260); return .1; }
    if (id === "larcin" || id === "loge") { flash(chefB.x, chefB.y, 200, ROSE, .7, .5); fumer(chefB.x, chefB.y, 10, { c: ARMEE.masques.fumee, r: 30, l: chefB.l * .4 }); petales(chefB.x, chefB.y, 20, 260, { l: chefB.l * .3 }); return .1; }
    if (id === "malediction") { voile(C, .75, 1.2); ajouter("rune", { x: C.x, y: C.y, r: rond(C, .9), r2: .8, c: teinte(VIOLET, 1.3), vie: 1.2 }); fumer(C.x, C.y, 14, { c: [[.3, .2, .45], [.18, .12, .28]], r: 36, l: C.l * .4 }); monter(C, 18, [VIOLET, SPECTRE]); return .1; }
    if (id === "serment") { aura(cible, SPECTRE, true); brume(C, 8); return 0; }
    if (id === "embuscade") { voile(C, .7, .5); taillade(C.x - 12, C.y, 96, .7, [1, .5, .2], 1.4); taillade(C.x + 12, C.y, 96, -.8, [1, .8, .5], 1.4, .09); fumer(C.x, C.y, 12, { c: ARMEE.clans.fumee, r: 34, l: C.l * .4 }); etincelles(C.x, C.y, 26, 480, ARMEE.clans.vif); secouer(.7); return 0; }
    if (id === "offrande" || id === "contrat") { flash(chefB.x, chefB.y, 260, ROUGE, 1.1, .6); fumer(chefB.x, chefB.y, 12, { c: [[.5, .04, .04], [.3, .02, .03]], r: 32, l: chefB.l * .4 }); monter(chefB, 34, [ROUGE, [1, .3, .2]]); return 0; }
    if (id === "ligne") { const b = cadre(camp); for (const el of allies) { const e = cadre(el); voile(e, .45, 1); ajouter("onde", { x: e.x, y: e.y, r: [e.l * .5, e.h * .75], r2: 1.12, c: teinte(BLEU, 1.1), vie: .9 }); } for (let i = 0; i < 5; i++) ajouter("rune", { x: b.gauche + b.l * (.1 + .2 * i), y: b.haut + 14, r: 34, c: teinte(BLEU, 1), vie: 1.1, dans: Math.abs(i - 2) * .08 }); ajouter("rayon", { x: b.x, y: b.haut + 10, r: [b.l * .55, 46], c: teinte(BLEU, .8), vie: .8 }); return 0; }
    if (id === "cri") { for (let i = 0; i < 3; i++) onde(chefB.x, chefB.y, innerWidth * .4, BRAISE, .8, .8, .6, i * .14); allies.forEach(el => { const e = cadre(el); bruler(e.x, e.bas - 6, 10, { r: 18, v: 14, l: e.l * .42, monte: 60, etale: .35, dans: .15 }); }); secouer(.6); return 0; }
    if (id === "esprit") { const b = C; for (let i = 0; i < nb(46); i++) { const a = i / 46 * 12.6; ajouter("braise", { x: b.x + Math.cos(a) * b.l * .42, y: b.bas - i / 46 * b.h * 1.3, vx: -Math.sin(a) * 90, vy: -50, r: h(3, 7), c: teinte(un([OR, BRAISE, [.8, .9, 1]]), 1.5), vie: .9, dans: i * .012 }); } aura(cible, [1, .6, .25], true); return 0; }
    if (id === "assaut") { voile(C, .55, .9); bruler(C.x, C.bas - 6, 22, { r: 24, v: 20, l: C.l * .44, monte: 80, etale: .4 }); onde(C.x, C.y, C.l * .6, BRAISE, 1, .5, .5); monter(C, 20, [BRAISE, OR]); return 0; }
    if (id === "reparations" || id === "pouvoir-pacte") { aura(cible, VERT, false); etincelles(C.x, C.y, 18, 300, [BLANC, OR]); return 0; }
    if (id === "pouvoir-clans") { aura(cible, BRAISE, false); bruler(C.x, C.bas - 6, 12, { r: 20, v: 14, l: C.l * .4, monte: 60, etale: .3 }); return 0; }
    // logistique, Convoi, Butin : reflets dorés et vapeur sur le chef
    flash(chefB.x, chefB.y, 220, OR, .7, .5); monter(chefB, 24, [OR, BLANC]); if (["train", "atelier", "depot", "convoi", "coffre"].includes(id)) fumer(chefB.x, chefB.y, 8, { c: ARMEE.pacte.fumee, r: 28, l: chefB.l * .4 }); return 0;
  }
  // Une carte qui se consume (p : avancement, le feu monte) ou se défait en runes (de haut en bas) ; appelé à chaque image
  let cercle = 0;
  function carte(r, armee, p, dt) {
    const x = r.x + r.l / 2, combien = v => { const n = v * dt * NIVEAU[Mouvement.leger ? 2 : q].n; return Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); };
    if (armee === "clans") {
      const y = r.y + r.h * (1 - p);
      for (let i = combien(55); i--;) ajouter("feu", { x: r.x + h(.04, .96) * r.l, y: y + h(-.09, .07) * r.h, vx: h(-14, 14), vy: h(-110, -40), g: -80, f: 1, r: h(12, 26), r2: 1.4, a: h(0, 6), va: h(-1, 1), c: teinte(OR, .9), vie: h(.25, .55) });
      for (let i = combien(70); i--;) ajouter("braise", { x: r.x + h(0, 1) * r.l, y, vx: h(-40, 40), vy: h(-220, -70), f: .5, onde: 50, r: h(2, 5), c: teinte(un([BRAISE, OR]), 1.5), vie: h(.6, 1.4) });
      for (let i = combien(9); i--;) fumer(x, y - 20, 1, { c: ARMEE.clans.fumee, r: 26, l: r.l * .4, o: .6 });
    } else if (armee === "orage") {
      const y = r.y + r.h * p;
      if (Math.random() < dt * 13) { const c = un([-1, 1]); zigzag(x + c * h(.3, .6) * r.l, r.y + h(-.1, .3) * r.h, x - c * h(0, .4) * r.l, r.y + h(.5, 1) * r.h, .8, 0); flash(x, r.y + r.h * h(.3, .7), r.h * .6, ELEC, .5, .18); }
      for (let i = combien(60); i--;) ajouter("trait", { x: r.x + h(0, 1) * r.l, y: r.y + h(0, 1) * r.h, vx: h(-240, 240), vy: h(-260, 60), g: 420, f: 1.4, r: [1, h(1.3, 3)], c: teinte(un([ELEC, BLANC]), 1.3), vie: h(.3, .7) });
    } else if (armee === "masques") {
      for (let i = combien(70); i--;) petales(r.x + h(0, 1) * r.l, r.y + h(0, 1) * r.h, 1, 190, { monte: 20 });
      for (let i = combien(26); i--;) ajouter("braise", { x: r.x + h(0, 1) * r.l, y: r.y + h(0, 1) * r.h, vx: h(-40, 40), vy: h(-110, -20), f: .6, onde: 45, r: h(2, 5), c: teinte(un([ROSE, BLANC]), 1.4), vie: h(.6, 1.3) });
    } else if (armee === "brumes") {
      for (let i = combien(34); i--;) ajouter("fumee", { x: r.x + h(0, 1) * r.l, y: r.y + h(.05, 1) * r.h, vx: h(-70, 70), vy: h(-30, 10), g: -12, f: .8, r: h(24, 52), r2: 2, a: h(0, 6), va: h(-.4, .4), c: teinte(un(ARMEE.brumes.fumee), h(.25, .5) * Math.min(1, .3 + p)), vie: h(.7, 1.5) });
      for (let i = combien(34); i--;) ajouter("braise", { x: r.x + h(0, 1) * r.l, y: r.y + h(0, 1) * r.h, vx: h(-30, 30), vy: h(-90, -20), f: .6, onde: 55, r: h(2, 5), c: teinte(un([SPECTRE, VIOLET]), 1.4), vie: h(.7, 1.5) });
    } else {
      if (performance.now() - cercle > 900) { cercle = performance.now(); ajouter("rune", { x, y: r.y + r.h / 2, r: [r.h * .5, r.h * .5], r2: 1.15, c: teinte(BLEU, 1), vie: 1.3 }); flash(x, r.y + r.h / 2, r.h * .7, BLEU, .55, .6); }
      for (let i = combien(75); i--;) ajouter("braise", { x: r.x + h(0, 1) * r.l, y: r.y + r.h * p + h(-12, 12), vx: h(-30, 30), vy: h(-150, -40), f: .6, onde: 40, r: h(2, 5), c: teinte(un([BLEU, BLANC, [.5, .9, 1]]), 1.4), vie: h(.5, 1.2) });
    }
  }
  // Une unité tombée se relève, ou un Revenant sort de terre
  function releve(el) {
    const b = cadre(el); voile(b, .55, 1); brume(b, 16); ajouter("rayon", { x: b.x, y: b.y - b.h * .25, r: [b.l * .34, b.h * 1.1], c: teinte(SPECTRE, .85), vie: 1 });
    monter(b, 26, [SPECTRE, VIOLET, BLANC], { etale: .45 }); onde(b.x, b.bas - 6, b.l * .55, SPECTRE, .9, .6, .3);
  }
  function detruite(el, armee) {
    const b = cadre(el), S = ARMEE[armee]; voile(b, .6, .7); flash(b.x, b.y, b.l * .6, S.vif[0], .9, .35);
    for (let i = 0; i < nb(34); i++) ajouter("debris", { x: b.x + h(-.48, .48) * b.l, y: h(b.haut, b.bas), vx: h(-150, 150), vy: h(-300, -40), g: 820, f: .5, r: h(3, 9), a: h(0, 6), va: h(-10, 10), c: teinte(armee === "pacte" ? un([[.6, .43, .18], [.3, .34, .38], [.75, .75, .7]]) : un(armee === "masques" ? PETALES : armee === "orage" ? [[.62, .7, .8], [.25, .35, .55], [.8, .72, .45]] : armee === "brumes" ? [[.82, .84, .74], [.55, .6, .54], [.3, .26, .4]] : [[.78, .7, .55], [.3, .14, .08], [.2, .17, .15]])), vie: h(.6, 1.2), sol: b.bas + 8 });
    fumer(b.x, b.y, 14, { c: S.fumee, r: 32, l: b.l * .42, ht: b.h * .3 }); monter(b, 22, S.vif); if (armee === "clans") bruler(b.x, b.y, 10, { r: 26, l: b.l * .36 });
  }
  function finale(gagne) {
    if (gagne) for (let i = 0; i < 7; i++) { const x = innerWidth * h(.12, .75), y = innerHeight * h(.12, .5), d = .4 + i * .38, c = un([OR, BLEU, VERT, BRAISE, [1, .5, .9]]); ajouter("trait", { x, y: y + 300, vy: -300 / .35, r: [1, 3], c: teinte(OR, 1.2), vie: .35, dans: d - .35 }); flash(x, y, 200, c, 1, .4, d); etincelles(x, y, 60, 400, [c, BLANC], { p: { g: 130, f: 1.9, dans: d, vie: 1.4 } }); }
    else { ajouter("ombre", { x: innerWidth / 2, y: innerHeight / 2, r: Math.max(innerWidth, innerHeight), c: [.03, .01, .01, .6], vie: 4 }); for (let i = 0; i < nb(110); i++) ajouter("braise", { x: h(0, innerWidth), y: -10, vx: h(-30, 10), vy: h(90, 220), onde: 30, r: h(2, 5), c: teinte(un([BRAISE, [.6, .5, .45]]), 1), vie: 3.4, dans: h(0, 1.6) }); }
  }
  // Un effet ne doit jamais bloquer la partie
  // Prépare la carte graphique dès que la page est au repos, sinon le premier effet saccaderait
  for (const e of ["load", "mouvement"]) addEventListener(e, () => (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { if (!calme.matches && ouvrir()) dimensionner(); }));
  const sur = (f, f2) => (...a) => { if (calme.matches || !a[0] || document.hidden) return 0; if (!ouvrir()) return f2?.(...a) || 0; try { const r = f(...a); demarrer(); return r || 0; } catch (e) { console.warn("Effets :", e.message); return 0; } };
  const fin = sur((_, g) => finale(g));
  return { arrivee: sur(arrivee, (el, f, z) => secours.arrivee(el, f, z)), impact: sur(choc, (el, f) => secours.impact(el, f)), depart: sur(depart), trainee: sur(trainee), sort: sur(sort), carte: sur(carte), detruite: sur(detruite), arc: sur(arc), foudre: sur(el => foudroyer(cadre(el))), souffle: sur(souffle), decharge: sur(decharge), rune: sur(rune), miroir: sur(miroir), onde: sur(musique), ames: sur((a, b) => { a = cadre(a); b = cadre(b); flash(a.x, a.y, 160, SPECTRE, .7, .5); ames(a, b, 40); }), releve: sur(releve), masque: sur(masque), visage: sur(visage), fin: g => fin(1, g), nombre: () => P.length + secours.nombre(), etat: () => ({ webgl: !!G, niveau: q, n: P.length }), _: { T, forcer: n => { q = n; }, couper: () => { mort = true; G = null; } } };
})();
