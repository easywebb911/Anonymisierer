// Version 3.2.0 „Normale Wörter hinter einem Vornamen nicht mehr still ersetzen“ („Jonas Zeugnis ist gut.“).
// 1. Einzelfälle; 2. alle Vornamen, jeder fünfte Nachname der Listen, jedes Wort der neuen Listen; 3. Namensspalten, „Eigene Namen“
// 4. alle Testtexte gegen 3.1.0: jede nicht mehr ersetzte Stelle einzeln (ausnahme-woerter.mjs); Länge der Sammelfrage
// 5. Oberfläche: TXT, Word-Tabelle, Excel: Frage, „Name“, gespeicherte Datei, Rückbau (auch mit 3.1.0)
// „Unsichere Treffer“ an und aus. Alles erfunden.
// Aufruf: node tests/woerter-test.mjs <Ordner src von 3.1.0> <index-3.1.0.html>   (Ergebnis: tests/WOERTER-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { fold } from '../src/core/fold.js';
import { testDocs } from './testtexte.mjs';
import { gleichBisAusnahme } from './ausnahme-woerter.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, columnsAsBefore } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/woerter-test.mjs <src 3.1.0> <index-3.1.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'woerter');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), lex: await m('core/lexicon.js'), names: await m('generated/names.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Normale Wörter hinter einem Vornamen (Version 3.2.0 gegen 3.1.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');
const unitsOf = (t) => t.split('\n').map((text) => ({ text }));
function run(v, units, on, { exc = [], off = [], mode = 'person' } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.exceptions = exc;
  const r = v.d.analyze(units, st);
  for (const h of r.hits) if (off.includes(r.fullText.slice(h.s, h.e))) h.on = false; // Umschalten ohne neue Rechnung
  return { r, rest: v.rw.restWords(units, r, exc, known), own: r.hits.filter((h) => !h.on).map((h) => r.fullText.slice(h.s, h.e)), rep: r.hits.filter((h) => h.on).map((h) => r.fullText.slice(h.s, h.e)) };
}

// ---------- 1. Einzelfälle ----------
out.push('## Einzelfälle', '');
const CASES = [ // [Text, ersetzt, Sammelfrage]
  ['Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag.', 'Jonas', ''], ['Maras Leistungen in Mathematik haben sich verbessert.', 'Maras', ''],
  ['Am Montag hat Lena Geburtstag und Tim Fieber.', 'Lena,Tim', 'Fieber'], ['Hat Jonas Hunger? Heute hat Lena Deutsch.', 'Jonas Hunger,Lena', 'Deutsch'],
  ['Heute hat Lena Mathe, Tim Dienst und Mila Pause.', 'Lena,Tim,Mila', 'Mathe,Dienst,Pause'], ['Vor der Arbeit hatte Lena Angst, Tim keine Lust.', 'Lena,Tim', 'Angst'],
  ['Die Lehrerin gab Tim Hausaufgaben und Lena Hilfe.', 'Tim,Lena', ''], ['Helle Kleidung hilft. Anna Kleidung liegt hier.', 'Helle,Anna', ''],
  // Anrede davor, Namenszusatz, Initiale, bekannte und unbekannte Nachnamen: wie bisher
  ['Frau Anna Besuch kommt.', 'Anna Besuch', ''], ['Lena Knopf fehlt.', 'Lena', 'Knopf'], ['Mila Petersen und Tim Okonkwo', 'Mila Petersen,Tim Okonkwo', ''],
  ['Frau Carla Knopf, Herr Tim Pelz und Anna Bohne kommen.', 'Carla Knopf,Tim Pelz,Anna', 'Bohne'], ['Carla Siegel und Anna Katz kommen.', 'Carla Siegel,Anna Katz', ''], ['Heute war Lena von Zeugnis da.', 'Lena von Zeugnis', ''],
  ['Frau Anna Lena Knopf kommt.', 'Anna Lena Knopf', ''],
  // Guardian-Lauf 2 und Entscheidung Easy: Namens-Umfeld wie 3.1.0, neue Regel nur im Fließtext
  ['Lena Knopf Petersen ist krank. Knopf fehlt.', 'Lena Knopf Petersen,Knopf', ''], ['Heute ist Lena Knopf Petersen krank. Knopf fehlt.', 'Lena Knopf Petersen,Knopf', ''],
  ['Frau Anna Maria Pinsel kommt.', 'Anna Maria Pinsel', ''], ['Frau Dr. Anna Maria Besuch kommt.', 'Anna Maria Besuch', ''], ['Herr Hans Peter Steuermann kommt.', 'Hans Peter Steuermann', ''],
  ['Schülerin Anna Pinsel fehlt.', 'Anna Pinsel', ''], ['Die Klassenlehrerin Anna Pinsel fehlt.', 'Anna Pinsel', ''], ['Mutter: Anna Pinsel kommt', 'Anna Pinsel', ''], ['Liebe Anna Pinsel,', 'Anna Pinsel', ''],
  ['Hallo Anna Pinsel, wie geht es?', 'Anna Pinsel', ''], ['Sehr geehrte Anna Pinsel,', 'Anna Pinsel', ''], ['Heute kam Anna Pinsel, geb. Okonkwo.', 'Anna Pinsel,Okonkwo', ''], ['Anwesend: Lena Pinsel, Tim Knopf', 'Lena Pinsel,Tim Knopf', ''], ['Lena Pinsel', 'Lena Pinsel', ''],
  ['Heute fehlt Lena Pinsel.', 'Lena', 'Pinsel'], ['Lena Knopf fehlt. Knopfs Heft ist da. KNOPF kommt.', 'Lena', 'Knopf,Knopfs'], ['Lena Unterlagen vom Wolf. WOLF fehlt.', 'Lena', 'Wolf'],
  // seltene Wörter und Namen aus der Quelle der häufigen Wörter
  ...['Obama', 'Houdini', 'Balboa', 'Ahlbeck', 'Stalin', 'Beethoven', 'Hitler', 'Shakespeare', 'Bauchweh', 'Muttertag'].map((x) => [`Heute fehlt Lena ${x}.`, 'Lena', x]),
  ...['Kaltenthal', 'Pastewka', 'Gravenberg'].map((x) => [`Heute fehlt Lena ${x}.`, `Lena ${x}`, '']),
  // Wörter, die bis 3.1.0 im selben Namen dahinter hingen: nur Namen werden gefragt
  ['Dabei stellte Tim Fragen zu den Ritterrüstungen.', 'Tim', 'Ritterrüstungen'], ['Heute macht Tim Aufgaben zur Bruchrechnung.', 'Tim', 'Bruchrechnung'], ['Dabei stellte Tim Fragen zum Zeugnis.', 'Tim', ''],
  // Guardian-Lauf 1, Fund 1 bis 3: zwei Leerzeichen, schmales Leerzeichen, häufige Wörter ab 250 Datensätzen, Genitiv
  ['Heute kam Lena  Knopf zu spät. Tim  Houdini fehlt.', 'Lena,Tim', 'Knopf,Houdini'], ['Lena\u202fKnopf fehlt.', 'Lena', 'Knopf'], ['Lena  Zeugnis ist gut.', 'Lena', ''],
  ['Heute hat Mila Hilfe von Siegel bekommen.', 'Mila', 'Siegel'], ['Lena Unterlagen zu Hohenlohe', 'Lena', 'Hohenlohe'], ['Heute hat Anna Hilfe von Sturms Bruder bekommen.', 'Anna', 'Sturms'], ['Heute hat Lena Hilfe von Ahlbecks Bruder bekommen.', 'Lena', 'Ahlbecks'],
  ['Heute hat Lena Pause zu Kaltenthal gesagt.', 'Lena', 'Pause,Kaltenthal'], ['Heute hat Lena Hilfe vom Eichendorff bekommen.', 'Lena', 'Eichendorff'], ['Dann gab Tim Fragen von der Beckenbach ab.', 'Tim', 'Beckenbach'],
  ['Heute ist Lena Wildes Jacke weg. Hier liegt Tim Tölles Heft.', 'Lena,Tim', 'Wildes,Tölles'],
  ['WIEBKE ZEUGNIS, WIEBKE KNOPF', 'WIEBKE,WIEBKE', ''], ['WIEBKE KNOPF fehlt.', 'WIEBKE', 'KNOPF'],
];
for (const on of [true, false]) for (const [t, rep, askW] of CASES) {
  const n = run(neu, unitsOf(t), on);
  check(`„${t}“ (${sw(on)}): ersetzt ${rep}; Sammelfrage ${askW || '–'}`, n.rep.join() === rep && n.rest.map((w) => w.word).join() === askW, `${n.rep.join()} / ${n.rest.map((w) => w.word).join()}`);
}
for (const [t, opt, askW] of [['Lena Knopf fehlt.', { off: ['Lena'] }, ''], ['Lena Knopf fehlt.', { exc: ['Knopf'] }, ''], ['Heute hat Lena Hilfe vom Eichendorff.', { exc: ['Eichendorff'] }, '']]) for (const on of [true, false]) {
  const n = run(neu, unitsOf(t), on, opt); check(`„${t}“, ${opt.off ? opt.off + ' ausgeschaltet' : 'Ausnahme ' + opt.exc} (${sw(on)}): keine Frage`, !n.rest.length, n.rest.map((w) => w.word).join());
}

// ---------- 2. Alle Vornamen und alle Nachnamen ----------
out.push('', '## Alle Namen der Listen', '');
const cap = (k) => k.split('-').map((x) => x && x[0].toUpperCase() + x.slice(1)).join('-');
for (const on of [true, false]) {
  const FN = neu.names.FIRST.split('|').filter((k) => !neu.lex.isAmbiguous(k) && !/[^a-z-]/.test(k)); const lost = []; const still = [];
  for (const k of FN) { const u = unitsOf(`Heute kam ${cap(k)} Zeugnis an.`); const got = (v) => run(v, u, on).r.hits.some((h) => h.on && h.s <= 10 && h.e > 10); if (got(alt) && !got(neu)) lost.push(k); }
  check(`${FN.length} Vornamen vor „Zeugnis“ (${sw(on)}): keiner verliert seine Ersetzung (auch „Li“, „Bo“, „Yu“)`, FN.length > 15000 && !lost.length, lost.slice(0, 9).join());
  // Nachnamen hinter dem Vornamen und hinter einem häufigen Wort: nie still, wenn 3.1.0 ersetzte
  const LN = [...neu.names.LAST.split('|'), ...neu.names.GND_LAST.split('|'), ...neu.names.GND_ASK.split('|'), ...neu.names.AMBIGUOUS.split('|')].filter((k, i) => i % 5 === 0 && /^[a-z]{3,}$/.test(k)); let c = 0;
  for (const k of LN) for (const s of [`Heute fehlt Lena ${cap(k)}.`, `Heute hat Lena Pause vom ${cap(k)} gesagt.`, `Mila Leistungen von ${cap(k)}`, `Lena Zeugnis ${cap(k)} fehlt.`]) {
    const st = (v) => { const r = run(v, unitsOf(s), on); return r.rep.some((h) => h.includes(cap(k))) ? 2 : r.rest.some((w) => w.word === cap(k)) || r.own.some((h) => h.includes(cap(k))) ? 1 : 0; };
    c++; if (st(alt) === 2 && !st(neu)) still.push(s);
  }
  check(`${c} Sätze mit Nachnamen (${sw(on)}): keiner wird still, den 3.1.0 ersetzt`, c > 39000 && !still.length, still.slice(0, 5).join(' | '));
}
{
  // Guardian-Lauf 1: alle Nachnamen der GND-Quelle und die Wörter mit Frage (jeder siebte), auch im Genitiv und mit zwei Leerzeichen.
  // Nie still, wenn 3.1.0 ersetzt; ausgenommen nur Formen, die selbst ein häufiges Wort ohne Frage und ohne -s kein Name sind („Volkes“)
  const up = (s) => s.replace(/(^|[-' ])\p{L}/gu, (x) => x.toUpperCase());
  const src = fs.readFileSync(path.join(here, '../src/data/gnd-nachnamen.txt'), 'utf8').split('\n').map((l) => l.split('\t')[0]).filter((x) => /^\p{Lu}/u.test(x) && [...x].length > 2);
  const list = [...new Set([...src, ...neu.names.COMMON_ASK.split('|').map(up), ...neu.names.GND_AFTER.split('|').map(up)])].filter((_, i) => i % 7 === 0);
  const F = [(w) => `Heute hat Lena Hilfe von ${w} bekommen.`, (w) => `Heute hat Lena Hilfe von ${w}s Bruder bekommen.`, (w) => `Heute fehlt Lena  ${w}.`, (w) => `Heute hat Lena Pause vom  ${w} gesagt.`];
  for (const on of [true, false]) F.forEach((f, i) => {
    let c = 0; const st = [];
    for (const w of list) {
      const t = f(w); const s = t.indexOf(w); const e = s + w.length; const at = (x) => x.r.hits.filter((h) => h.s < e && h.e > s);
      if (!at(run(alt, unitsOf(t), on)).some((h) => h.on)) continue;
      c++; const n = run(neu, unitsOf(t), on);
      if (!at(n).length && !n.rest.some((y) => y.first.s < e && y.first.e > s)) st.push(w);
    }
    const okStill = ['Ip-Adresse', ...(i === 1 ? ['Kleine', 'Schwarze', 'Volke'] : [])];
    check(`„${f('X')}“ (${sw(on)}): ${c} Namen, die 3.1.0 ersetzt, keiner still (außer gewöhnlichen Wörtern: ${okStill.join(', ')})`, c > 5000 && st.every((w) => okStill.includes(w)), st.slice(0, 20).join(', '));
  });
}
{
  // Guardian-Lauf 2: alle Wörter der Liste im Namens-Umfeld und zweite Stelle desselben Worts – 0 still, was 3.1.0 ersetzt
  const A = neu.names.COMMON_NONAME.split('|').map((k) => k.replace(/(^|[-' ])\p{L}/gu, (x) => x.toUpperCase()));
  for (const on of [true, false]) for (const p of ['Frau Anna Maria X kommt.', 'Lena X Petersen ist krank. Der Ball gehört X.', 'Mutter: Anna X']) {
    let c = 0; const st = [];
    for (const w of A) {
      const t = p.replaceAll('X', w); const s = t.lastIndexOf(w); const e = s + w.length; const at = (r) => r.r.hits.some((h) => h.on && h.s < e && h.e > s);
      if (!at(run(alt, unitsOf(t), on))) continue;
      c++; if (!at(run(neu, unitsOf(t), on))) st.push(w);
    }
    check(`„${p}“ (${sw(on)}), alle ${A.length} Wörter: ${c} ersetzt 3.1.0, alle auch jetzt ersetzt`, c > 16000 && !st.length, st.slice(0, 20).join(', '));
  }
}
{
  // Drei Gruppen bleiben wie in 3.1.0: ohne das -s am Ende ein bekannter Name („Lena Mars“ wie „Mar“) oder namensförmig („Schimanski“) – ersetzt; Titel und Rollen („Lena Pastor“) –
  // still; Wörter, die die Wortliste des Tools nicht kennt oder die Genitiv eines mehrdeutigen Namens sind („Waldes“) – gefragt
  const A = neu.names.COMMON_NONAME.split('|').filter((k) => !/[^a-z]/.test(k)); const K = new Set(neu.names.COMMON_ASK.split('|'));
  const isName = (k) => neu.lex.inLists(k) || neu.lex.inGnd(k);
  for (const on of [true, false]) {
    const wrong = []; const same = []; const role = []; const plus = [];
    for (const k of A) {
      const w = cap(k); const u = unitsOf(`Heute fehlt Lena ${w}.`); const n = run(neu, u, on); const a = run(alt, u, on);
      const st = (x) => (x.rep.some((h) => h.includes(w)) ? 'ersetzt' : x.rest.some((y) => y.word === w) ? 'gefragt' : 'still'); const now = st(n);
      if (now === (K.has(k) ? 'gefragt' : 'still')) continue;
      if (now === 'ersetzt' && st(a) === 'ersetzt' && (neu.lex.isShaped(k) || (/s$/.test(k) && isName(k.replace(/s$/, ''))))) same.push(w);
      else if (now === 'still' && st(a) === 'still' && neu.lex.isTitle(k)) role.push(w);
      else if (now === 'gefragt' && (!known(w) || neu.lex.inGndAsk(k.replace(/e?s$/, '')) || neu.lex.isAmbiguous(k.replace(/e?s$/, '')) || neu.lex.inAskAfter(k.replace(/e?s$/, '')))) plus.push(w); else wrong.push(`${w} ${st(a)}→${now}`);
    }
    if (on) out.push(`Ersetzt wie bisher, weil ohne „s“ ein bekannter Name oder namensförmig (${same.length}): ${same.join(', ')}`, '', `Still wie bisher, weil Titel oder Rolle (${role.length}): ${role.join(', ')}`, '', `Zusätzlich gefragt (${plus.length}): ${plus.join(', ')}`, '');
    check(`${A.length} Wörter der neuen Listen hinter „Lena“ (${sw(on)}): COMMON_ASK gefragt, die anderen still, bis auf die drei genannten Gruppen (88, 25, 1)`, !wrong.length && `${same.length},${role.length},${plus.length}` === '88,25,1', `${same.length},${role.length},${plus.length}; ${wrong.length}: ${wrong.slice(0, 60).join(', ')}`);
  }
}

// ---------- 3. Namensspalten und eigene Namen: unverändert ----------
out.push('', '## Namensspalten und „Eigene Namen“', '');
for (const on of [true, false]) {
  const rows = [['Name', 'Vorname', 'Nachname', 'Bemerkung'], ['Lena Zeugnis', 'Lena', 'Zeugnis', '–'], ['Tim Fieber', 'Tim', 'Fieber', '–'], ['Knopf, Anna', 'Anna', 'Knopf', '–']];
  const units = rows.flatMap((r, ri) => r.map((text, c) => ({ text, tcells: [{ t: 'csv', r: ri, c }] })));
  const a = run(alt, units, on); const n = run(neu, units, on); const s = (x) => JSON.stringify([x.r.hits.map((h) => [h.s, h.e, h.type, h.on, h.cert, h.entity]), x.rest.map((w) => w.word)]);
  check(`Tabelle mit Spalten Name, Vorname, Nachname (${sw(on)}): „Zeugnis“, „Fieber“, „Knopf“ ersetzt, genau wie 3.1.0`, s(a) === s(n) && ['Lena Zeugnis', 'Tim Fieber', 'Zeugnis', 'Fieber', 'Knopf'].every((w) => n.rep.includes(w)), n.rep.join('|'));
  const own = (v) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.manualTerms = ['Zeugnis', 'Knopf']; const u = unitsOf('Lena Zeugnis und Tim Knopf fehlen. Das Zeugnis liegt hier.'); const r = v.d.analyze(u, st); return neu.d.tokenize(r.fullText).filter((tk) => tk.word && r.hits.some((h) => h.on && h.s < tk.e && h.e > tk.s)).map((tk) => tk.t).join(); };
  check(`„Eigene Namen“ Zeugnis und Knopf (${sw(on)}): an allen Stellen ersetzt, wie 3.1.0`, own(alt) === own(neu) && own(neu) === 'Lena,Zeugnis,Tim,Knopf,Zeugnis', own(neu));
}

// ---------- 4. Testtexte ----------
out.push('', '## Testtexte gegen 3.1.0: jede Stelle, die nicht mehr ersetzt wird', '');
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, unitsOf(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['alltag', unitsOf(ALLTAG)], ['alltag-vornamen', unitsOf(ALLTAG_VORNAMEN)]);
const seen = new Map();
for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
  const bad = []; let c = 0;
  for (const [name, u] of docs) for (const exc of [[], ['Müller', 'Binder']]) {
    const a = run(alt, u, on, { mode, exc }); const n = run(neu, u, on, { mode, exc });
    const g = gleichBisAusnahme(a.r, n.r, a.rest, n.rest, known); if (!g.ok) bad.push(`${name}: ${g.why}`);
    if (!exc.length) for (const x of g.allowed) { c++; seen.set(`${name}: „${x.satz}“ – „${x.word}“ (${x.how}${x.ask ? ', gefragt' : ''})`, 1); }
  }
  check(`${docs.length} Texte, ohne und mit Ausnahmen: nur die erlaubten Abweichungen, 25 Stellen (${sw(on)}, ${mode})`, !bad.length && c === 25, `${c}; ${bad.slice(0, 5).join('; ')}`);
}
out.push('', ...[...seen.keys()].map((x) => `- ${x}`), '', '| Text | Wörter | „Unsichere Treffer“ | Sammelfrage 3.1.0 | jetzt | neu |', '|---|---|---|---|---|---|');
for (const [name, t] of [['Alltagstext ohne Namen', ALLTAG], ['Alltagstext mit Vornamen', ALLTAG_VORNAMEN]]) for (const on of [true, false]) {
  const n = neu.d.tokenize(t).filter((x) => x.word).length;
  const a = run(alt, unitsOf(t), on).rest; const b = run(neu, unitsOf(t), on).rest; const had = new Set(a.map((w) => w.key));
  const p = b.filter((w) => !had.has(w.key)).map((w) => w.word);
  out.push(`| ${name} | ${n} | ${sw(on)} | ${a.length} | ${b.length} | ${p.join(', ') || '–'} |`);
  check(`${name} (${sw(on)}): höchstens 8 neue Wörter je 600 Wörter`, p.length * 600 / n <= 8, p.join(', '));
}

// ---------- 5. Oberfläche ----------
out.push('', '## Oberfläche (Chromium)', '');
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = [];
async function newPage(html = HTML) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + path.resolve(html));
  return { page, ctx };
}
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const zip = async (files) => { const z = new JSZip(); for (const [n, c] of Object.entries(files)) z.file(n, X + c); return z.generateAsync({ type: 'nodebuffer' }); };
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PREL = '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
const CT = '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>';
const LINES = ['Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag.', 'Lena Knopf fehlt.'];
const p = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`;
const docx = (body) => zip({
  '[Content_Types].xml': `${CT}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
  'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`,
});
const FILES = {
  'txt.txt': LINES.join('\n') + '\n',
  'zelle.docx': await docx(`${p('Plan')}<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="4000"/><w:gridCol w:w="4000"/></w:tblGrid>${LINES.map((l, i) => `<w:tr><w:tc><w:tcPr/>${p(String(i + 1))}</w:tc><w:tc><w:tcPr/>${p(l)}</w:tc></w:tr>`).join('')}</w:tbl>${p('Ende')}`),
  'blatt.xlsx': await zip({
    '[Content_Types].xml': `${CT}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets><sheet name="Plan" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${PREL}<Relationship Id="r1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${LINES.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>${l}</t></is></c></row>`).join('')}</sheetData></worksheet>`,
  }),
};
for (const [n, c] of Object.entries(FILES)) fs.writeFileSync(path.join(outDir, n), c);
async function open(file, on, mode, html = HTML) {
  const { page, ctx } = await newPage(html);
  await startAnon(page, mode);
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  if (!on) await page.uncheck('#opt-unsureOn');
  await loadIn(page, file);
  if ((await page.evaluate(() => window.__anon.app.screen)) !== 'a2') await goTo(page, 'a2');
  // Tabellen: Spalten „wie bisher“ (sonst ersetzt die Spalten-Behandlung die ganze Zelle, die neue Regel ist dann ohne Belang)
  await columnsAsBefore(page);
  if (await page.isVisible('#col-ok').catch(() => false)) await page.click('#col-ok');
  return { page, ctx };
}
const showRest = (page) => page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); if (!q) return ''; A.showQ(q.id); return q.words.map((w) => w.word).join(','); });
const textOf = (page) => page.evaluate(() => window.__anon.app.doc.units.map((u) => u.text).join('\n'));
const allText = async (f) => { if (/\.(txt|csv)$/.test(f)) return fs.readFileSync(f, 'utf8'); const z = await JSZip.loadAsync(fs.readFileSync(f)); return (await Promise.all(Object.values(z.files).filter((e) => !e.dir).map((e) => e.async('string')))).join('\n'); };
const cases = [];
for (const on of [true, false]) for (const file of Object.keys(FILES)) for (const mode of ['person', 'reversible']) cases.push(async (chk) => {
  const ext = file.split('.').pop(); const src = path.join(outDir, file); const label = `${file}, ${mode === 'person' ? 'Person A' : 'rückbaufähig'}, ${sw(on)}`;
  const base = path.join(outDir, `${file.replace('.', '-')}-${mode}-${sw(on)}`);
  const { page, ctx } = await open(src, on, mode);
  const orig = await textOf(page);
  const q = await showRest(page);
  chk(`${label}: Sammelfrage ist genau „Knopf“`, q === 'Knopf', q);
  await page.click('#rest-list li[data-key="knopf"] button[data-act="name"]');
  const after = await showRest(page);
  await ackAll(page);
  if (mode === 'reversible') await (await saveKey(page)).saveAs(base + '.json');
  await (await exportWithAck(page, ext)).dl.saveAs(`${base}.${ext}`);
  await ctx.close();
  const t = await allText(`${base}.${ext}`);
  chk(`… „Name“ ersetzt es: gespeicherte Datei ohne „Knopf“, „Jonas“ und „Lena“, beide „Zeugnis“ da (${label})`, !after.split(',').includes('Knopf') && !/Knopf|Jonas|Lena/i.test(t) && t.split('Zeugnis').length === 3 && t.includes('fehlt.'), after);
  if (mode !== 'reversible') return;
  for (const [n, html] of [['3.2.0', HTML], ['3.1.0', OLD_HTML]]) {
    const b = await newPage(html);
    await b.page.click('#go-restore');
    await b.page.setInputFiles('#rb-file', `${base}.${ext}`);
    await b.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
    await b.page.setInputFiles('#rb-key', base + '.json');
    await b.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
    await b.page.click('#rb-btn-check');
    await rbConfirm(b.page, true);
    await b.page.click('#r2-next');
    const dl = b.page.waitForEvent('download');
    await b.page.click('#rb-btn-save');
    const back = `${base}-zurueck-${n}.${ext}`;
    await (await dl).saveAs(back);
    await b.ctx.close();
    const c = await newPage(); await startAnon(c.page); await loadIn(c.page, back); const got = await textOf(c.page); await c.ctx.close();
    chk(`… Rückbau in ${n === '3.1.0' ? n : 'dieser Version'} genau wie das Original (${label})`, got === orig, got);
  }
});
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'WOERTER-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
