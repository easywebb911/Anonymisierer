# Kennung (Version 2.1): Tests

Chromium headless, Start per file://, alle Schritte über die echte Oberfläche. Alle Namen erfunden (tests/make-kennung.mjs).

## Vertausch: zwei Dokumente nach gleicher Vorlage, Schlüssel über Kreuz
### DOCX: anonymisiert_3K7J.docx + schluessel_3K7J.json / anonymisiert_8M8C.docx + schluessel_8M8C.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: docx: Dateinamen tragen die Kennung – anonymisiert_3K7J.docx, schluessel_3K7J.json
- OK: docx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 3K7J, Schlüsseldatei: 8M8C). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: docx: umbenannt (bericht.docx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung 3K7J passt.
- OK: docx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 3K7J, Schlüsseldatei: 8M8C). Es wir
- OK: docx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 3K7J passt.
### XLSX: anonymisiert_X3G7.xlsx + schluessel_X3G7.json / anonymisiert_A4Q3.xlsx + schluessel_A4Q3.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: xlsx: Dateinamen tragen die Kennung – anonymisiert_X3G7.xlsx, schluessel_X3G7.json
- OK: xlsx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: X3G7, Schlüsseldatei: A4Q3). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: xlsx: umbenannt (bericht.xlsx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung X3G7 passt.
- OK: xlsx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: X3G7, Schlüsseldatei: A4Q3). Es wir
- OK: xlsx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung X3G7 passt.
### TXT: anonymisiert_4Q4B.txt + schluessel_4Q4B.json / anonymisiert_L37Y.txt + schluessel_L37Y.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: txt: Dateinamen tragen die Kennung – anonymisiert_4Q4B.txt, schluessel_4Q4B.json
- OK: txt: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 4Q4B, Schlüsseldatei: L37Y). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: txt: umbenannt (notiz.txt) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung L37Y. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: txt: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 4Q4B passt.
### CSV: anonymisiert_L36R.csv + schluessel_L36R.json / anonymisiert_E2S4.csv + schluessel_E2S4.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: csv: Dateinamen tragen die Kennung – anonymisiert_L36R.csv, schluessel_L36R.json
- OK: csv: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: L36R, Schlüsseldatei: E2S4). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: csv: umbenannt (notiz.csv) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung E2S4. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: csv: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung L36R passt.

## Widerspruch zwischen Eigenschaft und Dateiname
- OK: Datei mit Eigenschaft K1, aber Namen K2 + Schlüssel K1 → Eigenschaft gilt (grün), Widerspruch wird gezeigt – Kennung – Kennung 3K7J passt. Die Eigenschaft in der Datei (3K7J) und der Dateiname (8M8C) widersprechen sich; es gilt die Eigenschaft.
- OK: dieselbe Datei + Schlüssel K2 → rot (Eigenschaft K1 gilt), Widerspruch wird gezeigt – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 3K7J, Schlüsseldatei: 8M8C). Es wird nichts erzeugt. Lade die Schlüsseldatei mit der Kennung 3K

## Schlüsseldatei aus Version 2.0 (ohne Kennung)
- übersprungen (keine index.html der Version 2.0 angegeben)

## Veralteter Schlüssel (nach dem Schlüssel noch einen Treffer geändert)
- OK: Nach der Änderung: neue Kennung sofort in den Dateikarten, „2 Datei speichern“ gesperrt – anonymisiert_H34D.docx → anonymisiert_8B99.docx
- OK: Alter und neuer Schlüssel haben verschiedene Kennungen – H34D / 8B99
- OK: ALTER Schlüssel + neue Datei → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 8B99, Schlüsseldatei: H34D). Es wird nichts erzeugt. La
- OK: neuer Schlüssel + neue Datei → grün – Kennung – Kennung 8B99 passt.

## Bearbeitung in LibreOffice (Inhalt geändert, dann in LibreOffice gespeichert)
- OK: docx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft 3K7J, erwartet 3K7J
- OK: docx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung 3K7J passt.
- OK: xlsx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft X3G7, erwartet X3G7
- OK: xlsx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung X3G7 passt.
- Microsoft Word und Excel selbst: **durch Code ungeprüft**.

## Doppellauf: Inhalt gleich, Kennung verschieden
- OK: docx: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: docx: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_758A.docx / anonymisiert_P22F.docx
- OK: txt: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: txt: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_N3C6.txt / anonymisiert_S4S6.txt
- OK: Erneutes Laden derselben Datei und „Nächstes Dokument“ ergeben jeweils eine neue Kennung – H82E, 5545, C299

## Zufalls-Beweis
- OK: Kennung entsteht nur in src/ui/kennung.js (newKennung) aus crypto.getRandomValues; alle Aufrufe ohne Dokumentdaten – Aufrufe in app.js: newKennung(), newKennung()
- OK: Mit festem Ersatz-Zufall gleiche Kennung vor und nach dem Laden eines Dokuments (kein Dokumentinhalt geht ein) – A3C5 / A3C5
- OK: 1000 Kennungen: nur erlaubte Zeichen, nie zwei Buchstaben nebeneinander
- Zeichen genutzt: 32 von 32. Je Buchstabe 55–79-mal, je Ziffer 273–314-mal (Ziffern häufiger, weil nie zwei Buchstaben nebeneinander stehen; innerhalb der Gruppe gleichmäßig).
- Mögliche Kennungen: 163 840. Doppelte unter 1000: 4 (erwartet rund 3).
- OK: Grobe Gleichverteilung innerhalb der Buchstaben und der Ziffern – Buchstaben 55–79, Ziffern 273–314

Prüfungen: 37 von 37 bestanden.
Netzwerkanfragen außer lokalen Dateien: 0.
