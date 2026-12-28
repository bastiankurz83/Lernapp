'use strict';
// PIN-Abfrage. Beim ersten Mal wird die PIN festgelegt.
function elternTor(weiter) {
  let zahl = '', erste = null;
  const text = () => S.pin ? 'PIN für Erwachsene' : erste ? 'PIN wiederholen' : 'Für Erwachsene: Lege eine PIN mit 4 Ziffern fest';
  zeige(`<section class="stat"><div class="leiste"><button class="rund" id="heim" aria-label="Zurück">${B.haus()}</button></div><div class="mitte"><p class="ansage" id="t">${text()}</p><div class="pin">${'<i></i>'.repeat(4)}</div><div class="tasten">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}"${n ? '' : ' style="grid-column:2"'}>${n}</button>`).join('')}</div>${S.pin ? '<button class="neben" id="weg">PIN vergessen</button>' : ''}</div></section>`);
  $('#heim').onclick = () => heim(); kleide();
  const punkte = () => $$('.pin i').forEach((e, i) => e.classList.toggle('an', i < zahl.length));
  $$('.tasten button').forEach(b => b.onclick = () => {
    if (zahl.length > 3) return; zahl += b.dataset.n; punkte(); if (zahl.length < 4) return;
    setTimeout(() => {
      if (S.pin) { if (zahl === S.pin) return weiter(); $('#t').textContent = 'Das war nicht richtig. Bitte noch mal.'; }
      else if (!erste) { erste = zahl; $('#t').textContent = text(); }
      else if (erste === zahl) { S.pin = zahl; sichere(); return weiter(); }
      else { erste = null; $('#t').textContent = 'Die PINs waren verschieden. Bitte neu festlegen.'; }
      zahl = ''; punkte();
    }, 180);
  });
  if (S.pin) $('#weg').onclick = () => {
    const a = 13 + zufall(16), b = 13 + zufall(16);
    $('.mitte').innerHTML = `<p class="ansage">Rechne: ${a} × ${b}</p><div class="eltern"><input id="erg" inputmode="numeric" aria-label="Ergebnis"></div><button class="knopf blau" id="ok">PIN neu festlegen</button>`;
    $('#ok').onclick = () => { if (+$('#erg').value === a * b) { S.pin = null; sichere(); elternTor(weiter); } else $('#erg').value = ''; };
  };
}

const UEBUNG = { laut: 'Laute erkennen', zwilling: 'Genau lesen', befehl: 'Befehle lesen und machen', sprung: 'Silben zählen', loeschen: 'Silben lesen', lesen: 'Wörter vorlesen oder zuordnen', elf: 'Wörter lesen', funk: 'Texte verstehen', koenig: 'Vokale einsetzen', bauen: 'Silben ordnen', diktat: 'Laufdiktat' };
const STUFE = ['', 'Offene Silben (Na-se)', 'Endungen (Be-sen)', 'Geschlossene Silben (Lam-pe)', 'Schwere Anlaute (Schlan-ge)', 'Lange Wörter (Buch-sta-ben)'];
let reiter = 'stand';
function elternbereich() {
  const T = { stand: 'Lernstand', woerter: 'Wörter', ansicht: 'Lesen einstellen', check: 'Prüfen', stimme: 'Stimme', lohn: 'Preise', mehr: 'Mehr' };
  zeige(`<section class="eltern"><div class="oben"><h1>Elternbereich</h1><button class="klein" id="zu">Fertig</button></div><div class="reiter" role="tablist">${Object.entries(T).map(([k, n]) => `<button role="tab" data-r="${k}" aria-selected="${k === reiter}">${n}</button>`).join('')}</div><div id="r"></div></section>`);
  $('#zu').onclick = () => heim(); kleide(); $$('[data-r]').forEach(e => e.onclick = () => { reiter = e.dataset.r; elternbereich(); }); ({ stand, check, ansicht, stimme, lohn, woerter, mehr })[reiter]();
}
const balken = (n, a, b) => `<div class="balken"><span>${n}</span><div><span style="width:${b ? Math.round(a / b * 100) : 0}%"></span></div>`;
const wListe = (l, leerText) => l.length ? `<ul class="marke-liste">${l.map(id => `<li>${esc(wort(id).silben.join('-'))}</li>`).join('')}</ul>` : `<p class="leise">${leerText}</p>`;
const wahlFeld = (id, name, werte, jetzt, hilfe = '') => `<div class="feld"><label for="${id}">${name}</label><select id="${id}">${werte.map(([k, n]) => `<option value="${k}" ${String(k) === String(jetzt) ? 'selected' : ''}>${n}</option>`).join('')}</select>${hilfe ? `<small>${hilfe}</small>` : ''}</div>`;
const RAT = f => { const x = lage(f), w = f === 'l' ? 'Lesen' : 'Schreiben'; return x.rat > 0 ? `<b>Stufe ${x.stufe + 1} ist möglich.</b> ${x.allein} der letzten ${x.n} Versuche gelangen allein, an ${x.tage} Tagen.` : x.rat < 0 ? `<b>Stufe ${x.stufe - 1} wäre leichter.</b> Im Moment ist oft Hilfe nötig.` : x.n < x.soll ? `Für eine Empfehlung fehlen noch Versuche: ${x.n} von ${x.soll}.` : `Stufe ${x.stufe} passt gerade. ${x.allein} der letzten ${x.n} Versuche gelangen allein.`; };
const ARTEN = [['selbst', 'allein gelöst'], ['korr', 'allein verbessert'], ['hilfe', 'mit Hilfe'], ['geloest', 'zusammen gelöst'], ['gelesen', 'gelesen, nicht geprüft'], ['unsicher', 'Mikrofon unsicher'], ['uebersprungen', 'übersprungen'], ['technik', 'Ton gestört']];
function verlauf(tage) { // je Woche oder je Tag: Zahlen ohne Wertung
  const F = { l: 'Lesen', t: 'Sätze', v: 'Verstehen', s: 'Schreiben', b: 'Laut und Buchstabe', h: 'Hören' }, ab = inTagen(-tage + 1), l = S.prot.filter(x => x[1] >= ab); if (!l.length) return '<p class="leise">Hier erscheint der Verlauf nach dem nächsten Einsatz.</p>';
  const da = ARTEN.filter(([k]) => l.some(x => x[5] === k)), zeile = (n, x) => `<tr><td>${n}</td>${da.map(([k]) => `<td>${x.filter(y => y[5] === k).length || '·'}</td>`).join('')}</tr>`;
  const jeTag = tage < 15, gruppen = {}; for (const x of l) { const d = new Date(x[1] + 'T12:00'); if (!jeTag) d.setDate(d.getDate() - (d.getDay() + 6) % 7); (gruppen[tagText(d)] ??= []).push(x); }
  const kopf = n => `<tr><th>${n}</th>${da.map(([, n]) => `<th>${n}</th>`).join('')}</tr>`;
  return `<div class="rollen"><table class="verlauf">${kopf('Bereich')}${Object.entries(F).filter(([k]) => l.some(x => x[2] === k)).map(([k, n]) => zeile(n, l.filter(x => x[2] === k))).join('')}</table></div><div class="rollen"><table class="verlauf">${kopf(jeTag ? 'Tag' : 'Woche ab')}${Object.keys(gruppen).sort().reverse().map(d => zeile(d.split('-').reverse().slice(0, 2).join('.') + '.', gruppen[d])).join('')}</table></div>`;
}
let verlaufTage = 14;
function stand() {
  const ab = inTagen(-27), tage = Object.keys(S.tage).filter(t => t >= ab).length, l = S.log.filter(x => x[0] >= ab), P = S.probeErg;
  const gut = f => sichereWoerter(f).map(w => w.id), dran = trainingAktiv().sort((a, b) => a[1].naechst < b[1].naechst ? -1 : 1).map(x => x[0]), laut = Object.keys(LAUTE).filter(lautGeht).find(g => lautFach(g) < 2);
  const karte = f => `<div><h3>${f === 'l' ? 'Lesen' : 'Schreiben'}</h3><p><span class="gross2">Stufe ${stufeVon(f)}</span> von 5</p><p class="leise">${STUFE[stufeVon(f)]}</p><p>${gut(f).length === 1 ? '1 Wort gelingt' : gut(f).length + ' Wörter gelingen'} sicher.</p><p>${RAT(f)}</p><p class="leise">${S.fest[f] ? 'Die Stufe ist festgestellt. Sie ändert sich nur, wenn du sie änderst.' : 'Passt sich nach mehreren Übungstagen von selbst an.'}</p></div>`;
  $('#r').innerHTML = `${speicherOk ? '' : '<p><b>Achtung:</b> Dieser Browser speichert gerade nichts. Bitte kein privates Fenster benutzen.</p>'}
<div class="zwei" style="margin-top:18px">${karte('l')}${karte('s')}</div><div class="tun"><button class="klein hell" id="zst">Stufe wählen oder feststellen</button></div>
${P ? `<p class="leise">Probeflug vom ${P.tag.split('-').reverse().join('.')}: ${P.erg.map(([s, g, n]) => `Stufe ${s}: ${g} von ${n}`).join(', ')}. Das ist nur ein Hinweis. Passend wirkt Stufe ${P.stufe}.</p>` : ''}
<div class="zahlen"><div><b>${S.einsaetze}</b>Einsätze gesamt</div><div><b>${tage}</b>Übungstage in 4 Wochen</div><div><b>${gelesenZahl()}</b>Geschichten und Kapitel gelesen</div><div><b>${S.bau.length}</b>von ${DINGE.length} Teilen gebaut</div></div>
${checkFaellig() ? '<p class="merkzettel"><b>Der Lese-Check ist dran.</b> Er dauert etwa zwei Minuten und zeigt, ob das Lesen selbst besser wird. Du findest ihn unter „Prüfen“.</p>' : ''}
<h2>Was üben wir als Nächstes?</h2><p>${laut ? `Laut: <b>${laut}</b>. ` : ''}Trainingswörter:</p>${wListe(dran.slice(0, 8), 'Noch keine. Wörter, bei denen Hilfe nötig war, kommen von selbst hierher.')}<p class="leise">Je Einsatz kommen höchstens 3 davon dran, an verschiedenen Tagen. Verpasste Tage sind egal.</p>
<h2>Nilos Abenteuer</h2>${ABENTEUER.map(a => `<p>${esc(a.titel.replace(/-/g, ''))}: ${abFertig(a) ? 'fertig gelesen' : `${geschafft(a)} von ${a.kapitel.length} Kapiteln`}</p>`).join('')}<p class="leise">Die Geschichte geht im nächsten Einsatz genau da weiter, wo sie aufgehört hat. Unter „Geschichten“ in jedem Raum darf dein Kind auch ohne Einsatz weiterlesen oder Kapitel wiederholen. Dafür gibt es keine Marken.</p>
<h2>Welche Wörter gelingen schon?</h2><p>Lesen:</p>${wListe(gut('l').slice(0, 40), 'Ein Wort steht hier, wenn es mehrmals ohne Hilfe gelesen wurde.')}<p>Schreiben:</p>${wListe(gut('s').slice(0, 40), 'Noch keins. Schreiben braucht meist länger als Lesen.')}
<h2>Verlauf</h2><div class="tun"><button class="klein ${verlaufTage < 15 ? '' : 'hell'}" data-t="14">2 Wochen, je Tag</button><button class="klein ${verlaufTage > 15 ? '' : 'hell'}" data-t="70">10 Wochen, je Woche</button></div>${verlauf(verlaufTage)}<p class="leise">Schwerere Wörter brauchen mehr Hilfe. Vergleiche deshalb nur grob. „Mit Hilfe“ ist ein guter Lernschritt und kein Fehler. Gestörter Ton, übersprungene und nicht geprüfte Aufgaben zählen für die Stufe nicht mit.</p>
<h2>Laute</h2><p class="leise">Tippe auf einen Laut, um ihn umzustellen, zum Beispiel wenn er schon aus der Schule bekannt ist. Grün: sicher. Gelb: wird geübt. Grau: neu.</p><ul class="marke-liste laute">${Object.keys(LAUTE).map(g => `<li class="klick ${lautFach(g) > 1 ? 'sicher' : lautFach(g) ? 'fast' : ''}"><button data-laut="${g}" aria-label="${g}: ${lautFach(g) > 1 ? 'sicher' : lautFach(g) ? 'wird geübt' : 'neu'}">${g}${lautGeht(g) ? '' : `<small> ab Stufe ${lautAb(g)}</small>`}</button></li>`).join('')}</ul>
<details><summary>Einzelne Übungen, letzte 4 Wochen</summary>${Object.entries(UEBUNG).map(([k, n]) => { const x = l.filter(y => y[1] === k), r = x.filter(y => y[3]).length; return balken(n, r, x.length) + `<em>${x.length ? `${r} von ${x.length}` : 'noch nichts'}</em></div>`; }).join('')}<p class="leise">Auf Anhieb und ohne Hilfe gelöst. Diese Zahlen reichen auch in die Zeit vor der letzten Umstellung zurück.</p></details>
<details><summary>Zuletzt eingelöst</summary>${S.eingeloest.length ? S.eingeloest.slice(0, 6).map(([d, n]) => `<p>${d.split('-').reverse().join('.')}: ${esc(n)}</p>`).join('') : '<p class="leise">Noch nichts.</p>'}</details>`;
  $('#zst').onclick = () => { reiter = 'ansicht'; elternbereich(); }; $$('[data-t]').forEach(e => e.onclick = () => { verlaufTage = +e.dataset.t; const y = scrollY; stand(); scrollTo(0, y); });
  $$('[data-laut]').forEach(e => e.onclick = () => { const g = e.dataset.laut, n = lautFach(g); S.g[g] = n > 1 ? 0 : n ? 2 : 1; sichere(); const y = scrollY; stand(); scrollTo(0, y); });
}
// ---------- Lesen einstellen ----------
function ansicht() {
  const stufen = [1, 2, 3, 4, 5].map(s => [s, `${s}: ${STUFE[s]}`]), fest = [[0, 'Passt sich von selbst an'], [1, 'Festgestellt: bleibt so']];
  $('#r').innerHTML = `<h2>Stufen</h2><p>Lesen und Schreiben haben eigene Stufen. Eine schwere Rechtschreibung macht das Lesen nicht leichter und umgekehrt.</p>
<div class="zwei"><div>${wahlFeld('st', 'Lesestufe', stufen, S.stufe)}<p class="leise">${RAT('l')}</p>${wahlFeld('fl', 'Änderung', fest, +S.fest.l)}</div><div>${wahlFeld('ss', 'Schreibstufe', stufen, S.stufeS)}<p class="leise">${RAT('s')}</p>${wahlFeld('fs', 'Änderung', fest, +S.fest.s)}</div></div><p class="leise">Lieber zu leicht beginnen. Der Verlauf bleibt bei jeder Änderung erhalten. Ein angefangener Einsatz läuft noch auf der alten Stufe zu Ende.</p>
<h2>Pensum</h2>${wahlFeld('um', 'Vorschlag für einen Einsatz', [['mini', 'Mini: 1 Aufgabe, etwa 3 Minuten'], ['kurz', 'Kurz: 3 Aufgaben, etwa 5 bis 7 Minuten'], ['voll', 'Groß: 5 Aufgaben, etwa 10 bis 15 Minuten']], S.umfang, 'Dein Kind darf vor jedem Einsatz eine andere Größe wählen. Auch ein Mini-Einsatz ist geschafft. Mini und Kurz bringen 1 Marke, Groß bringt 2.')}
<h2>Ruhe beim Üben</h2>${wahlFeld('fo', 'Fokusmodus', [[0, 'Aus'], [1, 'An: ruhiger Hintergrund, keine Figur, kein Konfetti']], +S.fokus, 'Nilos Stimme und die Hilfen bleiben an. Geräusche und bewegte Bilder stellst du unter „Mehr“ einzeln ab.')}
<h2>So sieht der Text aus</h2><div class="funk" id="probe">${textHTML('Ni-lo hat ei-ne Ba-na-ne im U-fo.')}<div class="wort" style="justify-content:flex-start;font-size:40px">${['Ba', 'na', 'ne'].map(x => `<span class="sil">${x}</span>`).join('')}</div></div>
${wahlFeld('le', 'Lesefenster', [['aus', 'Aus'], ['an', 'An: aktuelles Wort hervorheben']], S.fenster, 'Bei Sätzen ist ein Wort hervorgehoben, der Rest tritt zurück. Dein Kind geht mit den Pfeilen weiter, nie von selbst, und kann zwischen Satz, Wort und Silben wechseln.')}
${wahlFeld('sc', 'Schrift', [['andika', 'Andika: klare Buchstaben für Leseanfänger'], ['schlicht', 'Schlicht: wie in vielen Büchern']], S.schrift, 'Nehmt, was dein Kind lieber mag. Keine Schrift heilt eine Leseschwäche.')}${wahlFeld('gr', 'Schriftgröße bei Sätzen', [['normal', 'Normal'], ['gross', 'Größer']], S.groesse)}${wahlFeld('ze', 'Zeilenabstand', [['normal', 'Normal'], ['weit', 'Weit']], S.zeile)}
${wahlFeld('sf', 'Farben für Silben', [['auto', 'Von selbst weniger'], ['an', 'Immer zweifarbig'], ['aus', 'Einfarbig']], S.farben, 'Farben helfen am Anfang, sollen aber nicht für immer bleiben. Von selbst: Ab Stufe 3 steht eine bekannte Geschichte beim zweiten Lesen ohne Farben da.')}${wahlFeld('bo', 'Silbenbögen', [[1, 'An'], [0, 'Aus']], +S.boegen)}`;
  const an = (id, f, neu) => { $('#' + id).onchange = e => { f(e.target.value); sichere(); kleide(); if (neu) { const y = scrollY; ansicht(); scrollTo(0, y); } else male(); }; }, male = () => { $('#probe').classList.toggle('ohnefarbe', S.farben === 'aus'); };
  an('st', v => setzeStufe(+v, 'l'), 1); an('ss', v => setzeStufe(+v, 's'), 1); an('fl', v => { S.fest.l = v === '1'; }); an('fs', v => { S.fest.s = v === '1'; }); an('um', v => { S.umfang = v; }); an('fo', v => { S.fokus = v === '1'; });
  an('le', v => { S.fenster = v; }); an('sc', v => { S.schrift = v; }); an('gr', v => { S.groesse = v; }); an('ze', v => { S.zeile = v; }); an('sf', v => { S.farben = v; }); an('bo', v => { S.boegen = v === '1'; }); male();
}
function lohn() {
  $('#r').innerHTML = `<p style="margin-top:18px">Ein ganzer Einsatz bringt 2 Marken, eine davon schon zur Halbzeit. Ein kurzer oder ein Mini-Einsatz bringt 1. Marken werden nie abgezogen. Halte ein bis zwei Belohnungen für 2 Marken bereit, damit sich jeder Tag sofort lohnt.</p><h2>Bild, Name, Preis</h2><div id="ll">${S.lohn.map((l, i) => `<div class="lz" data-i="${i}"><input aria-label="Bild" data-f="bild" value="${esc(l.bild)}"><input aria-label="Name" data-f="name" value="${esc(l.name)}" maxlength="40"><input aria-label="Preis in Marken" data-f="preis" type="number" inputmode="numeric" min="1" max="60" value="${l.preis}"><button class="x" aria-label="${esc(l.name)} löschen">✕</button></div>`).join('')}</div><div class="tun"><button class="klein" id="plus">Belohnung hinzufügen</button><button class="klein hell" id="gib">1 Marke schenken</button></div><p class="leise" id="mk">Kontostand: ${S.marken} Marken</p>`;
  $$('.lz').forEach(z => {
    const i = +z.dataset.i;
    z.oninput = e => { const f = e.target.dataset.f; S.lohn[i][f] = f === 'preis' ? Math.max(1, Math.min(60, Math.round(+e.target.value) || 1)) : e.target.value; sichere(); };
    z.querySelector('.x').onclick = () => { S.lohn.splice(i, 1); sichere(); lohn(); };
  });
  $('#plus').onclick = () => { S.lohn.push({ id: Date.now(), bild: '🎁', name: 'Neue Belohnung', preis: 2 }); sichere(); lohn(); $$('.lz').at(-1).querySelector('[data-f=name]').select(); };
  $('#gib').onclick = () => { S.marken++; sichere(); $('#mk').textContent = `Kontostand: ${S.marken} Marken`; };
}
// Wort aus Silben prüfen. Liefert einen Hinweis oder ''.
function pruefWort(s, alt = '') {
  const id = s.join(''); if (!id) return 'Bitte ein Wort eintragen.'; if (!/^[a-zäöüß]+$/i.test(id) || id.length > 14) return 'Nur Buchstaben, höchstens 14.';
  const ohne = s.find(x => !VOKAL.test(x)); if (ohne) return `Die Silbe „${ohne}“ hat keinen Vokal. Bitte die Trennung prüfen.`;
  return id !== alt && alleWoerter().some(w => w.id === id) ? 'Dieses Wort gibt es schon.' : '';
}
// Ein Wort der Eltern steckt vielleicht im laufenden Einsatz. Dann beginnt der neu, die Marke zur Halbzeit bleibt gemerkt.
const ausEinsatz = id => { if (S.mission?.plan.some(s => JSON.stringify([s.w, s.o]).includes(`"${id}"`))) { S.halb = S.mission.halb ? 1 : 0; S.mission = null; } };
function woerter(aendern = -1) {
  const T = Object.entries(S.training).filter(([id]) => alleWoerter().some(w => w.id === id) && S.training[id].aus !== 'weg'), alt = S.eigene[aendern];
  const wann = t => t.aus ? 'pausiert' : t.fertig ? 'gelingt schon' : t.naechst <= tagText() ? 'ist dran' : `wieder ab ${t.naechst.split('-').reverse().slice(0, 2).join('.')}.`;
  $('#r').innerHTML = `<h2>Nilos Trainingswörter</h2><p>Wörter, bei denen Hilfe nötig war, kommen von selbst hierher. Sie werden an mehreren Tagen wiederholt, höchstens 3 je Einsatz.</p>
${T.map(([id, t]) => `<div class="tz" data-w="${esc(id)}"><span>${esc(wort(id).silben.join('-'))}<em>${t.f === 's' ? 'Schreiben' : 'Lesen'}, ${wann(t)}</em></span><button data-a="pause">${t.aus ? 'Weiter' : 'Pause'}</button><button data-a="weg" aria-label="${esc(id)} aus dem Training nehmen">✕</button></div>`).join('') || '<p class="leise">Gerade keine.</p>'}
<div class="feld"><label for="tw">Wort ins Training nehmen</label><select id="tw"><option value="">Bitte wählen</option>${alleWoerter().filter(w => w.stufe <= Math.max(S.stufe, S.stufeS) && (!S.training[w.id] || S.training[w.id].aus === 'weg')).map(w => `<option>${esc(w.id)}</option>`).join('')}</select></div>
<h2>Schulwörter</h2><p>Trage die Lernwörter der Schule mit Strichen zwischen den Silben ein. Sie kommen beim Bauen, Schreiben und Silben-Hüpfen vor. Am besten sprichst du sie unten selbst ein. Sonst liest die Stimme des Geräts vor, und die kann sich irren.</p>
<div class="feld"><label for="nw">${alt ? 'Wort verbessern' : 'Neues Wort'}</label><input id="nw" placeholder="Schul-ta-sche" value="${alt ? esc(alt.silben.join('-')) : ''}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><small id="nf">So sieht dein Kind das Wort. Stimmen Schreibweise und Trennung?</small></div><div class="funk" id="nv" hidden></div><div class="tun"><button class="klein" id="nd">${alt ? 'Änderung speichern' : 'Stimmt so, hinzufügen'}</button><button class="klein hell" id="nh">Probe hören</button>${alt ? '<button class="klein hell" id="na">Abbrechen</button>' : ''}</div>
<ul class="marke-liste">${S.eigene.map((w, i) => `<li>${esc(w.silben.join('-'))} <button data-v="${i}" aria-label="${esc(w.silben.join(''))} verbessern" style="min-width:44px;min-height:44px">✎</button><button data-l="${i}" aria-label="${esc(w.silben.join(''))} löschen" style="min-width:44px;min-height:44px">✕</button></li>`).join('') || '<li>Noch keine</li>'}</ul><div id="et"></div>`;
  tonListe($('#et'), S.eigene.map(w => 'w:' + w.silben.join('')));
  const lies = () => $('#nw').value.trim().split(/[-\s]+/).filter(Boolean), vor = () => { const s = lies(); $('#nv').hidden = !s.length; $('#nv').innerHTML = `<div class="wort lang" lang="de">${s.map(x => `<span class="sil">${esc(x)}</span>`).join('')}</div>`; }; vor(); $('#nw').oninput = vor;
  $('#nd').onclick = () => {
    const s = lies(), f = pruefWort(s, alt?.silben.join('')); if (f) { $('#nf').textContent = f; return; } const id = s.join('');
    if (alt) { const w = alt.silben.join(''); alt.silben = s; if (w !== id) { ausEinsatz(w); Eigen.weg('w:' + w); if (S.training[w]) { S.training[id] = S.training[w]; delete S.training[w]; } } } else { S.eigene.push({ silben: s }); S.training[id] = { q: 'eltern', seit: tagText(), f: 's', n: 0, naechst: tagText(), fertig: '' }; }
    sichere(); woerter();
  };
  if (alt) $('#na').onclick = () => woerter();
  $('#nh').onclick = async () => { await tonAn(); sprich(() => wortTon(lies().join(''))); };
  $$('[data-v]').forEach(e => e.onclick = () => { woerter(+e.dataset.v); $('#nw').focus(); });
  $$('[data-l]').forEach(e => e.onclick = () => { const id = S.eigene.splice(+e.dataset.l, 1)[0].silben.join(''); Eigen.weg('w:' + id); delete S.training[id]; ausEinsatz(id); sichere(); woerter(); });
  $$('[data-w] button').forEach(b => b.onclick = () => { const t = S.training[b.closest('[data-w]').dataset.w]; if (b.dataset.a === 'weg') t.aus = 'weg'; else { t.aus = t.aus ? '' : 'pause'; } sichere(); woerter(); }); // „weg“ bleibt gemerkt, damit das Wort nicht gleich wiederkommt
  $('#tw').onchange = e => { const id = e.target.value; if (!id) return; S.training[id] = { q: 'eltern', seit: tagText(), f: 'l', n: 0, naechst: tagText(), fertig: '' }; if (wort(id).eigen) S.training[id].f = 's'; sichere(); woerter(); };
}
// ---------- Stimme: anhören, prüfen, selbst einsprechen ----------
const LAUTNAME = { 'aɪ': 'ei', 'aʊ': 'au', 'ɔʏ': 'eu', 'iː': 'langes i', 'ɪ': 'kurzes i', 'aː': 'langes a', a: 'kurzes a', 'eː': 'langes e', 'ɛ': 'kurzes e', 'ɛː': 'langes ä', 'oː': 'langes o', 'ɔ': 'kurzes o', 'uː': 'langes u', 'ʊ': 'kurzes u', 'øː': 'langes ö', 'œ': 'kurzes ö', 'yː': 'langes ü', 'ʏ': 'kurzes ü', 'ə': 'e wie in Hose', 'ɐ': 'er wie in Tiger', 'ʃ': 'sch', 'ʃt': 'st wie in Stern', 'ʃp': 'sp wie in Spinne', x: 'ch wie in Drache', 'ç': 'ch wie in Milch', v: 'w', z: 's wie in Sonne', s: 's wie in Tasse', ts: 'z', 'ʁ': 'r', 'ŋ': 'ng' };
const tonText = k => k[0] === 'l' ? 'Laut: ' + (LAUTNAME[k.slice(2)] || k.slice(2)) : k[0] === 'p' ? SAETZE[k.slice(2)] : k[0] === 'b' ? BEFEHLE.find(b => b.id === k.slice(2))?.text.replace(/-/g, '') : k[0] === 'f' ? (([, id, i]) => textVon(id)?.zeilen[i].replace(/-/g, ''))(/^f:(.+)\.(\d+)$/.exec(k)) : k[0] === 's' ? k.slice(2) + ' (in Silben)' : k[0] === 'z' ? ['', 'eins', 'zwei', 'drei', 'vier'][k.slice(2)] : k.slice(2);
const spielTon = k => k[0] === 's' && !Eigen.hat(k) ? sagLangsamOhne(k.slice(2)) : nurJetzt(spiele(k, tonText(k), { nurAufnahme: k[0] === 'l', trotzdem: true }));
async function sagLangsamOhne(id) { const w = wort(id); for (let i = 0; i < w.silben.length; i++) { const e = await nurJetzt(spiele('s:' + id, '', { teil: verz.silben[id][i], nurAufnahme: true, trotzdem: true })); if (e !== 'completed') return e; await warte(150); } return 'completed'; }
const alleTon = () => [...new Set(Object.values(verz.dateien).flatMap(d => Object.keys(d.clips)))];
const pruefTon = () => [...new Set(Object.values(verz.dateien).flatMap(d => Object.entries(d.clips).filter(([, c]) => c[2]).map(([k]) => k)))];
function tonListe(wo, keys) {
  const stand = k => Eigen.hat(k) ? '<em class="gut">eigene Aufnahme</em>' : S.gehoert[k] === 1 ? '<em class="gut">geprüft</em>' : S.gehoert[k] === -1 ? '<em class="weg">aussortiert</em>' : woLiegt(k) ? '' : '<em>keine Aufnahme</em>';
  wo.innerHTML = keys.map(k => `<div class="tz" data-k="${esc(k)}"><span>${esc(tonText(k) || k)}${stand(k)}</span><button data-a="hoer" aria-label="Anhören">${B.ton()}</button>${k[0] === 'w' && !woLiegt(k) ? '' : '<button data-a="ja" aria-label="Klingt richtig">✓</button><button data-a="nein" aria-label="Klingt falsch">✕</button>'}${navigator.mediaDevices && window.MediaRecorder && k[0] !== 's' ? `<button data-a="auf" class="auf" aria-label="Selbst aufnehmen"><i></i></button>` : ''}</div>`).join('');
  $$('.tz button', wo).forEach(b => b.onclick = async () => {
    const z = b.closest('.tz'), k = z.dataset.k, a = b.dataset.a, sag = t => { z.querySelector('em')?.remove(); z.querySelector('span').insertAdjacentHTML('beforeend', `<em>${t}</em>`); }; await tonAn();
    if (a === 'hoer') { sprich(() => spielTon(k)).then(e => { if (e === 'error' || e === 'interrupted') sag('ging gerade nicht, bitte noch mal'); }); return; }
    if (a === 'auf') {
      const ablegen = async () => { // gespeichert wird immer unter dem Schlüssel, für den die Aufnahme begonnen hat
        b.classList.remove('laeuft'); try { const w = await Aufnahme.stopp(); if (!w) return; if (!w.wav) return sag('nichts gehört, bitte lauter'); await Eigen.setze(w.key, w.wav); if (wo.isConnected) { tonListe(wo, keys); sprich(() => nurJetzt(spiele(w.key, tonText(w.key)))); } } catch (e) { if (e !== VERLASSEN) sag('konnte nicht gespeichert werden'); }
      };
      if (Aufnahme.key === k) return ablegen();
      schweig(); try { if (await Aufnahme.start(k, grund => { if (grund === 'zeit') return ablegen(); b.classList.remove('laeuft'); sag('abgebrochen, nichts gespeichert'); })) { b.classList.add('laeuft'); sag('Aufnahme läuft, noch mal tippen zum Beenden (höchstens 15 Sekunden)'); } } catch { sag('Mikrofon ist gesperrt'); } return;
    }
    if (a === 'nein' && Eigen.hat(k)) await Eigen.weg(k); else { const w = a === 'ja' ? 1 : -1; if (S.gehoert[k] === w) delete S.gehoert[k]; else S.gehoert[k] = w; }
    sichere(); tonListe(wo, keys); zaehle?.();
  });
}
let zaehle = null;
function stimme() {
  const offen = pruefTon(), laute = offen.filter(k => k[0] === 'l'), rest = offen.filter(k => k[0] !== 'l'), l = deutscheStimmen(), n = alleTon().length;
  $('#r').innerHTML = `<p class="merkzettel"><b>Diese Stimmen hat ein Computer erzeugt.</b> Ein Prüfprogramm hat jede Aufnahme abgehört und mit dem Text verglichen. Ein Mensch hat sie noch nicht geprüft. Hör deshalb bitte selbst hinein, vor allem bei den Lauten.</p><p class="leise" id="zahl"></p>
<div class="feld"><label for="vt">Vorlesetempo bei Texten</label><select id="vt"><option value="normal">Normal</option><option value="langsam" ${S.tempo === 'langsam' ? 'selected' : ''}>Langsam</option></select><small>Dein Kind kann es auch selbst umschalten: mit der Schnecke neben dem Text. Die Tonhöhe bleibt gleich.</small></div><div class="tun"><button class="klein hell" id="vp">Probe hören</button></div>
<h2>Einzelne Laute (${laute.length})</h2><p>Hier ist dein Ohr am wichtigsten. Ein guter Laut ist kurz und rein: „mmm“, nicht „em“ und nicht „mö“. Die App spricht einen Laut erst einzeln vor, wenn du ihn mit ✓ bestätigt oder selbst eingesprochen hast.</p><div id="tl"></div>
<h2>Bitte anhören (${rest.length})</h2><p>${rest.length ? 'Bei diesen Aufnahmen war sich das Prüfprogramm nicht sicher. Mit ✕ wird eine Aufnahme nicht mehr benutzt.' : 'Hier ist nichts offen.'}</p><div id="tp"></div>
<h2>Etwas klingt falsch?</h2><div class="feld"><label for="ts">Wort oder Satz suchen</label><input id="ts" placeholder="zum Beispiel Feuerwehr" autocapitalize="off" autocomplete="off" spellcheck="false"></div><div id="tf"></div><p class="leise"><a href="aufnahmen.csv">Liste aller Aufnahmen</a> mit Text, Stimme und Prüfergebnis.</p>
<h2>Stimme des Geräts</h2><p>Sie springt nur ein, wenn eine Aufnahme fehlt. Ihre Aussprache kann die App nicht prüfen.</p><div class="feld"><label for="gs">Deutsche Stimmen auf diesem Gerät: ${l.length}</label><select id="gs"><option value="">Beste verfügbare${l[0] ? `: ${esc(l[0].name)}` : ''}</option>${l.map(v => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === S.geraet ? 'selected' : ''}>${esc(v.name)}${v.localService ? '' : ' (über das Internet)'}</option>`).join('')}<option value="aus" ${S.geraet === 'aus' ? 'selected' : ''}>Nie benutzen</option></select><small>${l.length ? 'Bei Stimmen „über das Internet“ schickt der Browser den Text an seinen Anbieter.' : 'Dieses Gerät meldet keine deutsche Stimme.'} Bessere Stimmen gibt es auf iPhone und iPad unter Einstellungen, Bedienungshilfen, Gesprochene Inhalte.</small></div><div class="tun"><button class="klein hell" id="gp">Gerätestimme testen</button></div>
<h2>Eigene Aufnahmen</h2><p id="ea"></p><div class="tun"><button class="klein" id="es">Als Datei speichern</button><label class="klein hell dateiwahl">Datei öffnen<input type="file" id="el" accept=".json,application/json"></label></div><p class="leise" id="eo"></p>`;
  zaehle = () => { const g = Object.values(S.gehoert).filter(x => x === 1).length; $('#zahl').textContent = `${n} Aufnahmen. Von dir bestätigt: ${g}. Noch offen: ${offen.filter(k => !bestaetigt(k) && !abgelehnt(k)).length}.`; $('#ea').textContent = `Auf diesem Gerät: ${Eigen.alle().length}. Eigene Aufnahmen gehen immer vor. Sie sind nicht im Lernstand enthalten, sichere sie hier extra.`; };
  zaehle(); tonListe($('#tl'), laute); tonListe($('#tp'), rest);
  $('#vt').onchange = e => { S.tempo = e.target.value; sichere(); };
  $('#vp').onclick = async () => { await tonAn(); await ladeText('3.2'); sprich(() => nurJetzt(spiele('f:3.2.0', 'Nilo schießt den Ball.', { tempo: tempo() }))); };
  $('#ts').oninput = e => { const q = e.target.value.trim().toLowerCase(); tonListe($('#tf'), q.length < 2 ? [] : alleTon().filter(k => (tonText(k) || '').toLowerCase().includes(q)).sort((a, b) => tonText(a).length - tonText(b).length).slice(0, 12)); };
  $('#gs').onchange = e => { S.geraet = e.target.value; sichere(); };
  $('#gp').onclick = () => { sprich(() => vorlesen('Hallo! Die Eule sitzt über dem Feuerwehrhaus.')); };
  $('#es').onclick = () => { const o = {}; for (const k of Eigen.alle()) { const b = new Uint8Array(Eigen.roh(k)); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); o[k] = btoa(s); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ lesewacheTon: 1, ton: o })], { type: 'application/json' })); a.download = 'lesewache-aufnahmen.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#eo').textContent = 'Datei gespeichert.'; };
  $('#el').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (d.lesewacheTon !== 1) throw 0; for (const [k, s] of Object.entries(d.ton)) await Eigen.setze(k, Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer); stimme(); $('#eo').textContent = 'Aufnahmen geladen.'; } catch { $('#eo').textContent = 'Diese Datei enthält keine Aufnahmen der Lesewache.'; } };
}
function mehr() {
  const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  $('#r').innerHTML = `<div class="feld"><label for="pt">Einsätze am Tag</label><select id="pt">${[[1, 'Einer'], [2, 'Bis zu 2'], [3, 'Bis zu 3'], [5, 'Bis zu 5'], [99, 'Ohne Grenze']].map(([k, n]) => `<option value="${k}" ${k === S.proTag ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Einer reicht völlig. Hat dein Kind Lust auf mehr, bringt jeder weitere ganze Einsatz wieder 2 Marken, ein kurzer 1. Passe die Preise an, wenn zu viele Marken zusammenkommen.</small></div>
<div class="feld"><label for="pl">Nilos Sprüche</label><select id="pl"><option value="normal">Normal: ab und zu, ohne schnelle Wiederholung</option><option value="aus" ${S.plaudern === 'aus' ? 'selected' : ''}>Wenig: nur wenn man Nilo antippt</option></select></div>
<div class="feld"><label for="bw">Bewegung</label><select id="bw"><option value="normal">Normal: hüpfen, laufen, dribbeln</option><option value="leise" ${S.bewegung === 'leise' ? 'selected' : ''}>Leise: für abends oder die Mietwohnung</option></select></div>
<div class="feld"><label for="kl">Geräusche</label><select id="kl"><option value="1">An: Motoren, Jubel, Maschinen</option><option value="0" ${S.klang === false ? 'selected' : ''}>Aus: nur Nilos Stimme</option></select></div>
<div class="feld"><label for="ru">Bewegte Bilder</label><select id="ru"><option value="0">An</option><option value="1" ${S.ruhig ? 'selected' : ''}>Ruhig: kaum Bewegung, spart Akku</option></select><small>Hat das Gerät „Bewegung reduzieren“ eingeschaltet, bleibt es immer ruhig.</small></div>
<div class="feld"><label for="mk">Mikrofon</label><select id="mk"${mikMoeglich() ? '' : ' disabled'}><option value="0">Aus: Antworten nur durch Tippen</option><option value="1" ${S.mikro && mikMoeglich() ? 'selected' : ''}>An: Antworten auch sprechen</option></select><small>${mikMoeglich() ? MIKTEXT : navigator.standalone ? 'In der App vom Home-Bildschirm gibt Apple die Spracherkennung nicht frei. Öffne die Lesewache dafür direkt in Safari.' : 'Dieser Browser hat keine Spracherkennung.'}</small></div>
${mikMoeglich() ? '<div class="tun"><button class="klein hell" id="mt">Mikrofon testen</button></div><p class="leise" id="mo"></p>' : ''}<div class="tun"><button class="klein" id="nochmal">Heute einen Einsatz mehr erlauben</button><button class="klein hell" id="pinneu">PIN ändern</button></div><p class="leise">Die PIN hält nur Kinderhände fern. Sie schützt keine Daten: Wer dieses Gerät benutzt, kann den gespeicherten Lernstand auslesen.</p><p class="leise" id="ok1"></p>
<h2>Lernstand sichern oder umziehen</h2><p>Lernstand und Zentrale liegen nur in diesem Browser. Speichere ab und zu eine Datei. Auf einem anderen Gerät öffnest du sie hier.</p><p class="leise">Die Datei enthält den ganzen Lernstand, eigene Wörter, Preise und die PIN. Gib sie nicht weiter. Eigene Tonaufnahmen sind nicht dabei, die sicherst du unter „Stimme“. Nichts davon wird hochgeladen.</p><div class="tun"><button class="klein" id="dat">Als Datei speichern</button><label class="klein hell dateiwahl">Datei öffnen<input type="file" id="dau" accept=".json,application/json"></label></div><p>Oder als Code zum Kopieren:</p><textarea id="code" aria-label="Sicherungscode" spellcheck="false">${code()}</textarea><div class="tun"><button class="klein" id="kopie">Code kopieren</button><button class="klein hell" id="laden2">Eingefügten Code laden</button></div><p class="leise" id="ok2" aria-live="polite"></p><div id="frage"></div>
<h2>Bericht zum Weitergeben</h2><p>Für die Schule oder Lerntherapie: nur Stufen und Zahlen. Ohne Namen, eigene Wörter, Aufnahmen und PIN.</p><button class="klein hell" id="bericht">Bericht speichern</button>
<h2>Einzelnes löschen</h2>${wahlFeld('lw', 'Was soll weg?', [['', 'Bitte wählen'], ['verlauf', 'Verlauf der Übungen'], ['training', 'Trainingswörter'], ['woerter', 'Wortstand: welche Wörter schon gelingen'], ['checks', 'Lese-Checks und Elternchecks'], ['abenteuer', 'Abenteuer: alle von vorn beginnen']], '', 'Marken, Zentrale und alles andere bleiben.')}<button class="klein hell" id="lj" hidden>Löschen</button><p class="leise" id="lo"></p>
<h2>Bilder und Lizenzen</h2><p>Viele Wortbilder sind Fotos unter der Lizenz CC BY 2.0. <a href="bildnachweis.txt">Urheber und Quellen</a></p><p>Die Stimmen sind computererzeugt, mit dem Modell Supertonic 3 von Supertone (Lizenz OpenRAIL-M).</p>
<h2>Fehlersuche beim Ton</h2><div class="feld"><label for="dg">Tonprotokoll</label><select id="dg"><option value="0">Aus</option><option value="1" ${S.diagnose ? 'selected' : ''}>An: die letzten 30 Wiedergaben merken</option></select><small>Nur einschalten, wenn der Ton Ärger macht. Es bleibt auf diesem Gerät und enthält keine Aufnahmen, keine eigenen Wörter und nichts vom Lernstand.</small></div><div id="dgl"></div>
<h2>Von vorn beginnen</h2><p>Löscht Lernstand, Marken, Belohnungen, eigene Tonaufnahmen und die gebaute Zentrale auf diesem Gerät.</p><button class="klein hell" id="weg">Alles löschen</button>`;
  $('#pt').onchange = e => { S.proTag = +e.target.value; sichere(); $('#code').value = code(); };
  $('#pl').onchange = e => { S.plaudern = e.target.value; sichere(); $('#code').value = code(); };
  $('#bw').onchange = e => { S.bewegung = e.target.value; sichere(); $('#code').value = code(); };
  $('#mk').onchange = e => { S.mikro = e.target.value === '1'; mikKaputt = false; sichere(); $('#code').value = code(); };
  $('#kl').onchange = e => { S.klang = e.target.value === '1'; sichere(); $('#code').value = code(); };
  $('#ru').onchange = e => { S.ruhig = e.target.value === '1'; sichere(); Buehne.neuStart(); $('#code').value = code(); };
  const uebernimm = n => { const neu = pruefeStand(n); try { localStorage.setItem(SCHLUESSEL + '-vorher', JSON.stringify(S)); } catch { /* kein Platz */ } S = neu; S.bau = S.bau.filter(ding); pruefTonStand(); sichere(); elternbereich(); };
  const frag = n => { // erst prüfen und zeigen, was drinsteht. Überschrieben wird nur nach einem Ja.
    const neu = pruefeStand(n), Z = s => `${s.einsaetze} Einsätze, ${s.marken} Marken, ${s.bau.length} gebaute Teile, Lesestufe ${s.stufe}`; $('#ok2').textContent = '';
    $('#frage').innerHTML = `<div class="merkzettel"><p><b>Lernstand auf diesem Gerät überschreiben?</b></p><p>Jetzt hier: ${Z(S)}</p><p>In der Sicherung: ${Z(neu)}</p><div class="tun"><button class="klein" id="fja">Ja, überschreiben</button><button class="klein hell" id="fnein">Abbrechen</button></div></div>`; $('#fja').focus();
    $('#fja').onclick = () => uebernimm(n); $('#fnein').onclick = () => { $('#frage').innerHTML = ''; $('#ok2').textContent = 'Nichts geändert.'; };
  }; // geprüft wird vor dem Überschreiben, der alte Stand bleibt als Kopie
  $('#dat').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `lesewache-${tagText()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#ok2').textContent = 'Datei gespeichert. Du findest sie bei den Downloads.'; };
  $('#dau').onchange = async e => { try { frag(JSON.parse(await e.target.files[0].text())); } catch { $('#ok2').textContent = 'Diese Datei ist kein Spielstand der Lesewache.'; } };
  $('#bericht').onclick = () => {
    const eigen = new Set(S.eigene.map(e => e.silben.join(''))), zahl = (l, k) => Object.fromEntries(ARTEN.map(([a, n]) => [n, l.filter(x => x[5] === a).length]).filter(x => x[1])), F = { l: 'Lesen', t: 'Sätze', v: 'Verstehen', s: 'Schreiben', b: 'Laut und Buchstabe', h: 'Hören' }, wochen = {};
    for (const x of S.prot) { const d = new Date(x[1] + 'T12:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); ((wochen[tagText(d)] ??= {})[F[x[2]]] ??= []).push(x); }
    for (const w of Object.values(wochen)) for (const f in w) w[f] = zahl(w[f]);
    const o = { Bericht: 'Lesewache, ohne Namen', Stand: tagText(), Lesestufe: S.stufe, Schreibstufe: S.stufeS, Einsätze: S.einsaetze, 'sicher gelesene Wörter': sichereWoerter('l').filter(w => !eigen.has(w.id)).map(w => w.id), 'sicher geschriebene Wörter': sichereWoerter('s').filter(w => !eigen.has(w.id)).map(w => w.id), 'Wochen ab': wochen, 'Lese-Checks (Tag, richtig, von, Sekunden)': S.check };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' })); a.download = `lesewache-bericht-${tagText()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#lw').onchange = () => { $('#lj').hidden = !$('#lw').value; $('#lj').textContent = 'Löschen'; $('#lj').dataset.s = ''; $('#lo').textContent = ''; };
  $('#lj').onclick = e => { if (!e.target.dataset.s) { e.target.dataset.s = 1; e.target.textContent = 'Wirklich löschen?'; return; } ({ verlauf() { S.log = []; S.prot = []; S.neben = []; }, training() { S.training = {}; }, woerter() { S.w = {}; S.g = {}; }, checks() { S.check = []; S.echeck = []; }, abenteuer() { S.abenteuer = {}; } })[$('#lw').value](); sichere(); $('#lj').hidden = true; $('#lw').value = ''; $('#lo').textContent = 'Gelöscht.'; $('#code').value = code(); };
  if ($('#mt')) $('#mt').onclick = async () => {
    $('#mo').textContent = 'Ich höre zu. Sag eine Zahl oder ein Wort.'; const x = await hoereZu();
    if (!x.fehler) mikKaputt = false;
    $('#mo').textContent = x.texte ? `Verstanden: „${x.texte[0].trim()}“` : x.fehler === 'aus' ? 'Das Mikrofon ist gesperrt. Bitte in den Einstellungen des Browsers erlauben.' : 'Nichts gehört. Bitte noch mal versuchen.';
  };
  const zeigDiagnose = () => {
    $('#dgl').innerHTML = !S.diagnose && !diagnose.length ? '' : `<textarea id="dgt" aria-label="Tonprotokoll" readonly spellcheck="false">${esc(['Zeit | Nr | Ton | Quelle | Soll | Ist | Gerät | Ergebnis | Grund', ...diagnose.map(z => z.join(' | '))].join('\n'))}</textarea><div class="tun"><button class="klein" id="dgk">Kopieren</button><button class="klein hell" id="dgw">Protokoll löschen</button></div>`;
    if ($('#dgk')) $('#dgk').onclick = async () => { try { await navigator.clipboard.writeText($('#dgt').value); $('#dgk').textContent = 'Kopiert'; } catch { $('#dgt').select(); } };
    if ($('#dgw')) $('#dgw').onclick = () => { diagnose = []; try { localStorage.removeItem('lesewache-diagnose'); } catch { /* egal */ } zeigDiagnose(); };
  };
  zeigDiagnose(); $('#dg').onchange = e => { S.diagnose = e.target.value === '1'; sichere(); zeigDiagnose(); };
  $('#nochmal').onclick = () => { S.nochmal = true; sichere(); $('#ok1').textContent = 'Freigegeben. Auf der Startseite steht wieder „Einsatz!“.'; };
  $('#pinneu').onclick = () => { S.pin = null; elternTor(elternbereich); };
  $('#kopie').onclick = async () => { try { await navigator.clipboard.writeText($('#code').value); $('#ok2').textContent = 'Kopiert.'; } catch { $('#code').select(); $('#ok2').textContent = 'Bitte den markierten Text selbst kopieren.'; } };
  $('#laden2').onclick = () => { try { const n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); frag(n); } catch { $('#ok2').textContent = 'Dieser Code ist nicht vollständig.'; } };
  let sicher = false; $('#weg').onclick = e => { if (!sicher) { sicher = true; e.target.textContent = 'Wirklich alles löschen?'; return; } Eigen.leere(); S = Object.assign(leer(), { tonStand: verz.stand }); sichere(); heim(); };
}
