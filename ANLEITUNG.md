# Lesewache auf iPhone und iPad bringen

Die App besteht nur aus Dateien. Es gibt keinen Server, keine Anmeldung und kein Tracking. Nur wenn du das Mikrofon einschaltest, wertet der Browser die Aufnahme aus, je nach Gerät auf Servern von Apple oder Google.

1. Den Inhalt dieses Ordners auf einen Webspace mit https laden, am besten in einen eigenen Unterordner.
   Geeignet sind zum Beispiel der eigene Webspace, GitHub Pages oder Netlify.
2. Die Adresse auf dem iPhone oder iPad in Safari öffnen.
3. „Teilen“ antippen, dann „Zum Home-Bildschirm“.
4. Die App ab jetzt nur noch über das neue Symbol starten. Beim ersten Start muss das Gerät online sein, danach geht es auch offline. Die Räume lädt die App in den ersten Minuten im Hintergrund nach.
5. Mikrofon: Die Spracherkennung funktioniert nur, wenn die Lesewache direkt in Safari geöffnet ist. In der App vom Home-Bildschirm gibt Apple sie nicht frei, dort wird getippt. Der Lernstand ist in Safari und in der Home-Bildschirm-App getrennt, also am besten bei einem Weg bleiben.
6. Unter „Eltern“ eine PIN festlegen und die Belohnungen anpassen.

Der Lernstand liegt nur auf dem jeweiligen Gerät. Zum Sichern oder Umziehen: „Eltern“, „Mehr“, „Als Datei speichern“, dann auf dem anderen Gerät „Datei öffnen“. Alternativ geht es mit dem Code.

Dort lassen sich auch Geräusche abschalten und die Bilder auf „Ruhig“ stellen.

## So ist der Lernweg aufgebaut

- Probeflug: Beim ersten Start sucht die App mit höchstens 20 Wörtern die passende Stufe. Später ist er nur ein Hinweis. Er steht unter „Eltern“, „Prüfen“.
- Einer am Tag reicht. Wer Lust hat, darf mehr: Unter „Eltern“, „Mehr“ steht, wie viele Einsätze am Tag möglich sind (voreingestellt 3).
- Drei Größen vor jedem Einsatz: Mini mit 1 Station, Kurz mit 3, Groß mit 5. Groß besteht aus:
  1. Lies und mach: einen Befehl lesen und sich dazu bewegen
  2. Laut-Radar: ein Laut und seine Buchstaben, zum Beispiel ei, sch oder b
  3. Du bestimmst: Genau lesen, Elfmeter oder Feuer löschen
  4. Du bestimmst beim Schreiben, oder eine bekannte Geschichte noch einmal vorlesen
  5. Das nächste Kapitel aus Nilos Abenteuer, mit Frage
- Pause geht jederzeit mit dem Knopf oben links. Jede fertige Aufgabe ist gespeichert, auch über Nacht.
- Zur Halbzeit gibt es die erste Marke. Falsche Antworten kosten nie etwas.
- Hilfe kommt in Schritten: Hinweis, gezielte Hilfe, zusammen lösen. Gelöst mit Hilfe zählt nicht als allein gekonnt.
- Wörter, bei denen Hilfe nötig war, kommen als Trainingswörter an anderen Tagen wieder.
- Lesen und Schreiben haben eigene Stufen. Unter „Eltern“, „Lesen einstellen“ lassen sie sich festhalten.
- Lese-Check: Alle zwei Wochen liest das Kind 15 ungeübte Wörter vor. Das zeigt, ob das Lesen selbst besser wird.

Die App ersetzt keine Lerntherapie.

## Stimme

Die App liest auf vier Arten vor:

- Normal: ganze Wörter und Sätze. Beim Vorlesen leuchtet das Wort auf, das gerade klingt.
- Langsam: mit der Schnecke, bei einzelnen Wörtern durch zweimaliges Antippen. Die Tonhöhe bleibt gleich.
- In Silben: aus einem langsam gesprochenen Wort geschnitten, damit die Betonung stimmt.
- Laut für Laut: echte Laute, keine Buchstabennamen.

Während des Vorlesens gibt es Pause, Weiter und „noch mal von vorn“. Der Lautsprecher-Knopf stoppt eine laufende Ansage.

Streikt der Ton, bietet Nilo „Noch einmal“, „Mit Hilfe“ und „Überspringen“ an. Das zählt nicht als Lesefehler. Für die Fehlersuche gibt es unter „Eltern“, „Mehr“ ein Tonprotokoll.

Woher der Ton kommt, in dieser Reihenfolge: eigene Aufnahme der Eltern, Aufnahme aus dem Ordner `ton`, Stimme des Geräts als Notlösung.

Alle Aufnahmen sind computererzeugt und wurden von einem Programm geprüft, nicht von einem Menschen. Bitte unter „Eltern“, „Stimme“ hineinhören. Einzelne Laute spricht die App erst vor, wenn du sie dort bestätigt oder selbst eingesprochen hast. Klingt etwas falsch: aussortieren oder mit dem roten Punkt selbst aufnehmen. Eigene Aufnahmen bleiben auf dem Gerät. Als Datei gesichert lassen sie sich auf ein anderes Gerät übertragen.

## Hochladen bei GitHub

Beim ersten Mal: Im Browser gehen höchstens 100 Dateien auf einmal. Deshalb hat das GitHub-Paket vier Ordner. Jeweils den Inhalt des Ordners hochladen, in der Reihenfolge 1 bis 4.

Beim Aktualisieren: Nur den Inhalt des Ordners `hochladen` aus dem Update-Paket hochladen, den Ordner `ton` als ganzen Ordner. Gleichnamige Dateien werden ersetzt, der Lernstand auf dem Gerät bleibt. Die alte Datei `sprache.mp3` wird nicht mehr gebraucht und kann gelöscht werden. Danach die App zweimal öffnen, dann ist die neue Fassung da.

## Inhalte ändern

- Wörter und gesprochene Sätze stehen in `woerter.js`, dort auch die einzelnen Geschichten. Der Ton liegt im Ordner `ton`. `sprache.json` ist das zentrale Verzeichnis: Es ordnet jedem Satz, Wort und Laut seine Tondatei und die Zeitmarken zu. `aufnahmen.csv` listet alle Aufnahmen mit Text, Stimme und Prüfergebnis auf.
- Vor dem Hochladen `node pruefung/pruefe.js` ausführen. Es findet fehlende Aufnahmen und Dateien, die nicht zusammenpassen.
- Nach jeder Änderung in `sw.js` die Nummer im Namen erhöhen, sonst zeigen die Geräte die alte Fassung.

## Ein neues Abenteuer schreiben

Alle Abenteuer stehen in `abenteuer.js`, oben in der Datei ist erklärt, was jedes Feld bedeutet. Ein neues Abenteuer hängst du unten in der Liste an, die App selbst musst du nicht ändern. Die `id` eines veröffentlichten Abenteuers darf sich nie ändern, daran hängt der Fortschritt. Danach fehlen noch die Aufnahmen. Ohne sie spricht die Stimme des Geräts, und `pruefe.js` meldet, was fehlt.

## Lizenzen

- Stimmen: computererzeugt mit Supertonic 3 von Supertone (Modell: Lizenz OpenRAIL-M). Der Hinweis „computererzeugt“ muss in der App bleiben.
- Schrift: Andika (SIL Open Font License), siehe `andika-lizenz.txt`
- Wortbilder: Fotos unter CC BY 2.0, Urheber und Quellen in `bildnachweis.txt`. Diese Datei muss dabei bleiben. Was dort nicht steht, ist selbst gerendert.
- Lumi, Mafu, Panu und das Titelbild zum Mini-Ufo: computererzeugt für diese App
- Nilo, die Zentrale mit allen Räumen, Fahrzeugen und Maschinen: eigens für diese App gerendert

## Technik

- Alles läuft im Browser: HTML, CSS, JavaScript, WebGL und Canvas. Es gibt keinen Server, keinen Schlüssel, keine fremden Bibliotheken und keinen Build-Schritt. Der Ordner kann so, wie er ist, zu GitHub Pages.
- `zentrale.js` enthält den Platz, die vier Räume, die Einsatzbesprechung, das Bauen und was beim Antippen passiert.
- `buehne.js` zeichnet die Räume mit WebGL. Jeder Raum in `bild/z` hat ein Bild und ein Tiefenbild (`-t`). Jedes Teil ist ein eigener Bildstreifen mit Licht und Schatten, dazu die Maße in `welt.js`. Ein Raum lädt nur die Teile, die schon gebaut sind. Wird das Gerät langsam, sinkt die Auflösung von selbst. Ohne WebGL wird flach gezeichnet.
- `lernen.js` enthält Laut-Radar, Genau lesen, Lies und mach, Noch mal lesen, die Zusammenstellung der Einsätze, Probeflug und Lese-Check. Laute, ähnliche Wörter und Befehle stehen in `woerter.js`.
- `lernstand.js` enthält Verlauf, Wortauswahl, Trainingswörter und Stufen. `lesen.js` enthält Geschichten, Abenteuer, Lesefenster, Freunde und Bibliothek. `abenteuer.js` enthält nur die Texte der Abenteuer.
- `effekte.js` enthält Wasser, Funken, Blitze, Konfetti, Nilos Bewegungen und alle Geräusche.
- Neue Teile und Geschichten der vier Orte stehen am Ende von `woerter.js`.
- Der Spielstand liegt im localStorage unter `lesewache1`. Stände der früheren Fassung werden übernommen: Für jeden alten Einsatz gibt es ein Teil zum Bauen.
- Ist am Gerät „Bewegung reduzieren“ eingeschaltet, bleibt fast alles ruhig.
- Was sich geändert hat, steht in `AENDERUNGEN.md`. Tests und Hörliste liegen in `pruefung`.
