// Version 3.2.0 „mit ersetzte Wörter“ (freiwillige Anzeige unter der Fragekarte).
// 1. Erkennung und Listen wie 3.1.0 (Dateien byte-gleich, alle Testtexte)
// 2. Feste Liste (Prüfsumme)
// 3. Sperre: Anrede, Titel, Rolle, „Familie“ … irgendwo im Dokument (Reihenprüfung)
// 4. Proberechnung: jedes angebotene Wort auf allen Texten mit der Erkennung von 3.1.0 nachgerechnet (eigene Rechnung, nicht die des
//    Tools): Mit dem Wort unter „Ausnahmen“ werden genau die gezeigten Stellen frei, sonst nichts; keine Frage fällt weg
// 5. Oberfläche: ohne Klick wie 3.1.0; Klick = Eintrag unter „Ausnahmen“; nur für diese Datei; keine Pflicht; Zurücknehmen; Word, Excel
// Aufruf: node tests/mitersetzt-test.mjs <src 3.1.0> <index-3.1.0.html>   (Ergebnis: tests/MITERSETZT-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { testDocs } from './testtexte.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, savePoints, rbNext } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/mitersetzt-test.mjs <src 3.1.0> <index-3.1.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const SRC = path.join(here, '../src');
const outDir = path.join(here, 'out', 'mitersetzt');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), names: await m('generated/names.js'), fold: (await m('core/fold.js')).fold }; };
const alt = await load(OLD); const neu = await load(SRC);
const M = await import('../src/core/mitersetzt.js');
const { fold } = neu;
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(SRC, 'generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Mit ersetzte Wörter (Version 3.2.0 gegen 3.1.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');
const unitsOf = (t) => t.split('\n').map((text) => ({ text }));
const stateOf = (v, on, mode = 'person', exc = []) => { const s = v.d.defaultState(); s.settings.unsureOn = on; s.settings.mode = mode; s.exceptions = exc; return s; };

const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, unitsOf(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['alltag', unitsOf(ALLTAG)], ['alltag-vornamen', unitsOf(ALLTAG_VORNAMEN)]);

// ---------- 1. Erkennung ----------
out.push('## Erkennung wie 3.1.0', '');
// Version 3.4.0: detect.js bekam drei Zusatz-Schritte am Ende (tests/richtung-test.mjs prüft sie und „nur dazu“); ohne sie muss
// die Erkennung auf allen Texten dieselbe sein wie 3.1.0 (unten)
const OHNE = { ohne340: ['familie', 'zeile', 'geburt', 'woerter'], benennung: false }; // 'woerter': Version 3.5.0 (tests/wortnamen-test.mjs); benennung: Version 3.6.0 (tests/benennung-test.mjs)
for (const f of ['fold.js', 'patterns.js', 'restore.js', 'restwoerter.js']) check(`src/core/${f} byte-gleich mit 3.1.0`, fs.readFileSync(path.join(SRC, 'core', f)).equals(fs.readFileSync(path.join(OLD, 'core', f))));
// Version 3.6.0: reversible.js nimmt den Buchstaben je Person (tests/benennung-test.mjs). Ohne den neuen Schritt müssen Platzhalter und Schlüssel dieselben sein wie 3.1.0
const rev = await Promise.all([OLD, SRC].map((d) => import(pathToFileURL(path.join(path.resolve(d), 'core/reversible.js')).href)));
{
  const bad = []; const keyOf = (m, r) => { const k = m.buildRestoreKey(r, { version: 'x', kind: 'txt' }); return JSON.stringify([k.platzhalter, k.personen]); };
  for (const on of [true, false]) for (const [name, u] of docs) { const a = alt.d.analyze(u, stateOf(alt, on, 'reversible')); const b = neu.d.analyze(u, { ...stateOf(neu, on, 'reversible'), ...OHNE }); if (keyOf(rev[0], a) !== keyOf(rev[1], b)) bad.push(name); }
  check(`src/core/reversible.js: auf ${docs.length} Texten ohne die Schritte ab 3.4.0 dieselben Schlüssel wie 3.1.0 (Unsichere Stellen an und aus)`, !bad.length && docs.length > 100, bad.slice(0, 5).join(', '));
}
for (const k of Object.keys(alt.names)) check(`Liste ${k} unverändert`, alt.names[k] === neu.names[k]);
for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
  const bad = [];
  for (const [name, u] of docs) { const a = alt.d.analyze(u, stateOf(alt, on, mode)); const b = neu.d.analyze(u, { ...stateOf(neu, on, mode), ...OHNE }); if (JSON.stringify([a.hits, [...a.entities.keys()], a.gndAsk]) !== JSON.stringify([b.hits, [...b.entities.keys()], b.gndAsk])) bad.push(name); }
  check(`${docs.length} Texte: alle Treffer ohne die Schritte von 3.4.0 gleich (${mode}, Unsichere ${sw(on)})`, !bad.length, bad.slice(0, 5).join(', '));
}
// ---------- 2. Liste ----------
const LISTE = fs.readFileSync(path.join(SRC, 'data/normale-woerter.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
check('feste Liste: genau 13.722 Wörter, Prüfsumme wie genehmigt, so eingebaut', LISTE.length === 13722 && crypto.createHash('sha256').update(LISTE.join('\n')).digest('hex') === '4d12923ddb332bc6f2709e57cfc80649299a11fb6cc7af7352387fd0bea9653a' && neu.names.NORMAL === LISTE.join('|'));

// ---------- Angebot ----------
const asks = (r) => JSON.stringify(r.hits.filter((h) => (h.type === 'person' && h.cert === 'unsicher') || h.auto || h.capsManual).map((h) => [h.key, h.entity]));
function offer(units, on, mode = 'person', more = {}) {
  const state = { ...stateOf(neu, on, mode), ...(more.state || {}) };
  const result = neu.d.analyze(units, state);
  const ctx = { units, state, extra: {}, result, known, asks, hidden: M.hiddenWordSet(more.hidden || []), metaNames: more.meta || [], linkTexts: [] };
  const cands = M.candidateWords(ctx);
  return { cands, list: cands.map((w) => ({ ...w, p: M.probeWord(ctx, w) })) };
}
const offered = (t, on, more) => offer(unitsOf(t), on, 'person', more).list.filter((w) => w.p.ok).map((w) => `${w.word} ${w.p.places.length}`).join(', ');

// ---------- 3. Sperre ----------
out.push('', '## Sperre: Anrede, Titel, Rolle, „Familie“', '');
const TITLES = ['Herr', 'Herrn', 'Hrn.', 'Hr.', 'Frau', 'Fr.', 'Frl.', 'Dr.', 'Prof. Dr.', 'Familie', 'Fam.', 'Geschw.', 'Geschwister', 'Ehepaar', 'Eltern', 'Mutter', 'Vater', 'Oma', 'Bruder', 'Schüler', 'Schülerin', 'Schüler/in',
  'Schüler/-in', 'Schüler*in', 'Schüler:in', 'Schüler_in', 'SchülerIn', 'Schülerinnen', 'Lehrer', 'Lehrerin', 'Lehrer/in', 'Klassenlehrerin', 'Klassenltg.', 'Klassenleitung', 'Schulleiterin', 'Schulsprecherin', 'Jugendwartin', 'Kollege', 'Kollegen', 'Kollege/-in', 'Kollegin', 'Kind',
  'Hausmeister', 'Erzieherin', 'Sozialpädagogin', 'Therapeutin', 'Betreuer', 'Vormund', 'Liebe', 'Lieber', 'Hallo', 'Sehr geehrte', 'Sehr geehrter Herr', 'Liebe Familie', 'Frau und Herr', 'Herr und Frau', 'Frau/Hrn.', 'FRAU', 'FAMILIE', 'frau', 'familie',
  'Nachname:', 'Name:', 'Sie heißt', 'Der Nachname ist', 'ein Kind namens', 'genannt', 'geb.', 'geborene', 'Dipl.-Päd.', 'Sozialpäd.', 'Mitarb.', 'Klassenl.', 'Schw.', 'Ansprechpartnerin heute:', 'Vertretung ab morgen –', 'die Mutter der', 'die Familie des', 'Eltern unserer', 'Tochter der', 'Dr. h. c. mult.', 'Prof. em.', 'Dr. habil.', 'M.A.', 'B. Sc.', 'Unsere neue Lehrerin ist jetzt', 'Klassenleitung seit 2020 ist', 'Lehrerin war früher', 'Als Lehrerin arbeitet hier', 'Lehrerin der 5b,', 'Schülerin (neu)', 'Lehrerin (krank)', 'unsere praktikantin', 'der hausarzt', 'Lehrerin ist seit\nJahren',
  'Unsere Lehrerin ab 1. August ist', 'Die Lehrerin (seit 3. Mai)', 'Klassenleitung\n5a\nab 1. August', 'Lehrerin ab dem 01.08.2025:', 'Lehrerin (geb. 3.4.1980)', 'Schulleitung ab Sept. 2025 ist', 'Die Mutter kam um 8.30 Uhr mit', 'Lehrerin seit Okt. ist', 'Lehrerin ab 1 . August ist', 'Graf', 'Imam', 'Unser Dolmetscher ist jetzt', 'Mein schwager'];
const ROLLEN = `Graf Gräfin Baron Baronin Baroness Freiherr Freifrau Freiin Herzog Herzogin König Königin Prinz Prinzessin Fürst Fürstin Kaiser Kaiserin Lord Lady Sir Ritter Edler Kaplan
Kantor Kantorin Abt Äbtissin Imam Rabbi Rabbiner Rabbinerin Papst Bischof Bischöfin Kardinal Diakon Diakonin Diakonisse Pfarrer Pfarrerin Pastor Pastorin Pater Priester Priesterin Vikar Vikarin
Küster Küsterin Mesner Dekan Dekanin Propst Superintendent Mönch Nonne Prediger Organist Hodscha Seelsorger Seelsorgerin Ministrant Konfirmand Konfirmandin Major Leutnant Oberst General Hauptmann Feldwebel Kommissar
Kommissarin Wachtmeister Polizist Polizistin Soldat Soldatin Richter Richterin Anwalt Anwältin Rechtsanwalt Notar Notarin Schöffe Zeuge Zeugin Kläger Klägerin Beklagter Beklagte Angeklagter Täter Täterin Opfer
Staatsanwalt Förster Försterin Koch Köchin Bäcker Bäckerin Metzger Fahrer Fahrerin Busfahrer Bademeister Hausmeister Handwerker Gärtner Gärtnerin Maler Schreiner Tischler Friseur Friseurin Verkäufer Verkäuferin Kaufmann
Kauffrau Reinigungskraft Putzfrau Putzkraft Techniker Technikerin Ingenieur Ingenieurin Architekt Architektin Programmierer Künstler Künstlerin Musiker Musikerin Autor Autorin Journalist Fotograf Fotografin Schwager Schwägerin Vetter Cousin
Cousine Kusine Onkel Tante Neffe Nichte Enkel Enkelin Enkelkind Schwiegermutter Schwiegervater Schwiegersohn Schwiegertochter Stiefvater Stiefmutter Stiefbruder Halbbruder Halbschwester Pflegemutter Pflegevater Pflegekind Opa Oma Großmutter
Großvater Urgroßmutter Uroma Ehemann Ehefrau Ehegatte Ehegattin Gatte Gattin Partner Partnerin Lebensgefährte Lebensgefährtin Verlobter Verlobte Witwe Witwer Freund Freundin Bub Bube Mädel Mann Frau
Dame Sohn Tochter Bruder Schwester Mutter Vater Schwesterherz Coach Trainer Übungsleiter Bewerber Bewerberin Mieter Mieterin Vermieter Vermieterin Bewohner Bewohnerin Teilnehmer Teilnehmerin Dolmetscher Dolmetscherin Übersetzer
Übersetzerin Hebamme Schulsozialarbeiter Schulsozialarbeiterin Sozialarbeiter Mitarbeiter Mitarbeiterin FSJler FSJlerin BFDler Bufdi Antragsteller Antragstellerin Nachbar Nachbarin Gast Besucher Besucherin Kunde Kundin Klient Klientin Patient Patientin
Mandant Mandantin Betroffener Betroffene Pflegebedürftiger Asylbewerber Flüchtling Schützling Mündel Spieler Spielerin Torwart Kapitän Mitglied Vorsitzender Vorsitzende Vorstand Präsident Präsidentin Direktor Direktorin Rektor Rektorin Konrektor
Konrektorin Geschäftsführer Geschäftsführerin Inhaber Inhaberin Besitzer Besitzerin Bürgermeister Bürgermeisterin Minister Ministerin Senator Senatorin Abgeordneter Abgeordnete Stadtrat Kanzler Kanzlerin Student Studentin Studierende Referendar Referendarin Lehramtsanwärter
Lehramtsanwärterin Anwärter Azubi Lehrling Auszubildender Auszubildende Praktikant Hospitant Hospitantin Doktorand Doktorandin Absolvent Klassenkamerad Klassenkameradin Mitschüler Mitschülerin Banknachbar Sitznachbarin Spielkamerad Kamerad Sportler Sportlerin Austauschschüler Gastschüler
Erstklässler Erstklässlerin Viertklässler Abiturient Abiturientin Streitschlichter Schulbegleiter Schulbegleiterin Integrationshelfer Inklusionshelferin Logopäde Logopädin Psychologe Kinderarzt Hausarzt Zahnärztin Arzt Doktor Professor Professorin Krankenschwester Krankenpfleger Pfleger Pflegerin
Altenpflegerin Sanitäter Apotheker Apothekerin Physiotherapeut Heilpraktiker Orthopäde Psychiater Psychiaterin Chirurg Gutachter Gutachterin Betreuerin Gruppenleiter Babysitter Babysitterin Tagesmutter Tagesvater Kinderfrau Elternvertreter Elternteil Erziehungsberechtigter Erziehungsberechtigte Sorgeberechtigte
Bezugsperson Notfallkontakt Kontaktperson Kontakt Ansprechpartner Ansprechpartnerin Sachbearbeiter Sachbearbeiterin Sekretärin Assistentin Moderator Moderatorin Dozentin Tutorin Mentor Mentorin Pädagogin Kollegin Chef Boss Meister Lotse Lotsin Zivi
Aushilfe Ehrenamtliche Ehrenamtlicher Freiwillige Freiwilliger Beauftragte Beauftragter Bevollmächtigter Bevollmächtigte Unterzeichner Unterzeichnerin Empfänger Empfängerin Absender Verfasser Verfasserin Geschädigter Geschädigte Verletzter Verletzte Verstorbene Verstorbener Erbe Erbin
Feuerwehrmann Feuerwehrfrau Obmann Fachmann Männer Schulkoch Markgraf Landgraf Erzherzog Erzbischof Großonkel Großtante Großneffe Großnichte Großcousin Ex-Mann Co-Trainer`.split(/\s+/);

const LINKS = [' ', ': ', ' – ', ' - ', ', ', ' = ', ' ist ', '\n', '\n\n', '\nLena\n', ' „', ' (', ' A. ', ' von ', '  '];
for (const on of [true, false]) {
  const miss = []; let n = 0;
  for (const t of TITLES) for (const l of LINKS) for (const who of ['Zeugnis', 'Lena Zeugnis', 'Zeugnis-Petersen', 'Tim Zeugnis']) for (const [pre, post] of [['Heute kam Jonas Zeugnis vorbei. Da war ', ' wieder hier.'], ['Heute kam Jonas Zeugnis vorbei.\n', '\nBis bald.']]) {
    n++; const text = pre + t + l + who + post;
    if (offer(unitsOf(text), on).cands.length) miss.push(text.slice(33).replace(/\n/g, '⏎'));
  }
  check(`${n} Texte mit Anrede, Rolle, „Familie“ oder „heißt“ vor dem Wort: nie angeboten (Unsichere ${sw(on)})`, !miss.length, `${miss.length}: ${miss.slice(0, 12).join(' | ')}`);
  const open = []; let m = 0;
  for (const r of ROLLEN) for (const x of [r, r.toLowerCase()]) for (const t of [`Heute kam ${x} Jonas Zeugnis.`, `Der ${x} Jonas Zeugnis kam.`, `Unser ${x} ist jetzt Jonas Zeugnis.`, `Heute kam Jonas Zeugnis. ${x} Zeugnis lacht.`, `Unser ${x} ab 1. August ist Jonas Zeugnis.`]) { m++; if (offer(unitsOf(t), on).cands.length) open.push(t); }
  check(`${ROLLEN.length} Titel, Berufe und Rollen, groß und klein, je 5 Sätze (${m}): nie angeboten (Unsichere ${sw(on)})`, !open.length, `${open.length}: ${open.slice(0, 12).join(' | ')}`);
  const NONE = ['Schulleiterin ist Anna Zeugnis.', 'Mutter – Anna Zeugnis kommt.', 'Mutter = Anna Zeugnis kommt.', 'Mein Name ist Lena Zeugnis.', 'Heute kam Lena Zeugnis Bey.', 'Heute kam Lena Zeugnis. Schreib an lena.zeugnis@beispiel.de', 'Heute kam Lena Zeugnis. Siehe www.zeugnis.de',
    'Heute kam Lena Knopf.', 'Heute kam Lena Hunger.', 'Heute kam Lena Zeugnis. Wir grüßen Frau Müller-Zeugnis.', 'Heute kam Lena Zeugnis. Frau Zeugnisses Tasche ist da.', 'Das Zeugnis ist gut. Jonas auch.'];
  for (const t of NONE) check(`kein Angebot: „${t}“ (${sw(on)})`, offered(t, on) === '', offered(t, on));
  const YES = [['Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag.', 'Zeugnis 2'], ['Heute hat Lena Geburtstag. Lena lacht.', 'Geburtstag 1'], ['Gestern gab es Jonas Zeugnis und Mappe.', 'Zeugnis 1'], ['Heute hat Lena Geburtstag. Lena Hilfe kam.', 'Geburtstag 1, Hilfe 1'], ['Heute kochen wir. Um 8.30 Uhr hat Jonas Zeugnis und Mappe geholt.', 'Zeugnis 1'], ['Frau Müller lacht. Dann hat Jonas Zeugnis und Mappe geholt.', 'Zeugnis 1']];
  for (const [t, w] of YES) check(`Angebot: „${t}“ -> ${w} (${sw(on)})`, offered(t, on) === w, offered(t, on));
  // Probe: ein anderes Wort oder eine Frage würde still
  for (const t of ['Heute kam Jonas Zeugnis. Auch Franzi Zeugnis kam.', 'Heute kam Lena Unterlagen von Öz holen.', 'Lena Pause vom Eichendorff. Eichendorff lacht.']) check(`Probe verhindert das Angebot: „${t}“ (${sw(on)})`, offered(t, on) === '', offered(t, on));
  const T1 = 'Jonas Zeugnis ist gut.';
  check(`Wort steht in Texten, die man nicht sieht: kein Angebot (${sw(on)})`, offered(T1, on, { hidden: ['Titel: Zeugnis_2026'] }) === '' && offered(T1, on, { hidden: ['Zeugnisse'] }) === '');
  check(`Name aus den Dateiangaben, „Eigene Namen“, Einrichtung: kein Angebot (${sw(on)})`, offered(T1, on, { meta: [{ name: 'Lena Zeugnis', kind: 'person', where: 'Autor' }] }) === '' && offered(T1, on, { state: { manualTerms: ['Tim Zeugnis'] } }) === '' && offered(T1, on, { state: { orgTerms: ['Haus Zeugnis'] } }) === '');
}

// ---------- 4. Proberechnung nachgerechnet ----------
out.push('', '## Proberechnung mit der Erkennung von 3.1.0 nachgerechnet', '');
// je Buchstabe: bleibt er in der Ausgabe stehen? (aus den Ersetzungen von 3.1.0)
const visible = (u, r) => { const reps = alt.d.replacementsByUnit(r, u); return u.map((x, i) => { const v = new Array(x.text.length).fill(true); for (const q of reps[i]) for (let k = q.s; k < q.e; k++) v[k] = false; return v; }); };
const leakN = (u, r) => { const reps = alt.d.replacementsByUnit(r, u); const f = alt.d.leakForms(r); return u.map((x, i) => alt.d.findLeaks(f, [{ where: '', text: alt.d.applyReplacements(x.text, reps[i]) }], alt.d.orgLeakPhrases(r)).map((l) => l.word)); };
function prove(units, on, mode, w) {
  const a = alt.d.analyze(units, stateOf(alt, on, mode)); const b = alt.d.analyze(units, stateOf(alt, on, mode, [w.word]));
  const va = visible(units, a); const vb = visible(units, b); const bad = [];
  const shown = new Set(w.p.places.flatMap((p) => Array.from({ length: p.e - p.s }, (_, i) => `${p.unit}:${p.s + i}`)));
  for (const p of w.p.places) if (fold(units[p.unit].text.slice(p.s, p.e)) !== w.key) bad.push('gezeigt ist nicht das Wort');
  units.forEach((u, i) => { for (let k = 0; k < u.text.length; k++) { if (!/[\p{L}\p{N}]/u.test(u.text[k])) continue; const s = shown.has(`${i}:${k}`); if (!va[i][k] && vb[i][k] && !s) bad.push(`frei, aber nicht gezeigt: ${u.text.slice(Math.max(0, k - 5), k + 15)}`); if (s && (va[i][k] || !vb[i][k])) bad.push('gezeigt, aber nicht frei'); if (va[i][k] && !vb[i][k]) bad.push('zusätzlich ersetzt'); } });
  const rest = (r, exc) => JSON.stringify(alt.rw.restWords(units, r, exc, known).map((x) => [x.key, x.where]));
  if (rest(a, []) !== rest(b, [w.word])) bad.push('Sammelfrage anders');
  if (asks(a) !== asks(b)) bad.push('Fragen anders');
  const la = leakN(units, a); const lb = leakN(units, b);
  la.forEach((l, i) => { const m = [...lb[i]]; for (const x of l) { const j = m.indexOf(x); if (j < 0) bad.push(`Schlusscheck verliert ${x}`); else m.splice(j, 1); } });
  return bad;
}
const VOR = ['Jonas', 'Lena', 'Tim', 'Anna Lena', 'Franzi', 'Mia']; const WO = ['Zeugnis', 'Geburtstag', 'Unterlagen', 'Hilfe', 'Bilder', 'Fragen', 'Eltern', 'Texte', 'Unterricht'];
const REST = ['Petersen', 'von Öz', 'und', 'Knopf', 'heute', 'Eichendorff', 'im Winter', 'vom Hof', 'Müller', 'Rose', 'Frau', 'kommt', 'das', 'mit', '.', ',', 'Familie', 'sein', 'Kindergarten Rosenberg', 'Zeugnis-Petersen', 'GEBURTSTAG', 'Hilfes', 'fragen'];
let seed = 320; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const random = Array.from({ length: 1500 }, () => Array.from({ length: 1 + rnd(3) }, () => Array.from({ length: 3 + rnd(8) }, () => [VOR, WO, REST, REST][rnd(4)]).map((l) => l[rnd(l.length)]).join(' ').replace(/ ([.,])/g, '$1')).join(rnd(2) ? '. ' : '\n'));
const series = LISTE.filter((_, i) => i % 23 === 0).map((k) => { const w = k[0].toUpperCase() + k.slice(1); return `Heute hat Lena ${w} dabei. Das ${w} ist da.`; });
for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
  for (const [label, list] of [['Testtexte', docs], ['Zufallssätze', random.map((t, i) => ['Z' + i, unitsOf(t)])], ['Wörter der Liste', series.map((t, i) => ['L' + i, unitsOf(t)])]]) {
    let n = 0; let no = 0; const bad = [];
    for (const [name, u] of list) for (const w of offer(u, on, mode).list) { if (!w.p.ok) { no++; continue; } n++; const b = prove(u, on, mode, w); if (b.length) bad.push(`${name} „${w.word}“: ${b[0]}`); }
    check(`${label} (${list.length}): ${n} angebotene Wörter geben genau die gezeigten Stellen frei, ${no} nicht angeboten (${mode}, Unsichere ${sw(on)})`, !bad.length && n > (label === 'Testtexte' ? 5 : 100), `${bad.length}: ${bad.slice(0, 4).join(' | ')}`);
  }
}

// ---------- 5. Oberfläche ----------
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = []; let seq = 0;
async function newPage(html = HTML) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + path.resolve(html));
  return { page, ctx };
}
const ZO = { date: new Date(Date.UTC(2026, 0, 1, 12)), createFolders: false };
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const zip = async (files) => { const z = new JSZip(); for (const [n, c] of Object.entries(files)) z.file(n, X + c, ZO); return z.generateAsync({ type: 'nodebuffer' }); };
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PREL = '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
const CT = '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>';
async function makeFile(kind, lines, { title = '', field = '', sheet = 'Plan' } = {}) {
  const f = path.join(outDir, `t${++seq}.${kind}`);
  const core = title ? { 'docProps/core.xml': `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title></cp:coreProperties>` } : {};
  const rels = (t) => `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="${t}"/>${title ? '<Relationship Id="r2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' : ''}</Relationships>`;
  if (kind === 'txt') fs.writeFileSync(f, lines.join('\n') + '\n');
  if (kind === 'csv') fs.writeFileSync(f, lines.join('\n') + '\n');
  if (kind === 'docx') fs.writeFileSync(f, await zip({ ...core,
    '[Content_Types].xml': `${CT}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    '_rels/.rels': rels('word/document.xml'),
    'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${lines.map((l) => `<w:p><w:r><w:t xml:space="preserve">${l}</w:t></w:r></w:p>`).join('')}${field ? `<w:p><w:r><w:instrText xml:space="preserve">${field}</w:instrText></w:r></w:p>` : ''}</w:body></w:document>` }));
  if (kind === 'xlsx') fs.writeFileSync(f, await zip({ ...core,
    '[Content_Types].xml': `${CT}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    '_rels/.rels': rels('xl/workbook.xml'),
    'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets><sheet name="${sheet}" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${PREL}<Relationship Id="r1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${lines.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>${l}</t></is></c></row>`).join('')}</sheetData></worksheet>` }));
  return f;
}
async function toA2(page) {
  if ((await page.evaluate(() => window.__anon.app.screen)) !== 'a2') await goTo(page, 'a2');
  if (await page.isVisible('#col-ok').catch(() => false)) await page.click('#col-ok');
}
async function open(kind, lines, on, { mode = 'person', html = HTML, exc = [], file = {} } = {}) {
  const { page, ctx } = await newPage(html);
  await startAnon(page, mode);
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  if (!on) await page.uncheck('#opt-unsureOn');
  for (const e of exc) await typeIn(page, '#exc-input', e);
  await loadIn(page, await makeFile(kind, lines, file));
  await toA2(page);
  return { page, ctx };
}
async function typeIn(page, id, w) {
  await page.evaluate((q) => { const d = document.querySelector(q).closest('details'); if (d) d.open = true; }, id);
  await page.fill(id, w); await page.press(id, 'Enter');
}
async function settings(page) { await goTo(page, 'a1'); if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); }
const box = (page) => page.evaluate(() => { const b = document.querySelector('#mitbox'); return b && !b.hidden ? b.innerText.replace(/\s+/g, ' ').trim() : ''; });
const ready = (page) => page.waitForFunction(() => !document.querySelector('#mit-busy'));
const unfold = async (page) => { if ((await page.getAttribute('#mit-open', 'aria-expanded')) !== 'true') await page.click('#mit-open'); await ready(page); };
const free = async (page, key) => { await unfold(page); await page.click(`.mitrow[data-key="${key}"] button`); await ready(page); };
const back = async (page, key) => { await page.click(`.mitfree li[data-key="${key}"] button`); await ready(page); };
const state = (page) => page.evaluate(() => { const A = window.__anon; const a = A.app; return JSON.stringify([a.result.hits.map((x) => [x.key, x.type, x.on, x.label, x.entity]), A.questions().map((q) => [q.id, A.answerOf(q)]), document.querySelector('#docview').innerText, document.querySelector('#a2-info').textContent, document.querySelector('#summary').textContent]); });
const card = (page) => page.evaluate(() => document.querySelector('#qcard').innerText);
const textOut = (page) => page.evaluate(async () => (await window.__anon.buildOutput('txt')).text);
const L1 = ['Jonas Zeugnis ist gut.', 'Das Zeugnis kommt am Freitag.', 'Heute hat Lena Geburtstag.', 'Lena lacht.', 'Heute kam Tannhofen.'];
const cases = [];
for (const on of [true, false]) {
  const s = `(Unsichere ${sw(on)})`;
  for (const mode of ['person', 'reversible', 'name']) cases.push(async (chk) => {
    const n = await open('txt', L1, on, { mode }); const a = await open('txt', L1, on, { mode, html: OLD_HTML });
    chk(`ohne Klick: Treffer, Fragen, Prüfansicht, Fragekarte und Ausgabe wie 3.1.0, ${mode} ${s}`, (await state(n.page)) === (await state(a.page)) && (await card(n.page)) === (await card(a.page)) && (await textOut(n.page)) === (await textOut(a.page)));
    chk(`Zeile zugeklappt, ${mode} ${s}`, (await box(n.page)) === '2 normale Wörter wurden mit ersetzt. Ansehen (freiwillig)', await box(n.page));
    await unfold(n.page);
    chk(`Aufklappen allein ändert nichts, ${mode} ${s}`, (await state(n.page)) === (await state(a.page)) && (await textOut(n.page)) === (await textOut(a.page)));
    const b = await box(n.page);
    chk(`Wortlaut und alle Stellen, ${mode} ${s}`, b === '2 normale Wörter wurden mit ersetzt. Zuklappen Diese Wörter standen hinter einem Vornamen und wurden deshalb mit ersetzt. Ist ein Wort kein Name, kannst du es stehen lassen. Es bleibt dann überall stehen. Das gilt nur für diese Datei. Zeugnis – 2 Stellen Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag. Kein Name, stehen lassen Geburtstag – 1 Stelle Heute hat Lena Geburtstag. Kein Name, stehen lassen', b);
    await free(n.page, 'zeugnis');
    const e = await open('txt', L1, on, { mode, html: OLD_HTML, exc: ['Zeugnis'] });
    chk(`Klick = Eintrag unter „Ausnahmen“ in 3.1.0: Treffer, Fragen, Ansicht, Ausgabe gleich, ${mode} ${s}`, (await state(n.page)) === (await state(e.page)) && (await textOut(n.page)) === (await textOut(e.page)) && /Das Zeugnis kommt/.test(await textOut(n.page)), await textOut(n.page));
    chk(`danach „bleibt stehen“ mit „Doch ersetzen“, ${mode} ${s}`, /^1 normales Wort wurde mit ersetzt\. 1 Wort bleibt stehen\. .*„Zeugnis“ bleibt stehen\. Doch ersetzen$/.test(await box(n.page)), await box(n.page));
    chk(`steht nicht in „Ausnahmen“ und nicht in der Merkliste, ${mode} ${s}`, await n.page.evaluate(() => window.__anon.app.state.exceptions.length === 0 && !document.querySelector('#exc-chips').textContent && !window.__anon.app.addedSinceLoad));
    await back(n.page, 'zeugnis');
    chk(`„Doch ersetzen“: wieder genau wie 3.1.0, ${mode} ${s}`, (await state(n.page)) === (await state(a.page)) && (await textOut(n.page)) === (await textOut(a.page)));
    for (const x of [n, a, e]) await x.ctx.close();
  });
  cases.push(async (chk) => { // keine Pflicht, Speichern, Rückbau, nächstes Dokument
    const { page, ctx } = await open('txt', L1, on, { mode: 'reversible' });
    const info = await page.textContent('#a2-info'); await goTo(page, 'a3'); const pts = (await savePoints(page)).join('|'); await goTo(page, 'a2');
    chk(`keine Frage, kein offener Punkt beim Speichern ${s}`, !/normale|mit ersetzt/.test(info + pts), info + pts);
    await free(page, 'zeugnis'); await free(page, 'geburtstag');
    await ackAll(page); const key = await saveKey(page); const kf = path.join(outDir, `k${++seq}.json`); await key.saveAs(kf);
    const ex = await exportWithAck(page, 'txt'); const of = path.join(outDir, `o${++seq}.txt`); await ex.dl.saveAs(of);
    const o = fs.readFileSync(of, 'utf8');
    chk(`Speichern nach zwei Klicks: Wörter stehen da, Namen nicht, kein Fund im Schlusscheck ${s}`, /Zeugnis ist gut/.test(o) && /Geburtstag\./.test(o) && !/Jonas|Lena/.test(o) && !ex.blocked?.items?.some((i) => /Zeugnis|Geburtstag/.test(i)), o + JSON.stringify(ex.blocked));
    chk(`Schlüsseldatei ohne die Wörter ${s}`, !/Zeugnis|Geburtstag/.test(fs.readFileSync(kf, 'utf8')));
    const r = await newPage(); await r.page.click('#go-restore'); await r.page.setInputFiles('#rb-file', of);
    await r.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
    await r.page.setInputFiles('#rb-key', kf); await r.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
    await r.page.click('#rb-btn-check'); await rbConfirm(r.page); await rbNext(r.page);
    const [rd] = await Promise.all([r.page.waitForEvent('download'), r.page.click('#rb-btn-save')]); const rf = path.join(outDir, `r${++seq}.txt`); await rd.saveAs(rf);
    chk(`Rückbau: Zeichen für Zeichen das Original ${s}`, fs.readFileSync(rf, 'utf8').replace(/^\uFEFF/, '') === L1.join('\n') + '\n', fs.readFileSync(rf, 'utf8'));
    await r.ctx.close();
    // nächstes Dokument in derselben Sitzung
    await goTo(page, 'a1'); await loadIn(page, await makeFile('txt', L1)); await toA2(page);
    chk(`gilt nicht für die nächste Datei ${s}`, (await page.evaluate(() => window.__anon.app.docFree.length)) === 0 && !/Zeugnis|Geburtstag/.test(await textOut(page)) && (await box(page)) === '2 normale Wörter wurden mit ersetzt. Ansehen (freiwillig)', await textOut(page));
    await ctx.close();
  });
  cases.push(async (chk) => { // Merkliste gespeichert: das Wort steht nicht darin
    const { page, ctx } = await open('txt', L1, on); await free(page, 'zeugnis'); await settings(page);
    await page.check('#persist'); const st = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#btn-list-export')]); const f = path.join(outDir, `m${++seq}.json`); await dl.saveAs(f);
    chk(`Merkliste im Browser und als Datei ohne das Wort ${s}`, !/eugnis/.test(st + fs.readFileSync(f, 'utf8')), st);
    await page.uncheck('#persist').catch(() => {});
    // Stand ändert sich: „Eigene Namen“ nimmt die Freigabe zurück
    await page.evaluate(() => window.__anon.addManual('Zeugnis')); await toA2(page);
    chk(`als Name markiert: wieder ersetzt ${s}`, !/Zeugnis/.test(await textOut(page)) && (await page.evaluate(() => window.__anon.app.docFree.length)) === 0);
    await ctx.close();
  });
  cases.push(async (chk) => { // Umschalten von „Unsichere Treffer“ nach dem Klick, eigene Umschaltung, Ausnahme von Hand
    const { page, ctx } = await open('txt', L1, on); await free(page, 'zeugnis');
    await settings(page); await page.setChecked('#opt-unsureOn', !on); await toA2(page);
    const e = await open('txt', L1, !on, { exc: ['Zeugnis'], html: OLD_HTML });
    chk(`„Unsichere Treffer“ danach umgestellt: wie 3.1.0 mit Ausnahme ${s}`, (await textOut(page)) === (await textOut(e.page)));
    await page.click('#docview mark.hit.on >> nth=0'); await page.evaluate(() => window.__anon.runAnalysis());
    chk(`eigene Umschaltung nimmt die Freigabe nicht zurück ${s}`, /^Jonas Zeugnis/.test(await textOut(page)) && (await page.evaluate(() => window.__anon.app.docFree.length)) === 1, await textOut(page));
    await settings(page); await typeIn(page, '#exc-input', 'Zeugnis'); await toA2(page);
    chk(`dasselbe Wort von Hand unter „Ausnahmen“: ein Eintrag, kein falscher Hinweis ${s}`, (await page.evaluate(() => window.__anon.app.docFree.length)) === 0 && !/wieder ersetzt/.test(await box(page)) && /Das Zeugnis/.test(await textOut(page)), await box(page));
    await e.ctx.close(); await ctx.close();
  });
  cases.push(async (chk) => { // Nicht angeboten
    const L = ['Heute kam Jonas Zeugnis.', 'Auch Franzi Zeugnis kam.', 'Heute hat Lena Geburtstag.', 'Heute kam Tim Unterlagen von Öz holen.', 'Heute kam Mia Kuchen holen.', 'Wir grüßen Familie Kuchen.'];
    const { page, ctx } = await open('txt', L, on); await unfold(page); const b = await box(page);
    chk(`„Unterlagen“ (gäbe „von Öz“ frei) genannt, aber nicht angeboten; „Franzi Zeugnis“ und „Familie Kuchen“ gar nicht ${s}`, /Nicht angeboten, weil das Tool sich nicht sicher ist: Unterlagen\./.test(b) && /Geburtstag – 1 Stelle/.test(b) && !/Zeugnis|Kuchen/.test(b), b);
    await ctx.close();
  });
  for (const kind of ['docx', 'xlsx']) cases.push(async (chk) => {
    const L = ['Heute war es schön und Jonas Zeugnis ist gut.', 'Das Zeugnis kommt am Freitag und Lena Geburtstag auch.'];
    const a = await open(kind, L, on); await free(a.page, 'zeugnis');
    const e = await open(kind, L, on, { html: OLD_HTML, exc: ['Zeugnis'] });
    chk(`${kind}: Klick = Ausnahme in 3.1.0 ${s}`, (await textOut(a.page)) === (await textOut(e.page)) && /Das Zeugnis/.test(await textOut(a.page)), await textOut(a.page));
    await a.ctx.close(); await e.ctx.close();
    for (const [what, file] of [['Titel in den Dateiangaben', { title: 'Zeugnis Entwurf' }], ...(kind === 'docx' ? [['Feldfunktion', { field: 'HYPERLINK "datei/Zeugnis.pdf"' }]] : [['Blattname', { sheet: 'Zeugnis' }]])]) {
      const p = await open(kind, L, on, { file }); let b = await box(p.page); if (b) { await unfold(p.page); b = await box(p.page); }
      chk(`${kind}: Wort steht auch in ${what}: nicht angeboten ${s}`, !/Zeugnis – /.test(b), b); await p.ctx.close();
    }
  });
  cases.push(async (chk) => { // Zufällige Klickfolgen: nach jedem Schritt wie 3.1.0 mit denselben Ausnahmen; frei ist nur Gezeigtes
    const { page, ctx } = await open('txt', ALLTAG_VORNAMEN.split('\n'), on);
    const r = await page.evaluate(async (start) => {
      const A = window.__anon; const { app } = A; let sd = start; const rnd = (n) => { sd = (sd * 1103515245 + 12345) % 2147483648; return Math.floor(sd / 65536) % n; };
      const bad = []; let freed = 0; const wait = async () => { for (let i = 0; i < 2000 && document.querySelector('#mit-busy'); i++) await new Promise((q) => setTimeout(q, 2)); };
      const vis = () => { const v = new Uint8Array(app.result.fullText.length).fill(1); for (const h of app.result.hits) if (h.on) v.fill(0, h.s, h.e); return v; };
      document.querySelector('#mit-open').click(); await wait();
      for (let i = 0; i < 24; i++) {
        await wait();
        const bt = [...document.querySelectorAll('#mitbox [data-mit="frei"]')]; const zu = [...document.querySelectorAll('#mitbox [data-mit="zurueck"]')]; const k = rnd(10);
        if (k < 6 && bt.length) {
          const b = bt[rnd(bt.length)]; const li = b.closest('li'); const ctx = [...li.querySelectorAll('.qctx mark')]; const before = vis(); b.click(); const after = vis(); freed++;
          let word = ''; const spots = []; for (let j = 0; j <= before.length; j++) { if (j < before.length && !before[j] && after[j] && /[\p{L}\p{N}]/u.test(app.result.fullText[j])) word += app.result.fullText[j]; else if (word) { spots.push(word); word = ''; } }
          if (spots.join('|') !== ctx.map((m) => m.textContent).join('|')) bad.push(`frei ${spots.join('|')}, gezeigt ${ctx.map((m) => m.textContent).join('|')}`);
        } else if (k < 8 && zu.length) zu[rnd(zu.length)].click();
        else { const q = A.questions().filter((x) => x.kind !== 'rest' && x.kind !== 'meta'); if (q.length) A.answer(q[rnd(q.length)], !!rnd(2)); }
      }
      await wait();
      return { bad, freed, note: app.mit.note };
    }, on ? 7 : 11);
    chk(`zufällige Klicks: frei wird immer genau das Gezeigte (${r.freed} Freigaben) ${s}`, !r.bad.length && r.freed > 5, JSON.stringify(r).slice(0, 400));
    await ctx.close();
  });
}
out.push('', '## Oberfläche (Chromium)', '');
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n').slice(0, 3).join(' ')]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));
out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'MITERSETZT-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
