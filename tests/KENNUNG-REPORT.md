# Kennung (Version 2.1): Tests

Chromium headless, Start per file://, alle Schritte über die echte Oberfläche. Alle Namen erfunden (tests/make-kennung.mjs).

## Vertausch: zwei Dokumente nach gleicher Vorlage, Schlüssel über Kreuz
### DOCX: anonymisiert_A492.docx + schluessel_A492.json / anonymisiert_T67X.docx + schluessel_T67X.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: docx: Dateinamen tragen die Kennung – anonymisiert_A492.docx, schluessel_A492.json
- OK: docx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: A492, Schlüsseldatei: T67X). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: docx: umbenannt (bericht.docx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung A492 passt.
- OK: docx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: A492, Schlüsseldatei: T67X). Es wir
- OK: docx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung A492 passt.
### XLSX: anonymisiert_J2S9.xlsx + schluessel_J2S9.json / anonymisiert_4A6Y.xlsx + schluessel_4A6Y.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: xlsx: Dateinamen tragen die Kennung – anonymisiert_J2S9.xlsx, schluessel_J2S9.json
- OK: xlsx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: J2S9, Schlüsseldatei: 4A6Y). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: xlsx: umbenannt (bericht.xlsx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung J2S9 passt.
- OK: xlsx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: J2S9, Schlüsseldatei: 4A6Y). Es wir
- OK: xlsx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung J2S9 passt.
### TXT: anonymisiert_6Z95.txt + schluessel_6Z95.json / anonymisiert_2X4P.txt + schluessel_2X4P.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: txt: Dateinamen tragen die Kennung – anonymisiert_6Z95.txt, schluessel_6Z95.json
- OK: txt: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 6Z95, Schlüsseldatei: 2X4P). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: txt: umbenannt (notiz.txt) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung 2X4P. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: txt: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 6Z95 passt.
### CSV: anonymisiert_R7R8.csv + schluessel_R7R8.json / anonymisiert_697U.csv + schluessel_697U.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: csv: Dateinamen tragen die Kennung – anonymisiert_R7R8.csv, schluessel_R7R8.json
- OK: csv: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: R7R8, Schlüsseldatei: 697U). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: csv: umbenannt (notiz.csv) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung 697U. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: csv: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung R7R8 passt.

## Widerspruch zwischen Eigenschaft und Dateiname
- OK: Datei mit Eigenschaft K1, aber Namen K2 + Schlüssel K1 → Eigenschaft gilt (grün), Widerspruch wird gezeigt – Kennung – Kennung A492 passt. Die Eigenschaft in der Datei (A492) und der Dateiname (T67X) widersprechen sich; es gilt die Eigenschaft.
- OK: dieselbe Datei + Schlüssel K2 → rot (Eigenschaft K1 gilt), Widerspruch wird gezeigt – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: A492, Schlüsseldatei: T67X). Es wird nichts erzeugt. Lade die Schlüsseldatei mit der Kennung A4

## Schlüsseldatei aus Version 2.0 (ohne Kennung)
- übersprungen (keine index.html der Version 2.0 angegeben)

## Veralteter Schlüssel (nach dem Schlüssel noch einen Treffer geändert)
- OK: Nach der Änderung: neue Kennung sofort in den Dateikarten, „2 Datei speichern“ gesperrt – anonymisiert_7K25.docx → anonymisiert_3W44.docx
- OK: Alter und neuer Schlüssel haben verschiedene Kennungen – 7K25 / 3W44
- OK: ALTER Schlüssel + neue Datei → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 3W44, Schlüsseldatei: 7K25). Es wird nichts erzeugt. La
- OK: neuer Schlüssel + neue Datei → grün – Kennung – Kennung 3W44 passt.

## Bearbeitung in LibreOffice (Inhalt geändert, dann in LibreOffice gespeichert)
- OK: docx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft A492, erwartet A492
- OK: docx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung A492 passt.
- OK: xlsx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft J2S9, erwartet J2S9
- OK: xlsx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung J2S9 passt.
- Microsoft Word und Excel selbst: **durch Code ungeprüft**.

## Doppellauf: Inhalt gleich, Kennung verschieden
- OK: docx: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: docx: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_9Y5X.docx / anonymisiert_472F.docx
- OK: txt: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: txt: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_9T2H.txt / anonymisiert_9N9D.txt
- OK: Erneutes Laden derselben Datei und „Nächstes Dokument“ ergeben jeweils eine neue Kennung – 73N4, 2Q5G, K25X

## Zufalls-Beweis
- OK: Kennung entsteht nur in src/ui/kennung.js (newKennung) aus crypto.getRandomValues; alle Aufrufe ohne Dokumentdaten – Aufrufe in app.js: newKennung(), newKennung()
- OK: Mit festem Ersatz-Zufall gleiche Kennung vor und nach dem Laden eines Dokuments (kein Dokumentinhalt geht ein) – A3C5 / A3C5
- OK: 1000 Kennungen: nur erlaubte Zeichen, nie zwei Buchstaben nebeneinander
- Zeichen genutzt: 32 von 32. Je Buchstabe 54–81-mal, je Ziffer 288–304-mal (Ziffern häufiger, weil nie zwei Buchstaben nebeneinander stehen; innerhalb der Gruppe gleichmäßig).
- Mögliche Kennungen: 163 840. Doppelte unter 1000: 1 (erwartet rund 3).
- OK: Grobe Gleichverteilung innerhalb der Buchstaben und der Ziffern – Buchstaben 54–81, Ziffern 288–304

Prüfungen: 37 von 37 bestanden.
Netzwerkanfragen außer lokalen Dateien: 0.
