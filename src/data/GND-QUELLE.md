# Quelle der Zusatzliste Namen (gnd-nachnamen.txt, gnd-vornamen.txt)

- **Quelle:** Gemeinsame Normdatei (GND) der Deutschen Nationalbibliothek, SPARQL-Dienst, Fundstelle: https://sparql.dnb.de/
- **Lizenz:** CC0 1.0
- **Abrufdatum:** 2026-12-23 (einmaliger Abruf mit `build/fetch-gnd.mjs`; der normale Build holt nichts aus dem Netz)
- **Aufruf:** GET https://sparql.dnb.de/api/gnd mit Parameter `query` und Header `Accept: text/csv`

| Datei | Zeilen der Antwort | ab 20, vor dem Zeichen-Filter | Zeilen der Datei | sha256 |
|---|---|---|---|---|
| gnd-nachnamen.txt | 41693 | 41693 | 41079 | `f8a6729c1e5f595f1d2e3336639f670cb4d5ee104b760054ff74ebc96e3d6015` |
| gnd-vornamen.txt | 117369 | 13056 | 12749 | `5ef6455e82800c86221949593090a636670d52c2d8ad271ccb47c6ccbeb9a05e` |

Verdichtet: Zeichenkette NFC, Leerraum außen weg. Nachnamen: ganze Zeichenkette. Vornamen: nur das erste Wort (Komma am Ende weg), Anzahlen je Wort addiert. Behalten: großer Anfangsbuchstabe, nur Buchstaben, Bindestrich und Apostroph, lateinische Schrift, mindestens 3 Zeichen, Anzahl mindestens 20. Je Zeile „Name<TAB>Anzahl“, sortiert.

## Abfrage Nachnamen

```sparql
PREFIX gndo: <https://d-nb.info/standards/elementset/gnd#>
SELECT ?s (COUNT(*) AS ?c) WHERE { ?p gndo:preferredNameEntityForThePerson ?e . ?e gndo:surname ?s } GROUP BY ?s HAVING (COUNT(*) >= 20)
```

## Abfrage Vornamen

```sparql
PREFIX gndo: <https://d-nb.info/standards/elementset/gnd#>
SELECT ?s (COUNT(*) AS ?c) WHERE { ?p gndo:preferredNameEntityForThePerson ?e . ?e gndo:forename ?s } GROUP BY ?s HAVING (COUNT(*) >= 3)
```
