'use strict';
// ---------- Speicher ----------
const SCHLUESSEL = 'lesewache1';
const app = document.getElementById('app');
const leer = () => ({
  v: 1, pin: null, stufe: 1, marken: 0, einsaetze: 0, tage: {}, w: {}, log: [],
  lohn: [
    { id: 1, bild: '📺', name: 'Eine Folge schauen', preis: 2 }, { id: 2, bild: '🎮', name: '15 Minuten Handyspiel', preis: 2 },
    { id: 3, bild: '🍬', name: 'Etwas Süßes', preis: 2 }, { id: 4, bild: '⚽', name: 'Zusammen kicken', preis: 2 },
    { id: 5, bild: '🔧', name: 'Zusammen bauen', preis: 4 }, { id: 6, bild: '🍕', name: 'Essen aussuchen', preis: 6 }, { id: 7, bild: '🚒', name: 'Ausflug aussuchen', preis: 16 }],
  eigene: [], bewegung: 'normal', mission: null, spielOffen: false, eingeloest: [], begruesst: false, mikro: null, funk: {},
  bau: [], ort: 'wache', name: '', farbe: 'gelb', klang: true, ruhig: false, socken: 0, tore: 0,
  g: {}, letzte: [], check: [], probe: 0, farben: 'auto'
});
let S = leer(), speicherOk = true;
function lade() { try { const t = localStorage.getItem(SCHLUESSEL); if (t) S = Object.assign(leer(), JSON.parse(t)); } catch { speicherOk = false; } }
function sichere() { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(S)); speicherOk = true; } catch { speicherOk = false; } }

const tagText = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const zufall = n => Math.floor(Math.random() * n);
const misch = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const eins = a => a[zufall(a.length)];

// Jeder Bildschirmwechsel zählt hoch. Wartende Abläufe alter Bildschirme laufen dann nicht weiter.
let lauf = 0, frei = null; // frei: freiwillige Geschichte außerhalb eines Einsatzes
const nurJetzt = p => { const l = lauf; return new Promise(r => p.then(x => { if (l === lauf) r(x); })); };
const warte = ms => nurJetzt(new Promise(r => setTimeout(r, ms)));

// ---------- Ton ----------
let AC = null, ton = null, tonDaten = null, marken = {}, quelle = null, quelleEnde = null, tonFertig = null;
function ladeTon() {
  tonFertig = Promise.all([fetch('sprache.json').then(r => r.json()), fetch('sprache.mp3').then(r => r.arrayBuffer())])
    .then(([m, d]) => { marken = m; tonDaten = d; }).catch(() => {});
}
// Jeder Funkspruch hat eine eigene kleine Tondatei
let textTon = null, textId = null;
async function ladeText(id) {
  textTon = null; textId = id;
  try { const d = await (await fetch(`ton/${id}.mp3`)).arrayBuffer(), b = await new Promise((ok, nein) => AC.decodeAudioData(d, ok, nein)); if (textId === id) textTon = b; } catch { /* dann liest die Stimme des Geräts */ }
}
let entpackt = null, zTon = null, zLaedt = null; // zTon: Nilos Sätze in der Zentrale
let tonBereit = null, spielNr = 0;
const tonAn = () => tonBereit = weckeTon();
async function weckeTon() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: Ton trotz Lautlos-Schalter
    AC ??= new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume().catch(() => {});
    await tonFertig;
    // Nur einmal entpacken. Alle Aufrufe warten auf dasselbe Ergebnis.
    if (tonDaten) entpackt ??= new Promise((ok, nein) => AC.decodeAudioData(tonDaten, ok, nein)).then(b => { ton = b; tonDaten = null; });
    await entpackt;
    zLaedt ??= fetch('ton/zentrale.mp3').then(r => r.arrayBuffer()).then(d => new Promise((ok, nein) => AC.decodeAudioData(d, ok, nein))).then(b => { zTon = b; }).catch(() => { zLaedt = null; });
    await Promise.race([zLaedt, new Promise(r => setTimeout(r, 1500))]);
  } catch { /* ohne Ton geht es mit Text weiter */ }
}
// Silbenfarben: 'auto' blendet sie beim zweiten Lesen einer Geschichte ab Stufe 3 aus, 'aus' überall beim Lesen ganzer Sätze
const ohneFarbe = wieder => S.farben === 'aus' || (S.farben !== 'an' && wieder && S.stufe >= 3) ? 'ohnefarbe' : '';
addEventListener('pointerdown', () => { if (AC && AC.state !== 'running') AC.resume().catch(() => {}); }, true);
function still() {
  spielNr++;
  Mund.aus();
  if (quelle) { try { quelle.stop(); } catch { /* schon aus */ } quelle = null; }
  if (quelleEnde) { quelleEnde(); quelleEnde = null; }
  try { speechSynthesis.cancel(); } catch { /* gibt es nicht */ }
}
async function spiele(key, text) {
  still(); const nr = spielNr;
  if (tonBereit && (!ton || !zTon)) await Promise.race([tonBereit, new Promise(r => setTimeout(r, 4000))]); // beim ersten Tippen lädt der Ton noch
  if (nr !== spielNr) return;
  if (AC && AC.state !== 'running') await Promise.race([AC.resume().catch(() => {}), new Promise(r => setTimeout(r, 500))]); // nach dem Mikrofon wieder wecken
  const imText = textTon && marken.texte?.[textId]?.[key], zentral = !imText && marken.texte?.zentrale?.[key], m = imText || zentral || marken[key], puffer = imText ? textTon : zentral ? zTon : ton;
  if (puffer && m && AC.state === 'running') return new Promise(fertig => {
    const q = AC.createBufferSource(); q.buffer = puffer; q.connect(Mund.knoten(AC)); Mund.an(m[1] * 1000);
    quelle = q; quelleEnde = fertig;
    q.start(0, Math.max(0, m[0] - .04), m[1] + .12);
    setTimeout(() => { if (quelle === q) { quelle = null; quelleEnde = null; } fertig(); }, m[1] * 1000 + 120);
  });
  return vorlesen(text);
}
function vorlesen(text) { // Ersatzstimme des Geräts, für eigene Wörter der Eltern
  return new Promise(fertig => {
    if (!text || !window.speechSynthesis) return setTimeout(fertig, 300);
    const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = .8;
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('de')); if (v) u.voice = v;
    u.onstart = () => Mund.an(300 + text.length * 80); u.onend = u.onerror = () => { Mund.aus(); fertig(); }; setTimeout(fertig, 900 + text.length * 110);
    speechSynthesis.speak(u);
  });
}
const satz = k => nurJetzt(spiele('p:' + k, SAETZE[k]));
const sagWort = w => nurJetzt(spiele('w:' + w.id, w.id));
const sagSilbe = (w, i) => nurJetzt(spiele('s:' + (w.laute?.[i] ?? '?'), w.silben[i]));
async function sagLangsam(w) { // Silbe für Silbe, mit Markierung
  const s = $$('.wort .sil'), r = rede;
  for (let i = 0; i < w.silben.length && r === rede; i++) {
    s[i]?.classList.add('dran'); await sagSilbe(w, i); await warte(130); s[i]?.classList.remove('dran');
  }
}
// Spricht mehrere Teile nacheinander: Satzschlüssel oder Funktionen. Ein neuer Aufruf bricht den alten ab.
let rede = 0;
async function sprich(...teile) {
  const r = ++rede;
  for (const t of teile) { if (r !== rede) return; await (typeof t === 'string' ? satz(t) : t.f ? t.f() : t()); }
}
// Setzt den kurzen Text im Ansage-Feld und liest die ausführliche Fassung vor. Tippen auf das Feld wiederholt ihn.
function aufgabe(teile, stumm) {
  $('#atext').textContent = typeof teile[0] === 'string' ? KURZTEXT[teile[0]] || SAETZE[teile[0]] : teile[0].t + (teile[1] === 'sparen' ? ' Du brauchst noch mehr Marken.' : '');
  $('#ansage').onclick = async () => { await tonAn(); sprich(...teile); };
  if (!stumm) sprich(...teile);
}
function pieps(gut) {
  if (S.klang === false || !AC || AC.state !== 'running') return;
  (gut ? [523, 784] : [262]).forEach((f, i) => {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .11;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .24);
  });
}

function tatuetata() { // kurzes Martinshorn beim Start
  if (S.klang === false || !AC || AC.state !== 'running') return;
  [440, 587, 440, 587].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .3; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.1, t + .03); g.gain.setValueAtTime(.1, t + .26); g.gain.linearRampToValueAtTime(.0001, t + .3); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .31); });
}

// ---------- Mikrofon ----------
// Die Erkennung kommt vom Browser. In der Home-Bildschirm-App auf iPhone und iPad gibt es sie nicht, dort wird getippt.
const Erkenner = window.SpeechRecognition || window.webkitSpeechRecognition;
let mikKaputt = false, mikStopp = null;
const mikMoeglich = () => !!Erkenner && navigator.standalone !== true;
const mikAn = () => mikMoeglich() && S.mikro === true && !mikKaputt;
function hoereZu(reicht = () => false) { // liefert { texte } oder { fehler: 'leer' | 'aus' }
  rede++; still(); mikStopp?.();
  return nurJetzt(new Promise(fertig => {
    let r, vorbei = false, texte = [], uhr;
    const ende = x => {
      if (vorbei) return; vorbei = true; clearTimeout(uhr); mikStopp = null; try { r?.abort(); } catch { /* schon aus */ }
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* egal */ }
      setTimeout(() => fertig(x), 200);
    };
    const schluss = () => ende(texte.length ? { texte } : { fehler: 'leer' });
    mikStopp = schluss; uhr = setTimeout(schluss, 10000);
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
      r = new Erkenner(); r.lang = 'de-DE'; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false;
      r.onresult = e => {
        const t = [...e.results], alle = t.map(x => x[0].transcript).join(' ');
        texte = [...new Set([alle, ...t.flatMap(x => [...x].map(y => y.transcript)), ...texte])].slice(0, 24);
        if (reicht(texte)) schluss(); else if (t.at(-1).isFinal) schluss();
      };
      r.onerror = e => ende({ fehler: ['no-speech', 'aborted'].includes(e.error) ? 'leer' : 'aus' });
      r.onend = schluss; r.start();
    } catch { ende({ fehler: 'aus' }); }
  }));
}
const mikKnopf = t => `<button class="mik" id="mik"><i>${B.mik()}</i><span>${t}</span></button>`;
// pruefe(texte) liefert ein Ergebnis oder null. dann(ergebnis, grund) mit grund 'leer', 'anders' oder 'aus'.
function mikBereit(pruefe, dann, reicht = t => pruefe(t) !== null) {
  const m = $('#mik'); if (!m) return;
  const text = m.lastElementChild.textContent;
  m.onclick = async () => {
    if (m.classList.contains('an')) return;
    m.classList.add('an'); m.lastElementChild.textContent = 'Ich höre zu …';
    const x = await hoereZu(reicht);
    if (!m.isConnected) return;
    m.classList.remove('an'); m.lastElementChild.textContent = text;
    if (x.fehler === 'aus') { mikKaputt = true; m.remove(); await sprich('mikaus'); return dann(null, 'aus'); }
    const e = x.texte ? pruefe(x.texte) : null; dann(e, e !== null ? '' : x.texte ? 'anders' : 'leer');
  };
}
const glatt = t => t.toLowerCase().replace(/ß/g, 'ss').replace(/[^a-zäöü0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
function zahlAus(texte) {
  const Z = [[/^(1|ein|eins|eine|einen|einmal)$/, 1], [/^(2|zwei|zwo|zweimal)$/, 2], [/^(3|drei|dreimal)$/, 3], [/^(4|vier|viermal)$/, 4], [/^(5|fünf|fünfmal)$/, 5], [/^(6|sechs)$/, 6]];
  for (const t of texte) for (const w of glatt(t)) for (const [m, n] of Z) if (m.test(w)) return n;
  for (const t of texte) { const g = glatt(t).join(' '); if (/^(hier|wir|für|vir|fir)$/.test(g)) return 4; if (/^(frei|dry|trei)$/.test(g)) return 3; }
  return null;
}
function aehnlich(a, b) { // 1 = gleich, 0 = ganz anders
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let v = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const n = Math.min(d[j] + 1, d[j - 1] + 1, v + (a[i - 1] !== b[j - 1])); v = d[j]; d[j] = n; } }
  return 1 - d[b.length] / Math.max(a.length, b.length, 1);
}
const gehoert = (texte, ziel) => { // Wort erkannt? Auch wenn es in Silben gesprochen wurde
  const z = glatt(ziel).join('');
  return texte.some(t => { const g = glatt(t); return g.some((_, i) => [1, 2, 3, 4, 5].some(n => i + n <= g.length && aehnlich(g.slice(i, i + n).join(''), z) >= .78)); });
};

// ---------- Wortauswahl und Lernstand ----------
const alleWoerter = () => WOERTER.concat(S.eigene.map(e => ({ id: e.silben.join(''), silben: e.silben, bild: '', stufe: S.stufe, laute: null, gruppe: '', eigen: true })));
const wort = id => alleWoerter().find(w => w.id === id) || WOERTER[0];
const fach = (id, art) => S.w[id]?.[art] ?? 0;
function quote(n = 20) { const l = S.log.slice(-n); return l.length < 8 ? .8 : l.filter(x => x[3]).length / l.length; }
// art: 'l' = lesen, 's' = schreiben. Fach 0 bis 4 wie im Karteikasten.
function merke(w, art, richtig, uebung) {
  const e = S.w[w.id] ??= { l: 0, s: 0 };
  e[art] = richtig ? Math.min(4, e[art] + 1) : Math.max(0, e[art] - 1); e.t = tagText();
  if (!richtig) e.f = (e.f || 0) + 1;
  S.log.push([tagText(), uebung, w.id, richtig ? 1 : 0, w.stufe]); S.log = S.log.slice(-900); sichere();
}
function waehle(n, art, darf = () => true, ohne = []) {
  const heute = tagText(), leicht = quote() < .65;
  let pool = alleWoerter().filter(w => w.stufe <= S.stufe && darf(w) && !ohne.includes(w.id));
  if (pool.length < n) pool = WOERTER.filter(w => w.stufe <= Math.min(5, S.stufe + 1) && darf(w));
  return pool.map(w => {
    let g = w.eigen ? 3 : w.stufe === S.stufe ? (leicht ? 1 : 2.4) : .8;
    g *= [2, 1.8, 1.2, .6, .3][fach(w.id, art)]; if (S.w[w.id]?.t === heute) g *= .4;
    return [Math.random() ** (1 / g), w];
  }).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1].id);
}
function pruefeStufe() { // nach 20 Antworten auf dieser Stufe: ab 85 % höher, unter 55 % leichter. Wer lange dabei ist, kommt schon ab 70 % weiter, damit es nicht langweilig wird
  const alle = S.log.filter(x => x[4] === S.stufe), l = alle.slice(-20), q = l.filter(x => x[3]).length / l.length;
  if (l.length < 20) return 0;
  const alt = S.stufe;
  if (q >= .85 || (alle.length >= 45 && q >= .7)) setzeStufe(Math.min(5, alt + 1)); else if (q < .55) setzeStufe(Math.max(1, alt - 1));
  return S.stufe - alt;
}
function setzeStufe(s) { // auf der neuen Stufe beginnt das Zählen von vorn
  if (s === S.stufe) return;
  S.stufe = s; S.log.forEach(x => { if (x[4] === s) x[4] = 0; }); sichere();
}
// Silben, die einzeln gesprochen eindeutig klingen (marken[..][2] = undeutliche Aufnahme)
const hoerbar = w => w.silben.map((s, i) => i).filter(i => w.silben[i].length > 1 && !/^ck/i.test(w.silben[i]) && !marken['s:' + w.laute[i]]?.[2]);
const wieviele = () => quote() < .65 ? 2 : 3;

// ---------- Bausteine ----------
const wortHTML = (w, knopf) => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((s, i) => knopf ? `<button class="sil" data-s="${i}">${esc(s)}</button>` : `<span class="sil">${esc(s)}</span>`).join('')}</div>`;
const schlicht = w => `<div class="schlicht ${w.id.length > 9 ? 'lang' : ''}" lang="de">${esc(w.id)}</div>`;
const foto = w => w.bild ? `<div class="foto">${B.pic(w.bild)}</div>` : '';
const hoerKnopf = t => `<button class="hoer" id="hoer">${B.ton()} ${t}</button>`;
const haken = (t = 'Fertig', k = '') => `<button class="knopf haken ${k}" id="ok">${B.haken()} ${t}</button>`;
function zeige(html) { lauf++; rede++; still(); mikStopp?.(); app.innerHTML = html; scrollTo(0, 0); }
// Jeder Bildschirm für das Kind: Kopfzeile, Ansage-Feld mit Nilo, Inhalt.
function seite(teile, innen, { kopf = '<span></span>', stumm = false, zurueck = heim, ort = '' } = {}) {
  const w = ORTE[ort] ? ort : (frei || S.mission)?.ort; kleide(w || S.ort);
  zeige(`<div class="grund ${ORTE[ort] || !ort ? 'o-' + (w || S.ort) : ort}"></div><section class="stat kind"><div class="leiste"><button class="rund" id="heim" aria-label="Zurück">${B.haus()}</button>${kopf}</div><button class="sprecher" id="ansage" aria-label="Noch mal vorlesen"><b class="nkopf"></b><span id="atext"></span><i>${B.ton()}</i></button><div class="mitte">${innen}</div></section>`);
  $('#heim').onclick = () => zurueck(); aufgabe(teile, stumm);
}
function rahmen(teile, innen, stumm) {
  const m = frei || S.mission, ort = { loeschen: 'glut', elf: 'stadion' }[teile[0]] || '';
  seite(teile, innen, { stumm, ort, zurueck: frei ? () => { const o = frei.ort; frei = null; raum(o); } : heim, kopf: m.art === 'buch' ? `<b>${esc('Freie Geschichte')}</b>` : `<div class="sterne" role="img" aria-label="${m.i} von ${m.plan.length} Sternen">${m.plan.map((_, i) => B.stern(i < m.i)).join('')}</div>` });
}
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const klick = s => nurJetzt(new Promise(r => { const e = $(s); e.onclick = () => { e.onclick = null; r(e); }; }));
const lob = () => sprich('gut' + zufall(4));

// Auswahl mit Hilfe: erst ein neuer Versuch, dann zeigt Nilo die Lösung. Endet immer mit der richtigen Antwort.
// tippe(i) nimmt eine Antwort an, egal ob getippt oder gesprochen. hilfe(fehler) kann eigene Hinweise geben.
let tippe = () => {};
function auswahl(ok, beiFehler, hilfe) {
  const wo = $('.wahl'), k = $$('.wahl .karte'); let fehler = 0;
  return nurJetzt(new Promise(fertig => {
    tippe = async i => {
      if (!wo.isConnected || wo.classList.contains('gesperrt')) return;
      const e = k[i];
      if (i === ok) { wo.classList.add('gesperrt'); e.classList.remove('zeig'); e.classList.add('ok'); rede++; still(); pieps(1); Effekt.funken(...Effekt.stelle(e)); return fertig(fehler === 0); }
      fehler++; wo.classList.add('gesperrt'); e?.classList.add('wackel', 'weg'); rede++; still(); pieps(0);
      await warte(350);
      if (hilfe && fehler < 3) await hilfe(fehler, i);
      else { if (fehler > 1 || k.length < 3) { k[ok].classList.add('zeig'); await sprich('loesung'); } else await sprich('nochmal'); await beiFehler?.(); }
      wo.classList.remove('gesperrt');
    };
    k.forEach((e, i) => e.onclick = () => tippe(i));
  }));
}
// Bilder, die nicht zum Wort passen
function andere(w, n) {
  const rest = misch(WOERTER.filter(x => x.id !== w.id && x.stufe <= Math.max(2, S.stufe) && x.bild !== w.bild && (!x.gruppe || x.gruppe !== w.gruppe))), f = [];
  if (quote() >= .65) rest.sort((a, b) => (b.id[0] === w.id[0]) - (a.id[0] === w.id[0]));
  for (const x of rest) if (f.length < n && !f.some(y => y.gruppe && y.gruppe === x.gruppe)) f.push(x);
  return f;
}
const bildWahl = l => `<div class="wahl" style="--n:${l.length}">${l.map(b => `<button class="karte bildk" aria-label="Bild">${B.pic(b)}</button>`).join('')}</div>`;
// Nach jeder Übung steht das Wort mit richtiger Silbentrennung da und wird Silbe für Silbe gesprochen.
async function ergebnis(w) {
  const l = async () => { await sagLangsam(w); await sagWort(w); };
  rahmen(['ergebnis', l], `${foto(w)}${wortHTML(w, 1)}<p class="zahl">${w.silben.length} ${w.silben.length > 1 ? 'Silben' : 'Silbe'}</p>${haken('Weiter')}`, true);
  $$('.sil').forEach((e, i) => e.onclick = () => sprich(() => sagSilbe(w, i)));
  sprich('gut' + zufall(4), l); await klick('#ok');
}
// Das Wort wirklich lesen: laut ins Mikrofon oder das passende Bild finden
async function lesen(w, geholfen) {
  if (mikAn()) {
    rahmen(['selbst'], `${wortHTML(w)}${mikKnopf('Vorlesen')}${w.bild ? `<button class="neben" id="statt">${B.pic('🌹')} Lieber Bilder</button>` : ''}`);
    const wie = await nurJetzt(new Promise(fertig => {
      let v = 0; if ($('#statt')) $('#statt').onclick = () => fertig('bild');
      mikBereit(t => gehoert(t, w.id) ? true : null, async (gut, grund) => {
        if (gut) { pieps(1); await sprich('gelesen'); return fertig('gut'); }
        if (grund === 'aus') return fertig('bild');
        if (++v > 2) { await sprich('lesegut'); return fertig('geuebt'); }
        await sprich(grund === 'leer' ? 'nichtverstanden' : 'lesehilfe', ...(grund === 'leer' ? [] : [() => sagLangsam(w), () => sagWort(w)]));
      });
    }));
    if (wie === 'gut') return merke(w, 'l', !geholfen, 'lesen');
    if (wie === 'geuebt') return;
  }
  if (!w.bild) return;
  const opt = misch([w, ...andere(w, wieviele() - 1)]);
  rahmen(['bild'], `${wortHTML(w)}${bildWahl(opt.map(o => o.bild))}`);
  const gut = await auswahl(opt.indexOf(w), () => sagLangsam(w)); merke(w, 'l', gut && !geholfen, 'lesen');
}

// ---------- Übungen ----------
const VOKAL = /au|äu|eu|ei|ai|ie|ee|aa|oo|[aeiouäöüy]/i;
const ue = {
  // Silben hüpfen: Wort lesen, bewegen, Silben zählen. Die Zahl wird geprüft, danach wird das Wort gelesen.
  async sprung(ids) {
    const art = S.bewegung === 'leise' ? eins(['klatsch', 'kick']) : eins(['hops', 'klatsch', 'kick', 'stampf']);
    for (const [nr, id] of ids.entries()) {
      const w = wort(id); let geholfen = false;
      const hoer = () => { geholfen = true; sprich(() => sagWort(w)); }, spaet = () => { $('#hoer').classList.add('spaeter'); const h = $('#hoer'); setTimeout(() => h.classList.remove('spaeter'), 4000); }; // erst selbst versuchen
      rahmen([art, ...(nr ? [] : ['hoerhilfe']), 'haken'], `${figur(S.mission?.ort || S.ort, 'jubelt', 'stehend')}${schlicht(w)}${hoerKnopf('Wort hören')}${haken('Gemacht')}`);
      $('#hoer').onclick = hoer; spaet(); await klick('#ok');
      const max = Math.max(4, w.silben.length), mik = mikAn();
      rahmen([mik ? 'wievielemik' : 'wieviele'], `<div id="z">${schlicht(w)}</div>${hoerKnopf('Wort hören')}<div class="wahl" style="--n:${max}">${Array.from({ length: max }, (_, i) => `<button class="karte">${i + 1}</button>`).join('')}</div>${mik ? mikKnopf('Zahl sagen') : ''}`);
      $('#hoer').onclick = hoer;
      mikBereit(zahlAus, (n, grund) => { if (n) tippe(n - 1); else if (grund !== 'aus') sprich('nichtverstanden'); });
      const gut = await auswahl(w.silben.length - 1, () => sagLangsam(w), async f => {
        geholfen = true; if (f > 1) $('#z').innerHTML = wortHTML(w);
        await sprich(f > 1 ? 'zeighilfe' : 'zaehlhilfe', () => sagLangsam(w));
      });
      S.log.push([tagText(), 'sprung', w.id, gut ? 1 : 0, 0]); sichere(); await warte(300);
      await lesen(w, geholfen); await ergebnis(w);
    }
  },
  // Funkspruch: ein kurzer Text zum Selberlesen, danach eine Frage zum Inhalt
  async funk([id]) {
    const g = GESCHICHTEN.find(x => x.id === id) || GESCHICHTEN[0], saetze = g.zeilen.slice(0, -1);
    if (AC) await nurJetzt(ladeText(g.id));
    const hoere = i => () => nurJetzt(spiele(`f:${g.id}.${i}`, g.zeilen[i].replace(/-/g, '')));
    const satzHTML = (z, i) => `<p class="satz" data-z="${i}" lang="de">${z.split(' ').map(x => `<button class="w">${x.split('-').map(s => `<span>${esc(s)}</span>`).join('')}</button>`).join(' ')}</p>`;
    const nur = x => x.replace(/[^a-zäöüß]/gi, '');
    const woerterAn = () => $$('.w').forEach(e => e.onclick = () => { const x = nur(e.textContent); sprich(() => nurJetzt(spiele(marken['w:' + x] ? 'w:' + x : 'w:' + x.toLowerCase(), x))); });
    for (const [i, z] of saetze.entries()) {
      const mik = mikAn(), alle = z.split(' ').map(nur);
      rahmen([mik ? 'funkmik' : 'funk', 'haken'], `<div class="funk ${ohneFarbe()}"><b>Funkspruch ${i + 1} von ${saetze.length}</b>${satzHTML(z, i)}</div>${mik ? mikKnopf('Vorlesen') : ''}<div class="reihe">${hoerKnopf('Satz hören')}${haken('Gelesen', 'spaeter')}</div>`, i > 0);
      woerterAn(); $('#hoer').onclick = () => sprich(hoere(i)); { const h = $('#hoer'); h.classList.add('spaeter'); setTimeout(() => h.classList.remove('spaeter'), 1000 + alle.length * 700); } // erst selbst versuchen, Wörter sind sofort antippbar
      const da = () => $('#ok')?.classList.remove('spaeter'); setTimeout(da, 1200 + alle.length * 500); // erst lesen, dann weiter
      const treffer = t => alle.map(x => gehoert(t, x));
      mikBereit(treffer, (ok, grund) => {
        da(); if (!ok) return grund !== 'aus' && sprich('nichtverstanden');
        $$('.w').forEach((e, j) => ok[j] && e.classList.add('gut'));
        const n = $$('.w.gut').length / alle.length; if (n >= .6) { pieps(1); sprich('satzgut'); } else sprich('satzfast');
      }, t => treffer(t).every(Boolean));
      await klick('#ok');
    }
    const opt = misch(g.bilder), ids = WOERTER.filter(w => w.bild === g.bilder[0]).map(w => w.id), stelle = saetze.map((z, i) => i).filter(i => ids.some(x => saetze[i].replace(/-/g, '').includes(x)));
    rahmen(['frage'], `<div class="funk eng ${ohneFarbe()}">${saetze.map(satzHTML).join('')}</div>${satzHTML(g.zeilen.at(-1), saetze.length).replace('"satz"', '"satz frage"')}${hoerKnopf('Frage hören')}${bildWahl(opt)}`);
    woerterAn(); $('#hoer').onclick = () => sprich(hoere(saetze.length));
    const gut = await auswahl(opt.indexOf(g.bilder[0]), null, async () => { stelle.forEach(i => $(`[data-z="${i}"]`).classList.add('treffer')); await sprich('schaunach', ...stelle.map(hoere)); });
    S.log.push([tagText(), 'funk', g.id, gut ? 1 : 0, 0]); S.funk[g.id] = (S.funk[g.id] || 0) + 1; sichere(); await lob(); await warte(300);
  },
  // Feuer löschen: Im Wort fehlt eine Silbe
  async loeschen(ids) {
    for (const [nr, id] of ids.entries()) {
      const w = wort(id), kann = hoerbar(w);
      const i = eins(kann.length ? kann : [0]), s = w.silben[i].toLowerCase(), laut = w.laute[i];
      const pool = new Map(); WOERTER.filter(x => x.stufe <= S.stufe).forEach(x => x.silben.forEach((t, j) => { t = t.toLowerCase(); if (t.length > 1 && t !== s && x.laute[j] !== laut && !/^ck/.test(t)) pool.set(t, x.laute[j]); }));
      const nah = t => (t[0] === s[0]) * 2 + (t.at(-1) === s.at(-1)) * 1.5 - Math.abs(t.length - s.length) + (t.match(VOKAL)?.[0] === s.match(VOKAL)?.[0]);
      const sortiert = misch([...pool.keys()]).sort((a, b) => nah(b) - nah(a));
      const falsch = misch(quote() < .65 ? misch([...pool.keys()]) : sortiert.slice(0, 7)).slice(0, wieviele() - 1), opt = misch([s, ...falsch]);
      const sag = async () => { await sagWort(w); await warte(250); await sagSilbe(w, i); };
      const luecke = `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((x, j) => `<span class="sil">${j === i ? '<span class="luecke breit">?</span>' : esc(x)}</span>`).join('')}</div>`;
      rahmen(['loeschen', sag], `<div id="h">${B.brand(nr, ids.length)}</div><div id="z">${luecke}</div>${hoerKnopf('Hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(t => `<button class="karte">${i ? t : t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>`, nr > 0);
      if (nr) sprich(sag); $('#hoer').onclick = () => sprich(sag);
      const gut = await auswahl(opt.indexOf(s), () => sagSilbe(w, i)); merke(w, 'l', gut, 'loeschen');
      const f = $('.haus .feuer'); if (f) { Effekt.wasser(...Effekt.stelle(f)); await warte(620); }
      $('#h').innerHTML = B.brand(nr + 1, ids.length); $('#z').innerHTML = wortHTML(w); await sagLangsam(w); await sagWort(w); if (nr === ids.length - 1) await lob(); await warte(350);
    }
  },
  async koenig(ids) {
    for (const [nr, id] of ids.entries()) {
      const w = wort(id), mitE = w.silben.length - 1, letzte = w.silben[mitE].match(VOKAL)?.[0].toLowerCase();
      const i = letzte === 'e' && mitE && Math.random() < .7 ? mitE : zufall(w.silben.length), t = w.silben[i], m = t.match(VOKAL), k = m[0];
      const doppel = k.length > 1, sperr = { e: 'ä', 'ä': 'e', ie: 'i', ee: 'e', i: 'ie', eu: 'äu', 'äu': 'eu', ei: 'ai', ai: 'ei' }[k.toLowerCase()];
      const falsch = misch((doppel ? ['au', 'ei', 'eu', 'ie', 'a', 'o'] : ['a', 'e', 'i', 'o', 'u']).filter(x => x !== k.toLowerCase() && x !== sperr)).slice(0, wieviele() - 1);
      const gross = x => k[0] !== k[0].toLowerCase() ? x[0].toUpperCase() + x.slice(1) : x, opt = misch([k, ...falsch.map(gross)]);
      const bau = f => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}">${w.silben.map((s, j) => j !== i ? `<span class="sil">${esc(s)}</span>` : `<span class="sil">${esc(s.slice(0, m.index))}<span class="luecke ${f ? 'voll' : ''}">${f || B.krone()}</span>${esc(s.slice(m.index + k.length))}</span>`).join('')}</div>`;
      const sag = async () => { await sagWort(w); await warte(200); await sagLangsam(w); };
      rahmen(['koenig', sag], `${foto(w)}<div id="z">${bau()}</div>${hoerKnopf('Silben hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(x => `<button class="karte">${x}</button>`).join('')}</div>`, nr > 0);
      $('#hoer').onclick = () => sprich(sag); if (nr) sprich(sag);
      const gut = await auswahl(opt.indexOf(k), () => sagSilbe(w, i)); merke(w, 's', gut, 'koenig');
      $('#z').innerHTML = bau(k); await warte(500); await ergebnis(w);
    }
  },
  async bauen(ids) {
    for (const [nr, id] of ids.entries()) {
      const w = wort(id), fremd = w.silben.length < 3 ? [eins(eins(WOERTER.filter(x => x.stufe <= S.stufe && x.id !== w.id && x.silben.every(s => !w.silben.some(y => y.toLowerCase() === s.toLowerCase())))).silben).toLowerCase()] : [];
      const teile = misch([...w.silben.map(s => s.toLowerCase()), ...fremd]);
      const plaetze = n => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}">${w.silben.map((s, i) => `<span class="sil">${i < n ? esc(s) : '&nbsp;'.repeat(s.length + 1)}</span>`).join('')}</div>`;
      const sag = () => sagWort(w);
      rahmen(['bauen', sag], `${foto(w)}<div id="z">${plaetze(0)}</div>${hoerKnopf('Wort hören')}<div class="kacheln">${teile.map(t => `<button class="kachel" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`, nr > 0);
      $('#hoer').onclick = () => sprich(sag); if (nr) sprich(sag);
      let n = 0, fehler = 0, hier = 0;
      await nurJetzt(new Promise(fertig => $$('.kachel').forEach(e => e.onclick = () => {
        if (n >= w.silben.length) return;
        if (e.dataset.t === w.silben[n].toLowerCase()) {
          const j = n; sprich(() => sagSilbe(w, j)); n++; hier = 0; $$('.kachel').forEach(x => x.classList.remove('zeig')); e.classList.add('weg'); $('#z').innerHTML = plaetze(n);
          if (n === w.silben.length) { pieps(1); setTimeout(fertig, 700); }
        } else { fehler++; hier++; pieps(0); e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel'); const j = n; sprich(() => sagSilbe(w, j)); if (hier > 1) $$('.kachel').find(x => !x.classList.contains('weg') && x.dataset.t === w.silben[n].toLowerCase()).classList.add('zeig'); }
      })));
      merke(w, 's', !fehler, 'bauen'); await ergebnis(w);
    }
  },
  async diktat(ids) {
    for (const id of ids) {
      const w = wort(id), weg = S.bewegung === 'leise' ? 'weg4' : 'weg' + (S.stufe > 1 ? zufall(5) : eins([0, 1, 2, 4]));
const sag = async () => { await sagWort(w); await warte(200); await sagLangsam(w); };
      rahmen(['lauf1', sag, 'gemerkt'], `${foto(w)}${wortHTML(w, 1)}${hoerKnopf('Wort hören')}${haken('Gemerkt')}`);
      $('#hoer').onclick = () => sprich(sag); $$('.sil').forEach((e, i) => e.onclick = () => sprich(() => sagSilbe(w, i)));
      await klick('#ok');
      rahmen([weg, 'zurueck'], `${figur(S.mission?.ort || S.ort, 'winkt', 'stehend')}${haken('Bin zurück', 'spaeter')}`);
      setTimeout(() => $('#ok')?.classList.remove('spaeter'), 6000); await klick('#ok');
      const b = [...w.id], fremd = misch([...'aeioumnlrstdbgk'].filter(x => !w.id.toLowerCase().includes(x))).slice(0, 2), teile = misch([...b, ...fremd]);
      let p = 0, fehler = 0, hier = 0;
      const male = () => { let k = 0; $('#z').innerHTML = w.silben.map(s => `<div class="gruppe">${[...s].map(c => { const h = `<span class="platz ${k === p ? 'dran' : ''}">${k < p ? esc(c) : ''}</span>`; k++; return h; }).join('')}</div>`).join(''); };
      rahmen(['schreiben'], `${foto(w)}<div class="plaetze" id="z"></div>${hoerKnopf('Silben hören')}<div class="kacheln">${teile.map(t => `<button class="kachel" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`);
      $('.mitte').classList.add('schreib'); male(); $('#hoer').onclick = () => sprich(() => sagLangsam(w));
      await nurJetzt(new Promise(fertig => $$('.kachel').forEach(e => e.onclick = () => {
        if (p >= b.length) return;
        if (e.dataset.t === b[p]) {
          p++; hier = 0; $$('.kachel').forEach(x => x.classList.remove('zeig')); e.classList.add('weg'); male();
          let ende = 0; w.silben.forEach((s, i) => { ende += [...s].length; if (ende === p) sprich(() => sagSilbe(w, i)); });
          if (p === b.length) { pieps(1); setTimeout(fertig, 800); }
        } else {
          fehler++; hier++; pieps(0); e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel');
          let ende = 0; const i = w.silben.findIndex(s => (ende += [...s].length) > p); sprich(() => sagSilbe(w, i));
          if (hier > 1) $$('.kachel').find(x => !x.classList.contains('weg') && x.dataset.t === b[p]).classList.add('zeig');
        }
      })));
      merke(w, 's', fehler < 2, 'diktat'); await ergebnis(w);
    }
  },
  async elf(ids) {
    for (const [nr, id] of ids.entries()) {
      const w = wort(id), opt = misch([w, ...andere(w, wieviele() - 1)]); let hilfe = false;
      rahmen(['elf', 'hilfe'], `${wortHTML(w, 1)}${bildWahl(opt.map(o => o.bild))}`, nr > 0);
      $$('.sil').forEach((e, i) => e.onclick = () => { hilfe = true; sprich(() => sagSilbe(w, i)); });
      const gut = await auswahl(opt.indexOf(w), () => sagLangsam(w)); merke(w, 'l', gut && !hilfe, 'elf');
      await sagWort(w); const links = Math.random() < .5;
      rahmen(['elf', 'hilfe'], `${B.tor(links ? 30 : 70)}${wortHTML(w)}`, true);
      await warte(250); schiess((links ? 62 : 24) + zufall(14), 36 + zufall(16)); hechte(links ? 40 : 60, links ? 1 : -1); await warte(480); pieps(1); Effekt.konfetti(50); await sprich(nr % 2 ? 'gut4' : 'tor'); await sagLangsam(w); await warte(300);
    }
  }
};
function hechte(x, seite) { const k = $('#keeper'); if (k) { k.style.transition = 'all .42s cubic-bezier(.2,.7,.4,1)'; k.style.left = x + '%'; k.style.transform = `translate(-50%,${seite ? '-14%' : '0'}) rotate(${seite * 38}deg)`; } }
function schiess(x, y) { const b = $('#b'); if (b) b.style.cssText = x === undefined ? '' : `left:${x}%;top:${y}%;width:6%;transform:translate(-50%,-50%) rotate(${x * 9}deg)`; }

// ---------- Einsatz ----------
// Erst die ganz kurzen Texte, dann die am seltensten gelesenen der eigenen Stufe
function naechsterText(ort = S.ort) {
  // Geschichten vom gewählten Ort kommen vor den allgemeinen, Geschichten von anderen Orten bleiben dort
  const oft = g => S.funk[g.id] || 0, da = GESCHICHTEN.filter(g => !g.ort || g.ort === ort), hier = g => g.ort === ort ? 0 : 1, neu = misch(da).sort((a, b) => hier(a) - hier(b)).find(g => !g.stufe && !oft(g));
  if (neu && S.stufe < 3 && (neu.ort || S.einsaetze < 4)) return neu.id;
  return misch(da.filter(g => g.stufe && g.stufe <= S.stufe)).sort((a, b) => oft(a) - oft(b) || hier(a) - hier(b) || b.stufe - a.stufe)[0].id;
}
function vorladen(plan) { // Bilder des Einsatzes schon mal holen
  ['nilo-hechtet', 'grund-stadion', 'grund-feuer', 'haus4-1', 'haus4-0', 'feuer', 'stadion', 'ball'].forEach(n => new Image().src = `bild/${n}.webp`);
  plan.flatMap(s => s.o || [s]).forEach(s => s.w.forEach(id => (s.t === 'befehl' ? [BEFEHLE.find(b => b.id === id)?.bild] : s.t === 'laut' ? [lautWort(id.split('|')[1])?.bild] : s.t === 'funk' || s.t === 'echo' ? GESCHICHTEN.find(g => g.id === id)?.bilder || [] : [wort(id).bild]).forEach(b => b && (new Image().src = `bild/w/${hex(b)}.webp`))));
}
async function einsatz(art = 'voll') {
  await tonAn();
  if (!S.mission || S.mission.tag !== tagText()) S.mission = macheEinsatz(art);
  const m = S.mission; m.ort ??= S.ort; sichere(); vorladen(m.plan);
  while (m.i < m.plan.length) {
    if (m.plan[m.i].t === 'wahl') await bestimme(m);
    const s = m.plan[m.i]; await ue[s.t](s.w); if (s.t === 'funk') S.letzte = [...new Set([...s.w, ...(S.letzte || [])])].slice(0, 4); m.i++; sichere();
    if (m.i < m.plan.length) {
      const halb = m.art === 'voll' && !m.halb && m.i >= m.plan.length / 2; if (halb) { m.halb = 1; S.marken++; sichere(); } // die erste Marke schon unterwegs
      rahmen([halb ? 'halbzeit' : 'station', 'weiter'], `${halb ? `<div class="marken halb">${B.marke()}</div>` : ''}${einsatzkarte(m, 'zwischen')}${figur(m.ort, 'jubelt', 'stehend')}${haken('Weiter')}<button class="neben rand" id="pause">Pause</button>`);
      const st = $$('.sterne img')[m.i - 1]; if (st) { st.classList.add('neu'); Effekt.funken(...Effekt.stelle(st)); }
      $('#pause').onclick = () => { $('#pause').remove(); aufgabe(['pause', 'weiter']); };
      await klick('#ok');
    }
  }
  const neu = m.art === 'voll' && !m.halb ? 2 : 1;
  S.mission = null; S.einsaetze++; S.marken += neu; S.tage[tagText()] = { art: m.art, n: (S.tage[tagText()]?.n || 0) + 1 }; S.spielOffen = true;
  const auf = pruefeStufe() > 0; sichere();
  seite(['mission', ...(auf ? ['neuestufe'] : []), 'weiter'], `<div class="sieg">${einsatzkarte(m, 'fertig')}<div>${figur(m.ort, 'jubelt', 'stehend')}<div class="marken">${B.marke().repeat(neu)}</div></div></div>${haken('Weiter')}`, { ort: m.ort }); Effekt.konfetti(130); Klang.jubel();
  await klick('#ok'); bauWahl(m.ort, true);
}

// ---------- Minispiele: eine Runde je Einsatz ----------
function spielwahl() {
  if (!S.spielOffen) return heim();
  seite(['spiel'], `<div class="wahl spiele" style="--n:2"><button class="karte" id="a" aria-label="Elfmeter"><img src="bild/stadion.webp" alt="">Elfmeter</button><button class="karte" id="b" aria-label="Feuer löschen"><img src="bild/haus9-1.webp" alt="">Feuer löschen</button></div>`);
  $('#a').onclick = elfmeter; $('#b').onclick = loeschspiel;
}
async function spielaus(text) {
  seite(['spielende', 'weiter'], `${figur(S.ort, 'jubelt', 'stehend')}<p class="stand">${text}</p>${haken('Zur Zentrale')}`);
  await klick('#ok'); heim();
}
function elfmeter() {
  S.spielOffen = false; sichere(); let schuss = 0, tore = 0, frei = true, x = 0; const max = 8;
  seite(['elfspiel'], `${B.tor()}<p class="stand" id="erg">&nbsp;</p>`, { ort: 'stadion', kopf: `<b id="st">Tore: 0</b><b id="re">Noch ${max}</b>` });
  const l = lauf, feld = $('.arena'), kp = $('#keeper'); feld.style.cursor = 'pointer';
  let t0 = null, z = 0;
  const lp = t => { if (l !== lauf) return; t0 ??= t; if (frei) { z += Math.min(40, t - t0) * (.0016 + schuss * .00015); x = Math.sin(z) * 25; kp.style.left = 50 + x + '%'; } t0 = t; requestAnimationFrame(lp); }; requestAnimationFrame(lp);
  feld.onpointerdown = async e => {
    if (!frei) return; const r = feld.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
    if (py > 76) return; frei = false; schuss++; const zx = Math.max(18, Math.min(82, px)), zy = Math.max(32, Math.min(62, py));
    schiess(zx, zy); const da = 50 + x, gehalten = Math.abs(zx - da) < 13; hechte(gehalten ? zx : da + Math.sign(zx - da) * 9, Math.sign(zx - da) * (gehalten ? .6 : 1)); await warte(480);
    if (!gehalten) { tore++; Effekt.konfetti(36); } pieps(!gehalten); $('#st').textContent = `Tore: ${tore}`; $('#re').textContent = `Noch ${max - schuss}`; $('#erg').textContent = gehalten ? 'Gehalten!' : 'Tor!';
    await warte(750); if (schuss >= max) return spielaus(`${tore} Tore!`); schiess(); hechte(50 + x, 0); await warte(500); if (kp.isConnected) { kp.style.transition = ''; kp.style.transform = ''; } frei = true;
  };
}
function loeschspiel() {
  S.spielOffen = false; sichere(); let punkte = 0, zeit = 40; const an = new Set();
  // Fenster in Prozent des Bildes (Haus 6,6 × 7 Einheiten)
  const f = Array.from({ length: 9 }, (_, i) => { const x = 1.3 + i % 3 * 2, z = 1.4 + (i / 3 | 0) * 2; return { l: (x - .85) / 6.6 * 100, r: 100 - (x + .85) / 6.6 * 100, u: (z - .95) / 7 * 100, o: 100 - (z + .95) / 7 * 100, x: x / 6.6 * 100, y: (z - .68) / 7 * 100 }; });
  seite(['loeschspiel'], `<div class="gross" id="h"><img src="bild/haus9-0.webp" alt="Haus mit Fenstern" draggable="false">${f.map((p, i) => `<button class="fenster" data-i="${i}" aria-label="Fenster" style="left:${p.l}%;right:${p.r}%;bottom:${p.u}%;top:${p.o}%"></button><div class="fl" data-f="${i}"></div>`).join('')}</div>`, { ort: 'glut', kopf: '<b id="st">Gelöscht: 0</b><b id="re">40</b>' });
  const l = lauf, fl = $$('[data-f]'), mal = i => { const p = f[i]; fl[i].innerHTML = an.has(i) ? `<img class="drauf" src="bild/haus9-1.webp" alt="" style="clip-path:inset(${p.o}% ${p.r}% ${p.u}% ${p.l}%)">${B.feuer(p.x, p.y, 23)}` : ''; };
  $$('.fenster').forEach((e, i) => e.onpointerdown = () => { if (an.delete(i)) { const [x, y] = Effekt.stelle(e); Effekt.wasser(x, y, true); punkte++; pieps(1); $('#st').textContent = `Gelöscht: ${punkte}`; mal(i); } });
  const neu = () => { const i = zufall(9); if (an.size < 5 && !an.has(i)) { an.add(i); mal(i); } }; neu(); neu();
  const uhr = setInterval(() => { if (l !== lauf) return clearInterval(uhr); zeit -= .5; neu(); $('#re').textContent = Math.ceil(zeit); if (zeit <= 0) { clearInterval(uhr); spielaus(`${punkte} Feuer gelöscht!`); } }, 500);
}

// ---------- Startbild ----------
const rang = () => RAENGE.filter(r => S.einsaetze >= r[0]).at(-1)[1];
function wochentage() { const h = new Date(), mo = new Date(h.getFullYear(), h.getMonth(), h.getDate() - (h.getDay() + 6) % 7); return ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((n, i) => [n, tagText(new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + i))]); }
async function alarm(weiter) { // Blaulicht und Martinshorn, dann geht es los
  await tonAn(); const w = $('.wache,.raum'); if (!w || w.classList.contains('alarmiert')) return weiter();
  rede++; still(); w.classList.add('alarmiert'); tatuetata(); await warte(1250); weiter();
}
async function hallo() {
  await tonAn(); S.begruesst = true; sichere();
  seite(['hallo', 'antippen', 'weiter'], `${figur('wache', 'winkt', 'stehend')}${haken('Ja, los!')}`);
  await klick('#ok'); const los = () => heim({ wohin: true }); if (S.probe || S.log.length) los(); else probeflug(los);
}
// Einmalige Frage an die Erwachsenen, bevor das Mikrofon benutzt wird
const MIKTEXT = 'Dein Kind kann dann Zahlen ins Mikrofon sagen und Wörter laut vorlesen, und die App prüft das. Die Erkennung kommt vom Browser: Je nach Gerät wertet Apple oder Google die Aufnahme auf eigenen Servern aus. Diese App speichert keine Aufnahmen. Ohne Mikrofon geht alles auch durch Tippen.';
function mikErst(weiter) {
  if (S.mikro !== null || !mikMoeglich()) return weiter();
  const wahl = x => { S.mikro = x; sichere(); };
  zeige(`<section class="stat"><div class="mitte"><h2>Kurz für Erwachsene: Darf Nilo zuhören?</h2><p class="lies" id="t">${MIKTEXT}</p><button class="knopf blau" id="ja">Mikrofon erlauben</button><button class="neben rand" id="nein">Nein, nur tippen</button></div></section>`);
  $('#nein').onclick = () => { wahl(false); weiter(); };
  $('#ja').onclick = async () => {
    wahl(true); $('#ja').disabled = true; $('#t').textContent = 'Bitte die Nachfrage des Geräts bestätigen und dann „Hallo Nilo“ sagen.';
    const x = await hoereZu(t => t.length > 0);
    if (!x.fehler) return weiter();
    mikKaputt = x.fehler === 'aus';
    $('#t').textContent = mikKaputt ? 'Das Mikrofon ist hier gesperrt. Das Kind kann trotzdem alles durch Tippen lösen. Später noch mal probieren: Eltern, Mehr, Mikrofon.' : 'Es war nichts zu hören. Das Mikrofon bleibt an, das Kind kann es gleich benutzen.';
    $('#ja').remove(); $('#nein').textContent = 'Weiter'; $('#nein').onclick = weiter;
  };
}

// ---------- Belohnungen ----------
function laden() {
  const name = l => { const k = Object.keys(SAETZE).find(k => /^lohn\d/.test(k) && SAETZE[k] === l.name); return { t: l.name + '.', f: () => nurJetzt(spiele('p:' + k, l.name)) }; };
  seite(['laden'], `<div class="regal">${S.lohn.map((l, i) => `<button class="ware ${S.marken >= l.preis ? 'geht' : 'zu'}" data-i="${i}">${B.pic(l.bild)}${esc(l.name)}<i aria-label="${l.preis} Marken">${l.preis > 6 ? B.marke() + ' ' + l.preis : B.marke().repeat(l.preis)}</i></button>`).join('')}</div>`, { kopf: `<span class="pille">${B.marke()}${S.marken}</span>` });
  $$('.ware').forEach(e => e.onclick = async () => {
    const l = S.lohn[e.dataset.i]; await tonAn();
    if (S.marken < l.preis) { aufgabe([name(l), 'sparen']); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    seite([name(l), 'tauschen'], `<div class="foto">${B.pic(l.bild)}</div><p class="stand">${esc(l.name)}</p><div class="marken eng">${l.preis > 6 ? `${B.marke()}<b>${l.preis}</b>` : B.marke().repeat(l.preis)}</div>${haken('Ja, tauschen')}`, { zurueck: laden });
    await klick('#ok');
    seite(['zeigen'], `<div class="foto">${B.pic(l.bild)}</div><p class="stand">${esc(l.name)}</p><button class="knopf blau" id="ok">Erwachsene hier tippen</button>`, { zurueck: laden });
    $('#ok').onclick = () => elternTor(() => { S.marken -= l.preis; S.eingeloest.unshift([tagText(), l.name]); S.eingeloest = S.eingeloest.slice(0, 60); sichere(); laden(); });
  });
}

function start() {
  lade(); if (!Array.isArray(S.bau)) S.bau = []; S.bau = S.bau.filter((d, i, l) => ding(d) && l.indexOf(d) === i); ladeTon(); heim();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active?.postMessage('rest'), 6000)).catch(() => {}); // Räume nach und nach für offline holen
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* egal */ }
}
