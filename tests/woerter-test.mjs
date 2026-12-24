// Version 3.2.0 „Sicher normale Wörter nachträglich aus dem Treffer nehmen“ („Jonas Zeugnis ist gut.“ -> nur „Jonas“ ersetzt).
// 1. feste Liste; 2. Beispiele aus dem Auftrag; 3. Reihenprüfungen über ganze Listen; 4. alle Testtexte, auch Word-, Excel- und PDF-Dateien;
// 5. Zufallssätze; 6. „Eigene Namen“, Ausnahmen, Umschalten, Dateiangaben; 7. Oberfläche: Schlusscheck, Schlüsseldatei, Dateiangaben, Rückbau.
// Beweis für Grenze 1: gleich-310.mjs vergleicht alles mit 3.1.0; der Unterschied sind nur Wörter der festen Liste, ohne Ausnahmeliste.
// „Unsichere Treffer“ an und aus, alle drei Modi. Alles erfunden.
// Aufruf: node tests/woerter-test.mjs <Ordner src von 3.1.0> <index-3.1.0.html>   (Ergebnis: tests/WOERTER-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { testDocs } from './testtexte.mjs';
import { vergleiche, LISTE } from './gleich-310.mjs';
import { AUCH_NAMEN } from './namenbank/auch-namen.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, columnsAsBefore, waitPreview } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/woerter-test.mjs <src 3.1.0> <index-3.1.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'woerter');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), rev: await m('core/reversible.js'), names: await m('generated/names.js'), umlautVariant: (await m('core/fold.js')).umlautVariant }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Sicher normale Wörter wieder herausnehmen (Version 3.2.0 gegen 3.1.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');
const MODES = ['person', 'name', 'reversible'];
const unitsOf = (t) => t.split('\n').map((text) => ({ text }));
const cap = (k) => k.replace(/(^|[-' ])\p{L}/gu, (x) => x.toUpperCase());
function cmp(units, on, mode = 'person', opt = {}, extra = {}) {
  const go = (v) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; Object.assign(st, structuredClone(opt)); return v.d.analyze(units, st, extra); };
  const a = go(alt); const n = go(neu);
  return { ...vergleiche(alt, neu, units, a, n, known, opt.exceptions || []), n, a };
}

// ---------- 1. Liste ----------
out.push('## Feste Liste', '');
{
  const L = [...LISTE]; const N = neu.names;
  check('genau 13.722 Wörter, Prüfsumme wie genehmigt', L.length === 13722 && crypto.createHash('sha256').update(L.join('\n')).digest('hex') === '4d12923ddb332bc6f2709e57cfc80649299a11fb6cc7af7352387fd0bea9653a');
  check('im Tool eingebaut: genau diese Liste', N.NORMAL === L.join('|'));
  for (const k of ['FIRST', 'LAST', 'GND_FIRST', 'GND_LAST', 'GND_ASK', 'GND_ASK_FIRST', 'GND_AFTER', 'GND_HERKUNFT', 'AMBIGUOUS', 'STOP']) {
    const x = N[k].split('|').filter((w) => LISTE.has(w)); check(`kein Wort der Liste steht in ${k}`, !x.length, x.join(', '));
    check(`${k} unverändert gegenüber 3.1.0`, N[k] === alt.names[k]);
  }
  const both = AUCH_NAMEN.filter((w) => LISTE.has(w)); check(`keines der ${AUCH_NAMEN.length} Wörter, die auch ein Name sein können, steht in der Liste`, AUCH_NAMEN.length === 2614 && !both.length, both.join(', '));
}

// ---------- 2. Beispiele ----------
out.push('', '## Beispiele', '');
const KEEP = [ // [Text, herausgenommene Wörter]
  ['Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag.', 'Zeugnis,Zeugnis'], ['Am Montag hat Lena Geburtstag.', 'Geburtstag'], ['Die Lehrerin gab Tim Hausaufgaben.', 'Hausaufgaben'], ['Heute hat Jonas Zeugnis dabei. Sein Zeugnis ist gut, das Zeugnis von Lena auch.', 'Zeugnis,Zeugnis,Zeugnis'],
  // im Zweifel wie 3.1.0
  ['Heute hat Jonas Knopf angerufen. Seine Schwester Franzi Knopf ist krank.', ''], ['Heute hat Jonas Zeugnis angerufen. Seine Schwester Franzi Zeugnis ist krank.', ''],
  ['Heute hat Lena Unterlagen von Öz bekommen.', ''], ['Tim hat Lena Fragen zu Ay gestellt.', ''], ['Lena Knopf Petersen ist krank. Knopf fehlt.', ''], ['Heute ist Lena Knopf Petersen krank. Knopf fehlt.', ''],
  ['Heute ist Lena Zeugnis Petersen krank. Zeugnis fehlt.', ''], ['Frau Anna Maria Pinsel kommt.', ''], ['Frau Anna Maria Zeugnis kommt. Heute hat Tim Zeugnis bekommen.', ''], ['Mutter: Anna Zeugnis', ''], ['Mutter: Anna Zeugnis kommt heute etwas später.', ''],
  ['Schulleiterin Anna Zeugnis kommt.', ''], ['Die Klassenlehrerin Anna Zeugnis fehlt.', ''], ['Kind Tim Zeugnis kommt.', ''], ['Am Montag hat Tim Fieber.', ''], ['Hat Jonas Hunger?', ''], ['Heute hat Jonas Hunger.', ''],
  ['Frau Anna und Tim Zeugnis kommen heute noch vorbei.', ''], ['Anna, Tim Zeugnis kommen heute noch vorbei.', ''], ['Lena und Tim Zeugnis', ''], ['Lena Zeugnis krank', ''], ['1. Lena Zeugnis krank', ''], ['Lena Zeugnis', ''], ['Lena Zeugnis, 7b', ''],
  ['Den Schülern Tim Zeugnis und Jonas Pinsel gefällt es.', ''], ['Anna Zeugnis geboren am 3.4.2015', ''], ['Heute kam Anna Zeugnis, geb. Okonkwo.', ''], ['Heute kam Anna Zeugnis (geborene Okonkwo).', ''], ['Liebe Anna Zeugnis, wir kommen.', ''],
  ['Heute kam Lena Zeugnis. Familie Zeugnis wartet.', ''], ['Heute kam Lena Zeugnis. Herr Zeugnis wartet.', ''], ['Heute kam Lena Zeugnis. Zeugnis, Jonas fehlt.', ''], ['Heute kam Lena Zeugnis. Post an lena.zeugnis@beispiel.de bitte.', ''],
  ['Heute hat Jonas Zeugnis dabei. Entschuldigt: Zeugnis, Müller', ''], ['Heute hat Jonas Zeugnis dabei.\nZeugnis', ''], ['Heute hat Jonas Zeugnis dabei. Abu Zeugnis kommt.', ''],
  ['Heute kam Lena Zeugnis an. Dann ging Lena Zeugnis nach Hause.', ''], ['Ein Kind namens Lena Zeugnis fehlt heute.', ''], ['Das Kind heißt Lena Zeugnis.', ''],
  ['Heute kam Lena Zeugnis2 an.', ''], ['Heute kam Lena Zeugnis-Petersen an.', ''], ['Heute kam Lena Zeugnis an. Anna Zeugnis-Petersen kommt.', ''],
];
for (const [t, want] of KEEP) for (const on of [true, false]) {
  const rs = MODES.map((m) => cmp(unitsOf(t), on, m)); const bad = rs.flatMap((r) => r.bad); const got = rs.map((r) => r.words.join(','));
  check(`„${t}“ (${sw(on)}): ${want ? `frei: ${want}` : 'genau wie 3.1.0'}`, !bad.length && got.every((g) => g === want), `${got.join(' / ')} ${bad.slice(0, 3).join('; ')}`);
}

// ---------- 3. Reihenprüfungen ----------
out.push('', '## Reihenprüfungen', '');
const NORMAL = [...LISTE].map(cap); const ASK = AUCH_NAMEN.map(cap);
const gndLast = alt.names.GND_LAST.split('|').filter((_, i) => i % 9 === 0).map(cap); const last = alt.names.LAST.split('|').filter((_, i) => i % 9 === 0).map(cap); const amb = alt.names.AMBIGUOUS.split('|').map(cap);
const firsts = fs.readFileSync(path.join(here, '../src/data/gnd-vornamen.txt'), 'utf8').split('\n').map((l) => l.split('\t')[0].trim()).filter((x) => /^\p{Lu}/u.test(x));
const short = ['Öz', 'Ay', 'Ok', 'Ak', 'Uz', 'Ur', 'Xi', 'Ro', 'Ek', 'Ey', 'Ax', 'Ni', 'Uy', 'Bu', 'Ou', 'LI', 'Ng', 'Wu', 'Li', 'Yu', 'Vo', 'Ho', 'Ma'];
function row(title, words, pattern, { free = false } = {}) {
  for (const on of [true, false]) {
    let hit = 0; let f = 0; const bad = [];
    for (const w of words) {
      const r = cmp(unitsOf(pattern.replaceAll('X', w)), on);
      if (r.a.hits.some((h) => r.a.fullText.slice(h.s, h.e).includes(w))) hit++;
      if (r.words.length) { f++; if (r.words.some((x) => x !== w)) bad.push(`${w}: ${r.words}`); }
      if (r.bad.length || (!free && r.words.length)) bad.push(`${w}: ${r.bad[0] || 'herausgenommen'}`);
    }
    check(`${title}, „${pattern}“ (${sw(on)}): ${words.length} Wörter, 3.1.0 ersetzt ${hit}, frei ${f}${free ? ' (nur Listenwörter)' : ''}, sonst alles gleich`, !bad.length && (free ? f > 0 : f === 0), bad.slice(0, 6).join('; '));
  }
}
for (const p of ['Heute kam Jonas X vorbei. Auch Franzi X kam.', 'Heute ist Lena X Petersen krank. Der Ball gehört X.', 'Frau Anna Maria X kommt.', 'Heute hat Lena X von Öz bekommen.', 'Mutter: Anna X', 'Schulleiterin Anna X kommt.', 'Lena X, 7b']) row('Liste', NORMAL, p);
row('Liste', NORMAL, 'Heute hat Jonas X dabei. Das X liegt hier.', { free: true });
for (const p of ['Heute hat Jonas X dabei. Das X liegt hier.', 'Heute kam Jonas X vorbei. Auch Franzi X kam.']) { row('Wörter, die auch Namen sind', ASK, p); row('Nachnamen (jeder 9. der Zusatzliste)', gndLast, p); row('Nachnamen (jeder 9. der Hauptliste)', last, p); row('mehrdeutige Wörter', amb, p); }
row('kurze Namen', short, 'Tim hat Lena Fragen zu X gestellt.'); row('kurze Namen', short, 'Heute kam Lena X vorbei.');
const func = new Set(alt.names.STOP.split('|')); // „Der“, „Bei“: auch in 3.1.0 nie ein Name
row('Vornamen der Zusatzliste', firsts.filter((w) => !func.has(w.toLowerCase())), 'Heute hat Jonas Zeugnis dabei. Auch X Zeugnis kam.');

// ---------- 4. Testtexte ----------
out.push('', '## Alle Testtexte', '');
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, unitsOf(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['Alltagstext ohne Namen', unitsOf(ALLTAG)], ['Alltagstext mit Vornamen', unitsOf(ALLTAG_VORNAMEN)]);
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = [];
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
{ // Word-, Excel- und PDF-Dateien: Texteinheiten so, wie das Tool sie liest
  const files = [];
  (function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = path.join(dir, e.name); if (e.isDirectory()) { if (!/^out/.test(e.name) && e.name !== 'referenz') walk(p); } else if (/\.(docx|xlsx|pdf)$/i.test(e.name)) files.push(p); } })(here);
  const got = []; const skipped = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    const { page, ctx } = await newPage(); await startAnon(page);
    while (i < files.length) {
      const k = i++; const f = files[k];
      try {
        await loadIn(page, f, 30000);
        got[k] = await page.evaluate(() => { const D = window.__anon.app.doc; const pick = (u) => { const x = {}; for (const [a, b] of Object.entries(u)) if (['text', 'label', 'tcells', 'fixed', 'follows', 'joinNext', 'eol', 'part', 'page'].includes(a)) x[a] = b; return x; }; return { units: JSON.parse(JSON.stringify(D.units.map(pick))), metaNames: JSON.parse(JSON.stringify(D.metaNames || [])), linkTexts: D.linkTexts ? [...D.linkTexts] : undefined }; });
      } catch (e) { skipped.push(path.basename(f)); await page.reload(); await startAnon(page).catch(() => {}); }
    }
    await ctx.close();
  }));
  got.forEach((g, k) => { if (g) docs.push([path.relative(here, files[k]), g.units, { metaNames: g.metaNames, linkTexts: g.linkTexts }]); });
  out.push(`Word-, Excel- und PDF-Dateien: ${got.filter(Boolean).length} von ${files.length} gelesen${skipped.length ? ` (nicht lesbar, wie in 3.1.0: ${skipped.sort().join(', ')})` : ''}.`, '');
}
const seen = new Map();
for (const on of [true, false]) for (const mode of MODES) {
  const bad = []; let c = 0;
  for (const [name, u, extra] of docs) for (const exc of [[], ['Müller', 'Binder']]) {
    const r = cmp(u, on, mode, { exceptions: exc }, extra); if (r.bad.length) bad.push(`${name}: ${r.bad[0]}`);
    if (!exc.length && r.words.length) { c += r.words.length; seen.set(name, r.words.join(', ')); }
  }
  check(`${docs.length} Texte, ohne und mit Ausnahmen (${sw(on)}, ${mode}): ${c} Listenwörter frei, sonst alles gleich`, !bad.length, bad.slice(0, 6).join('; '));
}
out.push('', ...[...seen].map(([n, w]) => `- ${n}: ${w}`));

// ---------- 5. Zufallssätze ----------
out.push('', '## Zufallssätze', '');
{
  let seed = 4711; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const pick = (l) => l[Math.floor(rnd() * l.length)];
  const F = ['Lena', 'Tim', 'Anna', 'Jonas', 'Mila', 'Anna-Lena', 'Franzi', 'Lenas', 'LENA', 'Li', 'Rose', 'Kai']; const names = [...ASK, ...gndLast, ...last, ...amb, ...short];
  const low = ['hat', 'kam', 'von', 'vom', 'und', 'ist', 'der', 'mit', 'zu', 'fehlt', 'für', 'bei', 'gestern', 'oder', 'geb.']; const pre = ['Frau', 'Herr', 'Dr.', 'Schülerin', 'Liebe', 'Mutter:', 'A.', 'Die', 'Im', 'Heute', 'Familie', 'Praxis'];
  const sep = [' ', ' ', ' ', ' ', ' ', ' ', ' ', '  ', '\u00a0', ', ', '. ', '\n', '\t', ': ', ' – ', '-', '/', '; ', ' (']; const bad = []; let n = 0; let free = 0;
  for (let i = 0; i < 40000; i++) {
    const W = pick(NORMAL); const X = pick(names); const len = 3 + Math.floor(rnd() * 8); let t = '';
    for (let k = 0; k < len; k++) { const r = rnd(); let w = r < 0.28 ? pick(F) : r < 0.5 ? W : r < 0.62 ? X : r < 0.9 ? pick(low) : r < 0.96 ? pick(pre) : W + 's'; if (rnd() < 0.03) w = w.toUpperCase(); t += (k ? pick(sep) : '') + w; }
    if (i % 4 === 0) t = pick([`Heute hat ${pick(F)} ${W} dabei. ${t}`, `${t}. Dann hat ${pick(F)} ${W} geholt`, `${pick(F)} ${W} liegt heute wieder hier. ${pick(F)} ${X} kommt ${t}`, `Heute hat ${pick(F)} ${W} dabei. Das ${W} und ${pick(F)} ${X} sind da`]);
    if (rnd() < 0.4) t += `. ${W} fehlt.`;
    const r = cmp(unitsOf(t), i % 2 === 0, MODES[i % 3], i % 7 === 0 ? { manualTerms: [pick([W, X, `Lena ${W}`])] } : i % 11 === 0 ? { exceptions: [pick([W, X, 'Lena'])] } : {});
    n++; if (r.words.length) free++; if (r.bad.length) bad.push(`${t.replace(/\n/g, '⏎')}: ${r.bad.join(', ')}`);
  }
  check(`${n} Zufallssätze (alle Modi, an und aus, auch mit „Eigene Namen“ und Ausnahmen): ${free} mit freien Listenwörtern, sonst alles gleich`, !bad.length && free > 500, bad.slice(0, 5).join(' || '));
}

// ---------- 6. Eigene Namen, Umschalten, Dateiangaben ----------
out.push('', '## „Eigene Namen“, Umschalten, Tabellen, Dateiangaben', '');
{
  const T = 'Heute hat Lena Zeugnis Fieber. Jonas Zeugnis ist gut. Das Zeugnis liegt hier.'; const T2 = 'Heute hat Lena Zeugnis dabei. Jonas Zeugnis ist gut. Das Zeugnis liegt hier.';
  const same = (r) => !r.bad.length && !r.words.length;
  for (const on of [true, false]) for (const mode of MODES) {
    const l = `(${sw(on)}, ${mode})`;
    for (const t of [T, T2]) for (const m of [['Zeugnis'], ['Lena Zeugnis'], ['Jonas Zeugnis']]) { const r = cmp(unitsOf(t), on, mode, { manualTerms: m }); check(`„Eigene Namen“ ${m} ${l}: alles wie 3.1.0`, same(r), r.words + r.bad); }
    { const r = cmp(unitsOf('Lena Zeugnis ist heute krank. Zeugnis fehlt.'), on, mode, { orgTerms: ['Haus Zeugnis'] }); check(`Einrichtung „Haus Zeugnis“ ${l}: alles wie 3.1.0`, same(r)); }
    { const r = cmp(unitsOf(T2), on, mode, {}, { metaNames: [{ kind: 'person', name: 'Lena Zeugnis', where: 'Autor' }] }); check(`Autor der Datei heißt „Lena Zeugnis“ ${l}: alles wie 3.1.0`, same(r)); }
    { const r = cmp(unitsOf('Jonas Zeugnis ist gut. Das Zeugnis kommt.'), on, mode, { overrides: { '0:13': false } }); check(`Stelle „Jonas Zeugnis“ ausgeschaltet ${l}: „Jonas“ bleibt aus wie 3.1.0`, !r.bad.length && !r.n.hits[0].on, r.bad.join()); }
    const rows = [['Name', 'Vorname', 'Nachname', 'Bemerkung'], ['Lena Zeugnis', 'Lena', 'Zeugnis', 'Heute hat Lena Zeugnis dabei.'], ['Tim Geburtstag', 'Tim', 'Geburtstag', '–']];
    const units = rows.flatMap((r, ri) => r.map((text, c) => ({ text, tcells: [{ t: 'csv', r: ri, c }] })));
    for (const col of ['bisher', 'name', 'ganz', '']) { const r = cmp(units, on, mode, col ? { colTreat: Object.fromEntries([0, 1, 2, 3].map((c) => [`csv|${c}`, col])) } : {}); check(`Tabelle, Spalten ${col || 'Vorschlag'} ${l}: alles wie 3.1.0`, same(r), r.words + r.bad); }
  }
}

// ---------- 7. Oberfläche ----------
out.push('', '## Oberfläche (Chromium)', '');
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const PREL = '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
const LINES = ['Jonas Zeugnis ist gut. Das Zeugnis kommt am Freitag.', 'Lena Knopf fehlt.', 'Frau Anna Maria Pinsel kommt.'];
const wp = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`;
const docx = async (creator) => {
  const z = new JSZip(); const f = {
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
    '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="word/document.xml"/><Relationship Id="r2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'docProps/core.xml': `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Zeugnis Jonas</dc:title><dc:creator>${creator}</dc:creator></cp:coreProperties>`,
    'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${LINES.map(wp).join('')}<w:p><w:hyperlink w:anchor="ziel" w:tooltip="Zeugnis Jonas"><w:r><w:t>hier</w:t></w:r></w:hyperlink></w:p></w:body></w:document>` };
  for (const [n, c] of Object.entries(f)) z.file(n, X + c); return z.generateAsync({ type: 'nodebuffer' });
};
const FILES = { 'text.txt': LINES.join('\n') + '\n', 'brief.docx': await docx('Mila Okonkwo'), 'autor.docx': await docx('Lena Zeugnis') };
for (const [n, c] of Object.entries(FILES)) fs.writeFileSync(path.join(outDir, n), c);
async function open(file, on, mode, html = HTML) {
  const { page, ctx } = await newPage(html); await startAnon(page, mode);
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  if (!on) await page.uncheck('#opt-unsureOn');
  await loadIn(page, file); if ((await page.evaluate(() => window.__anon.app.screen)) !== 'a2') await goTo(page, 'a2');
  await columnsAsBefore(page); return { page, ctx };
}
const allText = async (f) => { if (/\.txt$/.test(f)) return fs.readFileSync(f, 'utf8'); const z = await JSZip.loadAsync(fs.readFileSync(f)); return (await Promise.all(Object.values(z.files).filter((e) => !e.dir).map((e) => e.async('string')))).join('\n'); };
const textOf = (page) => page.evaluate(() => window.__anon.app.doc.units.map((u) => u.text).join('\n'));
const cases = [];
for (const on of [true, false]) for (const file of Object.keys(FILES)) for (const mode of MODES) cases.push(async (chk) => {
  const src = path.join(outDir, file); const ext = file.split('.').pop(); const l = `${file}, ${mode}, ${sw(on)}`; const res = {};
  for (const [v, html] of [['alt', OLD_HTML], ['neu', HTML]]) {
    const base = path.join(outDir, `${file.replace('.', '-')}-${mode}-${sw(on)}-${v}`);
    const { page, ctx } = await open(src, on, mode, html); const o = res[v] = { base };
    o.orig = await textOf(page);
    o.qs = await page.evaluate(() => window.__anon.questions().map((q) => [q.kind, q.id, q.kind === 'rest' ? q.words.map((w) => w.word) : q.word || q.name || '']));
    o.persons = await page.evaluate(() => [...window.__anon.app.result.entities.values()].map((e) => `${e.label}: ${e.display}`));
    await ackAll(page);
    if (mode === 'reversible') { await (await saveKey(page)).saveAs(base + '.json'); o.key = fs.readFileSync(base + '.json', 'utf8'); }
    await waitPreview(page); o.leaks = await page.evaluate(() => window.__anon.app.preview.leaks.map((x) => x.word));
    await (await exportWithAck(page, ext)).dl.saveAs(`${base}.${ext}`); o.text = await allText(`${base}.${ext}`); await ctx.close();
  }
  const { alt: a, neu: n } = res; const free = file !== 'autor.docx';
  const strip = (s) => s.replace(/[A-Z0-9]{4}(?=<\/vt:lpwstr>)/g, '');
  chk(`${l}: dieselben Fragen wie 3.1.0`, JSON.stringify(a.qs) === JSON.stringify(n.qs), JSON.stringify([a.qs, n.qs]));
  if (!free) { // Der Autor heißt so: Das Wort ist ein Name, alles wie 3.1.0
    chk(`${l}: „Zeugnis“ bleibt ersetzt, gespeicherte Datei und Schlusscheck wie 3.1.0`, !/Zeugnis/.test(n.text) && strip(a.text) === strip(n.text) && a.leaks.join() === n.leaks.join() && a.persons.join() === n.persons.join(), n.leaks.join());
  } else {
    const want = ext === 'docx' ? 3 : 2; // zwei Stellen im Text, bei Word dazu der Link-Hinweis
    chk(`${l}: gespeicherte Datei enthält „Zeugnis“ ${want}-mal, keinen Namen, 3.1.0 enthielt es nicht`, n.text.split('Zeugnis').length === want + 1 && !/Zeugnis/.test(a.text) && !/Jonas|Lena|Knopf|Anna|Maria|Pinsel|Okonkwo/.test(n.text), n.text.slice(0, 300));
    chk(`${l}: Schlusscheck meldet nichts, Person heißt „Jonas“, Buchstaben wie 3.1.0`, !n.leaks.length && !a.leaks.length && a.persons.map((x) => x.replace('Jonas Zeugnis', 'Jonas')).join() === n.persons.join() && n.persons.some((x) => / ?Jonas$/.test(x)), `${n.leaks.join()} ${n.persons.join('; ')}`);
  }
  if (mode !== 'reversible') return;
  chk(`${l}: Schlüsseldatei ${free ? 'ohne' : 'mit'} „Zeugnis“`, n.key.includes('Zeugnis') === !free && a.key.includes('Zeugnis'));
  for (const [v, html] of [['3.2.0', HTML], ['3.1.0', OLD_HTML]]) {
    const b = await newPage(html); await b.page.click('#go-restore');
    await b.page.setInputFiles('#rb-file', `${n.base}.${ext}`); await b.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
    await b.page.setInputFiles('#rb-key', n.base + '.json'); await b.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
    await b.page.click('#rb-btn-check'); await rbConfirm(b.page, true); await b.page.click('#r2-next');
    const dl = b.page.waitForEvent('download'); await b.page.click('#rb-btn-save'); const back = `${n.base}-zurueck-${v}.${ext}`; await (await dl).saveAs(back); await b.ctx.close();
    const c = await newPage(); await startAnon(c.page); await loadIn(c.page, back); const got = await textOf(c.page); await c.ctx.close();
    chk(`${l}: Rückbau mit ${v} genau wie das Original`, got === n.orig, got);
  }
});
{ // nachträglich als Name eingetragen: überall ersetzt, wie 3.1.0
  cases.push(async (chk) => {
    const { page, ctx } = await open(path.join(outDir, 'text.txt'), true, 'person');
    const rep = () => page.evaluate(() => { const r = window.__anon.app.result; return r.hits.filter((x) => x.on).map((x) => r.fullText.slice(x.s, x.e)).join('|'); });
    const one = await rep(); await page.evaluate(() => { const A = window.__anon; A.app.state.manualTerms.push('Zeugnis'); A.runAnalysis(); }); const two = await rep();
    await page.evaluate(() => { const A = window.__anon; A.app.state.manualTerms.pop(); A.runAnalysis(); }); const three = await rep(); await ctx.close();
    chk('„Zeugnis“ unter „Eigene Namen“ eingetragen: überall ersetzt; wieder entfernt: wie vorher', !one.includes('Zeugnis') && two.split('Zeugnis').length === 3 && one === three, `${one} / ${two} / ${three}`);
  });
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...x) => res[k].push(x)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const r of res) for (const x of r) check(...x);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));
out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'WOERTER-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
