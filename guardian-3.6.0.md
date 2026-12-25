# Guardian-Berichte zu 3.6.0, wörtlich (alle drei Läufe)


---

# Lauf 1

# Guardian-Bericht 3.6.0 (gegen 3.5.0)

**Urteil: So nicht hochladen.** Es gibt kein Leck, aber drei Fehler, die dieser PR selbst verursacht:
- Der Rückbau ist in einem alltäglichen Fall nicht mehr exakt.
- Verschiedene Personen bekommen neu denselben Buchstaben.
- Der Modus „[NAME]“ ändert sich entgegen dem README.

„UI“ heißt: über die Oberfläche mit Playwright an beiden gebauten Dateien nachgestellt. „Modul“ heißt: über `src/` beider Fassungen gerechnet.

## Funde

### 1. FEHLER – Rückbau nicht mehr exakt: Platzhalter ohne Eintrag im Schlüssel (vom PR verursacht)

**Schritte (UI):**
- Word-Datei, rückbaufähig, „Unsichere Treffer“ an.
- Absatz 1: „Frau Emma Herbst fehlt.“ Absatz 2: „Im Herbst ist Schulfest.“
- Dazu ein Link „Zur Liste“ mit dem Link-Hinweis (Tooltip) „Liste Herbst“.
- In der Frage „Diese Wörter bleiben stehen“ bei „Herbst“ auf „Name“ klicken. Dann im Text auf die Jahreszeit „Herbst“ in Absatz 2 klicken (aus). Schlüssel und Datei speichern, danach Rückbau.

| | 3.5.0 | 3.6.0 |
|---|---|---|
| Text | „Frau Nachname A Name B fehlt.“ | „Frau Vorname A Nachname A fehlt.“ |
| Link-Hinweis | „Liste Name B“ | „Liste **Nachname B**“ |
| Schlüssel | Nachname A=Emma, Name B=Herbst | Vorname A=Emma, Nachname A=Herbst (**„Nachname B“ fehlt**) |
| Rückbau | exakt | Der Link-Hinweis bleibt „Liste **Nachname B**“, auch beim Rückbau in 3.5.0 |

- Das Tool meldet beim Rückbau einen Rest. Der echte Wert lässt sich aus dem Schlüssel aber nicht mehr zuordnen.
- **Beim Speichern warnt nichts.**

**Ursache:** `makeReversibleGeneric` / `pickPerson` in `src/core/detect.js`. Die Liste `exact` enthält auch Platzhalter von ausgeschalteten Stellen. `pickPerson` bevorzugt die allein stehende Gruppe, auch wenn dort alles aus ist. `buildRestoreKey` schreibt aber nur eingeschaltete Platzhalter in den Schlüssel.

**Weitere Wege zum selben Fehler (Modul):**
- **Vorname:** „Emma fehlt. Frau Emma Herbst fehlt. Emma Kurz auch.“, die beiden anderen „Emma“ aus, Text „Liste Emma“.
  - 3.5.0: „Liste Nachname A“, steht im Schlüssel.
  - 3.6.0: „Liste Nachname B“, steht nicht im Schlüssel.
- **Ohne jeden Einzelschalter, „Unsichere Treffer“ aus:** „Frau Emma Herbst fehlt. T. Herbst auch.“, bestätigt „Herbst“, Text „Liste Herbst“.
  - 3.5.0: „Liste Name B“, steht im Schlüssel.
  - 3.6.0: „Liste Nachname B“, steht nicht im Schlüssel.
  - In der UI konnte ich das nicht bestätigen. Dort blieb „T. Herbst“ in beiden Fassungen an, und der Rückbau war exakt.

**Betroffen:** Texte, die über den allgemeinen Ersetzer laufen, zum Beispiel Link-Hinweise und Feldanweisungen in Word sowie laut Code auch Eingabehinweise und Tooltips in Excel. Bildbeschreibungen sowie Kopf- und Fußzeilen sind eigene Abschnitte. Kopf- und Fußzeile waren im Versuch exakt.

**Häufigkeit:** In Zufallstexten je 25.000 rund 280 bis 400 Treffer. Ein Teil davon sind künstliche Wörter wie „Oless“. In einem Lauf ohne diese waren es 237 mit Einzelschalter und 19 ohne.

**Testlücke:** `tests/benennung-test.mjs` Abschnitt 4 prüft den Ersetzer nur ohne bestätigte Wörter und ohne Einzelschalter, und nie mit Rückbau.

**Alt, nicht vom PR:** Sind alle Stellen eines Namens aus, setzt auch 3.5.0 außerhalb des Textes einen Platzhalter, der nicht im Schlüssel steht. Beispiel: „Der Herbst kommt.“, Herbst bestätigt und ausgeschaltet, „Liste Herbst“ wird in beiden Fassungen „Liste Name A“ bei leerem Schlüssel.

### 2. FEHLER – Verschiedene Personen fallen neu auf einen Buchstaben (vom PR verursacht)

Das verletzt die Grenze „Zwei verschiedene Personen dürfen nie denselben Buchstaben bekommen“ und „Im Zweifel getrennt lassen“.

**a) Gleicher Vorname mit abgekürztem Nachnamen (UI, TXT, „Sturm“ als eigener Name).** Diese Schreibweise ist in Schullisten üblich.
Text: „Wiebke Sturm fehlt.⏎Wiebke K. und Wiebke B. kommen.⏎Sturm, Susi fehlt auch.“

| | Ausgabe | Zählung |
|---|---|---|
| 3.5.0, Person A | „Person A Person B fehlt. / Person A K. und Person A B. kommen. / Person B, Susi fehlt auch.“ | 2 Personen |
| 3.6.0, Person A | „**Person A** fehlt. / **Person A** K. und **Person A** B. kommen. / **Person A**, Susi fehlt auch.“ | **1 Person** |
| 3.6.0, rückbaufähig | „Vorname A Nachname A fehlt. / Vorname A K. und Vorname A B. kommen. / Nachname A, Susi fehlt auch.“ | **1 Person** |

Vier verschiedene Menschen stehen auf A.

**b) Doppelname (UI, in der Frage „Sturm“ → „Name“).**
Text: „Jan Sturm fehlt heute.⏎Jan Hammer-Koch kam. Sturm ist krank.“
- 3.5.0: „Person A Person B fehlt heute. Person A Hammer-Koch kam. Person B ist krank.“ (2 Personen)
- 3.6.0: „**Person A** fehlt heute. **Person A** Hammer-Koch kam. **Person A** ist krank.“ (1 Person)
- Rückbaufähig entsprechend: „Vorname A Hammer-Koch“. Genauso „Jan Müller-Koch“ und „Wiebke Yildirim-Koch“ (Modul).

**c) „Nachname, Vorname“ mit einem Vornamen, der nicht in den Vornamenlisten steht.** „Sturm, Susi“ (UI) und „Sturm, Zorabell“ (Modul) werden zu Wiebke Sturm. Das gilt auch, wenn „Susi“ selbst als Name bestätigt ist: „Person A. Person A, Person B“.

**Weitere (Modul):**
- „Wiebke Sturm. Wiebke (Koch) und Wiebke (Winter) kamen.“ → alle drei Wiebkes sind A.
- „Wiebke Sturm fehlt. Ihr Vater heißt Sturm.“ → „Person A fehlt. Ihr Vater heißt Person A.“
- „Wiebke Sturm (geb. Baum) fehlt. Eltern: Sturm“ → A / A.
- „Frau Wiebke Sturm fehlt. Herr und Frau Sturm kamen.“ → „Herr und Frau Person A“.
- „Wiebke Sturm fehlt. Der alte Sturm kam.“ → A / A.

**Einordnung:** Auch 3.5.0 gab gleichen Wörtern denselben Buchstaben (alle „Wiebke“ = A, alle „Sturm“ = B). Neu ist, dass „Wiebke K.“ den Buchstaben von „Wiebke **Sturm**“ und des einzelnen „Sturm“ trägt. In „Person A“ sehen verschiedene Menschen damit wie eine einzige, vollständig benannte Person aus, und die Zählung sinkt auf 1.

**Ursache:** `src/core/benennung.js`.
- Beim einzelnen Vornamen prüft der Schritt nur `nameLike(nx)`. Ein Buchstabe mit Punkt, ein unbekannter Doppelname und eine Klammer zählen nicht als Gegenbeleg.
- Beim einzelnen Nachnamen nach Komma prüft er nur `isAnyFirst`.
- Mögliche Richtung: Steht der Vorname irgendwo vor einem groß geschriebenen Wort oder einer Initiale, die nicht der Nachname ist, bleiben alle einzelnen Stellen getrennt.

**README-Widerspruch:** „… und keine Stelle dagegen spricht“ und „Im Zweifel bleibt getrennt“ stimmen für diese Fälle nicht.

**Testlücke:** Der Zufallstest (12.000 Texte) enthält weder „Wiebke K.“ noch Doppelnamen noch „Sturm, Susi“. Einzelne Vor- und Nachnamen gelten dort als „Person nicht festgelegt“ und werden nicht verglichen.

### 3. FEHLER – Modus „[NAME]“ ändert sich doch, README ist falsch (vom PR verursacht)

**Schritte (UI):** TXT „Mara fehlt.⏎Maras Mutter rief an.“, Modus „[NAME]“, keine Antwort nötig.
- 3.5.0: „[NAME] fehlt. **[NAME] Mutter** rief an.“ (2 Personen)
- 3.6.0: „[NAME] fehlt. **[NAME]s Mutter** rief an.“ (1 Person)

Das README sagt: „im Modus ‚[NAME]‘ ändert sich nichts“. Kein echter Name wird sichtbar. Es ist aber eine stille Abweichung: Der Auftrag nennt nur „rückbaufähig“ und „Person A“.

**Ursache:** `replacementsByUnit` nutzt `nameSuffix` in jedem Modus.

**Testlücke:** Der Test meldet „[NAME] gleich“, vergleicht in diesem Modus aber keinen Satz mit „Maras …“. Die Mara-Fälle in Abschnitt 2 laufen nur rückbaufähig und mit „Person A“.

### 4. HINWEIS – Dieselbe Person kann neu zwei Buchstaben haben (vom PR verursacht, Modul)

„Emma Herbst.⏎Emma Herbst war da. Mit Dr. Koch;“, bestätigt „Herbst“, das erste „Herbst“ einzeln ausgeschaltet:
- 3.5.0: „Vorname A Herbst. / Vorname A Name B war da.“ (3 Personen)
- 3.6.0: „Vorname A Herbst. / **Vorname C Nachname C** war da.“ (4 Personen)

Die Zählung kann also auch steigen. In Zufallstexten je 25.000 war das 107- bis 153-mal so. Das ist die sichere Richtung, steht aber nicht im README.

### 5. HINWEIS – Zuordnungstabelle und „zusammenführen“ (vom PR verursacht)

- **Tabelle (Modul):** Für „Frau Wiebke Sturm kam. Sturm bleibt.“ ergibt die Zeile „Person A“ die Schreibweisen „Wiebke / Wiebke Sturm / Sturm“ mit „Treffer aktiv“ = 3. Im Modus „Person A“ steht der Platzhalter aber nur 2-mal in der Ausgabe.
- **Auswahl „zusammenführen mit …“ (UI):** Jetzt stehen dort zwei Einträge mit demselben Buchstaben: „Person A: Wiebke“ und „Person A: Sturm“. Führt man „Maras“ mit „Sturm“ zusammen, fällt „Wiebke Sturm“ zurück auf A und B. Das README nennt diese Sperre.
- Einen Knopf, um eine falsche neue Verbindung wie in Fund 2 zu lösen, habe ich nicht gefunden.

## Geprüft, ohne Fund

- **Lecks:** 100.000 Zufallstexte in drei Modi, „Unsichere Treffer“ an und aus, mit eigenen Namen, Ausnahmen, Einzelschaltern, Zusammenführen und Lösen. Alles, was 3.5.0 im Text ersetzt, ersetzt auch 3.6.0. Einziger Unterschied ist das gewollte „s“ bei „Maras“. Außerhalb des Textes wurde kein Name frei. Nur künstliche Formen wie „Tinass“ bleiben dort stehen.
- **Rückbau des Dokumenttextes:** In allen Zufallstexten exakt, mit dem Rückbau von 3.6.0 und von 3.5.0.
- **Über Kreuz (UI):** Word und CSV aus 3.5.0 in 3.6.0 und umgekehrt sind exakt, außer Fund 1.
- **Offline:** 0 Anfragen nach außen, keine Seitenfehler, kein neuer Netz-Code, keine neue Abhängigkeit gesehen.
- **Build:** Zwei Bauten in einer Kopie ergeben dieselbe Prüfsumme `22d88967…5603`. Sie gleicht dem README und der index.html.
- **Tests:** Keine Erwartung ohne Ersatz gestrichen. `reversible.js` wird in `mitersetzt-test` nicht mehr byte-gleich geprüft, sondern über gleiche Schlüssel auf den Testtexten. Das ist vertretbar. Die Lücken stehen bei Fund 1 bis 3.

## Zahl der Funde

LECK 0, FEHLER 3 (alle vom PR verursacht), HINWEIS 2 (dazu ein alter Fehler, bei Fund 1 vermerkt).

**Nicht geprüft:** Firefox, Safari/iPhone, echtes Word und Excel, PDF, XLSX über die Oberfläche (nur Code gelesen), „Einrichtung“ und „bleibt immer stehen“ als Klick in der Sammelfrage (Ausnahmen nur im Modul), `npm run test:all`.



---

# Lauf 2

GUARDIAN 3.6.0, zweiter Lauf (Laufzeit rund 5 Minuten). Verglichen: index-branch.html (Prüfsumme 3ad40a65…, gleich README und Arbeitsbaum) gegen index-main.html (3.5.0). Alle Namen sind erfunden.

## Die drei Funde aus Lauf 1
1. **Rückbau außerhalb des Dokumenttexts: behoben.** Word, rückbaufähig, „Frau Emma Herbst fehlt.“ / „Im Herbst ist Schulfest.“, „Herbst“ als Name, Jahreszeit ausgeschaltet. Link-Hinweis „Liste Herbst“, Bildbeschreibung, Kopf- und Fußzeile bauen exakt zurück: 3.6.0→3.6.0, 3.6.0→3.5.0, 3.5.0→3.6.0. „Unsichere Treffer“ an und aus geprüft. „Herbst“ stand dabei auch allein in der Kopfzeile. Ohne diese Stelle ist es ebenfalls exakt (nur mit „Unsichere Treffer“ an geprüft).
2. **Verschiedene Personen auf einem Buchstaben: nur teilweise behoben.** Alle genannten Beispiele sind getrennt, nahe Varianten aber nicht (Fund 1).
3. **„[NAME] Mutter“: behoben**, gleich wie 3.5.0.

## Funde

### FEHLER 1 – Zwei verschiedene Personen bekommen weiterhin neu denselben Buchstaben (vom PR verursacht)
Nachgestellt über die Oberfläche: TXT, „Person A“ und rückbaufähig, „Unsichere Treffer“ an und aus. „Sturm“, „Hammer“, „Baum“ als Name bestätigt.

| Text | 3.5.0 | 3.6.0 |
|---|---|---|
| Frau Emma Sturm kam. Ihre Mutter, Frau Sturm, auch. | Frau Person A Person B kam. Ihre Mutter, Frau Person B, auch. | Frau Person A kam. Ihre Mutter, Frau Person A, auch. |
| Jan Hammer fehlt. Ihr Vater ist Hammer. | Person C Person D fehlt. Ihr Vater ist Person D. | Person B fehlt. Ihr Vater ist Person B. |
| Leo Baum fehlt. Gespräch mit Baum senior. | Person E Person F fehlt. Gespräch mit Person F senior. | Person C fehlt. Gespräch mit Person C senior. |

Dasselbe Muster, direkt am Programmkern beider Fassungen geprüft (3.5.0 jeweils „Person A Person B … Person B“ bzw. beim Vornamen „… Person A“, 3.6.0 überall „Person A“):
- „Herr Jan Sturm kam. Sein Bruder, Herr Sturm, auch.“
- „Der Vater, Herr Sturm, blieb.“ (nach „Herr Jan Sturm“)
- „Die andere Frau Sturm auch.“ / „Eine Frau Sturm rief an.“ / „Frau Sturm senior rief an.“ (nach „Frau Wiebke Sturm“)
- „Ihr Bruder ist Sturm.“ / „Sturm sen. rief an.“ / „Gespräch mit Sturm junior.“
- „Emma Sturm sitzt neben Emma aus der 4b.“ / „Emma Sturm kommt mit Emma aus der 4b.“ / „Emma Sturm streitet mit Emma.“ / „Jan Sturm streitet mit Sturm.“

Richtig wäre getrennt lassen. Der Auftrag sagt: „Zwei verschiedene Personen dürfen nie denselben Buchstaben bekommen.“ Ursache in `/home/user/Anonymisierer/src/core/benennung.js`, `aloneOk`:
- Gleiche Anrede genügt, ohne Blick auf das Wort davor oder danach.
- `BEFORE` enthält „ist“, „mit“, „neben“ und weitere.
- „senior/junior/sen.“ und „aus der 4b“ sprechen nicht dagegen.

Einordnung:
- In 3.5.0 teilte schon das Wort „Sturm“ den Buchstaben; neu ist, dass beide Menschen ganz zusammenfallen, auch in Zählung und Zuordnungstabelle.
- Bei selbst erkannten Nachnamen („Frau Lena Winter kam. Ihre Mutter, Frau Winter, auch.“) tut 3.5.0 das bereits; das ist alt.
- Die README nennt „hinter genau derselben Anrede“ als Regel, aber nicht, dass Mutter und Tochter dadurch zusammenfallen können.

### FEHLER 2 – „Maras …“ wird einer anderen Mara zugeordnet (vom PR verursacht)
Über die Oberfläche, TXT, ohne bestätigte Wörter:
- „Maras Freundin Mara kam.“ (dieser Satz stand als vierte Zeile in einem längeren Text, daher G/H und D)
  - 3.5.0: „Person G Freundin Person H kam.“
  - 3.6.0: „Person Ds Freundin Person D kam.“ Eine Person ist ihre eigene Freundin.
- „Frau Mara unterrichtet Mathe. Maras Mutter rief an.“ (Lehrerin mit Nachnamen Mara, Kind Mara)
  - 3.5.0: „Frau Person A … Person B Mutter“, 2 Personen
  - 3.6.0: „Frau Person A … Person As Mutter“, 1 Person
  - Rückbaufähig steht „Frau Nachname A … Vorname As Mutter“, also zwei Rollen für dasselbe Wort.

Am Kern ebenso: „Herr Leo unterrichtet 3a. Leos Mutter rief an.“ und „Mara fehlt. Maras Cousine Mara kam auch.“ Bei „Frau Lena … Lenas Mutter“ macht 3.5.0 es schon so (alt). Selten, aber gegen dieselbe Grenze.

### FEHLER 3 – Voller Name in Link-Hinweis oder Bildbeschreibung bekommt den Buchstaben einer anderen Person (vom PR verursacht, durch `pickPerson`)
Word über die Oberfläche, „Emma Sturm, 3a.“ / „Emma, 4b.“, Link-Hinweis „Emma Sturm“, „Sturm“ als Name:
- 3.5.0: Text „Vorname A Name B, 3a. / Vorname A, 4b.“, Link-Hinweis „Vorname A Name B“
- 3.6.0: Text „Vorname A Nachname A, 3a. / Vorname B, 4b.“, Link-Hinweis **„Vorname B Nachname A“**. Im Modus „Person A“ steht dort „Person B Person A“.

Vorname B ist die Emma aus der 4b. Ursache: Beim ersten Wort „Emma“ nimmt `pickPerson` die allein stehende Emma, ohne das folgende „Sturm“ anzusehen. Die Bildbeschreibung im selben Dokument stimmte.

Zweites Beispiel (Kern): „Wiebke Koch fehlt. Wiebke kommt. Wiebke Sturm auch.“ mit „Foto Wiebke Koch“
- 3.5.0: „Foto Vorname A Nachname A“
- 3.6.0: „Foto Vorname B Nachname A“; „Foto Wiebke Sturm“ wird „Vorname B Nachname C“

Kein Leck; der Rückbau ist exakt.

### FEHLER 4 (klein) – Die Zahl der Personen kann steigen, die README sagt das Gegenteil (vom PR verursacht)
Über die Oberfläche, TXT, „[NAME]“: „Wiebke Koch fehlt. Wiebke kommt. Wiebke Sturm auch.“, „Sturm“ als Name.
- 3.5.0: „2 Personen sind ersetzt.“
- 3.6.0: „3 Personen sind ersetzt.“

Die Ausgabe ist gleich. README: „im Modus „[NAME]“ bleibt die Ausgabe gleich, nur die Zahl der Personen kann kleiner sein“. Sie kann also auch größer sein. Zudem bekommt das einzelne „Wiebke“, das in 3.5.0 zu „Wiebke Koch“ gehörte, einen eigenen Buchstaben (Kern: „Person A fehlt. Person B kommt. Person C auch.“). Das ist im Sinn von „im Zweifel getrennt“ vertretbar.

### HINWEIS 1 – README „„Unsichere Treffer“ an oder aus ändert daran nichts“ ist ungenau (Text aus diesem PR)
„Kai Sturm fehlt.“ (ebenso Rosa, Ernst), „Sturm“ als Name, Kern:
- an: 3.5.0 „Vorname A Name B“, 3.6.0 „Vorname A Nachname A“
- aus: beide Fassungen „Kai Name B fehlt.“

Mit „aus“ greift die neue Benennung nicht, weil „Kai“ dann nicht ersetzt wird. Dass „Kai“ stehen bleibt, ist alt.

### HINWEIS 2 – README zum Zusammenführen ist ungenau (Text aus diesem PR)
Sie sagt, nach dem Zusammenführen gelte „für diese Namen wieder die Benennung aus 3.5.0“. Kern:
- „Emma Sturm fehlt. Sturm kam.“, Emma mit Sturm zusammengeführt: 3.5.0 „Vorname A Name A“, 3.6.0 „Vorname A Nachname A“.
- „Mara fehlt. Maras Mutter kam. Lea Winter kam.“, Mara mit Lea Winter zusammengeführt: 3.5.0 „Vorname B Mutter“ (2 Personen), 3.6.0 „Vorname As Mutter“ (1 Person).

Das Verhalten ist sinnvoll, nur der Satz stimmt nicht.

### HINWEIS 3 – Testlücke (vom PR)
`/home/user/Anonymisierer/tests/benennung-test.mjs` prüft die Fälle aus Lauf 1 wörtlich, aber keine Varianten wie „Ihre Mutter, Frau Sturm“, „ist Sturm“, „Sturm senior“, „neben Emma aus der 4b“, „Maras Freundin Mara“. Im Zufallstest gilt gleiche Anrede ausdrücklich als dieselbe Person (`same2`). Deshalb kann er Fund 1 mit „Frau …“ oder „Herr …“ nicht melden.

## Ohne Fund
- **Lecks:** keines. Rund 105.000 eigene Zufallstexte am Kern, davon rund 27.500 mit neuer Benennung: drei Modi, „Unsichere Treffer“ an und aus, eigene Namen, Einrichtungen, Ausnahmen, Schalter, Zusammenführen, Lösen. Treffer, An/Aus, Fragen und ersetzte Stellen sind gleich. Texte außerhalb des Dokumenttexts werden ebenso ersetzt.
- **„[NAME]“:** Ausgabe immer wie 3.5.0.
- **Rückbau:** In diesen Texten exakt mit dem Rückbau von 3.6.0 und 3.5.0. Über die Oberfläche TXT, CSV, DOCX, XLSX über Kreuz mit 3.5.0 exakt, auch der Excel-Blattname.
- **Schlusscheck:** in beiden Fassungen dieselben Punkte (ausgeschaltetes „Wiebke Koch“).
- **Zusammenführen:** In 6.829 Fällen bleibt zusammen, was der Nutzer zusammengeführt hat.
- **Liste und Tabelle:** Zeilen mit mehreren Buchstaben erscheinen als „Person A, B“, die Zuordnungstabelle zählt passend dazu.
- **Oberfläche und Netz:** kein „null“ oder „undefined“, keine Seitenfehler, 0 Anfragen nach außen. Sicherheitsregeln bis auf die Prüfsummen gleich, keine neue Abhängigkeit, kein neuer Netz-Code.
- **Alte Tests:** kein abgeschwächter gefunden. In mitersetzt-test ist „byte-gleich“ für reversible.js durch einen Vergleich der Schlüssel ersetzt; das ist begründet.

## Zahl der Funde
LECK 0, FEHLER 4 (alle vom PR verursacht, der letzte klein), HINWEIS 3.

## Urteil
- **Schutz und Rückbau:** in Ordnung. Kein Leck, Rückbau exakt.
- **Benennung:** Die feste Grenze „zwei verschiedene Personen nie auf einem Buchstaben“ ist nicht eingehalten (Fund 1 und 2). Fund 3 gibt einem vollen Namen in Zusatztexten einen fremden Buchstaben.
- **Rat:** So nicht als „Grenze eingehalten“ melden. Entweder die einzeln stehenden Namen strenger behandeln (sicherste Form: allein stehendes „Sturm“, „Frau Sturm“ und „Emma“ nie zuordnen), oder Easy entscheidet ausdrücklich, dass er diese Fälle hinnimmt. Ein selbst verursachtes Leck, das nach den Regeln das Hochladen sperrt, liegt nicht vor.

Nicht geprüft: PDF, Firefox, Safari, iPhone, echtes Word/Excel, zweimaliger Build, PR-Text, Gesamttest; Zusammenführen, Lösen und Ausnahmen nur am Kern, nicht per Klick; Namen wurden über die Funktion „addManual“ bestätigt und Stellen per Programm ausgeschaltet, nicht durch Klicks in der Sammelfrage.

Eigene Skripte: /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit (hand.mjs, hand2.mjs, hand3.mjs, hand4.mjs, fuzz.mjs, ui.mjs, ui2.mjs). Im Repo habe ich nichts geändert.


---

# Lauf 3

GUARDIAN, dritter Lauf, Auftrag 3.6.0

**Urteil: nicht grün.** Kein Leck, und der zurückgebaute Text war immer exakt. Es gibt aber zwei Fehler, die dieser PR verursacht. Beide sind mit echten Sätzen nachstellbar.

## Funde

### Fund 1 – FEHLER, durch diesen PR verursacht: falscher Alarm „Wahrscheinlich die falsche Schlüsseldatei“ beim unveränderten Rückbau (Oberfläche, DOCX)

**Schritte**
- Word-Datei mit dem Absatz „Frau Wiebke Sturm fehlt heute.“ und einem Absatz mit dem Link „hier“. Link-Ziel: https://www.lindenhof-beispiel.example/anmeldung
- Rückbaufähig, „Unsichere Treffer“ an, „Sturm“ als Name übernommen.
- Schlüssel und Datei speichern, sofort und ohne Änderung zurückbauen.

**Ergebnis**
- 3.5.0: „Frau Nachname A Name B fehlt heute.“ Der Rückbau ist „passend“ und geht ohne Klick bis „Speichern“ weiter.
- 3.6.0: „Frau Vorname A Nachname A fehlt heute.“ Der Rückbau hält an: „Ein Punkt bitte ansehen: Wahrscheinlich die falsche Schlüsseldatei: 2 von 5 Platzhaltern gefunden, nur bei 5 stimmt die Anzahl, 0 unbekannte Platzhalter in der Datei.“ Ohne Häkchen geht es nicht weiter.
- Die Meldung kommt beim Rückbau in 3.6.0 und auch in 3.5.0 (mit dem Schlüssel aus 3.6.0). Nach dem Häkchen ist der Text exakt.

**Zweites Beispiel (Oberfläche):** „Sehr geehrte Frau Wiebke Sturm,“ / „bitte melden Sie sich an. Heute kommt auch Jan Sturm.“ mit zwei Links. 3.5.0 passend, 3.6.0 „4 von 9 Platzhaltern gefunden“, derselbe Alarm.

**Ursache:** 3.6.0 schreibt je Namensteil einen zusätzlichen Eintrag mit Anzahl 0 in den Schlüssel (`loneRef` / `refs` in `src/core/reversible.js`). Webadressen aus Link-Zielen stehen dort schon mit Anzahl 0. `planRestore` in `src/core/restore.js` meldet „zweifelhaft“, sobald weniger als die Hälfte der Einträge gefunden wird.

**Nachgerechnet am Kern** (n verschiedene bestätigte volle Namen, sonst nichts ersetzt):

| Volle Namen | Links | 3.5.0 | 3.6.0 |
|---|---|---|---|
| 1 | 1 | passend 2/3 | zweifelhaft 2/5 |
| 2 | 1 | passend 4/5 | zweifelhaft 4/9 |
| 4 | 1 | passend 8/9 | zweifelhaft 8/17 |
| 6 | 3 | passend 12/15 | zweifelhaft 12/25 |

Je mehr andere Platzhalter im Text stehen, desto seltener tritt es auf.

**Dieselbe Ursache ohne Link, wenn der Text gekürzt wurde (Kern):**
- „Frau Wiebke Sturm fehlt.“, die KI macht daraus „Frau <Nachname> fehlt.“: 3.5.0 passend 1/2, 3.6.0 zweifelhaft 1/4.
- „Wiebke Sturm fehlt. Jan Hammer kommt.“, der zweite Satz wird gestrichen: 3.5.0 passend 2/4, 3.6.0 zweifelhaft 2/8.
- Bestätigen muss man hier in beiden Fassungen. Neu ist nur der falsche Verdacht auf die falsche Schlüsseldatei.

**Folge:** Eine Warnung, die bei der richtigen Datei erscheint, gewöhnt ans Wegklicken. Der Kommentar in `reversible.js` („… und der Rückbau warnt nicht unnötig“) stimmt nicht. `tests/benennung-test.mjs` prüft diesen Fall nicht: Die Word-Testdatei dort hat nur Links mit `w:anchor`, keine Webadresse.

### Fund 2 – FEHLER, durch diesen PR verursacht: „Mara“ und „Maras Mutter“ auf einem Buchstaben, obwohl der Text zwei Kinder unterscheidet

Rückbaufähig. Der erste Fall ist auch in der Oberfläche geprüft, die anderen am Kern.

| Text | 3.5.0 | 3.6.0 |
|---|---|---|
| Mara – 4b fehlt. Maras Mutter aus der 3a rief an. | Vorname A … Vorname B Mutter | Vorname A … Vorname As Mutter |
| Mara in der 4b fehlt. Maras Mutter aus der 3a rief an. | A / B | A / As |
| Mara [4b] fehlt. Maras Mutter aus der 3a rief an. | A / B | A / As |
| Mara Koch, 4b, fehlt. Maras Mutter aus der 3a rief an. | A / B | A / As |
| Mara, meine Kollegin, unterrichtet. Maras Mutter aus der 3a rief an. | A / B | A / As |
| Mara fehlt. Die Lehrerin heißt auch Mara. Maras Mutter rief an. | A, A / B | A, A / As |

- Auch „Person A“ ist betroffen: „Person D – 4b fehlt. Person Ds Mutter aus der 3a rief an.“ (3.5.0: Person C und Person D).
- Richtig getrennt bleiben zum Beispiel „Mara (4b)“, „Mara, Klasse 4b“, „Mara 2“, „Frau Mara“ und „noch eine Mara“. „Mara aus der 4b“ steht in derselben Sperrliste im Code. Die Liste hat also Lücken: langer Gedankenstrich, eckige Klammer, „in der“, eine Klasse nach dem Nachnamen, „heißt auch“. Eine Klasse hinter „Maras Mutter“ wird gar nicht angesehen.
- **Einordnung:** Der Wortlaut von Weg A ist eingehalten (Mara ohne Anrede, keine zweite Mara im selben Satz). Der angenommene Nachteil „zwei Kinder, die beide nur Mara heißen“ ist aber als „schon in 3.5.0“ beschrieben. In diesen Beispielen hatte 3.5.0 zwei Buchstaben. Verletzt ist die Grenze „Zwei verschiedene Personen dürfen nie denselben Buchstaben bekommen“ und die README-Aussage „nur, wenn jede ‚Mara‘ im Dokument dieselbe sein kann“.

### Fund 3 – HINWEIS, durch diesen PR verursacht: „Nachname, Vorname“-Reihe über einen Zeilenumbruch

Rückbaufähig, „Sturm“ und „Kurz“ bestätigt.
- „Es fehlen Sturm, Jan Kurz, Mia“: bleibt getrennt wie in 3.5.0.
- „Sturm,⏎Jan Kurz,⏎Mia“: 3.5.0 „Name A,⏎Vorname B Name C,⏎Vorname D“, 3.6.0 „Name A,⏎Vorname B Nachname B,⏎Vorname C“.
- Ebenso „Sturm; Jan Kurz; Mia“ und „Sturm / Jan Kurz / Mia“.

Gemeint sein kann „Sturm, Jan“ und „Kurz, Mia“. Dann stehen zwei Personen auf B. Die nähere Lesart ist aber ein Mensch „Jan Kurz“, deshalb nur ein Hinweis.

### Fund 4 – HINWEIS, README ungenau
- „Ein einzeln stehendes ‚Sturm‘, ‚Frau Sturm‘ oder ‚Wiebke‘ gehört nie dazu“ stimmt nicht immer.
  - „Emma Sturms Mutter kam. Emma Sturm fehlt. Emma aus der 4b. Frau Sturm auch.“ gibt in 3.6.0 „Vorname A Nachname A Mutter kam. Vorname A Nachname A2 fehlt. Vorname A aus der 4b. Frau Nachname A2 auch.“
  - „Emma Sturm“ als ganzer eigener Name: „Frau Sturm“ und „Emma aus der 4b“ stehen ebenfalls auf A.
  - Die gemeinsamen Buchstaben bestehen **schon in 3.5.0**. Neu ist nur der zu weite Satz.
- Der README-Text nennt die Einträge mit Anzahl 0, aber nicht die Folge aus Fund 1.

### Fund 5 – HINWEIS, alter Fehler, schon in 3.5.0
CSV mit Kopf „Kind;Klasse;Bemerkung“ und den Zeilen „Wiebke Sturm;3a;…“ und „Jan Sturm;4b;…“, „Sturm“ übernommen: In beiden Fassungen gleich „Vorname A Nachname A“ und „Vorname A2 Nachname A“, bei „Person A“ beide „Person A“. Zwei Personen auf einem Buchstaben, nicht durch diesen PR.

**Zahl der Funde:** LECK 0, FEHLER 2, HINWEIS 3.

## Frühere Funde
1. **Link-Hinweis ohne Schlüsseleintrag:** Der Text wird richtig benannt und exakt zurückgebaut. In den Zufallstexten war kein Hinweis betroffen. Die Behebung (zusätzliche Einträge mit Anzahl 0) verursacht aber Fund 1.
2. **Einzelne Namen beim vollen Namen:** behoben, alle sieben Beispiele getrennt.
3. **„[NAME]s Mutter“:** behoben, Ausgabe wie 3.5.0.
4. **„Maras Freundin Mara kam.“ und „Frau Mara unterrichtet. …“:** behoben, beide getrennt. Verwandte Fälle bleiben offen, siehe Fund 2.
5. **Link-Hinweis „Emma Sturm“:** behoben (Oberfläche, auch Bildbeschreibung, Kopf- und Fußzeile).
6. **README:** weitgehend berichtigt, Rest siehe Fund 4.

## Was ich geprüft habe
- **Zufallstexte (Kern):** 32.000 eigene Texte, davon rund 6.600 neu benannt. Drei Modi, „Unsichere Treffer“ an und aus, eigene Namen, Ausnahmen, eine Einrichtung, Zusammenführen, Lösen, Schalter. Einige Texte, die schon in 3.5.0 abbrachen, wurden übersprungen.
  - Treffer, Schalter und Gruppen gleich wie 3.5.0, „[NAME]“-Ausgabe gleich, zusammengeführte Personen bleiben zusammen.
  - Rückbau exakt und ohne neue Auffälligkeit: 3.6.0-Schlüssel in beiden Fassungen, 3.5.0-Schlüssel in 3.6.0. Die Zufallstexte enthielten keine Links, deshalb fiel Fund 1 dort nicht auf.
  - Texte außerhalb des Dokuments: kein Name bleibt neu stehen.
- **Oberfläche:** TXT, CSV und DOCX (Kopf- und Fußzeile, Bildbeschreibung, Dateiangaben, Link-Hinweise). Rückbau in allen vier Richtungen exakt. Kein sichtbares „undefined“ oder „null“, 0 Anfragen nach außen, keine Seitenfehler.
- **Zählung und Liste:** stimmen. Beispiel „Emma Person A, B“, „Sturm Person A, C“, 4 Personen.
- **Tests:** keine Erwartung, die das Ziel abschwächt. In `mitersetzt-test` wurde der Byte-Vergleich von `reversible.js` durch einen Schlüsselvergleich ersetzt. `wortnamen-test` vergleicht ohne die neue Benennung. Beides ist im Test begründet.
- **Build:** zweimal gebaut, beide Male dieselbe Prüfsumme d910565d…1306, gleich in README und `index.html`. Keine neue Abhängigkeit, kein Netz-Code.

## Antworten auf die zwei Fragen
- **Bekommen durch diesen PR zwei verschiedene Personen neu denselben Buchstaben? JA**, bei „Mara“ und „Maras Mutter“ (Fund 2). Bei Vorname plus bestätigtem Nachnamen fand ich keinen eindeutigen Fall, nur den mehrdeutigen aus Fund 3.
- **Gibt es durch diesen PR einen Rückbaufehler? NEIN beim Ergebnis**, der Text kam in jedem Fall exakt zurück. **Aber JA beim Ablauf:** Die richtige Schlüsseldatei wird neu als „wahrscheinlich falsch“ gemeldet, und der Rückbau hält an (Fund 1).

Nach Easys Regel („wieder zwei verschiedene Personen auf einem Buchstaben … nichts nachbessern, nicht hochladen“) spricht Fund 2 für Anhalten und Nachfragen. Mein Urteil ist ein Rat, die Entscheidung trifft Easy.

**Nicht geprüft:** XLSX über die Oberfläche, PDF, Firefox, echtes Word, iPhone; Zusammenführen und Lösen, Einzelklicks im Text und die gespeicherte Zuordnungstabelle nur am Kern oder im Code, nicht über die Oberfläche; Bestätigung über den „Name übernehmen“-Weg statt über die Klicks der Sammelfrage; `npm run test:all` wie verlangt nicht gestartet.

Skripte zum Nachstellen: /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/u1.mjs (Fund 1, Oberfläche), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/d.mjs (Fund 1, Kern), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/b.mjs (Fund 2, Kern), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/a.mjs (Funde 2 und 3, Kern), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/c.mjs (Fund 4), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/u2.mjs (Funde 2 und 5, Oberfläche), /tmp/claude-0/s/607664251367/scratchpad/g36/arbeit/fuzz.mjs (Zufallstexte)
