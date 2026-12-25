// Version 3.4.0 „Sichere Richtung“ gegen 3.3.0
// 1. Nur dazu, nie weg: alle Testtexte und gemischte Zeilen, alle Modi: Was 3.3.0 ersetzt, wird ersetzt; was 3.3.0 fragt, wird
//    gefragt oder ersetzt
// 2. Fälle je Punkt: Familie/Eheleute, Zeilenwechsel, kaum Großbuchstaben, Geburtsdatum, Spalte „Geburtstag“
// 3. Kosten je Punkt in den Alltagstexten (zusätzliche Ersetzungen und Fragen)
// 4. Oberfläche: Hinweise, Rückbau genau wie das Original (auch in 3.3.0), Excel mit Datumszellen, falsche Schlüsseldatei
// Alles mit „Unsichere Stellen“ an und aus. Alles erfunden.
// Aufruf: node tests/richtung-test.mjs <Ordner src von 3.3.0> <index-3.3.0.html>   (Ergebnis: tests/RICHTUNG-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { fewCapitals } from '../src/core/kleinschrift.js';
import { testDocs } from './testtexte.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, rbNext, savePoints, screenOf } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/richtung-test.mjs <src 3.3.0> <index-3.3.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'richtung');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Sichere Richtung (Version 3.4.0 gegen 3.3.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => `Unsichere Stellen ${on ? 'an' : 'aus'}`;
const POINTS = ['familie', 'zeile', 'geburt'];
// TXT (jede Zeile eine Einheit) und EIN Abschnitt (PDF-Seite, Word mit Zeilenumbruch)
const txt = (t) => { const L = t.split('\n'); return L.map((text, i) => ({ text, follows: i > 0, joinNext: i + 1 < L.length, eol: '\n' })); };
const one = (t) => [{ text: t }];
function run(v, units, on, { mode = 'person', exc = [], ohne } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.exceptions = exc; if (ohne) st.ohne340 = ohne;
  const r = v.d.analyze(units, st);
  return { r, rest: v.rw.restWords(units, r, exc, known) };
}
// Was geht verloren? (ersetzt -> muss ersetzt bleiben, gefragt -> gefragt oder ersetzt; Buchstabe für Buchstabe)
function lost(a, b) {
  const bad = []; const onB = b.r.hits.filter((h) => h.on);
  for (const h of a.r.hits) if (!(h.on ? onB : b.r.hits).some((x) => x.s <= h.s && x.e >= h.e)) bad.push(a.r.fullText.slice(h.s, h.e));
  const pl = new Set(b.rest.flatMap((w) => w.places.map((p) => `${p.unit}:${p.s}`)));
  for (const w of a.rest) for (const p of w.places) { const s = b.r.unitStarts[p.unit] + p.s; if (!pl.has(`${p.unit}:${p.s}`) && !onB.some((h) => h.s <= s && h.e >= s + p.e - p.s)) bad.push('Frage ' + w.word); }
  if (JSON.stringify(a.r.orgWeak.map((w) => [w.unit, w.s, w.e])) !== JSON.stringify(b.r.orgWeak.map((w) => [w.unit, w.s, w.e]))) bad.push('Einrichtungs-Hinweis');
  return bad;
}

// ---------- 2. Fälle (zuerst festgelegt, sie dienen auch für 1) ----------
// [Text, ersetzt, Sammelfrage-Wörter]; ⏎ = Zeilenwechsel (als TXT und als ein Abschnitt geprüft)
const F = [
  ['Die Kinder der Familie Sturm fehlen.', 'Sturm', ''], ['Eheleute Baum kamen.', 'Baum', ''], ['Die Eheleute Baum kamen.', 'Baum', ''], ['Das Ehepaar Baum kam.', 'Baum', ''], ['Der Hof der Fam. Sturm', 'Sturm', 'Fam'],
  ['Die Familie Müller-Sturm kam.', 'Müller-Sturm', ''], ['Die Familie von Sturm', 'von Sturm', ''], ['DIE FAMILIE STURM', 'STURM', ''], ['Das Zelt der Familie Sturms Freunde', 'Sturms|Freunde', '', 'nurSturms'],
  ['Der Hof der Familie Hund.', '', 'Hund'], ['Wir wollen der Familie Hilfe anbieten.', '', 'Hilfe'], ['Thema Familie: Berufe', '', ''], ['Die Familie kommt.', '', ''], ['Sie übersetzte für die Familie. Sturm zog auf.', '', ''], ['für die Familie. Später kam sie.', '', ''], ['Familie Sturm fehlt.', 'Sturm', ''],
  ['Die Familie Sturm kam. Der Sturm war stark. Sturm winkt.', 'Sturm|Sturm', '', 'wieFrau'],
];
const Z = [
  ['Frau Wiebke⏎Sturm', 'Wiebke', 'Sturm'], ['Heute kam Frau Wiebke⏎Sturm zu spät.', 'Wiebke', 'Sturm'], ['Frau Dr. Wiebke ⏎ Sturm', 'Wiebke', 'Sturm'], ['Wiebke⏎Sturm', 'Wiebke', 'Sturm'], ['Frau Wiebke⏎von Sturm', 'Wiebke', 'Sturm'],
  ['Frau Wiebke⏎Sturm-Baum', 'Wiebke', 'Sturm,Baum'], ['Frau Wiebke⏎Löffel', 'Wiebke', 'Löffel'], ['Frau Wiebke⏎⏎Sturm', 'Wiebke', ''], ['Frau Wiebke.⏎Sturm', 'Wiebke', ''], ['Frau Wiebke⏎sturm', 'Wiebke', ''], ['Frau Wiebke⏎Der Plan', 'Wiebke', ''],
  ['Lena⏎Protokoll', 'Lena', ''], ['Frau Wiebke⏎Petersen', 'Wiebke|Petersen', ''],
];
const G = [
  ['geb. 03.05.2014', '03.05.2014'], ['geb. am 3. Mai 2012', '3. Mai 2012'], ['Lena, geb. 3.5.14, Klasse 3', 'Lena|3.5.14'], ['geboren am 03.05.2014 in der Stadt', '03.05.2014'], ['Geburtsdatum: 03.05.2014', '03.05.2014'], ['Geb.-Datum 03.05.2014', '03.05.2014'],
  ['Geburtstag: 3. März', '3. März'], ['geb.: 2014-05-03', '2014-05-03'], ['geb. am⏎3. Mai 2012', '3. Mai 2012'], ['geb. 3. 5. 2012', '3. 5. 2012'], ['geb. am 3. Jan. 2012', '3. Jan. 2012'], ['geb. 31.12.2013.', '31.12.2013'],
  ['Treffen am 03.05.2014', ''], ['geb. Mai 2012', 'Mai 2012'], ['geb. am 3. Jan 2012', '3. Jan 2012'], ['Zum Geburtstag Jan Sturm', 'Jan', 'Sturm'], ['geb. am 3. Jan Baum', 'Jan', 'Baum'], ['Geburtstag: Jan, Lena, Tim', 'Jan|Lena|Tim'], ['Geburtstag Jan⏎Sturm', 'Jan', 'Sturm'], ['geb. 45.13.2014', ''], ['Angeb. 03.05.2014', '', 'Angeb'], ['Der Plan 3.5.', ''],
].map(([t, r, q = '']) => [t, r, q]);

// ---------- 1. Nur dazu ----------
out.push('## Nur dazu, nie weg', '');
const docs = (await testDocs()).map(([n, u]) => [n, u]);
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, txt(t.replace(/[⟦⟧]/g, ''))]);
const EVERY = [['alltag', ALLTAG], ['alltag-vornamen', ALLTAG_VORNAMEN]];
for (const [n, t] of EVERY) docs.push([n, txt(t)], [n + ' (ein Abschnitt)', one(t)]);
// gemischte Zeilen: die Fälle mit Sätzen, in denen dieselben Wörter anders vorkommen (Übertragung, Einrichtung, Ausnahme)
const MIX = ['Herr Peter Sturm und Frau Carla Baum', 'Praxis Familie Sturm GmbH', 'Der Sturm war stark, der Baum fiel.', 'Frau Mai kam im Mai.', 'Jan und Lena Sturm', 'Rufen Sie 0123 4567890 an.', '„Haus Sturm“ lädt ein', 'Frau Sturm', 'Müller und Binder', 'Hans Mai, geb. 3. Mai 2012', 'der Familie Zeller Anna', 'STURMS Haus', 'Zum Geburtstag Jan Sturm bitte Kuchen mitbringen.', 'geb. am 3. Jan Baum', 'geb. Mai Baum'];
const JAN = ['Zum Geburtstag Jan Sturm bitte Kuchen mitbringen.\nAnna Huber kommt auch.', 'geb. am 3. Jan Baum', 'geb. am 3. Mai Baum', 'geb. Jan Sturm', 'geb. Jan. Sturm', 'Geburtstag Jan STURM', 'Lena geb. MAI Baum', 'Frau Mai geb. MAI Baum', 'Geburtstag: Jan, Lena, Tim', 'Geburtstag Jan\nSturm bringt Kuchen.', 'Geburtstag am 3. Jan\nSturm kommt', 'geb. am 3. Jan 2012 Baum', 'geb. 3. Mai 2012 Sturm', 'Jan Sturm, geb. 3. Jan 2012', 'Geburtstag: August Baum', 'geb. am 3. August Baum'];
for (const t of JAN) docs.push(['gemischt: ' + t, txt(t)], ['gemischt: ' + t + ' (ein Abschnitt)', one(t)]);
const all = [...F, ...Z, ...G].map((c) => c[0].replace(/⏎/g, '\n'));
all.forEach((t, i) => { for (const k of [0, 5]) { const x = `${MIX[(i + k) % MIX.length]}\n${t}\n${MIX[(i * 7 + k + 3) % MIX.length]}\n${all[(i * 5 + 11) % all.length]}`; docs.push([`gemischt ${i}/${k}`, txt(x)], [`gemischt ${i}/${k} (ein Abschnitt)`, one(x)]); } });
for (const on of [true, false]) for (const mode of ['person', 'name', 'reversible']) {
  const bad = []; let n = 0;
  for (const [name, u] of docs) for (const exc of [[], ['Müller', 'Sturm'], ['Mai'], ['Jan']]) { n++; const l = lost(run(alt, u, on, { mode, exc }), run(neu, u, on, { mode, exc })); if (l.length) bad.push(`${name}: ${l.join(', ')}`); }
  check(`${docs.length} Texte, ohne und mit Ausnahmen (${n} Vergleiche): alles, was 3.3.0 ersetzt oder fragt, bleibt (${mode}, ${sw(on)})`, !bad.length, bad.slice(0, 5).join('; '));
}
for (const on of [true, false]) {
  const bad = docs.filter(([, u]) => JSON.stringify(run(alt, u, on).r.hits) !== JSON.stringify(run(neu, u, on, { ohne: [...POINTS, 'woerter'] }).r.hits)).map(([n]) => n);
  { // „Mai“ und „Jan“ unter „Eigene Namen“
    const m = (v, u) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.manualTerms = ['Mai', 'Jan']; const r = v.d.analyze(u, st); return { r, rest: v.rw.restWords(u, r, [], known) }; };
    const l = docs.map(([n, u]) => [n, lost(m(alt, u), m(neu, u))]).filter((x) => x[1].length); check(`mit „Mai“ und „Jan“ als eigenen Namen bleibt alles (${sw(on)})`, !l.length, l.slice(0, 5).join('; '));
  }
  check(`ohne die drei neuen Schritte genau wie 3.3.0 (${sw(on)})`, !bad.length, bad.slice(0, 5).join(', '));
}

// ---------- 2. Fälle ----------
for (const [title, list] of [['Familie, Eheleute', F], ['Zeilenwechsel zwischen Vor- und Nachname', Z], ['Geburtsdatum im Text', G]]) {
  out.push('', `## ${title}`, '');
  for (const on of [true, false]) for (const [t0, rep, ask, note] of list) {
    if (note === 'wieFrau' && !on) continue; // unten eigens geprüft
    const t = t0.replace(/⏎/g, '\n');
    for (const [kind, units] of t.includes('\n') ? [['TXT', txt(t)], ['ein Abschnitt', one(t)]] : [['TXT', txt(t)]]) {
      const x = run(neu, units, on); const got = x.r.hits.filter((h) => h.on).map((h) => x.r.fullText.slice(h.s, h.e)); const a = x.rest.map((w) => w.word).join();
      const good = note === 'nurSturms' ? got.includes('Sturms') : got.join('|') === rep && a === ask;
      check(`„${t0}“ (${kind}, ${sw(on)}): ersetzt ${rep || '–'}, gefragt ${ask || '–'}`, good, `${got.join('|')} / ${a}`);
    }
  }
}
for (const on of [true, false]) {
  const f = (t) => run(neu, txt(t), on).r.hits.map((h) => `${h.s < 20 ? 0 : 1}${h.on}${h.cert}${h.label}`).join();
  check(`„die Familie Sturm“ wirkt im übrigen Text wie „mit Frau Sturm“ (${sw(on)})`, f('Die Familie Sturm kam. Der Sturm war stark. Sturm winkt.') === f('Mit Frau Sturm kam ich. Der Sturm war stark. Sturm winkt.'));
  check(`Ausnahmen gelten (${sw(on)})`, !run(neu, txt('der Familie Sturm\nFrau Wiebke\nSturm\ngeb. 03.05.2014'), on, { exc: ['Sturm', '03.05.2014'] }).r.hits.some((h) => h.on && h.comps?.some((c) => c.key === 'sturm') || h.type === 'date'));
  const L = run(neu, txt('geb. 03.05.2014\ngeb. 04.06.2015\ngeb. 03.05.2014'), on, { mode: 'reversible' }).r.hits.map((h) => h.label).join();
  check(`rückbaufähig: gleiches Datum gleiche Nummer (${sw(on)})`, L === '[DATUM-1],[DATUM-2],[DATUM-1]', L);
}
out.push('', '## Kaum Großbuchstaben', '');
for (const [t, want] of [['gestern war noch lukas petersen da', true], ['hallo, morgen fehlt lena. sie kommt am montag wieder. Danke', true], ['Gestern war noch Lukas Petersen da.', false], ['ja nein', false], ['', false], ['1a 2b 3c 4d', false], [ALLTAG, false], [ALLTAG_VORNAMEN, false], [ALLTAG.toLowerCase(), true]]) check(`„${t.slice(0, 60)}“: ${want ? 'Hinweis' : 'kein Hinweis'}`, fewCapitals(t.split('\n')) === want);
{ const h = docs.filter(([, u]) => fewCapitals(u.map((x) => x.text))).map(([n]) => n); check('kein Hinweis in den Testtexten', !h.length, h.join(', ')); }
out.push('', '## Spalte „Geburtstag“', '');
// CSV und zwei Excel-Blätter; Überschrift „Geburtstag“ gilt nur über reinen Datumszellen, sonst alles wie 3.3.0
const grid = (rows, t = 'csv') => rows.flatMap((r, i) => r.map((text, c) => ({ text, tcells: [{ t, r: i, c }] })));
const rowsOf = (s) => s.split('/').map((l) => l.split(';'));
const TABS = ['Monat;Geburtstag;Dienst/Mai;Wiebke Sturm;Sturm/Juni;Lena Baum;Baum', 'Klasse;Name;Kontakt/Kind;Geburtstag;Name/Lena;3.5.;ab 3. Mai Oma Baum/Tim;4.5.;Zimmer 12', 'Kürzel;Geburtstag/ab;03.05.2014/cd;Wiebke Sturm/Sturm;', 'Wunschpartner;Geburtstag/Wiebke Sturm;03.05.2014/Sturm;', 'Schule;Geburtstag/Wiebke Sturm;03.05.2014/Sturm;', 'Name;Geburtstag/Petersen;3. Mai 2012/Kaya;Jan Sturm/Sturm;3.5.2012', 'Geburtstag;Mutter;Mai/03.05.2014;Sturm;Baum', 'Geburtstag Jan Sturm;Notiz/03.05.2014;Sturm', 'Geburtstag;Notiz/3. Jan Baum;Baum', 'Geburtstag;Geburtstag/03.05.2014;Wiebke Sturm/Sturm;04.05.2014']
  .flatMap((s) => [[s, grid(rowsOf(s))], [s + ' (Excel)', grid(rowsOf(s), 'x|1')]]);
TABS.push(['zwei Blätter', [...grid(rowsOf('Monat;Geburtstag/Mai;3. Wiebke Sturm/Juni;4. Lena Baum/Juli;5. Tim Kaya'), 'x|1'), ...grid(rowsOf('Woche;Dienst/1;Sturm/2;Baum/3;Frau Petersen'), 'x|2')]]);
{ // Zufallstabellen
  let z = 7; const rnd = (n) => { z = (z * 1103515245 + 12345) & 0x7fffffff; return Math.floor(z / 0x80000000 * n); };
  const H = ['Geburtstag', 'Geburtstag', 'Name', 'Klasse', 'Dienst', 'Monat', 'Kontakt', 'Wunschpartner', 'Schule', 'Kürzel', 'Kind', 'Geburtstag Kind', 'Notiz'];
  const V = ['Wiebke Sturm', 'Sturm', 'Baum', 'Lena Baum', '3.5.', '03.05.2014', '2014-05-03', '3. Mai 2012', '3. Jan Baum', 'Mai', 'Jan', '', 'Frau Petersen', 'Zimmer 12', 'Familie Sturm', '12', 'gut'];
  const D = ['3.5.', '03.05.2014', '4.5.14', ''];
  for (let k = 0; k < 1500; k++) { const cols = 2 + rnd(3); const hd = Array.from({ length: cols }, () => H[rnd(H.length)]); const pure = rnd(2); const rows = [hd]; if (!rnd(6)) rows.push(Array.from({ length: cols }, () => H[rnd(H.length)])); for (let i = 0, n = 1 + rnd(5); i < n; i++) rows.push(hd.map((h) => (pure && /^Geb/.test(h) ? D[rnd(4)] : V[rnd(V.length)]))); TABS.push([rows.map((r) => r.join(';')).join('/'), grid(rows, k % 2 ? 'csv' : 'x|1')]); }
}
for (const on of [true, false]) {
  const bad = []; for (const mode of ['person', 'name', 'reversible']) for (const [n, u] of TABS) { const l = lost(run(alt, u, on, { mode }), run(neu, u, on, { mode })); if (l.length) bad.push(`${n} [${mode}]: ${l}`); }
  check(`${TABS.length} Tabellen in 3 Modi: alles, was 3.3.0 ersetzt oder fragt, bleibt (${sw(on)})`, !bad.length, bad.length + ': ' + bad.slice(0, 5).join(' | '));
  const treat = (s) => { const r = run(neu, grid(rowsOf(s)), on).r; return r.colPlan.filter((c) => /Geburtstag/.test(c.header)).map((c) => `${c.treat}:${c.kind}`).join(); };
  for (const [s, want] of [['Kürzel;Geburtstag/ab;03.05.2014/cd;3.5.', 'ganz:date'], ['Klasse;Geburtstag/3b;3.5.2014/3c;', 'ganz:date'], ['Klasse;Geburtstag/3b;3.5.2014/3c;Wiebke Sturm', 'bisher:null'], ['Monat;Geburtstag;Dienst/Mai;Wiebke Sturm;Sturm', ''], ['Klasse;Geburtstag/3b;', 'bisher:null'], ['Klasse;Geburtstag/3b;gut', 'bisher:null']]) { const g = treat(s); check(`„${s}“: ${want || 'keine Spalte'} (${sw(on)})`, g === want, g); }
}
for (const [hd, treat] of [['Geburtstag', 'bisher:null'], ['Geburtstag Kind', 'bisher:null'], ['Geburtsdatum', 'ganz:date'], ['Geburtstagslied', 'bisher:null'], ['Name Geburtstag', 'name:null']]) { const p = neu.d.proposeColumn(hd); check(`Überschrift „${hd}“: ${treat}`, `${p.treat}:${p.kind}` === treat, `${p.treat}:${p.kind}`); }

// ---------- 3. Kosten ----------
out.push('', '## Kosten je Punkt', '', '| Texte | Punkt | „Unsichere Stellen“ | zusätzlich ersetzt | zusätzliche Fragen | Wörter |', '|---|---|---|---|---|---|');
const wrap = (t, n) => t.split('\n').map((l) => { let o = ''; let c = 0; for (const w of l.split(' ')) { if (c && c + w.length + 1 > n) { o += '\n' + w; c = w.length; } else { o += (c ? ' ' : '') + w; c += w.length + (c ? 1 : 0); } } return o; }).join('\n');
const SETS = [['2 Alltagstexte', EVERY.map(([, t]) => txt(t))], ['2 Alltagstexte, Zeilen umgebrochen (40 bis 90 Zeichen, 12 Fassungen)', EVERY.flatMap(([, t]) => [40, 50, 60, 70, 80, 90].map((w) => txt(wrap(t, w))))], [`${docs.filter(([n]) => !/^(alltag|gemischt)/.test(n)).length} übrige Testtexte`, docs.filter(([n]) => !/^(alltag|gemischt)/.test(n)).map(([, u]) => (u.some((x) => x.tcells) ? u : u.map((x, k) => ({ ...x, follows: k > 0, joinNext: k + 1 < u.length, eol: '\n' }))))]]; // Zeilen verbunden wie in einer TXT-Datei
for (const [sn, list] of SETS) for (const p of POINTS) for (const on of [true, false]) {
  let r = 0; const q = [];
  for (const u of list) {
    const a = run(neu, u, on, { ohne: [...POINTS, 'woerter'] }); const b = run(neu, u, on, { ohne: [...POINTS.filter((x) => x !== p), 'woerter'] });
    const had = new Set(a.r.hits.map((h) => `${h.s}:${h.e}:${h.on}`)); const w0 = new Set(a.rest.map((w) => w.key));
    for (const h of b.r.hits) if (!had.has(`${h.s}:${h.e}:${h.on}`)) { if (h.on) r++; else q.push(b.r.fullText.slice(h.s, h.e)); }
    for (const w of b.rest) if (!w0.has(w.key)) q.push(w.word);
  }
  out.push(`| ${sn} | ${p} | ${on ? 'an' : 'aus'} | ${r} | ${q.length} | ${[...new Set(q)].join(', ') || '–'} |`);
  check(`${sn}, ${p}, ${sw(on)}: höchstens 1 zusätzliche Frage, 0 Ersetzungen`, q.length <= 1 && r === 0, `${r}/${q.length}`);
}
{ const i = out.findIndex((l) => l.startsWith('## Kosten')); const rest = out.splice(i); const tab = rest.filter((l) => l.startsWith('|')); out.push(rest[0], '', ...tab, '', ...rest.slice(1).filter((l) => l && !l.startsWith('|'))); }

// ---------- 4. Oberfläche ----------
out.push('', '## Oberfläche (Chromium, 1366×768)', '');
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = [];
async function newPage(html = HTML) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + path.resolve(html));
  return { page, ctx };
}
async function open(file, on, mode, html) {
  const x = await newPage(html);
  await startAnon(x.page, mode);
  if (await x.page.isHidden('#advanced')) await x.page.click('#tgl-adv');
  if (!on) await x.page.uncheck('#opt-unsureOn');
  await loadIn(x.page, file);
  if ((await screenOf(x.page)) !== 'a2') await goTo(x.page, 'a2');
  return x;
}
let seq = 0;
const dir = () => { const d = path.join(outDir, String(++seq)); fs.mkdirSync(d); return d; };
const write = (name, data) => { const f = path.join(dir(), name); fs.writeFileSync(f, data); return f; };
async function anon(file, on, mode) {
  const ext = file.split('.').pop(); const x = await open(file, on, mode);
  if (await x.page.isVisible('#col-ok').catch(() => false)) await x.page.click('#col-ok');
  await ackAll(x.page); const d = dir(); let key = null;
  if (mode === 'reversible') { const k = await saveKey(x.page); key = path.join(d, k.suggestedFilename()); await k.saveAs(key); }
  const { dl } = await exportWithAck(x.page, ext); const f = path.join(d, dl.suggestedFilename()); await dl.saveAs(f);
  await x.ctx.close();
  return { file: f, key };
}
async function restore(file, key, html) {
  const x = await newPage(html);
  await x.page.click('#go-restore');
  await x.page.setInputFiles('#rb-file', file); await x.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await x.page.setInputFiles('#rb-key', key); await x.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await x.page.click('#rb-btn-check'); await rbConfirm(x.page, true);
  return x;
}
async function rebuilt(file, key, html) {
  const x = await restore(file, key, html); await rbNext(x.page);
  const p = x.page.waitForEvent('download'); await x.page.click('#rb-btn-save'); const f = path.join(dir(), 'zurueck.' + file.split('.').pop()); await (await p).saveAs(f); await x.ctx.close();
  return fs.readFileSync(f);
}
const plain = (b) => b.toString('utf8').replace(/^\uFEFF/, '');
const xmlOf = async (b) => (await (await JSZip.loadAsync(b)).file('xl/worksheets/sheet1.xml').async('string'));
// Excel: Spalte „Geburtstag“ mit echten Datumszellen (Zahl mit Datumsformat)
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const CTY = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const xlsx = async (head, rows) => {
  const z = new JSZip(); const cell = (r, c, v) => (typeof v === 'number' ? `<c r="${c}${r}" s="1"><v>${v}</v></c>` : `<c r="${c}${r}" t="inlineStr"><is><t>${v}</t></is></c>`);
  const files = {
    '[Content_Types].xml': `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CTY}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CTY}styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CTY}worksheet+xml"/></Types>`,
    '_rels/.rels': `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets><sheet name="Liste" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `<styleSheet xmlns="${MAIN}"><fonts count="1"><font/></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${MAIN}"><sheetData>${[head, ...rows].map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(i + 1, 'ABCD'[c], v)).join('')}</row>`).join('')}</sheetData></worksheet>`,
  };
  for (const [n, c] of Object.entries(files)) z.file(n, X + c);
  return z.generateAsync({ type: 'nodebuffer' });
};
const LOWER = 'Dieser Text hat kaum Großbuchstaben.'; const NOTHING = 'Hier wird nichts ersetzt.';
const noteOf = (page) => page.evaluate(() => { const b = document.querySelector('#a2-note'); return b.hidden || !b.offsetParent ? '' : b.textContent; });
const TEXT = 'Die Kinder der Familie Sturm fehlen.\nEheleute Baum kamen.\nLena Petersen, geb. 03.05.2014\nTim Kaya, geb. am 3. Mai 2012\nHeute kam Frau Wiebke\nSturm zu spät.\nEnde.\n';
const cases = [];
for (const on of [true, false]) {
  cases.push(async (chk) => { // Hinweise
    let x = await open(write('klein.txt', 'gestern war noch lukas petersen da\n'), on, 'person');
    chk(`klein geschriebener Text: Hinweis über dem Text (${sw(on)})`, (await noteOf(x.page)).startsWith(LOWER), await noteOf(x.page));
    chk('  „Weiter zum Speichern“ bleibt im Bild', await x.page.evaluate(() => { const r = document.querySelector('#a2-next').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }));
    await goTo(x.page, 'a3'); const p = await savePoints(x.page);
    chk('  beim Speichern zwei Punkte (kaum Großbuchstaben, nichts ersetzt), Häkchen nötig', p.some((t) => t.startsWith(LOWER)) && p.some((t) => /In dieser Datei wird nichts ersetzt\. Bitte prüfe Namen, Schulname/.test(t)) && await x.page.isVisible('#ack-all-row'), p.join(' | '));
    await goTo(x.page, 'a2'); await x.page.evaluate(() => window.__anon.addManual('petersen')); await x.page.waitForTimeout(150);
    chk('  der Hinweis bleibt, auch wenn ein Name von Hand markiert ist', (await noteOf(x.page)).startsWith(LOWER)); await x.ctx.close();
    x = await open(write('nichts.txt', 'Der Plan steht. Alle Hefte liegen im Schrank.\n'), on, 'person');
    chk(`nichts ersetzt: Hinweis über dem Text (${sw(on)})`, (await noteOf(x.page)).startsWith(NOTHING), await noteOf(x.page));
    await x.page.evaluate(() => window.__anon.addManual('Schrank')); await x.page.waitForTimeout(150);
    chk('  er verschwindet, sobald etwas ersetzt wird', (await noteOf(x.page)) === '', await noteOf(x.page)); await x.ctx.close();
    x = await open(write('datum.txt', 'Sturm fehlt heute, geb. 03.05.2014. Der Hund bleibt im Garten.\n'), on, 'person');
    chk(`nur ein Datum ersetzt: Hinweis über dem Text (${sw(on)})`, (await noteOf(x.page)).startsWith('Hier werden nur Datumsangaben ersetzt.'), await noteOf(x.page));
    await goTo(x.page, 'a3'); const pd = await savePoints(x.page); chk('  beim Speichern bleibt die Warnung mit Häkchen', pd.some((t) => /nur Datumsangaben ersetzt\. Bitte prüfe Namen/.test(t)) && await x.page.isVisible('#ack-all-row') && /^Nur Datumsangaben sind ersetzt/.test(await x.page.textContent('#save-lead')), pd.join(' | ')); await x.ctx.close();
    x = await open(write('normal.txt', TEXT), on, 'person');
    chk(`gewöhnlicher Text: kein Hinweis (${sw(on)})`, (await noteOf(x.page)) === ''); await x.ctx.close();
  });
  cases.push(async (chk) => { // Hinweis und Namensliste: Karte bleibt im Bild
    const w = 'Rose Sommer Winter Vogel Bach Stein Berg Busch Wolf Fuchs Kaiser'.split(' ');
    const x = await open(write('liste.txt', w.map((n) => `gestern stand ${n} lange vor der tür und hat dort auf alle anderen gewartet und dann noch viel gelacht`).join('\n') + '\n' + 'alles war gut und schön und so weiter.\n'.repeat(30)), on, 'person');
    const l = await x.page.evaluate(() => { const q = document.querySelector('#qcard').getBoundingClientRect(); const n = document.querySelector('#scr-a2 .navbar').getBoundingClientRect(); const b = document.querySelector('#a2-note'); return { note: !b.hidden, q: Math.round(q.bottom), n: Math.round(n.top), leer: !document.querySelector('#qcard').textContent }; });
    chk(`Hinweis und Fragen zugleich: Karte endet über der Leiste (${sw(on)})`, l.note && (l.leer || l.q <= l.n), JSON.stringify(l)); await x.ctx.close();
  });
  cases.push(async (chk) => { // TXT: Ausgabe und Rückbau
    const src = write('text.txt', TEXT);
    const p = await anon(src, on, 'person'); const t = plain(fs.readFileSync(p.file));
    chk(`TXT, Person A (${sw(on)}): Datum und Familien ersetzt`, !/Baum|03\.05|3\. Mai|Familie Sturm/.test(t) && (t.match(/\[DATUM\]/g) || []).length === 2, t);
    const a = await anon(src, on, 'reversible'); const u = plain(fs.readFileSync(a.file));
    chk(`TXT, rückbaufähig (${sw(on)}): [DATUM-1] und [DATUM-2]`, u.includes('geb. [DATUM-1]') && u.includes('geb. am [DATUM-2]') && !/Baum|03\.05|3\. Mai/.test(u), u);
    chk('  Rückbau genau wie das Original', plain(await rebuilt(a.file, a.key)) === TEXT);
    chk('  Rückbau auch in 3.3.0 genau wie das Original', plain(await rebuilt(a.file, a.key, OLD_HTML)) === TEXT);
    const x = await open(src, on, 'reversible'); await goTo(x.page, 'a3');
    await x.page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (z) => { window.kopiert = z; } }, configurable: true }); });
    await x.page.click('#btn-kihint'); await x.page.waitForFunction(() => document.querySelector('#kihint-status').textContent);
    const hint = await x.page.evaluate(() => window.kopiert || document.querySelector('#kihint-text').value);
    chk('  Hinweis für die KI erklärt „[DATUM-1]“', /Geburtsdaten stehen als „\[DATUM-1\]“/.test(hint) && !/Ganze Tabellenzellen/.test(hint), hint); await x.ctx.close();
  });
  cases.push(async (chk) => { // Excel
    for (const [n, head, rows] of [['Personen-Tabelle', ['Name', 'Klasse', 'Geburtstag'], [['Petersen', '3b', 41762], ['Kaya', '3b', 41035], ['Sturm', '3c', 41036]]], ['ohne Namensspalte', ['Kürzel', 'Geburtstag', 'Note'], [['ab', 41762, 'gut'], ['cd', 41035, 'gut']]]]) {
      const src = write('liste.xlsx', await xlsx(head, rows)); const old = await xmlOf(fs.readFileSync(src));
      const a = await anon(src, on, 'reversible'); const t = await xmlOf(fs.readFileSync(a.file)); const z = await (await JSZip.loadAsync(fs.readFileSync(a.file)));
      const allx = (await Promise.all(Object.values(z.files).filter((e) => !e.dir).map((e) => e.async('string')))).join('\n');
      chk(`Excel ${n} (${sw(on)}): alle Datumszellen ersetzt`, !/41762|41035|41036/.test(allx) && /\[DATUM-1\]/.test(allx) && /Geburtstag/.test(allx), t);
      for (const [v, h] of [['3.4.0', HTML], ['3.3.0', OLD_HTML]]) { const b = await xmlOf(await rebuilt(a.file, a.key, h)); const vals = (s) => [...s.matchAll(/<c r="([A-Z]+\d+)"[^>]*?(?:\/>|>(.*?)<\/c>)/g)].map((m) => `${m[1]}=${(m[2] || '').replace(/<[^>]+>/g, '')}`).join(); chk(`  Rückbau in ${v}: gleiche Werte, Datumszellen wieder Zahlen`, vals(b) === vals(old) && /<c r="[BC]2"[^>]*s="1"[^>]*><v>41762<\/v>/.test(b), vals(b)); }
    }
  });
  cases.push(async (chk) => { // falsche Schlüsseldatei
    const a = await anon(write('a.txt', TEXT), on, 'reversible'); const b = await anon(write('b.txt', TEXT.replace('Ende', 'Schluss')), on, 'reversible');
    for (const [f, k, l] of [[a.file, b.key, '1'], [b.file, a.key, '2']]) {
      const x = await restore(f, k); const s = await x.page.evaluate(() => ({ li: [...document.querySelectorAll('#rb-points > li')].map((e) => e.innerText), red: !!document.querySelector('#rb-points > li.wrongkey'), ack: !!document.querySelector('#rb-ack'), off: document.querySelector('#r2-next').disabled, lead: document.querySelector('#rb-lead2').textContent }));
      chk(`andere Kennung ${l} (${sw(on)}): rot, kein Häkchen, „Weiter“ gesperrt`, (await screenOf(x.page)) === 'r2' && s.red && !s.ack && s.off && s.lead === 'Rückbau nicht möglich.' && s.li.length === 1 && /anderen Dokument.*Es wird nichts erzeugt\. Lade die Schlüsseldatei mit der Kennung/.test(s.li[0]), JSON.stringify(s));
      await x.page.evaluate(() => { const r = window.__anon.rb; r.ackSig = 'kennung'; window.__anon.show('r3'); document.querySelector('#rb-btn-save').click(); }); await x.page.waitForTimeout(400);
      chk('  auch ein erzwungenes Speichern erzeugt nichts', !(await x.page.evaluate(() => window.__anon.rb.saved))); await x.ctx.close();
      const o = await restore(f, k, OLD_HTML); chk('  Gegenprobe: in 3.3.0 ging es mit Häkchen weiter', !(await o.page.isDisabled('#r2-next'))); await o.ctx.close();
    }
    const u = write('umbenannt.txt', fs.readFileSync(a.file)); const y = await restore(u, a.key);
    chk(`keine Kennung im Dokument (${sw(on)}): weiter mit Häkchen möglich`, !(await y.page.isDisabled('#r2-next'))); await y.ctx.close();
    chk('  richtige Schlüsseldatei: Rückbau genau wie das Original', plain(await rebuilt(a.file, a.key)) === TEXT);
  });
}
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'RICHTUNG-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
