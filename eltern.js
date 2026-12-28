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
  const T = { stand: 'Lernstand', check: 'Lese-Check', stimme: 'Stimme', lohn: 'Preise', woerter: 'Wörter', mehr: 'Mehr' };
  zeige(`<section class="eltern"><div class="oben"><h1>Elternbereich</h1><button class="klein" id="zu">Fertig</button></div><div class="reiter" role="tablist">${Object.entries(T).map(([k, n]) => `<button role="tab" data-r="${k}" aria-selected="${k === reiter}">${n}</button>`).join('')}</div><div id="r"></div></section>`);
  $('#zu').onclick = () => heim(); kleide(); $$('[data-r]').forEach(e => e.onclick = () => { reiter = e.dataset.r; elternbereich(); }); ({ stand, check, stimme, lohn, woerter, mehr })[reiter]();
}
const balken = (n, a, b) => `<div class="balken"><span>${n}</span><div><span style="width:${b ? Math.round(a / b * 100) : 0}%"></span></div>`;
function stand() {
  const vor = new Date(); vor.setDate(vor.getDate() - 27); const ab = tagText(vor), l = S.log.filter(x => x[0] >= ab), tage = Object.keys(S.tage).filter(t => t >= ab).length;
  const sicher = WOERTER.filter(w => fach(w.id, 'l') >= 3 || fach(w.id, 's') >= 3).length;
  const schwer = Object.entries(S.w).filter(([, e]) => e.f && Math.min(e.l || 4, e.s || 4) < 3).sort((a, b) => b[1].f - a[1].f).slice(0, 10);
  $('#r').innerHTML = `${speicherOk ? '' : '<p><b>Achtung:</b> Dieser Browser speichert gerade nichts. Bitte kein privates Fenster benutzen.</p>'}
<div class="zahlen"><div><b>${S.einsaetze}</b>Einsätze gesamt</div><div><b>${tage}</b>Übungstage in 4 Wochen</div><div><b>${S.stufe}</b>Stufe von 5</div><div><b>${sicher}</b>sichere Wörter</div><div><b>${S.bau.length}</b>von ${DINGE.length} Teilen gebaut</div></div>
${checkFaellig() ? '<p class="merkzettel"><b>Der Lese-Check ist dran.</b> Er dauert etwa zwei Minuten und zeigt, ob das Lesen selbst besser wird.</p>' : ''}<h2>Auf Anhieb richtig, letzte 4 Wochen</h2>${Object.entries(UEBUNG).map(([k, n]) => { const x = l.filter(y => y[1] === k), r = x.filter(y => y[3]).length; return balken(n, r, x.length) + `<em>${x.length ? `${r} von ${x.length}` : 'noch nichts'}</em></div>`; }).join('')}<p class="leise">Gut ist ein Wert um 80 %. Die App wird von selbst leichter oder schwerer.</p>
${(() => { const n = k => S.neben.filter(x => x[0] >= ab && x[3] === k).length, t = [['selbst', 'selbst gelesen, ohne Prüfung'], ['unsicher', 'vom Mikrofon nicht sicher verstanden'], ['technik', 'Ton gestört'], ['uebersprungen', 'wegen Tonstörung übersprungen']].filter(([k]) => n(k)).map(([k, x]) => `${n(k)}-mal ${x}`); return t.length ? `<p class="leise">Nicht mitgezählt, weder richtig noch falsch: ${t.join(', ')}.</p>` : ''; })()}<h2>Laute</h2><ul class="marke-liste laute">${Object.keys(LAUTE).map(g => `<li class="${lautFach(g) > 1 ? 'sicher' : lautFach(g) ? 'fast' : ''}">${g}</li>`).join('')}</ul><p class="leise">Grün: sicher. Gelb: wird gerade geübt. Grau: kommt noch.</p><h2>Sichere Wörter je Stufe</h2>${[1, 2, 3, 4, 5].map(s => { const x = WOERTER.filter(w => w.stufe === s), r = x.filter(w => fach(w.id, 'l') >= 3 || fach(w.id, 's') >= 3).length; return balken(STUFE[s], r, x.length) + `<em>${r} von ${x.length}</em></div>`; }).join('')}
<h2>Gerade noch schwer</h2>${schwer.length ? `<ul class="marke-liste">${schwer.map(([id]) => `<li>${esc(wort(id).silben.join('-'))}</li>`).join('')}</ul><p class="leise">Diese Wörter könnt ihr nebenbei gemeinsam klatschen, zum Beispiel auf dem Weg zum Bäcker.</p>` : '<p class="leise">Noch keine Daten.</p>'}
<h2>Zuletzt eingelöst</h2>${S.eingeloest.length ? S.eingeloest.slice(0, 6).map(([d, n]) => `<p>${d.split('-').reverse().join('.')}: ${esc(n)}</p>`).join('') : '<p class="leise">Noch nichts.</p>'}`;
}
function lohn() {
  $('#r').innerHTML = `<p style="margin-top:18px">Ein ganzer Einsatz bringt 2 Marken, eine davon schon zur Halbzeit. Ein kurzer bringt 1. Marken werden nie abgezogen. Halte ein bis zwei Belohnungen für 2 Marken bereit, damit sich jeder Tag sofort lohnt.</p><h2>Bild, Name, Preis</h2><div id="ll">${S.lohn.map((l, i) => `<div class="lz" data-i="${i}"><input aria-label="Bild" data-f="bild" value="${esc(l.bild)}"><input aria-label="Name" data-f="name" value="${esc(l.name)}" maxlength="40"><input aria-label="Preis in Marken" data-f="preis" type="number" inputmode="numeric" min="1" max="60" value="${l.preis}"><button class="x" aria-label="${esc(l.name)} löschen">✕</button></div>`).join('')}</div><div class="tun"><button class="klein" id="plus">Belohnung hinzufügen</button><button class="klein hell" id="gib">1 Marke schenken</button></div><p class="leise" id="mk">Kontostand: ${S.marken} Marken</p>`;
  $$('.lz').forEach(z => {
    const i = +z.dataset.i;
    z.oninput = e => { const f = e.target.dataset.f; S.lohn[i][f] = f === 'preis' ? Math.max(1, Math.min(60, Math.round(+e.target.value) || 1)) : e.target.value; sichere(); };
    z.querySelector('.x').onclick = () => { S.lohn.splice(i, 1); sichere(); lohn(); };
  });
  $('#plus').onclick = () => { S.lohn.push({ id: Date.now(), bild: '🎁', name: 'Neue Belohnung', preis: 2 }); sichere(); lohn(); $$('.lz').at(-1).querySelector('[data-f=name]').select(); };
  $('#gib').onclick = () => { S.marken++; sichere(); $('#mk').textContent = `Kontostand: ${S.marken} Marken`; };
}
function woerter() {
  $('#r').innerHTML = `<p style="margin-top:18px">Trage hier die aktuellen Lernwörter der Schule ein, mit Strichen zwischen den Silben. Sie kommen bei Silben hüpfen, Vokale einsetzen, Silben ordnen und Laufdiktat vor. Dafür gibt es keine fertige Aufnahme. Sprich sie am besten selbst ein: auf den roten Punkt tippen, Wort sagen, noch mal tippen. Sonst liest die Stimme des Geräts vor, und die kann sich irren.</p><div class="feld"><label for="nw">Neues Wort</label><input id="nw" placeholder="Schul-ta-sche" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><small id="nf">Beispiel: Schul-ta-sche</small></div><div class="tun"><button class="klein" id="nd">Hinzufügen</button><button class="klein hell" id="nh">Probe hören</button></div><h2>Eigene Wörter</h2><ul class="marke-liste">${S.eigene.map((w, i) => `<li>${esc(w.silben.join('-'))} <button data-l="${i}" aria-label="Löschen" style="min-width:44px;min-height:44px">✕</button></li>`).join('') || '<li>Noch keine</li>'}</ul><div id="et"></div>`;
  tonListe($('#et'), S.eigene.map(w => 'w:' + w.silben.join('')));
  const lies = () => $('#nw').value.trim().split(/[-\s]+/).filter(Boolean);
  $('#nd').onclick = () => {
    const s = lies(), id = s.join(''), f = t => $('#nf').textContent = t;
    if (!id) return f('Bitte ein Wort eintragen.'); if (!/^[a-zäöüß]+$/i.test(id) || id.length > 14) return f('Nur Buchstaben, höchstens 14.');
    const ohne = s.find(x => !VOKAL.test(x)); if (ohne) return f(`Die Silbe „${ohne}“ hat keinen Vokal. Bitte die Trennung prüfen.`);
    if (alleWoerter().some(w => w.id === id)) return f('Dieses Wort gibt es schon.');
    S.eigene.push({ silben: s }); sichere(); woerter();
  };
  $('#nh').onclick = async () => { await tonAn(); sprich(() => wortTon(lies().join(''))); };
  $$('[data-l]').forEach(e => e.onclick = () => { Eigen.weg('w:' + S.eigene[+e.dataset.l].silben.join('')); const id = S.eigene.splice(+e.dataset.l, 1)[0].silben.join(''); if (S.mission?.plan.some(s => JSON.stringify(s.w || '').includes(`"${id}"`))) { S.halb = S.mission.halb ? 1 : 0; S.mission = null; } sichere(); woerter(); });
}
// ---------- Stimme: anhören, prüfen, selbst einsprechen ----------
const LAUTNAME = { 'aɪ': 'ei', 'aʊ': 'au', 'ɔʏ': 'eu', 'iː': 'langes i', 'ɪ': 'kurzes i', 'aː': 'langes a', a: 'kurzes a', 'eː': 'langes e', 'ɛ': 'kurzes e', 'ɛː': 'langes ä', 'oː': 'langes o', 'ɔ': 'kurzes o', 'uː': 'langes u', 'ʊ': 'kurzes u', 'øː': 'langes ö', 'œ': 'kurzes ö', 'yː': 'langes ü', 'ʏ': 'kurzes ü', 'ə': 'e wie in Hose', 'ɐ': 'er wie in Tiger', 'ʃ': 'sch', 'ʃt': 'st wie in Stern', 'ʃp': 'sp wie in Spinne', x: 'ch wie in Drache', 'ç': 'ch wie in Milch', v: 'w', z: 's wie in Sonne', s: 's wie in Tasse', ts: 'z', 'ʁ': 'r', 'ŋ': 'ng' };
const tonText = k => k[0] === 'l' ? 'Laut: ' + (LAUTNAME[k.slice(2)] || k.slice(2)) : k[0] === 'p' ? SAETZE[k.slice(2)] : k[0] === 'b' ? BEFEHLE.find(b => b.id === k.slice(2))?.text.replace(/-/g, '') : k[0] === 'f' ? (([, id, i]) => GESCHICHTEN.find(g => g.id === id)?.zeilen[i].replace(/-/g, ''))(/^f:(.+)\.(\d+)$/.exec(k)) : k[0] === 's' ? k.slice(2) + ' (in Silben)' : k[0] === 'z' ? ['', 'eins', 'zwei', 'drei', 'vier'][k.slice(2)] : k.slice(2);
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
  $('#r').innerHTML = `<div class="feld"><label for="st">Stufe</label><select id="st">${[1, 2, 3, 4, 5].map(s => `<option value="${s}" ${s === S.stufe ? 'selected' : ''}>${s}: ${STUFE[s]}</option>`).join('')}</select><small>Passt sich von selbst an. Lieber zu leicht beginnen. Ein angefangener Einsatz läuft noch auf der alten Stufe zu Ende.</small></div>
<div class="feld"><label for="pt">Einsätze am Tag</label><select id="pt">${[[1, 'Einer'], [2, 'Bis zu 2'], [3, 'Bis zu 3'], [5, 'Bis zu 5'], [99, 'Ohne Grenze']].map(([k, n]) => `<option value="${k}" ${k === S.proTag ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Einer reicht völlig. Hat dein Kind Lust auf mehr, bringt jeder weitere ganze Einsatz wieder 2 Marken, ein kurzer 1. Passe die Preise an, wenn zu viele Marken zusammenkommen.</small></div>
<div class="feld"><label for="pl">Nilos Sprüche</label><select id="pl"><option value="normal">Normal: ab und zu, ohne schnelle Wiederholung</option><option value="aus" ${S.plaudern === 'aus' ? 'selected' : ''}>Wenig: nur wenn man Nilo antippt</option></select></div>
<div class="feld"><label for="bw">Bewegung</label><select id="bw"><option value="normal">Normal: hüpfen, laufen, dribbeln</option><option value="leise" ${S.bewegung === 'leise' ? 'selected' : ''}>Leise: für abends oder die Mietwohnung</option></select></div>
<div class="feld"><label for="sf">Bunte Silben in Texten</label><select id="sf">${[['auto', 'Von selbst weniger'], ['an', 'Immer an'], ['aus', 'Aus']].map(([k, n]) => `<option value="${k}" ${k === S.farben ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Farben helfen am Anfang, sollen aber nicht für immer bleiben. Von selbst: Ab Stufe 3 steht eine bekannte Geschichte beim zweiten Lesen ohne Farben da.</small></div>
<div class="feld"><label for="kl">Geräusche</label><select id="kl"><option value="1">An: Motoren, Jubel, Maschinen</option><option value="0" ${S.klang === false ? 'selected' : ''}>Aus: nur Nilos Stimme</option></select></div>
<div class="feld"><label for="ru">Bewegte Bilder</label><select id="ru"><option value="0">An</option><option value="1" ${S.ruhig ? 'selected' : ''}>Ruhig: kaum Bewegung, spart Akku</option></select><small>Hat das Gerät „Bewegung reduzieren“ eingeschaltet, bleibt es immer ruhig.</small></div>
<div class="feld"><label for="mk">Mikrofon</label><select id="mk"${mikMoeglich() ? '' : ' disabled'}><option value="0">Aus: Antworten nur durch Tippen</option><option value="1" ${S.mikro && mikMoeglich() ? 'selected' : ''}>An: Antworten auch sprechen</option></select><small>${mikMoeglich() ? MIKTEXT : navigator.standalone ? 'In der App vom Home-Bildschirm gibt Apple die Spracherkennung nicht frei. Öffne die Lesewache dafür direkt in Safari.' : 'Dieser Browser hat keine Spracherkennung.'}</small></div>
${mikMoeglich() ? '<div class="tun"><button class="klein hell" id="mt">Mikrofon testen</button></div><p class="leise" id="mo"></p>' : ''}<div class="tun"><button class="klein" id="nochmal">Heute einen Einsatz mehr erlauben</button><button class="klein hell" id="pinneu">PIN ändern</button></div><p class="leise" id="ok1"></p>
<h2>Lernstand sichern oder umziehen</h2><p>Lernstand und Zentrale liegen nur in diesem Browser. Speichere ab und zu eine Datei. Auf einem anderen Gerät öffnest du sie hier.</p><div class="tun"><button class="klein" id="dat">Als Datei speichern</button><label class="klein hell dateiwahl">Datei öffnen<input type="file" id="dau" accept=".json,application/json"></label></div><p>Oder als Code zum Kopieren:</p><textarea id="code" aria-label="Sicherungscode" spellcheck="false">${code()}</textarea><div class="tun"><button class="klein" id="kopie">Code kopieren</button><button class="klein hell" id="laden2">Eingefügten Code laden</button></div><p class="leise" id="ok2"></p>
<h2>Bilder und Lizenzen</h2><p>Viele Wortbilder sind Fotos unter der Lizenz CC BY 2.0. <a href="bildnachweis.txt">Urheber und Quellen</a></p><p>Die Stimmen sind computererzeugt, mit dem Modell Supertonic 3 von Supertone (Lizenz OpenRAIL-M).</p>
<h2>Fehlersuche beim Ton</h2><div class="feld"><label for="dg">Tonprotokoll</label><select id="dg"><option value="0">Aus</option><option value="1" ${S.diagnose ? 'selected' : ''}>An: die letzten 30 Wiedergaben merken</option></select><small>Nur einschalten, wenn der Ton Ärger macht. Es bleibt auf diesem Gerät und enthält keine Aufnahmen, keine eigenen Wörter und nichts vom Lernstand.</small></div><div id="dgl"></div>
<h2>Von vorn beginnen</h2><p>Löscht Lernstand, Marken, Belohnungen, eigene Tonaufnahmen und die gebaute Zentrale auf diesem Gerät.</p><button class="klein hell" id="weg">Alles löschen</button>`;
  $('#st').onchange = e => { setzeStufe(+e.target.value); sichere(); $('#code').value = code(); };
  $('#pt').onchange = e => { S.proTag = +e.target.value; sichere(); $('#code').value = code(); };
  $('#pl').onchange = e => { S.plaudern = e.target.value; sichere(); $('#code').value = code(); };
  $('#bw').onchange = e => { S.bewegung = e.target.value; sichere(); $('#code').value = code(); };
  $('#sf').onchange = e => { S.farben = e.target.value; sichere(); $('#code').value = code(); };
  $('#mk').onchange = e => { S.mikro = e.target.value === '1'; mikKaputt = false; sichere(); $('#code').value = code(); };
  $('#kl').onchange = e => { S.klang = e.target.value === '1'; sichere(); $('#code').value = code(); };
  $('#ru').onchange = e => { S.ruhig = e.target.value === '1'; sichere(); Buehne.neuStart(); $('#code').value = code(); };
  const uebernimm = n => { const neu = pruefeStand(n); try { localStorage.setItem(SCHLUESSEL + '-vorher', JSON.stringify(S)); } catch { /* kein Platz */ } S = neu; S.bau = S.bau.filter(ding); pruefTonStand(); sichere(); elternbereich(); }; // geprüft wird vor dem Überschreiben, der alte Stand bleibt als Kopie
  $('#dat').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `lesewache-${tagText()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#ok2').textContent = 'Datei gespeichert. Du findest sie bei den Downloads.'; };
  $('#dau').onchange = async e => { try { uebernimm(JSON.parse(await e.target.files[0].text())); } catch { $('#ok2').textContent = 'Diese Datei ist kein Spielstand der Lesewache.'; } };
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
  $('#laden2').onclick = () => { try { const n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); uebernimm(n); } catch { $('#ok2').textContent = 'Dieser Code ist nicht vollständig.'; } };
  let sicher = false; $('#weg').onclick = e => { if (!sicher) { sicher = true; e.target.textContent = 'Wirklich alles löschen?'; return; } Eigen.leere(); S = Object.assign(leer(), { tonStand: verz.stand }); sichere(); heim(); };
}
