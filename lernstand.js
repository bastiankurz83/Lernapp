'use strict';
// ---------- Lernstand: was gelingt allein, was mit Hilfe, was kommt als Nächstes ----------
// Bereiche: l = lesen, s = schreiben, v = Text verstehen, h = hören, b = Laut und Buchstabe verbinden, t = Satz oder Geschichte gelesen
// Art eines Versuchs: selbst (allein, gleich beim ersten Mal), korr (allein verbessert), hilfe, geloest (zusammen gelöst).
// Ohne Wertung: gelesen (Kind sagt: gelesen), unsicher (Erkennung), technik (Ton fehlte), uebersprungen.
const GEWERTET = new Set(['selbst', 'korr', 'hilfe', 'geloest']);
const BEREICH = { laut: 'b', zwilling: 'l', befehl: 'v', sprung: 'h', loeschen: 'b', lesen: 'l', elf: 'l', funk: 'v', koenig: 's', bauen: 's', diktat: 's', freund: 'l', echo: 't' };
const inTagen = n => { const d = new Date(); d.setDate(d.getDate() + n); return tagText(d); };

const EIGEN_STUFE = () => Math.min(S.stufe, S.stufeS); // Wörter der Eltern sind immer erlaubt
const alleWoerter = () => WOERTER.concat(S.eigene.map(e => ({ id: e.silben.join(''), silben: e.silben, bild: '', stufe: EIGEN_STUFE(), laute: null, gruppe: '', eigen: true })));
const wort = id => alleWoerter().find(w => w.id === id) || WOERTER[0];
const stufeVon = f => f === 's' ? S.stufeS : S.stufe;
const fach = (id, f) => S.w[id]?.[f] ?? 0;
// Hat das Kind dieses Wort in diesem Bereich schon geübt? 0 ist ein echter Wert, "nie geübt" ist etwas anderes.
const geuebt = (id, f) => { const e = S.w[id]; return !!e && (e[f] > 0 || (e.n?.[f] || 0) > 0 || S.log.some(x => x[2] === id && BEREICH[x[1]] === f)); };
const sitzt = (id, f) => fach(id, f) >= 3;
const sichereWoerter = f => alleWoerter().filter(w => sitzt(w.id, f));

function quote(n = 20, f = '') { const l = (f ? S.log.filter(x => (BEREICH[x[1]] === 's') === (f === 's')) : S.log).slice(-n); return l.length < 8 ? .8 : l.filter(x => x[3]).length / l.length; }
const wieviele = f => quote(20, f) < .65 ? 2 : 3;

// Jeder Versuch kommt mit Datum, Bereich, Art und damaliger Stufe in den Verlauf. Alte Einträge werden nie verändert.
function buche(f, uebung, id, art, stufe = 0) {
  S.prot.push([++S.pnr, tagText(), f, uebung, id, art, stufe]); S.prot = S.prot.slice(-1500);
  if (GEWERTET.has(art)) { S.log.push([tagText(), uebung, id, art === 'selbst' ? 1 : 0, stufe]); S.log = S.log.slice(-900); }
  else { S.neben.push([tagText(), uebung, id, art === 'gelesen' ? 'selbst' : art]); S.neben = S.neben.slice(-300); }
  sichere();
}
const nebenbei = (uebung, id, art) => buche(BEREICH[uebung] || 't', uebung, id, art);
// Lesen und Schreiben haben je Wort ein eigenes Fach, 0 bis 4. Nur ein Versuch ohne Hilfe bringt es weiter.
function merke(w, f, art, uebung) {
  if (f === 'l' || f === 's') {
    const e = S.w[w.id] ??= { l: 0, s: 0 }; e[f] = Math.max(0, Math.min(4, (e[f] || 0) + { selbst: 1, korr: 0, hilfe: -1, geloest: -1 }[art]));
    (e.n ??= {})[f] = (e.n[f] || 0) + 1; e.t = tagText(); if (art === 'hilfe' || art === 'geloest') e.f = (e.f || 0) + 1; trainiere(w.id, f, art);
  }
  buche(f, uebung, w.id, art, w.stufe);
}
// null = übersprungen. Fehlte der Ton, zählt es weder richtig noch falsch.
function werte(w, f, art, uebung) { if (art === null) nebenbei(uebung, w.id, 'uebersprungen'); else if (technisch()) nebenbei(uebung, w.id, 'technik'); else merke(w, f, art, uebung); }
const mitH = (art, geholfen) => geholfen && (art === 'selbst' || art === 'korr') ? 'hilfe' : art;

// ---------- Nilos Trainingswörter ----------
// Ein Wort, bei dem Hilfe nötig war, kommt an einem anderen Tag wieder, dann nach 2, 4 und 7 Tagen. Verpasste Tage ändern nichts.
const ABSTAND = [1, 2, 4, 7];
function trainiere(id, f, art) {
  const t = S.training[id];
  if (art === 'hilfe' || art === 'geloest') { if (t?.aus) return; S.training[id] = { ...(t || { q: 'app', seit: tagText() }), f, n: 0, naechst: inTagen(1), fertig: '' }; }
  else if (t && !t.aus && !t.fertig && art === 'selbst' && t.f === f && t.naechst <= tagText()) { t.n++; if (t.n >= ABSTAND.length) t.fertig = tagText(); else t.naechst = inTagen(ABSTAND[t.n]); }
}
const trainingAktiv = () => Object.entries(S.training).filter(([id, t]) => !t.aus && !t.fertig && alleWoerter().some(w => w.id === id));
const trainingDran = f => trainingAktiv().filter(([, t]) => t.naechst <= tagText() && (!f || t.f === f)).sort((a, b) => a[1].naechst < b[1].naechst ? -1 : 1).map(x => x[0]);

// Wählt n Wörter der eigenen Stufe. Reicht der Vorrat nicht, wiederholt sich lieber ein Wort: Schwerere werden nie heimlich untergeschoben.
function waehle(n, f, darf = () => true, ohne = []) {
  const heute = tagText(), ziel = stufeVon(f), leicht = quote(20, f) < .65, alle = alleWoerter().filter(w => w.stufe <= ziel && darf(w));
  let pool = alle.filter(w => !ohne.includes(w.id)); if (pool.length < n) pool = alle;
  const platz = Math.max(0, 3 - ohne.filter(id => S.training[id]).length), dran = trainingDran(f).filter(id => pool.some(w => w.id === id)).slice(0, Math.min(platz, n > 2 ? 2 : 1));
  // Schon einmal gelungene Wörter kommen etwas öfter, damit sie sicher werden
  const rest = pool.filter(w => !dran.includes(w.id)).map(w => {
    let g = w.stufe === ziel || w.eigen ? (leicht ? 1 : 2.4) : .8;
    g *= [1.2, 3.6, 5, .6, .3][fach(w.id, f)]; if (S.w[w.id]?.t === heute) g *= .4;
    return [Math.random() ** (1 / g), w.id];
  }).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return misch([...dran, ...rest.slice(0, n - dran.length)]);
}

// ---------- Stufen ----------
// Lesen und Schreiben steigen getrennt. Empfohlen wird erst nach vielen Versuchen an mehreren Tagen mit verschiedenen Wörtern.
const REGEL = { l: { aus: ['l', 'v'], n: 20, tage: 3, woerter: 8 }, s: { aus: ['s'], n: 12, tage: 3, woerter: 6 } };
function lage(f) {
  const R = REGEL[f], st = stufeVon(f), alle = S.prot.filter(x => x[0] > (S.abNr[f] || 0) && R.aus.includes(x[2]) && GEWERTET.has(x[5]) && x[6] === st), l = alle.slice(-R.n);
  const allein = l.filter(x => x[5] === 'selbst').length, tage = new Set(l.map(x => x[1])).size, woerter = new Set(l.map(x => x[4])).size, genug = l.length >= R.n;
  const stabil = tage >= R.tage && woerter >= R.woerter, q = l.length ? allein / l.length : 0, ohneHilfe = l.filter(x => x[5] === 'selbst' || x[5] === 'korr').length;
  const lang = alle.length >= R.n * 2.2 && tage >= R.tage + 1 && q >= .7; // wer lange stabil dabei ist, soll sich nicht langweilen
  return { stufe: st, n: l.length, soll: R.n, allein, tage, woerter, rat: !genug ? 0 : stabil && (q >= .85 || lang) && st < 5 ? 1 : tage >= 2 && ohneHilfe / l.length < .55 && st > 1 ? -1 : 0 };
}
function pruefeStufe() { // nach jedem Einsatz. Eine von den Eltern festgestellte Stufe bleibt, dort gibt es nur die Empfehlung.
  let hoch = 0;
  for (const f of ['l', 's']) { const r = lage(f).rat; if (!r || S.fest[f]) continue; setzeStufe(stufeVon(f) + r, f); if (r > 0) hoch++; }
  return hoch;
}
function setzeStufe(s, f = 'l') { // auf der neuen Stufe beginnt das Zählen von vorn, der Verlauf bleibt, wie er war
  s = Math.max(1, Math.min(5, s)); if (s === stufeVon(f)) return;
  if (f === 's') S.stufeS = s; else S.stufe = s; S.abNr[f] = S.pnr; sichere();
}

// Wie schwer ist ein Wort? Schätzung nach dem Bau der Silben, für Wörter ohne eigene Angabe (Geschichten, Schulwörter)
function schaetzeStufe(silben) {
  const s = silben.map(x => x.toLowerCase()), e = s.at(-1), V = '[aeiouäöüy]', vorn = x => x.split(new RegExp(V))[0], hart = x => /^(sch|ch|qu)$/.test(x) ? 1 : x.length;
  if (s.join('').length >= 10 || s.length > 3 && s.some(x => vorn(x).length > 1)) return 5;
  if (s.some(x => hart(vorn(x)) > 1 || /[^aeiouäöüy]{3,}$/.test(x))) return 4;
  const zu = x => new RegExp(`${V}[^aeiouäöüy]+$`).test(x);
  if (s.slice(0, -1).some(zu) || (s.length === 1 && zu(e)) || (s.length > 1 && zu(e) && !/e[nlr]$/.test(e))) return 3;
  return s.length > 1 && zu(e) ? 2 : 1;
}
