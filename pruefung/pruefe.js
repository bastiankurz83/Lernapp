// Prüft vor jeder Veröffentlichung, ob Texte, Tondateien und Verzeichnis zusammenpassen.
// Aufruf im Projektordner: node pruefung/pruefe.js        (braucht nur Node, keine weiteren Pakete)
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..'), lies = f => fs.readFileSync(path.join(W, f), 'utf8');
const D = new Function(['woerter.js', 'abenteuer.js', 'bilder.js', 'welt.js'].map(lies).join('\n').replace(/'use strict';/g, '') + '\nreturn { WOERTER, SAETZE, GESCHICHTEN, BEFEHLE, ZWILLINGE, LAUTWOERTER, KURZTEXT, DINGE, WELT, BILDER, FREUNDE, ELTERNCHECK, CHECK, LAUTE, lautStelle, ABENTEUER, KAPITEL, KAPITELTEXTE };')();
const V = JSON.parse(lies('sprache.json')), fehler = [], hinweis = [], F = t => fehler.push(t);
// MP3-Länge aus den Rahmen lesen
function dauer(b) {
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0, s = 0; const R = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] }, B1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], B2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  while (i + 4 < b.length) { if (b[i] !== 255 || (b[i + 1] & 224) !== 224) { i++; continue; } const v = (b[i + 1] >> 3) & 3, r = R[v]?.[(b[i + 2] >> 2) & 3], k = (v === 3 ? B1 : B2)[b[i + 2] >> 4]; if (!r || !k) { i++; continue; } const n = v === 3 ? 1152 : 576; s += n / r; i += Math.floor(n / 8 * k * 1000 / r) + ((b[i + 2] >> 1) & 1); }
  return s;
}
// 1. Dateien und Schnittstellen
const wo = {}; let clips = 0;
for (const [d, x] of Object.entries(V.dateien)) {
  const p = path.join(W, 'ton', d + '.mp3'); if (!fs.existsSync(p)) { F(`ton/${d}.mp3 fehlt`); continue; }
  const b = fs.readFileSync(p), l = dauer(b); if (b.length !== x.bytes) F(`ton/${d}.mp3 passt nicht zum Verzeichnis: ${b.length} statt ${x.bytes} Bytes`); if (!(x.anker > 0)) F(`${d}: Startpunkt fehlt`);
  let ende = 0; for (const [k, c] of Object.entries(x.clips).sort((a, b) => a[1][0] - b[1][0])) {
    clips++; (wo[k] ??= []).push(d); const [von, lang] = c; if (!(von >= 0) || !(lang > (k[0] === 'l' ? .02 : .05))) F(`${d} ${k}: ungültige Zeiten ${von}/${lang}`); if (von + lang > l) F(`${d} ${k}: endet hinter der Datei (${(von + lang).toFixed(2)} > ${l.toFixed(2)})`); if (von < ende) F(`${d} ${k}: überlappt mit der Aufnahme davor`); ende = von + lang;
  }
}
for (const f of fs.readdirSync(path.join(W, 'ton'))) if (!V.dateien[f.replace('.mp3', '')]) hinweis.push(`ton/${f} steht nicht im Verzeichnis`);
// 2. Zu jedem Text eine Aufnahme, und zwar genau dieser Text
const csv = Object.fromEntries(lies('aufnahmen.csv').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).slice(1).map(z => { const t = []; z.replace(/(?:^|;)(?:"((?:[^"]|"")*)"|([^;]*))/g, (_, a, b) => (t.push(a !== undefined ? a.replace(/""/g, '"') : b), '')); return [t[0], t]; }));
const nur = w => w.replace(/[^a-zäöüß]/gi, ''), glatt = t => t.replace(/-/g, '').toLowerCase().replace(/[^a-zäöüß0-9 ]/g, '').replace(/\s+/g, ' ').trim(), ANDERS = new Set(['p:lohn2']); // bewusst ausgeschrieben
const braucht = (k, text, datei) => { if (!wo[k]) return F(`Aufnahme fehlt: ${k} „${text}“`); if (datei && !wo[k].includes(datei)) F(`${k} liegt nicht in ton/${datei}.mp3`); if (!csv[k]) return F(`${k} fehlt in aufnahmen.csv`); if (glatt(csv[k][1]) !== glatt(text) && !ANDERS.has(k)) F(`${k}: Text „${text}“, eingesprochen wurde „${csv[k][1]}“`); };
const marken = (k, t) => { const n = t.trim().split(/\s+/).length; if (V.worte[k]?.length !== n) F(`${k}: ${V.worte[k]?.length ?? 0} Wortmarken für ${n} Wörter`); };
for (const w of D.WOERTER) { braucht('w:' + w.id, w.id, 'wort'); braucht('s:' + w.id, w.id, 'silbe'); if (V.silben[w.id]?.length !== w.silben.length) F(`${w.id}: ${V.silben[w.id]?.length} Silbenaufnahmen für ${w.silben.length} Silben`); if (w.silben.join('').toLowerCase() !== w.id.toLowerCase()) F(`${w.id}: Silben ergeben nicht das Wort`); }
for (const [k, t] of Object.entries(D.SAETZE)) braucht('p:' + k, t);
const einzel = (t, d) => { for (const x of t.split(' ')) { const w = nur(x); if (w && !wo['w:' + w] && !wo['w:' + w.toLowerCase()]) F(`Wort zum Antippen fehlt: ${w} (${d})`); } };
for (const g of D.GESCHICHTEN) g.zeilen.forEach((z, i) => { const k = `f:${g.id}.${i}`; braucht(k, z, g.id); marken(k, z); einzel(z, g.id); });
for (const g of D.KAPITELTEXTE) { g.zeilen.forEach((z, i) => { const k = `f:${g.id}.${i}`; braucht(k, z, g.ton); marken(k, z); einzel(z, g.id); }); [...g.wahl, ...g.kapitel.ueben].forEach(x => einzel(x, g.id)); }
for (const b of D.BEFEHLE) { braucht('b:' + b.id, b.text, 'befehl'); marken('b:' + b.id, b.text); einzel(b.text, 'befehl'); }
// 3. Offline-Fassung und Startseite: Gibt es jede genannte Datei?
const sw = lies('sw.js'), S = new Function('WELT', 'DINGE', 'GESCHICHTEN', 'BILDER', 'FREUNDE', 'ABENTEUER', 'caches', 'self', sw.replace(/importScripts\(.*\);/, '') + '\nreturn { KERN, REST };')(D.WELT, D.DINGE, D.GESCHICHTEN, D.BILDER, D.FREUNDE, D.ABENTEUER, {}, { addEventListener() {} });
for (const f of [...S.KERN, ...S.REST]) if (f !== './' && !fs.existsSync(path.join(W, f))) F(`sw.js nennt ${f}, die Datei gibt es nicht`);
for (const d of Object.keys(V.dateien)) if (![...S.KERN, ...S.REST].includes(`ton/${d}.mp3`)) F(`ton/${d}.mp3 fehlt in sw.js, offline wäre es dort still`);
for (const m of lies('index.html').matchAll(/src="([^"]+)"/g)) { if (!fs.existsSync(path.join(W, m[1]))) F(`index.html nennt ${m[1]}`); if (!S.KERN.includes(m[1])) F(`${m[1]} fehlt in sw.js`); }
// 4. Lerninhalte: Jede Stufe hat genug eigene Wörter, niemand bekommt heimlich schwerere
for (let s = 1; s <= 5; s++) { const l = D.WOERTER.filter(w => w.stufe <= s), n = { 'Genau lesen': l.filter(w => D.ZWILLINGE[w.id]).length, 'Wort bauen': l.filter(w => w.silben.length > 1).length }; for (const [k, z] of Object.entries(n)) if (z < 10) F(`Stufe ${s}: nur ${z} Wörter für ${k}`); }
for (const [g, v] of Object.entries(D.LAUTE)) { if (v.includes(g)) F(`Laut ${g} steht bei seinen eigenen Ablenkern`); if (![...D.WOERTER, ...D.LAUTWOERTER].some(w => D.lautStelle(w, g))) F(`Laut ${g} hat kein Wort`); }
for (const b of D.BEFEHLE) { if (!D.WOERTER.some(w => w.bild === b.bild)) F(`${b.id}: kein Wort zum Bild`); const x = b.text.replace(/-/g, ''); if (/Leiter|Koffer|Hammer|Feuerlöscher/.test(x) && !/Tu nur so/.test(x)) F(`${b.id}: Handlung ohne „Tu nur so“`); }
for (const f of D.FREUNDE) { braucht('w:' + f.name, f.name); if (D.WOERTER.some(w => w.id === f.name)) F(`${f.name} ist kein neuer Name`); }
const geuebt = new Set([...D.WOERTER, ...D.LAUTWOERTER].map(w => w.id).concat(D.CHECK.flat(), Object.values(D.ZWILLINGE).flat().map(w => w.replace(/-/g, '')), D.GESCHICHTEN.flatMap(g => g.zeilen).join(' ').replace(/-/g, '').split(/[^A-Za-zÄÖÜäöüß]+/)));
for (const w of D.ELTERNCHECK.flat().flatMap(e => e.w)) if (geuebt.has(w)) F(`Elterncheck: ${w} kommt in der App schon vor`);
for (const g of D.GESCHICHTEN) if (new Set(g.bilder).size !== 3) F(`${g.id}: Bilder nicht verschieden`);
// 5. Abenteuer: eindeutige IDs, zusammenhängende Kapitel, genau eine richtige Antwort in jeder Fassung
const einmal = (l, was) => l.forEach((x, i) => l.indexOf(x) !== i && F(`${was} ${x} gibt es doppelt`)); einmal(D.ABENTEUER.map(a => a.id), 'Abenteuer'); einmal([...D.KAPITELTEXTE, ...D.GESCHICHTEN].map(t => t.id), 'Text'); if (!D.ABENTEUER.some(a => !a.ort)) F('kein Abenteuer zum Anfangen');
for (const a of D.ABENTEUER) { if (!/^[a-z-]+$/.test(a.id) || !(a.version > 0) || !a.titel || !a.schluss || a.kapitel.length < 3 || (a.ort && !D.WELT[a.ort])) F(`${a.id}: Angaben unvollständig`); if (a.ende.includes('/') ? !fs.existsSync(path.join(W, a.ende)) : !D.WOERTER.some(w => w.bild === a.ende)) F(`${a.id}: Schlussbild fehlt`); }
const teil = (t, x) => new RegExp(`(^|[^a-zäöüß])${x.replace(/-/g, '')}([^a-zäöüß]|$)`, 'i').test(t.replace(/-/g, ''));
for (const k of D.KAPITEL) {
  const t = D.KAPITELTEXTE.filter(t => t.kapitel === k); if (t[0]?.stufe !== 1) F(`${k.id}: Es fehlt eine Fassung für Stufe 1`); if (!k.titel || !k.davor || !/\?$/.test(k.frage)) F(`${k.id}: Angaben unvollständig`);
  if (k.wahl.length !== 3 || new Set(k.wahl).size !== 3) F(`${k.id}: Es müssen drei verschiedene Antworten sein`); if (teil(k.davor, k.wahl[0]) && k.nr === 1) F(`${k.id}: Die Vorschau verrät die Antwort`); if (teil(k.titel, k.wahl[0])) hinweis.push(`${k.id}: Die Antwort steht schon im Titel`);
  if (k.mach && !D.BEFEHLE.some(b => b.id === k.mach)) F(`${k.id}: Befehl ${k.mach} gibt es nicht`); if (D.BEFEHLE.find(b => b.id === k.mach)?.bild === D.WOERTER.find(w => w.id === k.wahl[0].replace(/-/g, ''))?.bild) F(`${k.id}: Der Befehl zeigt schon die Antwort`); if (k.freund && !D.FREUNDE.some(f => f.id === k.freund)) F(`${k.id}: Freund ${k.freund} gibt es nicht`);
  for (const x of t) { const text = x.zeilen.slice(0, -1).join(' '); if (x.zeilen.length < 3 || x.zeilen.length > 4) F(`${x.id}: Es sollen 2 oder 3 Sätze sein`); if (!teil(text, k.wahl[0])) F(`${x.id}: Die Antwort steht nicht im Text`); k.wahl.slice(1).forEach(w => { if (teil(text, w) !== k.auch.includes(w)) F(`${x.id}: Falsche Antwort ${w} ${k.auch.includes(w) ? 'steht gar nicht' : 'steht auch'} im Text`); }); }
}
const offen = Object.keys(wo).filter(k => wo[k].some(d => V.dateien[d].clips[k][2]));
console.log(`${Object.keys(V.dateien).length} Tondateien, ${clips} Schnitte, ${Object.keys(wo).length} Aufnahmen, Stand ${V.stand}`); console.log(`Zum Anhören vorgemerkt: ${offen.length} (davon ${offen.filter(k => k[0] === 'l').length} einzelne Laute)`);
hinweis.forEach(h => console.log('Hinweis:', h)); fehler.forEach(f => console.log('FEHLER:', f)); console.log(fehler.length ? `${fehler.length} Fehler` : 'Alles in Ordnung'); process.exit(fehler.length ? 1 : 0);
