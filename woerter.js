// Wortschatz der Lesewache.
// Aufbau: "Sil-ben|Bild|Stufe|Lautschrift je Silbe|Gruppe" - Bilder derselben Gruppe stehen nie nebeneinander zur Wahl.
// Stufe 1: offene Silben · 2: unbetonte Endungen (-en -el -er) · 3: geschlossene Silben · 4: Konsonantenhäufungen · 5: lange Wörter
const WOERTER = `
La-ma|🦙|1|lˈɑː mˈɑː|
O-ma|👵|1|ˈoː mˈɑː|
U-fo|🛸|1|ˈuː fˈoː|
Ho-se|👖|1|hˈoː zˈə|
Na-se|👃|1|nˈɑː zˈə|
Ro-se|🌹|1|rˈoː zˈə|blume
Ha-se|🐇|1|hˈɑː zˈə|
So-fa|🛋️|1|zˈoː fˈɑː|
Lö-we|🦁|1|lˈøː vˈə|katze
Kä-se|🧀|1|kˈɛː zˈə|
Au-to|🚗|1|ˈaʊ tˈoː|auto
Eu-le|🦉|1|ˈɔø lˈə|
Sei-fe|🧼|1|zˈaɪ fˈə|
To-ma-te|🍅|1|tˈoː mˈɑː tˈə|
Ba-na-ne|🍌|1|bˈɑː nˈɑː nˈə|
Me-lo-ne|🍉|1|mˈeː lˈoː nˈə|
Ra-ke-te|🚀|1|rˈɑː kˈeː tˈə|
Ka-me-ra|📷|1|kˈa mˈeː rˈɑː|
A-mei-se|🐜|1|ˈɑː mˈaɪ zˈə|
Be-sen|🧹|2|bˈeː zˈɛn|
Vo-gel|🐦|2|fˈoː ɡˈɛl|vogel
Ti-ger|🐅|2|tˈiː ɡˈɛɾ|katze
Re-gen|🌧️|2|rˈeː ɡˈɛn|wetter
Ei-mer|🪣|2|ˈaɪ mˈɛɾ|
Lei-ter|🪜|2|lˈaɪ tˈɛɾ|
Kä-fer|🐞|2|kˈɛː fˈɛɾ|
Rei-fen|🛞|2|rˈaɪ fˈɛn|
Fe-der|🪶|2|fˈeː dˈɛɾ|
Au-gen|👀|2|ˈaʊ ɡˈɛn|
Ku-chen|🍰|2|kˈuː xˈɛn|
Ro-bo-ter|🤖|2|rˈoː bˈɔ tˈɛɾ|
Te-le-fon|📞|2|tˈeː lˈeː fˈoːn|
Po-kal|🏆|2|pˈoː kˈɑːl|
Helm|⛑️|3|hˈɛlm|
Tor|🥅|3|tˈoːɾ|
Ball|⚽|3|bˈal|ball
Hund|🐕|3|hˈʊnt|
Lam-pe|💡|3|lˈam pˈə|lampe
Am-pel|🚦|3|ˈam pˈɛl|
Wol-ke|☁️|3|vˈɔl kˈə|wetter
In-sel|🏝️|3|ˈɪn zˈɛl|palme
Pal-me|🌴|3|pˈal mˈə|palme
Pin-sel|🖌️|3|pˈɪn zˈɛl|
Ham-mer|🔨|3|hˈam mˈɛɾ|
Mes-ser|🔪|3|mˈɛs sˈɛɾ|
Kof-fer|🧳|3|kˈɔf fˈɛɾ|
Kat-ze|🐈|3|kˈat tsˈə|katze
Son-ne|☀️|3|zˈɔn nˈə|wetter
Wür-fel|🎲|3|vˈʏɾ fˈɛl|
Ker-ze|🕯️|3|kˈɛɾ tsˈə|lampe
Af-fe|🐒|3|ˈaf fˈə|
Tas-se|☕|3|tˈas sˈə|
An-ker|⚓|3|ˈaŋ kˈɛɾ|
Bir-ne|🍐|3|bˈɪɾ nˈə|
Ja-cke|🧥|3|jˈa kˈə|
Pan-da|🐼|3|pˈan dˈɑː|
Pin-gu-in|🐧|3|pˈɪn ɡˈuː ˈiːn|vogel
Blu-me|🌸|4|blˈuː mˈə|blume
Kro-ne|👑|4|krˈoː nˈə|
Frosch|🐸|4|frˈɔʃ|kroko
Stern|⭐|4|ʃtˈɛɾn|
Brot|🍞|4|brˈoːt|
Dra-che|🐉|4|drˈa xˈə|kroko
Spin-ne|🕷️|4|ʃpˈɪn nˈə|
Bril-le|👓|4|brˈɪl lˈə|
Kir-sche|🍒|4|kˈɪɾ ʃˈə|
Trom-pe-te|🎺|4|trˈɔm pˈeː tˈə|
Trom-mel|🥁|4|trˈɔm mˈɛl|
Trak-tor|🚜|4|trˈak tˈoːɾ|auto
Zi-tro-ne|🍋|4|tsˈiː trˈoː nˈə|
Schlan-ge|🐍|4|ʃlˈaŋ ɡˈə|
Schne-cke|🐌|4|ʃnˈɛ kˈə|
Schlüs-sel|🔑|4|ʃlˈʏs sˈɛl|
Stie-fel|🥾|4|ʃtˈiː fˈɛl|
Kro-ko-dil|🐊|4|krˈoː kˈoː dˈiːl|kroko
Zwie-bel|🧅|4|tsvˈiː bˈɛl|
Pflas-ter|🩹|4|pflˈas tˈɛɾ|
Scho-ko-la-de|🍫|4|ʃˈoː kˈoː lˈɑː dˈə|
Fuß-ball|⚽|5|fˈuːs bˈal|ball
Feu-er-wehr|🚒|5|fˈɔø ˈɛɾ vˈeːɾ|auto
Fern-se-her|📺|5|fˈɛɾn zˈeː hˈɛɾ|
Buch-sta-ben|🔤|5|bˈuːx ʃtˈɑː bˈɛn|
Re-gen-bo-gen|🌈|5|rˈeː ɡˈɛn bˈoː ɡˈɛn|wetter
Feu-er-lö-scher|🧯|5|fˈɔø ˈɛɾ lˈœ ʃˈɛɾ|
Schnee-mann|⛄|5|ʃnˈeː mˈan|
Schmet-ter-ling|🦋|5|ʃmˈɛt tˈɛɾ lˈɪŋ|
Fahr-rad|🚲|5|fˈɑːɾ rˈɑːt|
Hand-schu-he|🧤|5|hˈant ʃˈuː hˈə|
Ei-sen-bahn|🚂|5|ˈaɪ zˈɛn bˈɑːn|
Kran-ken-wa-gen|🚑|5|krˈaŋ kˈɛn vˈɑː ɡˈɛn|auto
Ta-schen-lam-pe|🔦|5|tˈa ʃˈɛn lˈam pˈə|lampe
Son-nen-blu-me|🌻|5|zˈɔn nˈɛn blˈuː mˈə|blume
`.trim().split('\n').map(z => {
  const [s, bild, stufe, ipa, gruppe] = z.split('|');
  const silben = s.split('-');
  return { id: silben.join(''), silben, bild, stufe: +stufe, laute: ipa.split(' '), gruppe };
});

// Alles, was Nilo sagt. Schlüssel = Name des Tons in sprache.json.
const SAETZE = {
  hallo: 'Hallo! Ich bin Nilo. Ich komme von einem anderen Planeten. Hier auf der Feuerwache will ich lesen lernen. Hilfst du mir?',
  start: 'Mit dem großen roten Knopf startet der Einsatz. Hast du heute wenig Zeit? Dann nimm den Knopf mit der Uhr. Beim Geschenk findest du deine Belohnungen.',
  antippen: 'Wenn du etwas noch mal hören willst, tippe oben auf mein Bild.',
  haken: 'Wenn du fertig bist, tippe auf den grünen Haken.',
  gemerkt: 'Wenn du dir das Wort gemerkt hast, tippe auf den grünen Haken.',
  zurueck: 'Wenn du wieder da bist, tippe auf den grünen Haken.',
  weiter: 'Tippe auf den grünen Haken, dann geht es weiter.',
  fertigheute: 'Für heute ist alles geschafft. Bis morgen!',
  kurz: 'Heute nur kurz? Auch gut!',
  hops: 'Steh auf und lies das Wort. Sprich es langsam und hüpf bei jeder Silbe einmal.',
  klatsch: 'Steh auf und lies das Wort. Sprich es langsam und klatsch bei jeder Silbe über dem Kopf.',
  kick: 'Steh auf und lies das Wort. Sprich es langsam und kick bei jeder Silbe in die Luft.',
  stampf: 'Steh auf und lies das Wort. Sprich es langsam und stampf bei jeder Silbe auf den Boden.',
  wieviele: 'Wie viele Silben hat das Wort? Tippe auf die Zahl.',
  wievielemik: 'Wie viele Silben hat das Wort? Tippe auf die Zahl. Oder tippe auf das Mikrofon und sag sie laut.',
  hoerhilfe: 'Kannst du das Wort noch nicht lesen? Dann tippe auf den gelben Knopf.',
  zaehlhilfe: 'Das stimmt noch nicht. Hör zu, ich spreche es langsam. Zähl mit den Fingern mit.',
  zeighilfe: 'Noch nicht ganz. Schau, unter jeder Silbe ist ein Bogen. Zähl die Bögen.',
  nichtverstanden: 'Das habe ich nicht verstanden. Sprich noch mal laut und deutlich. Oder tippe.',
  mikaus: 'Das Mikrofon geht gerade nicht. Das macht nichts. Tippe einfach.',
  selbst: 'Das stimmt! Jetzt steht das Wort in Silben da. Tippe auf das Mikrofon und lies es laut vor.',
  bild: 'Das stimmt! Jetzt steht das Wort in Silben da. Lies es. Welches Bild passt?',
  ergebnis: 'So sieht das Wort in Silben aus. Lies es noch mal mit.',
  funkmik: 'Ein Funkspruch! Tippe auf das Mikrofon und lies den Satz laut vor. Wenn du ein Wort nicht kennst, tippe darauf.',
  satzgut: 'Super gelesen!',
  satzfast: 'Schon gut! Tippe auf die Wörter, die noch nicht grün sind. Dann hörst du sie.',
  schaunach: 'Schau noch mal in den Text. Ich lese dir die Stelle vor.',
  gelesen: 'Ja, genau! Das hast du richtig vorgelesen.',
  lesehilfe: 'Fast! Hör noch mal zu, und lies dann mit.',
  lesegut: 'Gut geübt! Weiter geht es.',
  funk: 'Ein Funkspruch! Lies, was da steht. Wenn du ein Wort nicht kennst, tippe darauf.',
  frage: 'Lies die Frage. Welches Bild passt?',
  loeschen: 'Es brennt! In dem Wort fehlt eine Silbe. Hör gut zu, und tippe auf die richtige Silbe. Dann löschen wir das Feuer.',
  koenig: 'In jeder Silbe sitzt ein König. Ein König fehlt! Welcher ist es?',
  bauen: 'Die Silben sind durcheinander. Bau das Wort wieder zusammen.',
  lauf1: 'Merk dir das Wort. Hör es dir an, und schau genau hin.',
  weg0: 'Leg das Gerät hin. Lauf zur Tür und zurück. Sag dabei die Silben laut.',
  weg1: 'Leg das Gerät hin. Kriech wie ein Feuerwehrmann unter dem Rauch durch das Zimmer. Sag dabei die Silben laut.',
  weg2: 'Leg das Gerät hin. Dribbel einmal um den Tisch, mit oder ohne Ball. Sag dabei die Silben laut.',
  weg3: 'Leg das Gerät hin. Lauf rückwärts zur Wand und zurück. Buchstabiere dabei das Wort.',
  weg4: 'Leg das Gerät hin. Schleich ganz leise auf Zehenspitzen durch das Zimmer. Flüster dabei die Silben.',
  schreiben: 'Du bist zurück! Jetzt schreib das Wort.',
  elf: 'Elfmeter! Lies das Wort. Welches Bild passt dazu?',
  nochmal: 'Schau noch mal genau hin.',
  fast: 'Fast! Hör noch mal.',
  loesung: 'Ich zeige es dir. Tippe darauf.',
  gut0: 'Super!', gut1: 'Richtig gut!', gut2: 'Stark!', gut3: 'Richtig!', gut4: 'Klasse gelesen!',
  gut5: 'Genau!', gut6: 'Das sitzt!', gut7: 'Prima!', gut8: 'Du hast es!', gut9: 'Toll gemacht!', gut10: 'Ja, so geht das!', gut11: 'Gut aufgepasst!',
  hilfe: 'Lies das Wort. Wenn du Hilfe brauchst, tippe auf eine Silbe.',
  tor: 'Tor!',
  station: 'Station geschafft! Du bekommst einen Stern.',
  mission: 'Einsatz geschafft! Du hast richtig gut durchgehalten. Hier sind deine Marken.',
  spiel: 'Jetzt darfst du spielen. Such dir ein Spiel aus. Links ist Elfmeter. Rechts ist Feuer löschen.',
  spielende: 'Das Spiel ist aus. Das hast du dir verdient!',
  laden: 'Hier kannst du deine Marken eintauschen. Tippe auf ein Bild, dann sage ich dir, was es ist.',
  tauschen: 'Dafür hast du genug Marken. Willst du tauschen? Dann tippe auf den grünen Haken.',
  zeigen: 'Gute Wahl! Zeig das jetzt einem Erwachsenen.',
  sparen: 'Dafür brauchst du noch ein paar Marken. Morgen gibt es neue.',
  pause: 'Kurze Pause. Schüttel deine Arme und Beine aus. Tippe, wenn du weitermachen willst.',
  elfspiel: 'Du hast acht Schüsse. Tippe ins Tor, dahin, wo der Ball fliegen soll.',
  loeschspiel: 'Tippe schnell auf die Flammen. Lösch so viele, wie du kannst!',
  neu1: 'Auf der Feuerwache weht jetzt eine Fahne!',
  neu2: 'Auf der Feuerwache wohnt jetzt ein Hund!',
  neu3: 'Auf der Feuerwache steht jetzt ein Fußballtor!',
  neu4: 'Am Turm hängt jetzt ein großer Bildschirm!',
  neu5: 'Ein zweites Löschfahrzeug ist da!',
  neu6: 'Mein Ufo bekommt wieder Strom!',
  neu7: 'Die Feuerwache hat jetzt Lichterketten!',
  neu8: 'Mein Ufo glänzt wieder!',
  neu9: 'Mein Ufo ist fast fertig!',
  neu10: 'Mein Ufo fliegt wieder! Danke für deine Hilfe!',
  lohn1: 'Eine Folge schauen',
  lohn2: '15 Minuten Handyspiel',
  lohn3: 'Etwas Süßes',
  lohn4: 'Zusammen kicken',
  lohn5: 'Zusammen bauen',
  lohn6: 'Essen aussuchen',
  lohn7: 'Ausflug aussuchen',
  neuestufe: 'Wow! Du bist eine Stufe weiter.'
};

// Kurze Fassung zum Selberlesen im Ansage-Feld. Vorgelesen wird immer der ganze Satz aus SAETZE.
const KURZTEXT = {
  hops: 'Lies das Wort. Hüpf die Silben!', klatsch: 'Lies das Wort. Klatsch die Silben!', kick: 'Lies das Wort. Kick die Silben!', stampf: 'Lies das Wort. Stampf die Silben!',
  wieviele: 'Wie viele Silben?', wievielemik: 'Wie viele Silben? Tippe oder sprich.', selbst: 'Lies das Wort laut.', bild: 'Lies das Wort. Welches Bild passt?',
  funk: 'Lies den Funkspruch.', funkmik: 'Lies den Funkspruch laut.', frage: 'Welches Bild passt?', loeschen: 'Es brennt! Welche Silbe fehlt?', koenig: 'Welcher König fehlt?', bauen: 'Bau das Wort zusammen.',
  lauf1: 'Merk dir das Wort.', weg0: 'Lauf zur Tür und zurück.', weg1: 'Kriech durch das Zimmer.', weg2: 'Dribbel um den Tisch.', weg3: 'Lauf rückwärts zur Wand.', weg4: 'Schleich ganz leise.',
  schreiben: 'Jetzt schreib das Wort.', elf: 'Elfmeter! Welches Bild passt?', ergebnis: 'Lies das Wort noch mal mit.', station: 'Station geschafft!', mission: 'Einsatz geschafft!', pause: 'Pause! Schüttel dich aus.',
  spiel: 'Such dir ein Spiel aus.', spielende: 'Das Spiel ist aus.', laden: 'Tippe auf ein Bild.', zeigen: 'Zeig das einem Erwachsenen.', elfspiel: 'Tippe ins Tor!', loeschspiel: 'Tippe auf die Flammen!'
};

// Funksprüche: kurze Texte zum Selberlesen, einer pro Einsatz. "Satz|Satz|Frage|richtiges Bild,falsch,falsch"
// Stufe 0 sind ganz kurze Texte für die ersten Tage.
const FUNK = {
0: `Da ist ei-ne Ro-se.|Was ist da?|🌹,🧀,🚗
O-ma hat ei-nen Kä-se.|Was hat O-ma?|🧀,🍌,🌹
Der Lö-we ruft.|Wer ruft?|🦁,🦙,🐇
Ni-lo hat ein U-fo.|Was hat Ni-lo?|🛸,🚗,🚀
Der Ha-se ist auf dem So-fa.|Wer ist auf dem So-fa?|🐇,🦁,🦉`,
1: `Da ist O-ma.|O-ma hat ei-ne To-ma-te.|Die To-ma-te ist rot.|Was hat O-ma?|🍅,🍌,👖
Ni-lo ist im U-fo.|Das U-fo ist lei-se.|Da ist ein Lö-we!|Wer ist da?|🦁,🦙,🐇
Ni-lo mag Ba-na-nen.|Er hat ei-ne Me-lo-ne.|Die Me-lo-ne ist gut.|Was hat Ni-lo?|🍉,🍌,🍅
Das Au-to ist rot.|Im Au-to ist ein Ha-se.|Der Ha-se hat ei-ne Ro-se.|Was hat der Ha-se?|🌹,🧀,🚀
O-ma ist auf dem So-fa.|Ei-ne Eu-le ist auch da.|O-ma hat ei-ne Ka-me-ra.|Was hat O-ma?|📷,🧼,🍌
Das La-ma hat ei-ne Ho-se.|Die Ho-se ist rot.|O-ma lacht laut.|Was hat das La-ma?|👖,🌹,🚗`,
2: `Der Ti-ger ist mü-de.|Er liegt auf dem So-fa.|Lei-se, Ni-lo!|Wo liegt der Ti-ger?|🛋️,🚗,🪜
Ni-lo hat ei-nen Be-sen.|Er will sau-ber ma-chen.|Da ist ein Kä-fer!|Was ist da?|🐞,🐦,🐜
Der Ku-chen ist fer-tig.|Ni-lo holt ei-nen Ei-mer.|Oh nein, der Ku-chen ist im Ei-mer!|Wo ist der Ku-chen?|🪣,🛋️,🚗
Ein Ro-bo-ter ruft an.|Ni-lo nimmt das Te-le-fon.|Der Ro-bo-ter will den Po-kal.|Was will der Ro-bo-ter?|🏆,📞,🪶
Ein Vo-gel sitzt auf der Lei-ter.|Er hat ei-ne Fe-der im Au-ge.|Ni-lo hilft ihm.|Wo sitzt der Vo-gel?|🪜,🛋️,🪣
Der Rei-fen ist weg!|Hat ihn der Ti-ger?|Nein, das La-ma liegt da-rin.|Wer hat den Rei-fen?|🦙,🐅,🐇`,
3: `Der Hund hat Hun-ger.|Er sucht im Kof-fer.|Da ist ei-ne Bir-ne.|Was fin-det der Hund?|🍐,⚽,☕
Die Am-pel ist rot.|Al-le Au-tos war-ten.|Nur die Kat-ze rennt.|Wer rennt?|🐈,🐕,🐧
Ni-lo schießt den Ball.|Der Ball fliegt hoch.|Er lan-det auf der Pal-me.|Wo lan-det der Ball?|🌴,🥅,🚗
Im Kel-ler ist kein Licht.|Ni-lo holt ei-ne Ker-ze.|Da sitzt ein Pin-gu-in!|Wer sitzt im Kel-ler?|🐧,🐼,🐕
Der Pan-da baut ei-ne Kis-te.|Er nimmt den Ham-mer.|Au, das war der Dau-men!|Was nimmt der Pan-da?|🔨,🖌️,🔪
Der Af-fe ist im Tor.|Ni-lo schießt mit dem Helm.|Der Af-fe hält ihn fest.|Wer ist im Tor?|🐒,🐕,🐼`,
4: `Der Frosch springt ins Tor.|Al-le Kin-der la-chen.|Ni-lo spielt auf der Trom-pe-te.|Wer springt ins Tor?|🐸,🐍,🕷️
Ei-ne Schlan-ge schläft im Stie-fel.|Ni-lo will den Stie-fel an-zie-hen.|Halt, Ni-lo, schau erst nach!|Wo schläft die Schlan-ge?|🥾,👑,🍞
Der Trak-tor steht im Re-gen.|Der Schlüs-sel ist weg.|Die Schne-cke sitzt da-rauf.|Wer sitzt auf dem Schlüs-sel?|🐌,🕷️,🐸
Das Kro-ko-dil hat Zahn-weh.|Es isst zu viel Scho-ko-la-de.|Jetzt putzt es sich die Zäh-ne.|Was isst das Kro-ko-dil?|🍫,🍋,🍞
Der Dra-che will Feu-er spu-cken.|Es kommt nur Rauch he-raus.|Er hat ei-ne Zi-tro-ne ge-ges-sen.|Was hat er ge-ges-sen?|🍋,🍒,🧅
Die Spin-ne braucht ei-ne Bril-le.|Sie hat acht Au-gen.|Das wird ei-ne gro-ße Bril-le!|Was braucht die Spin-ne?|👓,👑,🩹`,
5: `Die Feu-er-wehr fährt schnell los.|In der Schu-le brennt ein Pa-pier-korb.|Ni-lo nimmt den Feu-er-lö-scher.|Was nimmt Ni-lo?|🧯,🔦,🚲
Im Fern-se-hen läuft Fuß-ball.|Plötz-lich geht das Licht aus.|Ni-lo fin-det die Ta-schen-lam-pe.|Was fin-det Ni-lo?|🔦,📺,🧤
Die Ei-sen-bahn bleibt ste-hen.|Auf den Glei-sen sitzt ein Schmet-ter-ling.|Al-le war-ten, bis er weg-fliegt.|Wer sitzt auf den Glei-sen?|🦋,⛄,🐕
Der Schnee-mann will in den Sü-den.|Er fährt mit dem Fahr-rad.|Am A-bend ist er nur noch Was-ser.|Wo-mit fährt er?|🚲,🚂,🚑
Ni-lo baut ei-ne Ma-schi-ne aus al-ten Kis-ten.|Sie soll Scho-ko-la-de ma-chen.|He-raus kommt nur Sei-fe.|Was kommt he-raus?|🧼,🍫,⚽
Der Kran-ken-wa-gen hat ei-nen Plat-ten.|Der Trak-tor zieht ihn nach Hau-se.|Al-le Kin-der win-ken.|Wer zieht den Kran-ken-wa-gen?|🚜,🚒,🚲`
};
const GESCHICHTEN = Object.entries(FUNK).flatMap(([s, t]) => t.split('\n').map((z, i) => {
  const p = z.split('|'); return { id: s + '.' + i, stufe: +s, zeilen: p.slice(0, -1), bilder: p.at(-1).split(',') };
}));

// Kurzgeschichten für die vier Orte der Zentrale. Zeile 1 ist die leichteste (Stufe 0), Zeile 6 die schwerste (Stufe 5).
const ORTTEXTE = {
wache: `Ni-lo hat ein Au-to.|Was hat Ni-lo?|🚗,🌹,🍌
Das Te-le-fon ist laut.|O-ma ruft an.|Ihr Ha-se ist auf dem Dach!|Wer ist auf dem Dach?|🐇,🦁,🦙
A-larm! Im Kel-ler ist Rauch.|Ni-lo holt ei-nen Ei-mer.|Es war nur ein al-ter Kä-se!|Was war im Kel-ler?|🧀,🐅,🪶
Die Kat-ze sitzt im Baum.|Ni-lo fährt die Lei-ter hoch.|Jetzt sitzt auch Ni-lo im Baum.|Wen will Ni-lo ret-ten?|🐈,🐕,🐧
Die Schläu-che sind weg!|Ni-lo sucht ü-ber-all.|Die Schlan-ge hält sie für Freun-de.|Wer hat die Schläu-che?|🐍,🐸,🕷️
Das Feu-er-wehr-au-to ist frisch ge-putzt.|Plötz-lich kommt ein Re-gen-schau-er.|Ni-lo hält ei-nen Schirm da-rü-ber.|Was ist frisch ge-putzt?|🚒,🚲,🚂`,
arena: `O-ma ist im Tor.|Wer ist im Tor?|👵,🦁,🐇
Der Po-kal ist weg.|Ein Lö-we war da.|Er hat den Po-kal auf dem Kopf.|Was hat der Lö-we?|🏆,🍅,👖
Der Ti-ger ist im Tor.|Ni-lo schießt den Ball.|Der Ti-ger hält ihn fest.|Wer ist im Tor?|🐅,🤖,🐇
Der Hund holt den Ball.|Er rennt da-mit weg.|Al-le Spie-ler ren-nen hin-ter-her.|Was hat der Hund?|⚽,🍐,☕
Der Tor-wart ist ein Frosch.|Er springt hö-her als das Tor.|Den Ball fängt er mit der Zun-ge.|Wer ist der Tor-wart?|🐸,🕷️,🐌
Das gro-ße Spiel be-ginnt.|Ein Schmet-ter-ling lan-det auf dem Ball.|Nie-mand will jetzt schie-ßen.|Wer sitzt auf dem Ball?|🦋,⛄,🐕`,
labor: `Da ist ein Ro-bo-ter.|Wer ist da?|🤖,🦙,🦉
Der Ro-bo-ter ist neu.|Er mag Sei-fe.|Er ba-det sehr oft.|Was mag der Ro-bo-ter?|🧼,🧀,🍅
Der Ro-bo-ter soll Ku-chen ba-cken.|Er nimmt Sei-fe und ei-ne Fe-der.|Den Ku-chen isst kei-ner.|Was soll er ba-cken?|🍰,🧼,🪶
Ni-lo drückt den ro-ten Knopf.|Die Lam-pe geht an.|Und das Klo spült!|Was geht an?|💡,📞,🚗
Die So-cken-ka-no-ne ist fer-tig.|Ni-lo schießt aus Ver-se-hen.|Ein So-cken trifft den Dra-chen.|Wen trifft der So-cken?|🐉,🐊,🐸
Ni-lo er-fin-det flie-gen-de Hand-schu-he.|Sie flat-tern durch das La-bor.|Ei-ner lan-det im Ku-chen.|Was kann flie-gen?|🧤,👓,🔦`,
hangar: `Das U-fo ist rot.|Was ist rot?|🛸,🦉,🍌
Ni-lo ist im U-fo.|Er hat ei-ne Ba-na-ne.|Die Ba-na-ne ist für O-ma.|Was ist für O-ma?|🍌,🍉,🧼
Ni-lo fliegt zum Mond.|Da wohnt ein Ti-ger.|Er mag Ku-chen und Tee.|Wer wohnt auf dem Mond?|🐅,🐦,🐜
Ni-lo hat Hun-ger.|Im U-fo ist nur ei-ne Bir-ne.|Die Bir-ne ist sehr alt.|Was ist im U-fo?|🍐,☕,⚽
Auf dem Mars wohnt ei-ne Schne-cke.|Sie ist schnel-ler als ei-ne Ra-ke-te.|Ihr Haus hat vier Dü-sen.|Wer wohnt auf dem Mars?|🐌,🐍,🕷️
Ni-lo lan-det auf ei-nem frem-den Pla-ne-ten.|Dort reg-net es Scho-ko-la-de.|Er macht den Mund ganz weit auf.|Was fällt vom Him-mel?|🍫,🍋,🧯`
};
for (const [ort, t] of Object.entries(ORTTEXTE)) t.split('\n').forEach((z, i) => { const p = z.split('|'); GESCHICHTEN.push({ id: ort[0] + i, stufe: i, ort, zeilen: p.slice(0, -1), bilder: p.at(-1).split(',') }); });

// ---------- Abenteuerzentrale ----------
// Orte und alles, was man dort bauen kann. Reihenfolge = Vorschlag. nach: dieses Teil muss vorher da sein.
const ORTE = { wache: 'Feu-er-wa-che', arena: 'A-re-na', labor: 'La-bor', hangar: 'Han-gar' };
const DINGE = `
leiter|wache|Dreh-lei-ter
drohne|wache|Droh-ne
leitstelle|wache|Leit-stel-le
robot|wache|Lösch-ro-bo-ter
spind|wache|Hel-me und Ja-cken
fans|arena|Fans
flut|arena|Flut-licht
pokal|arena|Po-kal
tafel|arena|An-zei-ge-ta-fel
trikot|arena|Tri-kot
tunnel|arena|Spie-ler-tun-nel
kugel|labor|Ku-gel-bahn
gears|labor|Zahn-rä-der
robo1|labor|Ro-bo-ter-bei-ne
robo2|labor|Ro-bo-ter-bauch|robo1
robo3|labor|Ro-bo-ter-kopf|robo2
schaum|labor|Schaum-vul-kan
kanone|labor|So-cken-ka-no-ne
spule|labor|Blitz-ma-schi-ne
schiff1|hangar|Raum-schiff
schiff2|hangar|Trieb-wer-ke|schiff1
schiff3|hangar|Glas-kup-pel|schiff2
holo|hangar|Ster-nen-kar-te
socken|hangar|So-cken-au-to-mat
pflanze|hangar|Schnapp-pflan-ze`.trim().split('\n').map(z => { const [id, ort, name, nach] = z.split('|'); return { id, ort, name, nach }; });

// Was Nilo in der Zentrale sagt. Steht als Sprechblase da und wird vorgelesen.
const ZSAETZE = {
  z_platz: 'Das ist deine Zentrale! Tippe auf ein Haus.', z_los: 'Tippe auf den roten Knopf. Dann startet dein Einsatz.',
  z_wohin: 'Wohin geht dein Einsatz? Such dir einen Ort aus.',
  m_wache: 'Einsatz für die Feuerwache! Lies die Wörter. Danach baust du etwas Neues.', m_arena: 'Anpfiff in der Arena! Jedes Wort ist ein Treffer. Danach baust du etwas Neues.',
  m_labor: 'Das Labor braucht Strom! Jedes Wort hilft. Danach baust du etwas Neues.', m_hangar: 'Mein Raumschiff braucht Hilfe! Lies die Wörter. Danach baust du etwas Neues.',
  z_neuteil: 'Du hast dir ein neues Teil verdient! Lies die Wörter. Was willst du bauen?', z_nureins: 'Du hast dir ein neues Teil verdient! Lies das Wort und bau es ein.', z_teile: 'Du hast noch Teile übrig. Lies die Wörter. Was willst du bauen?',
  z_gebaut0: 'Wow! Das hast du gebaut!', z_gebaut1: 'Hurra! Es passt genau!', z_gebaut2: 'Das sieht stark aus!', z_gebaut3: 'Das ist ja großartig!', z_gebaut4: 'Gut gebaut, Chef!', z_tipp: 'Tippe es mal an!',
  z_fehlt: 'Das fehlt hier noch. Du kannst es bald bauen.', z_alles: 'Alles gebaut! Deine Zentrale ist fertig. Ich bin so stolz auf dich!', z_dreh: 'Zieh mit dem Finger. Dann dreht es sich.',
  g_0: 'Hallo! Schön, dass du da bist.', g_1: 'Da bist du ja!', g_2: 'Hallo, Chef!', g_3: 'Hey! Ich habe auf dich gewartet.', g_4: 'Willkommen zurück!', g_5: 'Alles ist bereit für dich.',
  n_platz0: 'Was bauen wir heute?', n_platz1: 'Ich habe von Buchstaben geträumt. Das große A hat geschnarcht.', n_platz2: 'Mein linker Fühler juckt. Dann passiert gleich etwas Lustiges.', n_platz3: 'Heute Morgen lag ein Stern in meinem Müsli.', n_platz4: 'Ich übe Pfeifen. Es klingt wie ein Teekessel.', n_platz5: 'Wer hat die Wolke da hingemalt?', n_platz6: 'Weißt du was? Du bist mein bester Mitarbeiter.', n_platz7: 'Ich wollte Kuchen backen. Jetzt ist der Ofen ein Roboter.', n_platz8: 'Auf meinem Planeten ist heute Purzeltag.', n_platz9: 'Kannst du auf einem Bein stehen? Ich falle immer um.',
  n_wache0: 'Ich wollte die Stange hoch rutschen. Das geht nicht.', n_wache1: 'Mein Helm hat zwei Löcher. Für die Fühler!', n_wache2: 'Mein Pausenbrot ist angebrannt. Zum Glück sind wir die Feuerwehr.', n_wache3: 'Der Schlauch hat sich verknotet. Oder ist das eine Schlange?', n_wache4: 'Der Notruf ist eins, eins, zwei. Merk dir das gut!', n_wache5: 'Ich habe das Auto geputzt. Jetzt bin ich schmutzig.', n_wache6: 'Tatütata! Das ist mein Lieblingswort.', n_wache7: 'Feuerwehrstiefel sind groß. Da passt mein ganzes Frühstück rein.',
  n_arena0: 'Auf meinem Planeten ist der Ball eckig.', n_arena1: 'Der Rasen kitzelt an den Zehen.', n_arena2: 'Ich habe dem Ball einen Namen gegeben. Er heißt Kugelbert.', n_arena3: 'Der Schiedsrichter hat seine Pfeife verschluckt. Jetzt pfeift er beim Lachen.', n_arena4: 'Einwurf, Eckball, Eis essen. So geht Fußball!', n_arena5: 'Ich bin im Abseits eingeschlafen.', n_arena6: 'Mein Trick heißt der doppelte Nilo. Ich falle zweimal hin.', n_arena7: 'Die Fans üben ein neues Lied. Es hat nur ein Wort: Tor!',
  n_labor0: 'Nicht auf den roten Knopf drücken! Na gut, doch.', n_labor1: 'Das hat nur ein bisschen geknallt.', n_labor2: 'Ich habe einen Toaster gebaut. Er toastet nur Socken.', n_labor3: 'Diese Maschine macht Lärm. Sonst kann sie nichts.', n_labor4: 'Wer Fehler macht, erfindet etwas Neues.', n_labor5: 'Mein Kaugummi hält das ganze Labor zusammen.', n_labor6: 'Ich suche eine Schraube. Sie sieht aus wie eine Schraube.', n_labor7: 'Der Roboter hat Schluckauf. Er sagt immer nur Piep.',
  n_hangar0: 'Socken sind lecker. Die roten sind scharf.', n_hangar1: 'Mein Raumschiff hat keine Hupe. Ich rufe einfach laut.', n_hangar2: 'Nach Hause sind es nur drei Milliarden Kilometer.', n_hangar3: 'Im Weltall gibt es kein Oben. Ich war stundenlang verwirrt.', n_hangar4: 'Auf dem Mond hüpft man sechsmal so hoch.', n_hangar5: 'Ein Komet hat mir gewinkt. Glaube ich.', n_hangar6: 'Ich parke rückwärts. Das dauert drei Tage.', n_hangar7: 'Sterne sind weit weg. Darum sehen sie so klein aus.',
  z_mehr: 'Geschafft für heute! Hast du noch Lust? Dann starte noch einen Einsatz.', z_mehr2: 'Du kannst noch einen Einsatz machen. Oder du hörst auf. Beides ist gut.', i_spind: 'Hier hängen unsere Jacken und Helme.',
  i_leitstelle: 'Hier ist die Leitstelle. Nilo, dein Pausenbrot ist fertig!', i_fans: 'Hörst du die Fans? Sie jubeln für dich!', i_kugel: 'Die Kugel rollt nach unten. Das macht die Schwerkraft.', i_gears: 'Das große Rad dreht langsam. Die kleinen Räder drehen schnell.',
  i_schaum: 'Viele kleine Blasen machen einen Berg aus Schaum.', i_spule: 'Ein Blitz ist Strom. Er springt durch die Luft.', i_robo: 'Der Roboter tanzt besser als ich!', i_teil: 'Da fehlt noch etwas.', i_kanone: 'Achtung! Fliegende Socken!',
  i_schiff: 'Drei, zwei, eins, los!', i_pflanze: 'Vorsicht! Sie beißt. Aber nur Socken.', i_socken: 'Eine Socke! Danke! Ich hatte Hunger.', i_holo: 'Der kleine Punkt da oben ist mein Zuhause.', i_drohne: 'Die Drohne sieht alles von oben.', i_leiter: 'So hoch wie ein Haus!'
};
for (const d of DINGE) ZSAETZE['d_' + d.id] = d.name.replace(/-/g, '').replace('Schnapppflanze', 'Schnapp-Pflanze');
for (const [o, n] of Object.entries(ORTE)) ZSAETZE['o_' + o] = n.replace(/-/g, '');
Object.assign(SAETZE, ZSAETZE);
Object.assign(KURZTEXT, { z_neuteil: 'Was willst du bauen?', z_teile: 'Was willst du bauen?', z_nureins: 'Ein neues Teil! Bau es ein.' });

// ---------- Genau lesen ----------
// Wort-Zwillinge: echte Wörter, die fast gleich aussehen. Nur wer genau liest, findet das richtige.
// Absichtlich nie falsch geschriebene Wörter, damit sich nichts Falsches einprägt.
const ZWILLINGE = Object.fromEntries(`
Hose:Do-se,Ha-se,Ro-se|Nase:Va-se,Ha-se,Na-del|Rose:Ho-se,Do-se,Ro-sen|Hase:Ho-se,Na-se,Va-se|Löwe:Mö-we,Lö-wen,Lö-cher|Käse:Kä-fer,Kä-fig,Ha-se|Eule:Beu-le,Keu-le,Ei-le|Seife:Sei-te,Sei-le,Rei-fen|Oma:O-pa,O-mas,Oh-ren|Lama:Da-me,La-ge,La-den|Sofa:So-fas,So-le,So-ße|Ameise:Rei-se,Mei-se,A-mei-sen
Besen:We-sen,Be-ton,Bee-ren|Vogel:Na-gel,Vö-gel,Ke-gel|Tiger:Tie-re,Re-gen,Fin-ger|Regen:De-gen,Re-gel,Se-gen|Eimer:Ei-fer,Leim,Ei-le|Leiter:Rei-ter,Le-der,Leim|Käfer:Kie-fer,Kä-fig,Kä-se|Reifen:Rei-sen,Sei-fen,Rei-he|Feder:Le-der,Fe-ger,Fie-ber|Augen:Au-ge,Au-to,Oh-ren|Kuchen:Kü-che,Kü-ken,Kno-chen
Helm:Halm,Heim,Hemd|Tor:Tür,Ton,Tau|Ball:Fall,Stall,Bett|Hund:Hand,Mund,Pfund|Lampe:Ram-pe,Lap-pen,Lam-pen|Ampel:Am-sel,Ap-fel,Tem-pel|Wolke:Wol-le,Wel-le,Wo-che|Insel:Pin-sel,I-gel,Am-sel|Palme:Pfan-ne,Pau-se,Hal-me|Pinsel:In-sel,Pin-ne,Win-kel|Hammer:Kam-mer,Hum-mer,Ham-ster|Messer:Was-ser,Mes-se,Mie-ter|Koffer:Kie-fer,Kä-fer,Kup-fer|Katze:Tat-ze,Kas-se,Ker-ze|Sonne:Ton-ne,Sah-ne,Non-ne|Würfel:Wür-mer,Wur-zel,Win-kel|Kerze:Kat-ze,Her-zen,Kur-ve|Affe:Waf-fe,Af-fen,Ap-fel|Tasse:Kas-se,Ta-sche,Mas-se|Anker:A-cker,En-kel,Aus-ter|Birne:Bie-ne,Bir-nen,Bir-ke|Jacke:Ba-cke,Za-cke,Ja-gu-ar|Panda:Pan-ne,Pan-zer,San-da-le
Blume:Blu-se,Bäu-me,Krü-mel|Krone:Droh-ne,Krä-ne,Boh-ne|Frosch:Frost,Fisch,Tisch|Stern:Stirn,Stein,Storch|Brot:Boot,Brett,Brust|Drache:Ra-che,Sa-che,Dros-sel|Spinne:Stim-me,Spit-ze,Span-ge|Brille:Gril-le,Ril-le,Bril-len|Kirsche:Kir-che,Kis-te,Kir-schen|Trommel:Him-mel,Trom-pe-te,Trep-pe|Schlange:Schlin-ge,Stan-ge,Zan-ge|Schnecke:Stre-cke,De-cke,Schne-cken|Schlüssel:Schüs-sel,Stie-le,Schlit-ten|Stiefel:Stie-le,Stu-fe,Strei-fen|Zwiebel:Gie-bel,Zwil-ling,Zwie-back|Pflaster:Las-ter,Pflan-ze,Pfos-ten|Traktor:Trak-to-ren,Trai-ner,Trau-ben|Zitrone:Zi-tro-nen,Ma-tro-se,Me-lo-ne
Fußball:Fuß-bad,Fuß-bo-den,Hand-ball|Feuerwehr:Feu-er-werk,Feu-er-holz,Feu-er-stein|Buchstaben:Buch-sei-ten,Buch-la-den,Buch-hal-ter|Regenbogen:Re-gen-man-tel,El-len-bo-gen,Re-gen-ton-ne|Feuerlöscher:Feu-er-wer-ker,Feu-er-lei-ter,Feu-er-stel-le|Schneemann:Schnee-ball,See-mann,Schnee-sturm|Fahrrad:Vor-rat,Fahr-bahn,Fahr-stuhl|Handschuhe:Haus-schu-he,Hand-tü-cher,Turn-schu-he|Eisenbahn:Au-to-bahn,Eis-bahn,Ei-sen-stan-ge|Krankenwagen:Kran-ken-haus,Kin-der-wa-gen,Kran-ken-bett|Taschenlampe:Ta-schen-tuch,Steh-lam-pe,Ta-schen-geld|Sonnenblume:Son-nen-schirm,But-ter-blu-me,Son-nen-bril-le
`.trim().split(/[|\n]/).map(z => { const [w, l] = z.split(':'); return [w, l.split(',')]; }));

// ---------- Laute ----------
// Reihenfolge = Lernweg. Dahinter die Buchstaben, die Kinder damit leicht verwechseln.
const LAUTE = Object.fromEntries('ei:ie,eu,au|m:n,w,l|b:d,p,g|ie:ei,e,u|sch:s,ch,st|n:m,l,r|au:ei,eu,o|d:b,g,t|f:w,b,s|eu:ei,au,ie|ch:sch,k,h|l:r,n,m|g:k,d,b|st:sp,sch,s|w:f,m,b|k:g,t,h|sp:st,sch,b|r:l,n,w|p:b,t,d|t:d,p,k|z:s,sch,k|h:k,r,n|ck:ch,t,g|pf:b,st,k'.split('|').map(z => { const [g, v] = z.split(':'); return [g, v.split(',')]; }));
// Stelle eines Lauts im Wort: [Silbe, Anfang, Länge] oder null. Einzelne Mitlaute zählen nicht am Silbenende, dort klingen sie oft anders.
const lautStelle = (w, g) => {
  for (const [i, s] of w.silben.entries()) {
    let p = 0; for (const x of s.toLowerCase().match(/sch|ch|ck|pf|^st|^sp|au|äu|eu|ei|ie|(.)\1|./g)) { const ende = g.length === 1 && p + 1 === s.length, nk = g === 'g' && /n$/.test(w.silben[i - 1] || ''); if (x === g && !ende && !nk && !(/^[rh]$/.test(g) && p)) return [i, p, g.length]; p += x.length; }
  }
  return null;
};

// Zusätzliche Wörter ohne Bild, damit jeder Laut oft genug vorkommt
const LAUTWOERTER = 'Zie-ge1 Bie-ne1 Rie-se1 Brief4 Haus3 Maus3 Baum3 Buch3 Milch3 Loch3 Beu-le1 Keu-le1 Freund4 Dorf3 Dach3 Do-se1 Spiel4 Spie-gel4 Sport4 Stein4 Stall4 Stock4 De-cke3 Sack3 Ba-cke3 Pferd4 Pfan-ne4 Pfeil4 Topf4 Kopf4'.split(' ').map(x => { const s = x.slice(0, -1), silben = s.split('-'); return { id: silben.join(''), silben, bild: '', stufe: +x.at(-1), laute: null, gruppe: '' }; });
const lautWort = id => WOERTER.find(w => w.id === id) || LAUTWOERTER.find(w => w.id === id);

// ---------- Befehle: lesen und sich bewegen ----------
// "Befehl|Bild|Stufe|leise": Die Bewegung klappt nur, wenn der Satz gelesen wurde.
const BEFEHLE = `
Sei ein Lö-we. Ru-fe laut!|🦁|1|
Sei ein Ha-se. Hüp-fe los!|🐇|1|
Ge-he lei-se wie O-ma.|👵|1|leise
Sei ei-ne Ra-ke-te. Flie-ge los!|🚀|1|
Sei ei-ne A-mei-se. Krab-be-le!|🐜|1|leise
Sei ei-ne Eu-le. Ru-fe lei-se!|🦉|1|leise
Sei ein Ti-ger. Ge-he ganz lei-se!|🐅|2|leise
Sei ein Vo-gel. Flie-ge zur Tür!|🐦|2|leise
Sei ein Ro-bo-ter. Ge-he zur Tür!|🤖|2|leise
Tu nur so: Stei-ge ei-ne Lei-ter hoch!|🪜|2|leise
Tu nur so: Fe-ge mit dem Be-sen!|🧹|2|leise
Sei ein Kä-fer. Leg dich auf den Rü-cken!|🐞|2|leise
Sei ein Pin-gu-in. Wat-sche-le zur Wand!|🐧|3|leise
Tu nur so: Schieß den Ball ins Tor!|⚽|3|
Sei ein Af-fe. Hüp-fe auf der Stel-le!|🐒|3|
Sei ein Hund. Lauf auf al-len Vie-ren!|🐕|3|leise
Tu nur so: Trag ei-nen schwe-ren Kof-fer!|🧳|3|leise
Tu nur so: Klop-fe mit dem Ham-mer!|🔨|3|leise
Sei ein Frosch. Hüp-fe drei-mal!|🐸|4|
Sei ei-ne Schlan-ge. Krie-che ü-ber den Bo-den!|🐍|4|leise
Spiel auf der Trom-mel. Dein Bauch ist die Trom-mel!|🥁|4|leise
Fahr mit dem Trak-tor um den Tisch.|🚜|4|leise
Sei ein Kro-ko-dil. Schnap-pe mit den Ar-men!|🐊|4|leise
Sei ei-ne Schne-cke. Krie-che ganz lang-sam!|🐌|4|leise
Leg dich auf den Rü-cken. Fahr Fahr-rad in der Luft!|🚲|5|leise
Flat-te-re wie ein Schmet-ter-ling durch das Zim-mer.|🦋|5|leise
Sei ei-ne Ei-sen-bahn. Dampf laut durch das Zim-mer!|🚂|5|
Zieh dir un-sicht-ba-re Hand-schu-he an.|🧤|5|leise
Steh ganz steif wie ein Schnee-mann. Zäh-le bis zehn!|⛄|5|leise
Tu nur so: Lösch ein Feu-er mit dem Feu-er-lö-scher!|🧯|5|leise
Tu nur so: Ma-che ein Fo-to!|📷|1|leise
Tu nur so: Iss ei-ne Ba-na-ne!|🍌|1|leise
Tu nur so: Ba-de mit Sei-fe!|🧼|1|leise
Sei ein U-fo. Flie-ge lei-se los!|🛸|1|leise`.trim().split('\n').map((z, i) => { const [text, bild, stufe, leise] = z.split('|'); return { id: 'b' + i, text, bild, stufe: +stufe, leise: !!leise }; });

// ---------- Lese-Check für Eltern ----------
// Vier gleich schwere Listen mit Wörtern, die in der App nicht geübt werden. So zeigt sich, ob das Lesen selbst besser wird.
const CHECK = ['Miete Hefe Lupe|Hafen Faden Ruder|Wand Gurke Tante|Schrank Bremse Strumpf|Spielplatz Geburtstag Regenjacke', 'Bude Kino Raupe|Gabel Boden Rasen|Mond Wunde Kante|Knopf Pflaume Schwester|Schwimmbad Weihnachten Bauernhof', 'Tube Hupe Leine|Nebel Hagel Maler|Bild Torte Kasten|Stuhl Flasche Schwanz|Bleistift Marmelade Straßenbahn', 'Säge Düne Kilo|Hobel Haken Pudel|Gold Farbe Mantel|Trick Glocke Strand|Apfelbaum Briefkasten Schultasche'].map(l => l.replace(/\|/g, ' ').split(' '));

Object.assign(SAETZE, {
  tonweg: 'Das hat mit dem Ton gerade nicht geklappt. Hör noch einmal, oder mach mit Nilo weiter.',
  unsicher: 'Ich bin mir nicht sicher, ob ich dich richtig verstanden habe. Lies das Wort noch mal.',
  pausiert: 'Pause! Alles ist gespeichert. Du kannst jederzeit weitermachen.',
  neustart: 'Willst du deinen Einsatz weitermachen, oder einen neuen anfangen?',
  laut0: 'Das ist dein Laut für heute. Er steckt in diesem Wort. Hör genau hin, und sprich nach.',
  laut: 'Hör gut zu. Was fehlt in dem Wort?',
  zwilling: 'Hör dir das Wort an. Wo steht es? Lies genau. Die Wörter sehen fast gleich aus.',
  zwilling2: 'Das Wort heißt anders. Ich lese es dir vor.',
  befehl: 'Lies den Befehl, und mach mit! Wenn du ein Wort nicht kennst, tippe darauf.',
  waswars: 'Welches Bild passt zu dem Befehl?',
  befehl2: 'Schau noch mal nach. Ich lese dir den Befehl vor.',
  echo: 'Diese Geschichte kennst du schon. Du liest sie noch mal vor. Such dir aus, wie!',
  echo2: 'Lies die ganze Geschichte laut vor. Wenn du willst, lese ich mit.',
  wahl: 'Du bestimmst! Was willst du jetzt machen?',
  halbzeit: 'Halbzeit! Hier ist schon deine erste Marke.',
  probe: 'Wir machen einen Probeflug. Lies das Wort, und tippe auf das Bild. Wenn du es nicht weißt, tippe auf das Fragezeichen.',
  // Hilfe in drei Schritten
  tipp_bild: 'Das passt noch nicht. Lies das Wort noch einmal, Silbe für Silbe.', tipp_anfang: 'Das passt noch nicht. Schau noch einmal auf den ersten Buchstaben.', tipp_mitte: 'Das passt noch nicht. Schau noch einmal genau in die Mitte.', tipp_ende: 'Das passt noch nicht. Schau noch einmal auf das Ende.',
  tipp_silbe: 'Das passt noch nicht. Hör noch einmal, welche Silbe fehlt.', tipp_laut: 'Das passt noch nicht. Hör noch einmal genau hin.', tipp_text: 'Das passt noch nicht. Lies noch einmal nach.', tipp_zahl: 'Das passt noch nicht. Sprich das Wort noch einmal langsam.',
  tipp_bauen: 'Noch nicht ganz. Lies deine Silben von vorn. Mit Zurück kannst du etwas ändern.', tipp_schreiben: 'Noch nicht ganz. Lies dein Wort von vorn. Mit Zurück kannst du etwas ändern.',
  modell: 'Ich mache es dir vor. Lies danach selbst.', hilf_silbe: 'Hör zu. Nur diese Silbe.', hilf_stelle: 'Ich zeige dir die Stelle. Hör noch einmal zu.', hilf_markiert: 'Ich habe dir die wichtige Stelle bunt gemacht. Schau genau hin.',
  zusammen: 'Das lösen wir zusammen. Schau, so passt es. Tippe darauf.', zusammen_bau: 'Das machen wir zusammen. Schau, so wird das Wort gebaut.',
  laut_h: 'Hör gut zu. Steckt dein Laut in dem Wort?', laut_h2: 'Hör noch einmal. Ich spreche es langsam.', laut_ja: 'Ja, hier steckt er drin.', laut_nein: 'Nein, hier steckt er nicht drin.',
  sitz: 'Das geht auch im Sitzen. Mach es einfach mit deinen Händen.', vorwoerter: 'Diese Wörter kommen gleich vor. Lies sie schon mal. Wenn du Hilfe brauchst, tippe darauf.',
  wechsel_ich: 'Ich bin dran. Tippe auf den gelben Knopf, dann lese ich.', wechsel_du: 'Jetzt bist du dran.', nachlesen: 'Und jetzt liest du.',
  freund: 'Hier wartet ein neuer Freund! Lies seinen Namen. Dann zeigt er sich.', freund_lumi: 'Das ist Lumi. Lumi will das ganze Weltall erkunden.', freund_mafu: 'Das ist Mafu. Mafu bastelt gern und findet tolle Sachen.', freund_panu: 'Das ist Panu. Panu löst gern Rätsel.',
  bib: 'Das sind deine Geschichten. Such dir eine aus.', bib_wie: 'Wie willst du lesen?', bib_kap: 'Hier sind die Kapitel. Du kannst weiterlesen, oder ein Kapitel noch einmal lesen.', antwort: 'Lies die Frage und die Wörter. Welches Wort passt?', mini: 'Heute nur eine Aufgabe? Auch das zählt!', gross: 'Ein großer Einsatz! Du schaffst das.',
  probeende: 'Der Probeflug ist geschafft! Jetzt weiß ich, welche Wörter gut für dich sind.'
});
Object.assign(KURZTEXT, { vorwoerter: 'Diese Wörter kommen gleich vor.', bib_kap: 'Welches Kapitel?', antwort: 'Welches Wort passt?', freund: 'Ein neuer Freund! Lies den Namen.', laut_h: 'Steckt dein Laut in dem Wort?', pausiert: 'Pause! Alles ist gespeichert.', neustart: 'Weitermachen, oder neu anfangen?', laut0: 'Dein Laut für heute.', laut: 'Was fehlt in dem Wort?', zwilling: 'Wo steht das Wort? Lies genau!', befehl: 'Lies und mach mit!', waswars: 'Welches Bild passt?', echo: 'Wie willst du vorlesen?', echo2: 'Lies laut vor.', wahl: 'Du bestimmst!', halbzeit: 'Halbzeit! Eine Marke!', probe: 'Lies das Wort. Welches Bild passt?', probeende: 'Probeflug geschafft!' });

// Kurze Ansagen: Wer eine Anleitung schon dreimal gehört hat, hört nur noch die kurze Fassung.
for (const [k, t] of Object.entries(KURZTEXT)) if (SAETZE[k] && SAETZE[k] !== t && !['pausiert', 'neustart', 'vorwoerter', 'freund', 'laut_h'].includes(k)) SAETZE['k_' + k] = t;

// ---------- Nilos Freunde ----------
// Neue Namen kann man nicht vom Bild raten. Die Figur zeigt sich erst nach dem Lesen. (Mafu statt Mofa: Mofa ist schon ein Wort.)
const FREUNDE = [{ id: 'lumi', silben: ['Lu', 'mi'], ab: 1 }, { id: 'mafu', silben: ['Ma', 'fu'], ab: 4 }, { id: 'panu', silben: ['Pa', 'nu'], ab: 8 }].map(f => ({ ...f, name: f.silben.join('') }));

// ---------- Elterncheck ----------
// Kurz und ohne Zeit: Wörter und Sätze je Stufe, die in der App sonst nicht vorkommen
const ELTERNCHECK = [
  ['Wiese Made Limo Taube Note|Rabe Mode Judo Lehne Limonade|Pute Solo Wabe Sauna Papa', 'Papa hat Limo. Die Limo ist gut.|Da ist ein Rabe. Er ist laut.|Mama mag die Wiese. Da ist ein Hase.'],
  ['Mutter Kabel Zebra Esel Möbel|Räuber Nudel Segel Wagen Bauer|Biber Löffel Mauer Zucker Jäger', 'Der Esel mag Zucker. Er frisst ihn auf.|Der Räuber hat einen Löffel.|Die Mutter ruft den Bauer an.'],
  ['Korb Fenster Tinte Wald Kissen|Garten Pilz Suppe Teller Berg|Nest Winter Karte Mütze Feld', 'Im Garten ist ein Nest. Da sind vier Vögel.|Im Winter ist es kalt. Tim holt die Mütze.|Die Suppe ist heiß. Lisa macht das Fenster auf.'],
  ['Kleid Brücke Schwein Traube Glas|Schwert Zweig Straße Kran Blatt|Gras Kreide Schnabel Platz Pflug', 'Das Schwein frisst gern Trauben.|Unter der Brücke liegt ein Schwert.|Der Vogel hat einen Zweig im Schnabel.'],
  ['Wasserhahn Kindergarten Luftballon Sandkasten Bilderbuch|Kühlschrank Zahnbürste Suppenteller Tannenbaum Fingernagel|Waschmaschine Lesezeichen Fensterbank Bilderrahmen Fußgänger', 'Der Luftballon fliegt über den Kindergarten.|Die Zahnbürste liegt im Kühlschrank.|Das Lesezeichen steckt im Bilderbuch.']
].map(([w, s]) => { const S1 = s.split('|'); return w.split('|').map((l, i) => ({ w: l.split(' '), s: S1[i] })); });
