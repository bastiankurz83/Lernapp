'use strict';
// ---------- Stimme: alles, was gesprochen wird ----------
// Reihenfolge: 1. eigene Aufnahme der Eltern, 2. Aufnahme aus dem Ordner ton, 3. Stimme des Geräts als Notlösung.
// sprache.json ist das zentrale Verzeichnis:
//   dateien[Datei].clips[Schlüssel] = [Beginn, Dauer, Stand]   Stand 1 = bitte anhören, noch nicht sicher
//   worte[Schlüssel]  = Zeitmarken je Wort, silben[Wort] = je Silbe, laute[Wort] = [[Stelle, Länge, Laut], …]
// Schlüssel: p: Ansage · w: Wort · s: langsames Wort für Silben · f: Satz einer Geschichte · b: Befehl · l: einzelner Laut · z: Zahl
let AC = null, tonFertig = null, tonBereit = null, textId = null;
let verz = { stand: '', dateien: {}, worte: {}, silben: {}, laute: {} };
const LANGSAM = .74, geladen = new Map(), laedt = new Map(), DAUERHAFT = ['satz', 'wort', 'silbe', 'zentrale', 'laut'];
const frist = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

// Entpackt mit 24 kHz. Das spart auf Tablets viel Speicher.
function entpacke(d) {
  const mit = (c, d) => new Promise((ok, nein) => { const p = c.decodeAudioData(d, ok, nein); p?.catch?.(nein); });
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try { return mit(new O(1, 1, 24000), d.slice(0)).catch(() => mit(AC, d)); } catch { return mit(AC, d); }
}
function holeDatei(id) {
  if (geladen.has(id)) { const b = geladen.get(id); if (!DAUERHAFT.includes(id)) { geladen.delete(id); geladen.set(id, b); } return Promise.resolve(b); }
  if (!laedt.has(id)) laedt.set(id, fetch(`ton/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(entpacke).then(b => {
    geladen.set(id, b); const weg = [...geladen.keys()].filter(k => !DAUERHAFT.includes(k) && k !== textId && k !== id); while (weg.length > 2) geladen.delete(weg.shift());
    return b;
  }).finally(() => laedt.delete(id)));
  return laedt.get(id);
}
function ladeTon() {
  tonFertig = fetch('sprache.json').then(r => r.json()).then(v => {
    verz = v; if (S.tonStand !== v.stand) { S.tonStand = v.stand; S.gehoert = {}; } // neue Aufnahmen müssen neu geprüft werden
  }).then(() => Promise.all([holeDatei('satz'), holeDatei('wort'), Eigen.start()])).catch(() => {});
}
// Jede Geschichte hat eine eigene kleine Tondatei
async function ladeText(id) { textId = id; await frist(holeDatei(id).catch(() => {}), 5000); }
const tonAn = () => tonBereit = weckeTon();
async function weckeTon() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: Ton trotz Lautlos-Schalter
    AC ??= new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume().catch(() => {});
    await tonFertig;
    holeDatei('silbe').catch(() => {}); await frist(holeDatei('zentrale').catch(() => {}), 1500);
  } catch { /* ohne Ton geht es mit Text weiter */ }
}
addEventListener('pointerdown', () => { if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); }, true);
let versteckt = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (akt && !pausiert) { versteckt = true; pausiere(); } } else if (versteckt) { versteckt = false; if (pausiert) spielWeiter(); } });

// ---------- Eigene Aufnahmen der Eltern (bleiben auf diesem Gerät) ----------
const Eigen = (() => {
  let db = null; const da = new Map(); // Schlüssel -> WAV als ArrayBuffer
  const tu = (art, f) => new Promise((ok, nein) => { if (!db) return nein(); const t = db.transaction('ton', art), r = f(t.objectStore('ton')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nein(t.error); });
  return {
    start: () => frist(new Promise(ok => {
      try {
        const r = indexedDB.open('lesewache-ton', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('ton'); r.onerror = () => ok();
        r.onsuccess = async () => { db = r.result; try { const k = await tu('readonly', s => s.getAllKeys()), v = await tu('readonly', s => s.getAll()); k.forEach((x, i) => da.set(x, v[i])); } catch { /* leer */ } ok(); };
      } catch { ok(); }
    }), 2500),
    hat: k => da.has(k), alle: () => [...da.keys()], roh: k => da.get(k), hole: k => entpacke(da.get(k)),
    async setze(k, wav) { await tu('readwrite', s => s.put(wav, k)); da.set(k, wav); },
    async weg(k) { da.delete(k); await tu('readwrite', s => s.delete(k)).catch(() => {}); },
    async leere() { da.clear(); await tu('readwrite', s => s.clear()).catch(() => {}); }
  };
})();
// Nimmt auf, bis stopp() gerufen wird. Schneidet Stille ab, gleicht die Lautstärke an und liefert WAV (läuft in jedem Browser).
async function nimmAuf() {
  const strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
  if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
  const r = new MediaRecorder(strom), teile = []; r.ondataavailable = e => teile.push(e.data); r.start();
  const ende = new Promise(ok => { r.onstop = ok; }), uhr = setTimeout(() => r.state === 'recording' && r.stop(), 15000);
  return async () => {
    if (r.state === 'recording') r.stop(); await ende; clearTimeout(uhr); strom.getTracks().forEach(t => t.stop()); if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const b = await entpacke(await new Blob(teile, { type: r.mimeType }).arrayBuffer()), x = b.getChannelData(0), sr = b.sampleRate, h = Math.round(sr / 100), e = [];
    for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let j = i; j < i + h; j++) s += x[j] * x[j]; e.push(Math.sqrt(s / h)); }
    const max = Math.max(...e), laut = e.map((v, i) => v > max * .06 ? i : -1).filter(i => i >= 0); if (max < .004 || laut.length < 4) return null;
    const y = x.slice(Math.max(0, (laut[0] - 6) * h), Math.min(x.length, (laut.at(-1) + 12) * h)), spitze = y.reduce((a, v) => Math.max(a, Math.abs(v)), 0), g = Math.min(6, .85 / spitze);
    const w = new DataView(new ArrayBuffer(44 + y.length * 2)), t = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0)));
    t(0, 'RIFF'); w.setUint32(4, 36 + y.length * 2, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, sr, true); w.setUint32(28, sr * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); t(36, 'data'); w.setUint32(40, y.length * 2, true);
    for (let i = 0; i < y.length; i++) w.setInt16(44 + i * 2, Math.max(-1, Math.min(1, y[i] * g)) * 32767, true);
    return w.buffer;
  };
}

// ---------- Suchen ----------
const wortKey = x => { const k = ['w:' + x, 'w:' + x.toLowerCase()]; return k.find(Eigen.hat) || k.find(woLiegt) || k[0]; };
function woLiegt(key) { // die offene Geschichte zuerst, dann Geladenes, dann alles
  const D = verz.dateien; if (D[textId]?.clips[key]) return textId;
  for (const id of geladen.keys()) if (D[id]?.clips[key]) return id;
  return Object.keys(D).find(id => D[id].clips[key]);
}
const abgelehnt = key => S.gehoert?.[key] === -1;           // Eltern: "klingt falsch"
const bestaetigt = key => Eigen.hat(key) || S.gehoert?.[key] === 1; // Eltern: "klingt richtig" oder selbst gesprochen
async function stueck(key, teil) {
  if (Eigen.hat(key) && !teil) { const b = await Eigen.hole(key); return { x: b.getChannelData(0), sr: b.sampleRate, dauer: b.duration, vor: 0 }; }
  const id = woLiegt(key); if (!id || abgelehnt(key)) return null;
  const b = await holeDatei(id), [von, lang] = verz.dateien[id].clips[key], sr = b.sampleRate;
  const vor = teil ? .012 : .04, a = Math.max(0, von + (teil ? teil[0] : 0) - vor), e = von + (teil ? teil[0] + teil[1] : lang) + (teil ? .012 : .1);
  const x = b.getChannelData(0).slice(Math.round(a * sr), Math.round(e * sr)), n = Math.min(x.length >> 1, Math.round(sr * .01));
  for (let i = 0; i < n; i++) { x[i] *= i / n; x[x.length - 1 - i] *= i / n; } // weiche Ränder, damit nichts knackt
  return { x, sr, dauer: x.length / sr, vor, worte: teil ? null : verz.worte[key] };
}

// ---------- Tempo ändern, ohne die Tonhöhe zu ändern (WSOLA) ----------
function strecke(x, sr, f) {
  if (Math.abs(f - 1) < .02) return x;
  const N = Math.round(sr * .044) & ~1, H = N / 2, such = Math.round(sr * .011), aus = new Float32Array(Math.ceil(x.length / f) + N), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  let alt = 0; for (let i = 0; i < N && i < x.length; i++) aus[i] = i < H ? x[i] : x[i] * win[i];
  for (let o = H; o + N < aus.length; o += H) {
    const ziel = Math.round(o * f), soll = alt + H; let best = ziel, wert = -Infinity;
    const guete = p => { let s = 0, e = 1e-6; for (let i = 0; i < N; i += 3) { const a = x[soll + i] || 0, b = x[p + i] || 0; s += a * b; e += b * b; } return s / Math.sqrt(e); };
    for (let p = Math.max(0, ziel - such); p <= ziel + such; p += 4) { const g = guete(p); if (g > wert) { wert = g; best = p; } }
    for (let p = Math.max(0, best - 3), z = best + 3; p <= z; p++) { const g = guete(p); if (g > wert) { wert = g; best = p; } }
    for (let i = 0; i < N; i++) aus[o + i] += (x[best + i] || 0) * win[i];
    alt = best;
  }
  return aus.subarray(0, Math.ceil(x.length / f));
}

// ---------- Abspielen, Pause, Fortsetzen ----------
let akt = null, spielNr = 0, pausiert = false, pauseEnde = [];
const beiPause = new Set(), melde = () => beiPause.forEach(f => f());
function still() {
  spielNr++; Mund.aus(); const a = akt; akt = null; fortsetzen();
  if (a) { clearInterval(a.uhr); try { a.q?.stop(); } catch { /* schon aus */ } a.wort?.(-1); a.fertig(); }
  try { window.speechSynthesis?.cancel(); } catch { /* gibt es nicht */ }
}
function fortsetzen() { pausiert = false; pauseEnde.splice(0).forEach(f => f()); }
function pausiere() {
  if (pausiert || (!akt && !beiPause.size)) return; pausiert = true; const a = akt;
  if (a?.geraet) { try { speechSynthesis.pause(); } catch { /* egal */ } }
  else if (a) { clearInterval(a.uhr); a.pos = Math.min(a.dauer, Math.max(0, AC.currentTime - a.start)); const m = a.worte?.[a.j]; if (m) a.pos = Math.max(0, Math.min(a.pos, m[0] - .03)); try { a.q.stop(); } catch { /* schon aus */ } }
  Mund.aus(); melde();
}
function spielWeiter() { const a = akt; fortsetzen(); if (a?.geraet) { try { speechSynthesis.resume(); } catch { /* egal */ } } else if (a) anwerfen(a); melde(); }
function anwerfen(a) {
  const q = a.q = AC.createBufferSource(); q.buffer = a.puffer; q.connect(Mund.knoten(AC)); q.start(0, a.pos); a.start = AC.currentTime - a.pos; Mund.an((a.dauer - a.pos) * 1000);
  const spaet = Math.min(.25, AC.outputLatency || AC.baseLatency || 0); let zuletzt = -1, steht = 0;
  a.uhr = setInterval(() => {
    const t = AC.currentTime - a.start; steht = t === zuletzt ? steht + 1 : 0; zuletzt = t;
    if (a.worte && a.wort) { let j = -1; while (j + 1 < a.worte.length && a.worte[j + 1][0] <= t - spaet + .03) j++; if (j !== a.j) { a.j = j; a.wort(j); } }
    if (t >= a.dauer + spaet || steht > 60) { clearInterval(a.uhr); if (akt === a) akt = null; a.wort?.(-1); a.fertig(); }
  }, 25);
}
// Spricht eine Aufnahme. o: tempo, teil [von, bis], wort(j) meldet das gerade gesprochene Wort, nurAufnahme verbietet die Gerätestimme
async function spiele(key, text, o = {}) {
  if (pausiert && !akt) { const r = rede; await new Promise(f => pauseEnde.push(f)); if (r !== rede) return; }
  still(); const nr = spielNr;
  if (tonBereit) await frist(tonBereit, 4000);
  let s = null; try { s = await frist(stueck(key, o.teil), 5000); } catch { /* fehlt */ }
  if (nr !== spielNr) return;
  if (AC && AC.state !== 'running') await frist(AC.resume().catch(() => {}), 500); // nach dem Mikrofon wieder wecken
  if (nr !== spielNr) return;
  if (!s || AC?.state !== 'running') return o.nurAufnahme ? undefined : vorlesen(text, o);
  const f = o.tempo || 1, x = strecke(s.x, s.sr, f), puffer = AC.createBuffer(1, x.length, s.sr); puffer.getChannelData(0).set(x);
  const worte = s.worte?.map(([a, b]) => [(a + s.vor) / f, (b + s.vor) / f]) || (o.wort && o.laengen ? teileAuf(o.laengen, x.length / s.sr) : null);
  return new Promise(fertig => { akt = { puffer, dauer: x.length / s.sr, pos: 0, j: -1, worte, wort: o.wort, fertig }; pausiert ? 0 : anwerfen(akt); });
}
const teileAuf = (l, d) => { const s = l.reduce((a, b) => a + b, 0); let t = 0; return l.map(n => { const a = t; t += n / s * d; return [a, t]; }); }; // geschätzt, für eigene Aufnahmen

// ---------- Stimme des Geräts: nur Notlösung ----------
// Gute Stimmen heißen je nach Gerät "Premium", "Erweitert", "Natural" oder "Neural". Einfache und Spaßstimmen kommen zuletzt.
function deutscheStimmen() {
  const note = v => (/natural|neural|premium|enhanced|erweitert|siri|wavenet/i.test(v.name + v.voiceURI) ? 40 : 0) - (/compact|eloquence|espeak|eddy|flo\b|grand|oma|opa|reed|rocko|sandy|shelley/i.test(v.name + v.voiceURI) ? 40 : 0) + (/^de[-_]DE/i.test(v.lang) ? 10 : 0) + (v.localService ? 60 : 0) + (v.default ? 2 : 0);
  try { return speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)).sort((a, b) => note(b) - note(a)); } catch { return []; }
}
const geraeteStimme = () => { const l = deutscheStimmen(); return l.find(v => v.voiceURI === S.geraet) || l[0]; };
function vorlesen(text, o = {}) {
  return new Promise(ok => {
    if (!text || !window.speechSynthesis || S.geraet === 'aus') return setTimeout(ok, 300);
    const v = geraeteStimme(), u = new SpeechSynthesisUtterance(text); u.lang = v?.lang || 'de-DE'; if (v) u.voice = v; u.rate = .88 * (o.tempo || 1);
    const a = akt = { geraet: true, wort: o.wort, fertig: ok }, ende = () => { clearInterval(a.uhr); Mund.aus(); a.wort?.(-1); if (akt === a) akt = null; ok(); };
    u.onstart = () => Mund.an(300 + text.length * 90); u.onend = u.onerror = ende;
    u.onboundary = e => { if (e.name === 'word' && a.wort) a.wort(text.slice(0, e.charIndex + 1).trim().split(/\s+/).length - 1); };
    let rest = 1800 + text.length * 170 / (o.tempo || 1); a.uhr = setInterval(() => { if (!pausiert && (rest -= 200) < 0) ende(); }, 200); // manche Geräte melden das Ende nie
    speechSynthesis.speak(u);
  });
}

// ---------- Vier Arten zu lesen ----------
const tempo = () => S.tempo === 'langsam' ? LANGSAM : 1;
const satz = k => nurJetzt(spiele('p:' + k, SAETZE[k]));
// 1. Normal: das ganze Wort, natürlich betont
const sagWort = (w, o) => nurJetzt(spiele('w:' + w.id, w.id, o));
// 2. Langsam: dieselbe Aufnahme gedehnt, gleiche Tonhöhe
const sagGedehnt = w => sagWort(w, { tempo: LANGSAM });
// 3. Silben: aus einem langsam gesprochenen Wort geschnitten. So bleibt die Betonung richtig (Ho-se, nicht Ho-SÉ).
const sagSilbe = (w, i) => { const m = verz.silben[w.id]?.[i]; return m && !Eigen.hat('w:' + w.id) && !abgelehnt('s:' + w.id) ? nurJetzt(spiele('s:' + w.id, w.silben[i], { teil: m, nurAufnahme: true })) : sagGedehnt(w); };
async function sagLangsam(w) {
  const s = $$('.wort .sil'), r = rede, einzeln = verz.silben[w.id] && !Eigen.hat('w:' + w.id) && !abgelehnt('s:' + w.id);
  if (!einzeln) return void await sagWort(w, { tempo: LANGSAM, laengen: w.silben.map(x => x.length + 1), wort: j => s.forEach((e, i) => e.classList.toggle('dran', i === j)) }); // eigene Wörter nie automatisch zerhacken
  for (let i = 0; i < w.silben.length && r === rede; i++) {
    s[i]?.classList.add('dran'); await sagSilbe(w, i); await warte(150); s[i]?.classList.remove('dran');
  }
}
// 4. Lautieren: echte Laute, keine Buchstabennamen. Nur geprüfte Aufnahmen, die Gerätestimme würde Buchstabennamen sagen.
const lautKey = { ei: 'aɪ', au: 'aʊ', eu: 'ɔʏ', ie: 'iː', sch: 'ʃ', ch: 'x', st: 'ʃt', sp: 'ʃp', w: 'v', z: 'ts', ck: 'k', r: 'ʁ' };
const lautDa = l => bestaetigt('l:' + l);
const sagLaut = l => nurJetzt(spiele('l:' + l, '', { nurAufnahme: true }));
const kannLautieren = w => !!verz.laute[w.id]?.every(([, , l]) => !l || lautDa(l));
async function lautiere(w, wo) { // zeigt jeden Laut als Kärtchen und zieht am Ende alles zusammen
  const r = rede; wo.innerHTML = `<div class="lautreihe">${verz.laute[w.id].map(([p, n, l]) => `<span class="${l ? '' : 'stumm'}">${esc(w.id.slice(p, p + n))}</span>`).join('')}</div>`; const e = [...wo.querySelectorAll('span')];
  for (const [i, [, , l]] of verz.laute[w.id].entries()) { if (r !== rede) break; if (!l) continue; e[i].classList.add('dran'); await sagLaut(l); await warte(160); e[i].classList.remove('dran'); }
  if (r === rede) { e.forEach(x => x.classList.add('dran')); await sagGedehnt(w); e.forEach(x => x.classList.remove('dran')); }
}

// Spricht mehrere Teile nacheinander: Satzschlüssel oder Funktionen. Ein neuer Aufruf bricht den alten ab.
let rede = 0;
async function sprich(...teile) {
  const r = ++rede; fortsetzen();
  for (const t of teile) { if (r !== rede) return; await (typeof t === 'string' ? satz(t) : t.f ? t.f() : t()); }
}

// ---------- Texte: Wörter antippen, mitlesen, Pause ----------
const nurWort = x => x.replace(/[^a-zäöüß]/gi, '');
const textHTML = (t, k = '', z = '') => `<p class="satz ${k}"${z === '' ? '' : ` data-z="${z}"`} lang="de">${t.split(' ').map(x => `<button class="w">${x.split('-').map(s => `<span>${esc(s)}</span>`).join('')}</button>`).join(' ')}</p>`;
const wortTon = (x, o) => nurJetzt(spiele(wortKey(x), x, o));
let getippt = null, getipptAm = 0;
function antippbar(beiTipp) { // einmal tippen: normal, noch mal tippen: langsam
  $$('.satz .w').forEach(e => e.onclick = () => {
    beiTipp?.(); const nochmal = getippt === e && Date.now() - getipptAm < 5000; getippt = nochmal ? null : e; getipptAm = Date.now();
    sprich(async () => { $$('.w.dran').forEach(x => x.classList.remove('dran')); e.classList.add('dran'); await wortTon(nurWort(e.textContent), { tempo: nochmal ? LANGSAM : 1 }); e.classList.remove('dran'); });
  });
}
// Liest einen Satz vor und markiert jedes Wort genau dann, wenn es klingt
function mitlesen(e, key, text) {
  const w = e ? [...e.querySelectorAll('.w')] : [];
  return nurJetzt(spiele(key, text.replace(/-/g, ''), { tempo: tempo(), laengen: w.map(x => x.textContent.length + 1.5), wort: j => w.forEach((x, i) => x.classList.toggle('dran', i === j)) }));
}
// Vorleseleiste: Hören/Pause/Weiter, von vorn, Schnecke für langsam
const leserHTML = t => `<button class="hoer" id="hoer"></button><button class="hoer nur" id="neu" aria-label="Noch mal von vorn" hidden>${B.nochmal()}</button><button class="hoer nur" id="tempo" aria-label="Langsam vorlesen" aria-pressed="${S.tempo === 'langsam'}" data-t="${esc(t)}">${B.pic('🐌')}</button>`;
function leser(...teile) {
  const h = $('#hoer'), neu = $('#neu'), t = $('#tempo'), name = t.dataset.t; let lauf1 = 0, an = false;
  const zeig = () => { if (!h.isConnected) return beiPause.delete(zeig); h.innerHTML = !an ? `${B.ton()} ${esc(name)}` : pausiert ? `${B.start()} Weiter` : `${B.pause()} Pause`; neu.hidden = !an; };
  const los = async () => {
    const nr = ++lauf1; an = true; const p = sprich(...teile.map(f => async () => { await f(); await warte(220); })); beiPause.clear(); beiPause.add(zeig); zeig();
    await p; if (nr === lauf1) { an = false; beiPause.delete(zeig); zeig(); }
  };
  h.onclick = async () => { await tonAn(); if (!an) los(); else if (pausiert) spielWeiter(); else pausiere(); };
  neu.onclick = los; t.onclick = () => { S.tempo = S.tempo === 'langsam' ? 'normal' : 'langsam'; sichere(); t.setAttribute('aria-pressed', S.tempo === 'langsam'); if (an) los(); };
  zeig(); return los;
}
// Setzt den kurzen Text im Ansage-Feld und liest dazu vor. Die ausführliche Fassung kommt die ersten drei Male,
// danach nur noch die kurze, damit es nicht nervt. Tippen auf das Feld liest immer die ausführliche.
const ZUSATZ = ['haken', 'hoerhilfe', 'weiter', 'gemerkt', 'zurueck'];
function aufgabe(teile, stumm) {
  $('#atext').textContent = typeof teile[0] === 'string' ? KURZTEXT[teile[0]] || SAETZE[teile[0]] : teile[0].t + (teile[1] === 'sparen' ? ' Du brauchst noch mehr Marken.' : '');
  $('#ansage').onclick = async () => { await tonAn(); sprich(...teile); };
  if (stumm) return;
  const kennt = k => (S.ansagen[k] || 0) >= 3, jetzt = teile.flatMap(k => typeof k !== 'string' ? [k] : ZUSATZ.includes(k) && kennt(k) ? [] : [kennt(k) && SAETZE['k_' + k] ? 'k_' + k : k]);
  for (const k of teile) if (typeof k === 'string') S.ansagen[k] = Math.min(9, (S.ansagen[k] || 0) + 1);
  sprich(...jetzt);
}
