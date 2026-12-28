'use strict';
// ---------- Stimme: alles, was gesprochen wird ----------
// Reihenfolge: 1. eigene Aufnahme der Eltern, 2. Aufnahme aus dem Ordner ton, 3. Stimme des Geräts als Notlösung.
// sprache.json ist das zentrale Verzeichnis:
//   dateien[Datei].clips[Schlüssel] = [Beginn, Dauer, Stand]   Stand 1 = bitte anhören, noch nicht sicher
//   worte[Schlüssel]  = Zeitmarken je Wort, silben[Wort] = je Silbe, laute[Wort] = [[Stelle, Länge, Laut], …]
// Schlüssel: p: Ansage · w: Wort · s: langsames Wort für Silben · f: Satz einer Geschichte · b: Befehl · l: einzelner Laut · z: Zahl
let AC = null, tonFertig = null, tonBereit = null, textId = null;
let verz = { stand: '', dateien: {}, worte: {}, silben: {}, laute: {} };
const LANGSAM = .74, geladen = new Map(), laedt = new Map(), DAUERHAFT = ['technik', 'satz', 'wort', 'silbe', 'zentrale', 'laut'];
const frist = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

// Entpackt mit 24 kHz. Das spart auf Tablets viel Speicher.
function entpacke(d) {
  const mit = (c, d) => new Promise((ok, nein) => { const p = c.decodeAudioData(d, ok, nein); p?.catch?.(nein); });
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try { return mit(new O(1, 1, 24000), d.slice(0)).catch(() => mit(AC, d)); } catch { return mit(AC, d); }
}
// Verzeichnis und Tondatei müssen aus derselben Fassung stammen, sonst wird mitten im Wort geschnitten. Deshalb prüft die App die Dateigröße.
let neueFassung = false; const pech = new Map(); // pech: fehlgeschlagene Dateien, wann und wie oft
function holeDatei(id) {
  if (geladen.has(id)) { const b = geladen.get(id); if (!DAUERHAFT.includes(id)) { geladen.delete(id); geladen.set(id, b); } return Promise.resolve(b); }
  const p = pech.get(id); if (p && p.n > 1 && Date.now() - p.t < 15000) return Promise.reject(new Error('datei')); // nicht endlos neu laden
  if (!laedt.has(id)) laedt.set(id, fetch(`ton/${id}.mp3`).then(r => { if (!r.ok) throw new Error('datei'); return r.arrayBuffer(); }).then(d => {
    const soll = verz.dateien[id]?.bytes; if (soll && d.byteLength !== soll) { neueFassung = true; throw new Error('fassung'); } return entpacke(d);
  }).then(b => {
    b.versatz = versatz(b, verz.dateien[id]?.anker); pech.delete(id);
    geladen.set(id, b); const weg = [...geladen.keys()].filter(k => !DAUERHAFT.includes(k) && k !== textId && k !== id); while (weg.length > 2) geladen.delete(weg.shift());
    return b;
  }).catch(e => { pech.set(id, { t: Date.now(), n: (pech.get(id)?.n || 0) + 1 }); throw e; }).finally(() => laedt.delete(id)));
  return laedt.get(id);
}
// Manche Browser lassen beim Entpacken von MP3 eine kurze Stille am Anfang stehen. Dann säße jeder Schnitt zu früh. Der erste Ton der Datei zeigt, um wie viel.
const ersterTon = (x, sr) => { for (let i = 0; i < Math.min(x.length, sr * 2); i++) if (Math.abs(x[i]) > .02) return i / sr; return null; };
function versatz(b, anker) { const t = anker ? ersterTon(b.getChannelData(0), b.sampleRate) : null, d = t === null ? 0 : t - anker; return Math.abs(d) > .012 && Math.abs(d) < .15 ? d : 0; }
// Was Eltern bestätigt oder aussortiert haben, bleibt gültig, solange sich genau diese Aufnahme nicht geändert hat.
function pruefTonStand() {
  if (S.tonStand === verz.stand || !verz.stand) return;
  if (!S.tonStand || S.tonStand < verz.basis) S.gehoert = {}; else for (const k in S.gehoert) if (verz.geaendert?.[k] > S.tonStand) delete S.gehoert[k];
  S.tonStand = verz.stand;
}
function ladeTon() {
  tonFertig = fetch('sprache.json').then(r => r.json()).then(v => {
    verz = v; pruefTonStand();
  }).then(() => Promise.all([holeDatei('technik').catch(() => {}), holeDatei('satz'), holeDatei('wort'), Eigen.start()])).catch(() => {});
}
// Jede Geschichte hat eine eigene kleine Tondatei
async function ladeText(id) { textId = id; await frist(holeDatei(id).catch(() => {}), 5000); }
const tonAn = () => tonBereit = weckeTon();
async function weckeTon() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: Ton trotz Lautlos-Schalter
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); AC.addEventListener?.('statechange', () => protokoll({ art: 'kontext', ende: AC.state })); }
    if (AC.state !== 'running') AC.resume().catch(() => {});
    await tonFertig;
    holeDatei('silbe').catch(() => {}); await frist(holeDatei('zentrale').catch(() => {}), 1500);
  } catch { /* ohne Ton geht es mit Text weiter */ }
}
addEventListener('pointerdown', () => { if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); }, true);
// Läuft der Ton? Versucht es einmal, ohne Endlosschleife.
const wach = async (ms = 700) => { if (!AC) return false; if (AC.state !== 'running') await frist(AC.resume().catch(() => {}), ms); return AC.state === 'running'; };
// App im Hintergrund oder Bildschirm gesperrt: anhalten, danach an derselben Stelle weiter. Klappt das nicht, sagt Nilo Bescheid.
let versteckt = false;
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) { mikStopp?.(); Aufnahme.verwirf('hintergrund'); if ((akt || redet) && !pausiert) { versteckt = true; pausiere(); } return; }
  if (!versteckt) return; versteckt = false; if (!pausiert) return; const a = akt;
  if (!a || a.geraet || await wach()) { if (pausiert && akt === a) spielWeiter(); } else if (akt === a) { beende(a, 'interrupted', 'hintergrund'); fortsetzen(); }
});
addEventListener('pagehide', () => { mikStopp?.(); Aufnahme.verwirf('seite'); });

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
// Nimmt mit dem Mikrofon auf. Es gibt immer höchstens eine Aufnahme, und sie gehört fest zu ihrem Schlüssel.
// Das Mikrofon geht in jedem Fall wieder aus: beim Beenden, nach 15 Sekunden, bei Fehlern, beim Verlassen der Seite und im Hintergrund.
const Aufnahme = (() => {
  let nr = 0, jetzt = null; // { key, r, strom, teile, seit, ende }
  const aus = a => { clearTimeout(a.uhr); a.strom?.getTracks().forEach(t => t.stop()); if (jetzt === a) jetzt = null; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* egal */ } };
  return {
    get key() { return jetzt?.key ?? null; }, get sekunden() { return jetzt?.seit ? Math.floor((performance.now() - jetzt.seit) / 1000) : 0; },
    // beiEnde(grund) meldet, wenn die Aufnahme ohne Tippen aufhört: 'zeit', 'fehler', 'seite', 'hintergrund', 'neu'
    async start(key, beiEnde = () => {}) {
      this.verwirf('neu'); mikStopp?.(); const a = jetzt = { nr: ++nr, key, teile: [], beiEnde };
      try {
        a.strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
        if (jetzt !== a) { aus(a); return false; } // inzwischen abgebrochen: Mikrofon sofort wieder aus
        if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
        const r = a.r = new MediaRecorder(a.strom); r.ondataavailable = e => a.teile.push(e.data);
        a.ende = new Promise(ok => { r.onstop = () => { a.strom.getTracks().forEach(t => t.stop()); ok(); }; r.onerror = () => { this.verwirf('fehler'); ok(); }; });
        a.strom.getTracks().forEach(t => t.onended = () => { if (jetzt === a && r.state === 'recording') r.stop(); });
        r.start(); a.seit = performance.now(); a.uhr = setTimeout(() => { if (jetzt !== a) return; if (r.state === 'recording') r.stop(); a.beiEnde('zeit'); }, 15000); return true;
      } catch (e) { aus(a); throw e; }
    },
    // Beendet und liefert { key, wav }. wav ist null, wenn nichts zu hören war.
    async stopp() {
      const a = jetzt; if (!a?.r) { this.verwirf('abbruch'); return null; } jetzt = null; clearTimeout(a.uhr);
      try { if (a.r.state === 'recording') { a.r.stop(); await frist(a.ende, 3000); } } finally { aus(a); }
      return { key: a.key, wav: await alsWav(new Blob(a.teile, { type: a.r.mimeType })) };
    },
    verwirf(grund) { const a = jetzt; if (!a) return; jetzt = null; try { if (a.r?.state === 'recording') a.r.stop(); } catch { /* schon aus */ } aus(a); if (grund !== 'neu' || a.seit) a.beiEnde(grund); }
  };
})();
// Schneidet Stille ab, gleicht die Lautstärke an und liefert WAV (läuft in jedem Browser).
async function alsWav(blob) {
  const b = await entpacke(await blob.arrayBuffer()), x = b.getChannelData(0), sr = b.sampleRate, h = Math.round(sr / 100), e = [];
  for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let j = i; j < i + h; j++) s += x[j] * x[j]; e.push(Math.sqrt(s / h)); }
  const max = Math.max(...e), laut = e.map((v, i) => v > max * .06 ? i : -1).filter(i => i >= 0); if (max < .004 || laut.length < 4) return null;
  const y = x.slice(Math.max(0, (laut[0] - 6) * h), Math.min(x.length, (laut.at(-1) + 12) * h)), spitze = y.reduce((a, v) => Math.max(a, Math.abs(v)), 0), g = Math.min(6, .85 / spitze);
  const w = new DataView(new ArrayBuffer(44 + y.length * 2)), t = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); w.setUint32(4, 36 + y.length * 2, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, sr, true); w.setUint32(28, sr * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); t(36, 'data'); w.setUint32(40, y.length * 2, true);
  for (let i = 0; i < y.length; i++) w.setInt16(44 + i * 2, Math.max(-1, Math.min(1, y[i] * g)) * 32767, true);
  return w.buffer;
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
async function stueck(key, teil, trotzdem) {
  if (Eigen.hat(key) && !teil) { const b = await Eigen.hole(key); return { x: b.getChannelData(0), sr: b.sampleRate, dauer: b.duration, vor: 0, quelle: 'eigen' }; }
  const id = woLiegt(key); if (!id || (abgelehnt(key) && !trotzdem)) return null;
  const b = await holeDatei(id), [ab, lang] = verz.dateien[id].clips[key], sr = b.sampleRate, von = ab + (b.versatz || 0);
  const vor = teil ? .012 : .04, a = Math.max(0, von + (teil ? teil[0] : 0) - vor), e = von + (teil ? teil[0] + teil[1] : lang) + (teil ? .012 : .1);
  const x = b.getChannelData(0).slice(Math.round(a * sr), Math.round(e * sr)), n = Math.min(x.length >> 1, Math.round(sr * .01));
  for (let i = 0; i < n; i++) { x[i] *= i / n; x[x.length - 1 - i] *= i / n; } // weiche Ränder, damit nichts knackt
  if (!x.length) return null;
  return { x, sr, dauer: x.length / sr, vor, quelle: 'mp3', worte: teil ? null : verz.worte[key] };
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

// ---------- Abspielen: die eine Stelle, die Sprache startet und beendet ----------
// Jede Wiedergabe hat eine Nummer und endet genau einmal, mit einem von vier Ergebnissen:
//   'completed'   bis zum Ende gespielt (das meldet der Browser selbst, keine Uhr)
//   'cancelled'   mit Absicht abgebrochen: neuer Hörwunsch, Antwort getippt, Bildschirm gewechselt
//   'interrupted' gestört: Ton vom Gerät angehalten, Bildschirm gesperrt, Kopfhörer weg
//   'error'       kein brauchbarer Ton vorhanden
// Nur 'completed' gilt als gehört.
let akt = null, spielNr = 0, pausiert = false, pauseEnde = [], tonLief = false;
const beiPause = new Set(), melde = () => beiPause.forEach(f => f());
let gespielt = new Set(), gestoert = new Set(); // Schlüssel, die auf diesem Bildschirm ganz oder nicht ganz zu hören waren
function beende(a, ergebnis, grund = '') {
  if (a.aus) return; a.aus = ergebnis; clearInterval(a.uhr); // zuerst der Grund, dann anhalten: späte Meldungen des Browsers zählen nicht mehr
  const q = a.q; a.q = null; if (q) { q.onended = null; if (ergebnis !== 'completed') try { q.stop(); } catch { /* schon aus */ } try { q.disconnect(); } catch { /* egal */ } }
  if (a.geraet && ergebnis !== 'completed') try { const s = window.speechSynthesis; if (s.speaking || s.pending) { s.cancel(); ttsAb = performance.now(); } } catch { /* gibt es nicht */ }
  if (akt === a) akt = null; Mund.aus(); Mixer.sprache(false); a.wort?.(-1);
  if (ergebnis === 'completed') { tonLief = true; gespielt.add(a.key); } else if (ergebnis !== 'cancelled') gestoert.add(a.key);
  protokoll({ art: a.key, nr: a.nr, quelle: a.geraet ? 'geraet' : a.quelle, soll: a.dauer, ist: a.seit ? (performance.now() - a.seit) / 1000 : 0, ende: ergebnis, grund }); a.fertig(ergebnis);
}
function still() { spielNr++; const a = akt; fortsetzen(); if (a) beende(a, 'cancelled'); else Mund.aus(); }
function fortsetzen() { pausiert = false; pauseEnde.splice(0).forEach(f => f()); }
function pausiere() {
  if (pausiert || (!akt && !beiPause.size && !redet)) return; pausiert = true; const a = akt;
  if (a?.geraet) { try { speechSynthesis.pause(); } catch { /* egal */ } }
  else if (a?.q) { clearInterval(a.uhr); a.pos = Math.min(a.dauer, Math.max(0, AC.currentTime - a.start)); const m = a.worte?.[a.j]; if (m) a.pos = Math.max(0, Math.min(a.pos, m[0] - .03)); const q = a.q; a.q = null; q.onended = null; try { q.stop(); } catch { /* schon aus */ } }
  Mund.aus(); Mixer.sprache(false); melde();
}
function spielWeiter() { const a = akt; fortsetzen(); if (a?.geraet) { try { speechSynthesis.resume(); } catch { /* egal */ } } else if (a) anwerfen(a); melde(); }
function anwerfen(a) {
  const q = a.q = AC.createBufferSource(), spaet = Math.min(.4, AC.outputLatency || AC.baseLatency || 0); q.buffer = a.puffer; q.connect(Mund.knoten(AC));
  q.onended = () => { // das echte Ende. Kommt es viel zu früh, war es eine Störung.
    if (a.q !== q || a.aus) return; const t = AC.currentTime - a.start; if (t < a.dauer - .12) return beende(a, 'interrupted', 'zu frueh');
    if (spaet > .05) setTimeout(() => beende(a, 'completed'), spaet * 1000); else beende(a, 'completed'); // bei Bluetooth klingt es noch nach
  };
  Mixer.sprache(true); q.start(0, a.pos); a.start = AC.currentTime - a.pos; a.seit ??= performance.now(); Mund.an((a.dauer - a.pos) * 1000);
  let zuletzt = -1, steht = performance.now();
  a.uhr = setInterval(() => { // nur für die Markierung im Text und als Wächter, nie als Ende
    const t = AC.currentTime - a.start, jetzt = performance.now(); if (t !== zuletzt) { zuletzt = t; steht = jetzt; }
    if (a.worte && a.wort) { let j = -1; while (j + 1 < a.worte.length && a.worte[j + 1][0] <= t - spaet + .03) j++; if (j !== a.j) { a.j = j; a.wort(j); } }
    if (jetzt - steht > 1500) beende(a, 'interrupted', 'kontext ' + AC.state); else if (t > a.dauer + spaet + 1.5) beende(a, 'interrupted', 'kein ende');
  }, 25);
}
// Spricht eine Aufnahme und liefert das Ergebnis. o: tempo, teil [von, dauer], wort(j) meldet das gerade gesprochene Wort,
// nurAufnahme verbietet die Gerätestimme, trotzdem spielt auch Aussortiertes (nur im Elternbereich)
async function spiele(key, text, o = {}) {
  if (pausiert && !akt) { const r = rede; await new Promise(f => pauseEnde.push(f)); if (r !== rede) return 'cancelled'; }
  still(); const nr = spielNr, weg = () => nr !== spielNr;
  const ohne = grund => { gestoert.add(key); protokoll({ art: key, nr, quelle: '-', ende: 'error', grund }); return 'error'; };
  if (tonBereit) await frist(tonBereit, 4000); if (weg()) return 'cancelled';
  let s = null, grund = 'keine aufnahme'; try { s = await frist(stueck(key, o.teil, o.trotzdem), 5000); if (s === undefined) grund = 'laden dauert'; } catch (e) { grund = e?.message || 'laden'; }
  if (weg()) return 'cancelled';
  if (s) { if (!await wach()) { if (weg()) return 'cancelled'; if (AC) { gestoert.add(key); protokoll({ art: key, nr, quelle: s.quelle, ende: 'interrupted', grund: 'kontext ' + AC.state }); return 'interrupted'; } s = null; } if (weg()) return 'cancelled'; }
  if (!s) { if (o.nurAufnahme) return ohne(grund); protokoll({ art: key, nr, quelle: 'geraet', ende: 'ersatz', grund }); return vorlesen(text, o, key); }
  const f = o.tempo || 1, x = strecke(s.x, s.sr, f), puffer = AC.createBuffer(1, x.length, s.sr); puffer.getChannelData(0).set(x);
  const worte = s.worte?.map(([a, b]) => [(a + s.vor) / f, (b + s.vor) / f]) || (o.wort && o.laengen ? teileAuf(o.laengen, x.length / s.sr) : null);
  return new Promise(fertig => { akt = { key, nr, seite: lauf, quelle: s.quelle, puffer, dauer: x.length / s.sr, pos: 0, j: -1, worte, wort: o.wort, fertig }; if (!pausiert) anwerfen(akt); });
}
const teileAuf = (l, d) => { const s = l.reduce((a, b) => a + b, 0); let t = 0; return l.map(n => { const a = t; t += n / s * d; return [a, t]; }); }; // geschätzt, für eigene Aufnahmen

// ---------- Stimme des Geräts: nur Notlösung ----------
// Gute Stimmen heißen je nach Gerät "Premium", "Erweitert", "Natural" oder "Neural". Einfache und Spaßstimmen kommen zuletzt.
function deutscheStimmen() {
  const note = v => (/natural|neural|premium|enhanced|erweitert|siri|wavenet/i.test(v.name + v.voiceURI) ? 40 : 0) - (/compact|eloquence|espeak|eddy|flo\b|grand|oma|opa|reed|rocko|sandy|shelley/i.test(v.name + v.voiceURI) ? 40 : 0) + (/^de[-_]DE/i.test(v.lang) ? 10 : 0) + (v.localService ? 60 : 0) + (v.default ? 2 : 0);
  try { return speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)).sort((a, b) => note(b) - note(a)); } catch { return []; }
}
const geraeteStimme = () => { const l = deutscheStimmen(); return l.find(v => v.voiceURI === S.geraet) || l[0]; };
let ttsAb = -1e9; // manche Browser verschlucken einen Satz, der direkt nach dem Abbrechen kommt
const stimmenDa = () => { try { const s = speechSynthesis; if (s.getVoices().length || !s.addEventListener) return Promise.resolve(); return frist(new Promise(ok => s.addEventListener('voiceschanged', ok, { once: true })), 900); } catch { return Promise.resolve(); } };
async function vorlesen(text, o = {}, key = 'geraet') {
  const nr = spielNr, nein = grund => { gestoert.add(key); protokoll({ art: key, nr, quelle: 'geraet', ende: 'error', grund }); return 'error'; };
  if (!text || !window.speechSynthesis || S.geraet === 'aus') return nein('keine stimme');
  await stimmenDa(); const rest = 120 - (performance.now() - ttsAb); if (rest > 0) await new Promise(f => setTimeout(f, rest)); if (nr !== spielNr) return 'cancelled';
  const v = geraeteStimme(); try { if (!v && speechSynthesis.getVoices().length) return nein('keine deutsche stimme'); } catch { /* egal */ } // lieber still als mit englischer Aussprache
  return new Promise(fertig => {
    const u = new SpeechSynthesisUtterance(text); u.lang = v?.lang || 'de-DE'; if (v) u.voice = v; u.rate = .88 * (o.tempo || 1);
    const a = akt = { key, nr, seite: lauf, geraet: true, u, wort: o.wort, dauer: 0, fertig }; let los = false, wartet = 0, ruht = 0;
    u.onstart = () => { if (a.aus) return; los = true; a.seit = performance.now(); Mixer.sprache(true); Mund.an(300 + text.length * 90); };
    u.onend = () => beende(a, 'completed');
    u.onerror = e => beende(a, ['canceled', 'interrupted'].includes(e.error) ? 'interrupted' : 'error', 'tts ' + (e.error || ''));
    u.onboundary = e => { if (!a.aus && e.name === 'word' && a.wort) a.wort(text.slice(0, e.charIndex + 1).trim().split(/\s+/).length - 1); };
    a.uhr = setInterval(() => { // manche Geräte melden das Ende nie. Das gilt als Störung, nicht als gehört.
      if (pausiert) return; wartet += 200; let spricht = false; try { spricht = speechSynthesis.speaking; } catch { /* egal */ } ruht = los && !spricht ? ruht + 200 : 0;
      if (!los && wartet > 4500) beende(a, 'error', 'tts startet nicht'); else if (ruht > 1200) beende(a, 'interrupted', 'tts ohne ende'); else if (wartet > 6000 + text.length * 260 / (o.tempo || 1)) beende(a, 'interrupted', 'tts haengt');
    }, 200);
    if (pausiert) try { speechSynthesis.pause(); } catch { /* egal */ }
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
  if (!einzeln) return sagWort(w, { tempo: LANGSAM, laengen: w.silben.map(x => x.length + 1), wort: j => s.forEach((e, i) => e.classList.toggle('dran', i === j)) }); // eigene Wörter nie automatisch zerhacken
  let e = 'completed';
  for (let i = 0; i < w.silben.length && r === rede && !['interrupted', 'cancelled'].includes(e); i++) {
    s[i]?.classList.add('dran'); const x = await sagSilbe(w, i); if (x !== 'completed') e = x; await warte(150); s[i]?.classList.remove('dran');
  }
  return r === rede ? e : 'cancelled';
}
// 4. Lautieren: echte Laute, keine Buchstabennamen. Nur geprüfte Aufnahmen, die Gerätestimme würde Buchstabennamen sagen.
const lautKey = { ei: 'aɪ', au: 'aʊ', eu: 'ɔʏ', ie: 'iː', sch: 'ʃ', ch: 'x', st: 'ʃt', sp: 'ʃp', w: 'v', z: 'ts', ck: 'k', r: 'ʁ' };
const lautDa = l => bestaetigt('l:' + l);
const sagLaut = l => nurJetzt(spiele('l:' + l, '', { nurAufnahme: true }));
const kannLautieren = w => !!verz.laute[w.id]?.every(([, , l]) => !l || lautDa(l));
async function lautiere(w, wo) { // zeigt jeden Laut als Kärtchen und zieht am Ende alles zusammen
  const r = rede; wo.innerHTML = `<div class="lautreihe">${verz.laute[w.id].map(([p, n, l]) => `<span class="${l ? '' : 'stumm'}">${esc(w.id.slice(p, p + n))}</span>`).join('')}</div>`; const e = [...wo.querySelectorAll('span')];
  for (const [i, [, , l]] of verz.laute[w.id].entries()) { if (r !== rede) break; if (!l) continue; e[i].classList.add('dran'); await sagLaut(l); await warte(160); e[i].classList.remove('dran'); }
  if (r !== rede) return 'cancelled'; e.forEach(x => x.classList.add('dran')); const x = await sagGedehnt(w); e.forEach(x => x.classList.remove('dran')); return x;
}

// ---------- Wer darf reden? ----------
// AUFGABE  Ansagen, Lesemodelle und alles, was ein Kind oder Erwachsener antippt. Ersetzt, was gerade läuft.
// LOB      wartet, bis ausgeredet ist. Entfällt, wenn der Bildschirm wechselt.
// PLAUDERN Nilos Sprüche. Entfällt, sobald irgendetwas anderes gesprochen wird.
const PLAUDERN = 1, LOB = 2, AUFGABE = 3;
let rede = 0, redet = 0, stilleEnde = [];
const spricht = () => redet > 0 || !!akt;
function ausgeredet() { redet = 0; stilleEnde.splice(0).forEach(f => f()); }
function schweig() { rede++; still(); ausgeredet(); } // mit Absicht abbrechen
// Wartet, bis niemand mehr spricht. Danach wechselt die App von selbst weiter, ohne ein angetipptes Wort abzuschneiden.
async function ausreden() { while (redet) await nurJetzt(new Promise(f => stilleEnde.push(f))); }
async function sprichAls(rang, ...teile) {
  if (rang === PLAUDERN && (spricht() || mikStopp)) return 'cancelled';
  if (rang === LOB) await ausreden();
  const r = ++rede; still(); redet = rang; let gesamt = 'completed';
  try {
    for (const t of teile) {
      if (r !== rede) return 'cancelled';
      const e = await (typeof t === 'string' ? satz(t) : t.f ? t.f() : t()); if (r !== rede) return 'cancelled';
      if (e === 'interrupted') { gesamt = e; break; } if (e === 'error') gesamt = e;
    }
  } finally { if (r === rede) ausgeredet(); }
  if (rang === AUFGABE && gesamt !== 'completed') tonWeg(() => sprich(...teile));
  return gesamt;
}
const sprich = (...teile) => sprichAls(AUFGABE, ...teile);
// Vor jedem Wechsel, den die App selbst macht: ausreden lassen. Bei einer Tonstörung entscheidet das Kind, wann es weitergeht.
async function ausklang(ms = 300) { await ausreden(); await warte(ms); await ausreden(); if ($('.tonweg')) await nurJetzt(new Promise(f => { tonWegZu = f; })); }

// ---------- Wenn der Ton streikt ----------
// hoerziel gibt es nur bei Aufgaben, die ohne Hören nicht fair sind: { key, hilfe(), raus() }
let hoerziel = null, tonWegZu = null, tonWegGezeigt = false, tonWegFertig = false;
// Technisch nicht auswertbar: Der Ton war auf diesem Bildschirm gestört, und das gesuchte Wort war nie ganz zu hören
const technisch = () => !!hoerziel && (hoerziel.geholfen || (gestoert.size > 0 && !gespielt.has(hoerziel.key)));
function tonWeg(nochmal) {
  if ($('.tonweg') || !$('.stat') || tonWegFertig) return; // je Bildschirm nur einmal fragen
  if (!hoerziel && !tonLief && tonWegGezeigt) return; tonWegGezeigt = true; // ganz ohne Ton nicht auf jeder Seite melden
  const h = hoerziel, e = document.createElement('div'), zu = () => { e.remove(); const f = tonWegZu; tonWegZu = null; f?.(); }; e.className = 'tonweg'; e.setAttribute('role', 'alert');
  e.innerHTML = `<p>${esc(SAETZE.tonweg)}</p><div class="reihe"><button class="hoer" data-t="nochmal">${B.nochmal()} Noch einmal</button>${h ? '<button class="neben" data-t="hilfe">Mit Hilfe</button><button class="neben rand" data-t="raus">Überspringen</button>' : '<button class="neben" data-t="zu">Ohne Ton weiter</button>'}</div>`;
  $('.stat').append(e); if (AC?.state === 'running') sprichAls(LOB, 'tonweg');
  e.onclick = async ev => { const t = ev.target.closest('[data-t]')?.dataset.t; if (!t) return; if (t === 'nochmal') { await tonAn(); const f = tonWegZu; tonWegZu = null; e.remove(); await nochmal(); if ($('.tonweg')) tonWegZu = f; else f?.(); return; } tonWegFertig = true; zu(); if (t === 'hilfe') { h.geholfen = true; h.hilfe(); } if (t === 'raus') h.raus(); };
}

// ---------- Tonprotokoll für die Fehlersuche (Elternbereich, normal aus) ----------
// Nur technische Angaben, höchstens 30 Zeilen, nur auf diesem Gerät. Eigene Wörter der Familie stehen nie darin.
let diagnose = []; try { diagnose = JSON.parse(localStorage.getItem('lesewache-diagnose') || '[]'); } catch { /* leer */ }
function protokoll(x) {
  if (!S.diagnose) return; const eigen = /^[wsl]:/.test(x.art) && !woLiegt(x.art);
  diagnose.push([new Date().toTimeString().slice(0, 8), x.nr ?? '', eigen ? x.art.slice(0, 2) + '(eigenes Wort)' : x.art, x.quelle || '', x.soll ? x.soll.toFixed(1) + 's' : '', x.ist ? x.ist.toFixed(1) + 's' : '', AC?.state || 'aus', x.ende, x.grund || '']); diagnose = diagnose.slice(-30);
  try { localStorage.setItem('lesewache-diagnose', JSON.stringify(diagnose)); } catch { /* egal */ }
}

// ---------- Texte: Wörter antippen, mitlesen, Pause ----------
const nurWort = x => x.replace(/[^a-zäöüß]/gi, '');
const textHTML = (t, k = '', z = '') => `<p class="satz ${k}"${z === '' ? '' : ` data-z="${z}"`} lang="de">${t.split(' ').map(x => `<button class="w">${x.split('-').map(s => `<span>${esc(s)}</span>`).join('')}</button>`).join(' ')}</p>`;
const wortTon = (x, o) => nurJetzt(spiele(wortKey(x), x, o));
let getippt = null, getipptAm = 0;
function antippbar(beiTipp) { // einmal tippen: normal, noch mal tippen: langsam
  $$('.satz .w').forEach(e => e.onclick = () => {
    beiTipp?.(); const nochmal = getippt === e && Date.now() - getipptAm < 5000; getippt = nochmal ? null : e; getipptAm = Date.now();
    sprich(async () => { $$('.w.dran').forEach(x => x.classList.remove('dran')); e.classList.add('dran'); const x = await wortTon(nurWort(e.textContent), { tempo: nochmal ? LANGSAM : 1 }); e.classList.remove('dran'); return x; });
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
    const nr = ++lauf1; an = true; const p = sprich(...teile.map(f => async () => { const x = await f(); await warte(220); return x; })); beiPause.clear(); beiPause.add(zeig); zeig();
    await p; if (nr === lauf1) { an = false; beiPause.delete(zeig); zeig(); }
  };
  h.onclick = async () => { await tonAn(); if (!an) los(); else if (pausiert) spielWeiter(); else pausiere(); };
  neu.onclick = async () => { await tonAn(); los(); }; t.onclick = () => { S.tempo = S.tempo === 'langsam' ? 'normal' : 'langsam'; sichere(); t.setAttribute('aria-pressed', S.tempo === 'langsam'); if (an) los(); };
  zeig(); return los;
}
// Setzt den kurzen Text im Ansage-Feld und liest dazu vor. Die ausführliche Fassung kommt die ersten drei Male,
// danach nur noch die kurze, damit es nicht nervt. Tippen auf das Feld liest immer die ausführliche.
const ZUSATZ = ['haken', 'hoerhilfe', 'weiter', 'gemerkt', 'zurueck'];
function aufgabe(teile, stumm) {
  $('#atext').textContent = typeof teile[0] === 'string' ? KURZTEXT[teile[0]] || SAETZE[teile[0]] : teile[0].t + (teile[1] === 'sparen' ? ' Du brauchst noch mehr Marken.' : '');
  const k = $('#ansage'), i = k.querySelector('i'); let seit = 0; // solange die Ansage läuft, ist der Knopf ein Stopp-Knopf
  const los = async t => { const meins = seit = performance.now(); i.innerHTML = B.stopp(); k.setAttribute('aria-label', 'Stopp'); try { return await sprich(...t); } finally { if (seit === meins) { seit = 0; i.innerHTML = B.ton(); k.setAttribute('aria-label', 'Noch mal vorlesen'); } } };
  k.onclick = async () => { if (seit) { if (performance.now() - seit > 600) schweig(); return; } await tonAn(); if (!seit) los(teile); }; // Doppeltippen startet nur einmal
  if (stumm) return;
  const kennt = k => (S.ansagen[k] || 0) >= 3, jetzt = teile.flatMap(k => typeof k !== 'string' ? [k] : ZUSATZ.includes(k) && kennt(k) ? [] : [kennt(k) && SAETZE['k_' + k] ? 'k_' + k : k]);
  for (const k of teile) if (typeof k === 'string') S.ansagen[k] = Math.min(9, (S.ansagen[k] || 0) + 1);
  los(jetzt).then(e => { if (e === 'error' || e === 'interrupted') for (const k of teile) if (typeof k === 'string') S.ansagen[k]--; }); // nicht gehört zählt nicht als bekannt
}
