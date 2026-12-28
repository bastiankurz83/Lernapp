'use strict';
// Die begehbaren Räume. Jeder Raum ist ein gerendertes Bild mit Tiefenbild. Gebaute Teile liegen als Flicken darauf
// (mit echtem Licht und Schatten gerendert) und haben eigene Bewegungsbilder. WebGL macht daraus räumliche Tiefe.
// Ohne WebGL oder bei "Bewegung reduzieren" wird dasselbe Bild flach gezeichnet. Maße der Teile: welt.js
const bewegung = matchMedia('(prefers-reduced-motion:reduce)');
const ruhig = { get matches() { return bewegung.matches || (typeof S !== 'undefined' && !!S.ruhig); } };
const Buehne = (() => {
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D bild,tiefe;uniform vec2 zoom,mitte,blick,boden;uniform float t,seite,aussen,blitz;uniform vec4 lo[5];uniform vec3 lf[5];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 u=mitte+(v-.5)*zoom,o=u;float d=texture2D(tiefe,u).r;
 for(int i=0;i<4;i++){u=o+blick*(d-.42);d=texture2D(tiefe,u).r;}
 float ring=0.,nass=0.;
 if(aussen>.5){float g=boden.x*(boden.y-u.y);nass=(1.-smoothstep(.012,.035,abs(d-g)))*smoothstep(.12,.2,g);
  if(nass>.01){vec2 w=vec2((u.x-.5)*seite,1.)*(1.1/max(g,.08))*3.;
   for(int k=0;k<2;k++){vec2 q=w+float(k)*7.3,c=floor(q);float n=h1(c),a=fract(t*.5+n*7.);vec2 m=fract(q)-.5-(vec2(h1(c+3.),h1(c+9.))-.5)*.5;float r=length(m);ring+=sin((r-a*.42)*70.)*exp(-abs(r-a*.42)*34.)*(1.-a);}
   u+=nass*vec2(rausch(vec2(u.x*70.,u.y*160.-t*.4))-.5,rausch(vec2(u.x*80.+9.,u.y*170.+t*.4))-.5)*.0012+nass*ring*.0012;}}
 vec3 c=texture2D(bild,u).rgb;c+=ring*nass*.035*vec3(.8,.9,1.);
 for(int i=0;i<5;i++){vec2 q=(u-lo[i].xy)*vec2(seite,1.);float r=max(lo[i].w,.001),e=dot(q,q)/(r*r);c+=lf[i]*lo[i].z*(exp(-e*9.)*.9+exp(-e*1.1)*.32)*(.55+c);}
 float a=aussen>.5?.5:1.;
 for(int k=0;k<2;k++){vec2 q=vec2(u.x*seite,u.y)*(k==0?9.:15.)+vec2(t*.05+float(k)*4.,-t*(k==0?.07:.05)),z=floor(q);float n=h1(z);vec2 m=fract(q)-.5-(vec2(h1(z+5.),h1(z+11.))-.5)*.7;c+=step(.62,n)*smoothstep(.035,.0,length(m))*(.10+.09*sin(t*1.3+n*40.))*a*vec3(1.,.93,.8);}
 if(aussen>.5){for(int k=0;k<2;k++){float s=k==0?46.:80.;vec2 q=vec2((v.x+v.y*.04)*s*seite*zoom.x/zoom.y,v.y*3.2+t*(k==0?2.4:1.8));q.y+=h1(vec2(floor(q.x),float(k)))*9.;float n=h1(floor(q));float f=fract(q.x)-.5,y=fract(q.y);c+=step(.9,n)*smoothstep(.12,0.,abs(f))*smoothstep(0.,.1,y)*smoothstep(.32,.1,y)*(k==0?.07:.045)*vec3(.8,.88,1.);}}
 vec2 e=v-.5;c*=1.-dot(e,e)*.42;c+=blitz;
 gl_FragColor=vec4(c,1.);}`;
  let cv = null, gl = null, ctx = null, flach = false, ort = {}, W = null, marke = 0, laeuft = false, zuletzt = 0, langsam = 0, skala = 1, schmutz = true, blitzen = 0;
  let zx = 0, zy = 0, bx = 0, by = 0; const K = { x: .5, y: .5, z: 1 }, Z = { x: .5, y: .5, z: 1 }; let tempo = .07;
  const C = document.createElement('canvas'), T = document.createElement('canvas'), H = document.createElement('canvas'), Cx = C.getContext('2d'), Tx = T.getContext('2d'), Hx = H.getContext('2d', { willReadFrequently: false });
  const lampen = Array(5).fill(null), lage = [], spiele = new Map();
  const lade = src => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => nein(new Error('Bild fehlt: ' + src)); i.src = src; });
  const vorrat = new Map(), hol = src => { if (!vorrat.has(src)) { const p = lade(src); vorrat.set(src, p); p.catch(() => vorrat.delete(src)); if (vorrat.size > 26) vorrat.delete(vorrat.keys().next().value); } return vorrat.get(src); };

  function bau() {
    cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    try {
      if (ruhig.matches) throw 0;
      gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) throw 0;
      const s = (a, q) => { const x = gl.createShader(a); gl.shaderSource(x, q); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
      const prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      ort = {}; for (const n of ['bild', 'tiefe', 'zoom', 'mitte', 'blick', 'boden', 't', 'seite', 'aussen', 'blitz', 'lo', 'lf']) ort[n] = gl.getUniformLocation(prog, n);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      ['bild', 'tiefe'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); gl.uniform1i(ort[n], i); });
      const alt = cv; cv.addEventListener('webglcontextlost', () => { if (alt !== cv) return; gl = null; flach = true; const wo = cv.parentElement; cv.remove(); neueFlaeche(); wo?.append(cv); schmutz = true; });
    } catch (e) { if (e) console.warn('Szene wird flach gezeichnet:', e.message); gl = null; flach = true; neueFlaeche(); }
  }
  function neueFlaeche() { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); }
  addEventListener('pointermove', e => { zx = e.clientX / innerWidth * 2 - 1; zy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  if (typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma !== null) { zx = Math.max(-1, Math.min(1, e.gamma / 25)); zy = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); } });

  // ---- Bild zusammensetzen ----
  const zelle = (p, i) => [i % p.sp * p.w, (i / p.sp | 0) * p.h];
  function flick(p, i, c, f = 1) { const [sx, sy] = zelle(p, i); c.drawImage(p.img, sx, sy, p.w, p.h, p.x * f, p.y * f, p.w * f, p.h * f); }
  function male(x, y, w, h) { // einen Ausschnitt neu aufbauen und zur Grafikkarte schicken
    x = Math.max(0, x | 0); y = Math.max(0, y | 0); w = Math.min(C.width - x, Math.ceil(w)); h = Math.min(C.height - y, Math.ceil(h)); if (w < 1 || h < 1) return;
    Cx.save(); Cx.beginPath(); Cx.rect(x, y, w, h); Cx.clip(); Cx.drawImage(W.grund, 0, 0);
    for (const p of W.teile) {
      if (p.x > x + w || p.x + p.w < x || p.y > y + h || p.y + p.h < y) continue;
      if (p.weg) continue; flick(p, p.f, Cx); W.zusatz[p.id]?.(Cx, p);
    }
    W.zusatz._?.(Cx); Cx.restore(); schmutz = true;
    if (!gl) return;
    if (H.width !== w || H.height !== h) { H.width = w; H.height = h; } Hx.drawImage(C, x, y, w, h, 0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, C.height - y - h, gl.RGB, gl.UNSIGNED_BYTE, H);
  }
  function maleTiefe() {
    if (!gl) return; Tx.drawImage(W.tief, 0, 0, T.width, T.height); for (const p of W.teile) if (!p.weg) flick(p, p.n, Tx, T.width / C.width);
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, T);
  }
  const teil = id => W?.teile.find(p => p.id === id);
  function setze(id, f) { const p = teil(id); if (p && p.f !== f) { p.f = f; male(p.x, p.y, p.w, p.h); } }
  async function holTeil(name, id) { const [x, y, w, h, n, sp] = WELT[name].teile[id]; return { id, x, y, w, h, n, sp, f: 0, img: await hol(`bild/z/${name}-${id}.webp`) }; }

  // ---- Kamera ----
  function sicht() { // sichtbarer Ausschnitt in Bildanteilen, y von unten
    const r = cv.getBoundingClientRect(), f = (cv.clientWidth || r.width) / (cv.clientHeight || r.height || 1), s = C.width / C.height, z = f > s ? [1, s / f] : [f / s, 1], g = .955 / K.z; z[0] *= g; z[1] *= g;
    const m = (a, z) => Math.max(z / 2 + .012, Math.min(1 - z / 2 - .012, a)); return { zoom: z, m: [m(K.x, z[0]), m(K.y, z[1])], w: cv.clientWidth, h: cv.clientHeight };
  }
  function punkt(px, py, q = sicht()) { const u = px / C.width, v = 1 - py / C.height; return [((u - q.m[0]) / q.zoom[0] + .5) * q.w, (.5 - (v - q.m[1]) / q.zoom[1]) * q.h, q.w / (q.zoom[0] * C.width)]; }
  function legeAn(q) { for (const [e, x, y, fn] of lage) { const [a, b, m] = punkt(x, y, q); fn ? fn(e, a, b, m) : e.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; } }

  function bildAuf(z) {
    const q = sicht(), t = z / 1000, r = cv.getBoundingClientRect();
    const dpr = Math.min(1.75, devicePixelRatio || 1) * skala, b = Math.round((cv.clientWidth || r.width) * dpr), h = Math.round((cv.clientHeight || r.height) * dpr); if (!b || !h) return;
    if (cv.width !== b || cv.height !== h) { cv.width = b; cv.height = h; schmutz = true; gl?.viewport(0, 0, b, h); }
    if (gl) {
      gl.uniform2f(ort.zoom, ...q.zoom); gl.uniform2f(ort.mitte, ...q.m); gl.uniform2f(ort.blick, bx * .026 / Math.max(.8, C.width / C.height), -by * .012); gl.uniform1f(ort.t, t % 3600); gl.uniform1f(ort.seite, C.width / C.height);
      gl.uniform1f(ort.aussen, W.M.boden ? 1 : 0); gl.uniform2f(ort.boden, ...(W.M.boden || [0, 0])); gl.uniform1f(ort.blitz, blitzen);
      const o = [], f = []; lampen.forEach((l, i) => { const a = l ? l.art === 'blau' ? Math.max(0, Math.sin(t * 5.2 + i * Math.PI)) ** 2 : l.art === 'puls' ? .7 + .3 * Math.sin(t * 2 + i) : 1 : 0; o.push(l ? l.x / C.width : 0, l ? 1 - l.y / C.height : 0, a * (l?.s ?? 1), l?.r ?? .1); f.push(...(l?.farbe || [0, 0, 0])); });
      gl.uniform4fv(ort.lo, o); gl.uniform3fv(ort.lf, f); gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else { const sw = q.zoom[0] * C.width, sh = q.zoom[1] * C.height; ctx.drawImage(C, q.m[0] * C.width - sw / 2, (1 - q.m[1]) * C.height - sh / 2, sw, sh, 0, 0, b, h); }
    cv.style.opacity = 1; legeAn(q); schmutz = false;
  }
  function takt(z) {
    if (!cv.isConnected || document.hidden || ruhig.matches || !W) { laeuft = false; return; }
    requestAnimationFrame(takt); const dt = z - zuletzt; if (dt < 15) return; zuletzt = z;
    if (dt < 200) { langsam = langsam * .95 + dt * .05; if (langsam > 30 && skala > .5) { skala *= .8; langsam = 16; } } // schwächere Geräte: weniger Bildpunkte
    for (const [id, s] of spiele) { s.t += Math.min(dt, 120); if (s.t < s.ms) continue; s.t %= s.ms; s.i++; if (s.i >= s.folge.length) { if (--s.mal <= 0) { spiele.delete(id); s.ok(); continue; } s.i = 0; } s.beim?.(s.folge[s.i], s.i); setze(id, s.folge[s.i]); }
    W?.jedes?.(z, dt);
    const k = 1 - (1 - tempo) ** (dt / 16.7); for (const a of ['x', 'y', 'z']) K[a] += (Z[a] - K[a]) * k; blitzen *= .9 ** (dt / 16.7); if (blitzen < .004) blitzen = 0;
    const t = z / 1000; bx += (zx + Math.sin(t * .32) * .45 - bx) * .05; by += (zy + Math.sin(t * .23) * .3 - by) * .05;
    bildAuf(z);
  }
  function los() { if (!W || !cv?.isConnected) return; if (ruhig.matches) { Object.assign(K, Z); bildAuf(performance.now()); return; } if (!laeuft) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(takt); } }
  document.addEventListener('visibilitychange', los); addEventListener('resize', () => { if (ruhig.matches) los(); });

  return {
    // wo: Element, name: Raum, an: Liste gebauter Teile, opt: { kamera, zusatz, jedes }
    async zeige(wo, name, an, opt = {}) {
      const m = ++marke, M = WELT[name], reihe = Object.keys(M.teile).filter(id => an.includes(id));
      spiele.forEach(s => s.ok()); spiele.clear(); lampen.fill(null); lage.length = 0; if (cv) cv.style.opacity = 0;
      if (flach && !ruhig.matches && !gl && !ctx) cv = null; if (!cv) bau();
      const [g, t, ...p] = await Promise.all([hol(`bild/z/${name}.webp`), hol(`bild/z/${name}-t.webp`), ...reihe.map(id => holTeil(name, id))]);
      if (m !== marke || !wo.isConnected) return false;
      W = { name, M, grund: g, tief: t, teile: p, zusatz: opt.zusatz || {}, jedes: opt.jedes }; C.width = M.b; C.height = M.h; T.width = M.b / 2 | 0; T.height = M.h / 2 | 0;
      if (gl) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, M.b, M.h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); }
      male(0, 0, M.b, M.h); maleTiefe(); Object.assign(Z, { x: .5, y: .5, z: 1 }, opt.kamera); Object.assign(K, Z, opt.von); tempo = .06; langsam = 0; wo.append(cv); los(); return true;
    },
    // Ein neues Teil erscheint mit Lichtblitz
    async dazu(id) { const w = W, p = await holTeil(w.name, id); if (w !== W || teil(id)) return; const r = Object.keys(w.M.teile); W.teile.push(p); W.teile.sort((a, b) => r.indexOf(a.id) - r.indexOf(b.id)); male(p.x, p.y, p.w, p.h); maleTiefe(); if (!ruhig.matches) blitzen = .55; los(); },
    spiel(id, folge, ms = 90, mal = 1, beim) { // Bewegungsbilder abspielen, Versprechen erfüllt sich am Ende
      if (!teil(id)) return Promise.resolve(); spiele.get(id)?.ok(); spiele.delete(id);
      if (ruhig.matches) { setze(id, folge[folge.length >> 1]); los(); return new Promise(r => setTimeout(() => { if (teil(id)) { setze(id, folge.at(-1)); los(); } r(); }, 1200)); }
      return new Promise(ok => { spiele.set(id, { folge, ms, mal, beim, i: 0, t: 0, ok }); setze(id, folge[0]); });
    },
    stopp(id) { const s = spiele.get(id); spiele.delete(id); s?.ok(); }, beschaeftigt: id => spiele.has(id), setze(id, f) { setze(id, f); if (ruhig.matches) los(); }, bild: id => teil(id)?.f ?? 0,
    male(id) { const p = teil(id); if (p) { male(p.x, p.y, p.w, p.h); if (ruhig.matches) los(); } }, stelle: male, verstecke(id, x) { const p = teil(id); if (p) { p.weg = x; male(p.x, p.y, p.w, p.h); } },
    lampe(i, l) { lampen[i] = l; }, blitz(x) { if (!ruhig.matches) blitzen = Math.max(blitzen, x); },
    fahre(z, t = .06) { tempo = t; Object.assign(Z, z); los(); }, kamera: Z, halt() { K.x = Z.x; },
    grenzen() { const q = sicht(); return [q.zoom[0] / 2 + .012, 1 - q.zoom[0] / 2 - .012]; }, punkt, sicht,
    hefte(e, x, y, fn) { lage.push([e, x, y, fn]); if (W && cv?.isConnected) legeAn(sicht()); }, vorladen(name, an = []) { [`bild/z/${name}.webp`, `bild/z/${name}-t.webp`, ...an.filter(i => WELT[name].teile[i]).map(i => `bild/z/${name}-${i}.webp`)].forEach(s => hol(s).catch(() => {})); },
    neuStart() { cv?.remove(); cv = null; gl = null; flach = false; ctx = null; W = null; laeuft = false; }
  };
})();
