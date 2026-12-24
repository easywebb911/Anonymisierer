// Version 3.1.0 „Nachname hinter einem Vornamen: fragen statt still stehen lassen“ („Frau Wiebke Sturm“).
// 1. Prüfbank: 131 mehrdeutige Wörter mit mindestens 250 Datensätzen (GND) als Nachname in vier Sätzen, 3.0.0 und jetzt
// 2. Einzelfälle; Wort hinter dem Vornamen nie ausgeblendet; nur solange der Vorname ersetzt wird
// 3. alle Testtexte gegen 3.0.0: Treffer gleich, nichts aus der Sammelfrage verschwunden; Länge der Sammelfrage im Alltagstext
// 4. Oberfläche: TXT, Word-Tabelle, Excel: Frage, „Name“, gespeicherte Datei, Rückbau (auch mit 3.0.0)
// „Unsichere Treffer“ an und aus. Alles erfunden.
// Aufruf: node tests/nachname-test.mjs <Ordner src von 3.0.0> <index-3.0.0.html>   (Ergebnis: tests/NACHNAME-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { fold } from '../src/core/fold.js';
import { testDocs } from './testtexte.mjs';
import { ausnahme, trimHits, genutztZeilen } from './ausnahme-woerter.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, columnsAsBefore } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/nachname-test.mjs <src 3.0.0> <index-3.0.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'nachname');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), lex: await m('core/lexicon.js'), names: await m('generated/names.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const v310 = await load(path.join(OLD, '../../src-3.1.0/src')); // neben dem Ordner von 3.0.0 (run-all.mjs)
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Nachname hinter einem Vornamen (Version 3.1.0 gegen 3.0.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');
const unitsOf = (t) => t.split('\n').map((text) => ({ text }));
function run(v, units, on, { exc = [], off = [], mode = 'person' } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.exceptions = exc;
  const r = v.d.analyze(units, st);
  for (const h of r.hits) if (off.includes(r.fullText.slice(h.s, h.e))) h.on = false; // Umschalten ohne neue Rechnung
  return { r, rest: v.rw.restWords(units, r, exc, known), rep: r.hits.filter((h) => h.on).map((h) => r.fullText.slice(h.s, h.e)) };
}

// ---------- 1. Prüfbank ----------
const amb = new Set(neu.names.AMBIGUOUS.split('|'));
const words = fs.readFileSync(path.join(here, '../src/data/gnd-nachnamen.txt'), 'utf8').split('\n').map((l) => l.split('\t'))
  .filter(([n, c]) => n && Number(c) >= 250 && amb.has(fold(n)) && !neu.lex.inLists(fold(n))).map(([n]) => n);
const SAETZE = [(x) => `Gestern hat Frau Carla ${x} angerufen.`, (x) => `Herr Rüdiger ${x} ist der Hausmeister.`, (x) => `Mit freundlichen Grüßen\nWiebke ${x}`, (x) => `Anwesend: Jochen ${x}, Lena Petersen`];
out.push('## Prüfbank', '', `${words.length} Wörter, je ${SAETZE.length} Sätze.`, '', '| „Unsichere Treffer“ | Stand | ersetzt | Sammelfrage | eigene Frage (Treffer aus) | still |', '|---|---|---|---|---|---|');
const bank = {};
for (const on of [true, false]) {
  const weaker = [];
  for (const [n, v] of [['3.0.0', alt], ['jetzt', neu]]) {
    const c = { ersetzt: 0, sammelfrage: 0, gefragt: 0, still: 0 }; const still = new Set();
    for (const x of words) SAETZE.forEach((s, i) => {
      const { r, rest, rep } = run(v, unitsOf(s(x)), on);
      const st = rep.some((h) => h.includes(x)) ? 'ersetzt' : rest.some((w) => w.word === x) ? 'sammelfrage' : r.hits.some((h) => r.fullText.slice(h.s, h.e).includes(x)) ? 'gefragt' : 'still';
      c[st]++; if (st === 'still') still.add(x);
      const k = `${x}|${i}|${on}`;
      if (n === '3.0.0') bank[k] = st; else if (bank[k] !== st && bank[k] !== 'still') weaker.push(`${x}: ${bank[k]} → ${st}`);
    });
    bank[n + on] = { ...c, list: [...still].join(', ') };
    out.push(`| ${sw(on)} | ${n} | ${c.ersetzt} | ${c.sammelfrage} | ${c.gefragt} | ${c.still} |`);
  }
  bank['w' + on] = weaker;
}
out.push('', `Still bleiben jetzt: ${bank.jetzttrue.list}`, '');
const STILL = 'Ende, Freitag, Freund, Glück, Grund, Herr, Just, Kind, Küster, Ring, Schön, Sonntag';
check('131 Wörter, 524 Fälle', words.length === 131);
const num = (b) => [b.ersetzt, b.sammelfrage, b.gefragt, b.still].join('/');
check('an: 3.0.0 ersetzt 4, Sammelfrage 192, still 328; jetzt 4, 475, still 45', num(bank['3.0.0true']) === '4/192/0/328' && num(bank.jetzttrue) === '4/475/0/45', num(bank.jetzttrue));
check('aus: 3.0.0 ersetzt 3, Sammelfrage 192, eigene Frage 1, still 328; jetzt 3, 475, 1, still 45', num(bank['3.0.0false']) === '3/192/1/328' && num(bank.jetztfalse) === '3/475/1/45', num(bank.jetztfalse));
for (const on of [true, false]) {
  check(`still bleiben nur Kalenderwort, Titel, Stoppwort oder Ausgenommenes (${sw(on)})`, [...new Set(bank['jetzt' + on].list.split(', '))].sort().join(', ') === STILL.split(', ').sort().join(', '), bank['jetzt' + on].list);
  check(`nichts, was 3.0.0 ersetzt oder fragt, ist anders (${sw(on)})`, !bank['w' + on].length, bank['w' + on].slice(0, 5).join('; '));
}

// ---------- 2. Einzelfälle ----------
out.push('', '## Einzelfälle', '');
// [Text, Wörter der Sammelfrage, Optionen]; die Ersetzungen müssen immer wie in 3.0.0 sein
const CASES = [
  ['Rücksprache mit Logopädin Frau Wiebke Sturm.', 'Sturm'], ['Herr Rüdiger Hammer ist der Hausmeister.', 'Hammer'], ['Gestern hat Frau Carla Herbst angerufen.', 'Herbst'], ['Mit freundlichen Grüßen\nRüdiger Hammer', 'Hammer'],
  ['Frau Dr. Wiebke Frost, Herr Rüdiger Held und Jutta Baum kommen.', 'Frost,Held,Baum'], ['Name: Carla Kurz, Klasse 3b', 'Kurz'],
  ['Lenas Hammer liegt im Werkraum. Lena Hammer fehlt.', 'Hammer'], ['Lenas Hammer liegt im Werkraum.', ''], ['Frau Carla Sturm kam trotz Sturm.', 'Sturm'],
  ['Heute hat Lena Sport, Tim Kunst und Mila Musik.', ''], ['Da hatte Lena Glück.', ''], ['Für Lena Ende der Stunde, für Tim Grund zur Freude.', ''],
  ['Im Spiel hat Lena Gold gewonnen, Tim Herz gezeigt.', 'Gold,Herz'], ['Dann gab Tim Ball und Schuh zurück.', 'Ball'],
  // Vorname aus der Zusatzliste, im selben Schritt belegt; Doppelvornamen; GROSS
  ['Jochen Sturm kommt.', 'Sturm'], ['Anna-Lena Sturm und Karl-Heinz Hammer', 'Sturm,Hammer'], ['Hans Peter Hammer, Anna Lena Sturm', 'Hammer,Sturm'], ['WIEBKE STURM fehlt.', 'STURM'], ['WIEBKE HELD fehlt.', 'HELD'],
  // Artikel oder Präposition davor oder an anderer Stelle blenden das Wort nicht aus
  ['Der Sturm war stark. Bericht von Wiebke Sturm.', 'Sturm'], ['Die Wiebke Sturm in Sturm', 'Sturm'],
  // Vorname selbst mehrdeutig oder Doppelvorname aus zwei Vornamen; bei „aus“ ist der mehrdeutige Vorname nicht ersetzt, gefragt wird trotzdem
  ['Herr Hans Sturm, Frank Kurz und Kai Baum kommen.', 'Sturm,Kurz,Baum'], ['Frau Wiebke-Marie Hammer und Anna-Lena Frost fehlen.', 'Hammer,Frost'], ['Hans Sturm fehlt.', 'Sturm'], ['Herr Mark Held, Frau Rosa Baum, Iris Herbst', 'Held,Baum,Herbst'],
  // Doppelvorname, der nur als Ganzes in der Vornamenliste steht (Guardian-Lauf 2, Fund 1)
  ['Frau Heide-Marie Sturm fehlt.', 'Sturm'], ['Hans-Dietrich Hammer', 'Hammer'], ['Marie-Jo Frost', 'Frost'], ['Frau Marie-Jo Frost und Herr Hans-Dietrich Hammer', 'Frost,Hammer'],
  ['Rose Gold ist eine Farbe.', 'Gold'], ['Der Wolf Hase und Igel.', 'Hase'], ['Frank Herz gezeigt.', 'Herz'], ['Heute hat Kai Sport und Rose Kunst.', ''], ['Hans im Glück.', ''],
  // nur direkt dahinter, selbe Zeile, großgeschrieben; Ausnahme
  ['Wiebke\nSturm', ''], ['Wiebke sturm', ''], ['Wiebke, Sturm', ''], ['Der Sturm war stark.', ''], ['Frau Wiebke Sturm.', '', { exc: ['Sturm'] }], ['Frau Wiebke Sturm, Herr Rüdiger Hammer.', 'Hammer', { exc: ['Sturm'] }],
  // Vorname bleibt stehen: keine Frage aus dieser Regel
  ['Frau Wiebke Sturm.', '', { off: ['Wiebke'] }], ['Frau Lisa Sturm, Wiebke Sturm.', 'Sturm', { off: ['Wiebke'] }],
];
for (const on of [true, false]) for (const [t, askW, opt = {}] of CASES) {
  const a = run(alt, unitsOf(t), on, opt); const n = run(neu, unitsOf(t), on, opt);
  const base = new Set(a.rest.map((w) => w.word)); const got = n.rest.map((w) => w.word);
  check(`„${t.replace(/\n/g, '⏎')}“${opt.exc ? ', Ausnahme ' + opt.exc : ''}${opt.off ? ', ' + opt.off + ' ausgeschaltet' : ''} (${sw(on)}): Sammelfrage ${askW || '–'}, Ersetzungen wie 3.0.0`,
    got.filter((w) => !base.has(w)).join() === askW && [...base].every((w) => got.includes(w)) && a.rep.join('|') === n.rep.join('|'), `${got.join()} / ${n.rep.join('|')}`);
}

// alle Doppelvornamen der Listen: die Frage kommt (außer drei arabischen Formen mit Apostroph), Ersetzungen wie 3.0.0
{
  const list = [...new Set([...neu.names.FIRST.split('|'), ...neu.names.GND_FIRST.split('|')])].filter((k) => k.includes('-'));
  for (const on of [true, false]) {
    const no = []; const other = []; let part = 0;
    for (const k of list) {
      const u = unitsOf(`Frau ${k.split('-').map((x) => x[0].toUpperCase() + x.slice(1)).join('-')} Sturm fehlt.`);
      const a = run(alt, u, on); const n = run(neu, u, on);
      if (!n.rest.some((w) => w.word === 'Sturm')) no.push(k); else if (k.split('-').every((x) => neu.lex.isAnyFirst(x))) part++;
      if (JSON.stringify(a.r.hits) !== JSON.stringify(n.r.hits)) other.push(k);
    }
    check(`504 Doppelvornamen der Listen (${sw(on)}): bei 501 kommt die Frage nach „Sturm“ (471, wenn nur jeder Teil zählte), Ersetzungen wie 3.0.0`, list.length === 504 && part === 471 && no.join() === "abu-'l-fadl,abu-'l-hasan,abu-'l-qasim" && !other.length, `${list.length}, ${part}, ohne Frage: ${no.join()}, anders: ${other.join()}`);
  }
}

// ---------- 3. Testtexte und Länge der Sammelfrage ----------
out.push('', '## Testtexte gegen 3.0.0', '');
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, unitsOf(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['alltag', unitsOf(ALLTAG)], ['alltag-vornamen', unitsOf(ALLTAG_VORNAMEN)]);
for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
  const hits = []; const lost = []; const plus = [];
  for (const [name, u] of docs) for (const exc of [[], ['Müller', 'Binder']]) {
    const a = run(alt, u, on, { mode, exc }); const n = run(neu, u, on, { mode, exc });
    if (JSON.stringify([a.r.hits, a.r.orgWeak]) !== JSON.stringify([n.r.hits, n.r.orgWeak])) {
      const x = ausnahme(a.r, n.r, n.rest, known, name); const slim = (h) => [h.s, h.e, h.type, h.on].join(':');
      if (x.bad.length || trimHits(a.r, x.allowed).map(slim).sort().join() !== n.r.hits.map(slim).sort().join() || JSON.stringify(a.r.orgWeak) !== JSON.stringify(n.r.orgWeak)) hits.push(name);
    }
    const now = new Map(n.rest.map((w) => [w.key, w]));
    for (const w of a.rest) if (JSON.stringify(now.get(w.key)) !== JSON.stringify(w)) lost.push(`${name}: ${w.word}`);
    const had = new Set(a.rest.map((w) => w.key)); const p = n.rest.filter((w) => !had.has(w.key));
    if (p.length && !exc.length) plus.push(`${name}: ${p.map((w) => w.word).join(', ')}`);
  }
  check(`${docs.length} Texte, ohne und mit Ausnahmen: Treffer und Hinweise gleich, bis auf die Ausnahme von 3.2.0 (${sw(on)}, ${mode})`, !hits.length, hits.slice(0, 5).join(', '));
  check(`… jedes Wort der Sammelfrage mit allen Stellen noch da (${sw(on)}, ${mode})`, !lost.length, lost.slice(0, 5).join(', '));
  if (mode === 'person') out.push(`- neue Wörter (${sw(on)}): ${plus.join('; ') || 'keine'}`);
}
out.push('', '| Text | Wörter | „Unsichere Treffer“ | Sammelfrage 3.0.0 | jetzt | neu |', '|---|---|---|---|---|---|');
for (const [name, t] of [['Alltagstext ohne Namen', ALLTAG], ['Alltagstext mit Vornamen', ALLTAG_VORNAMEN]]) for (const on of [true, false]) {
  const n = neu.d.tokenize(t).filter((x) => x.word).length;
  const a = run(alt, unitsOf(t), on).rest; const b = run(neu, unitsOf(t), on).rest; const had = new Set(a.map((w) => w.key));
  const p = b.filter((w) => !had.has(w.key)).map((w) => w.word);
  out.push(`| ${name} | ${n} | ${sw(on)} | ${a.length} | ${b.length} | ${p.join(', ') || '–'} |`);
  // Version 3.2.0: Wörter, die 3.1.0 noch ersetzt hat und die jetzt gefragt werden, zählen nicht mit (Grenze dafür in woerter-test)
  const v31 = run(v310, unitsOf(t), on); const in31 = new Set(v31.r.hits.filter((h) => h.on).flatMap((h) => neu.d.tokenize(v31.r.fullText.slice(h.s, h.e)).map((x) => fold(x.t))));
  const old = p.filter((w) => !in31.has(fold(w)));
  check(`${name} (${sw(on)}): höchstens 5 neue Wörter je 600 Wörter (ohne die ${p.length - old.length} neuen aus 3.2.0)`, old.length * 600 / n <= 5, old.join(', '));
}

// ---------- 4. Oberfläche ----------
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
const LINES = ['Rücksprache mit Logopädin Frau Wiebke Sturm.', 'Der Plan steht.'];
const p = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`;
const docx = (body) => zip({
  '[Content_Types].xml': `${CT}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
  'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`,
});
const FILES = {
  'txt.txt': LINES.join('\n') + '\n',
  'csv.csv': `Nr;Bemerkung\n1;${LINES[0]}\n2;${LINES[1]}\n`,
  'absatz.docx': await docx(LINES.map(p).join('')),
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
  chk(`${label}: Sammelfrage zeigt „Sturm“`, q.split(',').includes('Sturm'), q);
  await page.click('#rest-list li[data-key="sturm"] button[data-act="name"]');
  const after = await showRest(page);
  await ackAll(page);
  if (mode === 'reversible') await (await saveKey(page)).saveAs(base + '.json');
  await (await exportWithAck(page, ext)).dl.saveAs(`${base}.${ext}`);
  await ctx.close();
  const t = await allText(`${base}.${ext}`);
  chk(`… „Name“ ersetzt es: gespeicherte Datei ohne „Sturm“ und „Wiebke“, Rest da (${label})`, !after.split(',').includes('Sturm') && !/Sturm|Wiebke/i.test(t) && t.includes('Der Plan steht.') && t.includes('Logopädin'), after);
  if (mode !== 'reversible') return;
  for (const [n, html] of [['3.1.0', HTML], ['3.0.0', OLD_HTML]]) {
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
    chk(`… Rückbau in ${n === '3.0.0' ? n : 'dieser Version'} genau wie das Original (${label})`, got === orig, got);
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

out.push(...genutztZeilen());
out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'NACHNAME-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
