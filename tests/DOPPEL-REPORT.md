# Doppelnamen mit Ausnahme bei einem Teil (Version 2.15.1 gegen 2.15.0)

## Tabelle aus dem Auftrag

| Satz | Ausnahmen | „Name“ gewählt | 2.15.0 | jetzt |
|---|---|---|---|---|
| Heute fehlt Zeller-Hofbauer. | – | – | Frage Zeller, Hofbauer | Frage Zeller, Hofbauer |
| Heute fehlt Zeller-Hofbauer. | Hofbauer | – | nichts | Frage Zeller |
| Heute fehlt Zeller-Hofbauer. | Zeller | – | nichts | Frage Hofbauer |
| Heute fehlt Zeller-Hofbauer. | Zeller, Hofbauer | – | nichts | nichts |
| Heute fehlt Zeller-Hofbauer. | Zeller-Hofbauer | – | nichts | nichts |
| Heute fehlt Kühne-Binder. | Binder | – | nichts | Frage Kühne |
| Heute fehlt Kühne-Binder. | Kühne | – | nichts | Frage Binder |
| Heute fehlt Zeller-Müller. | – | – | ersetzt Zeller-Müller | ersetzt Zeller-Müller |
| Heute fehlt Zeller-Müller. | Müller | – | nichts | Frage Zeller |
| Heute fehlt Zeller-Müller. | Zeller | – | nichts | Frage Müller |
| Hewlett-Packard liefert. | Packard | – | nichts | Frage Hewlett |
| Heute fehlt Müller-Schmidt. | Schmidt | – | nichts | nichts |
| Heute fehlt Anna-Lena. | Lena | – | ersetzt Anna-Lena | ersetzt Anna-Lena |
| Der Hans-Sachs-Preis. | Sachs | – | nichts | nichts |
| Heute fehlt Zeller-Hofbauer. ⏎ Termin mit Zeller Anna Müller | Hofbauer | Zeller | ersetzt Zeller, Anna Müller | ersetzt Zeller-Hofbauer, Zeller, Anna Müller |
| Heute fehlt Kühne-Binder. | Binder | Kühne | nichts | ersetzt Kühne-Binder |
| Heute fehlt Zeller-Hofbauer. | Zeller-Hofbauer, Hofbauer | Zeller | nichts | nichts |
| Heute fehlt Zeller-Müller. | Müller | Zeller | nichts | ersetzt Zeller-Müller |
| Heute fehlt Zeller-Hofbauer. ⏎ Hofbauer fehlt auch. | Hofbauer | Zeller | nichts | ersetzt Zeller-Hofbauer |
| ZELLER-HOFBAUER fehlt. | Hofbauer | – | nichts | Frage ZELLER |

- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme –, Name – (an): 2.15.0 Frage Zeller, Hofbauer, jetzt Frage Zeller, Hofbauer
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme –, Name – (aus): 2.15.0 Frage Zeller, Hofbauer, jetzt Frage Zeller, Hofbauer
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Hofbauer, Name – (an): 2.15.0 nichts, jetzt Frage Zeller
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Hofbauer, Name – (aus): 2.15.0 nichts, jetzt Frage Zeller
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller, Name – (an): 2.15.0 nichts, jetzt Frage Hofbauer
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller, Name – (aus): 2.15.0 nichts, jetzt Frage Hofbauer
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller, Hofbauer, Name – (an): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller, Hofbauer, Name – (aus): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller-Hofbauer, Name – (an): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller-Hofbauer, Name – (aus): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Binder, Name – (an): 2.15.0 nichts, jetzt Frage Kühne
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Binder, Name – (aus): 2.15.0 nichts, jetzt Frage Kühne
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Kühne, Name – (an): 2.15.0 nichts, jetzt Frage Binder
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Kühne, Name – (aus): 2.15.0 nichts, jetzt Frage Binder
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme –, Name – (an): 2.15.0 ersetzt Zeller-Müller, jetzt ersetzt Zeller-Müller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme –, Name – (aus): 2.15.0 ersetzt Zeller-Müller, jetzt ersetzt Zeller-Müller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Müller, Name – (an): 2.15.0 nichts, jetzt Frage Zeller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Müller, Name – (aus): 2.15.0 nichts, jetzt Frage Zeller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Zeller, Name – (an): 2.15.0 nichts, jetzt Frage Müller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Zeller, Name – (aus): 2.15.0 nichts, jetzt Frage Müller
- OK: „Hewlett-Packard liefert.“, Ausnahme Packard, Name – (an): 2.15.0 nichts, jetzt Frage Hewlett
- OK: „Hewlett-Packard liefert.“, Ausnahme Packard, Name – (aus): 2.15.0 nichts, jetzt Frage Hewlett
- OK: „Heute fehlt Müller-Schmidt.“, Ausnahme Schmidt, Name – (an): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Müller-Schmidt.“, Ausnahme Schmidt, Name – (aus): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Anna-Lena.“, Ausnahme Lena, Name – (an): 2.15.0 ersetzt Anna-Lena, jetzt ersetzt Anna-Lena
- OK: „Heute fehlt Anna-Lena.“, Ausnahme Lena, Name – (aus): 2.15.0 ersetzt Anna-Lena, jetzt ersetzt Anna-Lena
- OK: „Der Hans-Sachs-Preis.“, Ausnahme Sachs, Name – (an): 2.15.0 nichts, jetzt nichts
- OK: „Der Hans-Sachs-Preis.“, Ausnahme Sachs, Name – (aus): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Hofbauer.⏎Termin mit Zeller Anna Müller“, Ausnahme Hofbauer, Name Zeller (an): 2.15.0 ersetzt Zeller, Anna Müller, jetzt ersetzt Zeller-Hofbauer, Zeller, Anna Müller
- OK: „Heute fehlt Zeller-Hofbauer.⏎Termin mit Zeller Anna Müller“, Ausnahme Hofbauer, Name Zeller (aus): 2.15.0 ersetzt Zeller, Anna Müller, jetzt ersetzt Zeller-Hofbauer, Zeller, Anna Müller
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Binder, Name Kühne (an): 2.15.0 nichts, jetzt ersetzt Kühne-Binder
- OK: „Heute fehlt Kühne-Binder.“, Ausnahme Binder, Name Kühne (aus): 2.15.0 nichts, jetzt ersetzt Kühne-Binder
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller-Hofbauer, Hofbauer, Name Zeller (an): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Hofbauer.“, Ausnahme Zeller-Hofbauer, Hofbauer, Name Zeller (aus): 2.15.0 nichts, jetzt nichts
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Müller, Name Zeller (an): 2.15.0 nichts, jetzt ersetzt Zeller-Müller
- OK: „Heute fehlt Zeller-Müller.“, Ausnahme Müller, Name Zeller (aus): 2.15.0 nichts, jetzt ersetzt Zeller-Müller
- OK: „Heute fehlt Zeller-Hofbauer.⏎Hofbauer fehlt auch.“, Ausnahme Hofbauer, Name Zeller (an): 2.15.0 nichts, jetzt ersetzt Zeller-Hofbauer
- OK: „Heute fehlt Zeller-Hofbauer.⏎Hofbauer fehlt auch.“, Ausnahme Hofbauer, Name Zeller (aus): 2.15.0 nichts, jetzt ersetzt Zeller-Hofbauer
- OK: „ZELLER-HOFBAUER fehlt.“, Ausnahme Hofbauer, Name – (an): 2.15.0 nichts, jetzt Frage ZELLER
- OK: „ZELLER-HOFBAUER fehlt.“, Ausnahme Hofbauer, Name – (aus): 2.15.0 nichts, jetzt Frage ZELLER

## Vergleich mit 2.15.0

- OK: Liste AMBIGUOUS Zeichen für Zeichen wie 2.15.0
- OK: Liste FIRST Zeichen für Zeichen wie 2.15.0
- OK: Liste GND_ASK Zeichen für Zeichen wie 2.15.0
- OK: Liste GND_ASK_FIRST Zeichen für Zeichen wie 2.15.0
- OK: Liste GND_FIRST Zeichen für Zeichen wie 2.15.0
- OK: Liste GND_HERKUNFT Zeichen für Zeichen wie 2.15.0
- OK: Liste GND_LAST Zeichen für Zeichen wie 2.15.0
- OK: Liste LAST Zeichen für Zeichen wie 2.15.0
- OK: Liste STOP Zeichen für Zeichen wie 2.15.0
- OK: Liste STOP_RAW Zeichen für Zeichen wie 2.15.0
- OK: 198 Texte ohne Ausnahmen: Treffer, Hinweise und Sammelfrage gleich (an)
- OK: 198 Texte ohne Ausnahmen: Treffer, Hinweise und Sammelfrage gleich (aus)
- OK: 10164 gebaute Fälle: kein Teil schwächer als 2.15.0
- OK: … Unterschied nur, wenn genau ein Teil eine Ausnahme hat
- OK: … ein Teil in der Frage wird durch die Ausnahme beim anderen Teil nie still

## Oberfläche (Chromium, TXT)

- OK: „Hofbauer“ bleibt immer stehen: „Zeller“ steht weiter in der Frage (an)
- OK: … beim Speichern: Wort noch nicht geprüft (an)
- OK: … „Kein Name dabei“: beantwortet, Wort bleibt stehen (an)
- OK: … danach beim Speichern kein offenes Wort (an)
- OK: … Antwort geändert zu „Name“: ganzes Wort ersetzt, keine Frage mehr, Ausnahme „Hofbauer“ bleibt in der Liste (an)
- OK: … Schlusscheck ohne Meldung (an)
- OK: … „Zeller“ aus den eigenen Namen entfernt: wieder in der Frage (an)
- OK: … Ausnahme „Hofbauer“ entfernt: beide in der Frage wie am Anfang (an)
- OK: „Zeller“ bleibt immer stehen: „Hofbauer“ steht weiter in der Frage (an)
- OK: … beim Speichern: Wort noch nicht geprüft (an)
- OK: … „Kein Name dabei“: beantwortet, Wort bleibt stehen (an)
- OK: … danach beim Speichern kein offenes Wort (an)
- OK: … Antwort geändert zu „Name“: ganzes Wort ersetzt, keine Frage mehr, Ausnahme „Zeller“ bleibt in der Liste (an)
- OK: … Schlusscheck ohne Meldung (an)
- OK: … „Hofbauer“ aus den eigenen Namen entfernt: wieder in der Frage (an)
- OK: … Ausnahme „Zeller“ entfernt: beide in der Frage wie am Anfang (an)
- OK: beide Teile „bleibt immer stehen“: keine Frage, Wort bleibt stehen (an)
- OK: erst „Zeller“ = Name, dann Ausnahme „Hofbauer“ im Feld: bleibt ersetzt, Schlusscheck ohne Meldung (an)
- OK: Ausnahme „Hofbauer“ vorher im Feld eingetragen: wirkt wie der Klick (an)
- OK: „Zeller-Müller“ mit Ausnahme „Müller“: Frage Zeller, nach „Name“ ersetzt (an)
- OK: „Zeller“ und „Hofbauer“ auch allein im Text: je 2 Stellen; Zeller überall ersetzt, „Hofbauer“ allein bleibt stehen (an)
- OK: „Zeller“ an anderer Stelle schon ersetzt: 1 offene Stelle, nur bei „Hofbauer“ der Knopf „bleibt immer stehen“; nach „Name“ alles ersetzt (an)
- OK: rückbaufähig: „Zeller-Hofbauer“ steht nicht in der Ausgabe, „Hofbauer“ allein schon (an)
- OK: Rückbau mit jetzt exakt (an)
- OK: Rückbau mit 2.15.0 exakt (an)
- OK: „Hofbauer“ bleibt immer stehen: „Zeller“ steht weiter in der Frage (aus)
- OK: … beim Speichern: Wort noch nicht geprüft (aus)
- OK: … „Kein Name dabei“: beantwortet, Wort bleibt stehen (aus)
- OK: … danach beim Speichern kein offenes Wort (aus)
- OK: … Antwort geändert zu „Name“: ganzes Wort ersetzt, keine Frage mehr, Ausnahme „Hofbauer“ bleibt in der Liste (aus)
- OK: … Schlusscheck ohne Meldung (aus)
- OK: … „Zeller“ aus den eigenen Namen entfernt: wieder in der Frage (aus)
- OK: … Ausnahme „Hofbauer“ entfernt: beide in der Frage wie am Anfang (aus)
- OK: „Zeller“ bleibt immer stehen: „Hofbauer“ steht weiter in der Frage (aus)
- OK: … beim Speichern: Wort noch nicht geprüft (aus)
- OK: … „Kein Name dabei“: beantwortet, Wort bleibt stehen (aus)
- OK: … danach beim Speichern kein offenes Wort (aus)
- OK: … Antwort geändert zu „Name“: ganzes Wort ersetzt, keine Frage mehr, Ausnahme „Zeller“ bleibt in der Liste (aus)
- OK: … Schlusscheck ohne Meldung (aus)
- OK: … „Hofbauer“ aus den eigenen Namen entfernt: wieder in der Frage (aus)
- OK: … Ausnahme „Zeller“ entfernt: beide in der Frage wie am Anfang (aus)
- OK: beide Teile „bleibt immer stehen“: keine Frage, Wort bleibt stehen (aus)
- OK: erst „Zeller“ = Name, dann Ausnahme „Hofbauer“ im Feld: bleibt ersetzt, Schlusscheck ohne Meldung (aus)
- OK: Ausnahme „Hofbauer“ vorher im Feld eingetragen: wirkt wie der Klick (aus)
- OK: „Zeller-Müller“ mit Ausnahme „Müller“: Frage Zeller, nach „Name“ ersetzt (aus)
- OK: „Zeller“ und „Hofbauer“ auch allein im Text: je 2 Stellen; Zeller überall ersetzt, „Hofbauer“ allein bleibt stehen (aus)
- OK: „Zeller“ an anderer Stelle schon ersetzt: 1 offene Stelle, nur bei „Hofbauer“ der Knopf „bleibt immer stehen“; nach „Name“ alles ersetzt (aus)
- OK: rückbaufähig: „Zeller-Hofbauer“ steht nicht in der Ausgabe, „Hofbauer“ allein schon (aus)
- OK: Rückbau mit jetzt exakt (aus)
- OK: Rückbau mit 2.15.0 exakt (aus)
- OK: 0 Anfragen nach außen
- OK: keine Fehler auf der Seite

**Ergebnis: bestanden** (107/107)
