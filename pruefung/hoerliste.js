// Schreibt pruefung/HOERLISTE.md: was ein Mensch anhören sollte, das Wichtigste zuerst. Aufruf: node pruefung/hoerliste.js
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..'), lies = f => fs.readFileSync(path.join(W, f), 'utf8');
const D = new Function(['woerter.js', 'abenteuer.js', 'bilder.js', 'welt.js'].map(lies).join('\n').replace(/'use strict';/g, '') + '\nreturn { WOERTER, LAUTWOERTER, SAETZE, BILDER };')(), V = JSON.parse(lies('sprache.json'));
const csv = Object.fromEntries(lies('aufnahmen.csv').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).slice(1).map(z => { const t = z.split(';'); return [t[0], t]; }));
const offen = new Set(Object.values(V.dateien).flatMap(d => Object.entries(d.clips).filter(([, c]) => c[2]).map(([k]) => k))), kurz = Object.entries(V.silben).flatMap(([w, s]) => s.map((x, i) => x[2] ? [w, i] : null).filter(Boolean));
const hoerwort = new Set([...D.LAUTWOERTER.map(w => 'w:' + w.id), ...D.WOERTER.map(w => 'w:' + w.id)]);
const z = k => `- [ ] „${csv[k]?.[1] ?? k.slice(2)}“ (Prüfprogramm verstand: „${csv[k]?.[5] || 'nichts Eindeutiges'}“)`, A = [...offen].filter(k => k[0] !== 'l' && hoerwort.has(k)), B = [...offen].filter(k => k[0] !== 'l' && !hoerwort.has(k)), L = [...offen].filter(k => k[0] === 'l');
const neu = Object.keys(V.geaendert || {}).filter(k => k[0] === 'w' && !offen.has(k) && hoerwort.has(k)).slice(0, 12);
fs.writeFileSync(path.join(__dirname, 'HOERLISTE.md'), `# Hörliste

Bitte auf dem Gerät des Kindes anhören, einmal über den Lautsprecher und einmal mit den Kopfhörern, die ihr benutzt.
In der App: „Eltern“, „Stimme“. Mit ✓ bestätigen, mit ✕ aussortieren oder mit dem roten Punkt selbst einsprechen.

## 1. Zuerst: Wörter, die das Kind nur hört

Bei Laut-Radar, Feuer löschen und König finden muss man das Wort hören, um die Aufgabe zu lösen.

${A.map(z).join('\n') || 'Hier ist nichts offen.'}
${kurz.length ? `\nSehr kurze Silben:\n\n${kurz.map(([w, i]) => `- [ ] „${w}“, ${i + 1}. Silbe`).join('\n')}\n` : ''}
## 2. Stichprobe: neu eingesprochene Wortenden

Bei diesen Wörtern fehlte früher der letzte Laut. Ist er jetzt deutlich zu hören?

${neu.map(z).join('\n') || 'Keine.'}

## 3. Wörter und Sätze, die auch auf dem Bildschirm stehen

${B.map(z).join('\n') || 'Hier ist nichts offen.'}

## 4. Einzelne Laute (${L.length})

Die App spricht sie erst vor, wenn du sie bestätigt hast. Ein guter Laut ist kurz und rein: „mmm“, nicht „em“.

## 5. So prüfst du, ob der Ton abbricht

- [ ] Eine lange Ansage ganz anhören, ohne zu tippen.
- [ ] Zehn Aufgaben hintereinander machen. Bricht irgendwo ein Wort ab?
- [ ] Während Nilo spricht den Bildschirm sperren und wieder öffnen.
- [ ] Während Nilo spricht die Kopfhörer abziehen oder Bluetooth ausschalten.
- [ ] Flugmodus einschalten, die App neu öffnen, eine Geschichte vorlesen lassen.
- [ ] Mit dem Mikrofon ein Wort lesen und danach „Hören“ antippen. Ist die Stimme normal laut?

Bricht etwas ab: „Eltern“, „Mehr“, „Fehlersuche beim Ton“ einschalten, die Stelle wiederholen, Protokoll kopieren.
`); console.log(`Hörliste: ${A.length} wichtige, ${B.length} weitere, ${L.length} Laute, ${kurz.length} kurze Silben`);
