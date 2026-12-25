# Guardian-Bericht zur kleinen 3.6.0, Lauf 1, wörtlich

**Guardian-Bericht 3.6.0, Lauf 1.** Alle Namen sind erfunden. Geprüft wurde `index-branch.html` (SHA-256 `01156a92…52c3e`, gleich der index.html im Arbeitsbaum und der Prüfsumme im README) gegen `index-main.html` (3.5.0).

## Urteil: Verstoß gegen die Grenze
Fund 1 verletzt „Nie zwei verschiedene Personen auf einem Buchstaben, die 3.5.0 getrennt hat“. Nach der Abbruch-Regel des Auftrags heißt das: nichts nachbessern, nicht hochladen. Ersetzung und Rückbau unveränderter Ausgaben sind in Ordnung.

- **(a) Wird durch diesen PR etwas anderes ersetzt als in 3.5.0? NEIN.** In allen Proben waren dieselben Stellen an und aus, und es gab kein Leck. Anders sind nur die Platzhalter der Paare. Im Modus „Person A“ entfällt dabei das Leerzeichen zwischen den beiden Namen, wie beauftragt.
- **(b) Gibt es durch diesen PR einen Rückbaufehler oder eine neue Meldung beim Rückbau? NEIN bei unveränderter Ausgabe**, auch über Kreuz. Bei gekürztem Text kann neu „zweifelhaft“ herauskommen (Fund 2, steht im README).
- **(c) Bekommen durch diesen PR zwei verschiedene Personen, die 3.5.0 getrennt hat, denselben Buchstaben? JA** (Fund 1).

## Funde

### Fund 1 – FEHLER, vom PR verursacht (Verstoß gegen die Grenze)
In einzeiligen Listen „Nachname, Vorname Nachname, Vorname …“ werden der Vorname der einen und der Nachname der nächsten Person zusammengelegt. Das passiert, wenn weiter vorn ein Nachname steht, der auch Vorname ist (Otto, Peter, Werner), oder ein doppelter Vorname.

**Beispiel A.** TXT, über die echte Oberfläche: Text laden, in der Sammelfrage bei „Kurz“ und „Sturm“ auf „Name“ klicken, speichern.

Eingabe: `Es fehlen (Nachname, Vorname): Otto, Emma Kurz, Mia Sturm, Jan`
Gemeint sind Emma Otto, Mia Kurz und Jan Sturm.

| Modus | 3.5.0 | 3.6.0 |
|---|---|---|
| Person A | `Person A Person B, Person C Person D, Person E` | `Person A Person B, Person C, Person E` |
| rückbaufähig | `Nachname A, Vorname A Name B, Vorname C Name D, Vorname E` | `Nachname A, Vorname A Name B, Vorname C Nachname C, Vorname E` |

- Mia (Kurz) und der Nachname von Jan Sturm teilen sich „C“. In 3.5.0 waren es C und D.
- Die Zählung sinkt von 5 auf 4 Personen.
- Das Tool selbst liest „Otto, Emma“ als Nachname, Vorname („Nachname A, Vorname A“) und behandelt den Rest derselben Zeile trotzdem andersherum.

**Beispiel B**, ganz ohne Nachnamen, der auch Vorname ist. Gleicher Weg über die Sammelfrage („Kurz“ und „Sturm“ = Name).

Eingabe: `Baum, Emma Lena Kurz, Mia Sturm, Jan`

| Modus | 3.5.0 | 3.6.0 |
|---|---|---|
| Person A | `Baum, Person A Person B, Person C Person D, Person E` | `Baum, Person A Person B, Person C, Person E` |
| rückbaufähig | `Baum, Vorname A Nachname A Name B, Vorname C Name D, Vorname E` | `Baum, Vorname A Nachname A Name B, Vorname C Nachname C, Vorname E` |

**Beispiel C.** `Nachname, Vorname: Peter, Lea Kurz, Mia Sturm, Jan Baum, Tom` (Kurz, Sturm, Baum bestätigt; am Rechenkern geprüft, nicht über die Oberfläche)
- 3.5.0: `Person A Person B, Person C Person D, Person E Person F, Person G`
- 3.6.0: `Person A Person B, Person C, Person E, Person G`. Hier sind gleich zwei Paare falsch: Mia+Sturm und Jan+Baum.
- `Werner, Lea Kurz, Mia Sturm, Jan.` zeigt denselben Fehler.

**Umfang:** Beispiel A und B treten mit „Unsichere Treffer“ an und aus auf. Beispiel A tritt auch in Word auf (dort Namen von Hand als eigene Namen eingetragen).

**Ursache:** `surnameFirst` in `src/core/benennung.js` geht in Dreierschritten rückwärts und gibt bei `firstName(fold(w.t))` sofort `false` zurück. Bei zwei Vornamen („Emma Lena“) trifft der Schritt `k -= 3` kein Komma mehr, und die Schleife endet ebenfalls mit `false`.

**Einordnung:** Man könnte Beispiel A theoretisch auch als „Otto; Emma Kurz; Mia Sturm; Jan“ lesen. Mit der Überschrift „(Nachname, Vorname)“ und der eigenen Gruppierung des Tools ist diese Lesart falsch. Rückbau und Ersetzung sind nicht betroffen.

**Verwandte, seltenere Formen**, die ebenfalls zusammengelegt werden:
- `Kurz - Emma Sturm - Mia Baum - Jan`
- `Kurz: Emma Sturm: Mia Baum: Jan`
- `Frau Kurz, Emma Sturm, Mia Baum, Jan` (mehrdeutig)

### Fund 2 – HINWEIS, vom PR verursacht, im README genannt
Hat jemand Sätze aus der anonymisierten Ausgabe gestrichen, kann der Rückbau neu „zweifelhaft“ melden, wo 3.5.0 „passend“ sagte.

- Eingabe (Sturm, Kurz bestätigt, rückbaufähig): `Emma Sturm fehlt.⏎Mia Kurz fehlt.⏎Emma kommt.`
- Behalten wird nur die mittlere Zeile.
- 3.5.0: „passend“ (2 von 4 Einträgen stimmen). 3.6.0: „zweifelhaft“ (2 von 5).

In meiner Durchzählung kam „passend → zweifelhaft“ 32-mal vor, „zweifelhaft → passend“ 304-mal (von 1932 Kürzungen). Ob das unter „ohne neue Meldung beim Rückbau“ fällt, entscheidet Easy. Bei unveränderter Ausgabe tritt es nicht auf.

### Fund 3 – HINWEIS, README ungenau, vom PR verursacht
- Das README sagt: „Steht neben ‚Wiebke Sturm‘ auch ein einzelnes ‚Sturm‘ im Text, hat er einen Eintrag mehr als in 3.5.0.“ Es können mehr sein, und es geht auch ohne einzelnes „Sturm“.
- Beispiel: `Emma Sturm fehlt.⏎Jan Sturm fehlt.` hat 3 → 4 Einträge. Meine Word-Probe hatte 10 → 12.
- Alle zusätzlichen Einträge gehören zu Platzhaltern, die wirklich im Text stehen. Einträge mit Anzahl 0 kommen nicht dazu.
- Das README sagt außerdem, Namensreihen wie „Sturm, Jan Kurz, Mia“ blieben wie in 3.5.0. Das stimmt wegen Fund 1 nicht immer.

### Fund 4 – HINWEIS, Testlücke, vom PR verursacht
`tests/benennung-test.mjs` prüft umgekehrte Namensreihen. Es fehlen Reihen mit einem Nachnamen, der auch Vorname ist, und mit doppeltem Vornamen. Deshalb ist der Test trotz Fund 1 grün.

### Fund 5 – HINWEIS, vom PR verursacht, harmlos
Auch das kleingeschriebene Eigenschaftswort bildet ein Paar. `Bitte Emma kurz anrufen. Frau Kurz kommt.` (Kurz bestätigt):
- 3.5.0: `Bitte Person A Person B anrufen. Frau Person B kommt.`
- 3.6.0: `Bitte Person A anrufen. Frau Person B kommt.`

Dass „kurz“ ersetzt wird, ist schon in 3.5.0 so. Hier werden keine zwei Personen zusammengelegt.

## Ohne Befund
- **Lecks und Schlusscheck:** 60 Vergleiche über die Oberfläche: 10 Dateien (TXT, CSV, DOCX, XLSX), drei Modi, „Unsichere Treffer“ an und aus. Enthalten waren Kopf-/Fußzeile, Kommentar, Autor/Titel, Bildbeschreibung, Link-Hinweis, Textmarke, geteilte Textläufe, Blattname und Excel-Kopfzeile. Die 20 rückbaufähigen Läufe davon und 4 weitere (CSV und Excel ohne Kopfzeile) wurden in einem zweiten Durchgang mit Rückbau gerechnet. Ersetzte Stellen und offene Punkte waren gleich, kein Name blieb zusätzlich stehen. Im Modus „[NAME]“ waren die Dateien gleich.
- **Rückbau über Kreuz:** 24 rückbaufähige Fälle, je dreimal (3.6.0 in 3.6.0, 3.6.0 in 3.5.0, 3.5.0 in 3.6.0). Alle Dateiteile waren gleich dem Rückbau von 3.5.0, ohne neue Meldung.
- **Zufallstexte:** 24.000 am Rechenkern, davon 1.539 mit Paar, mit Einzelschaltern, zum Teil mit Zusammenführen und Ausnahmen. Keine Abweichung bei Treffern, „[NAME]“, doppelt vergebenen Buchstaben oder Rückbau. Fund 1 erkennt diese Prüfung nicht, weil sie die Bedeutung der Reihe nicht kennt.
- **Einzeln stehende Namen:** wie in 3.5.0, auch im Link-Hinweis („Liste Sturm“), in der Textmarke und im Blattnamen.
- **Oberfläche:** Zählung und Liste passen zu den Buchstaben, 0 Seitenfehler. Die Zuordnungstabelle habe ich nur im Code gelesen.
- **Offline:** 0 Anfragen nach außen, keine neue Abhängigkeit.
- **Geänderte alte Tests:** `mitersetzt-test` und `wortnamen-test` schalten den neuen Schritt ab. „reversible.js byte-gleich“ wurde durch einen Vergleich der Schlüssel ersetzt. Das ist begründet und keine Abschwächung mit Folgen.

## Zahl der Funde
LECK 0, FEHLER 1 (Fund 1), HINWEIS 4 (Funde 2 bis 5). Alle fünf verursacht dieser PR. Neue Altfehler aus 3.5.0 habe ich nicht gefunden.

**Nicht geprüft:** Firefox, Safari/iPhone, echtes Word/Excel, PDF, heruntergeladene Zuordnungstabelle, „Lösen“ einer Zusammenführung über die Oberfläche, Text einfügen, zweimaliges Bauen, ganzer Testlauf.

Proben und Skripte: `/tmp/claude-0/s/607664251367/scratchpad/g36k/arbeit` (Fund 1: `/tmp/claude-0/s/607664251367/scratchpad/g36k/arbeit/uiq.mjs` und `/tmp/claude-0/s/607664251367/scratchpad/g36k/arbeit/b.mjs`). Im Repo habe ich nichts geändert.
