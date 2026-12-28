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

- Probeflug: Beim ersten Start sucht die App mit höchstens 20 Wörtern die passende Stufe. Wer schon übt, startet ihn unter „Eltern“, „Lese-Check“.
- Ein ganzer Einsatz hat 5 kurze Stationen, ein kurzer 3:
  1. Lies und mach: einen Befehl lesen und sich dazu bewegen
  2. Laut-Radar: ein Laut und seine Buchstaben, zum Beispiel ei, sch oder b
  3. Du bestimmst: Genau lesen, Elfmeter oder Feuer löschen
  4. Du bestimmst beim Schreiben, oder eine bekannte Geschichte noch einmal vorlesen
  5. Eine kurze Geschichte mit Frage
- Zur Halbzeit gibt es die erste Marke. Falsche Antworten kosten nie etwas.
- Hilfe kommt in Schritten: erst selbst lesen, dann Wörter antippen, dann vorlesen lassen.
- Lese-Check: Alle zwei Wochen liest das Kind 15 ungeübte Wörter vor. Das zeigt, ob das Lesen selbst besser wird.

Die App ersetzt keine Lerntherapie.

## Hochladen bei GitHub

Im Browser gehen höchstens 100 Dateien auf einmal. Deshalb hat das GitHub-Paket vier Ordner. Jeweils den Inhalt des Ordners hochladen, in der Reihenfolge 1 bis 4. Wer die frühere Fassung schon hochgeladen hat, lädt alle vier noch einmal hoch, denn diesmal sind auch die Wortbilder neu. Gleichnamige Dateien werden ersetzt, der Lernstand auf dem Gerät bleibt. Alte Bilder wie `wache-b-0.webp` dürfen liegen bleiben.

## Inhalte ändern

- Wörter und gesprochene Sätze stehen in `woerter.js`, dort auch die Funksprüche. Der Ton liegt in `sprache.mp3` und im Ordner `ton`, die Zeitmarken in `sprache.json`. Sätze ohne Aufnahme spricht die Stimme des Geräts.
- Nach jeder Änderung in `sw.js` die Nummer im Namen erhöhen, sonst zeigen die Geräte die alte Fassung.

## Lizenzen

- Stimme: Thorsten-Voice (CC0), erzeugt mit Piper
- Schrift: Andika (SIL Open Font License), siehe `andika-lizenz.txt`
- Wortbilder: Fotos unter CC BY 2.0, Urheber und Quellen in `bildnachweis.txt`. Diese Datei muss dabei bleiben. Was dort nicht steht, ist selbst gerendert.
- Nilo, die Zentrale mit allen Räumen, Fahrzeugen und Maschinen: eigens für diese App gerendert

## Technik

- Alles läuft im Browser: HTML, CSS, JavaScript, WebGL und Canvas. Es gibt keinen Server, keinen Schlüssel, keine fremden Bibliotheken und keinen Build-Schritt. Der Ordner kann so, wie er ist, zu GitHub Pages.
- `zentrale.js` enthält den Platz, die vier Räume, die Einsatzbesprechung, das Bauen und was beim Antippen passiert.
- `buehne.js` zeichnet die Räume mit WebGL. Jeder Raum in `bild/z` hat ein Bild und ein Tiefenbild (`-t`). Jedes Teil ist ein eigener Bildstreifen mit Licht und Schatten, dazu die Maße in `welt.js`. Ein Raum lädt nur die Teile, die schon gebaut sind. Wird das Gerät langsam, sinkt die Auflösung von selbst. Ohne WebGL wird flach gezeichnet.
- `lernen.js` enthält Laut-Radar, Genau lesen, Lies und mach, Noch mal lesen, die Zusammenstellung der Einsätze, Probeflug und Lese-Check. Laute, ähnliche Wörter und Befehle stehen in `woerter.js`.
- `effekte.js` enthält Wasser, Funken, Blitze, Konfetti, Nilos Bewegungen und alle Geräusche.
- Neue Teile und Geschichten der vier Orte stehen am Ende von `woerter.js`.
- Der Spielstand liegt im localStorage unter `lesewache1`. Stände der früheren Fassung werden übernommen: Für jeden alten Einsatz gibt es ein Teil zum Bauen.
- Ist am Gerät „Bewegung reduzieren“ eingeschaltet, bleibt fast alles ruhig.
