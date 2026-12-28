# Kennung (Version 2.1): Tests

Chromium headless, Start per file://, alle Schritte über die echte Oberfläche. Alle Namen erfunden (tests/make-kennung.mjs).

## Vertausch: zwei Dokumente nach gleicher Vorlage, Schlüssel über Kreuz
### DOCX: anonymisiert_T63E.docx + schluessel_T63E.json / anonymisiert_X8G6.docx + schluessel_X8G6.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: docx: Dateinamen tragen die Kennung – anonymisiert_T63E.docx, schluessel_T63E.json
- OK: docx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: T63E, Schlüsseldatei: X8G6). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: docx: umbenannt (bericht.docx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung T63E passt.
- OK: docx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: T63E, Schlüsseldatei: X8G6). Es wir
- OK: docx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung T63E passt.
### XLSX: anonymisiert_634E.xlsx + schluessel_634E.json / anonymisiert_W49R.xlsx + schluessel_W49R.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: xlsx: Dateinamen tragen die Kennung – anonymisiert_634E.xlsx, schluessel_634E.json
- OK: xlsx: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 634E, Schlüsseldatei: W49R). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: xlsx: umbenannt (bericht.xlsx) + eigener Schlüssel → grün (Kennung aus der Eigenschaft) – Kennung – Kennung 634E passt.
- OK: xlsx: umbenannt + fremder Schlüssel → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 634E, Schlüsseldatei: W49R). Es wir
- OK: xlsx: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 634E passt.
### TXT: anonymisiert_5N5E.txt + schluessel_5N5E.json / anonymisiert_36K8.txt + schluessel_36K8.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: txt: Dateinamen tragen die Kennung – anonymisiert_5N5E.txt, schluessel_5N5E.json
- OK: txt: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 5N5E, Schlüsseldatei: 36K8). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: txt: umbenannt (notiz.txt) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung 36K8. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: txt: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 5N5E passt.
### CSV: anonymisiert_2F5V.csv + schluessel_2F5V.json / anonymisiert_T4K8.csv + schluessel_T4K8.json
- Anonymisierter Text beider Dokumente gleich: ja (ohne Kennung wäre der Vertausch nicht zu erkennen)
- OK: csv: Dateinamen tragen die Kennung – anonymisiert_2F5V.csv, schluessel_2F5V.json
- OK: csv: Datei 1 + Schlüssel 2 (Originalname) → rot und gesperrt, seit 3.4.0 ohne Häkchen – „Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 2F5V, Schlüsseldatei: T4K8). Es wird nichts erzeugt. La…“; bisherige Prüfung allein: Urteil „passend“; kein Häkchen angeboten: true
- OK: csv: umbenannt (notiz.csv) + Schlüssel 2 → bernstein mit Abhaken – „Im Dokument steht keine Kennung. Die Schlüsseldatei hat die Kennung T4K8. Prüfe, ob beide zusammengehören.…“; bisherige Prüfung: „passend“
- OK: csv: richtiges Paar → grün, Rückbau exakt – Kennung – Kennung 2F5V passt.

## Widerspruch zwischen Eigenschaft und Dateiname
- OK: Datei mit Eigenschaft K1, aber Namen K2 + Schlüssel K1 → Eigenschaft gilt (grün), Widerspruch wird gezeigt – Kennung – Kennung T63E passt. Die Eigenschaft in der Datei (T63E) und der Dateiname (X8G6) widersprechen sich; es gilt die Eigenschaft.
- OK: dieselbe Datei + Schlüssel K2 → rot (Eigenschaft K1 gilt), Widerspruch wird gezeigt – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: T63E, Schlüsseldatei: X8G6). Es wird nichts erzeugt. Lade die Schlüsseldatei mit der Kennung T6

## Schlüsseldatei aus Version 2.0 (ohne Kennung)
- übersprungen (keine index.html der Version 2.0 angegeben)

## Veralteter Schlüssel (nach dem Schlüssel noch einen Treffer geändert)
- OK: Nach der Änderung: neue Kennung sofort in den Dateikarten, „2 Datei speichern“ gesperrt – anonymisiert_B53C.docx → anonymisiert_952V.docx
- OK: Alter und neuer Schlüssel haben verschiedene Kennungen – B53C / 952V
- OK: ALTER Schlüssel + neue Datei → rot und blockiert – Diese Schlüsseldatei gehört zu einem anderen Dokument (Dokument: 952V, Schlüsseldatei: B53C). Es wird nichts erzeugt. La
- OK: neuer Schlüssel + neue Datei → grün – Kennung – Kennung 952V passt.

## Bearbeitung in LibreOffice (Inhalt geändert, dann in LibreOffice gespeichert)
- OK: docx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft T63E, erwartet T63E
- OK: docx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung T63E passt.
- OK: xlsx: nach Änderung und Speichern in LibreOffice ist die Kennung noch da – Eigenschaft 634E, erwartet 634E
- OK: xlsx: LibreOffice-Datei (umbenannt) + Schlüssel → grün – Kennung – Kennung 634E passt.
- Microsoft Word und Excel selbst: **durch Code ungeprüft**.

## Doppellauf: Inhalt gleich, Kennung verschieden
- OK: docx: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: docx: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_B44G.docx / anonymisiert_388Q.docx
- OK: txt: Inhalt beider Läufe gleich (Kennung ausgenommen), Schlüssel gleich (Kennung ausgenommen)
- OK: txt: Kennungen beider Läufe verschieden, Dateinamen unterscheiden sich nur in der Kennung – anonymisiert_3Y4R.txt / anonymisiert_Z3E8.txt
- OK: Erneutes Laden derselben Datei und „Nächstes Dokument“ ergeben jeweils eine neue Kennung – 2T6Q, 8C8V, 9T27

## Zufalls-Beweis
- OK: Kennung entsteht nur in src/ui/kennung.js (newKennung) aus crypto.getRandomValues; alle Aufrufe ohne Dokumentdaten – Aufrufe in app.js: newKennung(), newKennung()
- OK: Mit festem Ersatz-Zufall gleiche Kennung vor und nach dem Laden eines Dokuments (kein Dokumentinhalt geht ein) – A3C5 / A3C5
- OK: 1000 Kennungen: nur erlaubte Zeichen, nie zwei Buchstaben nebeneinander
- Zeichen genutzt: 32 von 32. Je Buchstabe 51–83-mal, je Ziffer 277–319-mal (Ziffern häufiger, weil nie zwei Buchstaben nebeneinander stehen; innerhalb der Gruppe gleichmäßig).
- Mögliche Kennungen: 163 840. Doppelte unter 1000: 3 (erwartet rund 3).
- OK: Grobe Gleichverteilung innerhalb der Buchstaben und der Ziffern – Buchstaben 51–83, Ziffern 277–319

Prüfungen: 37 von 37 bestanden.
Netzwerkanfragen außer lokalen Dateien: 0.
