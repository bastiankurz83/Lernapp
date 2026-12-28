'use strict';
// ---------- Die Abenteuerzentrale ----------
// Hauptmenü (Platz mit vier Häusern), die vier Räume, Bauen und die Bewegungen der gebauten Teile.
const ding = id => DINGE.find(d => d.id === id);
const hat = id => S.bau.includes(id);
const vonOrt = o => DINGE.filter(d => d.ort === o);
const offen = () => Math.max(0, Math.min(S.einsaetze, DINGE.length) - S.bau.length);
const silben = (t, k = '') => `<span class="silb ${k}" lang="de">${t.split(' ').map(w => w.split('-').map((s, i) => `<i class="${i % 2 ? 'b' : 'a'}">${esc(s)}</i>`).join('')).join(' ')}</span>`;
// Spätere Stufen ersetzen frühere: Nur die höchste wird gezeigt
const ERSETZT = { robo2: ['robo1'], robo3: ['robo1', 'robo2'], schiff2: ['schiff1'], schiff3: ['schiff1', 'schiff2'] };
const zuSehen = (o, bau = S.bau) => { const w = bau.filter(i => ding(i)?.ort === o); return w.filter(i => !w.some(j => ERSETZT[j]?.includes(i))); };
const FEST = { wache: ['tor'], arena: ['ball'], labor: [], hangar: [] }; // immer da
const inhalt = (o, bau) => [...FEST[o], ...zuSehen(o, bau)];
const stufeOrt = o => { const n = S.bau.filter(i => ding(i)?.ort === o).length; return n >= 4 ? 2 : n >= 2 ? 1 : 0; };
const FARBEN = { gelb: '#ffc21a', rot: '#ff5340', blau: '#3aa0ff', gruen: '#3ddc84', lila: '#b07cff' };
const NAMEN = ['Ni-los Zen-tra-le', 'Zen-tra-le Blitz', 'Zen-tra-le Dra-che', 'Zen-tra-le Ko-met', 'Ge-hei-me Zen-tra-le'];
const nameZ = () => S.name || 'Nilos Zentrale';
const kleide = o => { const b = document.body.dataset; b.ort = o || 'platz'; b.fokus = S.fokus ? 'an' : ''; b.schrift = S.schrift; b.groesse = S.groesse; b.zeile = S.zeile; b.farben = S.farben; b.boegen = S.boegen ? '' : 'aus'; document.documentElement.style.setProperty('--akzent', FARBEN[S.farbe] || FARBEN.gelb); };
const hoch = () => innerWidth / innerHeight < 1;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// Sprechblase: kurzer Text zum Mitlesen, dazu Nilos Stimme
let blasenUhr = 0;
// Nilo plaudert, aber er nervt nicht: Jeder Spruch kommt erst wieder, wenn alle anderen dran waren.
// Von selbst spricht er nur beim ersten Besuch am Tag. Kommentare zu Geräten kommen einmal am Tag.
const schonHeute = k => { const t = tagText(); if (S.plauderTag !== t) { S.plauderTag = t; S.plauder = []; } if (S.plauder.includes(k)) return true; S.plauder.push(k); sichere(); return false; };
function spruch(ort) {
  const alle = Object.keys(SAETZE).filter(k => new RegExp(`^${ort === 'gruss' ? 'g_' : 'n_' + ort}\\d+$`).test(k)); let neu = alle.filter(k => !S.gesagt.includes(k));
  if (!neu.length) { const zuletzt = S.gesagt.filter(k => alle.includes(k)).slice(-3); S.gesagt = S.gesagt.filter(k => !alle.includes(k)).concat(zuletzt); neu = alle.filter(k => !zuletzt.includes(k)); }
  const k = eins(neu); S.gesagt.push(k); sichere(); return k;
}
const vonSelbst = ort => { if (S.plaudern !== 'aus' && !S.fokus && !schonHeute('von_' + ort)) return sage(spruch(ort)); };
function sage(k, tut, dauer = 0, rang = PLAUDERN) { // rang: Ansagen sind wichtiger als Sprüche
  const b = $('.blase'); if (!b) return;
  if (/^i_/.test(k) && !/^i_(schiff|teil)$/.test(k) && (S.plaudern === 'aus' || schonHeute(k))) { if (tut) tue($('.nfigur'), tut); return; } b.querySelector('span').textContent = SAETZE[k]; b.classList.add('da'); clearTimeout(blasenUhr);
  b.onclick = () => { tonAn().then(() => sprich(k)); }; if (tut) tue($('.nfigur'), tut);
  blasenUhr = setTimeout(() => b.classList.remove('da'), dauer || 3500 + SAETZE[k].length * 95);
  return sprichAls(rang, k);
}
const blase = '<button class="blase" aria-live="polite"><span></span><i>' + B.ton() + '</i></button>';

// ---------- Der Platz (Startbild) ----------
function heim(o = {}) {
  frei = null;
  if (neueFassung) { let schon = 0; try { schon = +sessionStorage.getItem('neu') || 0; sessionStorage.setItem('neu', Date.now()); } catch { /* egal */ } neueFassung = false; if (Date.now() - schon > 60000) return location.reload(); } // höchstens einmal je Minute
  const name = hoch() ? 'platz_h' : 'platz_b', M = WELT[name], heute = !!S.tage[tagText()], gemacht = S.tage[tagText()]?.n || (heute ? 1 : 0), mehr = heute && !S.mission && (S.nochmal || gemacht < S.proTag), fertig = heute && !S.mission && !mehr, n = offen(), weiter = S.mission;
  kleide(); zeige(`<section class="wache vorplatz"><div class="szene"></div><header class="kopf"><button class="schild" id="name" aria-label="Name und Farbe der Zentrale ändern"><h1>${esc(nameZ())}</h1><small>${rang()}</small></button><span class="oben"><button class="neben dezent" id="eltern">Eltern</button><button class="pille" id="laden" aria-label="${S.marken} Marken. Belohnungen ansehen">${B.marke()}<span>${S.marken}</span></button></span></header>
<div class="woche" role="img" aria-label="Diese Woche">${wochentage().map(([n, t]) => `<span class="${S.tage[t] ? 'da' : ''} ${t === tagText() ? 'heute' : ''}">${n}${S.tage[t] ? B.stern(1) : ''}</span>`).join('')}</div>
${Object.keys(ORTE).map(o => { const v = vonOrt(o); return `<button class="ziel" data-o="${o}" aria-label="${ORTE[o].replace(/-/g, '')}, ${v.filter(d => hat(d.id)).length} von ${v.length} gebaut"><b class="lichter">${v.map(d => `<i class="${hat(d.id) ? 'an' : ''}"></i>`).join('')}</b></button>`; }).join('')}
${figur('wache', 'winkt', 'tipp frei')}${blase}
<div class="tat"><div class="reihe">${fertig ? `<span class="alarm fertig">${B.haken()} Geschafft!</span>` : `<button class="alarm" id="los">${weiter && (weiter.i || weiter.j) ? 'Weiter!' : mehr ? 'Noch einer!' : 'Einsatz!'}</button>`}${weiter ? '<button class="neben" id="neustart">Neu</button>' : ''}${n ? `<button class="neben bau" id="bau">${I.bau()} Bauen<em>${n}</em></button>` : ''}${heute && !S.mission && S.spielOffen ? `<button class="neben" id="spiel">${I.ball()} Spielen</button>` : ''}<button class="neben" id="lohn">${I.geschenk()} Belohnung</button></div></div></section>`);
  const an = Object.keys(ORTE).flatMap(k => Array.from({ length: stufeOrt(k) }, (_, i) => k + (i + 1))), l = lauf;
  Buehne.zeige($('.szene'), name, an, { von: o.von, kamera: { x: .5, y: innerHeight < 480 ? .36 : .5, z: 1 } }).then(ok => {
    if (!ok || l !== lauf) return; const [nx, ny] = M.ort.nilo, F = rgb(FARBEN[S.farbe] || FARBEN.gelb), P = (k, dx, dy, x) => ({ x: M.ort[k][0] + dx, y: M.ort[k][1] + dy, ...x });
    Buehne.lampe(0, { x: nx, y: ny + 90, r: .16, farbe: F, s: .55, art: 'puls' }); Buehne.lampe(1, P('labor', 0, 0, { r: .1, farbe: [1, .55, .15], s: .5, art: 'puls' })); Buehne.lampe(2, P('hangar', 0, 0, { r: .1, farbe: [.1, .7, 1], s: .5, art: 'puls' }));
    if (hat('leiter')) Buehne.lampe(3, P('wache', -40, 0, { r: .07, farbe: [.1, .3, 1], s: .9, art: 'blau' })); if (hat('flut')) Buehne.lampe(4, P('arena', 0, -30, { r: .14, farbe: [.8, 1, .85], s: .45 }));
  });
  const gr = hoch() ? { ziel: [330, 290], nilo: 400, dy: 24 } : { ziel: [330, 260], nilo: 330, dy: 34 };
  $$('.ziel').forEach(e => { const [x, y] = M.ort[e.dataset.o]; Buehne.hefte(e, x, y, (e, a, b, m) => { const w = gr.ziel[0] * m, h = gr.ziel[1] * m; e.style.cssText = `width:${w}px;height:${h}px;transform:translate(${a - w / 2}px,${b - h * .62}px)`; }); });
  Buehne.hefte($('.nfigur'), M.ort.nilo[0], M.ort.nilo[1], (e, a, b, m) => { const h = gr.nilo * m; e.style.cssText += `;height:${h}px;width:${h * .75}px;transform:translate(${a - h * .375}px,${b - h * .93 + (gr.dy + 70) * m}px)`; });
  Buehne.hefte($('.blase'), M.ort.nilo[0], M.ort.nilo[1], (e, a, b, m) => { const h = gr.nilo * m; e.style.setProperty('--x', a + 'px'); e.style.bottom = `${e.parentElement.clientHeight - (b - h * .78 + gr.dy * m)}px`; });
  let ortWahl = null; const rein = async (k, fn) => { const e = M.ort[k]; if ($('.vorplatz').classList.contains('weg')) return; $('.vorplatz').classList.add('weg'); schweig(); Klang.fahrt(); Buehne.fahre({ x: e[0] / M.b, y: 1 - e[1] / M.h, z: 2.6 }, .075); await warte(ruhig.matches ? 80 : 620); fn(); };
  $$('.ziel').forEach(e => e.onclick = () => { tonAn(); const k = e.dataset.o; if (ortWahl) return rein(k, () => briefing(k)); rein(k, () => raum(k)); });
  const wohin = () => { ortWahl = true; $('.vorplatz').classList.add('wahlort'); sage('z_wohin', 'denkt', 30000, AUFGABE); Klang.piep(); };
  if ($('#los')) $('#los').onclick = () => { tonAn(); mikErst(() => { if (!$('.vorplatz')) { heim(); } if (!S.begruesst) return hallo(); if (S.mission) return alarm(() => einsatz()); wohin(); }); };
  if ($('#neustart')) $('#neustart').onclick = async () => { await tonAn(); neuFragen(); };
  if ($('#bau')) $('#bau').onclick = () => { tonAn(); bauWahl(); };
  if ($('#spiel')) $('#spiel').onclick = async () => { await tonAn(); spielwahl(); };
  $('#lohn').onclick = $('#laden').onclick = async () => { await tonAn(); laden(); }; $('#eltern').onclick = () => elternTor(elternbereich); $('#name').onclick = async () => { await tonAn(); taufe(); };
  $('.nfigur').onclick = async () => { await tonAn(); Klang.tipp(); sage(ortWahl ? 'z_wohin' : spruch('platz'), '', 0, AUFGABE); }; // angetippt: darf Laufendes ersetzen
  if (o.wohin) wohin(); else warte(700).then(() => {
    if (!S.einsaetze) return sage('z_los', '', 0, LOB);
    if (S.bau.length === DINGE.length && !schonHeute('alles')) return sage('z_alles');
    if (mehr && !schonHeute('mehr' + gemacht)) return sage(gemacht > 1 ? 'z_mehr2' : 'z_mehr'); // Angebot, kein Drängen
    if (fertig && !schonHeute('fertig')) return sage('fertigheute');
    vonSelbst('gruss');
  });
}
// Einen angefangenen Einsatz nur nach Rückfrage tauschen. Die Marke zur Halbzeit gibt es dabei kein zweites Mal.
function neuFragen() {
  const m = S.mission; if (!m) return heim();
  seite(['neustart'], `${einsatzkarte(m, 'zwischen')}${haken('Weitermachen')}<button class="neben rand" id="neu">Neuen Einsatz anfangen</button>`, { ort: m.ort });
  $('#ok').onclick = () => einsatz(); $('#neu').onclick = () => { S.halb = m.halb ? 1 : 0; S.mission = null; sichere(); heim({ wohin: true }); };
}
let warHoch = hoch(); addEventListener('resize', () => { if (hoch() !== warHoch) { warHoch = hoch(); if ($('.vorplatz')) heim(); } });

function taufe() { // Name und Farbe
  kleide(); seite([{ t: 'Wie heißt deine Zentrale?', f: () => nurJetzt(vorlesen('Wie heißt deine Zentrale?')) }], `<div class="wahl namen" style="--n:1">${NAMEN.map(n => `<button class="karte ${n.replace(/-/g, '') === nameZ() ? 'ok' : ''}" data-n="${n.replace(/-/g, '')}">${silben(n)}</button>`).join('')}</div><label class="eigen">Eigener Name<input id="en" maxlength="22" value="${esc(S.name && !NAMEN.some(n => n.replace(/-/g, '') === S.name) ? S.name : '')}" autocomplete="off"></label><div class="farben" role="group" aria-label="Farbe">${Object.entries(FARBEN).map(([k, f]) => `<button data-f="${k}" style="--f:${f}" aria-label="${k === 'gruen' ? 'grün' : k}" aria-pressed="${k === (S.farbe || 'gelb')}"></button>`).join('')}</div>${haken('Fertig')}`, { stumm: true });
  $$('[data-n]').forEach(e => e.onclick = () => { S.name = e.dataset.n; $('#en').value = ''; sichere(); Klang.tipp(); $$('[data-n]').forEach(x => x.classList.toggle('ok', x === e)); });
  $('#en').oninput = e => { S.name = e.target.value.trim(); sichere(); $$('[data-n]').forEach(x => x.classList.remove('ok')); };
  $$('[data-f]').forEach(e => e.onclick = () => { S.farbe = e.dataset.f; sichere(); kleide(); Klang.licht(); $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === e)); });
  $('#ok').onclick = () => heim();
}

// ---------- Einsatzbesprechung ----------
const SCHRITT = { befehl: ['lauf', 'Lies und mach'], laut: ['ohr', 'Laut-ra-dar'], zwilling: ['lupe', 'Ge-nau le-sen'], echo: ['buch', 'Noch mal le-sen'], wahl: ['zwei', 'Du be-stimmst'], sprung: ['hops', 'Sil-ben hüp-fen'], loeschen: ['tropfen', 'Feu-er lö-schen'], koenig: ['krone', 'Kö-nig fin-den'], bauen: ['bau', 'Wort bau-en'], diktat: ['stift', 'Lauf-dik-tat'], funk: ['funk', 'Funk-spruch le-sen'], elf: ['ball', 'Elf-me-ter'] };
const kapZeile = m => { const k = KAPITEL.find(k => k.id === m.kap); return k ? `<p class="kapzeile"><b>${m.plan.some(s => s.t === 'funk') ? '' : 'Üben für '}Kapitel ${k.nr}</b> ${silben(k.titel)}</p>` : ''; };
const einsatzkarte = (m, k = '') => `<div class="ekarte ${k}"><header><b>Einsatz ${m.nr ?? S.einsaetze + 1}</b><span>${silben(ORTE[m.ort])}</span></header>${kapZeile(m)}<ol>${m.plan.map((s, i) => `<li style="--i:${i}" class="${i < m.i ? 'erledigt' : ''}"><i>${I[SCHRITT[s.t][0]]()}</i>${silben(SCHRITT[s.t][1])}<em>${B.haken()}</em></li>`).join('')}</ol>${k ? '<strong class="stempel">Geschafft</strong>' : ''}</div>`;
function briefing(ort) {
  let art = UMFANG[S.umfang] ? S.umfang : 'voll'; const plaene = Object.fromEntries(Object.keys(UMFANG).map(k => [k, macheEinsatz(k, ort)]));
  kleide(ort); zeige(`<section class="raum besprechung"><div class="szene"></div><div class="rkopf"><button class="rund" id="heim" aria-label="Zurück">${B.haus()}</button><h1>Einsatzbesprechung</h1><button class="rund" id="ansage" aria-label="Vorlesen">${B.ton()}</button></div><div class="tisch">${figur(ort, 'winkt')}<div class="karten">${einsatzkarte(plaene[art])}<div class="umfang" role="group" aria-label="Wie groß soll der Einsatz sein?">${Object.entries(UMFANG).map(([k, [n, z]]) => `<button class="neben" id="${k}" aria-pressed="${k === art}">${n}<small>${z} ${z > 1 ? 'Aufgaben' : 'Aufgabe'}</small></button>`).join('')}</div><button class="alarm" id="los">Los!</button></div></div></section>`);
  Buehne.zeige($('.szene'), ort, inhalt(ort), { von: { z: 1.05, x: .5, y: .5 }, kamera: { z: 1.35, x: .5, y: .45 } }); $('#heim').onclick = () => heim();
  const worum = plaene.voll.kap ? 'ab_' + plaene.voll.kap : 'm_' + ort; $('#ansage').onclick = () => sprich(worum); sprich(worum);
  Object.keys(UMFANG).forEach(k => $('#' + k).onclick = () => { art = k; Object.keys(UMFANG).forEach(x => $('#' + x).setAttribute('aria-pressed', x === k)); $('.ekarte').outerHTML = einsatzkarte(plaene[k]); Klang.tipp(); sprich({ mini: 'mini', kurz: 'kurz', voll: 'gross' }[k]); });
  $('#los').onclick = () => { S.mission = plaene[art]; if (S.halb) { S.mission.halb = 1; S.halb = 0; } S.nochmal = false; S.ort = ort; sichere(); alarm(() => einsatz()); };
}

// ---------- Bauen ----------
function angebot(ort) { // zwei Teile zur Wahl: eins vom Ort des Einsatzes, eins von woanders
  const geht = DINGE.filter(d => !hat(d.id) && (!d.nach || hat(d.nach))), a = geht.find(d => d.ort === ort) || geht[0]; if (!a) return [];
  const rest = geht.filter(d => d !== a), wenig = o => S.bau.filter(i => ding(i)?.ort === o).length, fremd = rest.filter(d => d.ort !== a.ort).sort((x, y) => wenig(x.ort) - wenig(y.ort));
  return [a, fremd.length ? eins(fremd.filter(d => wenig(d.ort) === wenig(fremd[0].ort)).filter((d, i, l) => l.findIndex(x => x.ort === d.ort) === i)) : rest[0]].filter(Boolean);
}
function bauWahl(ort = S.ort || 'wache', nachEinsatz) {
  const l = angebot(ort); if (!l.length || !offen()) return nachEinsatz ? spielwahl() : heim();
  kleide(ort); let da = null;
  seite([l.length < 2 ? 'z_nureins' : nachEinsatz ? 'z_neuteil' : 'z_teile'], `<div class="wahl plaene" style="--n:${l.length}">${l.map((d, i) => `<button class="plan" data-i="${i}" data-ort="${d.ort}"><img src="bild/z/k-${d.id}.webp" alt="" draggable="false">${silben(d.name)}<small>${silben(ORTE[d.ort])}</small></button>`).join('')}</div>${haken('Bauen', 'spaeter')}`, { ort });
  $$('.plan').forEach(e => e.onclick = () => { da = l[e.dataset.i]; $$('.plan').forEach(x => x.classList.toggle('ok', x === e)); $('#ok').classList.remove('spaeter'); Klang.tipp(); sprich('d_' + da.id); });
  $('#ok').onclick = () => { if (!da) return; S.bau.push(da.id); S.ort = da.ort; sichere(); raum(da.ort, { neu: da.id, nachEinsatz }); };
}

// ---------- Ein Raum ----------
// Tippflächen in Anteilen des Teils [links, oben, rechts, unten]; WAGEN und TORNETZ gehören zum leeren Raum.
const FLAECHE = { leiter: [.15, .1, .98, .95], tor: [.08, .05, .92, .62], flut: [0, 0, .16, .3], fans: [.18, .12, .82, .7], tunnel: [.12, .1, .95, .95], schiff3: [.12, .15, .88, .8], schiff1: [.1, .1, .9, .9], schiff2: [.1, .1, .9, .9], robo3: [.2, .05, .95, .95] };
const EXTRA = { wache: { wagen: [225, 470, 390, 320] }, arena: { netz: [530, 510, 545, 240], flut2: [1330, 95, 180, 200] }, labor: {}, hangar: {} };
const kasten = (o, id) => { if (EXTRA[o][id]) return EXTRA[o][id]; const [x, y, w, h] = WELT[o].teile[id], f = FLAECHE[id] || [.12, .06, .88, .96]; return [x + w * f[0], y + h * f[1], w * (f[2] - f[0]), h * (f[3] - f[1])]; };
const reihe = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a), hinUndHer = n => [...reihe(n), ...reihe(n).reverse()];
const stelleIn = (o, x, y) => { const [a, b, m] = Buehne.punkt(x, y), r = $('.szene').getBoundingClientRect(); return [a + r.left, b + r.top, m]; };
const teilOrt = (o, id, fx, fy) => { const [x, y, w, h] = WELT[o].teile[id]; return stelleIn(o, x + w * fx, y + h * fy); };
let zustand = {};
// Von allein lebendig: läuft leise im Hintergrund, bis etwas angetippt wird
const LEBEN = {
  drohne: () => [reihe(8), 70], fans: () => [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7], 130], tunnel: () => [reihe(6), 160], gears: () => [reihe(8), 150], holo: () => [reihe(12), 260], pflanze: () => [[...Array(26).fill(0), ...reihe(8), 0], 110],
  robot: () => [[...Array(30).fill(0), ...reihe(8), 0, 0], 130], robo3: () => [[...Array(34).fill(0), 1, 2, 1, 0], 140], pokal: () => [reihe(12), 330], trikot: () => [reihe(12), 330], schiff3: () => [[...Array(12).fill(0), 0], 300]
};
const lebe = id => { if (Buehne.beschaeftigt(id) || ruhig.matches || !LEBEN[id]) return; const [f, ms] = LEBEN[id](); Buehne.spiel(id, f, ms, Infinity); };
const DREHBAR = { pokal: 12, trikot: 12, holo: 12 };
const TAT = {
  async tor() { const auf = !zustand.tor; zustand.tor = auf; Klang.tor(); await Buehne.spiel('tor', auf ? reihe(9) : reihe(9).reverse(), 130); },
  async wagen() { Klang.sirene(); [[417, 522], [578, 522]].forEach(([x, y], i) => Buehne.lampe(i, { x, y, r: .13, farbe: [.1, .35, 1], s: 1.5, art: 'blau' })); Klang.motor(); await warte(3600); Buehne.lampe(0, null); Buehne.lampe(1, null); },
  async leiter() { const auf = !zustand.leiter; zustand.leiter = auf; Klang.surr(); Buehne.lampe(2, { x: 1062, y: 522, r: .1, farbe: [.1, .35, 1], s: 1.3, art: 'blau' }); Buehne.lampe(3, { x: 1225, y: 522, r: .1, farbe: [.1, .35, 1], s: 1.3, art: 'blau' }); await Buehne.spiel('leiter', auf ? reihe(7) : reihe(7).reverse(), 170); if (auf) sage('i_leiter', 'jubelt'); await warte(900); Buehne.lampe(2, null); Buehne.lampe(3, null); },
  async leitstelle() { Klang.piep(); const [x, y, w, h] = WELT.wache.teile.leitstelle; Buehne.lampe(4, { x: x + w * .45, y: y + h * .3, r: .16, farbe: [.2, .9, 1], s: .8, art: 'puls' }); await sage('i_leitstelle', 'denkt'); Buehne.lampe(4, null); },
  async robot() { Klang.motor(); await Buehne.spiel('robot', reihe(8), 110); const [x, y, m] = teilOrt('wache', 'robot', .4, .2); Klang.wasser(); Effekt.wasser(x, y - 150 * m); await warte(700); },
  async drohne() { Klang.surr(); sage('i_drohne'); await Buehne.spiel('drohne', reihe(8), 32, 7); },
  async spind() { Klang.klack(); sage('i_spind', 'jubelt'); await warte(600); },
  async ball() { return schuss(); }, async netz(e) { return schuss(e); },
  async flut() { zustand.flut = !zustand.flut; Klang.licht(); Buehne.setze('flut', zustand.flut ? 1 : 0); if (zustand.flut) Buehne.blitz(.25); await warte(350); }, flut2: () => TAT.flut(),
  async fans() { Klang.jubel(); sage('i_fans', 'jubelt'); await Buehne.spiel('fans', reihe(8), 85, 4); },
  async tafel() { zustand.seite = (zustand.seite || 0) + 1; Buehne.male('tafel'); Klang.piep(); await warte(300); },
  async tunnel() { Klang.pfiff(); await Buehne.spiel('tunnel', reihe(6), 60, 6); },
  pokal: () => dreh('pokal'), trikot: () => dreh('trikot'),
  async gears() { Klang.raeder(); sage('i_gears', 'denkt'); await Buehne.spiel('gears', reihe(8), 45, 9); },
  async kugel() { sage('i_kugel'); await Buehne.spiel('kugel', reihe(16), 200, 1, (f, i) => Klang.klack(i)); Klang.ding(); const [x, y, w] = WELT.labor.teile.kugel; Buehne.lampe(0, { x: x + w * .72, y: y + 150, r: .13, farbe: [1, .75, .3], s: 1.2 }); await warte(1700); Buehne.lampe(0, null); Buehne.setze('kugel', 0); },
  async schaum() { Klang.blubb(); await Buehne.spiel('schaum', reihe(10), 150); sage('i_schaum', 'jubelt'); await warte(2600); await Buehne.spiel('schaum', reihe(10).reverse(), 60); },
  async spule() { Klang.zap(); const [x, y, m] = teilOrt('labor', 'spule', .42, .17); Effekt.blitze(x, y, x - 330 * m, y - 60 * m, m); Effekt.blitze(x, y, x + 200 * m, y - 210 * m, m); const [a, b, w, h] = WELT.labor.teile.spule; Buehne.lampe(1, { x: a + w * .42, y: b + h * .17, r: .3, farbe: [.4, .6, 1], s: 1.3, art: 'puls' }); await warte(1250); Buehne.lampe(1, null); sage('i_spule', 'denkt'); },
  async kanone() { Klang.wumms(); const [x, y, m] = teilOrt('labor', 'kanone', .5, .12); Buehne.blitz(.18); Effekt.socken(x, y, 1, Math.max(.7, m * 1.3)); sage('i_kanone', 'jubelt'); await Buehne.spiel('kanone', [...reihe(6), 0], 75); },
  async robo1() { Klang.klack(); await sage('i_teil', 'denkt'); }, robo2: () => TAT.robo1(),
  async robo3() { Klang.tanz(); sage('i_robo', 'jubelt'); await Buehne.spiel('robo3', reihe(12), 95, 2); Buehne.setze('robo3', 0); },
  async schiff1() { Klang.klack(); await sage('i_teil', 'denkt'); }, schiff2: () => TAT.schiff1(),
  async schiff3() { sage('i_schiff'); await warte(2300); Klang.triebwerk(); Buehne.setze('schiff3', 1); for (const f of [.27, .73]) { const [x, y, m] = teilOrt('hangar', 'schiff3', f, .72); Effekt.schub(x, y, m * 1.2); } Buehne.blitz(.3); await warte(500); await Buehne.spiel('schiff3', reihe(8, 2), 120, 4); Buehne.setze('schiff3', 0); tue($('.nfigur'), 'jubelt'); },
  async pflanze() { Klang.schnapp(); sage('i_pflanze'); await Buehne.spiel('pflanze', reihe(8), 75, 2); },
  holo: () => { Klang.holo(); sage('i_holo', 'denkt'); return dreh('holo'); },
  async socken() { Klang.piep(); await Buehne.spiel('socken', reihe(8), 110); Klang.plumps(); const [x, y, m] = teilOrt('hangar', 'socken', .5, .75); Effekt.socken(x, y, -1, Math.max(.45, m * .7)); S.socken = (S.socken || 0) + 1; sichere(); await warte(500); sage('i_socken', 'jubelt'); Buehne.setze('socken', 0); }
};
async function dreh(id) { if (!zustand.gedreht) { zustand.gedreht = 1; if (id !== 'holo') sage('z_dreh'); } await Buehne.spiel(id, [...reihe(12), 0], 80); }
async function schuss(e) { // Ball fliegt ins Tor. Tippen ins Netz bestimmt die Stelle.
  if (zustand.schuss) return; zustand.schuss = true; const [x, y, w, h] = WELT.arena.teile.ball, n = EXTRA.arena.netz, M = WELT.arena, f = Math.random;
  let zx = n[0] + n[2] * (.14 + f() * .72), zy = n[1] + n[3] * (.2 + f() * .55); if (e?.clientX) { const [a, b, m] = stelleIn('arena', n[0], n[1]); zx = n[0] + (e.clientX - a) / m; zy = n[1] + (e.clientY - b) / m; zx = Math.max(n[0] + 45, Math.min(n[0] + n[2] - 45, zx)); zy = Math.max(n[1] + 40, Math.min(n[1] + n[3] - 30, zy)); }
  const b = document.createElement('div'); b.className = 'fball'; $('.szene').after(b); Buehne.verstecke('ball', true); Klang.kick(); const t0 = performance.now(), d = ruhig.matches ? 1 : 620; let tor = false;
  await nurJetzt(new Promise(ok => { const t = z => { if (!b.isConnected) return ok(); const q = Math.min(1, Math.max(0, (z - t0) / d)), k = 1 - (1 - q) ** 1.6, r = 60 - 33 * k, fall = z - t0 > d ? Math.min(1, (z - t0 - d) / 420) ** 2 * (n[1] + n[3] - 28 - zy) : 0, [a, c, m] = Buehne.punkt(x + w / 2 + (zx - x - w / 2) * k, y + h * .45 + (zy - y - h * .45) * k - Math.sin(k * Math.PI) * 90 + fall); b.style.cssText = `width:${r * 2 * m}px;height:${r * 2 * m}px;transform:translate(${a - r * m}px,${c - r * m}px) rotate(${k * 900}deg)`;
    if (q === 1 && !tor) { tor = true; Klang.jubel(); Effekt.konfetti(46); S.tore = (S.tore || 0) + 1; sichere(); Buehne.male('tafel'); tue($('.nfigur'), 'jubelt'); if (hat('fans')) Buehne.spiel('fans', reihe(8), 80, 3).then(() => lebe('fans')); sprichAls(PLAUDERN, 'tor'); } z - t0 < d + 1300 ? requestAnimationFrame(t) : ok(); }; requestAnimationFrame(t); }));
  b.remove(); Buehne.verstecke('ball', false); zustand.schuss = false;
}
function tafelbild(c, p) { // echte Zahlen aus dem Lernstand auf der Anzeigetafel
  const x = p.x + p.w * .13, y = p.y + p.h * .33, w = p.w * .74, h = p.h * .46, S4 = [['EINSÄTZE', S.einsaetze], ['WÖRTER GELESEN', sichereWoerter('l').length], ['TEXTE', Object.values(S.funk).reduce((a, b) => a + b, 0) + KAPITEL.reduce((a, k) => a + (kapStand(k)?.n || 0), 0)], ['TORE', S.tore || 0]], k = (zustand.seite || 0) % 2 * 2;
  c.save(); c.textAlign = 'center'; c.shadowColor = '#ffb020'; c.shadowBlur = 14;
  S4.slice(k, k + 2).forEach(([t, n], i) => { const m = x + w * (.25 + i * .5); c.fillStyle = '#ffd36b'; c.font = `700 ${h * .19}px Andika,sans-serif`; c.fillText(t, m, y + h * .24, w * .47); c.fillStyle = '#fff3cf'; c.font = `700 ${h * .62}px Andika,sans-serif`; c.fillText(n, m, y + h * .86, w * .45); });
  c.shadowBlur = 0; c.fillStyle = '#ffd36b66'; c.fillRect(x + w / 2 - 1, y + 4, 2, h - 4); c.fillStyle = '#0003'; for (let i = 0; i < h; i += 4) c.fillRect(x, y + i, w, 1.4); c.restore();
}
function raum(ort, { neu, nachEinsatz } = {}) {
  zustand = {}; kleide(ort); S.ort = ort; const v = vonOrt(ort), nr = Object.keys(ORTE), bau = S.bau.filter(i => i !== neu), M = WELT[ort], l0 = lauf + 1;
  zeige(`<section class="raum ${neu ? 'baut' : ''}"><div class="szene"></div><div class="tippen"></div><div class="rkopf"><button class="rund" id="heim" aria-label="Zurück zum Platz">${B.haus()}</button><h1>${silben(ORTE[ort])}<b class="lichter" role="img" aria-label="${v.filter(d => hat(d.id)).length} von ${v.length} gebaut">${v.map(d => `<i class="${hat(d.id) ? 'an' : ''}" data-l="${d.id}"></i>`).join('')}</b></h1><button class="rund" id="next" aria-label="Zum nächsten Ort">${I.weiter()}</button></div>${figur(ort, neu ? '' : 'winkt', 'tipp ecke')}${blase}<div class="unten">${nachEinsatz ? haken('Weiter', 'spaeter') : `<button class="neben" id="buch">${I.buch()} Geschichten</button>${offen() && !neu ? `<button class="neben bau" id="bau">${I.bau()} Bauen<em>${offen()}</em></button>` : ''}`}</div></section>`);
  $('#heim').onclick = () => heim(); $('#next').onclick = () => { Klang.fahrt(); raum(nr[(nr.indexOf(ort) + 1) % 4]); };
  if ($('#bau')) $('#bau').onclick = () => bauWahl(ort); if ($('#buch')) $('#buch').onclick = () => bibliothek(ort); if (nachEinsatz) $('#ok').onclick = () => spielwahl();
  const drin = inhalt(ort, bau), ziel = neu && kasten(ort, neu), wo = $('.szene'), feld = $('.tippen');
  const halt = z => ({ x: (z[0] + z[2] / 2) / M.b, y: 1 - (z[1] + z[3] / 2) / M.h });
  // Tippflächen
  const flaeche = id => { const e = document.createElement('button'); e.className = 'ding'; e.dataset.d = id; e.setAttribute('aria-label', (SAETZE['d_' + id] || { tor: 'Rolltor', wagen: 'Löschfahrzeug', ball: 'Ball', netz: 'Tor', flut2: 'Flutlicht' }[id])); const k = kasten(ort, id); e.style.zIndex = 1000 - Math.round(Math.sqrt(k[2] * k[3])); feld.append(e); Buehne.hefte(e, k[0], k[1], (e, a, b, m) => { e.style.transform = `translate(${a}px,${b}px)`; e.style.width = k[2] * m + 'px'; e.style.height = k[3] * m + 'px'; }); e.onclick = ev => { if (!gezogen) mach(id, ev); }; return e; };
  let gezogen = false, dran = null;
  const mach = async (id, ev) => {
    const kurz = id === 'netz' ? 'ball' : id === 'flut2' ? 'flut' : id; if (zustand['t_' + kurz]) return; zustand['t_' + kurz] = true; tonAn(); const nah = !['fans', 'flut', 'flut2', 'netz', 'ball', 'tafel', 'tor'].includes(id), k = kasten(ort, id), l = lauf;
    if (nah && !ruhig.matches) { zustand.nah = id; Buehne.fahre({ ...halt(k), z: 1.32 }, .05); }
    $('.hinweis')?.remove(); $('.blase').classList.remove('da'); Buehne.stopp(id); await TAT[id](ev); if (l !== lauf) return; if (zustand.nah === id) { zustand.nah = null; Buehne.fahre({ z: 1, y: .5 }, .045); } zustand['t_' + kurz] = false; lebe(id);
  };
  const richteEin = () => {
    feld.innerHTML = ''; [...Object.keys(EXTRA[ort]).filter(i => i !== 'flut2' || hat('flut')), ...inhalt(ort)].forEach(flaeche);
    DINGE.filter(d => d.ort === ort && !hat(d.id) && (!d.nach || hat(d.nach))).forEach(d => { const e = document.createElement('button'), k = kasten(ort, d.id); e.className = 'fehlt'; e.setAttribute('aria-label', 'Hier fehlt noch etwas'); e.innerHTML = I.bau(); feld.append(e); Buehne.hefte(e, k[0] + k[2] / 2, k[1] + k[3] / 2); e.onclick = async () => { if (gezogen) return; await tonAn(); Klang.tipp(); if (offen()) return bauWahl(ort); vorschau(d); }; });
  };
  const vorschau = d => { const b = $('.blase'); sage('z_fehlt', 'denkt', 6000, AUFGABE); b.querySelector('span').innerHTML = `<img src="bild/z/k-${d.id}.webp" alt=""><em>${silben(d.name)}</em>`; b.classList.add('bildb'); setTimeout(() => b.classList.remove('bildb'), 6300); };
  // Schieben und Drehen mit dem Finger
  let x0 = 0, kx = 0, f0 = 0; const sz = $('.raum');
  sz.onpointerdown = e => { if (e.target.closest('.rkopf,.unten,.blase,.nfigur')) return; gezogen = false; x0 = e.clientX; const id = e.target.dataset?.d; dran = DREHBAR[id] ? id : null; f0 = dran ? Buehne.bild(id) : 0; kx = Buehne.sicht().m[0]; zustand.finger = true; };
  sz.onpointermove = e => { if (!zustand.finger) return; const dx = e.clientX - x0; if (!gezogen && Math.abs(dx) < 9) return; if (!gezogen) { gezogen = true; try { sz.setPointerCapture(e.pointerId); } catch { /* egal */ } if (dran) Buehne.stopp(dran); }
    if (dran) { Buehne.setze(dran, ((f0 + Math.round(dx / 16)) % 12 + 12) % 12); return; } const q = Buehne.sicht(), [a, b] = Buehne.grenzen(); Buehne.fahre({ x: Math.max(a, Math.min(b, kx - dx / q.w * q.zoom[0])) }, .3); };
  sz.onpointerup = sz.onpointercancel = () => { if (!zustand.finger) return; zustand.finger = false; if (gezogen && dran) lebe(dran); setTimeout(() => gezogen = false, 60); };
  Buehne.zeige(wo, ort, drin, { von: ziel ? { ...halt(ziel), z: 1 } : { x: .5, y: .5, z: 1.5 }, kamera: ziel ? { ...halt(ziel), z: 1.35 } : { x: .5, y: .5, z: 1 }, zusatz: { tafel: tafelbild } }).then(async ok => {
    if (!ok || l0 !== lauf) return; drin.forEach(lebe);
    if (!neu) { richteEin(); const [a, b] = Buehne.grenzen(); if (b - a > .15 && !S.geschoben) { S.geschoben = 1; Buehne.fahre({ x: a + .12 }, .025); warte(1500).then(() => Buehne.fahre({ x: .5 }, .03)); } await warte(600); return vonSelbst(ort); }
    // Das neue Teil wird eingebaut
    await warte(850); (ERSETZT[neu] || []).forEach(i => Buehne.verstecke(i, true)); Klang.bau(); await Buehne.dazu(neu); if (l0 !== lauf) return; const [x, y] = stelleIn(ort, ziel[0] + ziel[2] / 2, ziel[1] + ziel[3] / 2); Effekt.funken(x, y, 60); Effekt.konfetti(90); $(`[data-l="${neu}"]`)?.classList.add('frisch');
    lebe(neu); richteEin(); await sage('z_gebaut' + zufall(5), 'jubelt', 0, LOB); await sprichAls(LOB, 'd_' + neu); $('.raum').classList.remove('baut'); $('#ok')?.classList.remove('spaeter'); Buehne.fahre({ z: 1, y: .5 }, .04);
    if (S.bau.length === DINGE.length) return sage('z_alles', 'jubelt'); const h = document.createElement('i'); h.className = 'hinweis'; $(`.ding[data-d="${neu}"]`)?.append(h); sage('z_tipp', 'winkt');
  }).catch(() => { if (l0 === lauf) { $('.raum')?.classList.remove('baut'); $('#ok')?.classList.remove('spaeter'); } });
  $('.nfigur').onclick = async () => { await tonAn(); sage(spruch(ort), '', 0, AUFGABE); };
  setTimeout(() => { const n = nr[(nr.indexOf(ort) + 1) % 4]; if (l0 === lauf) Buehne.vorladen(n); }, 5000);
}
setInterval(() => { if (!document.hidden && typeof S !== 'undefined' && document.body.dataset.ort === 'arena' && hat('tafel') && $('.raum')) { zustand.seite = (zustand.seite || 0) + 1; Buehne.male('tafel'); } }, 6000);
