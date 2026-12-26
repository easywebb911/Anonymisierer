# Kennung (Version 2.1): Tests

Chromium headless, Start per file://, alle Schritte über die echte Oberfläche. Alle Namen erfunden (tests/make-kennung.mjs).

## Vertausch: zwei Dokumente nach gleicher Vorlage, Schlüssel über Kreuz
### DOCX: anonymisiert_N99U.docx + schluessel_N99U.json / anonymisiert_9E3L.docx + schluessel_9E3L.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: docx: Dateinamen tragen die Kennung – anonymisiert_N99U.docx, schluessel_N99U.json
- OK: docx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: N99U, Schlüsseldatei: 9E3L). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: docx: umbenannt (bericht.docx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung N99U passt.
- OK: docx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: N99U, Schlüsseldatei: 9E3L). Es wir
- OK: docx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung N99U passt.
### XLSX: anonymisiert_X6C2.xlsx + schluessel_X6C2.json / anonymisiert_U8N8.xlsx + schluessel_U8N8.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: xlsx: Dateinamen tragen die Kennung – anonymisiert_X6C2.xlsx, schluessel_X6C2.json
- OK: xlsx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: X6C2, Schlüsseldatei: U8N8). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: xlsx: umbenannt (bericht.xlsx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung X6C2 passt.
- OK: xlsx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: X6C2, Schlüsseldatei: U8N8). Es wir
- OK: xlsx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung X6C2 passt.
### TXT: anonymisiert_8W8E.txt + schluessel_8W8E.json / anonymisiert_D3J9.txt + schluessel_D3J9.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: txt: Dateinamen tragen die Kennung – anonymisiert_8W8E.txt, schluessel_8W8E.json
- OK: txt: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 8W8E, Schlüsseldatei: D3J9). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: txt: umbenannt (notiz.txt) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung D3J9. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: txt: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 8W8E passt.
### CSV: anonymisiert_2K7L.csv + schluessel_2K7L.json / anonymisiert_N7H6.csv + schluessel_N7H6.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: csv: Dateinamen tragen die Kennung – anonymisiert_2K7L.csv, schluessel_2K7L.json
- OK: csv: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 2K7L, Schlüsseldatei: N7H6). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: csv: umbenannt (notiz.csv) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung N7H6. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: csv: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 2K7L passt.

## Widerspruch zwischen Eigenschaft und Dateiname
- OK: Datei mit Eigenschaft K1, aber Namen K2 + Schlüssel K1 → Eigenschaft gilt (grün), Widerspruch wird gezeigt – Kennung – Kennung N99U passt. Die Eigenschaft in der Datei (N99U) und der Dateiname (9E3L) widersprechen sich; es gilt die Eigenschaft.
- OK: dieselbe Datei + Schlüssel K2 → rot (Eigenschaft K1 gilt), Widerspruch wird gezeigt – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: N99U, Schlüsseldatei: 9E3L). Es wird nichts erzeugt. Lade die Schlüsseldatei mit der Kennung N9

## Schlüsseldatei aus Version 2.0 (ohne Kennung)
- übersprungen (keine index.html der Version 2.0 angegeben)

## Veralteter Schlüssel (nach dem Schlüssel noch einen Treffer geändert)
- OK: Nach der Änderung: neue Kennung sofort in den Dateikarten, „2 Datei speichern“ gesperrt – anonymisiert_S84X.docx → anonymisiert_T732.docx
- OK: Alter und neuer Schlüssel haben verschiedene Kennungen – S84X / T732
- OK: ALTER Schlüssel + neue Datei → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: T732, Schlüsseldatei: S84X). Es wird nichts erzeugt. La
- OK: neuer Schlüssel + neue Datei → grün – Kennung – Kennung T732 passt.

## Bearbeitung in LibreOffice (Inhalt geändert, dann in LibreOffice gespeichert)
- OK: docx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft N99U, erwartet N99U
- OK: docx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung N99U passt.
- OK: xlsx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft X6C2, erwartet X6C2
- OK: xlsx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung X6C2 passt.
- Microsoft Word und Excel selbst: **durch Code ungeprüft**.

## Doppellauf: Inhalt gleich, Kennung verschieden
- OK: docx: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: docx: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_47Q6.docx / anonymisiert_2C3Y.docx
- OK: txt: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: txt: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_K4P4.txt / anonymisiert_Z84F.txt
- OK: Erneutes Laden derselben Datei und „Nächstes Dokument“ ergeben jeweils eine neue Kennung – 5Z3U, K3H6, B24H

## Zufalls-Beweis
- OK: Kennung entsteht nur in src/ui/kennung.js (newKennung) aus crypto.getRandomValues; alle Aufrufe ohne Dokumentdaten – Aufrufe in app.js: newKennung(), newKennung()
- OK: Mit festem Ersatz-Zufall gleiche Kennung vor und nach dem Laden eines Dokuments (kein Dokumentinhalt geht ein) – A3C5 / A3C5
- OK: 1000 Kennungen: nur erlaubte Zeichen, nie zwei Buchstaben nebeneinander
- Zeichen genutzt: 32 von 32. Je Buchstabe 47–91-mal, je Ziffer 264–306-mal (Ziffern häufiger, weil nie zwei Buchstaben nebeneinander stehen; innerhalb der Gruppe gleichmäßig).
- Mögliche Kennungen: 163 840. Doppelte unter 1000: 2 (erwartet rund 3).
- OK: Grobe Gleichverteilung innerhalb der Buchstaben und der Ziffern – Buchstaben 47–91, Ziffern 264–306

Prüfungen: 37 von 37 bestanden.
Netzwerkanfragen außer lokalen Dateien: 0.
