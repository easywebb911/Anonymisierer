# Stand der Tests (npm run test:all)

Version 3.4.0; sha256 der index.html: 6e1414bc9c5760c03832c83864dd77f2f57d7345f2ef8874dd5aea9f438e6469

4 Läufe gleichzeitig auf 4 Rechenkernen; Gesamtdauer 1392 s (mit Vorbereitung). Nur Chromium, Firefox prüft Easy.

Nachlauf mit derselben index.html: „stellen“ (58/64) und „klicks“ (124/126) waren im Gesamtlauf rot, weil die Tests den neuen Text („Namen, “) und die neue Frage „Büro“ („Petra Lang⏎Büro“) noch nicht kannten. Tests angepasst und diese beiden sowie „richtung“ einzeln neu gestartet, alle grün.

| Testlauf | Ergebnis | bestanden/gesamt | Dauer |
|---|---|---|---|
| korpus | bestanden | alle Zahlen wie erwartet | 1 s |
| korpus2 | bestanden | 111/111 | 1 s |
| korpus3 | bestanden | 113/113 | 1 s |
| einstufung | bestanden | 15/15 | 25 s |
| korpus4 | bestanden | 107/107 | 2 s |
| korpus5 | bestanden | 176/176 | 4 s |
| doppel | bestanden | 107/107 | 41 s |
| stellen | bestanden (Nachlauf) | 64/64 | 70 s |
| neu | bestanden | 110/110 | 138 s |
| nachname | bestanden | 167/167 | 104 s |
| mitersetzt | bestanden | 169/169 | 130 s |
| oberflaeche | bestanden | ohne Zähler | 150 s |
| richtung | bestanden | 256/256 | 115 s |
| vorversion | bestanden | 22/22 | 20 s |
| schwaecher | bestanden | 596/596 | 10 s |
| wortliste | bestanden | 18/18 | 0 s |
| spalten | bestanden | 67/67 | 8 s |
| run-tests | bestanden | Messbericht ohne Zähler (Ende erreicht) | 143 s |
| roundtrip | bestanden | 36/36 | 64 s |
| ui-flow | bestanden | 52/52 | 32 s |
| endungen | bestanden | 21/21 | 31 s |
| gross | bestanden | 44/44 | 334 s |
| platzhalter | bestanden | 24/24 | 44 s |
| kollision | bestanden | 17/17 | 52 s |
| kennung | bestanden | 37/37 | 37 s |
| bilder | bestanden | 59/59 | 40 s |
| schrift | bestanden | 24/24 | 8 s |
| einrichtung | bestanden | 153/153 | 108 s |
| meta-proof | bestanden | 51/51 | 29 s |
| pfade | bestanden | 40/40 | 95 s |
| bedienung | bestanden | 37/37 | 596 s |
| anzeige | bestanden | 121/121 | 331 s |
| regression | bestanden | 126/126 (110 byte-gleich, 16 nur Kennung, 0 eigene Nummer je Zelle, 0 Zusatzliste Namen) | 184 s |
| bildrauschen | bestanden | 42/42 | 258 s |
| traeger | bestanden | 98/98 | 83 s |
| massstab | bestanden | 0 Abweichungen (145 Dateien, 2159 + 2302 Stellen) | 1039 s |
| nachbarn | bestanden | 168/168 | 259 s |
| restwoerter | bestanden | 151/151 | 138 s |
| klicks | bestanden (Nachlauf) | 128/128 | 208 s |
| nummern | bestanden | 61/61 | 94 s |
| spaltenwahl | bestanden | 212/212 | 302 s |
