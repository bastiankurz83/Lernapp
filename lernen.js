'use strict';
// ---------- Lernweg: Laute, genaues Lesen, Befehle, Vorlesen, Probeflug, Lese-Check ----------
// Aufbau nach dem, was in Studien wirkt: Laute und Buchstaben verbinden, Silben und Wörter genau lesen, oft wiederholen, sofort Rückmeldung.

// Welcher Laut ist dran? Der erste, der noch nicht sicher ist. Fach 0 bis 3 in S.g.
const lautFach = g => S.g[g] || 0;
const lautWoerter = g => [...WOERTER, ...LAUTWOERTER].filter(w => w.stufe <= Math.max(4, S.stufe) && lautStelle(w, g));
function macheLaut(neu = 4) {
  const alle = Object.keys(LAUTE), g = alle.find(x => lautFach(x) < 2) || alle.sort((a, b) => lautFach(a) - lautFach(b) || Math.random() - .5)[0];
  const w = misch(lautWoerter(g)).sort((a, b) => a.stufe - b.stufe + (Math.random() - .5) * 2).slice(0, neu).map(x => `${g}|${x.id}`);
  const alt = alle.filter(x => x !== g && lautFach(x)); // ein schon bekannter Laut zur Wiederholung
  if (alt.length) { const x = eins(alt); w.push(`${x}|${eins(lautWoerter(x)).id}`); }
  return w;
}
const lautHTML = (w, g, fuell) => { // Wort mit hervorgehobenem Laut, fuell ersetzt ihn durch eine Lücke
  const [i, p, n] = lautStelle(w, g);
  return `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((s, j) => `<span class="sil">${j !== i ? esc(s) : `${esc(s.slice(0, p))}<span class="${fuell ? 'luecke breit' : 'laut'}">${fuell || esc(s.slice(p, p + n))}</span>${esc(s.slice(p + n))}`}</span>`).join('')}</div>`;
};
const inGross = (w, g, x) => { const [i, p] = lautStelle(w, g); return !i && !p ? x[0].toUpperCase() + x.slice(1) : x; };
const lautTon = w => nurJetzt(spiele('w:' + w.id, w.id));

// Zwei echte Wörter, die dem richtigen ähnlich sehen
const zwillinge = (w, n) => misch(ZWILLINGE[w.id]).slice(0, n).map(s => s.split('-'));
const nurWort = x => x.replace(/[^a-zäöüß]/gi, '');
const textHTML = (t, k = '') => `<p class="satz ${k}" lang="de">${t.split(' ').map(x => `<button class="w">${x.split('-').map(s => `<span>${esc(s)}</span>`).join('')}</button>`).join(' ')}</p>`;
const wortTon = x => nurJetzt(spiele(marken.texte?.[textId]?.['w:' + x] || marken['w:' + x] ? 'w:' + x : 'w:' + x.toLowerCase(), x));

Object.assign(ue, {
  // Laut-Radar: ein Laut wird gezeigt, danach in Wörtern gesucht. Erst mit leichten, dann mit ähnlichen Buchstaben zur Wahl.
  async laut(ids) {
    if (AC) await nurJetzt(ladeText('zwilling'));
    const [ziel, erst] = ids[0].split('|'), e = lautWort(erst); let richtig = 0, zahl = 0;
    rahmen(['laut0', () => lautTon(e)], `<div class="lautkarte"><b>${ziel[0].toUpperCase() + ziel.slice(1)} ${ziel}</b></div>${foto(e)}${lautHTML(e, ziel)}${hoerKnopf('Wort hören')}${haken('Weiter')}`);
    $('#hoer').onclick = () => sprich(() => lautTon(e)); await klick('#ok');
    for (const [nr, x] of ids.entries()) {
      const [g, id] = x.split('|'), w = lautWort(id), schwer = g !== ziel || nr > 1 || lautFach(g) > 0;
      const fremd = schwer ? LAUTE[g] : misch(Object.keys(LAUTE).filter(y => y !== g && y.length === g.length && !LAUTE[g].includes(y) && VOKAL.test(y) === VOKAL.test(g)));
      const falsch = misch([...new Set([...fremd, ...LAUTE[g]])].slice(0, 3)).slice(0, wieviele() - 1), opt = misch([g, ...falsch]);
      rahmen(['laut', () => lautTon(w)], `${foto(w)}<div id="z">${lautHTML(w, g, '?')}</div>${hoerKnopf('Wort hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(o => `<button class="karte">${inGross(w, g, o)}</button>`).join('')}</div>`, nr > 0);
      $('#hoer').onclick = () => sprich(() => lautTon(w)); if (nr) sprich(() => lautTon(w));
      const gut = await auswahl(opt.indexOf(g), () => lautTon(w));
      if (g === ziel) { zahl++; richtig += gut; } else S.g[g] = Math.max(0, Math.min(3, lautFach(g) + (gut ? 1 : -1)));
      S.log.push([tagText(), 'laut', id, gut ? 1 : 0, 0]); sichere();
      $('#z').innerHTML = lautHTML(w, g); await lautTon(w); await warte(500);
    }
    S.g[ziel] = Math.max(0, Math.min(3, lautFach(ziel) + (richtig === zahl ? 2 : richtig >= zahl / 2 ? 1 : 0))); sichere(); await lob();
  },
  // Genau lesen: Bild und fast gleiche Wörter. Vorgelesen wird erst nach dem ersten Versuch.
  async zwilling(ids) {
    if (AC) await nurJetzt(ladeText('zwilling'));
    for (const [nr, id] of ids.entries()) {
      const w = wort(id), opt = misch([w.silben, ...zwillinge(w, wieviele() - 1)]), ok = opt.indexOf(w.silben);
      rahmen(['zwilling'], `${foto(w)}<div class="wahl woerter" style="--n:1">${opt.map(s => `<button class="karte"><span class="wort" lang="de">${s.map(x => `<span class="sil">${esc(x)}</span>`).join('')}</span></button>`).join('')}</div>`, nr > 0);
      const gut = await auswahl(ok, null, async (f, i) => { await sprich('zwilling2', () => wortTon(opt[i].join(''))); $$('.karte')[i]?.classList.add('gehoert'); if (f > 1) $$('.karte')[ok].classList.add('zeig'); });
      merke(w, 'l', gut, 'zwilling'); await sagWort(w); if (nr % 2) await lob(); await warte(350);
    }
  },
  // Lies und mach: Nur wer liest, weiß, welche Bewegung dran ist.
  async befehl(ids) {
    if (AC) await nurJetzt(ladeText('befehl'));
    for (const [nr, id] of ids.entries()) {
      const b = BEFEHLE.find(x => x.id === id) || BEFEHLE[0], w = WOERTER.find(x => x.bild === b.bild); let hilfe = false;
      const antippbar = () => $$('.w').forEach(e => e.onclick = () => { hilfe = true; sprich(() => wortTon(nurWort(e.textContent))); });
      rahmen(['befehl', 'haken'], `<div class="funk befehl">${textHTML(b.text)}</div>${figur(S.mission?.ort || S.ort, 'jubelt', 'stehend')}${haken('Gemacht!', 'spaeter')}`, nr > 0);
      antippbar(); setTimeout(() => $('#ok')?.classList.remove('spaeter'), 5000); await klick('#ok');
      const opt = misch([w, ...andere(w, wieviele() - 1)]);
      rahmen(['waswars'], `<div class="funk befehl" id="z"></div>${bildWahl(opt.map(o => o.bild))}`);
      const gut = await auswahl(opt.indexOf(w), null, async () => { $('#z').innerHTML = textHTML(b.text); antippbar(); await sprich('befehl2', () => nurJetzt(spiele('b:' + b.id, b.text.replace(/-/g, '')))); });
      S.funk[b.id] = (S.funk[b.id] || 0) + 1; merke(w, 'l', gut && !hilfe, 'befehl'); await lob(); await warte(250);
    }
  },
  // Noch mal lesen: Eine bekannte Geschichte wird ein zweites Mal vorgelesen. Wiederholtes Lesen macht flüssiger.
  async echo([id]) {
    const g = GESCHICHTEN.find(x => x.id === id) || GESCHICHTEN[0], saetze = g.zeilen.slice(0, -1); if (AC) await nurJetzt(ladeText(g.id));
    const wie = misch([['🦁', 'laut wie ein Lö-we'], ['🐞', 'lei-se wie ein Kä-fer'], ['🤖', 'wie ein Ro-bo-ter'], ['👵', 'wie O-ma']]).slice(0, 3);
    rahmen(['echo'], `<div class="wahl arten" style="--n:3">${wie.map(([b, t]) => `<button class="karte bildk">${B.pic(b)}${silben(t)}</button>`).join('')}</div>`);
    const i = await nurJetzt(new Promise(r => $$('.karte').forEach((e, i) => e.onclick = () => r(i))));
    rahmen(['echo2', 'haken'], `<div class="funk echo ${ohneFarbe(true)}"><b class="art">${B.pic(wie[i][0])} ${silben(wie[i][1])}</b>${saetze.map(z => textHTML(z)).join('')}</div><div class="reihe"><button class="hoer" id="hoer">${B.ton()} Nilo liest mit</button>${haken('Gelesen', 'spaeter')}</div>`);
    $$('.w').forEach(e => e.onclick = () => sprich(() => wortTon(nurWort(e.textContent))));
    $('#hoer').onclick = () => sprich(...saetze.map((z, j) => () => mitlesen($$('.satz')[j], g, j)));
    setTimeout(() => $('#ok')?.classList.remove('spaeter'), 1500 + saetze.join(' ').split(' ').length * 450); await klick('#ok');
    S.funk[g.id] = (S.funk[g.id] || 0) + 1; S.letzte = (S.letzte || []).filter(x => x !== g.id); sichere(); await lob(); await warte(250);
  }
});
// Satz vorlesen und dabei Wort für Wort markieren, damit die Augen mitlaufen
async function mitlesen(e, g, i) {
  const k = `f:${g.id}.${i}`, m = marken.texte?.[g.id]?.[k], w = [...e.querySelectorAll('.w')], n = w.map(x => x.textContent.length + 1.5), summe = n.reduce((a, b) => a + b, 0), r = rede;
  const p = nurJetzt(spiele(k, g.zeilen[i].replace(/-/g, ''))), dauer = (m?.[1] || summe * .085) * 1000;
  let t = 0; w.forEach((x, j) => { const von = t; t += n[j] / summe * dauer; const bis = t; setTimeout(() => r === rede && x.classList.add('dran'), von); setTimeout(() => x.classList.remove('dran'), bis); });
  await p; await warte(200);
}

// "Du bestimmst": zwei Übungen zur Wahl. Danach steht die gewählte fest im Plan.
async function bestimme(m) {
  const s = m.plan[m.i];
  rahmen(['wahl'], `<div class="wahl bestimm" style="--n:2">${s.o.map(x => `<button class="karte"><i>${I[SCHRITT[x.t][0]]()}</i>${silben(SCHRITT[x.t][1])}</button>`).join('')}</div>`);
  const i = await nurJetzt(new Promise(r => $$('.bestimm .karte').forEach((e, i) => e.onclick = () => r(i))));
  Klang.tipp(); m.plan[m.i] = s.o[i]; sichere();
}

// Ein ganzer Einsatz hat 5 kurze Stationen, ein kurzer 3. Immer dabei: Bewegung durch Lesen und eine Geschichte.
function macheEinsatz(art, ort = S.ort) {
  const lies = w => !w.eigen, kurz = w => [...w.id].length <= 4 + S.stufe * 1.4, voll = art === 'voll', nr = S.einsaetze, n = voll ? 4 : 3, weg = []; // weg: kein Wort zweimal am Tag
  const nimm = (n, art, darf) => { const l = waehle(n, art, darf, weg); weg.push(...l); return l; };
  const befehle = misch(BEFEHLE.filter(b => b.stufe <= S.stufe && (b.leise || S.bewegung !== 'leise'))).sort((a, b) => (S.funk[a.id] || 0) - (S.funk[b.id] || 0) || b.stufe - a.stufe);
  const LESEN = { zwilling: () => ({ t: 'zwilling', w: nimm(n, 'l', w => !!ZWILLINGE[w.id]) }), elf: () => ({ t: 'elf', w: nimm(n, 'l', lies) }), loeschen: () => ({ t: 'loeschen', w: nimm(n, 'l', w => lies(w) && hoerbar(w).length > 0) }) };
  const SCHREIBEN = { koenig: () => ({ t: 'koenig', w: nimm(2, 's', w => w.silben.every(s => VOKAL.test(s))) }), bauen: () => ({ t: 'bauen', w: nimm(2, 's', w => w.silben.length > 1) }), diktat: () => ({ t: 'diktat', w: nimm(1, 's', kurz) }), sprung: () => ({ t: 'sprung', w: nimm(1, 's') }) };
  const zwei = (q, l) => ({ t: 'wahl', w: [], o: l[nr % l.length].map(k => q[k]()) });
  const lesen = () => zwei(LESEN, [['zwilling', 'elf'], ['zwilling', 'loeschen'], ['elf', 'loeschen']]);
  const plan = [{ t: 'befehl', w: befehle.slice(0, voll ? 2 : 1).map(b => b.id) }];
  if (voll || nr % 2 === 0) plan.push({ t: 'laut', w: macheLaut(voll ? 4 : 3) });
  if (voll || nr % 2) plan.push(lesen());
  if (voll) plan.push(nr % 2 && S.letzte?.length ? { t: 'echo', w: [S.letzte[0]] } : zwei(SCHREIBEN, [['bauen', 'diktat'], ['koenig', 'diktat'], ['sprung', 'bauen'], ['koenig', 'bauen']]));
  plan.push({ t: 'funk', w: [naechsterText(ort)] });
  return { art, ort, plan, i: 0, tag: tagText() };
}

// ---------- Probeflug: Einstufung ----------
// Höchstens 4 Wörter je Stufe, ohne "falsch". Schluss, sobald eine Stufe noch zu schwer ist.
async function probeflug(danach = heim) {
  tonAn(); let stufe = 1, nr = 0; frei = null;
  for (let s = 1; s <= 5; s++) {
    let gut = 0, fehl = 0;
    for (const w of misch(WOERTER.filter(w => w.stufe === s)).slice(0, 4)) {
      const opt = misch([w, ...andereProbe(w)]);
      seite(['probe'], `${schlicht(w)}<div class="wahl probe" style="--n:4">${opt.map(o => `<button class="karte bildk" aria-label="Bild">${B.pic(o.bild)}</button>`).join('')}</div><button class="neben rand frage" id="weiss">? Weiß ich nicht</button>`, { stumm: nr++ > 0, zurueck: () => { S.probe = 1; sichere(); danach(); }, kopf: `<div class="punkte" role="img" aria-label="Wort ${nr}">${'<i></i>'.repeat(nr)}</div>` });
      const i = await nurJetzt(new Promise(r => { $$('.karte').forEach((e, i) => e.onclick = () => r(i)); $('#weiss').onclick = () => r(-1); }));
      Klang.tipp(); if (opt[i] === w) gut++; else fehl++; if (fehl > 1) break;
    }
    if (gut >= 3) { stufe = Math.min(5, s + 1); continue; }
    if (gut < 2) stufe = Math.max(1, s - 1); break;
  }
  S.probe = 1; S.mission = null; setzeStufe(stufe); sichere();
  seite(['probeende', 'weiter'], `${figur(S.ort, 'jubelt', 'stehend')}${haken('Weiter')}`); Effekt.konfetti(80); await klick('#ok'); danach();
}
const andereProbe = w => { const l = misch(WOERTER.filter(x => x.bild !== w.bild && (!x.gruppe || x.gruppe !== w.gruppe))).sort((a, b) => (b.id[0] === w.id[0]) - (a.id[0] === w.id[0])), f = []; for (const x of l) if (f.length < 3 && !f.some(y => y.bild === x.bild || (y.gruppe && y.gruppe === x.gruppe))) f.push(x); return f; };

// ---------- Lese-Check: Erwachsene hören zu ----------
const tageSeit = t => Math.round((new Date(tagText() + 'T12:00') - new Date(t + 'T12:00')) / 864e5);
const checkFaellig = () => { const l = S.check.at(-1); return l ? tageSeit(l[0]) >= 14 : S.einsaetze > 0; };
function leseCheck() {
  const liste = CHECK[S.check.length % CHECK.length]; let i = 0, gut = 0, zeit = 0, t0 = 0;
  const eltern = h => { zeige(`<section class="eltern check"><div class="oben"><h1>Lese-Check</h1><button class="klein" id="zu">Abbrechen</button></div>${h}</section>`); $('#zu').onclick = elternbereich; };
  eltern('<p>Dein Kind liest 15 Wörter laut vor. Du tippst, ob es stimmt. Es zählt nur der erste Versuch. Sag dabei nichts zu Fehlern, und sag kein „falsch“. Nach 8 Sekunden ohne Anfang: „Kein Problem, das nächste“, und tippe auf „Noch nicht“.</p><p>Die Zeit läuft unsichtbar mit. Dein Kind soll nicht hetzen.</p><div class="tun"><button class="klein" id="los">Los geht es</button></div>');
  const wort = () => {
    eltern(`<p class="leise">Wort ${i + 1} von ${liste.length}</p><div class="schlicht">${liste[i]}</div><div class="tun"><button class="klein" id="ja">Richtig gelesen</button><button class="klein hell" id="nein">Noch nicht</button></div>`); t0 = performance.now();
    const w = r => () => { gut += r; zeit += Math.min(30, (performance.now() - t0) / 1000); if (++i < liste.length) return wort(); S.check.push([tagText(), gut, liste.length, Math.round(zeit)]); sichere(); reiter = 'check'; elternbereich(); }; $('#ja').onclick = w(1); $('#nein').onclick = w(0);
  };
  $('#los').onclick = wort;
}
function check() {
  const l = S.check, a = l[0], z = l.at(-1), wochen = l.length > 1 ? Math.round(tageSeit(a[0]) / 7 - tageSeit(z[0]) / 7) : 0, besser = l.length > 1 && (z[1] >= a[1] + 2 || (z[1] >= a[1] && z[3] <= a[3] * .8) || (a[1] > 12 && z[1] > 12));
  $('#r').innerHTML = `<p style="margin-top:18px">Alle zwei Wochen 15 Wörter vorlesen lassen. Die Wörter kommen in der App sonst nicht vor. So siehst du, ob das Lesen selbst besser wird und nicht nur das Spielen.</p><div class="tun"><button class="klein" id="cl">${l.length ? 'Nächsten Lese-Check starten' : 'Ersten Lese-Check starten'}</button></div><p class="leise">${!l.length ? 'Mach den ersten am besten in den nächsten Tagen. Er ist der Startwert.' : checkFaellig() ? 'Der nächste Check ist dran.' : `Der nächste ist in ${14 - tageSeit(z[0])} Tagen dran.`}</p>
${l.length ? `<h2>Richtig gelesene Wörter</h2>${l.slice(-8).map(([d, g, n, s]) => balken(d.split('-').reverse().slice(0, 2).join('.') + '.', g, n) + `<em>${g} von ${n}, ${s} Sek.</em></div>`).join('')}${l.length < 3 ? '<p class="leise">Ein einzelner Wert schwankt. Ab drei Checks sieht man eine Richtung.</p>' : wochen >= 8 && !besser ? `<p class="merkzettel"><b>Seit ${wochen} Wochen ist kein klarer Fortschritt zu sehen.</b> Dann reicht das Üben zu Hause nicht aus. Sprich mit der Schule, der Kinderärztin oder dem Kinderarzt und einer Lerntherapie. Nimm diese Zahlen mit.</p>` : besser ? '<p class="leise">Die Richtung stimmt.</p>' : ''}` : ''}
<h2>Wichtig</h2><p>Die App ersetzt keine Lerntherapie. Hat dein Kind eine LRS und in der dritten Klasse noch große Mühe mit einfachen Wörtern, dann warte den Check nicht ab. Kümmere dich gleich um eine Förderung bei Fachleuten. Die App passt gut dazu, als kurze tägliche Übung.</p><p>Der Check ist kein Test wie in der Schule oder Praxis und stellt nichts fest.</p>
<h2>So hilft die App am meisten</h2><ul class="tipps"><li>Lieber jeden Tag 8 bis 10 Minuten als einmal lang. An schlechten Tagen den kurzen Einsatz wählen.</li><li>Immer zur gleichen Zeit, zum Beispiel nach dem Toben. Nicht ans Ende der Hausaufgaben.</li><li><b>Setz dich dazu.</b> Das ist der wichtigste Punkt: Üben mit Begleitung hat in Studien geholfen, Üben allein am Computer nicht nachweisbar. Lass dir vorlesen, die App hört nicht so gut zu wie du.</li><li>Lest abwechselnd: du einen Satz, dein Kind einen Satz.</li><li>Stockt es, warte kurz. Dann lies das Wort vor und lies weiter mit.</li><li>In den Ferien und an Krankheitstagen ist Pause erlaubt.</li><li>Lob das Dranbleiben und das genaue Hinsehen, nicht nur das Ergebnis.</li><li>Sag den Laut, nicht den Namen des Buchstabens: „mmm“ statt „em“, „sch“ statt „es-ce-ha“.</li><li>Hör auf, solange es noch Spaß macht. Pause und Weitermachen gehen jederzeit.</li></ul>
<h2>Einstufung</h2><p>Der Probeflug findet mit höchstens 20 Wörtern die passende Stufe. Lernstand, Marken und Zentrale bleiben erhalten.</p><div class="tun"><button class="klein hell" id="pf">Probeflug starten</button></div>`;
  $('#cl').onclick = leseCheck; $('#pf').onclick = () => probeflug();
}
