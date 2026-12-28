'use strict';
// ---------- Lernweg: Laute, genaues Lesen, Befehle, Vorlesen, Probeflug, Lese-Check ----------
// Aufbau nach dem, was in Studien wirkt: Laute und Buchstaben verbinden, Silben und Wörter genau lesen, oft wiederholen, sofort Rückmeldung.

// Welcher Laut ist dran? Der erste, der noch nicht sicher ist. Fach 0 bis 3 in S.g.
const lautFach = g => S.g[g] || 0;
const lautWoerter = g => [...WOERTER, ...LAUTWOERTER].filter(w => w.stufe <= S.stufe && lautStelle(w, g)); // nur Wörter, die das Kind schon lesen kann
const lautGeht = g => lautWoerter(g).length > 1, lautAb = g => [1, 2, 3, 4, 5].find(n => [...WOERTER, ...LAUTWOERTER].filter(w => w.stufe <= n && lautStelle(w, g)).length > 1) || 5;
// Klänge, die man mit dem gesuchten verwechseln kann. Ein Nein-Wort enthält keinen davon, egal wie es geschrieben wird.
const KLANG = { ei: 'aɪ', m: 'm', b: 'b p', ie: 'iː', sch: 'ʃ', n: 'n ŋ', au: 'aʊ', d: 'd t', f: 'f v', eu: 'ɔø', ch: 'x ç', l: 'l', g: 'ɡ k', st: 'ʃ', w: 'v f', k: 'k ɡ', sp: 'ʃ', r: 'r ɾ', p: 'p b', t: 't d', z: 'ts s z', h: 'h', pf: 'f p' };
const klangFrei = (w, g) => w.laute && KLANG[g] && !KLANG[g].split(' ').some(k => w.laute.join('').replace(/ˈ/g, '').includes(k));
const HOERLANG = w => w.silben.length < 4;
// Plan: "Laut|Wort|Art". Art b = Beispiel, j = Laut ist drin, n = nicht drin, l = Buchstaben einsetzen. Er steht im Einsatz und bleibt nach dem Neuladen gleich.
function macheLaut(neu = 4) {
  const alle = Object.keys(LAUTE).filter(lautGeht), g = alle.find(x => lautFach(x) < 2) || [...alle].sort((a, b) => lautFach(a) - lautFach(b) || Math.random() - .5)[0];
  const lesbar = misch(lautWoerter(g)), beispiel = lesbar.find(w => w.bild) || lesbar[0], je = neu > 3 ? 2 : 1, weg = [beispiel.id];
  const ja = misch([...WOERTER, ...LAUTWOERTER].filter(w => HOERLANG(w) && !weg.includes(w.id) && lautStelle(w, g))).slice(0, je); weg.push(...ja.map(w => w.id));
  const nein = misch(WOERTER.filter(w => HOERLANG(w) && w.stufe <= Math.max(3, S.stufe) && klangFrei(w, g) && !w.id.toLowerCase().includes(g))).slice(0, je);
  const hoeren = KLANG[g] && ja.length === nein.length ? misch([...ja.map(w => `${g}|${w.id}|j`), ...nein.map(w => `${g}|${w.id}|n`)]) : [];
  const rest = lesbar.filter(w => !weg.includes(w.id)), setzen = (rest.length ? rest : lesbar).slice(0, hoeren.length ? 1 : neu - 1).map(w => `${g}|${w.id}|l`);
  const plan = [`${g}|${beispiel.id}|b`, ...hoeren, ...setzen], alt = alle.filter(x => x !== g && lautFach(x)); // ein schon bekannter Laut zur Wiederholung
  if (alt.length) { const x = eins(alt); plan.push(`${x}|${eins(lautWoerter(x)).id}|l`); }
  return plan;
}
const lautHTML = (w, g, fuell) => { // Wort mit hervorgehobenem Laut, fuell ersetzt ihn durch eine Lücke
  const [i, p, n] = lautStelle(w, g);
  return `<div class="wort ${w.id.length > 9 ? 'lang' : ''}" lang="de">${w.silben.map((s, j) => `<span class="sil">${j !== i ? esc(s) : `${esc(s.slice(0, p))}<span class="${fuell ? 'luecke breit' : 'laut'}">${fuell || esc(s.slice(p, p + n))}</span>${esc(s.slice(p + n))}`}</span>`).join('')}</div>`;
};
const inGross = (w, g, x) => { const [i, p] = lautStelle(w, g); return !i && !p ? x[0].toUpperCase() + x.slice(1) : x; };
const lautTon = w => sagWort(w);

// Zwei echte Wörter, die dem richtigen ähnlich sehen
const zwillinge = (w, n) => misch(ZWILLINGE[w.id]).slice(0, n).map(s => s.split('-'));
Object.assign(ue, {
  // Laut-Radar: ein Laut wird gezeigt, danach in Wörtern gesucht. Erst mit leichten, dann mit ähnlichen Buchstaben zur Wahl.
  async laut(ids) {
    if (AC) await nurJetzt(ladeText('zwilling'));
    const [ziel, erst] = ids[0].split('|'), e = lautWort(erst); let { richtig = 0, zahl = 0 } = S.mission?.z || {};
    const l = lautKey[ziel] || ziel, allein = lautDa(l) ? [() => sagLaut(l), () => warte(300)] : []; // der einzelne Laut klingt erst, wenn ein Erwachsener ihn geprüft hat
    rahmen(['laut0', ...allein, () => lautTon(e)], `<button class="lautkarte" id="lk" aria-label="Laut anhören"><b>${ziel[0].toUpperCase() + ziel.slice(1)} ${ziel}</b></button>${foto(e)}<div id="z">${lautHTML(e, ziel)}</div><div class="reihe">${hoerKnopf('Wort hören')}${kannLautieren(e) ? '<button class="hoer" id="lt">Laut für Laut</button>' : ''}</div>${haken('Weiter')}`);
    $('#hoer').onclick = () => { $('#z').innerHTML = lautHTML(e, ziel); sprich(() => lautTon(e)); }; $('#lk').onclick = () => sprich(...allein, () => lautTon(e)); if ($('#lt')) $('#lt').onclick = () => sprich(() => lautiere(e, $('#z'))); await klick('#ok');
    for (const [nr, x] of ids.entries()) {
      const [g, id, wie = 'l'] = x.split('|'); if (nr < platzDa() || wie === 'b') continue; const w = lautWort(id); let art;
      if (wie === 'l') { // Laut und Buchstaben verbinden: Was fehlt?
        const schwer = g !== ziel || nr > 1 || lautFach(g) > 0, fremd = schwer ? LAUTE[g] : misch(Object.keys(LAUTE).filter(y => y !== g && y.length === g.length && !LAUTE[g].includes(y) && VOKAL.test(y) === VOKAL.test(g)));
        const falsch = misch([...new Set([...fremd, ...LAUTE[g]])].slice(0, 3)).slice(0, wieviele('l') - 1), opt = misch([g, ...falsch]);
        rahmen(['laut', () => lautTon(w)], `${foto(w)}<div id="z">${lautHTML(w, g, '?')}</div>${hoerKnopf('Wort hören')}<div class="wahl" style="--n:${opt.length}">${opt.map(o => `<button class="karte">${inGross(w, g, o)}</button>`).join('')}</div>`, nr > 1);
        hoerziel = { key: 'w:' + w.id, hilfe: () => { $('#z').innerHTML = lautHTML(w, g); } }; $('#hoer').onclick = () => sprich(() => lautTon(w)); if (nr > 1) sprich(() => lautTon(w));
        art = await auswahl(opt.indexOf(g), { eins: () => tipp('tipp_laut', '', () => lautTon(w)), zwei: () => tipp('laut_h2', '', () => sagLangsam(w)), drei: () => { $('#z').innerHTML = lautHTML(w, g); tipp('zusammen', `In <b>${esc(w.id)}</b> steckt <b>${g}</b>. Tippe darauf.`, () => lautTon(w)); } });
      } else { // Nur hören: Das Wort steht noch nicht da, sonst wäre es eine Leseaufgabe
        const ja = wie === 'j';
        rahmen(['laut_h', () => lautTon(w)], `<div class="lautkarte knapp"><b>${ziel[0].toUpperCase() + ziel.slice(1)} ${ziel}</b><small>wie in ${esc(e.id)}</small></div><div id="z" class="hoerbild">${w.bild ? foto(w) : `<div class="foto ohr">${I.ohr()}</div>`}</div>${hoerKnopf('Wort hören')}<div class="wahl" style="--n:2"><button class="karte">Ja</button><button class="karte">Nein</button></div>`);
        hoerziel = { key: 'w:' + w.id, hilfe: () => { $('#z').innerHTML = ja ? lautHTML(w, g) : schlicht(w); } }; $('#hoer').onclick = () => sprich(() => lautTon(w));
        art = await auswahl(ja ? 0 : 1, { zwei: () => { $('#z').innerHTML = ja ? lautHTML(w, g) : wortHTML(w); tipp('laut_h2', '', () => sagLangsam(w)); } });
      }
      const ohne = art === null ? 'uebersprungen' : technisch() ? 'technik' : '', gut = art === 'selbst'; hoerziel = null;
      if (ohne) buche(wie === 'l' ? 'b' : 'h', 'laut', id, ohne); else if (g === ziel) { zahl++; richtig += gut; } else S.g[g] = Math.max(0, Math.min(3, lautFach(g) + (gut ? 1 : -1)));
      if (!ohne) buche(wie === 'l' ? 'b' : 'h', 'laut', id, art); erledigt(nr + 1, { richtig, zahl });
      $('#z').innerHTML = wie === 'n' ? wortHTML(w) : lautHTML(w, g); await sprich(...(wie === 'j' ? ['laut_ja'] : wie === 'n' ? ['laut_nein'] : []), () => lautTon(w)); await ausklang(500);
    }
    if (platzDa() <= ids.length) { if (zahl) S.g[ziel] = Math.max(0, Math.min(3, lautFach(ziel) + (richtig === zahl ? 2 : richtig >= zahl / 2 ? 1 : 0))); erledigt(ids.length + 1); } await lob(); await ausklang(200);
  },
  // Genau lesen: Ein Wort ist zu hören, drei ähnliche stehen da. Das Bild kommt erst nach der Antwort, sonst könnte man raten.
  async zwilling(ids) {
    if (AC) await nurJetzt(ladeText('zwilling'));
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const w = wort(id), opt = misch([w.silben, ...zwillinge(w, wieviele('l') - 1)]), ok = opt.indexOf(w.silben), sag = () => sagWort(w);
      const stelle = i => { const a = opt[i].join('').toLowerCase(), b = w.id.toLowerCase(); let n = 0; while (n < b.length && a[n] === b[n]) n++; return n; }; // erster Unterschied
      rahmen(['zwilling', sag], `<div id="z" class="hoerbild"></div>${hoerKnopf('Wort hören')}<div class="wahl woerter" style="--n:1">${opt.map(s => `<button class="karte"><span class="wort" lang="de">${s.map(x => `<span class="sil">${esc(x)}</span>`).join('')}</span></button>`).join('')}</div>`, nr > 0);
      hoerziel = { key: 'w:' + w.id, hilfe: () => { $('#z').innerHTML = foto(w); } }; $('#hoer').onclick = () => sprich(sag); if (nr) sprich(sag);
      const bunt = (i, n) => { const e = $$('.karte')[i]; let k = 0; e.querySelectorAll('.sil').forEach((x, j) => { x.innerHTML = [...opt[i][j]].map(c => k++ === n ? `<mark>${esc(c)}</mark>` : esc(c)).join(''); }); };
      const art = await auswahl(ok, {
        eins: i => { const n = stelle(i), k = n === 0 ? 'tipp_anfang' : n >= w.id.length - 1 ? 'tipp_ende' : 'tipp_mitte'; tipp(k, '', sag); },
        zwei: i => { const n = Math.min(stelle(i), w.id.length - 1); opt.forEach((_, j) => bunt(j, n)); tipp('hilf_markiert', n ? `Bei <b>${esc(w.id)}</b> steht an dieser Stelle <b>${esc(w.id[n])}</b>.` : `Schau auf den ersten Buchstaben. Bei <b>${esc(w.id)}</b> steht <b>${esc(w.id[0])}</b>.`, () => sagLangsam(w)); },
        drei: () => tipp('zusammen', '', sag)
      });
      werte(w, 'l', art, 'zwilling'); hoerziel = null; erledigt(nr + 1); $('#z').innerHTML = foto(w); await sprich(sag); if (nr % 2) await lob(); await ausklang(600);
    }
  },
  // Lies und mach: Nur wer liest, weiß, welche Bewegung dran ist.
  async befehl(ids) {
    if (AC) await nurJetzt(ladeText('befehl'));
    for (const [nr, id] of ids.entries()) {
      if (nr < platzDa()) continue; const b = BEFEHLE.find(x => x.id === id) || BEFEHLE[0], w = WOERTER.find(x => x.bild === b.bild); let hilfe = false;
      const hilfeAn = () => { hilfe = true; };
      rahmen(['befehl', 'haken'], `<div class="funk befehl">${textHTML(b.text)}</div>${figur(S.mission?.ort || S.ort, 'jubelt', 'stehend')}<div class="reihe"><button class="hoer" id="hoer">${B.ton()} Vorlesen</button>${haken('Gemacht!', 'spaeter')}</div><button class="neben rand" id="sitz">Im Sitzen</button>`, nr > 0);
      $('#hoer').onclick = () => { hilfeAn(); sprich(() => mitlesen($('.satz'), 'b:' + b.id, b.text)); }; $('#sitz').onclick = () => tipp('sitz');
      antippbar(hilfeAn); danach(5000, () => $('#ok')?.classList.remove('spaeter')); await klick('#ok');
      platzDa(); const opt = misch([w, ...andere(w, wieviele('l') - 1)]);
      rahmen(['waswars'], `<div class="funk befehl" id="z"></div>${bildWahl(opt.map(o => o.bild))}`);
      const zeigB = () => { $('#z').innerHTML = textHTML(b.text); antippbar(); }, vor = () => mitlesen($('#z .satz'), 'b:' + b.id, b.text);
      const art = await auswahl(opt.indexOf(w), { eins: () => { zeigB(); tipp('tipp_text'); }, zwei: () => { zeigB(); tipp('befehl2', '', vor); }, drei: () => { zeigB(); tipp('zusammen', '', vor); } });
      S.funk[b.id] = (S.funk[b.id] || 0) + 1; buche('v', 'befehl', b.id, mitH(art, hilfe), b.stufe); erledigt(nr + 1); await lob(); await ausklang(250);
    }
  },
  // Noch mal lesen: Eine bekannte Geschichte wird ein zweites Mal vorgelesen. Wiederholtes Lesen macht flüssiger.
  async echo([id]) {
    if (platzDa()) return; const g = textVon(id) || GESCHICHTEN[0], saetze = g.zeilen.slice(0, -1); if (AC) await nurJetzt(ladeText(g.ton || g.id));
    const wie = misch([['🦁', 'laut wie ein Lö-we'], ['🐞', 'lei-se wie ein Kä-fer'], ['🤖', 'wie ein Ro-bo-ter'], ['👵', 'wie O-ma']]).slice(0, 3);
    rahmen(['echo'], `<div class="wahl arten" style="--n:3">${wie.map(([b, t]) => `<button class="karte bildk">${B.pic(b)}${silben(t)}</button>`).join('')}</div>`);
    const i = await nurJetzt(new Promise(r => $$('.karte').forEach((e, i) => e.onclick = () => r(i))));
    rahmen(['echo2', 'haken'], `<div class="funk echo ${ohneFarbe(true)}"><b class="art">${B.pic(wie[i][0])} ${silben(wie[i][1])}</b>${saetze.map(z => textHTML(z)).join('')}</div><div class="reihe">${leserHTML('Vorlesen')}${haken('Gelesen', 'spaeter')}</div>`);
    let geholfen = false; const gh = () => { geholfen = true; }; antippbar(gh); $('#hoer').addEventListener('click', gh); leser(...saetze.map((z, j) => () => mitlesen($$('.satz')[j], `f:${g.id}.${j}`, z)));
    danach(1500 + saetze.join(' ').split(' ').length * 450, () => $('#ok')?.classList.remove('spaeter')); await klick('#ok');
    buche('t', 'echo', g.id, geholfen ? 'hilfe' : 'gelesen'); zaehleText(g); S.letzte = (S.letzte || []).filter(x => x !== g.id); erledigt(1); await lob(); await ausklang(250);
  }
});
// "Du bestimmst": zwei Übungen zur Wahl. Danach steht die gewählte fest im Plan.
async function bestimme(m) {
  const s = m.plan[m.i];
  rahmen(['wahl'], `<div class="wahl bestimm" style="--n:2">${s.o.map(x => `<button class="karte"><i>${I[SCHRITT[x.t][0]]()}</i>${silben(SCHRITT[x.t][1])}</button>`).join('')}</div>`);
  const i = await nurJetzt(new Promise(r => $$('.bestimm .karte').forEach((e, i) => e.onclick = () => r(i))));
  Klang.tipp(); m.plan[m.i] = s.o[i]; sichere();
}

// Groß (voll) hat 5 kurze Stationen, kurz 3, mini 1. Jede Größe ist ein ganzer Erfolg.
const UMFANG = { mini: ['Mini', 1], kurz: ['Kurz', 3], voll: ['Groß', 5] };
function macheEinsatz(art, ort = S.ort) {
  const lies = w => !w.eigen, kurz = w => [...w.id].length <= 4 + S.stufeS * 1.4, voll = art === 'voll', nr = S.einsaetze, n = voll ? 4 : art === 'kurz' ? 3 : 2, weg = []; // weg: kein Wort zweimal im Einsatz
  const K = naechstesKapitel(ort), text = K ? kapitelText(K).id : naechsterText(ort), thema = K ? K.ueben.map(x => x.replace(/-/g, '')).filter(id => WOERTER.some(w => w.id === id)) : [];
  // Wörter aus dem nächsten Kapitel kommen zuerst, aber nur, wenn sie zur Stufe und zur Übung passen
  const nimm = (n, f, darf = () => true) => { const vor = thema.filter(id => !weg.includes(id) && wort(id).stufe <= stufeVon(f) && darf(wort(id))).slice(0, n > 2 ? 2 : 1), l = misch([...vor, ...(n > vor.length ? waehle(n - vor.length, f, darf, [...weg, ...vor]) : [])]); weg.push(...l); return l; };
  const befehle = misch(BEFEHLE.filter(b => b.stufe <= S.stufe && (b.leise || S.bewegung !== 'leise'))).sort((a, b) => (S.funk[a.id] || 0) - (S.funk[b.id] || 0) || b.stufe - a.stufe); if (K?.mach) befehle.sort((a, b) => (b.id === K.mach) - (a.id === K.mach));
  const LESEN = { zwilling: () => ({ t: 'zwilling', w: nimm(n, 'l', w => !!ZWILLINGE[w.id]) }), elf: () => ({ t: 'elf', w: nimm(n, 'l', lies) }), loeschen: () => ({ t: 'loeschen', w: nimm(n, 'l', w => lies(w) && hoerbar(w).length > 0) }) };
  const SCHREIBEN = { koenig: () => ({ t: 'koenig', w: nimm(2, 's', w => w.silben.every(s => VOKAL.test(s))) }), bauen: () => ({ t: 'bauen', w: nimm(2, 's', w => w.silben.length > 1) }), diktat: () => ({ t: 'diktat', w: nimm(1, 's', kurz) }), sprung: () => ({ t: 'sprung', w: nimm(1, 'l') }) };
  const zwei = (q, l) => { const vorher = weg.length, neu = [], o = l[nr % l.length].map(k => { const s = q[k](); neu.push(...weg.splice(vorher)); return s; }); weg.push(...neu); return { t: 'wahl', w: [], o }; }; // nur eine von beiden wird gespielt
  const lesen = () => zwei(LESEN, [['zwilling', 'elf'], ['zwilling', 'loeschen'], ['elf', 'loeschen']]);
  const packe = plan => ({ art, ort, ...(K ? { kap: K.id } : {}), plan: plan.map(s => s.t !== 'wahl' ? s : (o => o.length > 1 ? { ...s, o } : o[0])(s.o.filter(x => x.w.length))).filter(s => s && (s.t === 'wahl' || s.w.length)), i: 0, j: 0, nr: S.einsaetze + 1, tag: tagText() }); // Station ohne passende Wörter fällt weg
  if (art === 'mini') return packe([nr % 2 ? { t: 'funk', w: [text] } : lesen()]);
  const plan = [{ t: 'befehl', w: befehle.slice(0, voll ? 2 : 1).map(b => b.id) }];
  if (voll || nr % 2 === 0) plan.push({ t: 'laut', w: macheLaut(voll ? 4 : 3) });
  if (voll || nr % 2) plan.push(lesen());
  if (voll) plan.push(nr % 2 && S.letzte?.length ? { t: 'echo', w: [S.letzte[0]] } : zwei(SCHREIBEN, [['bauen', 'diktat'], ['koenig', 'diktat'], ['sprung', 'bauen'], ['koenig', 'bauen']]));
  plan.push({ t: 'funk', w: [text] });
  return packe(plan);
}

// ---------- Probeflug: Einstufung ----------
// 4 Wörter je Stufe, bei 2 von 4 zwei gleich schwere mehr. Das Ergebnis ist nur ein Hinweis für die Eltern.
// Nur beim allerersten Mal, wenn es noch keinen Lernstand gibt, setzt es die Startstufe. Danach entscheiden die Eltern.
async function probeflug(danach = heim) {
  tonAn(); let stufe = 1, nr = 0; frei = null; const erg = [], neu = !S.log.length && !S.probe, ab = neu ? 1 : Math.max(1, S.stufe - 1); if (!neu) stufe = ab;
  const raus = () => { S.probe = 1; sichere(); danach(); };
  for (let s = ab; s <= 5; s++) {
    let gut = 0, zahl = 0; const vorrat = misch(WOERTER.filter(w => w.stufe === s)).slice(0, 6);
    for (const w of vorrat) {
      if (zahl === 4 && gut !== 2 || zahl - gut > 2 && zahl < 4) break; // klar genug
      const opt = misch([w, ...andereProbe(w)]);
      seite(['probe'], `${schlicht(w)}<div class="wahl probe" style="--n:4">${opt.map(o => `<button class="karte bildk" aria-label="Bild">${B.pic(o.bild)}</button>`).join('')}</div><div class="reihe"><button class="neben rand frage" id="weiss">? Weiß ich nicht</button><button class="neben rand" id="lassen">Überspringen</button></div>`, { stumm: nr++ > 0, zurueck: raus, kopf: `<div class="punkte" role="img" aria-label="Wort ${nr}">${'<i></i>'.repeat(nr)}</div>` });
      const i = await nurJetzt(new Promise(r => { $$('.karte').forEach((e, i) => e.onclick = () => r(i)); $('#weiss').onclick = () => r(-1); $('#lassen').onclick = raus; }));
      Klang.tipp(); zahl++; if (opt[i] === w) gut++;
    }
    erg.push([s, gut, zahl]); if (zahl <= 4 && gut >= 3) { stufe = s; continue; } // 3 oder 4 von 4: Diese Stufe passt, die nächste wird probiert
    stufe = zahl > 4 && gut >= 3 ? s : Math.max(1, s - 1); break; // knapp: hier bleiben. Zu schwer: eine leichter.
  }
  S.probe = 1; S.probeErg = { tag: tagText(), stufe, erg }; if (neu && !S.fest.l) { setzeStufe(stufe); if (!S.fest.s) setzeStufe(Math.max(1, stufe - 1), 's'); } sichere();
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
function elterncheck() { // Wörter und Sätze, die in der App nicht vorkommen
  const st = S.stufe, n = S.echeck.filter(x => x[1] === st).length, { w, s } = ELTERNCHECK[st - 1][n % 3], liste = [...w, s], z = [0, 0, 0]; let i = 0;
  const seiteE = () => {
    zeige(`<section class="eltern check"><div class="oben"><h1>Elterncheck</h1><button class="klein" id="zu">Abbrechen</button></div><p class="leise">${i + 1} von ${liste.length}. Lass dir vorlesen, so langsam wie nötig.</p>${i < w.length ? `<div class="schlicht">${liste[i]}</div>` : `<p class="satz">${liste[i]}</p>`}<div class="tun"><button class="klein" data-e="0">Selbstständig</button><button class="klein hell" data-e="1">Mit Hilfe</button><button class="klein hell" data-e="2">Noch üben</button></div></section>`);
    $('#zu').onclick = elternbereich; $$('[data-e]').forEach(e => e.onclick = () => { z[+e.dataset.e]++; if (++i < liste.length) return seiteE(); S.echeck.push([tagText(), st, ...z]); sichere(); reiter = 'check'; elternbereich(); });
  }; seiteE();
}
function check() {
  const l = S.check, a = l[0], z = l.at(-1), wochen = l.length > 1 ? Math.round(tageSeit(a[0]) / 7 - tageSeit(z[0]) / 7) : 0, besser = l.length > 1 && (z[1] >= a[1] + 2 || (z[1] >= a[1] && z[3] <= a[3] * .8) || (a[1] > 12 && z[1] > 12));
  $('#r').innerHTML = `<h2>Elterncheck, etwa 2 Minuten</h2><p>5 neue Wörter und ein bis zwei kurze Sätze der eingestellten Stufe. Ohne Uhr. Du tippst an, wie es ging. Keine Note, kein Test, keine Diagnose.</p><div class="tun"><button class="klein" id="ec">Elterncheck starten</button></div>${S.echeck.length ? S.echeck.slice(-5).reverse().map(([d, st, a, b, c]) => `<p>${d.split('-').reverse().slice(0, 2).join('.')}., Stufe ${st}: ${a} selbstständig, ${b} mit Hilfe, ${c} noch üben</p>`).join('') : ''}<h2>Lese-Check, alle zwei Wochen</h2><p>Alle zwei Wochen 15 Wörter vorlesen lassen. Die Wörter kommen in der App sonst nicht vor. So siehst du, ob das Lesen selbst besser wird und nicht nur das Spielen.</p><div class="tun"><button class="klein" id="cl">${l.length ? 'Nächsten Lese-Check starten' : 'Ersten Lese-Check starten'}</button></div><p class="leise">${!l.length ? 'Mach den ersten am besten in den nächsten Tagen. Er ist der Startwert.' : checkFaellig() ? 'Der nächste Check ist dran.' : `Der nächste ist in ${14 - tageSeit(z[0])} Tagen dran.`}</p>
${l.length ? `<h2>Richtig gelesene Wörter</h2>${l.slice(-8).map(([d, g, n, s]) => balken(d.split('-').reverse().slice(0, 2).join('.') + '.', g, n) + `<em>${g} von ${n}, ${s} Sek.</em></div>`).join('')}${l.length < 3 ? '<p class="leise">Ein einzelner Wert schwankt. Ab drei Checks sieht man eine Richtung.</p>' : wochen >= 8 && !besser ? `<p class="merkzettel"><b>Seit ${wochen} Wochen ist kein klarer Fortschritt zu sehen.</b> Dann reicht das Üben zu Hause nicht aus. Sprich mit der Schule, der Kinderärztin oder dem Kinderarzt und einer Lerntherapie. Nimm diese Zahlen mit.</p>` : besser ? '<p class="leise">Die Richtung stimmt.</p>' : ''}` : ''}
<h2>Wichtig</h2><p>Die App ersetzt keine Lerntherapie. Hat dein Kind eine LRS und in der dritten Klasse noch große Mühe mit einfachen Wörtern, dann warte den Check nicht ab. Kümmere dich gleich um eine Förderung bei Fachleuten. Die App passt gut dazu, als kurze tägliche Übung.</p><p>Der Check ist kein Test wie in der Schule oder Praxis und stellt nichts fest.</p>
<h2>So hilft die App am meisten</h2><ul class="tipps"><li>Lieber jeden Tag 8 bis 10 Minuten als einmal lang. An schlechten Tagen den kurzen Einsatz wählen.</li><li>Immer zur gleichen Zeit, zum Beispiel nach dem Toben. Nicht ans Ende der Hausaufgaben.</li><li><b>Setz dich dazu.</b> Das ist der wichtigste Punkt: Üben mit Begleitung hat in Studien geholfen, Üben allein am Computer nicht nachweisbar. Lass dir vorlesen, die App hört nicht so gut zu wie du.</li><li>Lest abwechselnd: du einen Satz, dein Kind einen Satz.</li><li>Stockt es, warte kurz. Dann lies das Wort vor und lies weiter mit.</li><li>In den Ferien und an Krankheitstagen ist Pause erlaubt.</li><li>Lob das Dranbleiben und das genaue Hinsehen, nicht nur das Ergebnis.</li><li>Sag den Laut, nicht den Namen des Buchstabens: „mmm“ statt „em“, „sch“ statt „es-ce-ha“.</li><li>Hör auf, solange es noch Spaß macht. Pause und Weitermachen gehen jederzeit.</li></ul>
<h2>Probeflug</h2><p>Der Probeflug zeigt mit wenigen Wörtern, welche Lesestufe passt. Er ist freiwillig und lässt sich jederzeit überspringen. Das Ergebnis ist nur ein Hinweis, die Stufe änderst du selbst.</p>${S.probeErg ? `<p class="merkzettel">Zuletzt am ${S.probeErg.tag.split('-').reverse().join('.')}: ${S.probeErg.erg.map(([s, g, n]) => `Stufe ${s}: ${g} von ${n}`).join(', ')}. Passend wirkt <b>Stufe ${S.probeErg.stufe}</b>. Eingestellt ist Stufe ${S.stufe}.</p>` : ''}<div class="tun"><button class="klein hell" id="pf">Probeflug starten</button>${S.probeErg && S.probeErg.stufe !== S.stufe ? `<button class="klein" id="pu">Stufe ${S.probeErg.stufe} übernehmen</button>` : ''}</div>`;
  $('#ec').onclick = elterncheck; if ($('#pu')) $('#pu').onclick = () => { setzeStufe(S.probeErg.stufe); elternbereich(); };
  $('#cl').onclick = leseCheck; $('#pf').onclick = () => probeflug();
}
