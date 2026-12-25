# Kennung (Version 2.1): Tests

Chromium headless, Start per file://, alle Schritte über die echte Oberfläche. Alle Namen erfunden (tests/make-kennung.mjs).

## Vertausch: zwei Dokumente nach gleicher Vorlage, Schlüssel über Kreuz
### DOCX: anonymisiert_W4P2.docx + schluessel_W4P2.json / anonymisiert_5V37.docx + schluessel_5V37.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: docx: Dateinamen tragen die Kennung – anonymisiert_W4P2.docx, schluessel_W4P2.json
- OK: docx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: W4P2, Schlüsseldatei: 5V37). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: docx: umbenannt (bericht.docx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung W4P2 passt.
- OK: docx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: W4P2, Schlüsseldatei: 5V37). Es wir
- OK: docx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung W4P2 passt.
### XLSX: anonymisiert_H88P.xlsx + schluessel_H88P.json / anonymisiert_Y2K5.xlsx + schluessel_Y2K5.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: xlsx: Dateinamen tragen die Kennung – anonymisiert_H88P.xlsx, schluessel_H88P.json
- OK: xlsx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: H88P, Schlüsseldatei: Y2K5). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: xlsx: umbenannt (bericht.xlsx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung H88P passt.
- OK: xlsx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: H88P, Schlüsseldatei: Y2K5). Es wir
- OK: xlsx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung H88P passt.
### TXT: anonymisiert_A36S.txt + schluessel_A36S.json / anonymisiert_A6L6.txt + schluessel_A6L6.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: txt: Dateinamen tragen die Kennung – anonymisiert_A36S.txt, schluessel_A36S.json
- OK: txt: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: A36S, Schlüsseldatei: A6L6). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: txt: umbenannt (notiz.txt) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung A6L6. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: txt: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung A36S passt.
### CSV: anonymisiert_5D5P.csv + schluessel_5D5P.json / anonymisiert_4S2G.csv + schluessel_4S2G.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: csv: Dateinamen tragen die Kennung – anonymisiert_5D5P.csv, schluessel_5D5P.json
- OK: csv: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 5D5P, Schlüsseldatei: 4S2G). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: csv: umbenannt (notiz.csv) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung 4S2G. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: csv: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 5D5P passt.

## Widerspruch zwischen Eigenschaft und Dateiname
- OK: Datei mit Eigenschaft K1, aber Namen K2 + Schlüssel K1 → Eigenschaft gilt (grün), Widerspruch wird gezeigt – Kennung – Kennung W4P2 passt. Die Eigenschaft in der Datei (W4P2) und der Dateiname (5V37) widersprechen sich; es gilt die Eigenschaft.
- OK: dieselbe Datei + Schlüssel K2 → rot (Eigenschaft K1 gilt), Widerspruch wird gezeigt – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: W4P2, Schlüsseldatei: 5V37). Es wird nichts erzeugt. Lade die Schlüsseldatei mit der Kennung W4

## Schlüsseldatei aus Version 2.0 (ohne Kennung)
- übersprungen (keine index.html der Version 2.0 angegeben)

## Veralteter Schlüssel (nach dem Schlüssel noch einen Treffer geändert)
- OK: Nach der Änderung: neue Kennung sofort in den Dateikarten, „2 Datei speichern“ gesperrt – anonymisiert_9J8Z.docx → anonymisiert_P8M7.docx
- OK: Alter und neuer Schlüssel haben verschiedene Kennungen – 9J8Z / P8M7
- OK: ALTER Schlüssel + neue Datei → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: P8M7, Schlüsseldatei: 9J8Z). Es wird nichts erzeugt. La
- OK: neuer Schlüssel + neue Datei → grün – Kennung – Kennung P8M7 passt.

## Bearbeitung in LibreOffice (Inhalt geändert, dann in LibreOffice gespeichert)
- OK: docx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft W4P2, erwartet W4P2
- OK: docx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung W4P2 passt.
- OK: xlsx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft H88P, erwartet H88P
- OK: xlsx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung H88P passt.
- Microsoft Word und Excel selbst: **durch Code ungeprüft**.

## Doppellauf: Inhalt gleich, Kennung verschieden
- OK: docx: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: docx: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_K64R.docx / anonymisiert_4K3Y.docx
- OK: txt: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: txt: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_D85T.txt / anonymisiert_9L6C.txt
- OK: Erneutes Laden derselben Datei und „Nächstes Dokument“ ergeben jeweils eine neue Kennung – R3A8, L883, 3H2Z

## Zufalls-Beweis
- OK: Kennung entsteht nur in src/ui/kennung.js (newKennung) aus crypto.getRandomValues; alle Aufrufe ohne Dokumentdaten – Aufrufe in app.js: newKennung(), newKennung()
- OK: Mit festem Ersatz-Zufall gleiche Kennung vor und nach dem Laden eines Dokuments (kein Dokumentinhalt geht ein) – A3C5 / A3C5
- OK: 1000 Kennungen: nur erlaubte Zeichen, nie zwei Buchstaben nebeneinander
- Zeichen genutzt: 32 von 32. Je Buchstabe 55–88-mal, je Ziffer 265–320-mal (Ziffern häufiger, weil nie zwei Buchstaben nebeneinander stehen; innerhalb der Gruppe gleichmäßig).
- Mögliche Kennungen: 163 840. Doppelte unter 1000: 2 (erwartet rund 3).
- OK: Grobe Gleichverteilung innerhalb der Buchstaben und der Ziffern – Buchstaben 55–88, Ziffern 265–320

Prüfungen: 37 von 37 bestanden.
Netzwerkanfragen außer lokalen Dateien: 0.
