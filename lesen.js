'use strict';
// ---------- Geschichten lesen: Funkspruch, Lesefenster, Nilos Freunde, Bibliothek ----------

// Lesefenster (Eltern schalten es ein): Das aktuelle Wort ist hervorgehoben, der Rest tritt zurück. Es geht nur auf Knopfdruck weiter.
const FENSTER = { satz: 'Ganzer Satz', wort: 'Ein Wort', silbe: 'Silben' };
function lesefenster(beiTipp) {
  $('.lf')?.remove(); const f = $('.funk'), w = $$('.funk .w'); if (S.fenster !== 'an' || !f || !w.length) return; let i = 0;
  f.insertAdjacentHTML('afterend', `<div class="lf" role="group" aria-label="Lesefenster"><button class="neben rand" id="lfz" aria-label="Ein Wort zurück">${linie('M15 5l-7 7 7 7')}</button><button class="neben rand" id="lfa"></button><button class="neben rand" id="lfh">${B.ton()} Wort</button><button class="neben rand" id="lfv" aria-label="Ein Wort weiter">${linie('M9 5l7 7-7 7')}</button></div>`);
  const male = () => { f.dataset.lf = S.fensterArt; $('#lfa').textContent = FENSTER[S.fensterArt]; $('#lfa').setAttribute('aria-label', 'Ansicht: ' + FENSTER[S.fensterArt]); w.forEach((e, j) => e.classList.toggle('aktiv', j === i)); $$('.funk .satz').forEach(s => s.classList.toggle('zeile', s === w[i].closest('.satz'))); $('#lfz').disabled = !i; $('#lfv').disabled = i === w.length - 1; };
  $('#lfz').onclick = () => { i--; male(); }; $('#lfv').onclick = () => { i++; male(); }; $('#lfh').onclick = () => w[i].click();
  $('#lfa').onclick = () => { const k = Object.keys(FENSTER); S.fensterArt = k[(k.indexOf(S.fensterArt) + 1) % k.length]; sichere(); if (S.fensterArt === 'silbe') beiTipp?.(); male(); };
  w.forEach((e, j) => e.addEventListener('click', () => { i = j; male(); })); male();
}

// Wörter einer neuen Geschichte, die über der eigenen Stufe liegen. Sie werden vorher in Silben gezeigt.
const textWoerter = g => [...new Set(g.zeilen.slice(0, -1).flatMap(z => z.split(' ')).map(x => x.replace(/[^a-zäöüß-]/gi, '')).filter(Boolean))];
const wert = x => x.n * 2 + x.s.join('').length + x.s.length * 2;
const schwereWoerter = g => textWoerter(g).map(x => { const s = x.split('-'), w = WOERTER.find(w => w.id === s.join('')); return { s, n: w ? w.stufe : schaetzeStufe(s) }; }).filter(x => x.n > S.stufe && x.s.join('').length > 4).sort((a, b) => wert(b) - wert(a)).slice(0, 3);

// ---------- Abenteuer: Fortschritt ----------
// Er steht in S.abenteuer und hängt nicht am Einsatz. Ein Kapitel ist geschafft, wenn die Frage beantwortet ist, auch mit Hilfe.
const kapStand = k => { const x = S.abenteuer[k.a.id]?.kap?.[k.id]; return x && typeof x === 'object' ? x : null; };
const kapitelVon = a => KAPITEL.filter(k => k.a === a), geschafft = a => kapitelVon(a).filter(kapStand).length, abFertig = a => geschafft(a) === a.kapitel.length;
const abOffen = a => !a.ort || geschafft(a) > 0 || ABENTEUER.every(x => x.ort || abFertig(x)); // die Abenteuer der vier Orte beginnen nach dem ersten
const naechstes = a => kapitelVon(a).find(k => !kapStand(k));
function naechstesKapitel(ort) { const a = ABENTEUER.find(a => !a.ort && !abFertig(a)) || ABENTEUER.find(a => a.ort === ort && !abFertig(a)); return a && naechstes(a); }
const kapitelText = k => KAPITELTEXTE.filter(t => t.kapitel === k && t.stufe <= S.stufe).at(-1); // der schwerste Text, der noch passt
const oft = g => g.kapitel ? kapStand(g.kapitel)?.n || 0 : S.funk[g.id] || 0;
function zaehleText(g, art = '') {
  if (!g.kapitel) S.funk[g.id] = (S.funk[g.id] || 0) + 1;
  else { const k = g.kapitel, da = S.abenteuer[k.a.id], a = da && typeof da === 'object' ? da : S.abenteuer[k.a.id] = { kap: {} }; a.v = k.a.version; if (!a.kap || typeof a.kap !== 'object') a.kap = {}; const alt = kapStand(k); a.kap[k.id] = alt ? { ...alt, n: (alt.n || 0) + 1 } : { n: 1, tag: tagText(), art }; }
  sichere();
}
const endBild = a => a.ende.includes('/') ? `<img class="ende" src="${a.ende}" alt="${esc(a.endetext)}" draggable="false">` : `<div class="foto">${B.pic(a.ende)}</div>`;
const punkte = a => `<div class="kpunkte" role="img" aria-label="${geschafft(a)} von ${a.kapitel.length} Kapiteln geschafft">${kapitelVon(a).map(k => B.stern(!!kapStand(k))).join('')}</div>`;
const kapKopf = k => `<h2 class="kap"><small>Kapitel ${k.nr} von ${k.a.kapitel.length}</small>${silben(k.titel)}</h2>`;
// Nach dem Kapitel: eine kleine Vorschau, beim letzten das Bild zum Schluss. Das Bild verrät die Lösung, deshalb erst hier.
async function kapitelEnde(k) {
  const a = k.a, n = kapitelVon(a)[k.nr], m = frei || S.mission; let mehr = false;
  if (n) rahmen(['ab_' + n.id], `${figur(m.ort, 'denkt', 'stehend')}${punkte(a)}${frei ? haken('Weiterlesen') : haken('Weiter')}${frei ? '<button class="neben rand" id="fertig">Später</button>' : ''}`);
  else { rahmen(['ab_' + a.id], `<h2 class="kap">${silben(a.titel)}</h2>${endBild(a)}${punkte(a)}${haken('Weiter')}`); Effekt.konfetti(110); }
  await nurJetzt(new Promise(r => { $('#ok').onclick = () => { mehr = !!n; r(); }; if ($('#fertig')) $('#fertig').onclick = () => r(); })); return mehr;
}

ue.funk = async function ([id]) {
  const g = textVon(id) || GESCHICHTEN[0], K = g.kapitel, saetze = g.zeilen.slice(0, -1), m = frei || S.mission; let wechsel = frei?.modus === 'wechsel' || !!m?.z?.w; const echo = frei?.modus === 'echo';
  if (AC) await nurJetzt(ladeText(g.ton || g.id));
  const hoere = i => () => mitlesen($(`[data-z="${i}"]`), `f:${g.id}.${i}`, g.zeilen[i]);
  const satzHTML = (z, i) => textHTML(z, i === saetze.length ? 'frage' : '', i), kasten = (z, i) => `<div class="funk ${ohneFarbe()}"><b>${K ? `Kapitel ${K.nr}, Satz` : m.art === 'buch' ? 'Satz' : 'Funkspruch'} ${i + 1} von ${saetze.length}</b>${satzHTML(z, i)}</div>`;
  const name = K && FREUNDE.find(f => f.id === K.freund && !S.freunde[f.id]), neue = oft(g) || platzDa() ? [] : K ? [...(name ? [{ s: name.silben }] : []), ...K.ueben.map(x => ({ s: x.split('-') }))].slice(0, 3) : schwereWoerter(g);
  if (neue.length) {
    rahmen(['vorwoerter'], `${K ? kapKopf(K) : ''}<div class="vorw">${neue.map(({ s }, i) => `<button class="karte" data-i="${i}"><span class="wort lang" lang="de">${s.map(x => `<span class="sil">${esc(x)}</span>`).join('')}</span></button>`).join('')}</div>${haken('Zur Geschichte')}`);
    $$('.vorw .karte').forEach((e, i) => e.onclick = () => sprich(() => wortTon(neue[i].s.join('')))); await klick('#ok');
  }
  // Nilo liest diesen Satz, aber erst, wenn das Kind auf den gelben Knopf tippt
  const niloLiest = async (z, i) => {
    rahmen(['wechsel_ich'], `${kasten(z, i)}<div class="reihe fest">${leserHTML('Nilo, lies!')}${haken('Weiter')}</div>`); antippbar(); leser(hoere(i)); await klick('#ok');
  };
  for (const [i, z] of saetze.entries()) {
    if (i < platzDa()) continue; if (echo) await niloLiest(z, i);
    if (wechsel && i % 2 === 0) { await niloLiest(z, i); erledigt(i + 1, { w: 1 }); continue; }
    const mik = mikAn(), alle = z.split(' ').map(nurWort); let geholfen = echo, art = 'gelesen';
    const gh = () => { geholfen = true; };
    rahmen(echo ? ['nachlesen'] : wechsel ? ['wechsel_du'] : [mik ? 'funkmik' : 'funk', 'haken'], `${kasten(z, i)}<div class="reihe fest">${leserHTML('Satz hören')}${haken('Ich habe gelesen', 'spaeter')}</div><div class="reihe">${mik ? mikKnopf('Vorlesen') : ''}${!i && !frei && saetze.length > 1 ? `<button class="neben rand" id="wechsel">${I.zwei()} Abwechselnd lesen</button>` : ''}</div>`, i > 0 && !wechsel && !echo);
    antippbar(gh); $('#hoer').addEventListener('click', gh); leser(hoere(i));
    const da = () => $('#ok')?.classList.remove('spaeter'); danach(1200, da);
    const treffer = t => satzTreffer(t, alle);
    mikBereit(treffer, (ok, grund) => { // die Erkennung ist nur ein freundlicher Hinweis
      da(); if (!ok) return grund !== 'aus' && sprich('nichtverstanden');
      $$('.funk .w').forEach((e, j) => ok[j] && e.classList.add('gut'));
      const n = $$('.funk .w.gut').length / alle.length; if (n >= .6) { if (n > .9 && !geholfen) art = 'selbst'; pieps(1); sprich('satzgut'); } else { if (art !== 'selbst') art = 'unsicher'; sprich('satzfast'); }
    }, t => treffer(t).every(Boolean));
    let tausch = false; await nurJetzt(new Promise(r => { $('#ok').onclick = () => r(); if ($('#wechsel')) $('#wechsel').onclick = () => { tausch = true; r(); }; }));
    if (tausch) { wechsel = true; await niloLiest(z, i); erledigt(i + 1, { w: 1 }); continue; }
    buche('t', 'funk', `${g.id}.${i}`, geholfen ? 'hilfe' : art, Math.max(1, g.stufe)); erledigt(i + 1);
  }
  if (platzDa() > saetze.length) return; // Frage war schon beantwortet
  if (frei?.wieder) { zaehleText(g); await lob(); return ausklang(); } // Wiederlesen aus der Bibliothek: ohne Prüfung
  const bilder = !!g.bilder.length, antw = bilder ? g.bilder : g.wahl, opt = misch(antw), ids = K ? [g.wahl[0].replace(/-/g, '')] : WOERTER.filter(w => w.bild === g.bilder[0]).map(w => w.id), stelle = saetze.map((z, i) => i).filter(i => ids.some(x => saetze[i].replace(/-/g, '').includes(x)));
  rahmen([bilder ? 'frage' : 'antwort'], `<div class="funk eng ${ohneFarbe()}">${saetze.map(satzHTML).join('')}</div>${satzHTML(g.zeilen.at(-1), saetze.length)}<div class="reihe fest">${leserHTML('Frage hören')}</div>${bilder ? bildWahl(opt) : `<div class="wahl antw" style="--n:${opt.length}">${opt.map(x => `<button class="karte"><span class="wort" lang="de">${x.split('-').map(s => `<span class="sil">${esc(s)}</span>`).join('')}</span></button>`).join('')}</div><button class="neben rand" id="ah">${B.ton()} Antworten hören</button>`}`);
  antippbar(); leser(hoere(saetze.length)); if ($('#ah')) $('#ah').onclick = () => sprich(...opt.map((x, i) => async () => { const e = $$('.antw .karte')[i]; e.classList.add('dran'); const r = await wortTon(x.replace(/-/g, '')); e.classList.remove('dran'); await warte(250); return r; }));
  const zeig = () => stelle.forEach(i => $(`[data-z="${i}"]`).classList.add('treffer'));
  const art = await auswahl(opt.indexOf(antw[0]), { eins: () => tipp('tipp_text'), zwei: () => { zeig(); tipp('schaunach', '', ...stelle.map(hoere)); }, drei: () => { zeig(); tipp('zusammen'); } });
  const neuK = K && !kapStand(K); buche('v', 'funk', g.id, art, Math.max(1, g.stufe)); zaehleText(g, art); erledigt(saetze.length + 1); await lob(); await ausklang(); if (neuK) return kapitelEnde(K);
};

// ---------- Nilos neue Freunde ----------
// Der Name steht zuerst allein da: kein Bild, kein Ton, keine Farbe. So wird wirklich gelesen und nicht geraten.
const freundBild = f => `<img class="freund" src="bild/z/freund-${f.id}.webp" width="300" height="300" alt="${f.name}" draggable="false">`;
async function freundTreff(id) { // id: Dieser Freund kommt gleich in der Geschichte vor
  const f = FREUNDE.find(f => f.id === id && !S.freunde[f.id]) || FREUNDE.find(f => !S.freunde[f.id] && S.einsaetze >= f.ab); if (!f || (schonHeute('freund') && f.id !== id)) return;
  const w = { id: f.name, silben: f.silben, laute: null }, mik = mikAn(); let geholfen = false;
  rahmen(['freund'], `<div id="z">${schlicht(w)}</div><div class="reihe fest"><button class="neben rand" id="silb">${I.hops()} Silben zeigen</button>${haken('Ich habe gelesen')}</div><div class="reihe">${mik ? mikKnopf('Vorlesen') : ''}<button class="neben rand" id="spaet">Später</button></div>`);
  $('#silb').onclick = () => { geholfen = true; $('#z').innerHTML = wortHTML(w); };
  const wie = await nurJetzt(new Promise(r => { $('#ok').onclick = () => r('gelesen'); $('#spaet').onclick = () => r(''); mikBereit(t => gehoert(t, f.name), e => r(e === 'ja' ? 'selbst' : 'unsicher'), t => gehoert(t, f.name) === 'ja'); })); // Kunstwörter versteht die Erkennung schlecht: nie ein Fehler
  if (!wie) return;
  S.freunde[f.id] = { tag: tagText(), art: geholfen ? 'hilfe' : wie }; buche('l', 'freund', f.name, geholfen ? 'hilfe' : wie, 0);
  rahmen([{ t: '', f: () => warte(1) }], `${freundBild(f)}${wortHTML(w)}<div class="reihe fest">${hoerKnopf('Name hören')}${haken('Weiter')}</div>`, true); $('#atext').textContent = 'Ein neuer Freund ist da!'; $('#ansage').onclick = $('#hoer').onclick = () => sprich(() => nurJetzt(spiele('w:' + f.name, f.name)), 'freund_' + f.id);
  Effekt.konfetti(50); await klick('#ok');
}

// ---------- Nilos Geschichten ----------
// Alles, was schon gelesen ist, darf jederzeit noch mal gelesen werden. Ohne Einsatz, ohne Ziel, ohne Uhr.
const gelesene = () => GESCHICHTEN.filter(g => S.funk[g.id]), gelesenZahl = () => gelesene().length + KAPITEL.filter(kapStand).length;
function bibliothek(ort = S.ort) {
  frei = null; const l = gelesene().sort((a, b) => (b.ort === ort) - (a.ort === ort)), da = FREUNDE.filter(f => S.freunde[f.id]);
  const ab = ABENTEUER.filter(abOffen).sort((a, b) => (b.ort === ort) - (a.ort === ort)), n = gelesenZahl();
  seite(['bib'], `<div class="abliste">${ab.map(a => `<button class="karte ab" data-a="${a.id}">${abFertig(a) ? endBild(a) : `<i>${I.buch()}</i>`}<span>${silben(a.titel)}<small>${geschafft(a)} von ${a.kapitel.length} Kapiteln</small></span></button>`).join('')}</div><button class="knopf blau" id="neueg">${I.buch()} Neue Geschichte</button>${da.length ? `<div class="freunde">${da.map(f => `<button data-f="${f.id}">${freundBild(f)}${silben(f.silben.join('-'))}</button>`).join('')}</div>` : ''}${l.length ? `<div class="regal buecher">${l.map(g => `<button class="ware" data-g="${g.id}">${B.pic(g.bilder[0])}${silben(g.zeilen[0])}</button>`).join('')}</div>` : ''}`, { ort, zurueck: () => raum(ort), kopf: `<b>${n} ${n === 1 ? 'Geschichte' : 'Geschichten'}</b>` });
  $$('[data-a]').forEach(e => e.onclick = async () => { await tonAn(); abenteuerSeite(ABENTEUER.find(a => a.id === e.dataset.a), ort); }); $('#neueg').onclick = () => lesestunde(ort); $$('[data-f]').forEach(e => e.onclick = async () => { await tonAn(); sprich('freund_' + e.dataset.f); });
  $$('[data-g]').forEach(e => e.onclick = async () => { await tonAn(); leseArt(GESCHICHTEN.find(g => g.id === e.dataset.g), ort); });
}
// Ein Abenteuer: weiterlesen oder ein gelesenes Kapitel noch einmal. Das Bild gibt es erst, wenn alles gelesen ist.
function abenteuerSeite(a, ort) {
  frei = null; const n = naechstes(a), da = kapitelVon(a).filter(kapStand);
  seite([da.length ? 'bib_kap' : 'ab_' + n.id], `<h2 class="kap">${silben(a.titel)}</h2>${n ? '' : endBild(a)}${n ? `<button class="knopf blau" id="weiterl">${I.buch()} Kapitel ${n.nr} lesen</button>` : ''}${da.length ? `<div class="vorw kapitel">${da.map(k => `<button class="karte" data-k="${k.id}"><b>${k.nr}</b>${silben(k.titel)}</button>`).join('')}</div>` : ''}`, { ort, zurueck: () => bibliothek(ort), kopf: `<b>${da.length} von ${a.kapitel.length}</b>` });
  if (n) $('#weiterl').onclick = () => freiLesen(kapitelText(n).id, ort);
  $$('[data-k]').forEach(e => e.onclick = async () => { await tonAn(); leseArt(kapitelText(KAPITEL.find(k => k.id === e.dataset.k)), ort); });
}
function leseArt(g, ort) {
  const A = [['', 'buch', 'Al-lein le-sen'], ['wechsel', 'zwei', 'Ab-wech-selnd le-sen'], ['echo', 'ohr', 'Ni-lo liest vor, ich le-se nach']];
  seite(['bib_wie'], `${g.kapitel ? kapKopf(g.kapitel) : `<div class="foto">${B.pic(g.bilder[0])}</div>`}<div class="wahl bestimm drei" style="--n:3">${A.map(([, i, t]) => `<button class="karte"><i>${I[i]()}</i>${silben(t)}</button>`).join('')}</div>`, { ort, zurueck: () => g.kapitel ? abenteuerSeite(g.kapitel.a, ort) : bibliothek(ort) });
  $$('.bestimm .karte').forEach((e, i) => e.onclick = () => freiLesen(g.id, ort, A[i][0], true));
}
async function freiLesen(id, ort, modus = '', wieder = false) {
  await tonAn(); frei = { ort, art: 'buch', modus, wieder, plan: [{ t: 'funk', w: [id] }], i: 0 };
  const k = textVon(id)?.kapitel; if (k?.freund && !wieder) await freundTreff(k.freund);
  const mehr = await ue.funk([id]); frei = null; if (mehr === true) return freiLesen(kapitelText(kapitelVon(k.a)[k.nr]).id, ort); Effekt.konfetti(70); if (k) abenteuerSeite(k.a, ort); else bibliothek(ort);
}
// Freiwillig noch eine neue Geschichte lesen, so oft das Kind mag
const lesestunde = ort => freiLesen(naechsterText(ort), ort);
