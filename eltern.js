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
  const T = { stand: 'Lernstand', check: 'Lese-Check', lohn: 'Preise', woerter: 'Wörter', mehr: 'Mehr' };
  zeige(`<section class="eltern"><div class="oben"><h1>Elternbereich</h1><button class="klein" id="zu">Fertig</button></div><div class="reiter" role="tablist">${Object.entries(T).map(([k, n]) => `<button role="tab" data-r="${k}" aria-selected="${k === reiter}">${n}</button>`).join('')}</div><div id="r"></div></section>`);
  $('#zu').onclick = () => heim(); kleide(); $$('[data-r]').forEach(e => e.onclick = () => { reiter = e.dataset.r; elternbereich(); }); ({ stand, check, lohn, woerter, mehr })[reiter]();
}
const balken = (n, a, b) => `<div class="balken"><span>${n}</span><div><span style="width:${b ? Math.round(a / b * 100) : 0}%"></span></div>`;
function stand() {
  const vor = new Date(); vor.setDate(vor.getDate() - 27); const ab = tagText(vor), l = S.log.filter(x => x[0] >= ab), tage = Object.keys(S.tage).filter(t => t >= ab).length;
  const sicher = WOERTER.filter(w => fach(w.id, 'l') >= 3 || fach(w.id, 's') >= 3).length;
  const schwer = Object.entries(S.w).filter(([, e]) => e.f && Math.min(e.l || 4, e.s || 4) < 3).sort((a, b) => b[1].f - a[1].f).slice(0, 10);
  $('#r').innerHTML = `${speicherOk ? '' : '<p><b>Achtung:</b> Dieser Browser speichert gerade nichts. Bitte kein privates Fenster benutzen.</p>'}
<div class="zahlen"><div><b>${S.einsaetze}</b>Einsätze gesamt</div><div><b>${tage}</b>Übungstage in 4 Wochen</div><div><b>${S.stufe}</b>Stufe von 5</div><div><b>${sicher}</b>sichere Wörter</div><div><b>${S.bau.length}</b>von ${DINGE.length} Teilen gebaut</div></div>
${checkFaellig() ? '<p class="merkzettel"><b>Der Lese-Check ist dran.</b> Er dauert etwa zwei Minuten und zeigt, ob das Lesen selbst besser wird.</p>' : ''}<h2>Auf Anhieb richtig, letzte 4 Wochen</h2>${Object.entries(UEBUNG).map(([k, n]) => { const x = l.filter(y => y[1] === k), r = x.filter(y => y[3]).length; return balken(n, r, x.length) + `<em>${x.length ? `${r} von ${x.length}` : 'noch nichts'}</em></div>`; }).join('')}<p class="leise">Gut ist ein Wert um 80 %. Die App wird von selbst leichter oder schwerer.</p>
<h2>Laute</h2><ul class="marke-liste laute">${Object.keys(LAUTE).map(g => `<li class="${lautFach(g) > 1 ? 'sicher' : lautFach(g) ? 'fast' : ''}">${g}</li>`).join('')}</ul><p class="leise">Grün: sicher. Gelb: wird gerade geübt. Grau: kommt noch.</p><h2>Sichere Wörter je Stufe</h2>${[1, 2, 3, 4, 5].map(s => { const x = WOERTER.filter(w => w.stufe === s), r = x.filter(w => fach(w.id, 'l') >= 3 || fach(w.id, 's') >= 3).length; return balken(STUFE[s], r, x.length) + `<em>${r} von ${x.length}</em></div>`; }).join('')}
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
  $('#r').innerHTML = `<p style="margin-top:18px">Trage hier die aktuellen Lernwörter der Schule ein, mit Strichen zwischen den Silben. Sie kommen bei Silben hüpfen, Vokale einsetzen, Silben ordnen und Laufdiktat vor. Vorgelesen werden sie von der Stimme des Geräts.</p><div class="feld"><label for="nw">Neues Wort</label><input id="nw" placeholder="Schul-ta-sche" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><small id="nf">Beispiel: Schul-ta-sche</small></div><div class="tun"><button class="klein" id="nd">Hinzufügen</button><button class="klein hell" id="nh">Probe hören</button></div><h2>Eigene Wörter</h2><ul class="marke-liste">${S.eigene.map((w, i) => `<li>${esc(w.silben.join('-'))} <button data-l="${i}" aria-label="Löschen" style="min-width:44px;min-height:44px">✕</button></li>`).join('') || '<li>Noch keine</li>'}</ul>`;
  const lies = () => $('#nw').value.trim().split(/[-\s]+/).filter(Boolean);
  $('#nd').onclick = () => {
    const s = lies(), id = s.join(''), f = t => $('#nf').textContent = t;
    if (!id) return f('Bitte ein Wort eintragen.'); if (!/^[a-zäöüß]+$/i.test(id) || id.length > 14) return f('Nur Buchstaben, höchstens 14.');
    const ohne = s.find(x => !VOKAL.test(x)); if (ohne) return f(`Die Silbe „${ohne}“ hat keinen Vokal. Bitte die Trennung prüfen.`);
    if (alleWoerter().some(w => w.id === id)) return f('Dieses Wort gibt es schon.');
    S.eigene.push({ silben: s }); sichere(); woerter();
  };
  $('#nh').onclick = () => { still(); vorlesen(lies().join('')); };
  $$('[data-l]').forEach(e => e.onclick = () => { S.eigene.splice(+e.dataset.l, 1); S.mission = null; sichere(); woerter(); });
}
function mehr() {
  const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  $('#r').innerHTML = `<div class="feld"><label for="st">Stufe</label><select id="st">${[1, 2, 3, 4, 5].map(s => `<option value="${s}" ${s === S.stufe ? 'selected' : ''}>${s}: ${STUFE[s]}</option>`).join('')}</select><small>Passt sich von selbst an. Lieber zu leicht beginnen.</small></div>
<div class="feld"><label for="bw">Bewegung</label><select id="bw"><option value="normal">Normal: hüpfen, laufen, dribbeln</option><option value="leise" ${S.bewegung === 'leise' ? 'selected' : ''}>Leise: für abends oder die Mietwohnung</option></select></div>
<div class="feld"><label for="sf">Bunte Silben in Texten</label><select id="sf">${[['auto', 'Von selbst weniger'], ['an', 'Immer an'], ['aus', 'Aus']].map(([k, n]) => `<option value="${k}" ${k === S.farben ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Farben helfen am Anfang, sollen aber nicht für immer bleiben. Von selbst: Ab Stufe 3 steht eine bekannte Geschichte beim zweiten Lesen ohne Farben da.</small></div>
<div class="feld"><label for="kl">Geräusche</label><select id="kl"><option value="1">An: Motoren, Jubel, Maschinen</option><option value="0" ${S.klang === false ? 'selected' : ''}>Aus: nur Nilos Stimme</option></select></div>
<div class="feld"><label for="ru">Bewegte Bilder</label><select id="ru"><option value="0">An</option><option value="1" ${S.ruhig ? 'selected' : ''}>Ruhig: kaum Bewegung, spart Akku</option></select><small>Hat das Gerät „Bewegung reduzieren“ eingeschaltet, bleibt es immer ruhig.</small></div>
<div class="feld"><label for="mk">Mikrofon</label><select id="mk"${mikMoeglich() ? '' : ' disabled'}><option value="0">Aus: Antworten nur durch Tippen</option><option value="1" ${S.mikro && mikMoeglich() ? 'selected' : ''}>An: Antworten auch sprechen</option></select><small>${mikMoeglich() ? MIKTEXT : navigator.standalone ? 'In der App vom Home-Bildschirm gibt Apple die Spracherkennung nicht frei. Öffne die Lesewache dafür direkt in Safari.' : 'Dieser Browser hat keine Spracherkennung.'}</small></div>
${mikMoeglich() ? '<div class="tun"><button class="klein hell" id="mt">Mikrofon testen</button></div><p class="leise" id="mo"></p>' : ''}<div class="tun"><button class="klein" id="nochmal">Heute noch einen Einsatz erlauben</button><button class="klein hell" id="pinneu">PIN ändern</button></div><p class="leise" id="ok1"></p>
<h2>Lernstand sichern oder umziehen</h2><p>Lernstand und Zentrale liegen nur in diesem Browser. Speichere ab und zu eine Datei. Auf einem anderen Gerät öffnest du sie hier.</p><div class="tun"><button class="klein" id="dat">Als Datei speichern</button><label class="klein hell dateiwahl">Datei öffnen<input type="file" id="dau" accept=".json,application/json"></label></div><p>Oder als Code zum Kopieren:</p><textarea id="code" aria-label="Sicherungscode" spellcheck="false">${code()}</textarea><div class="tun"><button class="klein" id="kopie">Code kopieren</button><button class="klein hell" id="laden2">Eingefügten Code laden</button></div><p class="leise" id="ok2"></p>
<h2>Bilder und Lizenzen</h2><p>Viele Wortbilder sind Fotos unter der Lizenz CC BY 2.0. <a href="bildnachweis.txt">Urheber und Quellen</a></p>
<h2>Von vorn beginnen</h2><p>Löscht Lernstand, Marken, Belohnungen und die gebaute Zentrale auf diesem Gerät.</p><button class="klein hell" id="weg">Alles löschen</button>`;
  $('#st').onchange = e => { setzeStufe(+e.target.value); S.mission = null; sichere(); $('#code').value = code(); };
  $('#bw').onchange = e => { S.bewegung = e.target.value; sichere(); $('#code').value = code(); };
  $('#sf').onchange = e => { S.farben = e.target.value; sichere(); $('#code').value = code(); };
  $('#mk').onchange = e => { S.mikro = e.target.value === '1'; mikKaputt = false; sichere(); $('#code').value = code(); };
  $('#kl').onchange = e => { S.klang = e.target.value === '1'; sichere(); $('#code').value = code(); };
  $('#ru').onchange = e => { S.ruhig = e.target.value === '1'; sichere(); Buehne.neuStart(); $('#code').value = code(); };
  const uebernimm = n => { if (n?.v !== 1 || !Array.isArray(n.lohn) || !Array.isArray(n.log)) throw 0; S = Object.assign(leer(), n); S.bau = (Array.isArray(S.bau) ? S.bau : []).filter(ding); for (const k of ['letzte', 'check']) if (!Array.isArray(S[k])) S[k] = []; if (!S.g || typeof S.g !== 'object') S.g = {}; sichere(); elternbereich(); };
  $('#dat').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `lesewache-${tagText()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#ok2').textContent = 'Datei gespeichert. Du findest sie bei den Downloads.'; };
  $('#dau').onchange = async e => { try { uebernimm(JSON.parse(await e.target.files[0].text())); } catch { $('#ok2').textContent = 'Diese Datei ist kein Spielstand der Lesewache.'; } };
  if ($('#mt')) $('#mt').onclick = async () => {
    $('#mo').textContent = 'Ich höre zu. Sag eine Zahl oder ein Wort.'; const x = await hoereZu();
    if (!x.fehler) mikKaputt = false;
    $('#mo').textContent = x.texte ? `Verstanden: „${x.texte[0].trim()}“` : x.fehler === 'aus' ? 'Das Mikrofon ist gesperrt. Bitte in den Einstellungen des Browsers erlauben.' : 'Nichts gehört. Bitte noch mal versuchen.';
  };
  $('#nochmal').onclick = () => { S.nochmal = true; sichere(); $('#ok1').textContent = 'Freigegeben. Auf der Startseite steht wieder „Einsatz!“.'; };
  $('#pinneu').onclick = () => { S.pin = null; elternTor(elternbereich); };
  $('#kopie').onclick = async () => { try { await navigator.clipboard.writeText($('#code').value); $('#ok2').textContent = 'Kopiert.'; } catch { $('#code').select(); $('#ok2').textContent = 'Bitte den markierten Text selbst kopieren.'; } };
  $('#laden2').onclick = () => { try { const n = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); uebernimm(n); } catch { $('#ok2').textContent = 'Dieser Code ist nicht vollständig.'; } };
  let sicher = false; $('#weg').onclick = e => { if (!sicher) { sicher = true; e.target.textContent = 'Wirklich alles löschen?'; return; } S = leer(); sichere(); heim(); };
}
