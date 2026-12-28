# Änderungsbericht

## Phase B: Lernlogik, Lesehilfen, Freunde, Elternbereich (Dezember 2026)

### Bestandsaufnahme

Auch hier wurde jeder Punkt zuerst am alten Stand nachgestellt.

| Befund im alten Stand | Jetzt |
|---|---|
| Wert 0 galt als „nie geübt“ | 0 und „nie geübt“ sind getrennt |
| Ein Wort galt als sicher, wenn Lesen oder Schreiben klappte | Lesen und Schreiben zählen getrennt |
| Ein Stufenwechsel schrieb den alten Verlauf um | der Verlauf wird nie verändert |
| Bei knappem Vorrat kamen schwerere Wörter, im Lautradar bis Stufe 4 | es wiederholt sich lieber ein Wort |
| Im Lautradar war die richtige Antwort beim Hören immer Ja | gleich viele Ja und Nein |
| Bei „Genau lesen“ verriet das Bild die Lösung | das Bild kommt erst nach der Antwort |

### Neu für das Kind

- Drei Größen: Mini (1 Aufgabe), Kurz (3), Groß (5). Oben steht zum Beispiel „2 von 5“. Mini und Kurz bringen 1 Marke, Groß 2.
- Zwischen den Aufgaben: „Kurz bewegen“ und „Für heute fertig“, beides freiwillig.
- Hilfe in drei Schritten: Hinweis, gezielte Hilfe, zusammen lösen. Niemand bleibt stecken.
- Wort bauen: „Zurück“ nimmt eine Silbe weg und zählt nicht als Fehler.
- Lies und mach: „Tu nur so“ bei Leiter und Co., dazu „Im Sitzen“ und „Vorlesen“.
- Geschichten: schwere Wörter vorher in Silben, abwechselnd lesen, nachlesen, Lesefenster.
- Neue Freunde: Lumi, Mafu und Panu. Das Kind liest zuerst den Namen, dann erscheint das Bild. In der Vorgabe hieß Mafu an einigen Stellen „Mofa“.
- Bibliothek: Gelesene Geschichten lassen sich jederzeit noch einmal lesen.

### Neu für Eltern

- Lernstand: Lesen und Schreiben mit eigener Stufe, Verlauf und Vorschlag, was als Nächstes dran ist.
- „Wörter“: Trainingswörter (pausieren, herausnehmen, hinzufügen) und Schulwörter mit Vorschau.
- „Lesen einstellen“: Stufen festhalten, Lesefenster, Schrift, Größe, Abstand, Silbenbögen, Fokusmodus.
- „Prüfen“: Lese-Check, Elterncheck mit ungeübten Wörtern, Probeflug. Der Probeflug legt die Stufe nur beim allerersten Start fest, danach ist er ein Hinweis.
- „Mehr“: Bericht ohne Namen, eigene Wörter und PIN. Eine Sicherung wird vor dem Laden gezeigt und erst nach Bestätigung übernommen. Verlauf und anderes lassen sich einzeln löschen.

### Gespeicherte Daten

`lesewache1` und alle alten Felder bleiben, `schema` ist jetzt 3. Vor der ersten Umstellung wird der alte Stand als `lesewache1-vor-b` abgelegt. Neu sind:

- `prot`, `pnr`, `abNr`: Verlauf mit Tag, Bereich, Übung, Wort, Art und Stufe, höchstens 1500 Einträge
- `stufeS`, `fest`: Schreibstufe (beginnt mit der bisherigen Stufe) und festgehaltene Stufen
- `training`, `freunde`, `echeck`, `probeErg`
- `umfang`, `fokus`, `fenster`, `fensterArt`, `schrift`, `groesse`, `zeile`, `boegen`

Für die Stufenempfehlung zählen nur Versuche ab Phase B. Die erste Empfehlung kommt deshalb erst nach mehreren Übungstagen.

### Zurück zur Fassung aus Phase A

Den vorigen Commit bei GitHub wiederherstellen und in `sw.js` die Nummer auf 9 erhöhen. Vorher den laufenden Einsatz beenden. Die alte Fassung liest den neuen Stand und ignoriert die neuen Felder.

### Prüfen

`node pruefung/phase_b.js 8123` testet Lernlogik, Übungen, Lesen und Elternbereich. `pruefe.js` prüft jetzt auch Wortvorrat, Laute, Freunde und Elterncheck.

### Noch von einem Menschen zu prüfen

- Neue Aufnahmen anhören: Panu, Lumi, „Tu nur so“-Sätze, siehe `pruefung/HOERLISTE.md`
- Safari auf dem Gerät des Kindes, getestet wurde nur Chromium
- Ob Lesefenster, Schrift und Länge zum Kind passen

## Phase A: Ton, Mikrofon, Einsatz speichern (Dezember 2026)

### Bestandsaufnahme

Jeder Punkt wurde zuerst am alten Stand nachgestellt und erst danach geändert.

| Befund im alten Stand | Nachweis | Jetzt |
|---|---|---|
| Hielt das Gerät den Ton an, galt die Ansage nach 1,5 s als gehört | 5,6 s lange Ansage nach 2,3 s „fertig“ | gilt als gestört, es erscheint „Noch einmal“ |
| Abbruch und echtes Ende lösten dieselbe Fortsetzung aus | bestätigt | vier Ergebnisse, nur `completed` gilt als gehört |
| Nilos Sprüche brachen Ansagen ab | bestätigt | Rangfolge: Hörwunsch und Aufgabe, dann Lob, dann Sprüche |
| Fehler der Gerätestimme galten als gesprochen | bestätigt | gilt als Fehler |
| Letzter Laut fehlte bei Wörtern auf t oder d („Hund“, „Brot“) | Prüfprogramm verstand „Hun“, „Bro“ | Wörter neu eingesprochen und am fertigen Schnitt geprüft |
| Mikrofon blieb nach 15 s eingeschaltet | bestätigt | geht in jedem Fall aus |
| „Reiter“ zählte als „Leiter“ | bestätigt | gilt als unsicher, das Kind darf es wiederholen |
| Wörter eines Satzes zählten in beliebiger Reihenfolge | bestätigt | Reihenfolge zählt, Wiederholungen stören nicht |
| Einsatznummer sprang 1, 0, 1 | bestätigt | Nummer ist im Einsatz gespeichert |
| Angefangener Einsatz war am nächsten Tag weg | bestätigt | bleibt, auf die einzelne Aufgabe genau |

Nicht bestätigt: ungültige Zeiten im Verzeichnis der Aufnahmen. Alle Schnitte liegen in ihrer Datei, keiner überlappt.

### Neu für das Kind

- Der Lautsprecher-Knopf ist ein Stopp-Knopf, solange Nilo spricht.
- Pause geht jederzeit (Knopf oben links), danach „Weitermachen“ oder „Für heute fertig“.
- Streikt der Ton: „Noch einmal“, „Mit Hilfe“ oder „Überspringen“. Das zählt nie als Lesefehler.
- „Ich habe gelesen“ geht immer auch ohne Mikrofon.
- Knöpfe, die noch nicht dran sind, sind grau sichtbar und springen nicht mehr ins Bild.

### Neu für Eltern

- „Eltern“, „Mehr“, „Fehlersuche beim Ton“: Tonprotokoll der letzten 30 Wiedergaben. Normal aus, nur auf dem Gerät, ohne eigene Wörter.
- Der Lernstand nennt getrennt, was nicht gezählt wurde.
- Bestätigte Aufnahmen bleiben bestätigt, solange sich genau diese Aufnahme nicht ändert.

### Gespeicherte Daten

Der Schlüssel `lesewache1` und alle alten Felder bleiben. Neu sind:

- `schema: 2` als Kennzeichen der Fassung
- `neben`: nicht gewertete Aufgaben (Tag, Übung, Wort, Grund), höchstens 300
- `diagnose`: Tonprotokoll an oder aus
- `halb`: merkt sich eine schon ausgezahlte Halbzeit-Marke
- im Einsatz: `nr` (Nummer), `j` (Aufgabe innerhalb der Station), `z` (Zwischenwerte)

Vor der ersten Umstellung wird der alte Stand als `lesewache1-vorher` abgelegt. Ein unlesbarer Stand kommt nach `lesewache1-defekt` und wird nicht überschrieben.

### Zurück zur alten Fassung

Den vorigen Commit bei GitHub wiederherstellen und in `sw.js` die Nummer auf 8 erhöhen, damit die Geräte die alte Fassung neu laden. Die alte Fassung kann den neuen Spielstand lesen, sie ignoriert die neuen Felder.

### Prüfen

- `node pruefung/pruefe.js` vergleicht Texte, Tondateien, Verzeichnis und Offline-Liste.
- `node pruefung/phase_a.js 8123` testet Ton, Mikrofon und Einsatz im Browser. Dafür den Ordner auf Port 8123 ausliefern, Playwright wird gebraucht.

### Noch von einem Menschen zu prüfen

Siehe `pruefung/HOERLISTE.md`. Ohne diese Hörprobe auf dem Gerät des Kindes ist Phase A nicht abgeschlossen.
