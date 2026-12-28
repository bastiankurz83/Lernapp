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
  g: {}, letzte: [], check: [], probe: 0, farben: 'auto', tempo: 'normal', proTag: 3, plaudern: 'normal', gesagt: [], ansagen: {}, geraet: '', gehoert: {}, tonStand: '', schema: 2, neben: [], diagnose: false
});
let S = leer(), speicherOk = true;
// Prüft einen Spielstand und ergänzt, was fehlt. Unbekannte Felder bleiben stehen, nichts wird gelöscht.
function pruefeStand(n) {
  if (!n || typeof n !== 'object' || n.v !== 1) throw new Error('kein Spielstand'); const l = leer(), s = Object.assign(leer(), n);
  for (const k in l) { if (Array.isArray(l[k]) !== Array.isArray(s[k]) || (l[k] && typeof l[k] === 'object' && (!s[k] || typeof s[k] !== 'object'))) s[k] = l[k]; if (typeof l[k] === 'number' && !Number.isFinite(s[k])) s[k] = l[k]; }
  s.stufe = Math.max(1, Math.min(5, Math.round(s.stufe))); s.schema = 2; const m = s.mission; if (m && (!Array.isArray(m.plan) || !m.plan.length || !Number.isInteger(m.i) || m.i < 0)) s.mission = null; return s;
}
function lade() {
  let t = null; try { t = localStorage.getItem(SCHLUESSEL); } catch { speicherOk = false; } if (!t) return;
  try { const n = JSON.parse(t); if (n.schema === undefined && !localStorage.getItem(SCHLUESSEL + '-vorher')) try { localStorage.setItem(SCHLUESSEL + '-vorher', t); } catch { /* kein Platz */ } S = pruefeStand(n); } // Kopie vom Stand vor der Umstellung
  catch { try { localStorage.setItem(SCHLUESSEL + '-defekt', t); } catch { /* egal */ } } // unlesbaren Stand aufheben statt überschreiben
}
function sichere() { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(S)); speicherOk = true; } catch { speicherOk = false; } }

const tagText = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const zufall = n => Math.floor(Math.random() * n);
const misch = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const eins = a => a[zufall(a.length)];

// Jeder Bildschirmwechsel zählt hoch und bricht alles ab, was auf dem alten Bildschirm noch wartet.
// Abgebrochene Abläufe enden mit VERLASSEN. Sie laufen nicht weiter und können den neuen Bildschirm nicht verändern.
let lauf = 0, frei = null; // frei: freiwillige Geschichte außerhalb eines Einsatzes
const VERLASSEN = new Error('Bildschirm verlassen'), wartend = new Set();
addEventListener('unhandledrejection', e => { if (e.reason === VERLASSEN) e.preventDefault(); });
const nurJetzt = p => new Promise((ja, nein) => { wartend.add(nein); const zu = f => x => { if (wartend.delete(nein)) f(x); }; Promise.resolve(p).then(zu(ja), zu(nein)); });
const warte = ms => nurJetzt(new Promise(r => setTimeout(r, ms)));
const danach = (ms, f) => { const l = lauf; setTimeout(() => { if (l === lauf) f(); }, ms); }; // Uhr, die mit dem Bildschirm verfällt

// Silbenfarben: 'auto' blendet sie beim zweiten Lesen einer Geschichte ab Stufe 3 aus, 'aus' überall beim Lesen ganzer Sätze
const ohneFarbe = wieder => S.farben === 'aus' || (S.farben !== 'an' && wieder && S.stufe >= 3) ? 'ohnefarbe' : '';
// ---------- Töne (gesprochen wird in stimme.js) ----------
function pieps(gut) {
  if (S.klang === false || !AC || AC.state !== 'running') return;
  (gut ? [523, 784] : [262]).forEach((f, i) => {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .11;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(Mixer.ein()); o.start(t); o.stop(t + .24);
  });
}

function tatuetata() { // kurzes Martinshorn beim Start
  if (S.klang === false || !AC || AC.state !== 'running') return;
  [440, 587, 440, 587].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .3; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.1, t + .03); g.gain.setValueAtTime(.1, t + .26); g.gain.linearRampToValueAtTime(.0001, t + .3); o.connect(g).connect(Mixer.ein()); o.start(t); o.stop(t + .31); });
}

// ---------- Mikrofon ----------
// Die Erkennung kommt vom Browser. In der Home-Bildschirm-App auf iPhone und iPad gibt es sie nicht, dort wird getippt.
const Erkenner = window.SpeechRecognition || window.webkitSpeechRecognition;
let mikKaputt = false, mikStopp = null;
const mikMoeglich = () => !!Erkenner && navigator.standalone !== true;
const mikAn = () => mikMoeglich() && S.mikro === true && !mikKaputt;
function hoereZu(reicht = () => false) { // liefert { texte } oder { fehler: 'leer' | 'aus' }
  schweig(); mikStopp?.(); Aufnahme.verwirf('neu');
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
// Die Erkennung irrt sich oft. Deshalb drei Antworten: 'ja' = genau dieses Wort, 'unsicher' = ähnlich, 'nein'.
// Leiter und Reiter sind für ein Kind mit LRS zwei verschiedene Wörter, also nie ein sicheres Ja.
function gehoert(texte, ziel) {
  const z = glatt(ziel).join(''); let nah = false;
  for (const t of texte) { const g = glatt(t); for (let i = 0; i < g.length; i++) for (let n = 1; n <= 5 && i + n <= g.length; n++) { const w = g.slice(i, i + n).join(''); if (w === z) return 'ja'; if (aehnlich(w, z) >= .6) nah = true; } } // auch in Silben gesprochen: "Ba na ne"
  return nah ? 'unsicher' : 'nein';
}
// Welche Wörter eines Satzes wurden in der richtigen Reihenfolge erkannt? Zusätzliche und wiederholte Wörter stören nicht.
function satzTreffer(texte, woerter) {
  const z = woerter.map(x => glatt(x).join('')); let best = z.map(() => false), zahl = -1;
  for (const t of texte) {
    const g = glatt(t), n = z.length, m = g.length, T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = z[i] === g[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    if (T[0][0] <= zahl) continue; zahl = T[0][0]; best = z.map(() => false);
    for (let i = 0, j = 0; i < n && j < m;) if (z[i] === g[j]) { best[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  }
  return best;
}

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
// Was nicht als richtig oder falsch zählt: 'technik' (Ton fehlte), 'uebersprungen', 'unsicher' (Erkennung), 'selbst' (Kind sagt: gelesen)
function nebenbei(uebung, id, art) { S.neben.push([tagText(), uebung, id, art]); S.neben = S.neben.slice(-300); sichere(); }
// Zwischenstand: Jede fertige Aufgabe einer Station ist sofort gespeichert. Nach Pause oder Neuladen geht es mit der nächsten weiter.
const platzDa = () => (frei || S.mission)?.j || 0;
function erledigt(n, z) { const m = frei || S.mission; if (!m) return; m.j = n; if (z) m.z = z; sichere(); }
// Ergebnis einer Höraufgabe eintragen. null = übersprungen. Fehlte der Ton, zählt es weder richtig noch falsch.
function werte(w, art, gut, uebung) { if (gut === null) nebenbei(uebung, w.id, 'uebersprungen'); else if (technisch()) nebenbei(uebung, w.id, 'technik'); else merke(w, art, gut, uebung); }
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
// Silben, die einzeln gesprochen eindeutig klingen (dritter Wert in verz.silben = zu kurz oder undeutlich)
const hoerbar = w => w.silben.map((s, i) => i).filter(i => w.silben[i].length > 1 && !/^ck/i.test(w.silben[i]) && !verz.silben[w.id]?.[i]?.[2]);
const wieviele = () => quote() < .65 ? 2 : 3;

// ---------- Bausteine ----------
const wortHTML = (w, knopf) => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((s, i) => knopf ? `<button class="sil" data-s="${i}">${esc(s)}</button>` : `<span class="sil">${esc(s)}</span>`).join('')}</div>`;
const schlicht = w => `<div class="schlicht ${w.id.length > 9 ? 'lang' : ''}" lang="de">${esc(w.id)}</div>`;
const foto = w => w.bild ? `<div class="foto">${B.pic(w.bild)}</div>` : '';
const hoerKnopf = t => `<button class="hoer" id="hoer">${B.ton()} ${t}</button>`;
const haken = (t = 'Fertig', k = '') => `<button class="knopf haken ${k}" id="ok">${B.haken()} ${t}</button>`;
function zeige(html) {
  lauf++; const alt = [...wartend]; wartend.clear(); alt.forEach(f => f(VERLASSEN)); schweig(); mikStopp?.(); Aufnahme.verwirf('seite');
  hoerziel = null; tonWegZu = null; tonWegFertig = false; gespielt = new Set(); gestoert = new Set(); app.innerHTML = html; scrollTo(0, 0);
}
// Jeder Bildschirm für das Kind: Kopfzeile, Ansage-Feld mit Nilo, Inhalt.
function seite(teile, innen, { kopf = '<span></span>', stumm = false, zurueck = heim, ort = '', pause = false } = {}) {
  const w = ORTE[ort] ? ort : (frei || S.mission)?.ort; kleide(w || S.ort);
  zeige(`<div class="grund ${ORTE[ort] || !ort ? 'o-' + (w || S.ort) : ort}"></div><section class="stat kind"><div class="leiste"><button class="rund" id="heim" aria-label="${pause ? 'Pause' : 'Zurück'}">${pause ? B.pause() : B.haus()}</button>${kopf}</div><button class="sprecher" id="ansage" aria-label="Noch mal vorlesen"><b class="nkopf"></b><span id="atext"></span><i>${B.ton()}</i></button><div class="mitte">${innen}</div></section>`);
  $('#heim').onclick = () => zurueck(); aufgabe(teile, stumm);
}
function rahmen(teile, innen, stumm) {
  const m = frei || S.mission, ort = { loeschen: 'glut', elf: 'stadion' }[teile[0]] || '';
  seite(teile, innen, { stumm, ort, zurueck: frei ? () => { const o = frei.ort; frei = null; raum(o); } : pauseSeite, pause: !frei, kopf: m.art === 'buch' ? `<b>${esc('Freie Geschichte')}</b>` : `<div class="sterne" role="img" aria-label="${m.i} von ${m.plan.length} Sternen">${m.plan.map((_, i) => B.stern(i < m.i)).join('')}</div>` });
}
const $ = s => app.querySelector(s), $$ = (s, wo = app) => [...wo.querySelectorAll(s)];
// Pause geht auf jeder Seite eines Einsatzes. Der Stand ist da schon gespeichert.
function pauseSeite() {
  const m = S.mission; if (!m) return heim(); sichere();
  seite(['pausiert'], `${einsatzkarte(m, 'zwischen')}${haken('Weitermachen')}<button class="neben rand" id="schluss">Für heute fertig</button>`, { ort: m.ort });
  $('#ok').onclick = () => einsatz(); $('#schluss').onclick = () => heim();
}
const klick = s => nurJetzt(new Promise(r => { const e = $(s); e.onclick = () => { e.onclick = null; r(e); }; }));
// Lob, ohne dass sich eines gleich wiederholt
let letztesLob = [];
const lobKey = () => { const k = eins([0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11].filter(n => !letztesLob.includes(n))); letztesLob = [k, ...letztesLob].slice(0, 6); return 'gut' + k; };
const lob = () => sprichAls(LOB, lobKey());

// Auswahl mit Hilfe: erst ein neuer Versuch, dann zeigt Nilo die Lösung. Endet immer mit der richtigen Antwort.
// tippe(i) nimmt eine Antwort an, egal ob getippt oder gesprochen. hilfe(fehler) kann eigene Hinweise geben.
let tippe = () => {};
function auswahl(ok, beiFehler, hilfe) {
  const wo = $('.wahl'), k = $$('.wahl .karte'); let fehler = 0;
  return nurJetzt(new Promise(fertig => {
    if (hoerziel) hoerziel.raus = () => { wo.classList.add('gesperrt'); schweig(); fertig(null); }; // Überspringen bei Tonstörung
    tippe = async i => {
      if (!wo.isConnected || wo.classList.contains('gesperrt')) return;
      const e = k[i];
      if (i === ok) { wo.classList.add('gesperrt'); e.classList.remove('zeig'); e.classList.add('ok'); $('.tonweg')?.remove(); schweig(); pieps(1); Effekt.funken(...Effekt.stelle(e)); return fertig(fehler === 0); }
      fehler++; wo.classList.add('gesperrt'); e?.classList.add('wackel', 'weg'); schweig(); pieps(0);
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
  const l = async () => { const e = await sagLangsam(w); return e === 'interrupted' ? e : sagWort(w); };
  rahmen(['ergebnis', l], `${foto(w)}${wortHTML(w, 1)}<p class="zahl">${w.silben.length} ${w.silben.length > 1 ? 'Silben' : 'Silbe'}</p>${haken('Weiter')}`, true);
  $$('.sil').forEach((e, i) => e.onclick = () => sprich(() => sagSilbe(w, i)));
  sprich(lobKey(), l); await klick('#ok');
}
// Das Wort wirklich lesen: laut ins Mikrofon oder das passende Bild finden
async function lesen(w, geholfen) {
  if (mikAn()) {
    rahmen(['selbst'], `${wortHTML(w)}${mikKnopf('Vorlesen')}<div class="reihe"><button class="neben" id="selbst">Ich habe gelesen</button>${w.bild ? `<button class="neben" id="statt">${B.pic('🌹')} Lieber Bilder</button>` : ''}</div>`);
    let unklar = false;
    const wie = await nurJetzt(new Promise(fertig => {
      let v = 0; if ($('#statt')) $('#statt').onclick = () => fertig('bild'); $('#selbst').onclick = () => fertig('selbst');
      mikBereit(t => { const e = gehoert(t, w.id); return e === 'nein' ? null : e; }, async (e, grund) => {
        if (e === 'ja') { pieps(1); await sprich('gelesen'); return fertig('gut'); }
        if (grund === 'aus') return fertig(w.bild ? 'bild' : 'selbst');
        if (e === 'unsicher') unklar = true;
        if (++v > 2) { await sprich('lesegut'); return fertig('geuebt'); }
        await sprich(...(e === 'unsicher' || grund === 'leer' ? ['unsicher'] : ['lesehilfe', () => sagLangsam(w), () => sagWort(w)]));
      }, t => gehoert(t, w.id) === 'ja');
    }));
    if (wie === 'gut') return merke(w, 'l', !geholfen, 'lesen');
    if (wie !== 'bild') return nebenbei('lesen', w.id, unklar ? 'unsicher' : 'selbst'); // zählt als geübt, nicht als Fehler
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
      if (nr < platzDa()) continue; const w = wort(id); let geholfen = false;
      const hoer = () => { geholfen = true; sprich(() => sagWort(w)); }, spaet = () => { $('#hoer').classList.add('spaeter'); const h = $('#hoer'); danach(4000, () => h.classList.remove('spaeter')); }; // erst selbst versuchen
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
      await lesen(w, geholfen); erledigt(nr + 1); await ergebnis(w);
    }
  },
  // Funkspruch: ein kurzer Text zum Selberlesen, danach eine Frage zum Inhalt
  async funk([id]) {
    const g = GESCHICHTEN.find(x => x.id === id) || GESCHICHTEN[0], saetze = g.zeilen.slice(0, -1);
    if (AC) await nurJetzt(ladeText(g.id));
    const hoere = i => () => mitlesen($(`[data-z="${i}"]`), `f:${g.id}.${i}`, g.zeilen[i]);
    const satzHTML = (z, i) => textHTML(z, i === saetze.length ? 'frage' : '', i);
    for (const [i, z] of saetze.entries()) {
      if (i < platzDa()) continue; const mik = mikAn(), alle = z.split(' ').map(nurWort);
      rahmen([mik ? 'funkmik' : 'funk', 'haken'], `<div class="funk ${ohneFarbe()}"><b>Funkspruch ${i + 1} von ${saetze.length}</b>${satzHTML(z, i)}</div>${mik ? mikKnopf('Vorlesen') : ''}<div class="reihe">${leserHTML('Satz hören')}${haken('Gelesen', 'spaeter')}</div>`, i > 0);
      antippbar(); leser(hoere(i)); { const h = $('#hoer'); h.classList.add('spaeter'); danach(1000 + alle.length * 700, () => h.classList.remove('spaeter')); } // erst selbst versuchen, Wörter sind sofort antippbar
      const da = () => $('#ok')?.classList.remove('spaeter'); danach(1200 + alle.length * 500, da); // erst lesen, dann weiter
      const treffer = t => satzTreffer(t, alle);
      mikBereit(treffer, (ok, grund) => {
        da(); if (!ok) return grund !== 'aus' && sprich('nichtverstanden');
        $$('.w').forEach((e, j) => ok[j] && e.classList.add('gut'));
        const n = $$('.w.gut').length / alle.length; if (n >= .6) { pieps(1); sprich('satzgut'); } else sprich('satzfast');
      }, t => treffer(t).every(Boolean));
      await klick('#ok'); erledigt(i + 1);
    }
    if (platzDa() > saetze.length) return; // Frage war schon beantwortet
    const opt = misch(g.bilder), ids = WOERTER.filter(w => w.bild === g.bilder[0]).map(w => w.id), stelle = saetze.map((z, i) => i).filter(i => ids.some(x => saetze[i].replace(/-/g, '').includes(x)));
    rahmen(['frage'], `<div class="funk eng ${ohneFarbe()}">${saetze.map(satzHTML).join('')}</div>${satzHTML(g.zeilen.at(-1), saetze.length)}<div class="reihe">${leserHTML('Frage hören')}</div>${bildWahl(opt)}`);
    antippbar(); leser(hoere(saetze.length));
    const gut = await auswahl(opt.indexOf(g.bilder[0]), null, async () => { stelle.forEach(i => $(`[data-z="${i}"]`).classList.add('treffer')); await sprich('schaunach', ...stelle.map(hoere)); });
    S.log.push([tagText(), 'funk', g.id, gut ? 1 : 0, 0]); S.funk[g.id] = (S.funk[g.id] || 0) + 1; erledigt(saetze.length + 1); await lob(); await ausklang();
  },
  // Feuer löschen: Im Wort fehlt eine Silbe
  async loeschen(ids) {
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), kann = hoerbar(w);
      const i = eins(kann.length ? kann : [0]), s = w.silben[i].toLowerCase(), laut = w.laute[i];
      const pool = new Map(); WOERTER.filter(x => x.stufe <= S.stufe).forEach(x => x.silben.forEach((t, j) => { t = t.toLowerCase(); if (t.length > 1 && t !== s && x.laute[j] !== laut && !/^ck/.test(t)) pool.set(t, x.laute[j]); }));
      const nah = t => (t[0] === s[0]) * 2 + (t.at(-1) === s.at(-1)) * 1.5 - Math.abs(t.length - s.length) + (t.match(VOKAL)?.[0] === s.match(VOKAL)?.[0]);
      const sortiert = misch([...pool.keys()]).sort((a, b) => nah(b) - nah(a));
      const falsch = misch(quote() < .65 ? misch([...pool.keys()]) : sortiert.slice(0, 7)).slice(0, wieviele() - 1), opt = misch([s, ...falsch]);
      const sag = async () => { const e = await sagWort(w); if (e === 'interrupted') return e; await warte(250); await sagSilbe(w, i); return e; };
      const luecke = `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((x, j) => `<span class="sil">${j === i ? '<span class="luecke breit">?</span>' : esc(x)}</span>`).join('')}</div>`;
      rahmen(['loeschen', sag], `<div id="h">${B.brand(nr, ids.length)}</div><div id="z">${luecke}</div>${hoerKnopf('Hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(t => `<button class="karte">${i ? t : t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>`, nr > 0);
      hoerziel = { key: 'w:' + w.id, hilfe: () => { $('#z').innerHTML = wortHTML(w); } };
      if (nr) sprich(sag); $('#hoer').onclick = () => sprich(sag);
      const gut = await auswahl(opt.indexOf(s), () => sagSilbe(w, i)); werte(w, 'l', gut, 'loeschen'); hoerziel = null; erledigt(nr + 1);
      const f = $('.haus .feuer'); if (f) { Effekt.wasser(...Effekt.stelle(f)); await warte(620); }
      $('#h').innerHTML = B.brand(nr + 1, ids.length); $('#z').innerHTML = wortHTML(w); await sprich(() => sagLangsam(w), () => sagWort(w)); if (nr === ids.length - 1) await lob(); await ausklang(350);
    }
  },
  async koenig(ids) {
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), mitE = w.silben.length - 1, letzte = w.silben[mitE].match(VOKAL)?.[0].toLowerCase();
      const i = letzte === 'e' && mitE && Math.random() < .7 ? mitE : zufall(w.silben.length), t = w.silben[i], m = t.match(VOKAL), k = m[0];
      const doppel = k.length > 1, sperr = { e: 'ä', 'ä': 'e', ie: 'i', ee: 'e', i: 'ie', eu: 'äu', 'äu': 'eu', ei: 'ai', ai: 'ei' }[k.toLowerCase()];
      const falsch = misch((doppel ? ['au', 'ei', 'eu', 'ie', 'a', 'o'] : ['a', 'e', 'i', 'o', 'u']).filter(x => x !== k.toLowerCase() && x !== sperr)).slice(0, wieviele() - 1);
      const gross = x => k[0] !== k[0].toLowerCase() ? x[0].toUpperCase() + x.slice(1) : x, opt = misch([k, ...falsch.map(gross)]);
      const bau = f => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}">${w.silben.map((s, j) => j !== i ? `<span class="sil">${esc(s)}</span>` : `<span class="sil">${esc(s.slice(0, m.index))}<span class="luecke ${f ? 'voll' : ''}">${f || B.krone()}</span>${esc(s.slice(m.index + k.length))}</span>`).join('')}</div>`;
      const sag = async () => { const e = await sagWort(w); if (e === 'interrupted') return e; await warte(200); return sagLangsam(w); };
      rahmen(['koenig', sag], `${foto(w)}<div id="z">${bau()}</div>${hoerKnopf('Silben hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(x => `<button class="karte">${x}</button>`).join('')}</div>`, nr > 0);
      if (!w.bild) hoerziel = { key: 'w:' + w.id, hilfe: () => { $('#z').innerHTML = wortHTML(w); } };
      $('#hoer').onclick = () => sprich(sag); if (nr) sprich(sag);
      const gut = await auswahl(opt.indexOf(k), () => sagSilbe(w, i)); werte(w, 's', gut, 'koenig'); erledigt(nr + 1);
      $('#z').innerHTML = bau(k); await warte(500); await ergebnis(w);
    }
  },
  async bauen(ids) {
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), fremd = w.silben.length < 3 ? [eins(eins(WOERTER.filter(x => x.stufe <= S.stufe && x.id !== w.id && x.silben.every(s => !w.silben.some(y => y.toLowerCase() === s.toLowerCase())))).silben).toLowerCase()] : [];
      const teile = misch([...w.silben.map(s => s.toLowerCase()), ...fremd]);
      const plaetze = n => `<div class="wort ${w.id.length > 9 ? 'lang' : ''}">${w.silben.map((s, i) => `<span class="sil">${i < n ? esc(s) : '&nbsp;'.repeat(s.length + 1)}</span>`).join('')}</div>`;
      const sag = () => sagWort(w);
      rahmen(['bauen', sag], `${foto(w)}<div id="z">${plaetze(0)}</div>${hoerKnopf('Wort hören')}<div class="kacheln">${teile.map(t => `<button class="kachel" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`, nr > 0);
      $('#hoer').onclick = () => sprich(sag); if (nr) sprich(sag);
      let n = 0, fehler = 0, hier = 0;
      const raus = await nurJetzt(new Promise(fertig => { if (!w.bild) hoerziel = { key: 'w:' + w.id, hilfe: () => { const h = $('.schlicht'); if (!h) $('#z').insertAdjacentHTML('beforebegin', schlicht(w)); }, raus: () => fertig(true) }; $$('.kachel').forEach(e => e.onclick = () => {
        if (n >= w.silben.length) return;
        if (e.dataset.t === w.silben[n].toLowerCase()) {
          const j = n; sprich(() => sagSilbe(w, j)); n++; hier = 0; $$('.kachel').forEach(x => x.classList.remove('zeig')); e.classList.add('weg'); $('#z').innerHTML = plaetze(n);
          if (n === w.silben.length) { pieps(1); danach(500, () => ausreden().then(() => fertig(false))); }
        } else { fehler++; hier++; pieps(0); e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel'); const j = n; sprich(() => sagSilbe(w, j)); if (hier > 1) $$('.kachel').find(x => !x.classList.contains('weg') && x.dataset.t === w.silben[n].toLowerCase()).classList.add('zeig'); }
      }); }));
      werte(w, 's', raus ? null : !fehler, 'bauen'); erledigt(nr + 1); await ergebnis(w);
    }
  },
  async diktat(ids) {
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), weg = S.bewegung === 'leise' ? 'weg4' : 'weg' + (S.stufe > 1 ? zufall(5) : eins([0, 1, 2, 4]));
const sag = async () => { const e = await sagWort(w); if (e === 'interrupted') return e; await warte(200); return sagLangsam(w); };
      rahmen(['lauf1', sag, 'gemerkt'], `${foto(w)}${wortHTML(w, 1)}${hoerKnopf('Wort hören')}${haken('Gemerkt')}`);
      $('#hoer').onclick = () => sprich(sag); $$('.sil').forEach((e, i) => e.onclick = () => sprich(() => sagSilbe(w, i)));
      await klick('#ok');
      rahmen([weg, 'zurueck'], `${figur(S.mission?.ort || S.ort, 'winkt', 'stehend')}${haken('Bin zurück', 'spaeter')}`);
      danach(6000, () => $('#ok')?.classList.remove('spaeter')); await klick('#ok');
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
          if (p === b.length) { pieps(1); danach(500, () => ausreden().then(fertig)); }
        } else {
          fehler++; hier++; pieps(0); e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel');
          let ende = 0; const i = w.silben.findIndex(s => (ende += [...s].length) > p); sprich(() => sagSilbe(w, i));
          if (hier > 1) $$('.kachel').find(x => !x.classList.contains('weg') && x.dataset.t === b[p]).classList.add('zeig');
        }
      })));
      merke(w, 's', fehler < 2, 'diktat'); erledigt(nr + 1); await ergebnis(w);
    }
  },
  async elf(ids) {
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), opt = misch([w, ...andere(w, wieviele() - 1)]); let hilfe = false;
      rahmen(['elf', 'hilfe'], `${wortHTML(w, 1)}${bildWahl(opt.map(o => o.bild))}`, nr > 0);
      $$('.sil').forEach((e, i) => e.onclick = () => { hilfe = true; sprich(() => sagSilbe(w, i)); });
      const gut = await auswahl(opt.indexOf(w), () => sagLangsam(w)); merke(w, 'l', gut && !hilfe, 'elf'); erledigt(nr + 1);
      await sprich(() => sagWort(w)); await ausklang(0); const links = Math.random() < .5;
      rahmen(['elf', 'hilfe'], `${B.tor(links ? 30 : 70)}${wortHTML(w)}`, true);
      await warte(250); schiess((links ? 62 : 24) + zufall(14), 36 + zufall(16)); hechte(links ? 40 : 60, links ? 1 : -1); await warte(480); pieps(1); Effekt.konfetti(50); await sprich(nr % 2 ? 'gut4' : 'tor', () => sagLangsam(w)); await ausklang();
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
  if (!S.mission) S.mission = macheEinsatz(art); // ein angefangener Einsatz bleibt, auch am nächsten Tag
  const m = S.mission; m.ort ??= S.ort; m.nr ??= S.einsaetze + 1; sichere(); vorladen(m.plan);
  while (m.i < m.plan.length) {
    if (m.plan[m.i].t === 'wahl') await bestimme(m);
    const s = m.plan[m.i]; await ue[s.t](s.w); if (s.t === 'funk') S.letzte = [...new Set([...s.w, ...(S.letzte || [])])].slice(0, 4); m.i++; m.j = 0; delete m.z; sichere();
    if (m.i < m.plan.length) {
      const halb = m.art === 'voll' && !m.halb && m.i >= m.plan.length / 2; if (halb) { m.halb = 1; S.marken++; sichere(); } // die erste Marke schon unterwegs
      rahmen([halb ? 'halbzeit' : 'station', 'weiter'], `${halb ? `<div class="marken halb">${B.marke()}</div>` : ''}${einsatzkarte(m, 'zwischen')}${figur(m.ort, 'jubelt', 'stehend')}${haken('Weiter')}`);
      const st = $$('.sterne img')[m.i - 1]; if (st) { st.classList.add('neu'); Effekt.funken(...Effekt.stelle(st)); }
      await klick('#ok');
    }
  }
  const neu = m.art === 'voll' && !m.halb ? 2 : 1;
  if (S.mission !== m) return heim(); // schon abgerechnet: Marken gibt es je Einsatz nur einmal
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
  schweig(); w.classList.add('alarmiert'); tatuetata(); await warte(1250); weiter();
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
  lade(); S.bau = S.bau.filter((d, i, l) => ding(d) && l.indexOf(d) === i); ladeTon(); heim();
  // Neue Fassung da: beim nächsten Mal auf dem Platz neu laden, damit alte und neue Dateien nie gemischt werden
  if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { neueFassung = true; });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active?.postMessage('rest'), 6000)).catch(() => {}); // Räume nach und nach für offline holen
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* egal */ }
}
