'use strict';
// ---------- Nilos Abenteuer: fortlaufende Geschichten in Kapiteln ----------
// Hier stehen nur Daten. Ein neues Abenteuer braucht keine Änderung an der App: unten anhängen, Aufnahmen machen,
// node pruefung/pruefe.js ausführen, in sw.js die Nummer erhöhen.
//
// id       bleibt für immer gleich, darunter ist der Fortschritt gespeichert. version erhöhen, wenn sich die Handlung ändert.
// ort      Raum der Zentrale. Ohne ort läuft es überall und kommt vor allen anderen.
// ende     Bild nach dem letzten Kapitel: Datei in bild/z (es verrät die Lösung und kommt erst zum Schluss) oder ein Wortbild
// Kapitel  id: abenteuer-id plus Nummer
//   davor  spricht Nilo vor dem Kapitel und als Vorschau nach dem Kapitel davor. Darf die Antwort nicht verraten.
//   text   je Stufe ein Text mit derselben Handlung. Es gilt der schwerste, der zur Lesestufe passt.
//   wahl   die erste Antwort ist richtig, in der App wird gemischt. * = kommt auch im Text vor und ist trotzdem falsch
//   ueben  Wörter, die vorher in Silben gezeigt werden und möglichst auch in den Übungen vorkommen
//   mach   passender Befehl für „Lies und mach“, freund = wer im Kapitel zum ersten Mal vorkommt
const ABENTEUER = [
  {
    id: 'mini-ufo', version: 1, titel: 'Das ver-schwun-de-ne Mi-ni‑-U-fo', ende: 'bild/z/ende-mini-ufo.webp', endetext: 'Nilo, der Hase und das rote Mini-Ufo',
    schluss: 'Das Mini-Ufo ist wieder da. Du hast Nilo geholfen!',
    kapitel: [
      { titel: 'Das ro-te U-fo', davor: 'Nilo hat ein neues Spielzeug. Lies, was es ist!', ueben: 'U-fo rot', mach: 'b3',
        text: { 1: 'Ni-lo hat ein U-fo.|Das U-fo ist rot.', 3: 'Ni-lo hat ein klei-nes U-fo.|Das U-fo ist rot.|Es kann ganz lei-se flie-gen.' }, frage: 'Was ist rot?', wahl: 'U-fo Ho-se Ba-na-ne' },
      { titel: 'Oh nein!', davor: 'Nilo war kurz draußen. Und jetzt ist etwas passiert!', ueben: 'O-ma weg', mach: 'b4',
        text: { 1: 'Das U-fo ist weg.|Ni-lo ruft O-ma.', 2: 'Oh nein!|Das U-fo ist weg.|Ni-lo ruft O-ma.', 3: 'Ni-lo sucht das ro-te U-fo.|Es ist weg!|Er ruft O-ma.' }, frage: 'Wen ruft Ni-lo?', wahl: 'O-ma Ha-se Lö-we' },
      { titel: 'Die Spur', davor: 'Oma hat eine Idee. Vielleicht gibt es eine Spur.', ueben: 'Ka-me-ra Fo-to Ha-se', mach: 'b30',
        text: { 1: 'O-ma hat ein Fo-to.|Auf dem Fo-to ist ein Ha-se.', 2: 'O-ma hat ei-ne Ka-me-ra.|Auf dem Fo-to ist ein Ha-se.', 3: 'O-ma holt ih-re Ka-me-ra.|Sie hat ein Fo-to ge-macht.|Auf dem Fo-to ist ein Ha-se.' }, frage: 'Wer ist auf dem Fo-to?', wahl: 'Ha-se Eu-le La-ma' },
      { titel: 'Ge-fun-den!', davor: 'Ein Hase! Wo steckt er nur?', ueben: 'So-fa Ha-se', mach: 'b1',
        text: { 1: 'Der Ha-se ist am So-fa.|Da ist das U-fo!', 3: 'Ni-lo schaut sich um.|Der Ha-se sitzt am So-fa.|Da ist auch das ro-te U-fo!' }, frage: 'Wo ist der Ha-se?', wahl: 'So-fa Au-to Lei-ter' },
      { titel: 'Ein Plan', davor: 'Der Hase will das Ufo behalten. Nilo denkt nach.', ueben: 'Ba-na-ne Ha-se', mach: 'b2',
        text: { 1: 'Der Ha-se hat das U-fo.|Ni-lo hat ei-ne Ba-na-ne.', 3: 'Der Ha-se hält das U-fo fest.|Ni-lo denkt nach.|Er hat ei-ne Ba-na-ne.' }, frage: 'Was hat Ni-lo?', wahl: 'Ba-na-ne Ro-se Kä-se' },
      { titel: 'Wie-der da', davor: 'Der Hase schaut die Banane an. Ob der Plan klappt?', ueben: 'U-fo Ba-na-ne', mach: 'b31',
        text: { 1: 'Der Ha-se mag die Ba-na-ne.|Ni-lo hat sein U-fo.', 3: 'Der Ha-se mag die Ba-na-ne.|Er gibt das U-fo zu-rück.|Ni-lo hat sein U-fo wie-der.' }, frage: 'Was hat Ni-lo nun?', wahl: 'U-fo Ra-ke-te Ka-me-ra' }
    ]
  },
  {
    id: 'eule', version: 1, ort: 'wache', titel: 'Die Eu-le im Turm', ende: '🦉', endetext: 'Die Eule',
    schluss: 'Die Eule ist wieder frei. Danke, dass du geholfen hast!',
    kapitel: [
      { titel: 'Wer ruft da?', davor: 'Auf der Feuerwache ist heute etwas los. Da ruft doch jemand!', ueben: 'Eu-le Turm', mach: 'b2',
        text: { 1: 'Da ist ei-ne Eu-le.|Die Eu-le ist im Turm.', 2: 'Ni-lo hört ei-ne Eu-le.|Die Eu-le ist im Turm.' }, frage: 'Wer ist im Turm?', wahl: 'Eu-le Ha-se O-ma' },
      { titel: 'Was nun?', davor: 'Die Eule sitzt ganz oben fest. Was macht Nilo jetzt?', ueben: 'Hil-fe Eu-le', mach: 'b5',
        text: { 1: 'Die Eu-le ruft.|Ni-lo holt Hil-fe.', 2: 'Die Eu-le ruft laut.|Ni-lo holt Hil-fe.' }, frage: 'Was holt Ni-lo?', wahl: 'Hil-fe Eis Ball' },
      { titel: 'Auf der Wa-che', davor: 'Nilo läuft zur Wache. Wie kommt er nach oben?', ueben: 'Lei-ter Wa-che', mach: 'b0',
        text: { 1: 'Da ist ei-ne Lei-ter.|Ni-lo ist auch da.', 2: 'Da ist ei-ne Lei-ter.|Ni-lo ist bei der Wa-che.' }, frage: 'Was ist da?', wahl: 'Lei-ter Ho-se Ra-ke-te' },
      { titel: 'Ganz o-ben', davor: 'Nilo schaut vorsichtig nach. Wo ist die Eule?', ueben: 'Nest Eu-le', mach: 'b9',
        text: { 1: 'Die Eu-le ist im Nest.|Ni-lo ist lei-se.', 2: 'Die Eu-le sitzt im Nest.|Ni-lo sieht sie.' }, frage: 'Wo sitzt die Eu-le?', wahl: 'Nest So-fa Au-to' },
      { titel: 'Al-les gut', davor: 'Der Eule geht es gut. Was passiert jetzt?', ueben: 'Eu-le froh', mach: 'b7',
        text: { 1: 'Die Eu-le fliegt los.|Ni-lo ist froh.' }, frage: 'Wer fliegt los?', wahl: 'Eu-le Ni-lo* O-ma' }
    ]
  },
  {
    id: 'pokal', version: 1, ort: 'arena', titel: 'Der Po-kal ist weg', ende: '🏆', endetext: 'Der Pokal',
    schluss: 'Der Pokal steht wieder an seinem Platz. Das habt ihr toll gemacht!',
    kapitel: [
      { titel: 'Das gro-ße Spiel', davor: 'In der Arena ist heute ein großes Spiel. Panu ist auch da!', ueben: 'Ball Po-kal', mach: 'b14', freund: 'panu',
        text: { 1: 'Pa-nu hat ei-nen Ball.|Ni-lo hat ei-nen Po-kal.' }, frage: 'Was hat Pa-nu?', wahl: 'Ball Po-kal* U-fo' },
      { titel: 'Wo ist er?', davor: 'Das Spiel ist aus. Aber etwas stimmt nicht!', ueben: 'Spur Po-kal', mach: 'b4',
        text: { 1: 'Der Po-kal ist weg.|Pa-nu sieht ei-ne Spur.' }, frage: 'Was sieht Pa-nu?', wahl: 'Spur Ro-se O-ma' },
      { titel: 'Hin-ter-her!', davor: 'Nilo und Panu laufen los. Wohin geht es?', ueben: 'Sand Kis-te', mach: 'b1',
        text: { 1: 'Die Spur ist im Sand.|Da ist ei-ne Kis-te.' }, frage: 'Was ist im Sand?', wahl: 'Spur Ball Eu-le' },
      { titel: 'Die Kis-te', davor: 'Nilo macht die Kiste auf. Was da wohl drin ist?', ueben: 'Kis-te Po-kal', mach: 'b2',
        text: { 1: 'In der Kis-te ist der Po-kal.|Ni-lo ruft Pa-nu.' }, frage: 'Was ist in der Kis-te?', wahl: 'Po-kal Ba-na-ne So-fa' },
      { titel: 'Hur-ra!', davor: 'Jetzt ist die Freude groß!', ueben: 'froh Po-kal', mach: 'b0',
        text: { 1: 'Ni-lo und Pa-nu sind froh.|Da ist der Po-kal!' }, frage: 'Was ist wie-der da?', wahl: 'Po-kal U-fo Lei-ter' }
    ]
  },
  {
    id: 'roboter', version: 1, ort: 'labor', titel: 'Der Ro-bo-ter im La-bor', ende: '🤖', endetext: 'Der saubere Roboter',
    schluss: 'Der Roboter glänzt wieder. Das war gute Arbeit!',
    kapitel: [
      { titel: 'Be-such im La-bor', davor: 'Im Labor klappert etwas. Wer ist denn da?', ueben: 'La-bor Ro-bo-ter', mach: 'b4', freund: 'mafu',
        text: { 1: 'Ma-fu ist im La-bor.|Da ist ein Ro-bo-ter.' }, frage: 'Wer ist im La-bor?', wahl: 'Ma-fu O-ma Ha-se' },
      { titel: 'Der Plan', davor: 'Der Roboter ist ganz schmutzig. Was hat er vor?', ueben: 'Sei-fe Plan', mach: 'b8',
        text: { 1: 'Der Ro-bo-ter hat ei-nen Plan.|Er will Sei-fe.' }, frage: 'Was will der Ro-bo-ter?', wahl: 'Sei-fe Ro-se U-fo' },
      { titel: 'Al-le hel-fen', davor: 'Der Roboter will baden! Wer hilft ihm?', ueben: 'Wan-ne Sei-fe', mach: 'b32',
        text: { 1: 'Ma-fu holt Sei-fe.|Ni-lo holt ei-ne Wan-ne.' }, frage: 'Was holt Ni-lo?', wahl: 'Wan-ne Lei-ter Ball' },
      { titel: 'Platsch!', davor: 'Der Roboter springt hinein. Wie sieht er jetzt aus?', ueben: 'nass Schaum', mach: 'b32',
        text: { 1: 'Der Ro-bo-ter ist nass.|Da ist viel Schaum.' }, frage: 'Wie ist der Ro-bo-ter?', wahl: 'nass rot mü-de' },
      { titel: 'Blitz-blank', davor: 'Der Schaum ist weg. Hat es geklappt?', ueben: 'sau-ber lacht', mach: 'b8',
        text: { 1: 'Der Ro-bo-ter ist sau-ber.|Ma-fu lacht.' }, frage: 'Wer lacht?', wahl: 'Ma-fu Eu-le O-ma' }
    ]
  },
  {
    id: 'mond', version: 1, ort: 'hangar', titel: 'Ein Freund auf dem Mond', ende: 'bild/z/freund-panu.webp', endetext: 'Panu',
    schluss: 'Jetzt weißt du, wer das Licht gemacht hat. Es war Panu!',
    kapitel: [
      { titel: 'Das Licht', davor: 'Es ist Abend im Hangar. Am Himmel leuchtet etwas.', ueben: 'Mond Licht', mach: 'b5',
        text: { 1: 'Ni-lo sieht den Mond.|Da ist ein Licht.' }, frage: 'Was sieht Ni-lo?', wahl: 'Mond So-fa Ro-se' },
      { titel: 'Hal-lo, Lu-mi!', davor: 'Das Licht blinkt. Wer kann Nilo helfen?', ueben: 'blau Licht', mach: 'b2', freund: 'lumi',
        text: { 1: 'Das Licht ist blau.|Ni-lo ruft Lu-mi.' }, frage: 'Wel-che Far-be hat das Licht?', wahl: 'blau rot gelb' },
      { titel: 'Los geht es!', davor: 'Lumi will das Licht auch sehen. Wie kommen die beiden dorthin?', ueben: 'U-fo darf', mach: 'b3',
        text: { 1: 'Lu-mi hat ein U-fo.|Ni-lo darf mit.' }, frage: 'Was hat Lu-mi?', wahl: 'U-fo Ball Ba-na-ne' },
      { titel: 'Ge-lan-det', davor: 'Die beiden sind gelandet. Wer wartet denn da?', ueben: 'Mond', mach: 'b33', freund: 'panu',
        text: { 1: 'Da ist der Mond.|Auf dem Mond ist Pa-nu.' }, frage: 'Wer ist auf dem Mond?', wahl: 'Pa-nu O-ma Ha-se' },
      { titel: 'Gu-te Freun-de', davor: 'Endlich sind alle zusammen!', ueben: 'winkt froh', mach: 'b0',
        text: { 1: 'Ni-lo winkt Pa-nu zu.|Al-le sind froh.' }, frage: 'Wem winkt Ni-lo zu?', wahl: 'Pa-nu Eu-le O-ma' }
    ]
  }
];

// Aus den Daten wird je Kapitel und Stufe ein Text, der sich wie jede andere Geschichte lesen lässt.
// Kapitel-ID: mini-ufo-03. Text-ID: mini-ufo-03.2 (Fassung für Stufe 2). Ton: ton/mini-ufo.mp3
const KAPITEL = ABENTEUER.flatMap(a => a.kapitel.map((k, i) => ({ ...k, id: `${a.id}-${String(i + 1).padStart(2, '0')}`, nr: i + 1, a, ort: a.ort, ueben: k.ueben.split(' '), wahl: k.wahl.replace(/\*/g, '').split(' '), auch: k.wahl.split(' ').filter(x => x.endsWith('*')).map(x => x.slice(0, -1)) })));
const KAPITELTEXTE = KAPITEL.flatMap(k => Object.entries(k.text).map(([s, t]) => ({ id: `${k.id}.${s}`, stufe: +s, ton: k.a.id, kapitel: k, zeilen: [...t.split('|'), k.frage], wahl: k.wahl, bilder: [] })));
// Bilder nur, wenn es zu allen drei Antworten eins gibt. Sonst stehen Wörter zur Wahl.
for (const t of KAPITELTEXTE) { const b = t.wahl.map(x => WOERTER.find(w => w.id === x.replace(/-/g, ''))?.bild); if (b.every(Boolean)) t.bilder = b; }
const textVon = id => GESCHICHTEN.find(g => g.id === id) || KAPITELTEXTE.find(t => t.id === id);

for (const k of KAPITEL) SAETZE['ab_' + k.id] = k.davor;
for (const a of ABENTEUER) SAETZE['ab_' + a.id] = a.schluss;
