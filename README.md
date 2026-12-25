# Anonymisierer

Ein Werkzeug, das **Klarnamen** in Texten und Dokumenten durch Pseudonyme ersetzt („Person A“, „Person B“ … oder „[NAME]“).
Im Modus **rückbaufähig** kann eine anonymisierte und danach bearbeitete Datei später wieder mit den Klarnamen versehen werden (**Rückbau**).
Es ist **eine einzige Datei: `index.html`**. Sie läuft komplett im Browser und **sendet nichts ins Internet**.

> **Wichtig:** Das Tool findet nie alle Namen. **Die Prüfung in Schritt 2 gehört immer dazu.**
> Lies das Ergebnis immer selbst durch, bevor du es weitergibst.

---

## Bedienung in einfacher Sprache (seit Version 2.5: kompakt)

Das Tool zeigt immer **nur einen Bildschirm**. Oben steht, in welchem Schritt du bist (Haken = erledigt), rechts „Offline“. Unten links ist **„← Zurück“** (nichts geht dabei verloren), unten rechts der **eine Hauptknopf** für den nächsten Schritt. Start, Datei und Speichern passen bei 1366×768 ohne Scrollen auf den Bildschirm (Speichern bis fünf offene Punkte). Im Schritt „Prüfen“ sind dort seit 3.3.0 die ganze Fragekarte und „Weiter zum Speichern“ immer im Bild.

**Start: „Was möchtest du tun?“**
- **Dokument anonymisieren:** Namen durch Platzhalter ersetzen, bevor die Datei an eine KI geht.
- **Dokument zurückbauen:** echte Namen wieder einsetzen (siehe unten „Rückbau“).

### Anonymisieren in drei Schritten

**1. Datei**
- Beantworte die Frage **„Brauchst du die Datei später wieder mit echten Namen?“**:
  - **„Ja, ich baue sie später zurück“**: Modus „rückbaufähig“. Du bekommst zusätzlich eine Schlüsseldatei.
  - **„Nein, anonym reicht“**: Platzhalter „Person A“. Ein Rückbau ist dann nicht möglich.
  - Es ist nichts vorausgewählt. „Weiter“ geht erst, wenn du geantwortet und eine Datei oder einen Text geladen hast.
- Datei in das Feld ziehen oder **„Datei auswählen“**. Fehler (z. B. gescanntes PDF) stehen direkt am Feld.
- **„Stattdessen Text einfügen“** klappt ein Textfeld auf.
- **Nach dem Laden geht es von selbst weiter** (seit 2.14.0): Ist die Frage oben beantwortet, zeigt das Tool gleich „Namen prüfen“; die Zeile „Gelesen: …“ steht dort klein mit. Bei einem Lesefehler bleibst du hier. Über „← Zurück“ kommst du wieder zu Datei, Antwort und Einstellungen.
- Eine Zeile zeigt den **Stand deiner Liste „Eigene Namen“**, z. B. „Eigene Namen: 1 Einrichtung, 3 Personen“ oder „Eigene Namen: keine“. So siehst du sofort, ob die Liste nach dem Neuladen leer ist.
- Der Knopf **„Einstellungen und eigene Namen“** klappt auf: eigene Namen und Ausnahmen, Speichern der Liste (Datei oder Browser), Kontaktdaten an/aus, unsichere Treffer, Platzhalter „[NAME]“.
  - Fügst du einen Eintrag hinzu, solange die Liste nicht im Browser gespeichert wird, steht direkt am Feld: **„Diese Liste gilt nur, bis du die Seite schließt oder neu lädst.“** mit dem Knopf **„Dauerhaft in diesem Browser speichern“**. Standard bleibt: nicht speichern.

**2. Prüfen: „Namen prüfen“**
- **Gelb wird ersetzt. Klick auf ein Wort schaltet es um.** Drei Markierungen im Text (seit Version 2.6.1):
  - **blassgelbe Fläche** = wird ersetzt (Personen, Einrichtungen, Kontaktdaten und eigene Namen gleich),
  - **dünner gestrichelter Rand** = hier ist eine Frage offen (mit blasser Fläche, wenn die Stelle im Moment ersetzt wird),
  - **kräftig gelb, dicker brauner Rand, fett** = die Stelle(n) der Frage, die gerade in der Fragekarte steht. Auch das Wort im Satz-Ausschnitt der Karte sieht so aus. Bei Fragen zu den Dateiangaben und ohne gezeigte Frage ist nichts kräftig markiert.
  - Ausgeschaltete Stellen sind nicht markiert. Wer es ist und was passiert, steht beim Überfahren mit der Maus und in der Liste (bei der gerade gefragten Stelle mit „aktuelle Frage“).
- **Zur Stelle rollen (seit 2.6.1):** Wird eine andere Frage gezeigt, rollt die Ansicht zur ersten Stelle dieser Frage, etwa in die Mitte (in breiten Tabellen auch seitlich; bei Excel wechselt erst der Blatt-Reiter). Ist die Stelle schon ganz zu sehen, wird nicht gerollt. Ein Klick auf eine Markierung oder das Umschalten einer Spalte rollt nicht.
- **Excel und CSV** erscheinen als echte Tabelle mit Spaltenbuchstaben und Zeilennummern; lange Texte brechen um, sonst scrollt die Tabelle seitlich. Jedes Excel-Blatt hat einen Reiter, ausgeblendete mit „(ausgeblendet)“. Kommentare, Kopf-/Fußzeilen, Blattnamen und Bildbeschreibungen stehen darunter als eigene, benannte Zeilen („Kommentar zu Zelle C7“, „Kopfzeile, Blatt Liste“, „Bildbeschreibung“). Word-Tabellen erscheinen ebenfalls als Tabelle.
- Einen **nicht erkannten Namen** antippen oder markieren: Direkt daneben erscheinen **„Als Name markieren“** und **„Als Einrichtung markieren“**. Danach wird er **überall** ersetzt, auch mit Endung („Müllers“) und in GROSSSCHREIBUNG („MÜLLER“).
- **Fragekarte** rechts („Frage 2 von 5“, Tasten **J** und **N**):
  - **Vorige und nächste Frage (seit 2.6.1):** Oben rechts in der Karte stehen **←** („Vorige Frage“, Taste Pfeil links) und **→** („Nächste Frage“, Taste Pfeil rechts, nur wenn die Frage schon beantwortet ist). So kannst du eine Antwort **nachträglich ändern**. Die Karte zeigt dann „Bisherige Antwort: Ja/Nein“. Das Ergebnis ist genau so, als hättest du gleich richtig geantwortet: Was die alte Antwort verändert hat, wird zurückgenommen (von Hand umgeschaltete Stellen bleiben, wie du sie gestellt hast), und Fragen, die es mit der neuen Antwort nicht mehr gibt, verlieren ihre Antwort. Dieselbe Antwort noch einmal ändert nichts.
  - Nach einer Antwort kommt die erste noch offene Frage; gibt es keine, die nächste in der Reihenfolge, am Ende „Alle Fragen beantwortet“ (auch dort mit ←).
  - **Einstellung geändert** (auf „Datei“, z. B. „Unsichere Stellen standardmäßig ersetzen“ oder ein Kontakt-Schalter): Alle Antworten und Umschaltungen werden verworfen, der Stand ist wie frisch berechnet. Die Listen bleiben. Die Karte sagt einmal: „Du hast eine Einstellung geändert. Die Fragen sind wieder offen.“
  - **Liste geändert** („Eigene Namen“, Einrichtungen, Ausnahmen): Antworten bleiben gültig. Entfernst du einen Namen, der durch „Ja“ bei einer Frage zu den Dateiangaben in die Liste kam, gilt diese Antwort als „Nein“. Fällt eine Frage durch die Änderung weg, wird ihre Antwort verworfen.
  - **Frage zum Wort**: „Ist „Winter“ ein Name?“ für unsichere Wörter ohne klaren Zusammenhang. **„Ja, Name“ schaltet nur die Stellen an, die nicht im Sachkontext stehen.** „Nein“ schaltet alle unsicheren Stellen des Worts aus.
  - **Namensliste (seit 2.14.0):** Gibt es drei oder mehr Fragen zu Wörtern und Stellen, stehen sie zusammen in einer Liste „Welche dieser Wörter sind Namen?“, je Zeile ein Haken und der Satz. Du hakst nur die Namen an („Alle n anhaken“ hilft, wenn fast alles Namen sind); alles andere bleibt stehen, und ein Klick auf einen Satz zeigt die Stelle im Text. Zeilen direkt nach „der“, „die“, „im“ … stehen weiter unten, weil dort fast nie ein Name gemeint ist, und kein Haken ist vorgewählt (Ausnahme: eigene Namen, siehe unten). „Übernehmen“ (Taste N) geht erst, wenn du das Ende der Liste gesehen hast, und wirkt genau wie „Ja, Name“ oder „Nein“ bei jeder einzelnen Frage. Entschiedene Zeilen bleiben unter „Schon entschieden“ änderbar.
    - Wörter aus deiner Liste „Eigene Namen“ stehen ganz oben mit dem Zusatz „aus deiner Liste“ und sind schon angehakt; du kannst den Haken wegnehmen.
    - Gemessen (Testlauf klicks, 61 erfundene Texte, Nutzer entscheidet immer richtig): Klicks für Namensfragen **136 → 47**, höchstens **12 → 3** je Text; 17 Texte bekommen die Liste. In 8 Dateien (Word, PDF, Excel, CSV) **38 → 8**, höchstens **15 → 2**. Kein Dokument braucht mehr Klicks als vorher; Stellen, Antworten, Ausgabe und Schlüsseldatei sind gleich.
  - **Frage je Stelle** (seit 2.5) bei Wörtern, die auch gewöhnliche Wörter sind (Liste „mehrdeutig“, z. B. Winter, Rose), wenn die Person im Dokument sicher erkannt oder bestätigt ist:
    - direkt nach Artikel oder Präposition („im Winter“, „die Rosen“): bleibt wie bisher aus;
    - gebeugte Form („Rosen“ bei Person Rose, „WINTERS“): bleibt wie bisher ersetzt.
    - Die Karte zeigt den Satz mit der Stelle, darunter „Ist hier die Person Winter gemeint?“ und den heutigen Zustand („Wird im Moment ersetzt.“ bzw. „Bleibt im Moment stehen.“). **Ohne Antwort bleibt alles, wie es ist.** „Nein“ schaltet die Stelle aus, „Ja, ersetzen“ an.
  - **GROSS-Form mit Endung eines von Hand übernommenen Namens** („TANNHÄUSERS“ bei übernommenem „Tannhäuser“): ebenfalls Frage je Stelle; ohne Antwort bleibt sie stehen.
  - **Keine Frage** mehr für Wochentage und Monate allein („Montag“, „Do.“) und für Wochentag vor Uhrzeit („Do 13:30“). Sie bleiben stehen; ein Klick schaltet sie wie jedes Wort um.
  - Namen aus den **Dateiangaben** (Autor, Firma …): „Als Namen übernehmen?“ bzw. „Als Einrichtung übernehmen?“ wie bisher.
  - **Letzte Frage (seit 2.9): „Diese Wörter bleiben stehen. Ist ein Name dabei?“** mit einer Liste von Wörtern, die stehen bleiben und keine gewöhnlichen deutschen Wörter sind; je Wort „Name“, „Einrichtung“ und „bleibt immer stehen“, dazu „Kein Name dabei“ (Taste N). Siehe Abschnitt „Diese Wörter bleiben stehen“.
- Darunter: „19 Personen, 1 Einrichtung“ mit **„Liste zeigen“**. Die Liste klappt an Ort und Stelle auf: je Eintrag Schalter, Name, Zahl und „⋯“ (Schreibweisen, zusammenführen, nie anonymisieren, für nächstes Mal merken, Art umstellen). Einrichtungen stehen als eigene Gruppe.

**3. Speichern**
- Oben ein Satz, z. B. „16 Personen und 1 Einrichtung sind ersetzt. Zwei Punkte bitte noch ansehen:“.
- Darunter **eine Fläche mit je einer Zeile pro offenem Punkt**, jeweils mit einem Knopf rechts:
  - offene Fragen („Beantworten“),
  - seit 2.9: „n Wörter sind noch nicht geprüft. Ist ein Name dabei?“ („Ansehen“), solange die Frage „Diese Wörter bleiben stehen“ offen ist,
  - jeder Fund des Schlusschecks („Ersetzen“, „Als Namen übernehmen“ bzw. „Als Einrichtung übernehmen“, bei Einrichtungen „Im Text zeigen“) mit Fundort in einfacher Sprache („Blatt Teilnehmer, Zelle I6“, „Kopfzeile“, „Kommentar zu Zelle C7“, „Bildbeschreibung“) und dem sichtbaren Text der Stelle,
  - Bilder („Ansehen“),
  - Hinweise zur Datei, die eine Entscheidung brauchen (z. B. eingebettete Objekte werden geleert: Der Inhalt fehlt in der Ausgabe und auch nach dem Rückbau; Pivot-Tabellen; Bildtypen ohne Bereinigung).
- **EIN Häkchen**: „Ich habe alle Punkte gesehen und speichere so.“ Es ersetzt die früheren Einzel-Häkchen. Mit Bildern ist es erst wählbar, wenn du die Bilderliste geöffnet hast. Seit 2.11.2 steht dann direkt beim Häkchen „Sieh dir zuerst die Bilder an.“ mit dem Knopf **„Bilder ansehen“**; er öffnet die Bilderliste und zeigt sie an, danach ist das Häkchen wählbar. Es **fällt zurück**, sobald sich an Treffern, Antworten oder Punkten etwas ändert. Ohne offene Punkte gibt es kein Häkchen.
- Eine Zeile mit den Dateinamen („… bleibt auf diesem PC“, „… geht an die KI“) und den Knöpfen **„1 Schlüsseldatei speichern“**, **„2 Datei speichern“** (rückbaufähig; der zweite geht erst nach dem ersten; die rote Warnung zur Schlüsseldatei steht seit 3.3.0 direkt daneben, ohne Browser-Dialog) bzw. nur **„Datei speichern“**.
- „Lade die Datei danach direkt hoch, ohne sie vorher in Word bzw. Excel zu öffnen.“ mit **„Hinweis für die KI kopieren“**.
- **„Details und andere Formate“** klappt auf: alles, was in Ordnung ist oder das Tool erledigt hat (versteckte Angaben, ausgeblendete Blätter, Wörter wie Platzhalter, Schlusscheck ohne Fund …), die anderen Speicherwege (Text kopieren, .txt, .docx) und die Zuordnungstabelle. Für alle Wege gelten dieselben Sperren.
- Nach dem Speichern: **„Nächstes Dokument“** verwirft alles Geladene; Liste und Einstellungen bleiben.

### Bilder und Bildbeschreibungen (seit Version 2.2)
**Bilder werden nie verändert und nie entfernt.** Das Tool kann nicht lesen, was auf einem Bild steht. Deshalb zeigt es dir vor dem Speichern jedes Bild, damit du selbst nachsehen kannst.
- **„Bilder ansehen“** öffnet auf derselben Seite eine Liste. Je Bild siehst du:
  - eine kleine Vorschau (mit „Größer anzeigen“, z. B. um einen Namen auf einem Scan zu lesen),
  - die Stelle in einfacher Sprache: „im Text bei „…““, „Tabelle“, „Kopfzeile“, „Fußzeile“, in Excel der Blattname mit Zelle oder „Kopf-/Fußzeile“,
  - den Bildtyp (z. B. PNG, JPEG),
  - die Beschreibung des Bildes (Alt-Text und Titel), falls vorhanden.
- Manche Bildtypen kann der Browser nicht zeigen (z. B. **EMF, WMF, TIFF**). Dann steht dort eine graue Kachel: „Kann hier nicht angezeigt werden. Bitte in Word (Excel) ansehen.“
- **Verknüpfte Bilder** liegen gar nicht in der Datei, sondern woanders (z. B. auf einem Netzlaufwerk). Sie haben eine eigene Kachel „verknüpft, nicht in der Datei“. Das Tool lädt sie **nie** nach.
- **SVG-Grafiken** werden nur als Bild gezeigt, nie als Programmcode in die Seite eingebaut.
- **Steht auf einem Bild ein Name oder ein Logo:** Entferne das Bild vorher in Word bzw. Excel und lade die Datei neu.
- Die Vorschauen liegen **nur im Arbeitsspeicher** und werden bei „Nächstes Dokument“ verworfen. Es wird nichts gesendet.

**Bildbeschreibungen** (Alt-Text und Titel von Bildern und Formen, in Word und Excel) werden wie Text behandelt:
- Sie stehen im Schritt „Prüfen“ als eigene Abschnitte, gekennzeichnet als **„Bildbeschreibung“**.
- Namen darin werden erkannt, lassen sich wie im Text markieren und werden beim Speichern ersetzt, **auch wenn der Name sonst nirgends im Text steht**.
- Der Rückbau setzt sie exakt zurück.

### Einrichtungen (seit Version 2.3)
Schulen, Vereine, Firmen und Behörden bekommen einen **eigenen Platzhalter**, damit eine KI sie nicht für eine Person hält.
- **Seit Version 2.8 sucht das Tool Einrichtungen selbst** (Abschnitt „Einrichtungen selbst finden“ unten). Daneben entsteht eine Einrichtung wie bisher so:
  - **von Hand:** die Bezeichnung markieren und **„Als Einrichtung markieren“** wählen (z. B. „Familienzentrum Sonnenblume“),
  - **aus den Dateiangaben:** Steht in Word/Excel eine Firma, fragt das Tool: „In den Dateiangaben steht „…“. Als Einrichtung übernehmen?“ (Autor, Bearbeiter und Manager bleiben Personen-Fragen),
  - **aus der Merkliste „Eigene Namen“:** Beim Hinzufügen wählst du die Art, Person oder Einrichtung.
- **Umstellen:** Im Menü hinter den drei Punkten steht „ist eine Einrichtung“ bzw. „ist eine Person“.
- **Platzhalter:**
  - Modus „Person A“: „Einrichtung A“, „Einrichtung B“ … (eigene Buchstaben, getrennt von den Personen),
  - Modus „[NAME]“: „[EINRICHTUNG]“,
  - Modus „rückbaufähig“: der **ganze Name** wird **ein** Platzhalter „Einrichtung A“. Jede andere Schreibweise derselben Einrichtung bekommt eine Nummer: „des Familienzentrums Sonnenblume“ wird „des Einrichtung A2“, „FAMILIENZENTRUM SONNENBLUME“ wird „Einrichtung A3“. So ist der Rückbau an jeder Stelle exakt. Eine Endung am Schluss bleibt wie bei Personen stehen („des Einrichtung Bs“).
- **Abkürzungen** („FZS“) erkennt das Tool nicht von selbst. Markiere sie ebenfalls als Einrichtung und führe sie im Menü („zusammenführen mit …“) mit der Einrichtung zusammen.
- Ein mehrteiliger Name wird **immer als Ganzes** ersetzt, nie Wort für Wort, auch in Kopf-/Fußzeilen, Bildbeschreibungen und Blattnamen.
- **Vorrang:** Steckt ein Personenname in der Einrichtung („Astrid-Lindgren-Schule“), wird die ganze Einrichtung ein Platzhalter; „Astrid Lindgren“ an anderer Stelle bleibt eine Person.
- Im Schritt „Prüfen“ stehen Einrichtungen in der Liste als eigene Gruppe **„Einrichtungen“**. Im Text sind sie seit 2.5 wie jede ersetzte Stelle gelb markiert; beim Überfahren steht „Einrichtung“ und der Platzhalter.
- Der Speichern-Bildschirm meldet z. B. „6 Personen und 1 Einrichtung sind ersetzt.“ Der „Hinweis für die KI“ nennt auch „Einrichtung A“.

### Einrichtungen selbst finden (seit Version 2.8)
Das Tool findet Schulnamen, Träger, Kitas, Vereine und Firmen **selbst**. Eine gefundene Einrichtung wird **ersetzt und gefragt**: „Ist „Gymnasium Tannhofen“ eine Einrichtung?“ mit „Ja, ersetzen“ und „Nein“. Die Frage gilt für alle Stellen und alle Schreibweisen dieser Einrichtung. Ohne Antwort bleibt sie ersetzt; „Nein“ schaltet alle ihre Stellen aus. Sonst verhält sie sich wie eine von Hand markierte Einrichtung (Platzhalter, Endungen, GROSSSCHRIFT, alle Teile der Datei, Liste auf „Prüfen“, Schlüsseldatei, Rückbau, Schlusscheck).

**Was das Tool selbst findet:**
- **Kopfwort + Name:** ein Kopfwort und danach ein bis drei großgeschriebene Wörter: „Gymnasium Tannhofen“, „Gymnasium Kirchberg Tannhofen“, „Kita Sonnenblume“, „Kinderhaus Regenbogen“, auch mit „am / an der / in / im / bei“ dazwischen („Grundschule an der Lindenau“) und mit Endung („des Gymnasiums Tannhofen“).
  - Kopfwörter: Gymnasium, Schule und Wörter auf -schule, Universität, Kita, Kindergarten, Krippe, Hort, Kinderhaus, Familienzentrum, Jugendzentrum, Verein, Stiftung, Praxis, Klinik, Krankenhaus, Kanzlei, Firma, Institut, Akademie. Neu in 2.8 auch zusammengesetzte Wörter auf -verein, -kita, -kindergarten, -krippe, -stiftung, -praxis, -klinik, -institut, -akademie, -gymnasium („Förderverein“, „Musikakademie“).
- **Name mit Bindestrich vor dem Kopfwort:** „Tannhofen-Gymnasium“, „Erika-Brandner-Schule“. Ein Personenname darin gehört zur Einrichtung.
- **Name vor einer Rechtsform:** GmbH, gGmbH, AG, KG, UG, GbR, eG, e. V., e.V., mbH („Sonnenschein Küchen GmbH“, „Förderverein Tannhofen e. V.“).
- **Name in Anführungszeichen** (zwei bis sechs Wörter, das erste großgeschrieben, kein ganzer Satz), wenn mindestens eins gilt:
  1. direkt davor steht ein Kopfwort oder eine Rechtsform (Kita „Kleine Strolche“),
  2. ein Wort steht in den Namenslisten (Vor- oder Nachname; nicht die Wörter der Liste „mehrdeutig“),
  3. die Wörter stehen zusammengezogen in einer Webadresse oder einem Konto im selben Dokument („Brandner lern und spiel“ und brandner_lern_und_spiel),
  4. dieselbe Wortfolge steht mindestens zweimal im Dokument.
  
  Dann wird der Name ohne die Anführungszeichen ersetzt, auch dort, wo er ohne Anführungszeichen steht.
- **Dieselbe Einrichtung in anderer Schreibweise** bekommt denselben Buchstaben: gleiches Kopfwort und die Namens-Wörter der einen stecken in der anderen („Gymnasium Tannhofen“ und „Gymnasium Kirchberg Tannhofen“), Bindestrich-Form („Tannhofen-Gymnasium“), mit und ohne Rechtsform. Im Modus „rückbaufähig“ hat jede Schreibweise ihre Nummer („Einrichtung A2“ …), der Rückbau ist exakt.

**Was das Tool bewusst nicht findet:**
- Ein Kopfwort allein („an der Schule“, „die Kita öffnet“).
- Ein Kopfwort mit einem Wort, das dort üblich und kein Name ist (Ausschluss-Liste): Schulfächer (Deutsch, Mathe, Mathematik, Englisch, Französisch, Latein, Spanisch, Italienisch, Sport, Musik, Kunst, Religion, Ethik, Biologie, Bio, Chemie, Physik, Geschichte, Erdkunde, Geografie, Sachkunde, Sachunterricht, Informatik, Werken, Textil, Wirtschaft, Politik, Sozialkunde, Hauswirtschaft), Räume (Raum, Räume, Zimmer, Saal, Halle, Küche, Garten, Pausenhof, Flur, Eingang), Funktionen (Rektor/in, Konrektor/in, Direktor/in, Vorsitzende/r, Vorsitz, Aufnahme, Gruppe(n), Hausmeister/in, Personal, Elternvertreter/in), Wörter auf -fest, -feier, -tag, -woche, -raum, -zimmer, -saal, -halle (Sommerfest, Projektwoche), Wochentage, Monate und Schuljahr, Halbjahr, Jahrgang, Jahrgangsstufe, Klasse(n), Unterricht, Anmeldung, Leitung, Schulleitung, Eltern, Elternbeirat, Elternabend, Kinder, Schüler(in/innen), Lehrer(in/innen), Lehrkraft, Lehrkräfte, Mitglied(er), Vorstand, Satzung, Öffnungszeiten, Betreuung, Gebühr(en), Beitrag, Beiträge, Träger, Gebäude, Hof, Ferien, Termin(e), Team, Sekretariat, Verwaltung, Kontakt, Telefon, Fax, Adresse, Anschrift, Website, Webseite, Homepage, Mittagessen, Essen, Mensa, Aula, Turnhalle, Sporthalle, Bibliothek, Kosten, Programm, Stundenplan, Speiseplan, Elternbrief, Info(s), Informationen, Hinweis(e), Formular, Antrag, Woche(n), Jahr, Tag(e), Uhr, Beginn, Ende, Neubau, Alltag („Ganztagsschule Schuljahr“ ist kein Fund).
- Titel in Anführungszeichen hinter Vortrag, Kurs, Projekt, Thema, Motto, Buch, Titel, Lied, Film, Workshop, Seminar, Fach, AG, Stück, Artikel (außer Merkmal 1 bis 3 gilt).
- Orte allein („Stadt Kirchberg“, „Freistaat Bayern“). Ein Ort wird nur als Teil eines Einrichtungsnamens ersetzt.

**Was nur gewarnt wird:** Ein Name in Anführungszeichen ohne eins der Merkmale 1 bis 4 wird nicht ersetzt und nicht gefragt. Er steht im Punkt „Hier könnte eine Einrichtung stehen“ auf „Speichern“.

**Vorrang:** Namensspalten (2.6), Webadressen, Konten, E-Mail und Adressen gehen vor; von Hand markierte Einrichtungen und Namen gehen vor. Markierst du eine gefundene Einrichtung von Hand, ist sie ab dann sicher und ihre Frage fällt weg. Die Liste „Ausnahmen“ gilt auch hier.

**Von Hand markieren gewinnt immer (seit 2.8.1):** Hast du eine gefundene Einrichtung vorher ausgeschaltet (Liste, Klick) oder mit „Nein“ beantwortet und markierst sie danach von Hand als Einrichtung, wird sie ersetzt und ist sicher. Dasselbe gilt für „Als Name markieren“, auch für einen Teil eines Namens („Grawert“ in „Melanie Grawert“): Jede Stelle, in der der markierte Name steht, wird ersetzt.

**Personen gehen vor:**
- Eine gefundene Einrichtung endet **vor einer Anrede oder einem Titel** (Herr, Frau, Dr., Prof. …): Aus „Gymnasium Tannhofen Herr Kessler“ wird die Einrichtung „Gymnasium Tannhofen“ und die Person „Herr Kessler“.
- Eine gefundene Einrichtung verdeckt **nie eine Stelle, die das Tool sonst sicher als Person ersetzt** (Ausnahme: Name mit Bindestrich wie „Erika-Brandner-Schule“). Ist das so, wird die Person ersetzt. Steht die Person hinter dem Kopfwort („Verein Quarstedt“, wenn auch „Herr Anton Quarstedt“ im Text steht), endet die Einrichtung vor ihr; bleibt dann nur das Kopfwort, gibt es keine Einrichtung und **keinen** Warnpunkt (seit 2.8.1; „Verein“ bleibt stehen, der Name ist ersetzt). In den übrigen Fällen (Name in Anführungszeichen wie „Haus Marlene“, Name vor einer Rechtsform wie „Quarstedt GmbH“) steht die Einrichtung im Punkt „Hier könnte eine Einrichtung stehen“.
- Steht eine **Person direkt hinter der Einrichtung, ohne Anrede** (seit 2.8.1), endet die Einrichtung vor der Person: Aus „Kita Sonnenblume Jana Wolters“ werden die Einrichtung „Kita Sonnenblume“ und die Person „Jana Wolters“. Bleibt vor der Person nur das Kopfwort, ist es kein Fund.
- **„von / vom / von der“ vor einer Einrichtung** („Frau Okonkwo vom Gymnasium Kirchberg Tannhofen“): unverändert wie in 2.8.0. Die Person „Okonkwo vom Gymnasium“ wird ersetzt, der Name der Einrichtung dahinter bleibt Klartext. Eine Regel dafür war in 2.8.1 geplant, wurde aber nach der Prüfung wieder herausgenommen, weil sie in anderen Fällen Namen im Klartext ließ (eigener Auftrag). Echte Namen mit Zusatz bleiben ganz („Herr von Brandner“, „Frau von Horten“).
- **Eine gefundene Einrichtung, die nicht ersetzt wird, gibt ihre Wörter frei**, gleich warum: „Nein“, Ausschalten in der Liste, Klick oder (seit 2.8.1) die Einstellung „Unsichere Stellen standardmäßig ersetzen“ aus. Das Tool sucht dort wieder nach Personen, mit eigenen Fragen, so wie ohne die Einrichtungs-Suche. Jeder Name, den Version 2.7 ersetzt hat, bleibt so ersetzt.
- Wo eine gefundene Einrichtung endet, richtet sich **nur nach der Erkennung**, nicht nach Schaltern oder Antworten (seit 2.8.1): Schaltest du eine Person aus, wird die Einrichtung daneben dadurch nicht länger.

**Neuer Punkt auf „Speichern“:** Wird eine gefundene Einrichtung nicht ersetzt und ist ihre Frage offen (z. B. weil „Unsichere Stellen standardmäßig ersetzen“ aus ist), steht dort „Eine Einrichtung steht noch im Text: …“ mit Fundort, „Im Text zeigen“ und „Ersetzen“. Nach „Nein“ oder bewusstem Ausschalten kommt kein Punkt.

### Namensspalten in Tabellen (seit Version 2.6)
In Excel, CSV und Word-Tabellen schaut das Tool auf die **Überschrift einer Spalte**. Steht dort ein Namenswort, gilt jede **reine Namenszelle** darunter als Name, auch wenn der Name in keiner Liste steht (z. B. „Brzęczek“ unter „Nachname“, „Dimitrios“ unter „Vorname“).
- **Kopfzeile:** die erste Zeile, in der mindestens die Hälfte der Spalten gefüllt ist (Titelzeilen darüber zählen nicht). Sie muss wie eine Kopfzeile aussehen (mindestens ein üblicher Spaltenkopf wie „Name“, „Kurs“, „E-Mail“). Folgt direkt eine zweite Zeile nur aus Spaltenköpfen mit einem Namenswort („Nachname | Vorname“ unter „Teilnehmer“), zählt sie mit. Verbundene Zellen in der Kopfzeile gelten für alle Spalten darunter.
- **Starke Kopfwörter:** Name, Namen, Nachname, Vorname, Familienname, Rufname, Geburtsname. Jede reine Namenszelle darunter ist **„sicher“** ein Name, auch „Koch“, „Winter“ oder „Mai“ (die Spalte hat Vorrang vor „mehrdeutig“ und vor der Regel für Wochentage und Monate).
- **Schwache Kopfwörter:** Lehrkraft, Lehrer/in, Kursleitung, Kursleiter/in, Leitung, Teilnehmer/in, Teilnehmende, Kind, Kinder, Schüler/in, Mitarbeiter/in, Ansprechpartner/in, Person, Eltern, Erziehungsberechtigte, Trainer/in, Referent/in, Dozent/in, Betreuer/in, Bearbeiter/in, verantwortlich. Eine reine Namenszelle darunter ist **„sicher“**, wenn ein Wort in einer Namensliste steht, wenn es zwei Namenswörter sind oder eine Anrede/ein Titel davor steht („Dr. Haberkorn“). Sonst **„unsicher, an“** (ersetzt und als Frage).
- **Nur ganze Kopfwörter zählen:** „Dateiname“, „Benutzername“, „Kursname“, „Firmenname“ oder „Name der Schule“ machen **keine** Namensspalte.
- **Reine Namenszelle:** 1 bis 4 großgeschriebene Wörter oder Namenszusätze („von der Heide“), davor darf eine Anrede stehen. Keine Ziffern, kein Satz. „Koch, Sabine“ in einer Zelle ist eine Person (Nachname, Vorname).
- **Nie ein Name:** leere Zellen, die Kopfzeile selbst und übliche Füllwerte: N.N., NN, offen, vakant, alle, siehe oben, s. o., dito, do., frei, keine, keiner, niemand, unbekannt, folgt, entfällt, tbd, tba, k. A., x, Striche („-“, „–“, „—“), „?“, „…“.
- **Eine Person je Zeile:** Vorname (Spalte „Vorname“/„Rufname“) und Nachname (Spalte „Nachname“/„Familienname“/„Geburtsname“) in derselben Zeile sind **eine** Person: ein Buchstabe („Person F“), im Modus „rückbaufähig“ „Vorname F“ und „Nachname F“. Kommt dieselbe Person woanders im Dokument vor („Frau Koch“), bekommt sie denselben Buchstaben.
- **Spalte von Hand:** Im Schritt „Prüfen“ steht an jeder Spaltenüberschrift der Tabelle ein Schalter **„Namen“** (bei Word-Tabellen „Spalte 1“, „Spalte 2“ …). Eine erkannte Namensspalte ist angehakt und farbig. Anhaken wirkt wie ein starkes Kopfwort (auch bei Tabellen ohne Kopfzeile: dann alle Zeilen); Abhaken schaltet die Regel für diese Spalte aus. Das gilt als Änderung der Treffer: Das Häkchen beim Speichern muss neu gesetzt werden, und wurde schon eine Schlüsseldatei gespeichert, gibt es eine neue Kennung.
- **Anrede in der Nachbarzelle (Excel):** Steht in einer Zelle nur „Frau“ oder „Herr“, gilt die rechte Nachbarzelle wie in Word und CSV als Name (Regel „Anrede allein“). Ist die Spalte eine Namensspalte, gilt die Namensspalte.

### Tabellen: Spalten behandeln (seit Version 2.10, Personen-Tabellen seit 2.11)
Bei **Excel- und CSV-Tabellen mit Kopfzeile** entscheidest du **je Spalte**, was mit ihr passiert. Das Tool schlägt es vor.

**Drei Möglichkeiten je Spalte:**
- **Name:** Jede gefüllte Zelle wird als Person ersetzt, auch unbekannte, klein geschriebene und mehrteilige Namen. Mehrere Namen in einer Zelle (getrennt durch `|`, `;`, `/` oder „und“) werden einzeln ersetzt. Füllwerte wie „keine“, „N.N.“ oder „–“ bleiben stehen.
- **ganz ersetzen:** Jede gefüllte Zelle wird als Ganzes durch einen Platzhalter ersetzt, egal ob Text, Zahl oder Datum. Gleicher Wert = gleicher Platzhalter. Platzhalter: **[ADRESSE]**, **[TELEFON]**, **[E-MAIL]**, **[DATUM]**, **Einrichtung A** und **[ANGABE]** (für alles andere). Im Modus „rückbaufähig“ mit Nummer: [DATUM-1], [ANGABE-1] … (Ausnahme seit 2.11.1: heikle Spalten, siehe unten)
- **wie bisher (lesbar):** Das Tool sucht Namen im Text der Zelle. Die Spalte bleibt sonst lesbar.

**Wichtig:** Ersetzte Spalten kann eine KI danach **nicht mehr inhaltlich prüfen**. Stell eine Spalte auf „wie bisher“, wenn die KI ihren Inhalt braucht und darin nichts über eine Person steht.

**Personen-Tabelle: im Zweifel ersetzen (seit 2.11).** Hat eine Tabelle eine Kopfzeile und mindestens eine Spalte mit Namen, ist sie eine **Personen-Tabelle**. Dort bleibt eine Spalte nur lesbar, wenn sie erkennbar harmlos ist. Das Tool prüft je Spalte in dieser Reihenfolge:
1. **Bekannte Überschriften** (Liste unten) gelten weiter. „Name“ gibt es aber nur noch, wenn ein Namenswort in der Überschrift steht (Nachname, Vorname, Vornamen, Rufname, Familienname, Geburtsname, Name). „Wunschpartner“, „Ansprechpartner“ oder „Erziehungsberechtigte“ ohne Namenswort werden ganz ersetzt.
2. **Heikle Themen** werden ganz ersetzt als [ANGABE]. Es genügt ein Wortstamm irgendwo in der Überschrift, auch mitten in einem Wort: rel., konf. und rel- (als Abkürzung, z. B. „Rel.-Unt.“, „Rel-Unt“, „Konf.“), RU und DaZ (nur als ganze Überschrift), relig, konfess, glaub, zuzug, asyl, aufenth, herkunft, staats, national, sprach, gesund, krank, diagn, allerg, medik, behind, beeintr, störung, lrs, legasth, dyskalk, inklus, förder, msd, therap, sorge, wohn, pflege, einkommen, sozial, bemerk, erläut, notiz, anmerk, hinweis, komment, sonstig, wunsch, dazu flucht, migra, jugendamt, vormund, psych, adhs, autis, nachteilsausgl, notenschutz, bekenntnis, geburtsland, ethni, familienstand, lebt bei. **Nicht** heikel: „Fremdsprache“ (bei „sprach“) und „Gewünschte …“ (bei „wunsch“), denn das sind gewählte Fächer. Trifft ein Wortstamm neben „Einrichtung“, gilt [ANGABE].
3. **Datumswerte:** Enthält eine Spalte überwiegend Datumswerte, wird sie ganz ersetzt als [DATUM].
4. **Alle übrigen Spalten nach ihrem Inhalt:** Eine **Auswahl-Spalte** bleibt lesbar: höchstens 12 verschiedene Werte, jeder höchstens 40 Zeichen, und die Werte wiederholen sich (höchstens ein Drittel so viele verschiedene Werte wie gefüllte Zellen). Alles andere (Freitext, viele verschiedene Werte, laufende Nummern) wird ganz ersetzt als [ANGABE].

**Seltene Werte (seit 2.11).** In einer lesbaren Spalte einer Personen-Tabelle wird ein Wert, der **weniger als 3-mal** vorkommt, durch [ANGABE] ersetzt. Sonst wäre z. B. ein Doktortitel, den nur zwei Eltern haben, ein Hinweis auf die Person. Schalter in der Übersicht: **„Seltene Werte (weniger als 3-mal) ersetzen“**, Standard an. Bei Tabellen mit **weniger als 20 Zeilen** ist die Regel aus: Dort trägt sie nicht. Das steht dann als Hinweis in der Übersicht; bitte prüfe die lesbaren Spalten dort selbst.

**Du siehst, was lesbar bleibt.** Die Übersicht zeigt für jede lesbare Spalte ihre Werte mit Häufigkeit, die häufigsten zuerst (z. B. „Schulweg: Bus 30, Fahrrad 15, zu Fuß 15“), und wie viele seltene Werte ersetzt werden. Lesbare Spalten sind nicht eingeklappt. Auf „Speichern“ steht bei jeder Personen-Tabelle der Punkt **„Diese Spalten bleiben lesbar: …“** mit „Ansehen“. Er läuft über das eine Häkchen.

**Kopfzeile (seit 2.11):** Eine Zelle der Kopfzeile bleibt immer stehen, wenn sie **nur aus üblichen Spaltenkopf-Wörtern** besteht (z. B. „Name“, „Nachname“, „1. Erziehungsberechtigte/r Vorname“, „Übertritt von“, „Bisherige Grundschule“; Zahlen höchstens zweistellig wie „1.“). Jede andere Zelle der Kopfzeile prüft das Tool wie jeden Text, mit allen Trefferarten (Namen, Kontaktdaten, eigene Namen, Handmarkierung). Beispiel: „Klassenleitung Frau Wetzlarski, Tel. 0171 …“ in der Kopfzeile wird ersetzt. Zu den Wörtern zählen die Namens- und üblichen Spaltenköpfe (siehe „Namensspalten“) und übliche Köpfe aus Schul-Stammdaten (Liste `HEAD_SCHOOL_WORDS` in `src/core/detect.js`).

**Für alle anderen Tabellen** (ohne Spalte mit Namen, z. B. ein Raumplan) gilt der Vorschlag nur anhand der Überschrift wie in 2.10; was dort nicht passt, bleibt „wie bisher“.

**Vorschlag anhand der Überschrift.** Es genügt, dass ein Schlüsselwort als ganzes Wort irgendwo in der Überschrift steht. Groß- und Kleinschreibung, Umlaute (auch „ae“, „oe“, „ue“) und ss/ß sind egal; Zusätze wie „1.“ oder „Erziehungsberechtigte/r“ stören nicht. Teile eines Wortes zählen nicht („Dateiname“, „Ortsangabe“).
- **Name:** Nachname, Vorname, Vornamen, Rufname, Familienname, Geburtsname, Name, Ansprechpartner, Wunschpartner, Erziehungsberechtigte(r). „Erziehungsberechtigte“ zählt nur, wenn sonst kein anderes Wort folgt (außer Nummer und „/r“): „1. Erziehungsberechtigte/r akad. Titel“ bleibt „wie bisher“. „Name“ zählt nicht in „Name der Schule/Einrichtung/Firma“ (dort gilt die Einrichtung).
- **ganz ersetzen als [ADRESSE]:** Strasse, Straße, Hausnummer, Hausnr, PLZ, Postleitzahl, Ort, Wohnort, Ortsteil, Stadt, Gemeinde, Anschrift, Adresse.
- **ganz ersetzen als [TELEFON]:** Telefon, Handy, Mobil, Fax, Notfallnummer. **Als [E-MAIL]:** E-Mail, Mail.
- **ganz ersetzen als [DATUM]:** Geburtsdatum, geboren, Geb.-Datum, Zuzugsdatum, seit 3.4.0 auch Geburtstag, aber nur, wenn **jede gefüllte Zelle** der Spalte ein Datum in Ziffern (03.05.2014, 3.5., 2014-05-03) oder eine Excel-Datumszelle ist und die Überschrift kein anderes Schlüsselwort enthält. Steht auch nur ein Name oder „3. Mai“ darin, gilt die Spalte wie in 3.3.0.
- **ganz ersetzen als Einrichtung:** Schule, Grundschule, Übertritt von, Kita, Kindergarten, Arbeitgeber, Firma, Einrichtung.
- **ganz ersetzen als [ANGABE]:** Erläuterung, Bemerkung, Notiz, Notizen, Anmerkung, Hinweis, Kommentar, Sonstiges, Diagnose, Gesundheit, gesundheitlich, Krankheit, Allergie, Medikament, Beeinträchtigung, Störung, Inklusion, Sorgerecht, Religion, Konfession, Staatsangehörigkeit, Muttersprache, Sprache, Geburtsort, Geburtsland, Zuzug, Schulnummer, GKZ, Kennzahl, Wunsch.
- **Mehrere Gruppen:** Die strengere gilt: „ganz ersetzen“ vor „Name“ vor „wie bisher“. Unter den Platzhaltern gewinnt [ANGABE]; Adresse, Telefon, E-Mail und Datum gehen vor Einrichtung; zwei verschiedene davon ergeben [ANGABE] („1. Bemerkung Notfallnummer“ → [ANGABE], „Notizen der Schule“ → [ANGABE]).
- Alles andere: **wie bisher**.

**Eine Person je Zeile:** Stehen Vorname(n) und Nachname mit demselben Vorspann in einer Zeile (z. B. beide beginnen mit „1. Erziehungsberechtigte/r“), sind sie **eine** Person. Kind, 1. und 2. Erziehungsberechtigte/r sind so je Zeile drei Personen, auch wenn sie denselben Nachnamen haben. Gibt es zwei Vornamen-Spalten (Rufname und Vornamen laut Geburtsurkunde), gehören beide zur selben Person.

**So sieht es aus:** Im Schritt „Prüfen“ kommt zuerst die Übersicht **„Spalten“** (je Blatt): je Spalte die Überschrift, die Zahl der gefüllten Zellen und die Auswahl „Name“, „ganz ersetzen“ oder „wie bisher“. Ersetzte Spalten stehen oben. Mit **„So übernehmen“** geht es zu den Fragen; über „Ändern“ oberhalb der Fragen kommst du zurück. In der Tabelle sind ersetzte Spalten farbig und tragen „ersetzt: Name“ bzw. „ganz ersetzt“.
- Auch bevor du „So übernehmen“ klickst, gilt die Auswahl in der Übersicht (am Anfang die Vorschläge). Auf „Speichern“ steht dann der Punkt „Die Spalten sind noch nicht geprüft.“ mit „Ansehen“.
- Eine andere Wahl oder der Schalter „Seltene Werte“ gilt wie eine Einstellung: Antworten und Umschaltungen fallen weg, die Fragen sind wieder offen.
- **Formeln und verbundene Zellen** in einer ersetzten Spalte ersetzt das Tool nicht; es meldet sie auf „Speichern“ mit Zelle.
- **Merkliste an:** Das Tool merkt sich deine Wahl je Überschrift (nur die Überschrift, nie Inhalte).

**Rückbau:** Zahl- und Datumszellen stehen in der Ausgabe als Text-Platzhalter in der Zelle; ihr Format bleibt. Der Rückbau schreibt Wert, Zelltyp (Zahl, Datum, Wahrheitswert) und Format exakt zurück. Im Modus „rückbaufähig“ bekommt Text mit gemischter Formatierung in einer ganz ersetzten Zelle je Textlauf einen Platzhalter und kommt exakt zurück. Schlüsseldateien mit [DATUM-…]/[ANGABE-…] oder Zelltyp haben die Format-Version 3; ältere Versionen des Tools lehnen sie klar ab („Unbekannte Version“). Alle übrigen Schlüsseldateien bleiben wie bisher (Version 1 oder 2), und alte Schlüsseldateien bauen weiter exakt zurück.

Seltene Werte kommen beim Rückbau ebenso exakt zurück (eigener Platzhalter [ANGABE-…], Zahl- und Datumszellen mit Zelltyp).

**Heikle Spalten: eigene Nummer je Zelle (seit 2.11.1, nur Modus „rückbaufähig“).** In einer Spalte, die ganz als [ANGABE] ersetzt wird und in deren Spaltenkopf ein heikler Wortstamm steht (Liste unter „Personen-Tabelle“, z. B. Religion, Staatsangehörigkeit, Sorgerecht; auch in Tabellen ohne Namensspalte, z. B. „Bemerkung“ oder „Kommentar“ in einer Kursliste), bekommt jede gefüllte Zelle eine eigene Nummer, auch wenn der Inhalt gleich ist. Sonst verriete die Häufigkeit einer Nummer den Inhalt (z. B. „[ANGABE-3]“ 40-mal = die häufigste Religion). Diese Zellen bekommen ihre Nummern zuletzt, in der Reihenfolge im Dokument; derselbe Lauf ergibt dieselbe Ausgabe. Die übrigen Angaben zählen davor ohne Lücken fortlaufend, dort gilt weiter „gleicher Wert = gleiche Nummer“; ihre Zahl kann sich gegenüber 2.11.0 ändern (z. B. [ANGABE-12] statt [ANGABE-10]). Die Spalten-Übersicht zeigt bei diesen Spalten „Eigene Nummer je Zelle“, und der Hinweis für die KI sagt, dass verschiedene Nummern dort nichts über gleiche oder verschiedene Inhalte sagen. Die Schlüsseldatei hat dasselbe Format wie bisher (Format-Version 3), nur mehr Einträge; Schlüsseldateien aus 2.11.0 bauen weiter exakt zurück. Eine Excel-Zelle mit mehreren formatierten Teilen hat wie bisher einen Platzhalter je Teil, jeder mit eigener Nummer. In den Modi „Person A“ und „[NAME]“ ändert sich nichts.

**Gilt für Excel und CSV.** Tabellen in Word und PDF: wie bisher.

### Webadressen und Konten (seit Version 2.7)
Zwei neue Arten wie E-Mail und Telefon. Schalter **„Webadressen und Konten“** bei den anderen Kontakt-Schaltern, Standard: an.
- **Webadresse:** alles mit `http://`, `https://` oder `www.` am Anfang, und Adressen ohne `www` mit einer bekannten Endung, z. B. `kita-sonne.de/kontakt`. Der Pfad gehört dazu. Platzhalter: **[WEBADRESSE]**, im Modus „rückbaufähig“ **[WEBADRESSE-1]**, [WEBADRESSE-2] … (gleiche Adresse = gleiche Nummer).
  - Bekannte Endungen (Liste im Code, `src/core/patterns.js`): de, com, org, net, eu, info, at, ch, li, lu, nl, fr, pl, cz, dk, se, fi, uk, us, gr, pt, ie, tr, ru, biz, edu, gov, int, tv, io, app, online, shop, site, website, blog, news, digital, cloud, email, family, social, bayern, berlin, koeln, hamburg, nrw, ruhr, saarland, schule, wien, bzh, swiss, gmbh, kaufen, jetzt.
  - **Keine Webadresse:** Dateinamen („bericht.docx“, „liste.xlsx“), Abkürzungen („z.B.“, „u.a.“), Zahlen und Uhrzeiten („13.20“). Der Teil hinter dem @ einer E-Mail-Adresse bleibt E-Mail.
- **Konto:** der Kontoname nach Instagram, Facebook, TikTok, YouTube, LinkedIn, X, Twitter, Threads, Mastodon, Telegram, Snapchat oder WhatsApp-Kanal mit Doppelpunkt oder @ („Instagram: kita_sonne“, „TikTok @kita.sonne“), und ein allein stehendes @name. Nur der Kontoname wird ersetzt, das Wort „Instagram“ bleibt. Platzhalter: **[KONTO]**, rückbaufähig **[KONTO-1]** …
- **Verknüpfungen in Word und Excel:** Eine ersetzte Webadresse steht auch nicht mehr im Ziel der Verknüpfung, in der Feldfunktion HYPERLINK oder im Link-Hinweis (Tooltip). Im Modus „rückbaufähig“ bekommt auch ein Ziel, das nur in der Verknüpfung steht (z. B. mit Pfad), eine eigene Nummer; es steht mit Anzahl 0 in der Schlüsseldatei, und der Rückbau setzt das Ziel exakt wieder ein.
- Der „Hinweis für die KI“ nennt die neuen Platzhalter mit.

### Sperre beim Speichern und Warnpunkt (seit Version 2.7)
Neue Punkte auf „Speichern“. Sie laufen über das **eine Häkchen** wie alle Punkte und verschwinden, sobald ihr Grund weg ist.
- **Es wird gar nichts ersetzt:** „In dieser Datei wird nichts ersetzt. Bitte prüfe Namen, Schulname, Firma, Webadresse und Konto und markiere sie von Hand.“
- **Kaum Großbuchstaben** (seit 3.4.0): „Dieser Text hat kaum Großbuchstaben. Klein geschriebene Namen erkennt das Tool nicht. Lies ihn ganz durch und markiere jeden Namen von Hand.“ Kommt ab 4 Wörtern, wenn weniger als 15 % der Wörter groß beginnen (gezählt im ganzen Dokument; ein klein geschriebener Absatz in einem sonst gewöhnlichen Text löst ihn nicht aus). Der Satz steht auch auf „Namen prüfen“ über dem Text; wird gar nichts ersetzt, steht dort „Hier wird nichts ersetzt. …“. Werden **nur Datumsangaben** ersetzt, bleibt die Warnung mit dem Satz „In dieser Datei werden nur Datumsangaben ersetzt. …“.
- **Webadresse oder Konto steht noch im Text** (nur wenn der Schalter „Webadressen und Konten“ aus ist): jede Stelle mit Fundort und „Im Text zeigen“; „Ersetzen“ schaltet den Schalter ein.
- **Warnpunkt „Hier könnte eine Einrichtung stehen.“** Seit 2.8 nur noch für Namen in Anführungszeichen, die das Tool nicht sicher genug als Einrichtung erkennt, und für gefundene Einrichtungen, die eine sichere Person verdecken würden und nicht vor ihr enden können („Haus Marlene“, „Quarstedt GmbH“; Abschnitt „Einrichtungen selbst finden“). Kopfwort + Name einer sicheren Person („Verein Quarstedt“) steht seit 2.8.1 nicht mehr darin. Es sind höchstens zehn Stellen aufgeführt, dann „und n weitere“, jede mit Fundort und „Im Text zeigen“. Der Punkt **warnt nur**: Er ersetzt nichts, stellt keine Frage und ändert keine Ausgabe. Eine Stelle fällt weg, sobald sie ersetzt ist (von Hand als Einrichtung oder Name markiert).
- **Eine Einrichtung steht noch im Text** (seit 2.8): siehe „Einrichtungen selbst finden“.

### Diese Wörter bleiben stehen (seit Version 2.9)
Bevor gespeichert wird, zeigt das Tool **eine kurze Liste** mit Wörtern, die **stehen bleiben** und **keine gewöhnlichen deutschen Wörter** sind. Dort fallen Namen auf, die das Tool nicht kennt (seltene Nachnamen, Kürzel wie „GYMTH“, Ortsteile).

**Was in die Liste kommt** (alles muss zutreffen):
- mindestens 3 Buchstaben, groß geschrieben oder ganz in GROSSBUCHSTABEN, nur Buchstaben (Teile mit Bindestrich einzeln; Wörter mit Ziffern nicht),
- wird im Moment **nicht ersetzt**, steht nicht in „Ausnahmen“,
- steht **nicht in der Wortliste** (klein verglichen, in der Schreibweise der Liste und in der des Tools, z. B. ohne Akzente). Es zählt die genaue Wortform: keine Zerlegung („Rautenbach“ ist nicht „Rauten“ + „Bach“), kein Abschneiden von Endungen.
- **Ausnahme seit 2.13.1:** Wörter und Orte, die zugleich häufige Namen sind („Binder“, „Rosenberg“, „Bamberg“), stehen in der Liste, obwohl die Wortliste sie kennt (siehe „Zusatzliste Namen“, Einstufung Sammelfrage). Seit 2.13.2 auch Namen vor einem Straßen- oder Hauptwort („Heute hat Zeller Dienst.“). Steht ein solches Wort direkt hinter einem Artikel oder Ortswort, allein deshalb nicht; ist es an anderer Stelle gemerkt, zählen alle Stellen mit.
- Ein Wortteil mit Ergänzungsstrich („**Förder-** oder Instrumentalunterricht“) zählt als bekannt, wenn ein Wort der Liste so beginnt.
- Gelesen werden alle Textteile, die das Tool liest: Text, Kopf- und Fußzeilen, Fußnoten, Kommentare, Zellen, Blattnamen, Bildbeschreibungen, PDF-Text.
- Jedes Wort steht einmal da, mit der Zahl seiner Stellen, in der Reihenfolge des ersten Vorkommens.

**Was die Liste nicht zeigt:** Namen, die auch gewöhnliche Wörter sind oder in der Wortliste stehen (z. B. „Schuster“, „Regenbogen“, „Adler“). Sie bleiben Sache der Prüfung im Text (Ausnahmen: siehe oben, seit 2.13.1, und direkt hinter einem Vornamen, seit 3.1.0). Kleingeschriebene Wörter und Wörter mit 1 oder 2 Buchstaben kommen nie in die Liste. Eine klein geschriebene Stelle („zeller-Müller“) zählt deshalb auch bei einem Wort der Liste nicht mit.

**Die Frage** ist immer die **letzte Frage** in der Fragekarte und zählt im Zähler mit. Gibt es keine solchen Wörter, gibt es auch keine Frage.
- Text: **„Diese Wörter bleiben stehen. Ist ein Name dabei?“**, darunter die Wörter (ab 40 Wörtern rollt die Liste; es gibt kein „alle übernehmen“).
- **Klick auf ein Wort** zeigt seine erste Stelle im Text (rollen und kräftig markieren wie bei den anderen Fragen).
- Je Wort **„Name“** und **„Einrichtung“**: wirken genau wie „Als Name markieren“ bzw. „Als Einrichtung markieren“ (ganzes Dokument, Endungen, GROSS-Formen). Das Wort verschwindet aus der Liste und lässt sich in der Personen- bzw. Einrichtungsliste wieder ausschalten.
- Unauffällig: **„bleibt immer stehen“** trägt das Wort in „Ausnahmen“ ein. Wird dasselbe Wort an anderer Stelle ersetzt, fehlt dieser Knopf (eine Ausnahme würde dort die Ersetzung aufheben).
- Großer Knopf **„Kein Name dabei“** (Taste **N**) beantwortet die Frage für die Wörter, die jetzt dastehen. **Ändert sich die Liste danach, ist die Frage wieder offen.** Die Antwort gilt nur für die gezeigten Stellen: Kommt bei einem Wort eine Stelle dazu (oder fällt eine weg), fragt das Tool noch einmal (seit 2.15.2). Sind Stellen dabei, die bei keiner früheren Antwort dabei waren, steht unter der Frage ein Hinweis, und die Wörter tragen die Marke „neu“ (seit 3.0.0). Ein Klick auf so ein Wort zeigt dann seine erste neue Stelle. Grenze: Änderst du bei einer Excel-Datei danach die Wahl der Spalten, liest das Tool die Datei neu ein. Die Frage ist dann wieder offen, aber ohne Hinweis und Marke, auch wenn Stellen dazugekommen sind. Vorige/Nächste Frage, Antwort ändern und die Regeln für Einstellungen und Listen gelten wie für alle Fragen (seit 2.6.1).
- **Kein stilles Speichern:** Ist die Frage offen, steht auf „Speichern“ der Punkt **„n Wörter sind noch nicht geprüft. Ist ein Name dabei?“** mit „Ansehen“. Er läuft über das eine Häkchen und verschwindet, sobald die Frage beantwortet ist. (Er zählt nicht zusätzlich in „… Fragen sind noch offen“.)
- **Ohne Klick ändert sich nichts:** Die Liste ersetzt selbst nichts; ohne Antwort sind alle Ausgaben wie in 2.8.1.

**Wortliste:** all-the-german-words 1.1.0 (MIT, aus dem deutschen Wiktionary und der Letterpress-Wortliste; rund 1,68 Mio. Wortformen). Im Tool steht sie als gepackter Datenblock (rund 4,3 MB) und wird erst beim Prüfen eines Dokuments entpackt. Die Nachschlage-Struktur ist **exakt** (kein Wort wird fälschlich als bekannt gemeldet). Quelle, Version und Lizenztext: `WORTLISTE-LIZENZ.md`. Messungen: `tests/RESTWOERTER-MESSUNGEN.md`.

### Mit ersetzte Wörter (seit Version 3.2.0, freiwillig)
Steht ein gewöhnliches Wort direkt hinter einem Vornamen, ersetzt das Tool es mit („Jonas Zeugnis ist gut.“ → „Person A ist gut.“). Unter der Fragekarte steht dann eine Zeile: **„12 normale Wörter wurden mit ersetzt. Ansehen (freiwillig)“**. Sie ist keine Frage, zählt nirgends mit und sperrt das Speichern nicht. **Ohne Klick ist das Ergebnis Zeichen für Zeichen wie in 3.1.0**; die Erkennung ist unverändert.
- Aufgeklappt steht jedes Wort mit **allen** Stellen da. Seit 3.3.0 steht je Stelle der **ganze Satz** da, in TXT und PDF auch über Zeilenwechsel; ist das Satzende unklar (nach Zahl oder Abkürzung), zeigt es lieber mehr. **„Kein Name, stehen lassen“** wirkt genau wie ein Eintrag unter „Ausnahmen“: Das Wort bleibt im ganzen Dokument stehen. **Das gilt nur für diese Datei**: Es steht nicht in „Ausnahmen“, nicht in der Merkliste und gilt nicht für die nächste Datei. Die Buchstaben der Personen können sich verschieben (aus „Lena Geburtstag“ und „Lena“ wird eine Person). **„Doch ersetzen“** nimmt den Klick zurück.
- **Welche Wörter:** nur die feste Liste mit 13 722 Wörtern (`src/data/normale-woerter.txt`), und nur, wenn das Wort in einem Treffer hinter einem Vornamen steht. Wörter, die auch Namen sein können („Knopf“, „Hunger“), zeigt sie nicht; sie gehen weiter von Hand über „Ausnahmen“.
- **Proberechnung:** Beim Aufklappen rechnet das Tool jedes Wort einmal mit und einmal ohne Ausnahme. Es bietet ein Wort nur an, wenn genau die gezeigten Stellen frei werden, keine Frage wegfällt und der Schlusscheck keinen Fund verliert. Sonst steht dort „Nicht angeboten, weil das Tool sich nicht sicher ist: …“. Beim Klick und nach jeder späteren Änderung rechnet es noch einmal; stimmt es nicht mehr, wird das Wort wieder ersetzt, mit Hinweis.
- **Im Zweifel nicht angeboten** (das Wort erscheint gar nicht) wird ein Wort, das irgendwo im Dokument hinter Anrede, Titel, Rolle oder „Familie“ steht, auch mit Vornamen, Zeichen oder Zeilenwechsel dazwischen, sowie jede Stelle, vor der im selben Satz eine Rolle steht („die Mutter der Lena …“, „Lehrerin ist jetzt Lena …“; „Hrn. Tim …“, „Schüler/in …“, „Mutter – Anna …“, „Sie heißt …“), direkt hinter einem anderen großgeschriebenen Wort, das kein bekannter Name ist, in E-Mail- oder Webadressen, Einrichtungen, Namensspalten, in „Eigene Namen“ oder in den Dateiangaben. Steht es in Teilen der Datei, die man in der Prüfansicht nicht sieht (Titel, Link-Ziele, Blattnamen), wird es genannt, aber nicht angeboten.
- **Bekannte Grenze der Sperre:** Titel und Rollen erkennt das Tool an einer festen Liste (auch „Graf“, „Imam“, „Koch“, „schwager“, „dolmetscher“). Eine seltene Rolle kann fehlen; dann wird das Wort angeboten, ohne Klick bleibt es ersetzt. Ein Datum oder eine Uhrzeit zwischen Rolle und Name („Unsere Lehrerin ab 1. August ist Lena …“) hebt die Sperre nicht auf.
- **Grenze:** Heißt jemand wirklich wie ein Wort der Liste und steht nur im Fließtext („Heute kam Lena Zeugnis.“), bietet das Tool das Wort an. Dann nicht klicken; es bleibt ersetzt.

### Eigene Namen und Ausnahmen (unter „Einstellungen und eigene Namen“)
- **Eigene Namen (Merkliste):** Namen, die das Tool nicht kennt. Sie werden bei jedem weiteren Dokument automatisch mit ersetzt. Auch „Als Name markieren“, „Als Einrichtung markieren“ und „für nächstes Mal merken“ tragen dort ein.
  - Jeder Eintrag hat eine **Art** (Person oder Einrichtung), beim Hinzufügen wählbar. Datei und Browser-Speicher merken die Art. Ältere Merklisten (ohne Art) laden wie bisher als Personen.
  - **Achtung: Die Liste enthält echte Namen.**
  - Sie bleibt auch nach „Nächstes Dokument“ bestehen, und zwar so lange, bis du den Tab (bzw. den Browser) schließt oder sie löschst („Merkliste löschen“ oder einzelne Namen mit „×“ entfernen).
  - Nur wenn du den Schalter „im Browser speichern“ einschaltest, bleibt sie auch nach dem Schließen erhalten, bis du sie löschst.
- **Ausnahmen:** Wörter, die nie ersetzt werden sollen (z. B. ein Firmenname).
- **Gespeichert wird nur auf ausdrücklichen Wunsch:** als Datei („Merkliste als Datei speichern“) oder im Browser (Schalter, **Standard: aus**). Die Liste **enthält echte Namen**. „Merkliste löschen“ entfernt alles, auch aus dem Browser.

### Einstellungen (unter „Einstellungen und eigene Namen“)
- Zusätzlich ersetzen (einzeln schaltbar, Standard: an): E-Mail, Telefon, IBAN (mit Prüfziffer), Adresse/PLZ, seit 2.7 **Webadressen und Konten**. Wie jede Einstellung verwirft ein Umschalten alle Antworten (Regel seit 2.6.1).
- „Unsichere Stellen standardmäßig ersetzen“ (Standard: an). Ausnahme: Wörter wie „die Rose“, „im Winter“, „mit voller Kraft“ (Artikel oder Präposition davor) bleiben aus, sind aber markiert.
- „[NAME]“ statt „Person A, Person B …“ (kein Rückbau möglich).

---

## Rückbau: Klarnamen wieder einsetzen (Modus „rückbaufähig“)

**Wofür?** Sie lassen eine Datei anonymisieren, geben sie z. B. einer KI zur Prüfung, arbeiten deren Hinweise ein und brauchen danach wieder die Fassung mit den echten Namen.

**So sieht der Text im Modus „rückbaufähig“ aus** (Beispiel):

> Frau Nachname A leitet. Nachname As Bericht liegt vor. Nachname A2 unterschrieb. Initiale B. Nachname B kam später.
> Vorname C Nachname C ist erreichbar unter [E-MAIL-1] und [TELEFON-1].

- Jeder Namensteil hat einen eigenen Platzhalter: „Vorname A“, „Nachname A“, „Initiale A“. Ein Wort, dessen Rolle unklar ist, heißt „Name A“.
- Jede Schreibweise hat genau einen Platzhalter. Eine weitere Schreibweise derselben Person bekommt eine Nummer: „MÜLLER“ wird „Nachname A2“, „Müller“ bleibt „Nachname A“.
- Endungen und Anreden bleiben im Text stehen („Herrn Nachname As“) und kommen beim Rückbau genauso zurück („Herrn Müllers“).
- Eine **große Endung** in GROSSSCHREIBUNG („MÜLLERS“, „DES LINDENAUER BÜRGERVEREINS“) gehört zum Platzhalter selbst und bekommt eine eigene Nummer (z. B. „Nachname A3“ = „MÜLLERS“; bei Einrichtungen ebenso „Einrichtung A“ mit Nummer). Für Personen seit 2.3.2, für Einrichtungen seit 2.3.3. So kommt sie beim Rückbau exakt zurück und sieht nie wie ein anderer Platzhalter aus („Nachname AS“).
- Kontaktdaten werden nummeriert: [E-MAIL-1], [TELEFON-2], [IBAN-1], [ADRESSE-1], seit 2.7 [WEBADRESSE-1] und [KONTO-1]. Gleicher Wert bekommt die gleiche Nummer. Locker umgeschriebene Formen („[Webadresse 1]“, „Konto-1“) erkennt der Rückbau und meldet sie mit „gemeint vermutlich …“; er rät aber nicht (wie bei allen Platzhaltern). Ältere Schlüsseldateien (ohne Webadressen und Konten) bauen genau wie bisher zurück; das Format der Schlüsseldatei bleibt gleich.
- **Ziffern direkt hinter einem Namen** („Müller2“, „Yılmaz12“, seit 2.3.4) gehören zum Platzhalter und bekommen eine eigene Nummer („Nachname A2“ = „Müller2“). Vorher stand „Nachname A“ + „2“ im Text. Das sah aus wie die Schreibweise „Nachname A2“, und der Rückbau konnte still die falsche Schreibweise einsetzen. Allgemein gilt im Modus „rückbaufähig“: Direkt hinter einem Platzhalter steht nie ein Buchstabe oder eine Ziffer, die ihn wie einen anderen aussehen lässt.
- **Wörter im Original, die wie Platzhalter aussehen** („Nachname A“, „Person A“, „Einrichtung A“, „[NAME]“, „[E-MAIL-1]“ …, seit 2.3.4): Das Tool vergibt diese Platzhalter nicht. Es nimmt die nächste freie Nummer („Nachname A2“) bzw. im Modus „Person A“ den nächsten freien Buchstaben („Person B“). Die Wörter bleiben im Text stehen und werden mit Anzahl in der Schlüsseldatei vermerkt (Zusatzfeld „imOriginal“, Format-Version unverändert). Beim Rückbau bleiben sie unberührt und erscheinen als neutrale Zeile „stand schon im Original (n×)“ unter „Details“, bei abweichender Anzahl als offener Punkt.
- Einrichtungen (seit 2.3): „Einrichtung A“ für den ganzen Namen, weitere Schreibweisen „Einrichtung A2“ … Sie stehen als eigene Art in der Schlüsseldatei. Schlüsseldateien aus früheren Versionen funktionieren unverändert.
- Eine Schlüsseldatei **mit** Einrichtung hat die Format-Version 2. Ältere Versionen des Tools (2.2) lehnen sie klar ab („Unbekannte Version der Schlüsseldatei (2) …“). Schlüsseldateien **ohne** Einrichtung bleiben Version 1 und funktionieren auch mit 2.2.
- Seit 2.10 (Tabellen: Spalten behandeln): [DATUM-1] und [ANGABE-1] werden nummeriert wie die Kontaktdaten, auch locker umgeschrieben erkannt („[Datum 1]“, „[Angabe-1]“) und gemeldet, nicht geraten. Für Zahl- und Datumszellen steht in der Schlüsseldatei zusätzlich der Zelltyp mit dem gespeicherten Wert („zelle“); der Rückbau schreibt beides zurück. Eine Schlüsseldatei mit diesen Arten oder mit Zelltyp hat die Format-Version 3 (ältere Versionen des Tools lehnen sie klar ab); alle anderen bleiben Version 1 oder 2.

**Kennung (seit Version 2.1)**
- Jede rückbaufähige Anonymisierung bekommt eine **Kennung** aus 4 Zeichen, z. B. **K7F3**. Die Dateien heißen dann `anonymisiert_K7F3.docx` und `schluessel_K7F3.json`. So siehst du sofort, was zusammengehört.
- In Word- und Excel-Dateien steht die Kennung zusätzlich **unsichtbar in den Dateieigenschaften**. Sie bleibt also auch erhalten, wenn du die Datei umbenennst (in LibreOffice auch nach Bearbeiten und Speichern geprüft).
- **Jede Anonymisierung bekommt eine neue Kennung**, auch wenn du dieselbe Datei noch einmal lädst oder nach dem Schlüssel noch einen Treffer änderst. Warum? Zwei verschiedene Schlüssel dürfen nie dieselbe Kennung haben. Nur so erkennt der Rückbau einen **vertauschten** oder einen **veralteten** Schlüssel sicher, auch bei Dokumenten nach derselben Vorlage.
- Die Kennung ist **reiner Zufall**. Nichts aus dem Dokument geht ein (kein Text, kein Name, kein Dateiname, keine Uhrzeit). Aus der Kennung lässt sich also nichts über den Inhalt ableiten.
- Beim Rückbau zur **Kennung**:
  - passt sie, steht „Kennung K7F3 passt“ unter „Details“;
  - haben Dokument und Schlüsseldatei **verschiedene Kennungen**, geht es seit 3.4.0 **nicht weiter**, auch nicht mit Häkchen: „Diese Schlüsseldatei gehört zu einem anderen Dokument … Es wird nichts erzeugt.“ (rot);
  - als offener Punkt (mit dem einen Häkchen): „Im Dokument steht keine Kennung“ (z. B. umbenannte Textdatei, eingefügter Text) und „Schlüsseldatei ohne Kennung“ (Schlüsseldatei von vor Version 2.1);
  - widersprechen sich Eigenschaft und Dateiname, gilt die Eigenschaft; der Widerspruch wird angezeigt.
- **Grenzen:** Bei **eingefügtem Text** und bei **umbenannten .txt/.csv-Dateien** steht die Kennung nirgends im Dokument; dann kann das Tool einen Vertausch nicht erkennen und fragt nur nach. Alte Schlüssel (vor 2.1) haben keine Kennung. Die Kennung schützt vor Verwechslung, nicht vor Absicht.

**Ablauf**
1. Anonymisieren mit der Antwort **„Ja, ich baue sie später zurück“**. Im Schritt „Speichern“ erst **„1 Schlüsseldatei speichern“**, dann **„2 Datei speichern“**. **Ohne die Schlüsseldatei ist kein Rückbau möglich.**
2. Die anonymisierte Datei bearbeiten oder prüfen lassen. Platzhalter dabei möglichst **unverändert** lassen („Hinweis für die KI kopieren“ hilft).
3. Start → **„Dokument zurückbauen“**. Schritt **„Dateien“**: links die bearbeitete Datei (.txt, .docx, .xlsx, .csv oder eingefügter Text), rechts die Schlüsseldatei. Probleme (z. B. alte CSV-Zuordnung statt Schlüsseldatei) stehen direkt am Feld. „Weiter“ geht erst mit beiden Dateien.
4. Schritt **„Rückbau prüfen“**: Passt alles, geht es seit 3.3.0 ohne Klick zu „Speichern“, dort steht „Alles passt.“; mit „← Zurück“ kommst du zu den Einzelheiten. Gibt es auch nur einen Punkt, hält das Tool hier an: oben ein Satz („Zwei Punkte bitte ansehen:“), darunter nur die Auffälligkeiten als Zeilen; die vollständige Tabelle steht hinter **„Details“**. Alle Punkte bestätigst du mit **einem** Häkchen („Ich habe alle Punkte gesehen und baue so zurück.“).
   - Je Platzhalter steht, wie oft er erwartet und gefunden wurde.
   - Auffällige Stellen werden mit Fundstelle gezeigt: veränderte („nachname a“), gebeugte („des Nachnamens A“), getrennte (Zeilenumbruch) und unbekannte Platzhalter. Sie werden **nicht** geraten, sondern bleiben stehen.
   - **Platzhalter-Reste (seit 2.3.3):** Das Tool baut das Ergebnis probeweise zurück und sucht darin alles, was danach noch wie ein Platzhalter aussieht: „Vorname …“, „Nachname …“, „Name …“, „Initiale …“, „Person …“, „Einrichtung …“ mit Großbuchstaben, auch mit angehängten Buchstaben oder Ziffern („Einrichtung A2S“, „Nachname AS“, „Vorname B9“), und Platzhalter in eckigen Klammern („[E-MAIL-99]“, „[NAME]“). Jede Stelle steht als **rote Zeile** mit Fundstelle im Bericht. Weiter geht es erst, wenn du sie ausdrücklich bestätigst. Eine bloß abweichende Anzahl genügt dafür nicht mehr.
   - Bei Auffälligkeiten musst du bestätigen, erst dann geht es weiter.
   - Passt die Schlüsseldatei gar nicht, geht es nicht weiter.
5. Schritt **„Speichern“**: **„Wiederhergestellte Datei speichern“**.
   - Gleiches Format, Dateiname „wiederhergestellt_…“. Alle deine Änderungen, die Formatierung und die Zellstruktur bleiben erhalten.
   - Der **Schlusscheck** über die ganze Datei (auch Dateiangaben und andere Teile außerhalb des Berichts) läuft seit 2.5 schon im Schritt „Rückbau prüfen“; seine Funde stehen dort als Punkte und gelten mit demselben Häkchen.
   - Danach führt **„Nächstes Dokument“** zum Start.

> **Warnung zur Schlüsseldatei:** Sie **enthält echte Namen** und Kontaktdaten. **Nie weitergeben, nie an eine KI.** Getrennt vom anonymisierten Dokument sicher aufbewahren.

- Die alte **Zuordnungstabelle** (`zuordnung_VERTRAULICH.csv`, Modus „Person A“) **reicht für einen Rückbau nicht**. Das Tool meldet das beim Laden.
- In den Modi „Person A“ und „[NAME]“ ist **kein Rückbau** möglich. Das steht im Tool vor dem Export.
- Eine **falsche Schlüsseldatei** wird erkannt, wenn kaum Platzhalter oder Anzahlen passen. Dann gibt es entweder kein Ergebnis oder eine deutliche Warnung mit Bestätigung.

**Grenzen des Rückbaus**
- **Metadaten** (Autor, zuletzt bearbeitet von, Kommentar-Autoren, Firma) werden **nicht** wiederhergestellt.
- Beim Rückbau wird **nichts bereinigt**: Dateiangaben und Bild-Metadaten der geladenen Datei bleiben, wie sie sind (im Test belegt).
- **PDF** ist als Rückbau-Eingabe nicht möglich. Verwenden Sie die .txt- oder .docx-Ausgabe der PDF-Anonymisierung.
- **Umgeschriebene Platzhalter** (z. B. „des Nachnamens A“, „nachname a“, „Person A“ statt „Vorname A Nachname A“) werden gemeldet, aber nicht ersetzt. Bitte von Hand korrigieren.
- **Formatierung innerhalb eines Namens:** War nur ein Teil eines Namens fett („Anna Mü**ller**“), steht nach dem Rückbau der ganze Name in der Formatierung des ersten Teils. Der Text stimmt exakt.
- **Excel-Blattnamen** dürfen höchstens 31 Zeichen haben. Wird ein Blattname durch Platzhalter zu lang, warnt das Tool vor dem Export. Der Rückbau dieses Blattnamens ist dann nicht exakt.
- **Alternativtexte, Feldfunktionen, Links:** Dort wird nur zurückgebaut, wenn die Schreibweise exakt bekannt war. Sonst steht dort „Name A“; das meldet der Rückbau-Bericht als unbekannt.
- Steht im **Original schon Text, der wie ein Platzhalter aussieht** (z. B. „Nachname A“), steht beim Speichern unter „Details“ ein Hinweis (ohne Sperre): „Im Text stehen Wörter, die wie Platzhalter aussehen (…). Das Tool verwendet diese Platzhalter nicht.“ Bis Version 2.3.3 hat der Rückbau solche Stellen mit dem Klarnamen überschrieben; seit 2.3.4 nicht mehr.
- Im Modus **„[NAME]“** heißen alle Namen gleich. Dort kann die KI ein „[NAME]“ aus dem Original nicht von einem ersetzten Namen unterscheiden; der Hinweis sagt das.
- **Das Wort „Name“ selbst** (z. B. „im Feld Name A“) erkennt das Tool manchmal als Personennamen (Fehltreffer, siehe Grenzen). Dann steht dort z. B. „Vorname D A“. Der Rückbau ist trotzdem exakt; bitte den Treffer im Schritt „Prüfen“ ausschalten.
- **Schlüssel aus 2.3.4 in einer älteren Version (2.3.3):** wird gelesen, das Zusatzfeld übergangen. Der Rückbau bleibt exakt, die Wörter aus dem Original erscheinen dort aber als rote Reste und als „unbekannte Platzhalter“ (Urteil ggf. „wahrscheinlich die falsche Schlüsseldatei“); nach Bestätigung geht es weiter.
- **Platzhalter-Reste, die keine sind:** Wörter wie „Person A“ oder „[NAME]“, die schon im Original standen, meldet der Rückbau seit 2.3.4 neutral („stand schon im Original“), nicht mehr rot. Rot erscheinen sie nur noch mit einem Schlüssel aus einer älteren Version (ohne diese Angabe).
- **Ziffer hinter einem Namen in den Modi „Person A“ und „[NAME]“:** „Müller2“ wird „Person A2“ bzw. „[NAME]2“. Das ist kein anderer gültiger Platzhalter (Personen tragen nur Buchstaben); kein Rückbau in diesen Modi.
- Eine Schlüsseldatei einer **anderen, gleich aufgebauten Datei** (gleiche Personenzahl, gleiche Häufigkeiten) erkennt seit Version 2.1 die **Kennung**. Ohne Kennung im Dokument (eingefügter Text, umbenannte .txt/.csv) oder mit einem alten Schlüssel ist das weiterhin nicht sicher.
- Zeichen in zerlegter Unicode-Form (NFD) kommen in zusammengesetzter Form (NFC) zurück. Sie sehen gleich aus.
- Text-Ausgaben (.txt/.csv) sind immer UTF-8.

---

## Was wird gelesen?

| Format | Was gelesen wird | Ausgabe |
|---|---|---|
| **.txt** | ganzer Text (UTF-8, UTF-16, sonst Windows-1252) | .txt, .docx, Kopieren |
| **.csv** | alle Zellen; Trennzeichen (; , Tab \|) und Anführungszeichen werden erkannt | .csv (gleiche Struktur), .txt, .docx |
| **.docx** | Haupttext, Tabellen, **Kopf-/Fußzeilen, Fußnoten, Endnoten, Kommentare, Textfelder, nachverfolgte Änderungen** (auch gelöschter Text), Diagrammtexte | .docx (Formatierung bleibt), .txt |
| **.xlsx** | **alle Blätter, auch ausgeblendete**, Blattnamen, Zellen, Text in Formeln, Kopf-/Fußzeilen, Kommentare, Textfelder, Diagramme | .xlsx (**Zellstruktur bleibt**), .txt |
| **.pdf** | **nur die Textebene** | .txt oder .docx (**Layout bleibt NICHT erhalten**) |

**Teile an ungewöhnlicher Stelle (seit Version 2.4.1):** Eine .docx/.xlsx-Datei ist ein Paket aus vielen Teilen. Manche Programme (z. B. `openpyxl`) legen Kommentare, Kopfzeilen, Fußnoten oder Dateieigenschaften nicht am üblichen Ort ab, etwa `xl/comments/comment1.xml` statt `xl/comments1.xml`. Das Tool findet jeden Teil jetzt über die **Verweise im Paket** (Beziehungen und Inhaltstypen), nicht nur über den üblichen Pfad. Solche Teile werden genauso gelesen, in der Prüfansicht gezeigt, ersetzt, bereinigt und zurückgebaut wie am üblichen Ort. Das gilt auch, wenn der Haupttext oder die Arbeitsmappe selbst woanders liegt. Bisher blieben Namen in solchen Teilen stehen (Excel-Kommentar, Excel-Kopfzeile, Word-Fußnote, -Kopfzeile, -Kommentar).

**Nicht unterstützt** (wird klar gemeldet, nie stillschweigend halb verarbeitet): `.doc`, `.xls`, passwortgeschützte Dateien,
gescannte PDFs ohne Textebene („PDF enthält keinen Text, evtl. gescannt“), `.docm`/`.xlsm`/`.xlsb`, PowerPoint, OpenDocument, RTF.

### Was beim Export bereinigt wird (versteckte Angaben)
- **Dateieigenschaften** – Autor, zuletzt bearbeitet von, Titel, Betreff, Stichwörter, Beschreibung, Kategorie, Firma, Manager, alle Textwerte der benutzerdefinierten Eigenschaften. Seit Version 1.3 findet das Tool diese Teile **über ihre Verweise** in der Datei, nicht nur am üblichen Ort `docProps/…`. In Word wird auch der Titel in der Teileliste geleert.
- **SharePoint-Felder** (`customXml`, seit Version 1.3):
  - Personen-Felder werden geleert, und zwar in der Form, die SharePoint selbst für „leer“ schreibt (Anzeigename leer, Kennung `xsi:nil`).
  - Andere Textwerte werden geleert, wenn sie einen bestätigten Namen oder einen Namen aus den Dateiangaben enthalten.
  - Die Struktur bleibt erhalten.
- **Bild-Metadaten** (seit Version 1.3), verlustfrei; die Bildpunkte bleiben gleich, im Test per Prüfsumme belegt:
  - JPEG: EXIF, XMP, IPTC und Kommentare. Die Bild-Ausrichtung bleibt als einzige EXIF-Angabe erhalten, damit gedrehte Fotos gedreht bleiben.
  - PNG: Textblöcke (tEXt, zTXt, iTXt) und EXIF
  - GIF: Kommentare und XMP
  - Andere Bildtypen (TIFF, EMF, WMF, SVG, WebP …) werden nicht verändert. Dazu erscheint ein Hinweis mit dem Typ, und der Schlusscheck sucht trotzdem darin.
- Kommentar-Autoren und Initialen, Autoren nachverfolgter Änderungen, Personenliste (inkl. E-Mail-Kennung)
- Vorschaubild (Thumbnail) wird entfernt, egal wo es liegt
- Benutzernamen in Pfaden (z. B. `C:\Users\name\…`) und E-Mail-Adressen in Links
- Blattnamen werden auch in Formeln, definierten Namen und der Blattliste konsistent umbenannt
- Eingebettete Objekte (z. B. eine Excel-Tabelle in Word) werden **geleert**, weil ihr Inhalt nicht geprüft werden kann (Hinweis erscheint). Seit 2.4.1 auch, wenn sie nicht im üblichen Ordner liegen (über ihren Verweis gefunden).

---

## Wie erkennt das Tool Namen? (regelbasiert, deterministisch)

- **Namenslisten** (siehe Lizenzen): rund 20 000 Vornamen- und 21 000 Nachnamen-Schreibweisen aus vielen Ländern, Vergleich ohne Akzente (Müller = Muller = Mueller, Yılmaz = Yilmaz). Unicode wird auf NFC normalisiert.
- **Zusatzliste Namen (seit Version 2.13.0):** rund 37 000 weitere Schreibweisen, die in der Gemeinsamen Normdatei (GND) der Deutschen Nationalbibliothek häufig sind (mindestens 20 Einträge), z. B. „Thielemann“, „Albers“, „Gesine“. Sie wirken erst als **letzter Schritt**: Nur ein großgeschriebenes Wort, das bis dahin keine andere Regel belegt hat, wird ersetzt („sicher“), auch mit Genitiv-s („Thielemanns“). Anklicken schaltet es aus wie jeden Treffer.
  - Alles, was die übrigen Regeln entscheiden, bleibt gleich. Einrichtungen behalten ihre Grenzen. Steht so ein Name in einer gefundenen Einrichtung, die **nicht** ersetzt wird (Antwort „Nein“, abgewählt oder „Unsichere Treffer“ aus), bleibt die Einrichtung ganz stehen. Dasselbe gilt, wenn eine Ausnahme die Einrichtung schützt.
  - **Drei Einstufungen (seit Version 2.13.1):** Häufige deutsche Wörter sind beim Bau aussortiert. Die übrigen 37 201 Schlüssel stuft der Bau mit der Wortliste all-the-german-words ein:
    - **ersetzen** (34 577): kein gewöhnliches Wort und kein Ort, oder als Name deutlich häufiger, z. B. „Thielemann“, „Albers“, „Mühlbach“.
    - **Sammelfrage** (1 096): Wort oder Ort **und** häufiger Name (ab 100 Einträgen), z. B. „Binder“, „Rosenberg“, „Kühne“, „Bamberg“; dazu seltene Nachnamen, die in der Wortliste stehen („Zucchini“). Das Tool ersetzt sie nicht. Es zeigt sie in der Frage „Diese Wörter bleiben stehen. Ist ein Name dabei?“.
    - **weglassen** (1 528): Wort oder Ort und als Name selten (unter 100 Einträgen), z. B. „Zähler“, „Möhren“, „Fasching“, „Mainz“, „Buecher“.
    - **Zurückgeholt (seit Version 2.15.0):** Der Filter „häufige deutsche Wörter“ hatte beim Bau 2 127 Schlüssel gestrichen, darunter sehr häufige Namen („Ulrike“, „Schubert“). Ab 100 Einträgen stuft der Bau sie jetzt strenger ein: **16 Vornamen ersetzen** (ab 500 Einträgen, mindestens 4 Buchstaben, höchstens 2 Zusammensetzungen oder ab 1 000 Einträgen: „Ulrike“, „Jochen“, „Carsten“, „Britta“), **346 Sammelfrage** (46 seltenere Vornamen wie „Uschi“, „Susi“, „Bing“; „Schubert“, „Reuter“, „Lechner“, „Kruse“; dazu großgeschriebene Wörter, die als Name ab 250 Einträgen haben und in wenigen Zusammensetzungen vorkommen: „Bergmann“, „Gärtner“, „Kellner“). 1 765 bleiben gestrichen. Alle Namen mit Zahl der Einträge: `tests/ZURUECKGEHOLT-REPORT.md`.
    - **Soll-Zahlen im Tool (2.15.0):** 5 713 Vornamen und 28 880 Nachnamen ersetzen, 1 442 Sammelfrage, 139 Herkunftswörter; dazu seit 3.1.0 73 Nachnamen, die nur hinter einem Vornamen gefragt werden; seit 3.5.0 davon 51 auch an einer Namensstelle, dazu 64 weitere nur hinter einem Vornamen.
  - **Regeln dazu (seit Version 2.13.1, C2 bis C4 neu in 2.13.2):**
    - **C1 Abkürzungen:** Ein Wort ganz in Großbuchstaben mit höchstens 4 Buchstaben („DIN“, „ISO“, „BAG“) ersetzt dieser Schritt nie. Längere gehen („THIELEMANN“).
    - **C2 Straßen:** Folgt ein Straßenwort (Straße, Str., Weg, Platz, Gasse, Allee, Ring, Damm, Ufer, Chaussee, Steig, Pfad), bleibt das Wort stehen („Kirchberger Straße 5“). Das Straßenwort zählt nur groß geschrieben oder als „str“: „Heute ist Reisinger weg.“ wird ersetzt. C2 und C3 gelten nur nach einem Leerzeichen, nicht nach Zeilenumbruch oder Tabulator.
    - **C3 Herkunft:** 139 Wörter auf -er, die von einem anderen großgeschriebenen Wort abgeleitet sein können (meist Orte, auch Nachnamen wie „Zeller“ oder „Hofbauer“), bleiben vor einem großgeschriebenen Wort stehen („Nürnberger Christkindlesmarkt“). Sonst gelten sie als Name („Anwesend: Zeller, Nürnberger“), ebenso im Genitiv („Zellers Mutter“) und vor einem Vornamen („Zeller Anna“).
    - **C2 und C3, Frage oder nicht (neu in 2.15.0):** Zuerst zählt der Vorname danach („Termin mit Zeller Anna“ wird ersetzt). Folgt nach dem Vornamen noch ein großgeschriebenes Wort und steht ein Artikel, Begleiter oder eine Präposition davor, wird das Wort nicht ersetzt, sondern gezeigt („im Augsburger Paul Klee Haus“, „Termin mit Zeller Anna Müller“). Ohne Vornamen danach bleibt das Wort ohne Frage stehen, wenn ein Artikel, Begleiter oder eine Präposition **direkt** davor steht, mit genau einem Leerzeichen („im Nürnberger Zoo“, „an der Kirchberger Straße“). In allen anderen Fällen steht es in der Sammelfrage („Heute hat Zeller Dienst.“, „Das machte Zeller Dienst.“, „Hat Reisinger Platz im Bus?“).
    - **C4 Sammelfrage:** Nicht gemerkt wird ein solches Wort direkt hinter einem Artikel oder Begleiter („der Binder“; nicht nach „an“ und nicht nach groß geschriebenem „Ihr…“ wie in „Ihre Rosenberg“) und direkt hinter „in“, „nach“, „aus“, „über“, „bis“, „ab“ („nach Bamberg“), in einer abgelehnten Einrichtung und unter einer Ausnahme. „Direkt“ heißt: genau ein Leerzeichen, kein Wort dazwischen („Das machte Hartung.“ wird gezeigt), kein Zeilenumbruch oder Tabulator. Ist das Wort an einer anderen Stelle gemerkt, zählen alle seine Stellen mit. Wählst du dort „Name“, wird es überall ersetzt, auch hinter einem Artikel. Ausnahme seit 2.15.0: Die 46 zurückgeholten Vornamen der Sammelfrage erscheinen auch hinter Artikel und Ortswort („Die Susi kommt.“), außer vor einem Straßenwort (C2 geht vor: „Für Susi Platz machen“ bleibt ohne Frage stehen).
  - **Weitere Regeln dieses Schritts (seit Version 2.15.0):** Auch sie gelten nur für Wörter, die keine frühere Regel belegt hat, nie in einer abgelehnten oder geschützten Einrichtung und nie bei einer Ausnahme (Ausnahme nur bei einem Teil eines Doppelnamens: siehe Grenzen).
    - **Ben:** „Ben“ und „Bens“, genau so geschrieben, werden ersetzt. Folgt auf „Ben“ direkt ein großgeschriebenes Wort („Ben Gurion“, „Ben Schubert GmbH“) oder steht „Big“ davor, kommt das Wort nur in die Sammelfrage.
    - **Doppelnamen** aus genau zwei Namen (je mindestens 3 Buchstaben, großgeschrieben, mindestens einer aus der Zusatzliste): Sind beide eindeutig und steht mindestens einer in den bisherigen Namenslisten, wird das ganze Wort ersetzt („Zeller-Müller“). Sonst stehen beide Teile in der Sammelfrage („Zeller-Hofbauer“, „Kühne-Binder“, auch „Hewlett-Packard“). Wählst du bei einem Teil „Name“, wird das ganze Wort ersetzt. Drei und mehr Teile bleiben wie bisher („Hans-Sachs-Preis“).
    - **Richter** steht in der Sammelfrage, wenn davor kein Artikel oder Ortswort und danach kein großgeschriebenes Wort steht („Heute fehlt Richter.“). „Der Richter“ und „Richter Meier“ bleiben wie bisher.
    - **Mehrdeutige Wörter der Sammelfrage** wie „Storch“, „Hummel“, „Specht“ werden gezeigt, wenn sie ohne Artikel stehen.
    - **Herkunfts- und Straßenwörter:** siehe C2 und C3.
    - **Nachname hinter einem Vornamen (seit Version 3.1.0):** Steht direkt hinter einem Vornamen, den das Tool als Person erkennt, einer von 73 Nachnamen, die auch gewöhnliche Wörter sind („Frau Wiebke Sturm“, „Hans Hammer“, „Wiebke-Marie Frost“), kommt er in die Sammelfrage, auch wenn der Vorname nur ein unsicherer Treffer ist. Das Tool ersetzt ihn nie von selbst; „Name“ wirkt wie sonst. Grenzen: Nachnamen unter 250 Einträgen („Wald“, „Lamm“) fehlen, ebenso „Glück“, „Grund“, „Ende“ und „Kind“, weil sie hinter einem Vornamen übliche Wörter sind („Da hatte Lena Glück“). Für den Genitiv gilt die Regel nicht. Mitten in der Zeile bleibt ohne Frage auch der Nachname hinter einem Vornamen, der nicht in den Vornamenlisten steht oder nur gefragt wird („Heute rief Susi Sturm an.“); ebenso „Sturm, Wiebke“. Ist das Wort davor das erste der Zeile, fragt seit 3.5.0 die Regel „Nachnamen, die auch Wörter sind“ („Susi Sturm kam.“), aber nicht, wenn es auf -e, -en, -er, -es oder -em endet („Clive Sturm kam.“). Weitere Grenzen: (1) Endet der Vorname selbst auf -s, gilt er oft als Genitiv, und die Frage bleibt aus („Annelies Sturm“, „Claudius Sturm“; nicht „Hans“, „Klaus“, „Thomas“). (2) Kurze Vornamen ganz in Großbuchstaben ohne Anrede werden weder ersetzt noch gefragt, der Nachname dahinter nur, wenn der Vorname die Zeile beginnt (seit 3.5.0 „HANS STURM“; nicht „Heute kam HANS STURM.“). (3) Antwortest du beim Vornamen „Nein“, verschwindet die Frage nach dem Nachnamen meist, wenn „Unsichere Treffer“ an ist; ist es aus, bleibt sie. (4) Auch wenn du „Susi“ als Name bestätigst, wird „Sturm“ dahinter mitten in der Zeile nicht gefragt; am Zeilenanfang bleibt die Frage nach „Sturm“ offen. (5) Monatsnamen, die auch Vornamen sind, zählen mit: „Im Mai Sturm und Regen“ fragt „Sturm“. Auch gewöhnliche Wörter können so in die Frage kommen („Lena Gold gewonnen“, „Rose Gold“).
  - **Grenzen:**
    - Häufige Nachnamen, die kleingeschriebene Wörter sind oder in vielen Zusammensetzungen vorkommen, wurden bis 3.4.0 ohne Vornamen nicht gefragt; seit 3.5.0 nur an einer Namensstelle ohne Artikel (siehe „Nachnamen, die auch Wörter sind“), „Link“ weiterhin nicht: Adler, Fröhlich, Sturm, Reich, Wild, Held, Glaser, Baum, Freund, Kurz, Rauch, Herbst, Kiefer, Link; ebenso der Vorname Reiner. Direkt hinter einer Anrede („Frau Adler“) werden sie erkannt, außer „Freund“ („Herr Freund“ wird nicht ersetzt; am Zeilenanfang wird „Freund“ seit 3.5.0 gefragt). Steht ein Vorname aus den Vornamenlisten direkt davor („Frau Wiebke Sturm“), kommen sie seit 3.1.0 in die Sammelfrage (siehe „Nachname hinter einem Vornamen“), „Freund“ seit 3.5.0. „Richters“ (Genitiv) bleibt ohne Frage stehen.
    - Wörter wie Gärtner, Kellner, Körner, Römer, Bernstein, Holland, Springer, Rabe, Singer erscheinen in der Sammelfrage, wenn sie ohne Artikel stehen.
    - Die 46 Vornamen der Sammelfrage sind zum Teil auch Marken, Figuren oder Wörter anderer Sprachen („Bing“, „Burton“, „Mickey“, „Gretel“, „Rich“). Sie werden gefragt, nicht ersetzt.
    - Ein Herkunftswort vor Vorname und weiterem Namen erscheint in der Sammelfrage, auch wenn es ein Ort ist („im Augsburger Paul Klee Haus“).
    - Steht einer der 16 Vornamen oder „Ben“ in einer Einrichtung, die das Tool nicht (ganz) erkennt, wird nur er ersetzt („Kindergarten Ben“, „Jochen Bergmann Stiftung“). Dagegen hilft die ganze Bezeichnung als Ausnahme.
    - Sagst du bei einem Teil eines Doppelnamens „bleibt immer stehen“, bleibt der andere Teil in der Sammelfrage, bis er beantwortet ist (seit 2.15.1). Antwortest du dort „Name“, wird das ganze Wort ersetzt; die Ausnahme gilt weiter für alle anderen Stellen des ersten Teils. Haben beide Teile oder das ganze Wort eine Ausnahme, bleibt es ohne Frage stehen. Auch ein Doppelname, der sonst von selbst ersetzt wird („Zeller-Müller“), wird mit einer Ausnahme bei einem Teil nur noch gefragt.
    - Ein Herkunftswort wird weiter ersetzt, wenn nach dem Vornamen kein einzelnes Leerzeichen mit großgeschriebenem Wort folgt („die Nürnberger Peter 2. Grundschule“).
    - „Ben“ und die 16 Vornamen werden auch in Marken und Titeln ersetzt („Ben & Jerry“, „Hilde Domin Schule“).
    - Doppelnamen kennen keinen Genitiv („Kühne-Binders“ bleibt stehen); „BEN“ in Großbuchstaben bleibt stehen.
    - Ein Name, dessen Schlüssel auch ein Wort mit Umlaut trifft, steht in der Sammelfrage und wird nicht ersetzt („Hartung“ wegen „Härtung“).
    - Häufige Nachnamen, die auch Wörter oder Orte sind, stehen in der Sammelfrage („Binder“, „Rosenberg“, „Kühne“, „Wunderlich“, „Hirschfeld“). Direkt hinter einem Artikel oder Ortswort wird ein solches Wort nur gezeigt, wenn es im Dokument noch an anderer Stelle gemerkt ist.
    - Seltene solche Namen (unter 100 Einträgen) findet das Tool nicht, wie in 2.12.1.
    - Orte ab 100 Einträgen („Bonn“, „Bamberg“, „Nürnberg“) erscheinen in der Sammelfrage, wenn kein Ortswort davorsteht.
    - Direkt hinter Artikel, Begleiter oder Präposition bleibt ein Herkunfts- oder Straßenwort ohne Frage stehen („beim Zeller Dienst“ wäre ein Name). Bitte von Hand markieren.
    - Die Sammelfrage ist seit 2.13.2 etwas länger: Wörter wie „Prüfer“, „Mandel“, „Kegel“ erscheinen, wenn ein Eigenschaftswort davorsteht („Der neue Prüfer“).
    - Wörter mit Einstufung „ersetzen“, die doch gewöhnliche Wörter oder Orte sind, bleiben möglich („Mangold“, „Birnbaum“, „Worms“, „Der Sieber im Labor“). Dagegen hilft ein Klick oder ein Eintrag bei „Ausnahmen“.
- **Anreden und Titel:** Herr, Frau, Dr., Prof., Dipl.-Ing., Mr., Mrs., Familie … → das folgende großgeschriebene Wort ist ein Name, auch wenn es in keiner Liste steht. Rollen wie „Kollegin“, „Mandant“, „Sohn“ sind schwächere Hinweise.
- **Muster:** Vorname Nachname, „Nachname, Vorname“, Initialen („M. Müller“), Bindestrich-Namen, GROSSSCHREIBUNG, Namenszusätze (von, van der, de la, al-, bin, ibn …), typische Endungen (-ović, -ski, -oğlu, -ov/-ova, -enko, -escu, -poulos, -yan, -shvili, -zadeh …), nachgestellte Anreden („Ahmet Bey“).
- **Endungen:** „Müllers“, „John’s“ werden mit dem Grundnamen erkannt.
- **Allerweltswörter** („Rose“, „Mark“, „Winter“, „Paris“, „Koch“ …): nur im Namenskontext sicher, sonst **unsicherer Treffer**.
- **Gewöhnliche Wörter, die auch als Name vorkommen (seit Version 2.4.0):** 57 weitere Wörter gelten als Allerweltswörter, z. B. „Yoga“, „Kita“, „Campus“, „Mama“, „Papa“, „Termine“, „Kalender“, „Liga“. Steht so ein Wort allein (ohne Anrede, ohne Nachbarnamen), wird es nicht mehr „sicher“, sondern „unsicher“ markiert: Es wird weiter ersetzt (oder nach „der“, „die“, „im“ … nicht), erscheint aber als Frage zur Prüfung. Mit Anrede („Frau Kalender“) bleibt es ein sicherer Name.
  - **Wie die Liste entstand:** Ausgangspunkt waren Wörter, die zugleich in den Namenslisten stehen und häufige deutsche Haupt- oder Eigenschaftswörter sind (166 Wörter, die bisher nicht als Allerweltswort galten). Herausgenommen wurden die häufigsten echten Namen (alle Nachnamen unter den 3000 häufigsten und alle Vornamen einer frei verfügbaren deutschen Namensliste, z. B. „Müller“, „Horst“) und jedes Wort, das in irgendeiner Sprache ein gebräuchlicher Name ist (z. B. „Ding“, „Adel“, „Alba“, „Islam“, „Maxime“, „Ted“). Jedes verbliebene Wort wurde einzeln angesehen. Die Liste steht fest im Programm (`src/core/lexicon.js`).
  - **Nur zum Messen genutzt, NICHT im Tool enthalten:** die Häufigkeits- und Namenslisten aus `@zxcvbn-ts/language-de` (npm, MIT; Daten aus OpenSubtitles, ODC-BY) und die Wörterbücher `german-words-dict` und `german-adjectives-dict` (npm, Apache-2.0; Daten aus german-pos-dict, CC-BY-SA-4.0). In der `index.html` steht nur die kurze, von Hand geprüfte Wortliste.
  - Grenze: Wörter mit Umlaut, die ohne Umlaut einem Namen gleichen („Bücher“/„Bucher“, „Wünsche“, „Blätter“/„Blatter“), stehen bewusst nicht auf der Liste und bleiben wie bisher.
- **Wochentag vor Uhrzeit oder Datum (seit Version 2.4.0):** Eine Abkürzung **ohne Punkt** direkt vor einer Uhrzeit oder einem Datum („Do 13:30“, „Mo 05.10.“) ist kein Name und erscheint nicht mehr in der Prüfung. Mit Punkt („Do. 13:30“) gilt wie bisher die Regel für Wochentage (unsicher, aus). Mit Anrede („Frau Do 13:30“) bleibt es ein Name.
- **Anrede allein (seit Version 1.2):** Steht in einem Absatz, einer Zeile oder einer Zelle **nur** „Herr“, „Frau“ (auch „Hr.“, „Fr.“, „Frau Dr.“, „Herr Prof. Dr.“ …), dann gilt der Anfang der **direkt folgenden** Einheit als Name. Er wird **immer ersetzt**:
  - in Word: der nächste Absatz (in derselben Zelle oder im Fließtext) oder die **rechte Nachbarzelle** derselben Tabellenzeile;
  - in TXT: die nächste Zeile; in CSV: das rechte Nachbarfeld.
  - **Enge Grenze:** Die Zeile muss **ganz** aus 1 bis 3 großgeschriebenen Namenswörtern bestehen (dazu Initialen und Zusätze wie „von“, „van der“, „al-“). Danach sind nur Satzzeichen erlaubt. Kommt danach noch Text, eine Zahl oder ein Datum, greift die Regel nicht.
  - Ein **leerer Absatz**, eine **leere Zelle**, das **Zeilen- oder Tabellenende** und **Word-Überschriften** unterbrechen die Regel. Wörter von der Liste der Allerweltswörter (z. B. „Berlin“, „Montag“) lösen sie nicht aus.
  - **Markierung:** Steht das Wort in einer Namensliste (z. B. „Kubik“) oder sind es mehrere Wörter (z. B. „Lieselotte Steineck“), ist der Treffer **„sicher“** (wie bisher). Ist es **ein einzelnes unbekanntes Wort** (z. B. „Hartung“, aber auch „Mathematik“ oder „Turnhalle“), wird es ersetzt und als **„unsicher, an“** markiert (gestrichelt). Ein Fehltreffer aus dieser Regel ist also nie „sicher“.
  - **Übertragung:** Ein solches „unsicher, an“ markiertes Wort wird im **ganzen Dokument** ersetzt, auch mit Endung („Hartungs“), in GROSSSCHREIBUNG, in Kopf- und Fußzeilen und Fußnoten, immer mit demselben Platzhalter und ebenfalls „unsicher, an“. Treffer, die nicht aus dieser Regel stammen, ändern sich dadurch nicht.
  - **Ein Klick für alle:** Tippt man im Schritt „Prüfen“ eines dieser Vorkommen an, gehen **alle** Vorkommen des Worts aus (bzw. wieder an).
- **Sichere Richtung (seit Version 3.4.0):** drei Schritte ganz am Ende der Erkennung. Was die übrigen Regeln ersetzen oder fragen, bleibt. Die ersten beiden sehen nur Stellen, die bis dahin frei sind; beim Geburtsdatum geht ein Treffer auf dem Monatswort („3. Mai 2012“) im ganzen Datum auf.
  - **Familie, Eheleute, Ehepaar:** „der Familie Sturm“, „Eheleute Baum“ werden ersetzt wie „Frau Sturm“, auch hinter einem Artikel. Steht das Wort in keiner Namensliste („der Familie Hund“, „der Familie Hilfe anbieten“), fragt die Sammelfrage danach. Nicht erfasst: der zweite Name in „Eheleute Baum und Sturm“, „die Familien Sturm und Baum“, ein Zeilenwechsel zwischen „Familie“ und dem Namen, „die Frau Sturm“.
  - **Zeilenwechsel zwischen Vor- und Nachname:** „Frau Wiebke⏎Sturm“ fragt nach „Sturm“ wie „Frau Wiebke Sturm“. Mit Anrede davor wird nach jedem großgeschriebenen Wort am Anfang der nächsten Zeile gefragt, ohne Anrede nur nach den Nachnamen, die auch gewöhnliche Wörter sind. Eine leere Zeile dazwischen trennt.
  - **Geburtsdatum im Text:** Ein Datum direkt hinter „geb.“, „geboren“, „Geburtsdatum“, „Geb.-Datum“ oder „Geburtstag“ (auch mit „am“, „den“, „ist“, Doppelpunkt) wird **[DATUM]**, rückbaufähig **[DATUM-1]**. Formen: 03.05.2014, 3.5.14, 3. Mai 2012, 3. Mai, Mai 2012, 2014-05-03. Ein Monatswort allein („Geburtstag Jan Sturm“) zählt nicht als Datum. Andere Daten bleiben stehen, ebenso „geb. 2012“, „am 3. Mai 2012 geboren“ und „geb. in … am …“.
- **Nachnamen, die auch Wörter sind (seit Version 3.5.0):** letzter Schritt der Erkennung. Er merkt nur Wörter für die Sammelfrage und ersetzt nie von selbst; alle Treffer und Fragen von 3.4.0 bleiben. „Unsichere Treffer“ an oder aus ändert daran nichts.
  - **Hinter einem Vornamen** aus den Vornamenlisten, der als Person erkannt ist: neu auch „Emma Sonntag“, „Emma Freitag“, „Emma Freund“, „Emma Frühling“ und 64 weitere Nachnamen („Kai Knapp“, „Frank Katz“), soweit das Tool sie dort nicht ohnehin ersetzt („Paul Katz“). Wählst du den Vornamen ab, verschwindet die Frage meist mit (wie seit 3.1.0).
  - **Ohne Vornamen an einer Namensstelle ohne Artikel**, nur für 51 der 73 Nachnamen (Sturm, Hammer, Kurz, Baum, Herbst …): am Satzanfang vor einem üblichen Verb („Sturm hat …“), im Genitiv am Satzanfang („Sturms Mutter“), hinter „mit“, „bei“, „von“, „für“, „an“ und Ähnlichem („Rückfrage bei Kurz“) und mitten im Satz („Heute fehlt Sturm.“). Mitten im Satz zählt ein großgeschriebenes Wort davor nur, wenn es die Zeile beginnt („Bitte Baum fragen“, „Susi Sturm“) und nicht auf -e, -en, -er, -es oder -em endet („Schwerer Sturm“, aber auch „Clive Sturm“). „Der Sturm war stark.“, „Der starke Sturm“, „Im Herbst“, „am Sonntag“ lösen keine Frage aus. Ist das Wort an einer Stelle gefragt, zeigt die Frage wie immer alle seine Stellen.
  - **Überflüssige Fragen kommen vor:** „Bei Sturm bleibt die Schule geschlossen.“, „mit Hammer und Nagel“, „Suppe mit Kohl“, „Die Lichterkette hängt Mila Freitag auf.“, „Es war Herbst.“, „Es gab Sturm.“, „Er ist Diener.“, Überschriften wie „Einladung Herbst 2025“, „Über Herbst und Winter“.
  - **Weiter ohne Frage:** Ball, Berlin, Gold, Herz, Krieg, Link, Nebel, Sand, Wahl, Zorn, Hoch, Neu, Blau, Alt, Süß, Schuh, Ring, Spiegel, Stock, Herr, Sonntag, Freitag, Frühling und die 64 weiteren Nachnamen („Knapp hat abgesagt.“), wenn kein Vorname davor steht; Aufzählungen und Zeilen, die mit dem Namen beginnen („Anwesend: Sturm, Baum“, „Protokoll: Hammer“, „Held und Sturm streiten“); „Ich heiße Sturm.“; Verben, die nicht in der Liste stehen („Sturm hustet.“); Kurz, Schnell, Reich, Wild, Klug, Hart, Dick, Kühl, Weise, Fröhlich, Starke, Große, Junge am Satzanfang vor „ist“, „war“, „wird“, „wurde“, „soll“, „bleibt“, „kommt“, „geht“ („Kurz ist krank.“, denn „Kurz war ich weg.“ ist gewöhnlich); ein Name am Satzanfang direkt hinter einem Anführungszeichen oder einer Klammer; ein Name hinter einem Hauptwort mitten in der Zeile oder hinter einer Rolle („Lehrer Sturm fehlt.“); Nachnamen, die in keiner der Listen stehen („Paul Hund“).
- **Platzhalter, die zur Person passen (seit Version 3.6.0):** letzter Schritt vor der Vergabe der Buchstaben. Er ändert nur Buchstabe und Rolle; was ersetzt, gefragt und geschaltet wird, bleibt wie in 3.5.0. Im Zweifel bleibt getrennt. „Unsichere Treffer“ an oder aus ändert an der Regel nichts; sie gilt aber nur, wo Vor- und Nachname beide ersetzt werden. Im Modus „[NAME]“ bleibt die Ausgabe gleich, nur die Zahl der Personen kann kleiner oder größer sein.
  - **Vorname und bestätigter Nachname:** Steht ein Vorname aus den Vornamenlisten in derselben Zeile direkt vor einem Wort, das du als Name bestätigt oder von Hand markiert hast, sind beide eine Person: „Vorname A Nachname A“. Im Modus „Person A“ steht dafür ein einziger Platzhalter, wie bei erkannten vollen Namen. Ein **einzeln stehendes** „Sturm“, „Frau Sturm“ oder „Wiebke“ gehört nie dazu und bekommt einen eigenen Buchstaben, denn es kann die Mutter oder ein anderes Kind sein. Ist doch dieselbe Person gemeint, hat sie zwei Buchstaben und zählt doppelt.
  - **Bleibt wie in 3.5.0:** derselbe volle Name mit „Frau“ und mit „Herr“ oder mit und ohne „senior“/„junior“, „Susi Sturm“ (Susi steht nicht in den Vornamenlisten), „Wiebke Marie Sturm“, „Sturm, Wiebke“, ein großgeschriebenes Wort direkt dahinter („Wiebke Sturm Zorabell“), ein Zeilenwechsel im Namen. Ein- und Ausschalten einzelner Stellen ändert an Buchstaben und Rollen nichts. Alle einzelnen „Sturm“ teilen sich weiter einen Buchstaben, ebenso alle einzelnen „Wiebke“. Stand ein einzelnes „Wiebke“ bisher mit „Wiebke Koch“ zusammen und kommt „Wiebke Sturm“ dazu, bekommt es einen eigenen Buchstaben; die Zahl der Personen kann dadurch auch steigen.
  - **Texte außerhalb des Dokumenttexts** (z. B. Link-Hinweise in Word): „Foto Wiebke Sturm“ bekommt die Platzhalter von Wiebke Sturm, ein einzelnes „Sturm“ dort einen eigenen. Dafür steht im Schlüssel je ersetztem Namensteil höchstens ein zusätzlicher Eintrag (Anzahl 0, wenn er im Text nicht vorkommt). In der Zuordnungstabelle (Modus „Person A“) steht dieser Buchstabe nur, wenn er auch im Text vorkommt.
  - **„Maras Mutter“:** gilt für zwölf Formen (Adas, Ayas, Colins, Dags, Joes, Kays, Laras, Leos, Maras, Oles, Rudis, Tinas), die in den amtlichen Namenslisten nicht vorkommen, nur vor einem Hauptwort und nur, wenn jede „Mara“ im Dokument dieselbe sein kann: nicht „Frau Mara“, „Mara K.“, „Mara aus der 4b“, „Eine andere Mara“, „Sie heißt Mara“ und keine zweite Mara im selben Satz („Maras Freundin Mara“). Sonst bleibt „Maras“ getrennt. Zwei Kinder, die beide nur „Mara“ heißen, kann das Tool wie bisher nicht unterscheiden. „Lenas“ und „Jans“ gehörten schon vorher dazu. „Andreas“, „Lias“, „Peters“ und „Emils“ bleiben eigene Namen, auch wenn Andrea, Lia, Peter oder Emil gemeint ist.
  - **Liste:** „Wiebke“ und „Sturm“ bleiben zwei Zeilen mit demselben Buchstaben, damit jeder Schalter wirkt wie bisher. Die Liste kann also mehr Zeilen haben, als Personen gezählt werden, und „zusammenführen mit …“ zeigt denselben Buchstaben zweimal. Was du selbst zusammenführst, bleibt zusammen.
  - **Unverändert:** Bei Nachnamen, die das Tool selbst erkennt, teilen sich „Frau Lena Winter“, „Herr Winter“ und „Familie Winter“ weiter einen Buchstaben, auch wenn es verschiedene Menschen sind.
- **Anrede am Zeilenende (seit Version 2.6, Textdateien und eingefügter Text):** Endet eine Zeile auf „Herr“, „Herrn“ oder „Frau“ (auch mit Titel, z. B. „Herrn Dr.“) und steht kein Artikel davor („der Herr“, „eine Frau“ zählen nicht), ist der Anfang der nächsten Zeile ein Name: „… Papadakis, Frau⏎Sonnleitner, Herr⏎Kirchbichler“. Wörter der Liste „mehrdeutig“, Wochentage und Monate zählen nicht. Ein einzelnes unbekanntes Wort wird ersetzt und als **„unsicher, an“** gefragt (auch ein Sachwort wie „Herr⏎Danach“ oder „Herr⏎Mathematik“: bitte prüfen). In Word mit Zeilenumbruch (Umschalt+Enter) und in PDF galt das schon vorher.
- **„von“ (seit Version 2.6):** Ein Namenszusatz am **Anfang** („von“, „van“, „de“ …) gehört nur dann zum Namen, wenn danach ein Nachname folgt, nicht ein reiner Vorname. „Schwester von Lena Winter“ behält sein „von“; „Frau von Bodelschwingh“ bleibt ein Name.
- **Wochentage und Monate (seit Version 1.2):** „Montag“ … „Sonntag“, „Januar“ … „Dezember“ (auch „Jänner“, „Feber“) und Abkürzungen **mit Punkt** („Mo.“, „Jan.“, „Sept.“ …) werden **nicht automatisch ersetzt**, wenn sie allein stehen (ohne Anrede, ohne Namen daneben). Sie erscheinen im Schritt „Prüfen“ als „unsicher, aus“ und lassen sich einschalten. „Herr Montag“ oder „Trần Thị Mai“ gelten weiter als Name. „Jan“ ohne Punkt bleibt ein Vorname.
- **Gleiche Person = gleiches Pseudonym** im ganzen Dokument. „Herr Yılmaz“ wird „Mehmet Yılmaz“ zugeordnet, wenn der Nachname eindeutig ist (im Schritt „Prüfen“ sichtbar und lösbar).
- **Deterministisch:** gleiche Eingabe + gleiche Einstellungen = gleiche Pseudonyme und byte-gleiche Ausgabe (im Test per Doppellauf belegt).

---

## Grenzen (bitte lesen)

**Seit Version 2.14.0 (Namensliste):**
- In einer langen Liste kann man einen Namen leichter überlesen als bei Einzelfragen. Dagegen: Satz je Zeile, Stelle im Text markiert, Übernehmen erst nach dem Ende der Liste, kein vorgewählter Haken außer bei Wörtern aus deiner Liste „Eigene Namen“.
- Wer „Kein Name dabei“ übernimmt, hat alle Zeilen mit „Nein“ beantwortet; die Stellen bleiben stehen wie bei „Nein“ in der Einzelfrage.
- Unter drei Fragen bleibt es bei Einzelfragen.

**Seit Version 2.11.1 (heikle Spalten, eigene Nummer je Zelle):**
- **Leere Zellen** in heiklen Spalten bleiben leer. Wer einen Eintrag hat (z. B. eine Erläuterung oder eine Zuzugsart), ist damit weiter zu sehen; nur der Inhalt ist ersetzt.
- **Nur heikle Wortstämme:** Spalten, die aus einem anderen Grund ganz ersetzt sind (z. B. von Hand auf „ganz ersetzen“ gestellt ohne heiklen Kopf), behalten „gleicher Wert = gleiche Nummer“.

**Seit Version 2.11 (Personen-Tabellen):**
- **Lesbar bleiben Auswahl-Spalten** einer Personen-Tabelle (wenige, sich wiederholende Werte, z. B. Geschlecht, Schulweg, Ganztag). Ein Wert, der mindestens 3-mal vorkommt, bleibt lesbar, auch wenn er zusammen mit anderen lesbaren Spalten eine Person erkennbar machen kann (z. B. die einzige Kombination aus zwei häufigen Werten). Prüfe die Liste „Diese Spalten bleiben lesbar“.
- **Kleine Tabellen (weniger als 20 Zeilen):** Die Regel „seltene Werte“ ist dort aus; ein Wert, der nur einmal vorkommt, bleibt lesbar.
- **Wortstämme** treffen nur, was in der Überschrift steht. Eine heikle Spalte mit einer harmlosen Überschrift (z. B. „Info 2“ mit wenigen Werten) bleibt eine Auswahl-Spalte und damit lesbar.
- **Kopfzeile:** Eine Kopf-Zelle mit einem Wort außerhalb der Liste wird geprüft wie Text. Steht darin ein Wort, das im Dokument als Name gilt (z. B. ein Nachname, der auch eine Überschrift sein könnte), wird es dort ersetzt wie in 2.10.

**Seit Version 2.10 (Tabellen: Spalten behandeln):**
- **Nur Excel und CSV.** Tabellen in Word und PDF haben keine Übersicht „Spalten“; dort gilt alles wie bisher (auch die Namensspalten-Regel aus 2.6).
- **Kopfzeile:** Es gilt dieselbe Erkennung wie seit 2.6 (erste ausreichend gefüllte Zeile mit einem üblichen Spaltenkopf). Wird keine Kopfzeile erkannt (Tabelle ohne Kopf, Kopf unter mehreren Titelzeilen ohne übliches Kopfwort), gibt es keine Übersicht.
- **Schlüsselwort nicht in der Liste** (z. B. „Kind wohnt“, „Geschlecht“, „Gewünschter Zweig“, „akad. Titel“): Die Spalte bleibt „wie bisher“. Bitte in der Übersicht prüfen und bei Bedarf auf „ganz ersetzen“ stellen.
- **Ganz ersetzte Spalten sind für die KI leer:** Sie kann darin nichts mehr prüfen oder zählen. Wörter darin stehen auch nicht in der Frage „Diese Wörter bleiben stehen“.
- **Formeln und verbundene Zellen** in einer ersetzten Spalte werden nicht ersetzt, nur gemeldet. Ein Formelergebnis in einer solchen Spalte läuft wie bisher durch die Erkennung.
- **Ziffern und Zeichen neben einem Namen** in einer Spalte „Name“ bleiben stehen („Lena (3b)“ → „Person A (3b)“). Eine Zelle nur aus Ziffern wird [ANGABE].
- **Namen in einer Spalte „Name“** gelten als bestätigt: Sie werden auch an anderen Stellen ersetzt, und der Schlusscheck sucht nach ihnen. Steht in einer Namensspalte ein Sachwort, wird es wie ein Name behandelt.
- **Gemischte Formatierung:** Nur im Modus „rückbaufähig“ und nur bei „ganz ersetzen“ bekommt jeder Textlauf einen eigenen Platzhalter. In einer Spalte „Name“ gilt wie bisher: Geht ein Name über zwei unterschiedlich formatierte Teile, bekommt er nach dem Rückbau die Formatierung des ersten Teils.
- **Excel: Zellen ersetzter Spalten** stehen in der Ausgabe als Text in der Zelle (nicht mehr in der gemeinsamen Textliste von Excel). Nach dem Rückbau ist das so geblieben: Wert, Zelltyp „Text“ und Format sind gleich, nur der Speicherort in der Datei ist ein anderer. (In Excel selbst nicht geprüft.)

**Seit Version 2.8 (Einrichtungen selbst finden):**
- **Kürzel und Namensteile allein** („GYMTH“, „Tannhofen“ allein, „lernundspiel“) findet das Tool noch nicht. Bitte von Hand markieren. Seit 2.9 stehen solche Wörter in der Frage „Diese Wörter bleiben stehen“ (wenn sie nicht in der Wortliste stehen), ein Klick auf „Einrichtung“ ersetzt sie.
- **Einrichtungen ohne Kopfwort und ohne Rechtsform** („Lindenhof“, „die Sonnenblume“) und ohne Anführungszeichen werden nicht gefunden.
- **Name über einen Zeilenumbruch** (Zeile endet nach „Kita Freie“, nächste Zeile „Spatzen“): gefunden wird nur der Teil in der ersten Zeile. Bitte den ganzen Namen von Hand markieren; dann gilt die Regel für den Zeilenumbruch.
- **GROSSSCHRIFT:** In einer Zeile ganz in Großbuchstaben kann das Wort nach dem Namen mitgenommen werden („FAMILIENZENTRUM SONNENBLUME LÄDT“), wenn die Einrichtung nirgends in normaler Schreibweise steht.
- **Sachwörter nach einem Kopfwort**, die nicht auf der Ausschluss-Liste stehen („Grundschule Deutsch“, „Theater AG“), werden als Einrichtung ersetzt und gefragt. Dann mit „Nein“ antworten.
- **Mehrere Schulen mit gemeinsamen Namens-Wörtern** („Gymnasium Kirchberg“ und „Gymnasium Tannhofen“ und „Gymnasium Kirchberg Tannhofen“ im selben Text) werden eine Einrichtung.
- **Merkmal 2 und Umlaute:** Ein Wort mit Umlaut zählt nur als Name, wenn es ein Vorname ist („Blätter“ ist nicht der Nachname „Blatter“).
- **Merkmal 2 (Vor- oder Nachname in Anführungszeichen)** wirkt kaum: Ein solches Wort ist fast immer schon allein eine sichere Person („Haus Marlene“). Dann wird es als Person ersetzt, und der Name steht im Punkt „Hier könnte eine Einrichtung stehen“.
- **Einrichtung nach einer Person benannt** („Verein Quarstedt“ neben „Herr Anton Quarstedt“): Der Name wird als Person ersetzt, „Verein“ bleibt stehen. Seit 2.8.1 steht sie **nicht** mehr im Warnpunkt (bei „Quarstedt GmbH“ weiter).

**Seit Version 2.7 (Webadressen, Konten, Warnpunkt):**
- (Seit 2.8 findet das Tool Einrichtungen selbst, siehe unten.)
- **Webadresse ohne bekannte Endung** (z. B. `kita.example`) oder ohne Punkt wird nicht erkannt. Eine bloße Domain mit GROSS geschriebener Endung („BEISPIEL.DE“) ebenfalls nicht; mit `www.` oder `https://` schon.
- **Konto ohne Plattform-Wort und ohne @** (z. B. nur „kita_sonne“) wird nicht erkannt.
- **Mailto-Verknüpfung:** Steht eine E-Mail-Adresse nur im Ziel einer Verknüpfung, wird sie wie bisher als „[E-MAIL]“ ohne Nummer ersetzt und kommt beim Rückbau nicht zurück.
- **Word und ein Link-Ziel wie „[WEBADRESSE-2]“:** Das Ziel ist danach keine gültige Adresse mehr. LibreOffice öffnet die Datei (geprüft); Word wurde hier nicht geprüft.
- **Umbruch in einer Webadresse (PDF):** Bricht eine Adresse mit „www.“ oder „http“ am Bindestrich um („www.lern-⏎und-spiel.de“), gilt sie als eine Adresse. Ein Umbruch an anderer Stelle (nach „/“ oder „.“) trennt sie; der Teil in der nächsten Zeile wird dann nur ersetzt, wenn er selbst wie eine Webadresse aussieht.
- **Schlusscheck:** Er sucht wie bisher nur Namen und Einrichtungen, keine Kontaktdaten. Webadressen und Konten bei ausgeschaltetem Schalter meldet der Punkt „Webadresse oder Konto steht noch im Text“.

**Seit Version 2.6 (Namensspalten, Zeilenende, „von“):**
- **Unbekannter Vorname im Satz bleibt eine Grenze:** „Leitung: Dimitrios Papadopoulos“ – „Dimitrios“ steht in keiner Liste und ohne Anrede; er wird nicht erkannt. Nur in einer Namensspalte hilft die Spalte.
- **Sachwörter in einer Namensspalte** werden ersetzt (unter starkem Kopfwort „sicher“, ohne Frage), z. B. „Turnhalle“ unter „Nachname“ oder ein Notizsatz-Teil wie „Hartungs Antrag“ unter „Name“. Bitte im Schritt „Prüfen“ abschalten oder die Spalte über den Schalter „Namen“ ausschalten. Ein so ersetztes Wort wird wie jeder sichere Name auch an anderen Stellen ersetzt.
- **Excel, gleicher Zelltext in mehreren Zeilen:** Excel speichert gleiche Texte nur einmal. Steht z. B. „Winter“ in zwei Zeilen mit verschiedenen Vornamen (Lukas, Lena), kann „Winter“ nicht beiden Personen zugleich gehören: Dann bleibt „Winter“ eine eigene Person, Lukas und Lena ebenfalls. Ersetzt wird trotzdem alles. In CSV und Word gilt das nicht (jede Zelle für sich).
- **Spalte „Name“ neben „Vorname“:** Eine Spalte „Name“ hat keine feste Rolle (sie kann den ganzen Namen oder nur den Nachnamen enthalten). Deshalb werden „Name“ und „Vorname“ einer Zeile **nicht** zu einer Person zusammengefasst; beide werden ersetzt.
- **Kopf mit weiteren Wörtern:** „Name des Kindes“ oder „Name der Schule“ zählen nicht als Namensspalte. Dann hilft der Schalter „Namen“.
- **Kopfzeile wird nicht erkannt**, wenn die erste ausreichend gefüllte Zeile keinen üblichen Spaltenkopf hat (z. B. die Tabelle beginnt direkt mit Namen). Dann gibt es keine automatische Namensspalte; der Schalter „Namen“ hilft.
- **Anrede am Zeilenende** gilt nur für Textdateien und eingefügten Text. Zwischen zwei Word-Absätzen gilt sie nicht (nur „Anrede allein“).

**Seit Version 2.5 (Bedienung und Fragen):**
- **Gebeugte Formen wie „Rosen“** bei einer Person Rose werden wie bisher **ohne Antwort ersetzt** (Entscheidung Easy: ein stehen gebliebener Name wiegt schwerer als ein verfälschtes Wort). Sie werden aber je Stelle gefragt; „Nein“ lässt das Wort stehen.
- **Fragen je Stelle** gibt es nur für Wörter der Liste „mehrdeutig“. Andere Namen nach Artikel oder Präposition („aus Müllers Büro“) bleiben wie bisher ersetzt, ohne Frage.
- Eine **GROSS-Form mit Endung** eines von Hand übernommenen Namens wird nur gefragt, wenn der Name auch in normaler Schreibweise im Dokument steht. Sonst meldet sie wie bisher der Schlusscheck.
- **Excel-Formeln:** Erkannte Wörter in einer Formel (z. B. ein Funktionsname) erscheinen gelb, ersetzt wird aber wie bisher nur Text in Anführungszeichen.
- **Schlusscheck bei sehr großen Dateien:** Er sucht jetzt zuerst in den Abschnitten (für einfache Fundorte), dann in der ganzen Datei. Bei 10 MB Text dauert das Speichern dadurch etwa doppelt so lange (gemessen 48 s statt 25 s).

- **Einrichtungen (seit Version 2.3):**
  - Es gibt **keine eigene Suche** nach Einrichtungen. Was du nicht markierst (oder aus den Dateiangaben übernimmst), bleibt stehen.
  - Gefunden wird die **ganze Wortfolge**, auch mit den üblichen Endungen („des Familienzentrums Sonnenblume“, „des Lindenauer Bürgervereins“) und in GROSSSCHREIBUNG. **Andere gebeugte Formen** (z. B. Mehrzahl) und **Teile** des Namens allein („die Sonnenblume“, „Lindenhof“) werden **nicht** gefunden und nicht gemeldet. Bitte als weitere Schreibweise markieren und zusammenführen.
  - **Zeilenumbruch mitten im Namen:**
    - **TXT:** Steht der Name auf zwei direkt aufeinanderfolgenden Zeilen (genau ein Umbruch), wird er ersetzt; die beiden Zeilen werden in der Ausgabe eine. Im Modus „rückbaufähig“ ist das eine eigene Schreibweise mit Nummer, und der Rückbau stellt den Umbruch exakt wieder her (auch Windows-Zeilenenden).
    - **Excel und CSV:** Ein Umbruch innerhalb einer Zelle stört nicht; der Name wird ersetzt und exakt zurückgebaut.
    - **Word**, Zeilenumbruch (Umschalt+Enter) im Namen: In „Person A“ und „[NAME]“ wird ersetzt. Im Modus „rückbaufähig“ **nicht**, weil der Umbruch beim Rückbau nicht exakt zurückkäme. Der Schlusscheck meldet die Stelle und sperrt das Speichern: „Der Name steht über einen Zeilenumbruch. Entferne den Umbruch in Word oder markiere die Teile einzeln.“
    - **Zwei oder mehr Umbrüche** im Namen: nicht ersetzt; der Schlusscheck meldet die Stelle (siehe unten).
  - **Briefkopf über zwei getrennte Absätze** (Word: zwei Absätze, TXT: Leerzeile dazwischen): wird **nicht ersetzt**, aber **immer gemeldet** (siehe unten): „Der Name steht über zwei Absätze. Entferne den Absatz in Word oder markiere die Teile einzeln.“
  - **Schlusscheck für Einrichtungen:** Jede Einrichtung aus deiner Liste („Eigene Namen“, markiert oder aus den Dateiangaben übernommen) wird im **Originaltext** gesucht: in allen Abschnitten, auch in Kopf-/Fußzeilen und Bildbeschreibungen, auch über Zeilenumbruch und Absatz hinweg, mit Endungen und in GROSSSCHREIBUNG. Jede Fundstelle, die in der Ausgabe nicht **vollständig** als Einrichtung ersetzt ist (auch wenn nur ein Teil als Person ersetzt wurde oder ein Treffer ausgeschaltet ist), wird mit Fundort gemeldet; gespeichert wird erst nach „bewusst stehen lassen“.
  - **Grenze:** Geprüft werden nur Einrichtungen, die in der Liste stehen, markiert sind oder aus den Dateiangaben übernommen wurden. Was nirgends als Einrichtung eingetragen ist, kennt das Tool nicht.
  - **Kurzformen** („FZS“, „die Sonnenblume“) findet das Tool nicht von selbst: markieren und mit der Einrichtung zusammenführen.

- **Bedienung (seit Version 2.0):**
  - Es gibt kein dunkles Farbschema mehr; die Farben sind fest hell.
  - Rückbaufähig wird mit zwei Klicks gespeichert („1 Schlüsseldatei“, „2 Datei“), weil Browser zwei Downloads aus einem Klick blockieren oder nachfragen können.
- **Anrede allein, danach ein Sachwort:** Steht nach einer allein stehenden Anrede ein einzelnes Wort, das kein Name ist (z. B. ein Fach „Mathematik“, ein Ort „Lübeck“, „Turnhalle“, in TXT eine Überschrift), wird es als Name ersetzt, und zwar **überall im Dokument**. Es ist immer „unsicher“ markiert. Bitte im Schritt „Prüfen“ prüfen und mit einem Klick abschalten (dann ist es überall wieder Klartext).
- **Mitgenommenes Nachbarwort:** Steht ein übertragenes Wort direkt hinter einem unbekannten großgeschriebenen Wort (z. B. „Treffpunkt Turnhalle“), wird das Nachbarwort mit ersetzt, wie bei der bisherigen Übertragung von Namen. Auch das ist „unsicher“ markiert und geht mit dem Klick aus.
- **Wort schon anderweitig als Name bekannt:** Ist dasselbe Wort im Dokument schon durch einen anderen sicheren Treffer bekannt (z. B. „Anna Hartung“), gilt für die weiteren Vorkommen die bisherige Übertragung dieses Namens („sicher“).
- **Anrede allein in Excel:** gilt seit Version 2.6 (siehe „Namensspalten in Tabellen“).
- **Anrede allein ohne direkte Folge:** Ein leerer Absatz, eine leere Zelle oder ein Zeilenende zwischen Anrede und Name unterbricht die Regel (der Name wird dann nur erkannt, wenn er in einer Liste steht).
- **Personen mit Monatsnamen** („Mai“, „April“, „August“): Stehen sie allein ohne Anrede, ist der Treffer standardmäßig aus. Im Schritt „Prüfen“ prüfen und einschalten.
- **Nie 100 %.** Seltene Namen, die in keiner Liste stehen und ohne Anrede vorkommen (im Test z. B. „Ijeoma Uchendu“, „Xiong Wenjie“), werden **nicht** erkannt → im Schritt „Prüfen“ von Hand markieren.
- **Fehltreffer** sind möglich (z. B. „Bill“ in „engl. Bill“, ein Tabellenkopf „Name“). Sie sind meist als „unsicher“ markiert und lassen sich abschalten.
- **Kleingeschriebene Namen** werden nur gefunden, wenn derselbe Name schon anderswo erkannt oder von Hand markiert wurde.
- **Endungen (seit Version 2.3.1):** Ist ein Name erkannt oder markiert, werden auch seine gebeugten Formen ersetzt („Quabbenjansens“, „Müllers“), mit den Endungen ’s, ', s, es, n und ns.
- **Großschreibung und Endungen (seit Version 2.3.2):** Ein Name in GROSSBUCHSTABEN mit Endung („MÜLLERS“, „QUABBENJANSENS“, „MÜLLERs“) bleibt nicht mehr unbemerkt stehen. Er wird entweder ersetzt oder vom Schlusscheck gemeldet.
  - **Ersetzt** wird er, wenn das Tool den Namen selbst erkannt hat (z. B. „Herr Gerrit Quabbenjansen“ steht im Text) oder wenn er in einer Namensliste steht („MÜLLERS“ allein). Gleiche Person, gleicher Platzhalter. Mehrdeutige Wörter bleiben „unsicher“ wie in Kleinschreibung (z. B. „WINTERS“ in einer Überschrift: „unsicher, an“, bitte prüfen).
  - In den Modi „Person A“ und „[NAME]“ steht die Endung **klein** hinter dem Platzhalter („Person As“, „Einrichtung As“, „[NAME]s“, „[EINRICHTUNG]s“; seit 2.3.3). So sieht „MÜLLERS“ nie wie eine andere Person „Person AS“ aus (die gibt es ab 45 Personen). Im Modus „rückbaufähig“ gehört eine große Endung zum Platzhalter („Nachname A3“ = „MÜLLERS“), damit der Rückbau genau „MÜLLERS“ zurückschreibt. Kleine Endungen bleiben wie bisher dahinter („Nachname A2s“).
  - **Nur gemeldet** (nicht ersetzt) wird er, wenn du den Namen **von Hand markiert** hast (eigene Namen). Grund: Eigene Namen gelten immer als „sicher“; in der Messung wurde so auch eine Überschrift „ROSEN“ bei markierter „Anna Rose“ „sicher“ ersetzt. Der Schlusscheck meldet die Stelle, du entscheidest.
  - **Schlusscheck:** Er sucht alle bestätigten Namen ohne Rücksicht auf Groß-/Kleinschreibung und mit allen Endungen der Liste. Folge: Auch ein gewöhnliches Wort kann gemeldet werden, wenn es wie ein bestätigter Name mit Endung aussieht (z. B. „die Rosen“ bei einer Person „Anna Rose“, „des Winters“ bei „Winter“). Prüfen und bewusst stehen lassen.
  - Schriftzeichen: „STRAUSS“ und „STRAUẞ“ gelten als „Strauß“, „YILMAZ“ als „Yılmaz“, „ÇELİK“ als „Çelik“, „BRZĘCZEK“ als „Brzęczek“, „MUELLER“ als „Müller“; unabhängig von der Spracheinstellung des Browsers (geprüft mit Türkisch).
  - Grenzen: Andere Endungen als ’s, ', s, es, n, ns („MÜLLERIN“) zählen nicht. Texte außerhalb der Prüfansicht (Dateiangaben, Feldfunktionen) ersetzen GROSS mit großer Endung nicht; der Schlusscheck meldet sie.
  - **Einrichtungen** in GROSSSCHREIBUNG mit Endung („DES LINDENAUER BÜRGERVEREINS“) werden seit 2.3 ersetzt. Seit 2.3.3 auch im Modus „rückbaufähig“ exakt zurückgebaut (vorher blieb dort „Einrichtung A2S“ stehen).
- **Namen in E-Mail-Adressen**, wenn die E-Mail-Erkennung ausgeschaltet ist, und Namen in Wortzusammensetzungen („Müllerstraße“, „Schmidt-Gruppe“ teilweise) werden nicht ersetzt.
- **Chinesische, japanische, koreanische und thailändische Schrift** (ohne Leerzeichen zwischen Wörtern): Namen in Originalschrift werden nicht erkannt. Arabische, kyrillische, griechische und hebräische Schrift werden über Listen teilweise erkannt.
- **Bildinhalt** wird nie verändert und nicht automatisch geprüft (Namen in Fotos, Scans, Unterschriften, Logos). Du siehst jedes Bild vor dem Speichern in der Liste „Bilder ansehen“ und bestätigst es. Die versteckten Bildangaben werden bei JPEG, PNG und GIF entfernt, bei anderen Bildtypen nicht (Hinweis erscheint, der Schlusscheck sucht trotzdem).
- **Bilder, die der Browser nicht zeigen kann** (EMF, WMF, TIFF …), und **verknüpfte Bilder** musst du in Word bzw. Excel selbst ansehen.
- **Kopf-/Fußzeilenbilder in Excel:** Ihr Titel wird nur dann als Bildbeschreibung geprüft, wenn der zugehörige Teil sauberes XML ist (bei Excel-Dateien der Regelfall). Sonst sucht der Schlusscheck trotzdem darin nach bestätigten Namen.
- **Fundstelle im Schlusscheck:** Steht ein übersehener Name in einer Bildbeschreibung, nennt der Schlusscheck den Teil der Datei (z. B. „Text“), nicht das Wort „Bildbeschreibung“; der angezeigte Ausschnitt zeigt die Beschreibung.
- **Word/Excel tragen beim Speichern den eigenen Namen wieder ein.** Die anonymisierte Datei deshalb direkt hochladen, nicht vorher in Word/Excel öffnen und speichern.
- **SharePoint-Felder, die an Inhaltssteuerelemente im Text gebunden sind:** Wird so ein Feld geleert, kann Word beim Öffnen auch den gebundenen Text im Dokument leer anzeigen (durch Code ungeprüft).

### Alle Stellen mit möglichen Klarnamen (.docx/.xlsx), Stand Version 2.4.1

| Stelle | wird bereinigt? |
|---|---|
| Autor, letzter Bearbeiter, Titel, Stichwörter (Dateieigenschaften) | **ja**, auch an ungewöhnlichem Ort (über Verweise gefunden) |
| Firma, Manager | **ja**, auch an ungewöhnlichem Ort |
| Benutzerdefinierte Eigenschaften (Textwerte) | **ja**, auch an ungewöhnlichem Ort |
| Vorlagenname, Blattliste | teilweise: nur erkannte Namen (Word: Titel in der Teileliste wird geleert) |
| Kommentar-Autoren und Initialen, Excel-Personenliste | ja |
| Autoren nachverfolgter Änderungen, Personenliste mit E-Mail | ja |
| Vorschaubild | ja (wird entfernt) |
| SharePoint-Felder | **ja**: Personen-Felder immer; Textfelder mit erkanntem Namen oder Namen aus den Dateiangaben |
| Bild-Metadaten JPEG, PNG, GIF | **ja** (verlustfrei) |
| Bild-Metadaten anderer Typen (TIFF, EMF, WMF, SVG …) | **nein**: Hinweis mit Typ, der Schlusscheck sucht darin |
| Alt-Texte und Titel von Bildern und Formen | **ja** (seit 2.2): eigene Abschnitte „Bildbeschreibung“, Erkennung wie Text |
| Bildinhalt (Logo, Fotos, Scans) | **nein**, wird nie verändert; seit 2.2 Liste „Bilder ansehen“ mit Vorschau und Pflicht-Bestätigung |
| Kopf-/Fußzeilen, Fußnoten, Kommentartext, Textfelder | ja, gleiche Erkennung wie der Haupttext; seit 2.4.1 auch an ungewöhnlichem Ort (über Verweise gefunden) |
| Feldfunktionen, Links, Vorlagenpfad | teilweise: erkannte Namen und Benutzerordner |
| Literaturangaben (Quellen-Autoren in `customXml`) | teilweise: nur erkannte Namen (**offen**) |
| Eingebettete Objekte | ja (werden geleert, mit Hinweis) |
| Excel: Zellen, ausgeblendete Blätter, Blattnamen, Kopfzeilen | ja |
| Excel: Pivot-Zwischenspeicher, externe Verknüpfungen | teilweise |
| **Schlusscheck** | durchsucht **alle** Teile der Ausgabedatei nach bestätigten Namen und Namen aus den Dateiangaben, auch in Bildern (Text in UTF-8/UTF-16, entpackte PNG-Textblöcke). Seit 2.4.1 nur Inhalte mit **Nutzertext** (siehe unten) |

### Schlusscheck: was durchsucht wird (seit Version 2.4.1)
Der Schlusscheck sucht nur dort, wo Nutzertext stehen kann. Formatangaben meldet er nicht mehr als Namen. Bisher meldete er z. B. die Rahmenart „thin“ als bestätigten Namen „Thi“.
- **Durchsucht:**
  - aller Text in allen Teilen: Zellen, Absätze, Kommentare, Kopf- und Fußzeilen, Fußnoten, Textfelder, Diagramme, Dateieigenschaften, SharePoint-Felder;
  - dazu Felder mit Nutzertext: Bildbeschreibungen und -titel, Objekt- und Bildnamen, Blattnamen, definierte Namen, Tabellen- und Spaltennamen, Autoren, Kürzel und Benutzerkennungen;
  - Feldfunktionen, Inhaltssteuerelemente (Titel, Tag, Auswahlliste), Formularfelder, Textmarken, Link-Ziele und -Hinweise, Gültigkeitsregeln, Filterwerte und bedingte Formatierung „Text enthält“;
  - Pivot-Felder und -Werte, Verbindungen und verknüpfte Dateien (mit Pfaden), Namen eigener Formatvorlagen, Text in Anführungszeichen im Zahlenformat, Verweisziele und Teilnamen;
  - bei Binärteilen der Text in UTF-8 und UTF-16.
  - **Seit 2.11.2:** In PNG und JPEG sucht er kurze Namen (bis 4 Buchstaben, z. B. „Li“, „Jan“) nicht mehr in den reinen Bilddaten (PNG: IDAT, JPEG: die Daten nach dem Bildanfang SOS). Dort entstehen zufällige Buchstabenfolgen, die wie ein kurzer Name aussehen (gemessen: 91 Zufallstreffer in einer Testdatei mit zehn Bildern). Lesbarer Text in den Bildangaben (PNG-Textfelder, EXIF, XMP, Kommentare) und Alt-Texte werden weiter mit allen Namen geprüft, Namen ab 5 Buchstaben weiter in allen Bytes. Die Ausgabedatei ändert sich dadurch nicht.
- **Nicht durchsucht** (Formatangaben):
  - Rahmenart, Ausrichtung, Farbe, Schriftart, Sprache, Maße, Stilverweise;
  - Name eingebauter Formatvorlagen;
  - Funktionsnamen in Formeln (Zeichenketten und Blattverweise werden durchsucht) und Steuercodes der Excel-Kopfzeile (der Text wird durchsucht);
  - Aufbau- und Zufallskennungen, Verweis- und Inhaltstypen.
- **Teile mit unbekanntem Aufbau** werden wie bisher vollständig durchsucht, mit allen Werten. Das sind fremde Namensräume, SharePoint- und Zusatzdaten (`customXml`) und Teile, die kein sauberes XML sind.
- Der Beweis steht in `tests/PFADE-REPORT.md`: Ein Prüfname wurde absichtlich in jedes durchsuchte Feld gesetzt (92 Felder, alle gefunden). In 23 Formatfeldern wird er nicht gemeldet.
- **PDF:** nur Textebene; gescannte Seiten fehlen (es wird gewarnt); das Layout geht verloren; schlecht kodierte PDFs liefern unlesbaren Text (es wird gewarnt).
- **Pivot-Tabellen** in Excel: Werte im Zwischenspeicher werden ersetzt; bitte nach dem Öffnen aktualisieren und prüfen.
- **Dateigröße:** Grenze 20 MB, Warnhinweis ab 5 MB. Gemessen am Desktop (Chromium, headless): 1 MB Text ≈ 3 s Analyse + 3 s Export (≈ 80 MB Arbeitsspeicher); 10 MB Text ≈ 50 s + 30 s (≈ 560 MB); Excel mit 20 000 Zeilen ≈ 8 s + 17 s (≈ 260 MB).
  **Realistische Grenze für das iPhone (ungeprüft, geschätzt): bis etwa 2–5 MB Text bzw. ca. 20 000 Excel-Zeilen.** Darüber kann der Safari-Tab sehr langsam werden oder abstürzen.

## Browser

| Browser | Status |
|---|---|
| Chromium/Chrome (Desktop) | **geprüft** (automatische Tests, headless) |
| Chromium mit 390, 1280 und 1920 px Breite | **geprüft** (kein waagrechtes Scrollen, Knöpfe mindestens 44 px, Antippen, Markieren, Tasten J/N) |
| Edge und Chrome unter Windows (Firmen-PC, `file://`) | Version 1.0 laut Easy **am PC geprüft**; Versionen 1.1 bis 2.6.1 **durch Code ungeprüft** |
| Microsoft Word / Excel: Öffnen der bereinigten Datei ohne Reparatur-Meldung | **durch Code ungeprüft** (auch die unsichtbare Kennung, seit 2.1). Geprüft: LibreOffice öffnet alle Ausgaben, alle XML-Teile sind wohlgeformt, keine Verweise ins Leere |
| Firefox (Desktop) | **durch Code ungeprüft** (Firefox ließ sich in der Testumgebung nicht starten; Befund zu Version 2.4.1 siehe PR) |
| Safari (macOS) | **ungeprüft** |
| Safari auf dem iPhone | **ungeprüft**. Code ist auf Safari ≥ 15 ausgelegt (keine Lookbehind-Regex, keine neueren Sprachfunktionen). |

**iPhone-Hinweis (ungeprüft):** Öffnet man `index.html` aus der Dateien-App, zeigt iOS oft nur eine **Vorschau ohne JavaScript**. Das Tool funktioniert dann nicht.
Die Datei muss in einem Browser geöffnet werden (z. B. über „Teilen → in Safari öffnen“, falls angeboten, oder über eine App, die lokale HTML-Dateien im Browser öffnet).

---

## Version und Prüfsumme

Version **3.6.0**, Stand 2026-12-25 (steht auch im Fußbereich des Tools).

SHA-256 der `index.html` dieser Version:

```
d910565d6bf1df8f412477458d25226e7c53ce83a5e3104b72823fe6fa7c1306
```

Seit 2.9.0 ist die Datei rund 8 MB groß (vorher 3,7 MB): Sie enthält die gepackte Wortliste für „Diese Wörter bleiben stehen“. Seit 2.12.0 kommt die eingebettete Schrift Inter dazu (rund 0,3 MB, zusammen 8,3 MB bzw. 8,75 Millionen Bytes), seit 2.13.0 die Zusatzliste Namen (rund 0,3 MB, zusammen 8,6 MB bzw. 9,05 Millionen Bytes).

**Version 3.6.0 „Platzhalter, die zur Person passen“:** Bestätigst du in der Sammelfrage „Sturm“ als Name, wird „Frau Wiebke Sturm“ zu „Frau Vorname A Nachname A“ statt „Frau Nachname A Name B“, im Modus „Person A“ zu „Frau Person A“. „Mara“ und „Maras Mutter“ bekommen denselben Buchstaben. „Wiebke Sturm“ zählt damit als eine Person statt zwei. Ein einzeln stehendes „Sturm“ oder „Wiebke“ bleibt eine eigene Person. Ersetzt wird genau dasselbe wie in 3.5.0; Schlüsseldateien aus 3.5.0 gelten weiter.

**Version 3.5.0 „Nachnamen, die auch Wörter sind“:** Nachnamen wie Sturm, Hammer oder Kurz kommen auch ohne Vornamen in die Sammelfrage, wenn sie ohne Artikel an einer Namensstelle stehen; hinter einem Vornamen auch Frühling, Sonntag, Freitag, Freund und 64 weitere. Von selbst wird nichts zusätzlich ersetzt. Alles, was 3.4.0 ersetzt oder fragt, bleibt.

**Version 3.4.0 „Sichere Richtung“:** Familie und Eheleute, Zeilenwechsel zwischen Vor- und Nachname, Geburtsdatum im Text und Spalte „Geburtstag“ (nur Datumszellen) werden ersetzt oder gefragt; ein Hinweis erscheint bei Texten mit kaum Großbuchstaben oder ohne Ersetzung; eine Schlüsseldatei mit anderer Kennung sperrt den Rückbau ganz. Alles, was 3.3.0 ersetzt oder fragt, bleibt.

**Version 3.3.0 ändert nur die Oberfläche:** „Prüfen“ passt bei 1366×768 in das Fenster (breitere Fragekarte, mehr Zeilen in der Namensliste, „Weiter zum Speichern“ immer sichtbar), der Rückbau zeigt eine falsche Schlüsseldatei rot und oben und braucht ohne Punkte keinen Zwischenklick, und die Texte sagen überall „Schlüsseldatei“ und „Stelle“. Erkennung, Ausgabedateien, Schlüsseldatei und alle Sperren sind wie in 3.2.0.

Seit 2.12.0 sieht das Tool anders aus (ruhiges Glas in Grau und Anthrazit, Schrift Inter). Nur das Aussehen ist neu: Texte, Abläufe, Erkennung, Platzhalter, Schlüsseldatei und Ausgabedateien sind wie in 2.11.2.

3.0.0 folgt auf 2.15.2; die neue Nummer fasst die Schritte seit 2.12 zusammen (neue Optik, Zusatzliste Namen, Namensliste), das Dateiformat ist unverändert.

Hinweis: Bei Version 2.6.1 stand hier versehentlich ein veralteter Wert (d411bf2f…). Die `index.html` von 2.6.1 hat die Prüfsumme f5b29a3d6cd1127b23a7226fbd44d155471d705c0dc961a6cf8853a983f18cc9.

Eine Datei kann ihre eigene Prüfsumme nicht enthalten, deshalb steht sie nur hier und im PR-Text. Prüfen unter Windows: `certutil -hashfile index.html SHA256`.

## Datenschutz und Offline-Nachweis

- **Content-Security-Policy** in der Datei: `default-src 'none'`, `connect-src 'none'`, `img-src blob:` (seit 2.2, nur für die Bild-Vorschauen aus dem Arbeitsspeicher; vorher `'none'`), `font-src data:` (seit 2.12.0, nur für die Schrift Inter, die in der Datei selbst steckt; `data:` löst keine Verbindung aus; vorher `'none'`), `worker-src 'none'`, `form-action 'none'`. Skript und Stil sind nur über ihren SHA-256-Hash erlaubt (kein `unsafe-inline`, kein `unsafe-eval`).
- **Netzwerksperre im Code:** `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `Worker`, `sendBeacon`, `window.open` u. a. werden beim Start unbrauchbar gemacht.
- Keine externen Skripte, Schriften, Bilder oder Links. Alle Bibliotheken und die Schrift Inter sind eingebettet.
- Keine Telemetrie, kein Protokollieren von Inhalten. Browser-Speicher nur mit Schalter (Standard aus).
- **Zur Code-Suche:** In der gebauten `index.html` kommen die Wörter `fetch(`, `XMLHttpRequest`, `new Worker` und `new Function` vor. Sie stammen **ausschließlich aus der eingebetteten Bibliothek pdf.js**, wo sie zum Nachladen von PDFs aus dem Netz dienen. Das Tool nutzt diese Wege nicht (PDF-Daten werden direkt übergeben, Worker im Haupt-Thread). Sie sind durch CSP und Netzwerksperre zusätzlich blockiert, was in den Tests zur Laufzeit geprüft wird. `http://…`-Texte in der Datei sind XML-Namensräume (z. B. `http://schemas.openxmlformats.org/…`) und Lizenzhinweise, keine Verbindungen.

---

## Lizenzen

### Eingebettete Bibliotheken (in `index.html`)
| Paket | Version | Lizenz | Zweck |
|---|---|---|---|
| [jszip](https://www.npmjs.com/package/jszip) | 3.10.1 | MIT **oder** GPL-3.0 (hier genutzt: **MIT**) | ZIP lesen/schreiben (.docx/.xlsx) |
| – darin enthalten: pako, lie, setimmediate | (in JSZip gebündelt) | MIT bzw. MIT AND Zlib | Kompression, Promise-Hilfen |
| [pdfjs-dist](https://www.npmjs.com/package/pdfjs-dist) (Legacy-Build) | 5.4.624 | Apache-2.0 | PDF-Textebene lesen (enthält core-js, MIT) |
| pdfjs-dist `cmaps` (Adobe CMaps) | 5.4.624 | BSD-3-Clause (Adobe, siehe `node_modules/pdfjs-dist/cmaps/LICENSE`) | Schriftzuordnungen für asiatische PDFs |
| [@fontsource-variable/inter](https://www.npmjs.com/package/@fontsource-variable/inter) | 5.3.2 | SIL OFL 1.1 (© The Inter Project Authors) | Schrift **Inter** der Oberfläche (seit 2.12.0; nur zwei Schrift-Dateien, latin und latin-ext). Lizenztext: `INTER-LIZENZ.md` |

Lizenztexte der Bibliotheken bleiben im eingebetteten Code erhalten (esbuild `legalComments`).
Bewusst **nicht** verwendet: SheetJS/`xlsx` (die npm-Version 0.18.5 ist veraltet und hat bekannte Sicherheitslücken; neuere Versionen gibt es nicht auf npm). Excel wird stattdessen direkt über JSZip und XML gelesen.

### Nur zum Bauen (nicht in `index.html` als Code)
| Paket | Version | Lizenz | Zweck |
|---|---|---|---|
| [esbuild](https://www.npmjs.com/package/esbuild) | 0.28.1 | MIT | Bündeln |
| [@faker-js/faker](https://www.npmjs.com/package/@faker-js/faker) | 10.6.0 | MIT | **Quelle der Namenslisten** (nur die Daten werden übernommen, kein Faker-Code) |
| [all-the-german-words](https://www.npmjs.com/package/all-the-german-words) | 1.1.0 | MIT (Urheber laut Paket: CreativeCouple, zeke; das Paket hat keine eigene Lizenzdatei) | **Wortliste** für „Diese Wörter bleiben stehen“ (seit 2.9.0; nur die Daten aus `woerter.json`, gepackt als Datenblock in `index.html`, kein Code; installiert mit `--ignore-scripts`); seit 2.13.1 beim Bau auch für die Einstufung der Zusatzliste Namen. Quelle, Version, Lizenztext: `WORTLISTE-LIZENZ.md` |
| [@zxcvbn-ts/language-de](https://www.npmjs.com/package/@zxcvbn-ts/language-de) | 4.1.2 | Paket MIT; Wortliste laut Paket aus OpenSubtitles 2024 über OPUS, Lizenz ODC-BY | **Häufige deutsche Wörter** (nur die Datendatei `src/commonWords.json`, 21 998 Wörter, kein Code): sortiert beim Bau Wörter aus der Zusatzliste Namen aus (seit 2.13.0). **Nicht in `index.html` enthalten** |

Alle Pakete stammen aus der offiziellen npm-Registry, mit festen Versionen (`package.json`, `package-lock.json`).
Absichtlich keine ganz frischen Releases (jszip 3.10.2 und pdfjs-dist 6.x waren zum Zeitpunkt erst wenige Tage bis Wochen alt).

### Namenslisten
| Quelle | Lizenz | Inhalt |
|---|---|---|
| @faker-js/faker 10.6.0, Ordner `locale` | MIT (© Faker-Mitwirkende) | Vor- und Nachnamen u. a. aus: Deutsch (DE/AT/CH), Englisch (US/GB/IE/AU/ZA/IN), Türkisch, Polnisch, Tschechisch, Slowakisch, Kroatisch, Serbisch, Slowenisch, Ungarisch, Rumänisch, Russisch/Ukrainisch/Mazedonisch (kyrillisch, plus deutsche und englische Umschrift), Spanisch, Portugiesisch, Italienisch, Französisch, Niederländisch, Skandinavisch, Finnisch, Lettisch, Vietnamesisch, Indonesisch, Nigeria (Englisch, Yoruba), Ghana, Senegal, Südafrika (Zulu, Afrikaans), Arabisch/Persisch/Urdu/Hebräisch/Griechisch/Armenisch/Georgisch/Kurdisch (Originalschrift) |
| `src/data/names-extra.txt` | **selbst erstellt** für dieses Projekt | Ergänzungen, für die es keine saubere Paketquelle gab: arabische und persische Namen in **lateinischer Umschrift**, chinesische (Pinyin), japanische und koreanische Namen, ältere deutsche Vornamen, zusätzliche türkische, polnische, russische (Umschrift), südslawische, ungarische, rumänische, spanische, portugiesische, italienische, französische, vietnamesische, indische, nigerianische (Igbo, Yoruba, Hausa), ghanaische, ostafrikanische und westafrikanische Namen. Aus allgemeinem Wissen zusammengestellt, ohne Anspruch auf Vollständigkeit. |
| `src/data/common-words.txt` | **selbst erstellt** | Allerweltswörter, die auch Namen sind („Rose“, „Winter“, „Koch“ …) → mehrdeutig |
| `src/data/stopwords.txt` | **selbst erstellt** | Funktionswörter, die nie Namen sind |
| `src/data/gnd-nachnamen.txt`, `src/data/gnd-vornamen.txt` | **CC0 1.0**, Gemeinsame Normdatei (GND) der Deutschen Nationalbibliothek, https://sparql.dnb.de/ | Zusatzliste Namen (seit 2.13.0): 41 079 Nachnamen und 12 749 Vornamen mit mindestens 20 Einträgen, einmal abgerufen am 2026-12-23. Abfragen und Prüfsummen: `src/data/GND-QUELLE.md` |

**Offen gemeldet:** Für arabische Namen in lateinischer Schrift sowie für chinesische, japanische und koreanische Namen in Umschrift habe ich **keine saubere, frei lizenzierte Paketquelle** gefunden. Diese Listen sind selbst erstellt und deshalb kleiner.

---

## Für Entwickler

Vor jeder Fertig-Meldung prüft ein unabhängiger Zweitblick, der **Guardian** (`.claude/agents/anonymisierer-guardian.md`, Regeln in `CLAUDE.md`), ob ein Bau Namen durchrutschen lässt oder den Rückbau bricht.

```
npm ci                       # feste Versionen aus package-lock.json
npm run test:all             # alle Testläufe gleichzeitig (so viele wie Rechenkerne; --jobs N), Ergebnis → tests/STAND.md
npm run test:quick -- nachbarn massstab   # nur die genannten Testläufe (Namen siehe tests/run-all.mjs)
npm run build                # erzeugt index.html (Namenslisten, Wortliste, CMaps, Bündel, Schrift, CSP-Hashes)
node tests/restwoerter-test.mjs  # „Diese Wörter bleiben stehen“ (Testlauf restwoerter) → tests/RESTWOERTER-REPORT.md
node tests/restwoerter-messung.mjs <index.html von main>  # Listenlängen, Fehlerrate, Größe, Zeiten → tests/RESTWOERTER-MESSUNGEN.md
node tests/make-fixtures.mjs # erfundene Testdokumente (braucht LibreOffice für PDF/DOC/XLS)
node tests/make-kurse.mjs    # Kurs-Tabelle und Risiko-Test für „Anrede allein“ (erfunden)
node tests/make-meta.mjs     # Testdokumente mit versteckten Angaben (Eigenschaften, SharePoint, Bild-Metadaten; erfunden)
node tests/meta-proof.mjs    # Beweis: alle Teile der Ausgabe ohne Testnamen, Bildpunkte gleich, Schlusscheck-Falle → tests/META-REPORT.md
node tests/ui-flow.mjs       # geführte Bedienung: Durchläufe, Sperren, Fragekarte, Zurück/Weiter, Breiten → tests/UI-REPORT.md
node tests/run-tests.mjs     # End-to-End-Tests in Chromium → tests/REPORT.md
node tests/roundtrip.mjs     # Rückbau: Kreislauf-Beweis und Fallen → tests/ROUNDTRIP-REPORT.md
node tests/regression.mjs <alte-index.html>  # alle Testdokumente, alle Modi byte-gleich zur Referenz (Ausnahmen einzeln mit Grund: Kennung; Dokumente mit Bildbeschreibungen)?
node tests/make-einrichtung.mjs  # Einrichtungs-Testdokumente: Word/Excel/TXT/CSV (erfunden)
node tests/einrichtung-test.mjs <index.html-2.2> [index.html-voriger-Stand]  # Einrichtungen: Fälle, Vorrang, Art-Wechsel, Merkliste, Rückwärts-Prüfung → tests/EINRICHTUNG-REPORT.md
node tests/make-endungen.mjs     # Endungs-Testdokumente (Word/TXT/CSV, Gegenprobe; erfunden)
node tests/endungen-test.mjs <index.html-2.3.0>  # Endungsprüfung vorher/nachher, Gegenprobe, Kreislauf → tests/ENDUNGEN-REPORT.md
node tests/make-bilder.mjs   # Bilder-Testdokumente: Word/Excel mit Bildern in Text, Kopfzeile, Tabelle, Name nur im Alt-Text/Titel, EMF, verknüpft, SVG (erfunden)
node tests/bilder-test.mjs <index.html-2.1>  # Bilder: Liste, Kacheln, Sperre, Bildbeschreibungen, Kreislauf, Breiten → tests/BILDER-REPORT.md
node tests/make-kennung.mjs  # Vertausch-Testpaar: gleiche Vorlage, andere (erfundene) Personen, vier Formate
node tests/kennung-test.mjs <index.html-2.0>  # Kennung: Vertausch, Veraltet, Umbenennen, Alt-Schlüssel, LibreOffice, Zufall → tests/KENNUNG-REPORT.md
node tests/korpus-test.mjs [--zellen] [--src <alter src-Ordner>]  # Messkorpus (seit 2.4.0): Fehltreffer und echte Namen je Wort, Vergleich mit tests/korpus/erwartung.json → tests/KORPUS-REPORT.md
node build/fetch-gnd.mjs <Ordner außerhalb>  # NICHT Teil des Builds: einmaliger Abruf der Zusatzliste Namen (GND) → src/data/gnd-*.txt, GND-QUELLE.md
node tests/korpus2-test.mjs <src-Ordner 2.12.1> [--update]  # Zweiter Messkorpus und Zusatzliste Namen (seit 2.13.0) → tests/KORPUS2-REPORT.md
node tests/korpus3-test.mjs <src-Ordner 2.12.1> <src-Ordner 2.13.0> [--update]  # Dritter Messkorpus, Einstufungen und Regeln C1 bis C4 (seit 2.13.1) → tests/KORPUS3-REPORT.md
node tests/einstufung-test.mjs <src-Ordner 2.13.0>  # Jeder Unterschied zu 2.13.0 begründet, Länge der Sammelfrage, Rückbau (seit 2.13.1) → tests/EINSTUFUNG-REPORT.md
node tests/korpus4-test.mjs <src-Ordner 2.12.1> <src-Ordner 2.13.0> <src-Ordner 2.13.1> [--update]  # Vierter Messkorpus: stille Namen, Beispiele aus den Guardian-Hinweisen (seit 2.13.2) → tests/KORPUS4-REPORT.md
node tests/korpus5-test.mjs <src-Ordner 2.14.0> [--update]  # Fünfter Messkorpus, Namen-Prüfbank, Alltagstext ohne Namen, zurückgeholte Namen (seit 2.15.0) → tests/KORPUS5-REPORT.md, tests/ZURUECKGEHOLT-REPORT.md
node tests/doppel-test.mjs <src-Ordner 2.15.0> <index.html-2.15.0>  # Doppelnamen mit Ausnahme bei einem Teil, ohne Ausnahmen gleich wie 2.15.0, Klickfolgen, Rückbau (seit 2.15.1) → tests/DOPPEL-REPORT.md
node tests/stellen-test.mjs <src-Ordner 2.15.1> <index.html-2.15.1>  # Sammelfrage wieder offen, wenn eine Stelle dazukommt; geht nicht ohne Grund auf; zufällige Klickfolgen (seit 2.15.2) → tests/STELLEN-REPORT.md
node tests/neu-test.mjs <src-Ordner 2.15.2> <index.html-2.15.2>  # Sammelfrage zeigt, welche Stelle neu ist: Hinweis, Marke, Klickziel, lange Liste, zufällige Klickfolgen (seit 3.0.0) → tests/NEU-REPORT.md
node tests/nachname-test.mjs <src-Ordner 3.0.0> <index.html-3.0.0>  # Nachname hinter einem Vornamen: Prüfbank, Einzelfälle, Testtexte gegen 3.0.0, Oberfläche und Rückbau (seit 3.1.0) → tests/NACHNAME-REPORT.md
node tests/mitersetzt-test.mjs <src-Ordner 3.1.0> <index.html-3.1.0>  # Mit ersetzte Wörter: Erkennung wie 3.1.0, Sperre (Anrede, Rolle …), Proberechnung nachgerechnet, Oberfläche und Rückbau (seit 3.2.0) → tests/MITERSETZT-REPORT.md
node tests/richtung-test.mjs <src-3.3.0> <index.html-3.3.0>  # Sichere Richtung: nur dazu, Fälle, Kosten, Oberfläche (seit 3.4.0) → tests/RICHTUNG-REPORT.md
node tests/wortnamen-test.mjs <src-3.4.0> <index.html-3.4.0>  # Nachnamen, die auch Wörter sind: nur dazu, Fälle, Kosten, Oberfläche (seit 3.5.0) → tests/WORTNAMEN-REPORT.md
node tests/benennung-test.mjs <src-3.5.0> <index.html-3.5.0>  # Platzhalter, die zur Person passen: nur die Benennung, Fälle, Zufallstexte, Rückbau, Oberfläche (seit 3.6.0) → tests/BENENNUNG-REPORT.md
node tests/oberflaeche-test.mjs <index.html-3.2.0>  # Oberfläche: Prüfen bei 1366×768, Rückbau, Texte, ganzer Satz; Ausgabe und Schlüsseldatei wie 3.2.0 (seit 3.3.0) → tests/OBERFLAECHE-REPORT.md
node tests/vorversion-test.mjs <src-Ordner 2.14.0>  # nichts schwächer als 2.14.0, Länge der Sammelfrage, Rückbau (seit 2.13.2) → tests/VORVERSION-REPORT.md
node tests/schwaecher-test.mjs <src-Ordner 2.12.1>  # nichts schwächer als die Vorversion, Einrichtungen und Fragen gleich → tests/SCHWAECHER-REPORT.md
node tests/wortliste-test.mjs <src-Ordner 2.3.4>  # Wortliste „mehrdeutig“ und Wochentag vor Uhrzeit: Einzelprüfungen, Zusammenspiel → tests/WORTLISTE-REPORT.md
node tests/make-pfade.mjs    # Teile an ungewöhnlicher Stelle (seit 2.4.1): Excel/Word, üblich/ungewöhnlich/Hauptteil, Phase-0-Datei, Gegenprobe (erfunden) → tests/fixtures-pfade/
node tests/pfade-test.mjs <index.html-2.4.0>  # Namen je Teil vorher/nachher, Kreislauf, Gegenprobe, Sicherheitsbeweis Schlusscheck, Doppellauf → tests/PFADE-REPORT.md
node tests/make-bedienung.mjs  # Testdokumente zu Easys Befunden (seit 2.5.0): Winter/Rosen, Montag, Do 13:30, GROSS-Form eines übernommenen Namens, ausgeblendetes Blatt, Bilder → tests/fixtures-bedienung/
node tests/make-spalten.mjs   # Testdokumente 2.6.0: Brief/Liste/Protokoll aus der Diagnose, Tabellenfälle in Excel/CSV/Word, Zeilenende-Risiken → tests/fixtures-spalten/
node tests/spalten-test.mjs [--alt <index.html-2.5.0>]  # Namensspalten, Spalte von Hand, Anrede in der Nachbarzelle, Zeilenende, „von“, Ziel-Test → tests/SPALTEN-REPORT.md
node tests/make-anzeige.mjs   # Testdokumente 2.6.1: Fragen auf mehreren Excel-Blättern, breite Tabelle, langer Text, Falle „Rose/Rosen“ → tests/fixtures-anzeige/
node tests/anzeige-test.mjs   # Anzeige beim Prüfen: drei Zustände, Rollen, Vorige/Nächste Frage, Antwort ändern = wie direkt geantwortet, Einstellungen/Listen, Rückbau → tests/ANZEIGE-REPORT.md
node tests/klicks-test.mjs <index.html-2.14.0>  # Namensliste (seit 2.14.0): Klicks vorher/nachher, gleiche Stellen/Antworten/Ausgabe/Schlüssel, Bedienung der Liste, Rückbau in beide Richtungen → tests/KLICKS-REPORT.md
node tests/bedienung-test.mjs <index.html-2.4.1>  # Fragen und Speichern vorher/nachher, Beweis D.5, ohne Bedienung byte-gleich, Sperren, Eigene Namen, 1366×768 → tests/BEDIENUNG-REPORT.md
node tests/massstab-test.mjs <index.html-2.7.0> [index.html-2.8.0]  # Maßstab: was 2.7.0 ersetzt, ersetzt auch diese Version (sechs Abläufe, auch „Unsichere“ aus und Liste); zweiter Maßstab gegen 2.8.0 → tests/MASSSTAB-REPORT.md
node tests/nachbarn-test.mjs <index.html-2.7.0> [index.html-2.8.0]  # Ziel-Test 2.8.1 „Person neben Einrichtung“: Soll/gemessen je Format und Modus, Bedienwege, Rückbau → tests/NACHBARN-REPORT.md
```

**Messkorpus (seit 2.4.0):** `tests/korpus/korpus-quelle.mjs` enthält rund 3000 Wörter erfundener Alltagstexte (Kursbeschreibungen, Elternbrief, Protokoll, Einladung, Tabelle, Liste …). Jeder echte Personenname ist dort mit ⟦…⟧ gekennzeichnet. `tests/korpus-test.mjs` zählt je Wort: Fehltreffer (sicher / unsicher an / unsicher aus), echte Namen (ersetzt / nur als Frage / ganz übersehen), Fragen und Schlusscheck-Meldungen. Jede Änderung an der Erkennung muss dieselben Zahlen liefern wie `tests/korpus/erwartung.json`, oder die Abweichung wird gezeigt (Erwartung nur nach bewusster Änderung mit `--update` neu schreiben).

Aufbau: `src/core` (Erkennung, Muster, Namenslisten-Zugriff, `reversible.js` = Modus rückbaufähig und Schlüsseldatei, `restore.js` = Rückbau), `src/formats` (TXT/CSV/DOCX/XLSX/PDF, `parts.js` = Teile über Beziehungen und Inhaltstypen finden, `meta.js` = versteckte Angaben: Dateieigenschaften, SharePoint-Felder, Bild-Metadaten, `images.js` = Bilderliste und Bildbeschreibungen), `src/ui` (Oberfläche mit den Bildschirmen Start/Datei/Prüfen/Speichern und Rückbau, Netzwerksperre, Vorlage, Stil), `build/` (Build-Skripte), `tests/` (Testdaten, Tests, Bericht).
