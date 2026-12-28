'use strict';
// Bewegung und Effekte: Wasser, Dampf, Funken, Konfetti und Nilos sprechender Kopf. Alles auf einer Zeichenfläche.
// Fokusmodus: Während der Aufgaben kein Konfetti und keine Funken, die Stimme bleibt
const leise = () => ruhig.matches || (S.fokus && !!document.querySelector('.stat.kind'));
const Effekt = (() => {
  let cv, c, teile = [], an = false, vorher = 0;
  const z = (a, b) => a + Math.random() * (b - a), PAPIER = ['#ffc21a', '#c8231a', '#e4ff3a', '#ffffff', '#1f9fb0', '#0f55b8'];
  function start() {
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'effekt'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); c = cv.getContext('2d'); }
    if (an || !c) return; an = true; vorher = performance.now(); cv.hidden = false;
    const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); requestAnimationFrame(mal);
  }
  function mal(t) {
    const dt = Math.min(.04, (t - vorher) / 1000); vorher = t; c.clearRect(0, 0, innerWidth, innerHeight);
    teile = teile.filter(p => (p.warte -= dt) > 0 || (p.leben -= dt) > 0);
    for (const p of teile) {
      if (p.warte > 0) continue;
      p.vy += p.g * dt; p.vx *= 1 - p.br * dt; p.vy *= 1 - p.br * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.leben / p.ganz * 2);
      if (p.art === 'papier') { p.w += p.dw * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.w); c.scale(1, Math.cos(p.w * 1.7)); c.globalAlpha = a; c.fillStyle = p.f; c.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); c.restore(); continue; }
      if (p.art === 'wasser') { c.globalAlpha = a * .85; c.strokeStyle = p.f; c.lineWidth = p.r; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); c.stroke(); continue; }
      if (p.art === 'socke') { p.w += p.dw * dt; if (SOCKE.complete && SOCKE.naturalWidth) { const s = SOCKE.naturalHeight; c.save(); c.translate(p.x, p.y); c.rotate(p.w); c.globalAlpha = a; c.drawImage(SOCKE, p.f * s, 0, s, s, -p.r, -p.r, p.r * 2, p.r * 2); c.restore(); } continue; }
      if (p.art === 'blitz') { c.globalAlpha = a; c.lineJoin = 'round'; for (const [w, f] of [[p.r * 5, '#4aa8ff44'], [p.r * 2, '#9fd4ffcc'], [p.r, '#ffffff']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); p.weg.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } continue; }
      const r = p.art === 'dampf' ? p.r * (2.2 - p.leben / p.ganz) : p.r, v = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); v.addColorStop(0, p.f); v.addColorStop(1, p.f.slice(0, 7) + '00'); c.globalAlpha = a * (p.art === 'dampf' ? .42 : 1); c.fillStyle = v; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
    }
    c.globalAlpha = 1; if (teile.length) requestAnimationFrame(mal); else { an = false; cv.hidden = true; }
  }
  const SOCKE = new Image(); SOCKE.src = 'bild/z/socken.webp';
  const dazu = p => teile.push({ warte: 0, g: 0, br: 0, w: 0, dw: 0, ...p, ganz: p.leben });
  const stelle = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  return {
    stelle,
    // Wasserstrahl von unten auf eine Stelle, dann Spritzer und Dampf
    wasser(x, y, kurz) {
      if (ruhig.matches) return; const T = .42, G = 900, sx = kurz ? x + z(-60, 60) : innerWidth * .5, sy = innerHeight + 10;
      if (!kurz) for (let i = 0; i < 90; i++) dazu({ art: 'wasser', x: sx + z(-5, 5), y: sy, vx: (x - sx) / T + z(-22, 22), vy: (y - sy) / T - G * T / 2 + z(-22, 22), g: G, r: z(2.5, 6), leben: T, warte: i / 90 * .45, f: i % 3 ? '#a9dcff' : '#ffffff' });
      const v = kurz ? 0 : T;
      for (let i = 0; i < (kurz ? 24 : 46); i++) dazu({ art: 'wasser', x, y, vx: z(-210, 210), vy: z(-260, 60), g: 800, r: z(1.5, 4), leben: z(.3, .65), warte: v + z(0, kurz ? .05 : .4), f: '#c9eaff' });
      for (let i = 0; i < (kurz ? 7 : 14); i++) dazu({ art: 'dampf', x: x + z(-16, 16), y, vx: z(-22, 22), vy: z(-95, -45), br: .6, r: z(16, 32), leben: z(.8, 1.5), warte: v + z(.05, .5), f: '#e8eef4ff' });
      start();
    },
    konfetti(n = 90) {
      if (leise()) return;
      for (let i = 0; i < n; i++) { const l = i % 2; dazu({ art: 'papier', x: l ? -10 : innerWidth + 10, y: innerHeight * z(.35, .7), vx: (l ? 1 : -1) * z(120, 620) * Math.min(1.4, innerWidth / 600), vy: z(-720, -260), g: 760, br: .9, r: z(4, 8), w: z(0, 6), dw: z(-9, 9), leben: z(1.6, 2.7), f: PAPIER[i % 6] }); }
      start();
    },
    socken(x, y, dx = 1, m = 1) { // fliegen im Bogen aus der Kanone
      if (ruhig.matches) return;
      for (let i = 0; i < 9; i++) dazu({ art: 'socke', x, y, vx: dx * z(260, 620) * m, vy: z(-760, -480) * m, g: 900 * m, r: z(20, 30) * m, w: z(0, 6), dw: z(-8, 8), f: i % 3, leben: z(1.5, 2.2), warte: i * .05 });
      for (let i = 0; i < 12; i++) dazu({ art: 'dampf', x, y, vx: dx * z(20, 160), vy: z(-90, -10), br: 1.4, r: z(16, 34) * m, leben: z(.6, 1.2), f: '#e8eef4ff' }); start();
    },
    blitze(x0, y0, x1, y1, m = 1) {
      if (ruhig.matches) return;
      for (let k = 0; k < 9; k++) { const weg = []; for (let i = 0; i <= 12; i++) { const f = i / 12, s = Math.sin(f * Math.PI) * 26 * m; weg.push([x0 + (x1 - x0) * f + z(-s, s), y0 + (y1 - y0) * f + z(-s, s)]); } dazu({ art: 'blitz', weg, x: 0, y: 0, vx: 0, vy: 0, r: 1.6 * m, leben: .13, warte: k * .13 }); } start();
    },
    schub(x, y, m = 1) { // Triebwerk
      if (ruhig.matches) return;
      for (let i = 0; i < 40; i++) dazu({ art: 'funke', x: x + z(-14, 14) * m, y, vx: z(-60, 60) * m, vy: z(60, 260) * m, br: 1.2, r: z(5, 13) * m, leben: z(.25, .6), warte: i * .03, f: i % 3 ? '#4ac8ffff' : '#e6faffff' });
      for (let i = 0; i < 16; i++) dazu({ art: 'dampf', x, y: y + 70 * m, vx: z(-190, 190) * m, vy: z(-26, 8), br: 1, r: z(20, 44) * m, leben: z(.8, 1.6), warte: z(.1, 1), f: '#cfe4eeff' }); start();
    },
    funken(x, y, n = 26) {
      if (leise()) return;
      for (let i = 0; i < n; i++) { const w = z(0, 6.28), v = z(60, 330); dazu({ art: 'funke', x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 60, g: 320, br: 1.6, r: z(3, 8), leben: z(.4, .95), f: i % 3 ? '#ffc21aff' : '#fff6cfff' }); }
      start();
    }
  };
})();

// Mischpult: Geräusche laufen über einen eigenen Regler. Solange jemand spricht, sind sie nur ganz leise.
const Mixer = (() => {
  let g = null;
  return {
    ein() { if (!g) { g = AC.createGain(); g.connect(AC.destination); } return g; },
    sprache(an) { if (!AC) return; const x = this.ein().gain, t = AC.currentTime; x.cancelScheduledValues(t); x.setTargetAtTime(an ? .12 : 1, t, an ? .02 : .15); },
    get wert() { return g?.gain.value ?? 1; }
  };
})();

// Nilos Kopf im Ansage-Feld: Mund folgt der Lautstärke der Stimme, ab und zu blinzelt er.
const Mund = (() => {
  let mess = null, daten, lauft = false, spricht = 0, blinzelt = 0, offen = 0;
  const bild = n => { offen = n === 3 ? 0 : n; kopf(n); }, kopf = n => document.querySelectorAll('.nkopf').forEach(e => { e.style.backgroundPositionX = n * 33.3334 + '%'; });
  setInterval(() => { if (!document.hidden && !lauft && !ruhig.matches) { bild(3); blinzelt = setTimeout(() => { if (!lauft) bild(0); }, 140); } }, 3900);
  function lauf(t) {
    if (t > spricht) { lauft = false; bild(0); return; }
    let p = .5 + .5 * Math.sin(t / 55);
    if (mess) { mess.getByteTimeDomainData(daten); let s = 0; for (const x of daten) s += (x - 128) ** 2; p = Math.sqrt(s / daten.length) / 26; }
    bild(p > .62 ? 2 : p > .2 ? 1 : 0); setTimeout(() => requestAnimationFrame(lauf), 45);
  }
  return {
    knoten(ac) { if (!mess) { mess = ac.createAnalyser(); mess.fftSize = 512; daten = new Uint8Array(512); mess.connect(ac.destination); } return mess; },
    an(ms) { spricht = performance.now() + ms; if (!lauft && !ruhig.matches) { lauft = true; clearTimeout(blinzelt); requestAnimationFrame(lauf); } },
    aus() { spricht = 0; }, get offen() { return lauft ? offen : 0; }
  };
})();

// Nilo in ganzer Größe, passend zum Ort angezogen. Bilder im Streifen (11 x 2):
// 0 ruhig, 1 blinzelt, 2-3 Mund offen, 4-9 winkt, 10-11 denkt nach, 12-21 jubelt
const TUT = { winkt: [4, 5, 6, 7, 8, 9, 4, 5, 6, 7, 8, 9, 4], denkt: [10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 10, 10, 10], jubelt: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] };
const figur = (ort = 'wache', tut = '', k = '') => `<div class="nfigur ${k}" data-kleid="${ort}" data-tut="${tut}" role="img" aria-label="Nilo"></div>`;
const tue = (e, was) => { if (e) { e._folge = [...TUT[was]]; } };
setInterval(() => {
  if (document.hidden) return;
  for (const e of document.querySelectorAll('.nfigur')) {
    if (e.dataset.tut) { if (!ruhig.matches) { tue(e, e.dataset.tut); if (e.dataset.tut === 'jubelt') e._folge.push(...TUT.jubelt); } e.dataset.tut = ''; }
    let f = e._folge?.shift(); if (f === undefined) { f = Mund.offen === 2 ? 3 : Mund.offen === 1 ? 2 : 0; if (!f && !ruhig.matches && (e._zu > 0 || Math.random() < .022)) { e._zu = e._zu > 0 ? e._zu - 1 : 1; f = 1; } }
    if (e._f !== f) { e._f = f; e.style.backgroundPosition = `${f % 11 * 10}% ${(f / 11 | 0) * 100}%`; }
  }
}, 85);
document.addEventListener('pointerdown', e => { const n = e.target.closest?.('.nfigur.tipp'); if (n) tue(n, 'jubelt'); });

// Klänge, alle im Browser erzeugt. Abschaltbar im Elternbereich.
const Klang = (() => {
  const an = () => typeof AC !== 'undefined' && AC && AC.state === 'running' && S.klang !== false;
  let rausch = null;
  const g = (t, a, d, l = .15) => { const x = AC.createGain(); x.gain.setValueAtTime(.0001, t); x.gain.linearRampToValueAtTime(l, t + a); x.gain.exponentialRampToValueAtTime(.0001, t + d); x.connect(Mixer.ein()); return x; };
  const ton = (f, wann, d, art = 'sine', l = .12, f2) => { const t = AC.currentTime + wann, o = AC.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(g(t, .01, d, l)); o.start(t); o.stop(t + d + .02); };
  const wind = (wann, d, f, l = .15, f2, q = .8, a = .03) => { const t = AC.currentTime + wann; if (!rausch) { rausch = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const x = rausch.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), b = AC.createBiquadFilter(); s.buffer = rausch; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); s.connect(b).connect(g(t, a, d, l)); s.start(t); s.stop(t + d + .05); };
  const K = {
    sirene() { [440, 587, 440, 587].forEach((f, i) => ton(f, i * .3, .3, 'triangle', .1)); }, tor() { wind(0, 1.1, 220, .16, 420); for (let i = 0; i < 8; i++) ton(150, i * .13, .05, 'square', .025); },
    motor() { wind(0, 1.8, 140, .22, 260, 1.4); ton(70, 0, 1.8, 'sawtooth', .05, 110); }, piep() { [880, 1175, 880].forEach((f, i) => ton(f, i * .12, .09, 'square', .03)); }, surr() { ton(210, 0, 1.3, 'sawtooth', .03, 330); wind(0, 1.3, 900, .05); },
    wasser() { wind(0, 1.2, 1800, .14, 900, .5); }, kick() { ton(160, 0, .14, 'sine', .3, 60); wind(0, .08, 1200, .15); }, jubel() { wind(0, 2.6, 900, .3, 1300, .6, .5); [523, 659, 784].forEach((f, i) => ton(f, .3 + i * .1, .5, 'triangle', .035)); }, pfiff() { ton(2300, 0, .16, 'sine', .07); ton(2350, .22, .5, 'sine', .07); },
    klack(i = 0) { ton(700 + i * 40, 0, .05, 'triangle', .09); }, licht() { ton(90, 0, .5, 'sawtooth', .04); wind(0, .1, 3000, .08); }, ding() { ton(1318, 0, .9, 'sine', .12); ton(1976, 0, .6, 'sine', .05); }, raeder() { for (let i = 0; i < 16; i++) ton(420 + i % 3 * 60, i * .11, .035, 'square', .025); },
    zap() { for (let i = 0; i < 8; i++) wind(i * .13, .1, 2600 + Math.random() * 1800, .22, 800); ton(60, 0, 1.1, 'sawtooth', .06); }, blubb() { for (let i = 0; i < 12; i++) ton(180 + Math.random() * 300, i * .12, .1, 'sine', .09, 520); wind(0, 1.6, 2400, .05); }, wumms() { ton(120, 0, .35, 'sine', .4, 40); wind(0, .3, 500, .3, 120); },
    tanz() { [392, 392, 523, 392, 587, 523, 392, 392, 523, 392, 659, 587].forEach((f, i) => ton(f, i * .18, .15, 'square', .03)); }, triebwerk() { wind(0, 3.4, 160, .4, 520, .7, .7); ton(55, 0, 3.2, 'sawtooth', .07, 120); }, holo() { [660, 990, 1320].forEach((f, i) => ton(f, i * .09, .5, 'sine', .04)); }, schnapp() { ton(300, 0, .08, 'square', .06, 120); wind(0, .06, 1500, .2); }, plumps() { ton(260, .35, .14, 'sine', .2, 90); },
    bau() { [523, 659, 784, 1047].forEach((f, i) => { ton(f, i * .1, .5, 'triangle', .1); ton(f * 2, i * .1, .3, 'sine', .03); }); wind(0, .8, 3000, .06, 6000); }, fahrt() { wind(0, .7, 500, .1, 1400, .7, .2); }, tipp() { ton(600, 0, .05, 'sine', .06); }
  };
  return new Proxy(K, { get: (o, k) => (...a) => { if (an()) try { o[k]?.(...a); } catch { /* ohne Klang weiter */ } } });
})();
