# Klicks beim Prüfen und gleiches Ergebnis (Version 2.15.0 gegen 2.14.0)

Oberfläche in Chromium, Modus „Person A“, je Dokument von vorn; der Nutzer entscheidet immer richtig. 61 Abschnitte aus tests/korpus, korpus2, korpus3, korpus4 als TXT und 8 Dateien, dazu korpus5 einzeln. In der Liste wird der billigere Weg gezählt („Alle anhaken“ oder einzeln) plus „Übernehmen“. Alle Namen sind erfunden.

## 1a. „Unsichere Treffer ersetzen“ an

Je Zelle: Median / Höchstwert / Summe der Klicks je Dokument.

| Gruppe | Dokumente | Namensfragen vorher | Namensfragen nachher | alle Klicks vorher | alle Klicks nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher | Dokumente mit Liste |
|---|---|---|---|---|---|---|---|---|---|---|
| korpus | 15 | 1 / 3 / 22 | 1 / 3 / 22 | 3 / 6 / 41 | 3 / 6 / 41 | 1 / 1 / 11 | 1 / 1 / 11 | 1 / 3 / 19 | 2 / 3 / 20 | 13 |
| korpus2 | 12 | 1 / 3 / 18 | 1 / 3 / 18 | 2 / 3 / 23 | 2 / 4 / 24 | 0 / 1 / 4 | 0 / 1 / 5 | 0 / 2 / 6 | 0 / 2 / 7 | 3 |
| korpus3 | 18 | 0 / 1 / 6 | 0 / 1 / 6 | 1 / 5 / 22 | 1 / 7 / 25 | 1 / 5 / 16 | 1 / 7 / 19 | 1 / 5 / 23 | 1 / 7 / 26 | 1 |
| korpus4 | 16 | 0 / 1 / 1 | 0 / 1 / 1 | 1,5 / 5 / 31 | 1,5 / 5 / 31 | 1 / 5 / 30 | 1 / 5 / 30 | 3 / 5 / 40 | 3 / 5 / 40 | 0 |
| **alle 61 Texte** | 61 | 1 / 3 / 47 | 1 / 3 / 47 | 2 / 6 / 117 | 2 / 7 / 121 | 1 / 5 / 61 | 1 / 7 / 65 | 1 / 5 / 88 | 1 / 7 / 93 | 17 |
| **8 Dateien** | 8 | 1 / 2 / 8 | 1 / 2 / 8 | 4 / 9 / 30 | 4 / 9 / 30 | 1 / 3 / 10 | 1 / 3 / 10 | 3,5 / 10 / 34 | 3,5 / 10 / 34 | 4 |
| korpus5 | 14 | 0 / 2 / 4 | 0 / 2 / 5 | 0 / 2 / 7 | 1,5 / 8 / 33 | 0 / 1 / 2 | 1 / 8 / 27 | 0 / 6 / 7 | 3 / 8 / 44 | 0 |

| Datei | Namensfragen: Klicks vorher | nachher | alle Klicks vorher | nachher |
|---|---|---|---|---|
| protokoll.docx | 2 | 2 | 9 | 9 |
| protokoll.pdf | 2 | 2 | 5 | 5 |
| anmeldung.docx | 1 | 1 | 4 | 4 |
| anmeldung.pdf | 1 | 1 | 4 | 4 |
| mitarbeiter.xlsx | 2 | 2 | 5 | 5 |
| mitarbeiter.csv | 0 | 0 | 0 | 0 |
| stammdaten.xlsx | 0 | 0 | 2 | 2 |
| stammdaten.csv | 0 | 0 | 1 | 1 |

| Korpus 5 | Namensfragen vorher | nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher |
|---|---|---|---|---|---|---|
| 5-p1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-p2 | 0 | 0 | 1 | 8 | 1 | 8 |
| 5-p3 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-p4 | 0 | 1 | 0 | 4 | 0 | 4 |
| 5-p5 | 0 | 0 | 0 | 3 | 0 | 6 |
| 5-p6 | 0 | 0 | 0 | 7 | 0 | 7 |
| 5-q1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-q2 | 2 | 2 | 0 | 1 | 0 | 1 |
| 5-q3 | 1 | 1 | 1 | 1 | 6 | 6 |
| 5-q4 | 0 | 0 | 0 | 1 | 0 | 6 |
| 5-q5 | 1 | 1 | 0 | 1 | 0 | 3 |
| 5-q6 | 0 | 0 | 0 | 1 | 0 | 3 |
| 5-q7 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-q8 | 0 | 0 | 0 | 0 | 0 | 0 |

Fünf Dokumente mit den meisten Klicks für Namensfragen nachher: 1-tabelle 3 → 3; 1-liste 3 → 3; 1-kurse2 3 → 3; 2-notiz 3 → 3; 2-vertretung 3 → 3

- OK: an: 64 Dokumente – gleiche Stellen, gleiche Umschaltungen, gleiche Antworten, gleiche Listen, Ausgabe („Person A“ und rückbaufähig) und Schlüsseldatei gleich – 227 Antworten verglichen; Schlüsseldatei mit format,formatVersion,warnung,hinweis,modus,quelle,platzhalter,personen,einrichtungen
- OK: an: 1-rundmail – erlaubter Unterschied: ersetzt –; Sammelfrage Büro – ersetzt –; Sammelfrage Büro
- OK: an: 2-notiz – erlaubter Unterschied: ersetzt Reuter; Sammelfrage Reuter – ersetzt Reuter; Sammelfrage Reuter
- OK: an: 2-konferenz – erlaubter Unterschied: ersetzt Ben; Sammelfrage – – ersetzt Ben; Sammelfrage –
- OK: an: 3-liste – erlaubter Unterschied: ersetzt Hummel; Sammelfrage Hummel – ersetzt Hummel; Sammelfrage Hummel
- OK: an: 3-notiz – erlaubter Unterschied: ersetzt Storch, Lechner; Sammelfrage Storch, Lechner – ersetzt Storch, Lechner; Sammelfrage Storch, Lechner
- OK: an: kein Wort weniger ersetzt oder in der Sammelfrage als in der Vorversion (auch korpus5)
- OK: an: kein Dokument braucht mehr Klicks für Namensfragen als vorher; mehr Klicks insgesamt nur die 5 Dokumente mit erlaubtem Unterschied (Sammelfrage)

## 1b. „Unsichere Treffer ersetzen“ aus

Je Zelle: Median / Höchstwert / Summe der Klicks je Dokument.

| Gruppe | Dokumente | Namensfragen vorher | Namensfragen nachher | alle Klicks vorher | alle Klicks nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher | Dokumente mit Liste |
|---|---|---|---|---|---|---|---|---|---|---|
| korpus | 15 | 1 / 3 / 22 | 1 / 3 / 22 | 3 / 6 / 41 | 3 / 6 / 41 | 1 / 1 / 11 | 1 / 1 / 11 | 1 / 3 / 19 | 2 / 3 / 20 | 13 |
| korpus2 | 12 | 1 / 3 / 18 | 1 / 3 / 18 | 2 / 3 / 23 | 2 / 4 / 24 | 0 / 1 / 4 | 0 / 1 / 5 | 0 / 2 / 6 | 0 / 2 / 7 | 3 |
| korpus3 | 18 | 0 / 1 / 6 | 0 / 1 / 6 | 1 / 5 / 22 | 1 / 7 / 25 | 1 / 5 / 16 | 1 / 7 / 19 | 1 / 5 / 23 | 1 / 7 / 26 | 1 |
| korpus4 | 16 | 0 / 1 / 1 | 0 / 1 / 1 | 1,5 / 5 / 31 | 1,5 / 5 / 31 | 1 / 5 / 30 | 1 / 5 / 30 | 3 / 5 / 40 | 3 / 5 / 40 | 0 |
| **alle 61 Texte** | 61 | 1 / 3 / 47 | 1 / 3 / 47 | 2 / 6 / 117 | 2 / 7 / 121 | 1 / 5 / 61 | 1 / 7 / 65 | 1 / 5 / 88 | 1 / 7 / 93 | 17 |
| **8 Dateien** | 8 | 1 / 2 / 8 | 1 / 2 / 8 | 4 / 9 / 30 | 4 / 9 / 30 | 1 / 3 / 10 | 1 / 3 / 10 | 3,5 / 10 / 34 | 3,5 / 10 / 34 | 4 |
| korpus5 | 14 | 0 / 2 / 4 | 0 / 2 / 5 | 0 / 2 / 7 | 1,5 / 8 / 33 | 0 / 1 / 2 | 1 / 8 / 27 | 0 / 6 / 7 | 3 / 8 / 44 | 0 |

| Datei | Namensfragen: Klicks vorher | nachher | alle Klicks vorher | nachher |
|---|---|---|---|---|
| protokoll.docx | 2 | 2 | 9 | 9 |
| protokoll.pdf | 2 | 2 | 5 | 5 |
| anmeldung.docx | 1 | 1 | 4 | 4 |
| anmeldung.pdf | 1 | 1 | 4 | 4 |
| mitarbeiter.xlsx | 2 | 2 | 5 | 5 |
| mitarbeiter.csv | 0 | 0 | 0 | 0 |
| stammdaten.xlsx | 0 | 0 | 2 | 2 |
| stammdaten.csv | 0 | 0 | 1 | 1 |

| Korpus 5 | Namensfragen vorher | nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher |
|---|---|---|---|---|---|---|
| 5-p1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-p2 | 0 | 0 | 1 | 8 | 1 | 8 |
| 5-p3 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-p4 | 0 | 1 | 0 | 4 | 0 | 4 |
| 5-p5 | 0 | 0 | 0 | 3 | 0 | 6 |
| 5-p6 | 0 | 0 | 0 | 7 | 0 | 7 |
| 5-q1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-q2 | 2 | 2 | 0 | 1 | 0 | 1 |
| 5-q3 | 1 | 1 | 1 | 1 | 6 | 6 |
| 5-q4 | 0 | 0 | 0 | 1 | 0 | 6 |
| 5-q5 | 1 | 1 | 0 | 1 | 0 | 3 |
| 5-q6 | 0 | 0 | 0 | 1 | 0 | 3 |
| 5-q7 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5-q8 | 0 | 0 | 0 | 0 | 0 | 0 |

Fünf Dokumente mit den meisten Klicks für Namensfragen nachher: 1-tabelle 3 → 3; 1-liste 3 → 3; 1-kurse2 3 → 3; 2-notiz 3 → 3; 2-vertretung 3 → 3

- OK: aus: 64 Dokumente – gleiche Stellen, gleiche Umschaltungen, gleiche Antworten, gleiche Listen, Ausgabe („Person A“ und rückbaufähig) und Schlüsseldatei gleich – 227 Antworten verglichen; Schlüsseldatei mit format,formatVersion,warnung,hinweis,modus,quelle,platzhalter,personen,einrichtungen
- OK: aus: 1-rundmail – erlaubter Unterschied: ersetzt –; Sammelfrage Büro – ersetzt –; Sammelfrage Büro
- OK: aus: 2-notiz – erlaubter Unterschied: ersetzt Reuter; Sammelfrage Reuter – ersetzt Reuter; Sammelfrage Reuter
- OK: aus: 2-konferenz – erlaubter Unterschied: ersetzt Ben; Sammelfrage – – ersetzt Ben; Sammelfrage –
- OK: aus: 3-liste – erlaubter Unterschied: ersetzt Hummel; Sammelfrage Hummel – ersetzt Hummel; Sammelfrage Hummel
- OK: aus: 3-notiz – erlaubter Unterschied: ersetzt Storch, Lechner; Sammelfrage Storch, Lechner – ersetzt Storch, Lechner; Sammelfrage Storch, Lechner
- OK: aus: kein Wort weniger ersetzt oder in der Sammelfrage als in der Vorversion (auch korpus5)
- OK: aus: kein Dokument braucht mehr Klicks für Namensfragen als vorher; mehr Klicks insgesamt nur die 5 Dokumente mit erlaubtem Unterschied (Sammelfrage)

## 2. Reihenfolge der Antworten und Rücknahme wie bei Einzelfragen in dieser Reihenfolge

- OK: 42 Dokumente mit Liste: Reihenfolge (seq) und gemerkte Wirkung jeder Antwort gleich wie einzeln in 2.14.0 – 364 Antworten, dazu Umschaltungen und Listen gleich
- OK: … und nach dem Umdrehen jeder zweiten Antwort über die Liste gleich wie „Antwort ändern“ der Einzelfragen – 168 geänderte Antworten

## 3. Bedienung der Liste

- OK: Zwei Namensfragen (an): Einzelfragen wie bisher
- OK: Drei Namensfragen (an): eine Liste, kein Haken vorgewählt, zählt als eine Frage – Bauer, Koch, Fuchs
- OK: … Knopf „Kein Name dabei“, frei (Liste ganz zu sehen)
- OK: … nach einem Haken „Übernehmen: 1 Name, 2 kein Name“
- OK: … übernommen (an): angehakter Name ersetzt, die anderen Wörter bleiben stehen – Bauer kommt morgen. Person B bringt Kuchen mit. Fuchs schreibt das Protokoll.
- OK: Zwei Namensfragen (aus): Einzelfragen wie bisher
- OK: Drei Namensfragen (aus): eine Liste, kein Haken vorgewählt, zählt als eine Frage – Bauer, Koch, Fuchs
- OK: … Knopf „Kein Name dabei“, frei (Liste ganz zu sehen)
- OK: … nach einem Haken „Übernehmen: 1 Name, 2 kein Name“
- OK: … übernommen (aus): angehakter Name ersetzt, die anderen Wörter bleiben stehen – Bauer kommt morgen. Person B bringt Kuchen mit. Fuchs schreibt das Protokoll.
- OK: Reihenfolge: zuerst Zeilen ohne Artikel, dann „Nach „der“, „die“, „im“ … (fast nie ein Name)“ – Rose kommt. · Bauer kommt morgen. · Koch bringt Kuchen mit. · Mit Winter reden. · |Nach „der“, „die“, „im“ … (fast nie ein Name) · Die Rose blüht. · Eine Rose fehlt. · Im Winter ist es kalt.
- OK: „Alle anhaken“ hakt nur die erste Gruppe an, nie Zeilen nach einem Artikel
- OK: „Alle Haken entfernen“ nimmt sie zurück
- OK: Danach alle Zeilen unter „Schon entschieden (n)“ – Schon entschieden (5)
- OK: Antwort ändern (an): gleicher Start wie 2.14.0
- OK: … Liste zweimal wieder geöffnet und Haken umgesetzt: Stellen und Antworten wie bei Einzelfragen – gleich / gleich / gleich
- OK: … Rücknahme exakt: umgesetzt und wieder zurück = Zustand vorher (Stellen, Antworten, Merkzettel, Umschaltungen)
- OK: Antwort ändern (aus): gleicher Start wie 2.14.0
- OK: … Liste zweimal wieder geöffnet und Haken umgesetzt: Stellen und Antworten wie bei Einzelfragen – gleich / gleich / gleich
- OK: … Rücknahme exakt: umgesetzt und wieder zurück = Zustand vorher (Stellen, Antworten, Merkzettel, Umschaltungen)
- OK: Stelle von Hand umgeschaltet, danach Liste übernommen: Stellen, Antworten und Merkzettel wie bei Einzelfragen – 0:5- 20:24- 44:49+
- OK: Einstellung geändert: Fragen wieder offen, Liste leer von Haken, Hinweis sichtbar
- OK: Liste mit 60 Zeilen: „Übernehmen“ gesperrt, Hinweis sichtbar, Taste N wirkt nicht – Rolle die Liste bis zum Ende. Dann kannst du übernehmen.
- OK: Rollposition und Fokus bleiben beim Anhaken; Knopf weiter gesperrt – Rollposition 300
- OK: „Alle anhaken“ gibt den Knopf nicht frei
- OK: Zu „Speichern“ und zurück gibt den Knopf nicht frei
- OK: Fenstergröße ändern (auch sehr klein) gibt den Knopf nicht frei
- OK: Am Ende der Liste ist der Knopf frei
- OK: „Info an Sommer“ (an): ein Haken genügt, keine zweite Frage, Name ersetzt – Info an Person A wegen der Liste.
- OK: … mit zwei solchen Stellen (an): zwei offene Zeilen nach dem Übernehmen, oben in der Liste – Info an Sommer wegen der Liste. · Später noch einmal Info an Sommer geben.
- OK: … eine davon angehakt: genau diese Stelle ersetzt
- OK: „Info an Sommer“ (aus): ein Haken genügt, keine zweite Frage, Name ersetzt – Info an Person A wegen der Liste.
- OK: … mit zwei solchen Stellen (aus): zwei offene Zeilen nach dem Übernehmen, oben in der Liste – Info an Sommer wegen der Liste. · Später noch einmal Info an Sommer geben.
- OK: … eine davon angehakt: genau diese Stelle ersetzt
- OK: Stelle angehakt, ihr Wort nicht: die Stelle wird ersetzt
- OK: Wort weggenommen (an): der Haken seiner übernommenen Stelle verschwindet sichtbar mit, mit dem Wort kommt er zurück – Person A kommt. Info an Person A wegen der Liste.
- OK: … Stelle danach selbst wieder angehakt: Was angehakt ist, wird ersetzt – Rose kommt. Info an Person A wegen der Liste.
- OK: … nur das Wort weggenommen und übernommen: wie „Antwort ändern“ der Einzelfrage in 2.14.0
- OK: Wort weggenommen (aus): der Haken seiner übernommenen Stelle verschwindet sichtbar mit, mit dem Wort kommt er zurück – Person A kommt. Info an Person A wegen der Liste.
- OK: … Stelle danach selbst wieder angehakt: Was angehakt ist, wird ersetzt – Rose kommt. Info an Person A wegen der Liste.
- OK: … nur das Wort weggenommen und übernommen: wie „Antwort ändern“ der Einzelfrage in 2.14.0
- OK: Fenster 1093×520: nach dem Rollen der rechten Spalte ist der Knopf frei; mit Tab bis zur letzten Zeile und N übernommen – am Anfang frei (Liste ganz zu sehen), 3 Antworten
- OK: Fenster 911×512: nach dem Rollen der rechten Spalte ist der Knopf frei; mit Tab bis zur letzten Zeile und N übernommen – am Anfang frei (Liste ganz zu sehen), 3 Antworten
- OK: Fenster 1366×500: nach dem Rollen der rechten Spalte ist der Knopf frei; mit Tab bis zur letzten Zeile und N übernommen – am Anfang frei (Liste ganz zu sehen), 3 Antworten
- OK: Eigener Name „Winter“, vor dem Laden eingetragen (an): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigener Name „Winter“, nach dem Laden über die Einstellungen (an): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigener Name „Winter“, über „für nächstes Mal merken“ (an): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigener Name „Winter“, vor dem Laden eingetragen (aus): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigener Name „Winter“, nach dem Laden über die Einstellungen (aus): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigener Name „Winter“, über „für nächstes Mal merken“ (aus): steht oben, Haken an, „aus deiner Liste“; kein anderer Haken – [x] Winter bringt Kuchen mit. · [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll.
- OK: … „Übernehmen“ ohne weiteren Klick ersetzt das Wort – Bauer kommt morgen. Fuchs schreibt das Protokoll. Person C bringt Kuchen mit.
- OK: … Haken entfernt und übernommen: das Wort bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Winter bringt Kuchen mit.
- OK: Eigene Namen (an): auch nach einem Artikel, mit Genitiv-s, in anderer Schreibung und als Teil von „Anna Koch“ oben und angehakt; alle anderen ohne Haken – [x] Winter bringt Kuchen mit. · [x] Der Winter hat angerufen. · [x] Winters Kuchen war gut. · [x] Koch hilft. · [ ] Bauer kommt morgen. · [ ] Rose kommt. · [ ] Die Rose blüht.
- OK: … „Alle Haken entfernen“ nimmt auch diese weg; Knopftext zählt richtig – Übernehmen: 4 Namen, 3 kein Name
- OK: … vorgewählte Haken übernommen: Stellen, Antworten, Reihenfolge und Merkzettel wie Einzelfragen in 2.14.0
- OK: Eigene Namen (aus): auch nach einem Artikel, mit Genitiv-s, in anderer Schreibung und als Teil von „Anna Koch“ oben und angehakt; alle anderen ohne Haken – [x] Winter bringt Kuchen mit. · [x] Der Winter hat angerufen. · [x] Winters Kuchen war gut. · [x] Koch hilft. · [ ] Bauer kommt morgen. · [ ] Rose kommt. · [ ] Die Rose blüht.
- OK: … „Alle Haken entfernen“ nimmt auch diese weg; Knopftext zählt richtig – Übernehmen: 4 Namen, 3 kein Name
- OK: … vorgewählte Haken übernommen: Stellen, Antworten, Reihenfolge und Merkzettel wie Einzelfragen in 2.14.0
- OK: Eigener Name wieder entfernt (an): kein Haken, kein Zusatz
- OK: Unter drei Fragen mit eigenem Namen (an): Einzelfragen wie bisher
- OK: Eigener Name wieder entfernt (aus): kein Haken, kein Zusatz
- OK: Unter drei Fragen mit eigenem Namen (aus): Einzelfragen wie bisher
- OK: Eingetragen „Engels“, im Text „Engel“ (an): kein Haken, kein Zusatz – [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll. · [ ] Wolf fehlt heute. · [ ] Engel kommt auch.
- OK: „Winter“ eingetragen, Zeile zeigt „Rose“ aus „Rose Winter“ (an): oben, Haken an, „Gilt auch für „Winter““; übernommen wird beides ersetzt – Rose kommt spät.aus deiner ListeGilt auch für „Winter“. Gilt für 2 Stellen. → Frau Person A ist neu. Person A kommt spät. Person A hilft. Bauer geht. Fuchs schreibt.
- OK: „Winter“ als Einrichtung eingetragen (an): kein Haken, kein Zusatz – Bauer kommt morgen. · Fuchs schreibt das Protokoll. · Wolf fehlt heute.
- OK: Eigener Name „Rose“, alle Haken entfernt und übernommen (an): alles bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Die Rosen blühen. Rose ruft an.
- OK: Vorgewählter Haken nicht übernommen (an): eigener Punkt beim Speichern – 3 Fragen sind noch offen. Ohne Antwort bleibt jede Stelle so, wie sie im Moment ist. Beantworten | Ein Haken ist in der Namensliste noch nicht übernommen. Ohne „Übernehmen“ hat das keine Wirkung. Ansehen
- OK: Selbst geänderter Haken bleibt nach Änderung der Liste (an): weg bleibt weg, an bleibt an – [{"text":"Im Winter ist es kalt.","on":true,"own":true},{"text":"Im Winter ist es kalt.","on":false,"own":true},{"text":"Im Winter ist es kalt.","on":true,"own":false}]
- OK: Eingetragen „Engels“, im Text „Engel“ (aus): kein Haken, kein Zusatz – [ ] Bauer kommt morgen. · [ ] Fuchs schreibt das Protokoll. · [ ] Wolf fehlt heute. · [ ] Engel kommt auch.
- OK: „Winter“ eingetragen, Zeile zeigt „Rose“ aus „Rose Winter“ (aus): oben, Haken an, „Gilt auch für „Winter““; übernommen wird beides ersetzt – Rose kommt spät.aus deiner ListeGilt auch für „Winter“. Gilt für 2 Stellen. → Frau Person A ist neu. Person A kommt spät. Person A hilft. Bauer geht. Fuchs schreibt.
- OK: „Winter“ als Einrichtung eingetragen (aus): kein Haken, kein Zusatz – Bauer kommt morgen. · Fuchs schreibt das Protokoll. · Wolf fehlt heute.
- OK: Eigener Name „Rose“, alle Haken entfernt und übernommen (aus): alles bleibt stehen – Bauer kommt morgen. Fuchs schreibt das Protokoll. Die Rosen blühen. Rose ruft an.
- OK: Vorgewählter Haken nicht übernommen (aus): eigener Punkt beim Speichern – In dieser Datei wird nichts ersetzt. Bitte prüfe Namen, Schulname, Firma, Webadresse und Konto und markiere sie von Hand. Prüfen | 3 Fragen sind noch offen. Ohne Antwort bleibt jede Stelle so, wie sie im Moment ist. Beantworten | Ein Haken ist in der Namensliste noch nicht übernommen. Ohne „Übernehmen“ hat das keine Wirkung. Ansehen
- OK: Selbst geänderter Haken bleibt nach Änderung der Liste (aus): weg bleibt weg, an bleibt an – [{"text":"Im Winter ist es kalt.","on":true,"own":true},{"text":"Im Winter ist es kalt.","on":false,"own":true},{"text":"Im Winter ist es kalt.","on":true,"own":false}]
- OK: Excel: Klick auf eine Zeile wechselt zum Blatt der Stelle und zeigt sie – 3 Zeilen, Blätter 1, 2, 3
- OK: Speichern mit halb beantworteter Liste: „2 Fragen sind noch offen.“ – In dieser Datei wird nichts ersetzt. Bitte prüfe Namen, Schulname, Firma, Webadresse und Konto und markiere sie von Hand. Prüfen | 2 Fragen sind noch offen. Ohne Antwort bleibt jede Stelle so, wie sie im Moment ist. Beantworten
- OK: … „Beantworten“ führt zur Liste
- OK: … nicht übernommene Haken stehen als eigener Punkt da – In dieser Datei wird nichts ersetzt. Bitte prüfe Namen, Schulname, Firma, Webadresse und Konto und markiere sie von Hand. Prüfen | 2 Fragen sind noch offen. Ohne Antwort bleibt jede Stelle so, wie sie im Moment ist. Beantworten | Ein Haken ist in der Namensliste noch nicht übernommen. Ohne „Übernehmen“ hat das keine Wirkung. Ansehen
- OK: … „Ansehen“ führt zur Liste, Haken noch da
- OK: 1366×768, protokoll.docx: Liste und Knopf ohne Rollen der Seite erreichbar – Liste 291–538, Knopf bis 607 px
- OK: 1366×768, protokoll.pdf: Liste und Knopf ohne Rollen der Seite erreichbar – Liste 291–538, Knopf bis 607 px
- OK: 1366×768, kurse.docx: Liste und Knopf ohne Rollen der Seite erreichbar – Liste 291–538, Knopf bis 607 px
- OK: Tastatur: Haken mit Tab und Leertaste (Zeile 1 und 3), J ohne Wirkung – Bauer an, Koch aus, Fuchs an
- OK: Tastatur: N übernimmt – ja,nein,ja
- OK: Ohne Antwort zum Rückbau: nach dem Laden bleibt „Datei wählen“
- OK: … die Antwort danach wechselt nicht von selbst, „Weiter zum Prüfen“ ist frei
- OK: Mit Antwort: nach dem Laden „Namen prüfen“, „Gelesen: …“ steht dort – Gelesen: protokoll.docx (DOCX, 35 Textabschnitte).
- OK: … „Zurück“: Datei, Antwort und „Weiter zum Prüfen“ da
- OK: Lesefehler: bleibt auf „Datei wählen“, Meldung sichtbar – Altes Office-Format (.doc/.xls) oder verschlüsselte/passwortgeschützte Datei. Das wird nicht unterstützt. Bitte in Word/Excel als .docx bzw. .xlsx (ohne Passwort) speichern.
- OK: Eingefügter Text: ebenso zu „Namen prüfen“

## 4. Rückbau über die Versionen hinweg (rückbaufähig, Fragen richtig beantwortet)

- OK: protokoll.txt, 2.15.0 → 2.14.0: Rückbau exakt – 70 Platzhalter zurück, Fragen über die Liste
- OK: protokoll.txt, 2.14.0 → 2.15.0: Rückbau exakt – 70 Platzhalter zurück, Fragen über die Liste
- OK: protokoll.docx, 2.15.0 → 2.14.0: Rückbau exakt – 92 Platzhalter zurück, Fragen über die Liste
- OK: protokoll.docx, 2.14.0 → 2.15.0: Rückbau exakt – 92 Platzhalter zurück, Fragen über die Liste
- OK: mitarbeiter.xlsx, 2.15.0 → 2.14.0: Rückbau exakt – 53 Platzhalter zurück, Fragen über die Liste
- OK: mitarbeiter.xlsx, 2.14.0 → 2.15.0: Rückbau exakt – 53 Platzhalter zurück, Fragen über die Liste
- OK: mehrblatt.xlsx, 2.15.0 → 2.14.0: Rückbau exakt – 1 Platzhalter zurück
- OK: mehrblatt.xlsx, 2.14.0 → 2.15.0: Rückbau exakt – 1 Platzhalter zurück

## 5. Offline

- OK: 0 Anfragen nach außen, keine JavaScript-Fehler
- OK: Sicherheitsregel (CSP) unverändert (bis auf die Prüfsummen der eingebetteten Skripte)

Referenzen alter Versionen (tests/referenz/): gespeichert verwendet – 166 aus der Datei, 0 frisch gerechnet.

**Prüfungen: 128 von 128 bestanden.**
