// Namensliste (seit Version 2.14.0) und Klicks: Klicks zählen, Gleichheit mit der Vorversion nachweisen (seit 2.15.0 gegen 2.14.0).
// 1) 61 Abschnitte (tests/korpus…korpus4) und 8 Dateien in der Oberfläche beider Versionen, der Nutzer entscheidet immer
//    richtig (⟦…⟧ = Name), „Unsichere Treffer ersetzen“ an und aus. Pflicht je Dokument: gleiche Stellen, gleiche Antworten,
//    gleiche Ausgabe- und Schlüsseldatei, nie mehr Klicks für Namensfragen. Ausnahme seit 2.15.0: die Dokumente in ERLAUBT, dort
//    sind genau die genannten Wörter zusätzlich ersetzt oder in der Sammelfrage, kein Wort weniger. Korpus 5 einzeln.
// 2) Reihenfolge und Rücknahme der Antworten wie bei Einzelfragen in derselben Reihenfolge.
// 3) Bedienung der Liste.
// Aufruf: node tests/klicks-test.mjs <index-2.14.0.html>   (Ergebnis: tests/KLICKS-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, loadIn, goTo, answerShown, batchToEnd, columnsAsBefore, waitCheck, savePoints, saveKey, ackAll, exportWithAck, rbConfirm, rbNext } from './ui-helpers.mjs';
import { cached, flush, refNote, shaOf, fileSha } from './referenz.mjs';
import { PERSONS, TRAPS } from './fixtures-src.mjs';

const require = createRequire(import.meta.url);
const JSZip = require('jszip');
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.join(here, '..', 'index.html');
const OLD = process.argv[2];
if (!OLD || !fs.existsSync(OLD)) { console.error('Aufruf: node tests/klicks-test.mjs <index-2.14.0.html>'); process.exit(2); }
const outDir = path.join(here, 'out-klicks');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const report = [];
const log = (s) => { report.push(s); console.log(s); };
let ok = 0;
const bad = [];
function check(name, cond, detail = '') {
  if (cond) ok++; else bad.push(name);
  log(`- ${cond ? 'OK' : 'FEHLER'}: ${name}${detail ? ' – ' + detail : ''}`);
}
const requests = [];
const errors = [];
const browser = await pw.chromium.launch();
async function newPage(html = NEW, viewport = { width: 1366, height: 625 }) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce', acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + path.resolve(html));
  return { page, ctx };
}
async function open(html, file, { unsure = true, mode = 'person', viewport } = {}) {
  const pg = await newPage(html, viewport);
  await startAnon(pg.page, mode);
  if (!unsure) { if (await pg.page.isHidden('#advanced')) await pg.page.click('#tgl-adv'); await pg.page.uncheck('#opt-unsureOn'); }
  await loadIn(pg.page, file);
  await goTo(pg.page, 'a2');
  if (await pg.page.$('#col-ok')) await pg.page.click('#col-ok');
  return pg;
}
const textFile = (name, text) => { const p = path.join(outDir, name); fs.writeFileSync(p, text); return p; };
async function parallel(list, n, fn) {
  const res = new Array(list.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; res[k] = await fn(list[k], k); } }));
  return res;
}
// Zustand: Stellen, Antworten, Reihenfolge samt gemerkter Wirkung (für die Rücknahme), Umschaltungen, Listen
// Seit 2.15.2 enthält die Kennung der Sammelfrage auch die Stellen („r:zeller@0:10“); für den Vergleich mit alten Versionen
// wird sie auf ihre Wörter gekürzt („r:zeller“). Alle anderen Kennungen bleiben unverändert.
const kurz = (id) => (id.startsWith('r:') ? id.replace(/@[\d:,]+(?=\||$)/g, '') : id);
const state = (page) => page.evaluate(() => {
  const { app } = window.__anon;
  const kurz = (id) => (id.startsWith('r:') ? id.replace(/@[\d:,]+(?=\||$)/g, '') : id);
  const s = (o) => JSON.stringify(Object.entries(o).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  return { stellen: app.result.hits.map((h) => h.key + (h.on ? '+' : '-')).join(' '),
    antworten: [...app.answers].map(([id, v]) => [kurz(id), v]).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((x) => x.join('=')).join(' '),
    log: JSON.stringify([...app.answerLog].sort((a, b) => a[1].seq - b[1].seq).map(([id, x]) => [kurz(id), x])),
    umschaltungen: s(app.state.overrides), listen: JSON.stringify([app.state.manualTerms, app.state.orgTerms, app.state.exceptions]) };
});
const diffOf = (a, b, keys = Object.keys(a)) => keys.filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
// Ausgabe („Person A“ und rückbaufähig) und Schlüsseldatei; feste Kennung, Version und Zeit ausgenommen
async function outputs(page) {
  const out = async () => page.evaluate(async () => {
    const A = window.__anon;
    A.app.kennung = 'TST1';
    const k = A.app.doc.kind === 'pdf' ? 'docx' : A.app.doc.kind;
    const o = await A.buildOutput(k);
    return o.zip ? Array.from(o.bytes) : o.text;
  });
  const sha = (x) => shaOf(Buffer.from(x));
  const person = sha(await out());
  await goTo(page, 'a1');
  await page.check('input[name=mode][value="reversible"]');
  await goTo(page, 'a3');
  const rev = sha(await out());
  const dl = await saveKey(page);
  const key = JSON.parse(fs.readFileSync(await dl.path(), 'utf8').replace(/^\uFEFF/, ''));
  for (const k of ['toolVersion', 'version', 'erstellt', 'kennung']) delete key[k];
  return { person, rueckbau: rev, schluessel: sha(JSON.stringify(key)), felder: Object.keys(key).join(',') };
}

// ---------- 1. Dokumente ----------
const docs = [];
for (const n of ['', '2', '3', '4', '5']) {
  const { SECTIONS } = await import(`./korpus${n}/korpus${n}-quelle.mjs`);
  for (const [id, src] of Object.entries(SECTIONS)) {
    // ⟦…⟧ entfernen und die Spannen merken
    let text = '';
    const spans = [];
    for (const part of src.split(/(⟦[^⟧]*⟧)/)) {
      const m = /^⟦([^⟧]*)⟧$/.exec(part);
      if (m) { spans.push([text.length, text.length + m[1].length]); text += m[1]; } else text += part;
    }
    docs.push({ group: `korpus${n}`, name: `${n || '1'}-${id}`, file: textFile(`${n || '1'}-${id}.txt`, text), truth: { spans, text } });
  }
}
const nText = docs.filter((d) => d.group !== 'korpus5').length;
{
  const fx = (d, f) => path.join(here, d, f);
  const parts = [...new Set(Object.values(PERSONS).flatMap((p) => (p.name || '').split(/[\s-]+/)).filter((w) => w.length > 1 && !/^(von|Al)$/.test(w)))];
  const traps = [...TRAPS, { word: 'Rose', context: 'Die Rose auf' }, { word: 'Winter', context: 'im Winter' }];
  const st = JSON.parse(fs.readFileSync(fx('fixtures-spaltenwahl', 'stammdaten-wahrheit.json'), 'utf8'));
  const cols = st.headers.map((x, i) => (/Nachname|Vorname|Rufname/.test(x) ? i : -1)).filter((i) => i >= 0);
  const stParts = [...new Set(st.rows.flatMap((r) => cols.map((i) => String(r[i] ?? ''))).flatMap((x) => x.split(/[\s-]+/)).filter((w) => w.length > 1))];
  for (const [d, f, names, trap] of [['fixtures', 'protokoll.docx', parts, traps], ['fixtures', 'protokoll.pdf', parts, traps], ['fixtures-traeger', 'anmeldung.docx', [], []], ['fixtures-traeger', 'anmeldung.pdf', [], []],
    ['fixtures', 'mitarbeiter.xlsx', parts, traps], ['fixtures', 'mitarbeiter.csv', parts, traps], ['fixtures-spaltenwahl', 'stammdaten.xlsx', stParts, []], ['fixtures-spaltenwahl', 'stammdaten.csv', stParts, []]]) {
    docs.push({ group: 'Dateien', name: f, file: fx(d, f), truth: { names, traps: trap } });
  }
}
// Entscheidung des Nutzers: Wort „Name“, wenn eine seiner Stellen ein markierter Name ist; Stelle, wenn sie es ist
const setTruth = (page, truth) => page.evaluate((t) => {
  const ft = window.__anon.app.result.fullText;
  let spans = t.spans;
  if (spans) { if (ft.replace(/\r/g, '') !== t.text && !ft.startsWith(t.text)) throw new Error('Text weicht ab, Spannen passen nicht'); } else {
    spans = [];
    for (const w of t.names) for (let i = ft.indexOf(w); i >= 0; i = ft.indexOf(w, i + 1)) {
      if (/[\p{L}]/u.test(ft[i - 1] || ' ') || /[\p{L}]/u.test((ft[i + w.length] || ' ').replace('s', ' '))) continue;
      const trap = t.traps.some((x) => x.word === w && ft.slice(Math.max(0, i - 40), i + w.length + 40).replace(/\s+/g, ' ').includes(x.context) && ft.slice(Math.max(0, i - x.context.length), i + w.length + x.context.length).replace(/\s+/g, ' ').includes(x.context));
      if (!trap) spans.push([i, i + w.length]);
    }
  }
  const real = (h) => spans.some(([s, e]) => h.s < e && h.e > s);
  window.__soll = (id) => {
    const q = window.__anon.questions().find((x) => x.id === id);
    if (q.kind === 'word') return (q.neinHits.length ? q.neinHits : q.hits).some(real);
    if (q.kind === 'place') return real(q.hit);
    return true;
  };
  window.__restNames = () => { const q = window.__anon.questions().find((x) => x.kind === 'rest'); return q ? q.words.filter((w) => spans.some(([s, e]) => ft.slice(s, e).split(/[\s-]+/).includes(w.word))).map((w) => w.key) : []; };
}, truth);
// Alle Fragen richtig beantworten, jeden Klick zählen: {name: Klicks für Namensfragen, alle, fragen, listen}
async function answerRight(page) {
  const c = { name: 0, alle: 0, sammel: 0, woerter: null, fragen: 0, listen: 0, zeilen: 0 };
  for (let i = 0; i < 400; i++) {
    const rows = await page.$('#q-batch') ? await page.$$eval('#batch-list .batchrow', (l) => l.map((x) => ({ id: x.dataset.id, on: x.querySelector('input').checked, want: window.__soll(x.dataset.id) }))) : null;
    if (rows) {
      // billigerer Weg: einzeln oder „Alle anhaken“ (gilt nur für die erste Gruppe) und die falschen wieder weg
      let clicks = rows.filter((r) => r.on !== r.want).length;
      const all = await page.$('#batch-all');
      if (all) {
        await all.click();
        const after = await page.$$eval('#batch-list .batchrow', (l) => l.map((x) => ({ id: x.dataset.id, on: x.querySelector('input').checked, want: window.__soll(x.dataset.id) })));
        const viaAll = 1 + after.filter((r) => r.on !== r.want).length;
        if (viaAll < clicks) clicks = viaAll; else await page.click('#batch-all');
      }
      const before = await page.evaluate(() => window.__anon.app.answers.size);
      await answerShownBy(page, rows);
      c.fragen += (await page.evaluate(() => window.__anon.app.answers.size)) - before;
      c.name += clicks + 1; c.alle += clicks + 1; c.listen++; c.zeilen = Math.max(c.zeilen, rows.length);
      continue;
    }
    const cur = await page.evaluate(() => { const A = window.__anon; const r = A.shownQuestion(); const q = r.idx >= 0 ? A.questions().find((x) => x.id === r.ids[r.idx]) : null; return q && !A.answerOf(q) ? { kind: q.kind, yes: q.kind === 'rest' ? window.__restNames() : window.__soll(q.id) } : null; });
    if (!cur) return c;
    if (cur.kind === 'rest') {
      c.sammel++;
      if (!c.woerter) c.woerter = await page.evaluate(() => window.__anon.questions().find((x) => x.kind === 'rest').words.map((w) => w.word));
      if (cur.yes.length) await page.click(`#rest-list li[data-key=${JSON.stringify(cur.yes[0])}] button[data-act="name"]`); else await page.click('#q-no');
    } else {
      await page.click(cur.yes ? '#q-yes' : '#q-no');
      if (cur.kind === 'word' || cur.kind === 'place') { c.name++; c.fragen++; }
    }
    c.alle++;
  }
  throw new Error('Fragen nehmen kein Ende: ' + JSON.stringify(await page.evaluate(() => [window.__restNames(), window.__anon.app.state.manualTerms, window.__anon.questions().map((q) => q.id)])));
}
async function answerShownBy(page, rows) { const m = new Map(rows.map((r) => [r.id, r.want])); await answerShown(page, (id) => m.get(id)); }
async function play(html, d, unsure) {
  const { page, ctx } = await open(html, d.file, { unsure });
  await setTruth(page, d.truth);
  const c = await answerRight(page);
  const st = await state(page);
  const ersetzt = await page.evaluate(() => { const r = window.__anon.app.result; const on = r.hits.filter((h) => h.on); return [...r.fullText.matchAll(/[\p{L}\p{M}]+/gu)].filter((m) => on.some((h) => h.s < m.index + m[0].length && h.e > m.index)).map((m) => `${m.index}:${m[0]}`); });
  const ans = new Map((await page.evaluate(() => [...window.__anon.app.answers])).map(([id, v]) => [kurz(id), v]));
  const order = JSON.parse(st.log).map(([id]) => [id, ans.get(id)]);
  const out = await outputs(page);
  await ctx.close();
  return { klicks: c, st, order, out, ersetzt };
}
log('# Klicks beim Prüfen und gleiches Ergebnis (Version 2.15.0 gegen 2.14.0)');
log('');
log(`Oberfläche in Chromium, Modus „Person A“, je Dokument von vorn; der Nutzer entscheidet immer richtig. ${nText} Abschnitte aus tests/korpus, korpus2, korpus3, korpus4 als TXT und ${docs.filter((d) => d.group === 'Dateien').length} Dateien, dazu korpus5 einzeln. In der Liste wird der billigere Weg gezählt („Alle anhaken“ oder einzeln) plus „Übernehmen“. Alle Namen sind erfunden.`);
log('');
// Erlaubte Unterschiede zu 2.14.0 (Version 2.15.0, häufige Namen zurückholen): Dokument -> zusätzlich ersetzt / in der Sammelfrage
const ERLAUBT = {
  '1-rundmail': 'ersetzt –; Sammelfrage Büro', // Version 3.4.0: „Petra Lang⏎Büro …“, Wort nach Vorname und Zeilenwechsel wird gefragt
  '2-notiz': 'ersetzt Reuter; Sammelfrage Reuter', // in der Sammelfrage gezeigt, dort „Name“ gewählt
  '2-konferenz': 'ersetzt Ben; Sammelfrage –',
  '3-liste': 'ersetzt Hummel; Sammelfrage Hummel',
  '3-notiz': 'ersetzt Storch, Lechner; Sammelfrage Storch, Lechner',
};
const jobs = [true, false].flatMap((unsure) => docs.map((d) => ({ d, unsure })));
const res = await parallel(jobs, 4, async ({ d, unsure }) => {
  // (PDF: wird vor jedem Testlauf neu gedruckt und trägt die Uhrzeit, deshalb ohne Prüfsumme)
  const key = `${path.basename(d.file)}|${/\.pdf$/.test(d.file) ? 'pdf' : fileSha(d.file).slice(0, 16)}|${unsure ? 'an' : 'aus'}|${shaOf(JSON.stringify(d.truth)).slice(0, 12)}`;
  const alt = await cached('klicks', OLD, key, async () => { const r = await play(OLD, d, unsure); return { klicks: r.klicks, stellen: shaOf(r.st.stellen), umschaltungen: shaOf(r.st.umschaltungen), listen: r.st.listen, antworten: shaOf(r.st.antworten), nAntworten: r.order.length, out: r.out, ersetzt: r.ersetzt }; });
  const r = await play(NEW, d, unsure);
  const neu = { klicks: r.klicks, stellen: shaOf(r.st.stellen), umschaltungen: shaOf(r.st.umschaltungen), listen: r.st.listen, antworten: shaOf(r.st.antworten), nAntworten: r.order.length, out: r.out, ersetzt: r.ersetzt };
  const da = new Set(alt.ersetzt); const dn = new Set(neu.ersetzt);
  const w0 = alt.klicks.woerter || []; const w1 = neu.klicks.woerter || [];
  const plus = { ersetzt: neu.ersetzt.filter((x) => !da.has(x)).map((x) => x.replace(/^\d+:/, '')), sammel: w1.filter((x) => !w0.includes(x)) };
  const weg = [...alt.ersetzt.filter((x) => !dn.has(x)).map((x) => x.replace(/^\d+:/, '')), ...w0.filter((x) => !w1.includes(x) && !neu.ersetzt.some((y) => y.replace(/^\d+:/, '') === x))];
  if (process.env.ANON_REF) { flush(); console.error(`${d.name} ${unsure ? 'an' : 'aus'} ${Math.round(process.uptime())} s`); }
  return { d, unsure, alt, neu, plus, weg, diff: [...diffOf(alt, neu, ['stellen', 'umschaltungen', 'listen', 'antworten', 'nAntworten']), ...diffOf(alt.out, neu.out)], order: r.order };
});
flush(); // Referenz schon jetzt sichern
const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const sum = (l) => l.reduce((a, b) => a + b, 0);
const three = (l) => `${String(median(l)).replace('.', ',')} / ${Math.max(...l)} / ${sum(l)}`;
for (const unsure of [true, false]) {
  const R = res.filter((r) => r.unsure === unsure);
  log(`## 1${unsure ? 'a' : 'b'}. „Unsichere Treffer ersetzen“ ${unsure ? 'an' : 'aus'}`);
  log('');
  log('Je Zelle: Median / Höchstwert / Summe der Klicks je Dokument.');
  log('');
  log('| Gruppe | Dokumente | Namensfragen vorher | Namensfragen nachher | alle Klicks vorher | alle Klicks nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher | Dokumente mit Liste |');
  log('|---|---|---|---|---|---|---|---|---|---|---|');
  for (const [name, g] of [['korpus', R.filter((r) => r.d.group === 'korpus')], ['korpus2', R.filter((r) => r.d.group === 'korpus2')], ['korpus3', R.filter((r) => r.d.group === 'korpus3')], ['korpus4', R.filter((r) => r.d.group === 'korpus4')], [`**alle ${nText} Texte**`, R.filter((r) => !/Dateien|korpus5/.test(r.d.group))], ['**8 Dateien**', R.filter((r) => r.d.group === 'Dateien')], ['korpus5', R.filter((r) => r.d.group === 'korpus5')]]) {
    log(`| ${name} | ${g.length} | ${three(g.map((r) => r.alt.klicks.name))} | ${three(g.map((r) => r.neu.klicks.name))} | ${three(g.map((r) => r.alt.klicks.alle))} | ${three(g.map((r) => r.neu.klicks.alle))} | ${three(g.map((r) => r.alt.klicks.sammel))} | ${three(g.map((r) => r.neu.klicks.sammel))} | ${three(g.map((r) => (r.alt.klicks.woerter || []).length))} | ${three(g.map((r) => (r.neu.klicks.woerter || []).length))} | ${g.filter((r) => r.neu.klicks.listen).length} |`);
  }
  log('');
  log('| Datei | Namensfragen: Klicks vorher | nachher | alle Klicks vorher | nachher |');
  log('|---|---|---|---|---|');
  for (const r of R.filter((x) => x.d.group === 'Dateien')) log(`| ${r.d.name} | ${r.alt.klicks.name} | ${r.neu.klicks.name} | ${r.alt.klicks.alle} | ${r.neu.klicks.alle} |`);
  log('');
  log('| Korpus 5 | Namensfragen vorher | nachher | Sammelfrage: Klicks vorher | nachher | Wörter vorher | nachher |');
  log('|---|---|---|---|---|---|---|');
  for (const r of R.filter((x) => x.d.group === 'korpus5')) log(`| ${r.d.name} | ${r.alt.klicks.name} | ${r.neu.klicks.name} | ${r.alt.klicks.sammel} | ${r.neu.klicks.sammel} | ${(r.alt.klicks.woerter || []).length} | ${(r.neu.klicks.woerter || []).length} |`);
  log('');
  log('Fünf Dokumente mit den meisten Klicks für Namensfragen nachher: ' + [...R].sort((a, b) => b.neu.klicks.name - a.neu.klicks.name || b.alt.klicks.name - a.alt.klicks.name).slice(0, 5).map((r) => `${r.d.name} ${r.alt.klicks.name} → ${r.neu.klicks.name}`).join('; '));
  log('');
  const an = unsure ? 'an' : 'aus';
  const plusOf = (r) => `ersetzt ${r.plus.ersetzt.join(', ') || '–'}; Sammelfrage ${r.plus.sammel.join(', ') || '–'}`;
  const F = R.filter((r) => r.d.group !== 'korpus5'); // korpus5 enthält absichtlich neue Namen, nur zählen
  const d = F.filter((r) => r.diff.length && !ERLAUBT[r.d.name]);
  check(`${an}: ${F.length - Object.keys(ERLAUBT).length} Dokumente – gleiche Stellen, gleiche Umschaltungen, gleiche Antworten, gleiche Listen, Ausgabe („Person A“ und rückbaufähig) und Schlüsseldatei gleich`, !d.length && R.every((r) => /entit|person|eintr|platzhalter/i.test(r.neu.out.felder)), d.slice(0, 5).map((r) => `${r.d.name}: ${r.diff.join(', ')} (${plusOf(r)})`).join('; ') || `${sum(F.map((r) => r.neu.nAntworten))} Antworten verglichen; Schlüsseldatei mit ${R[0].neu.out.felder}`);
  for (const [name, want] of Object.entries(ERLAUBT)) { const r = F.find((x) => x.d.name === name); check(`${an}: ${name} – erlaubter Unterschied: ${want}`, !!r && plusOf(r) === want, r ? plusOf(r) : 'fehlt'); }
  const w = R.filter((r) => r.weg.length);
  check(`${an}: kein Wort weniger ersetzt oder in der Sammelfrage als in der Vorversion (auch korpus5)`, !w.length, w.map((r) => `${r.d.name}: ${r.weg.join(', ')}`).join('; '));
  const m = F.filter((r) => r.neu.klicks.name > r.alt.klicks.name || (r.neu.klicks.alle > r.alt.klicks.alle && !ERLAUBT[r.d.name]));
  check(`${an}: kein Dokument braucht mehr Klicks für Namensfragen als vorher; mehr Klicks insgesamt nur die ${Object.keys(ERLAUBT).length} Dokumente mit erlaubtem Unterschied (Sammelfrage)`, !m.length, m.map((r) => `${r.d.name} ${r.alt.klicks.name} → ${r.neu.klicks.name}`).join('; '));
  log('');
}

// ---------- 2. Reihenfolge und Rücknahme ----------
log('## 2. Reihenfolge der Antworten und Rücknahme wie bei Einzelfragen in dieser Reihenfolge');
log('');
{
  const list = res.filter((r) => r.neu.klicks.listen);
  // Antworten einzeln geben (2.14.0): genau die Reihenfolge, in der die neue Version sie gespeichert hat
  const single = (page, steps) => page.evaluate((s) => { const A = window.__anon; const kurz = (id) => (id.startsWith('r:') ? id.replace(/@[\d:,]+(?=\||$)/g, '') : id); for (const [id, v] of s) { const q = A.questions().find((x) => kurz(x.id) === id); if (!q) throw new Error('Frage fehlt: ' + id + ' statt ' + A.questions().map((x) => x.id).join(' ') + ' Listen ' + JSON.stringify([A.app.state.manualTerms, [...A.app.answers]])); A.answer(q, v === 'ja'); } }, steps);
  const flipOf = (order) => order.filter(([id]) => /^[ph]:/.test(id)).filter((x, i) => i % 2 === 0);
  const rows = await parallel(list, 4, async (r) => {
    const n = await open(NEW, r.d.file, { unsure: r.unsure });
    await setTruth(n.page, r.d.truth);
    await answerRight(n.page);
    const n1 = await state(n.page);
    const order = JSON.parse(n1.log).map(([id]) => id);
    const val = new Map(r.order);
    const steps = order.map((id) => [id, val.get(id)]);
    // Rücknahme: jede zweite Namens-Antwort über die Liste umdrehen, danach alles wieder zurück
    const flip = flipOf(steps);
    const viaList = async (map) => {
      await n.page.evaluate(() => window.__anon.showQ('b:namen'));
      // nur die geänderten Zeilen anklicken, wie ein Mensch; ist der Haken schon mit seinem Wort verschwunden, gibt es nichts zu tun
      for (const [id, v] of map) { const b = n.page.locator(`#batch-list .batchrow[data-id=${JSON.stringify(id)}] input`); if (await b.count()) await b.setChecked(v); }
      await batchToEnd(n.page);
      await n.page.click('#q-batch');
    };
    const m1 = new Map(flip.map(([id, v]) => [id, v !== 'ja']));
    await viaList(m1);
    const n2 = await state(n.page);
    await n.ctx.close();
    // Dokumente mit erlaubtem Unterschied: Einzelfragen in der neuen Version selbst (sonst andere Treffer)
    const o = await open(r.diff.length ? NEW : OLD, r.d.file, { unsure: r.unsure });
    // Sammelfrage „Name“ ist keine gespeicherte Antwort, sie nimmt Wörter in die Liste auf: vor „Kein Name dabei“ nachziehen
    await single(o.page, steps.filter(([id]) => !/^r:/.test(id)));
    const extra = JSON.parse(n1.listen)[0];
    const st0 = JSON.parse(n1.log).filter(([, x]) => x.meta).flatMap(([, x]) => x.meta.added);
    for (const w of extra) if (!st0.includes(w)) await o.page.evaluate((t) => window.__anon.addManual(t), w);
    await single(o.page, steps.filter(([id]) => /^r:/.test(id)));
    const o1 = await state(o.page);
    // Reihenfolge wie beim Übernehmen: Fragen der Liste von oben nach unten (questions())
    const qOrder = await o.page.evaluate(() => window.__anon.questions().filter((q) => q.kind === 'word' || q.kind === 'place').map((q) => q.id));
    for (const id of qOrder) {
      if (!m1.has(id)) continue;
      const there = await o.page.evaluate((x) => window.__anon.questions().some((q) => q.id === x), id);
      if (there) await single(o.page, [[id, m1.get(id) ? 'ja' : 'nein']]);
      // Regel „Info an Sommer“: genau eine Stelle nach einer Präposition und keine freie Stelle -> die Antwort gilt gleich mit
      await o.page.evaluate(([x, shown]) => { const A = window.__anon; const q = A.questions().find((y) => y.id === x);
        if (!q || q.kind !== 'word' || A.app.answers.get(x) !== 'ja' || q.hits.length || q.neinHits.length !== 1) return;
        const p = A.questions().find((y) => y.id === 'h:' + q.neinHits[0].key);
        if (p && !shown.includes(p.id) && !A.app.answers.get(p.id)) A.answer(p, true); }, [id, qOrder]);
    }
    const o2 = await state(o.page);
    await o.ctx.close();
    return { name: `${r.d.name} (${r.unsure ? 'an' : 'aus'})`, d1: diffOf(n1, o1), d2: diffOf(n2, o2), flips: flip.length, steps: steps.length };
  });
  check(`${rows.length} Dokumente mit Liste: Reihenfolge (seq) und gemerkte Wirkung jeder Antwort gleich wie einzeln in 2.14.0`, rows.every((r) => !r.d1.length), rows.filter((r) => r.d1.length).map((r) => `${r.name}: ${r.d1.join(', ')}`).join('; ') || `${sum(rows.map((r) => r.steps))} Antworten, dazu Umschaltungen und Listen gleich`);
  check(`… und nach dem Umdrehen jeder zweiten Antwort über die Liste gleich wie „Antwort ändern“ der Einzelfragen`, rows.every((r) => !r.d2.length), rows.filter((r) => r.d2.length).map((r) => `${r.name}: ${r.d2.join(', ')}`).join('; ') || `${sum(rows.map((r) => r.flips))} geänderte Antworten`);
  log('');
}

// ---------- 3. Bedienung der Liste ----------
log('## 3. Bedienung der Liste');
log('');
const T2 = 'Bauer kommt morgen.\nKoch bringt Kuchen mit.\n';
const T3 = T2 + 'Fuchs schreibt das Protokoll.\n';
const TS1 = 'Info an Sommer wegen der Liste.\n' + T3;
const TS2 = TS1 + 'Später noch einmal Info an Sommer geben.\n';
const TA = 'Frau Rose ist da.\nDie Rose blüht.\nEine Rose fehlt.\nRose kommt.\n' + T2 + 'Frank Winter leitet die Gruppe.\nIm Winter ist es kalt.\nMit Winter reden.\n';
const LONG = 'Frank Winter leitet die Gruppe.\n' + Array.from({ length: 30 }, (_, i) => `Punkt ${i + 1}: Mit Winter reden.\nPunkt ${i + 1}b: Im Winter ist es kalt.\n`).join('');
const rowsOf = (page) => page.$$eval('#batch-list .batchrow', (l) => l.map((x) => ({ id: x.dataset.id, text: x.querySelector('mark').textContent, on: x.querySelector('input').checked })));
const tick = async (page, word, on = true, nth = 0) => page.locator('#batch-list .batchrow').filter({ has: page.locator('mark', { hasText: new RegExp(`^${word}$`) }) }).nth(nth).locator('input').setChecked(on);
// „Übernehmen“ wie ein Mensch: Liste bis zum Ende rollen, dann klicken
const take = async (page) => { await batchToEnd(page); await page.click('#q-batch'); };
const oldAnswer = (page, list) => page.evaluate((l) => { const A = window.__anon; for (const [id, y] of l) { const q = A.questions().find((x) => x.id === id); if (q) A.answer(q, y); } }, list);
const parts = [
  async (check) => {
    for (const unsure of [true, false]) {
      const a = await open(NEW, textFile(`zwei-${unsure}.txt`, T2), { unsure });
      check(`Zwei Namensfragen (${unsure ? 'an' : 'aus'}): Einzelfragen wie bisher`, !(await a.page.$('#batch-list')) && !!(await a.page.$('#q-yes')) && /^Frage 1 von 2$/.test(await a.page.textContent('.qcount')));
      await a.ctx.close();
      const b = await open(NEW, textFile(`drei-${unsure}.txt`, T3), { unsure });
      const rows = await rowsOf(b.page);
      check(`Drei Namensfragen (${unsure ? 'an' : 'aus'}): eine Liste, kein Haken vorgewählt, zählt als eine Frage`, rows.length === 3 && rows.every((r) => !r.on) && /Frage 1 von 1/.test(await b.page.textContent('.qcount')) && /Noch 1 Frage offen/.test(await b.page.textContent('#a2-info')) && (await b.page.textContent('#qcard .qask')) === 'Welche dieser Wörter sind Namen?', rows.map((r) => r.text).join(', '));
      check(`… Knopf „Kein Name dabei“, frei (Liste ganz zu sehen)`, (await b.page.textContent('#q-batch')) === 'Kein Name dabei' && await b.page.isEnabled('#q-batch') && await b.page.isHidden('#batch-more'));
      await tick(b.page, 'Koch');
      check('… nach einem Haken „Übernehmen: 1 Name, 2 kein Name“', (await b.page.textContent('#q-batch')) === 'Übernehmen: 1 Name, 2 kein Name');
      await take(b.page);
      const t = await b.page.evaluate(async () => (await window.__anon.buildOutput('txt')).text);
      check(`… übernommen (${unsure ? 'an' : 'aus'}): angehakter Name ersetzt, die anderen Wörter bleiben stehen`, !/Koch/.test(t) && /Bauer/.test(t) && /Fuchs/.test(t) && /Alle Fragen beantwortet/.test(await b.page.textContent('#qcard')), t.split(/\r?\n/).slice(0, 3).join(' '));
      await b.ctx.close();
    }
  },
  async (check) => {
    // Gruppen und „Alle anhaken“
    const { page, ctx } = await open(NEW, textFile('gruppen.txt', TA));
    const order = await page.$$eval('#batch-list > li', (l) => l.map((x) => (x.classList.contains('batchsep') ? '|' + x.textContent : x.querySelector('.batchctx').textContent)));
    const sep = order.findIndex((x) => /^\|Nach „der“/.test(x));
    check('Reihenfolge: zuerst Zeilen ohne Artikel, dann „Nach „der“, „die“, „im“ … (fast nie ein Name)“', sep > 0 && order.slice(0, sep).every((x) => !/(Die|Eine) Rose|Im Winter/.test(x)) && order.slice(sep + 1).length === 3, order.join(' · '));
    await page.click('#batch-all');
    const a = await rowsOf(page);
    check('„Alle anhaken“ hakt nur die erste Gruppe an, nie Zeilen nach einem Artikel', a.slice(0, sep).every((r) => r.on) && a.slice(sep).every((r) => !r.on) && (await page.textContent('#batch-all')) === 'Alle Haken entfernen');
    await page.click('#batch-all');
    check('„Alle Haken entfernen“ nimmt sie zurück', (await rowsOf(page)).every((r) => !r.on));
    await batchToEnd(page);
    await take(page);
    await page.click('#q-again');
    check('Danach alle Zeilen unter „Schon entschieden (n)“', /^Schon entschieden \(\d+\)$/.test(await page.textContent('#batch-list .batchsep')) && !(await page.$('#batch-all')), await page.textContent('#batch-list .batchsep'));
    await ctx.close();
  },
  async (check) => {
    // Antwort ändern über die Liste = „Antwort ändern“ der Einzelfragen in 2.14.0; danach zurück = Zustand vorher
    for (const unsure of [true, false]) {
      const f = textFile(`aendern-${unsure}.txt`, TA);
      const n = await open(NEW, f, { unsure });
      const start = await state(n.page);
      const set = async (names) => { await batchToEnd(n.page); const q = await n.page.evaluate(() => window.__anon.questions().map((x) => x.id)); await answerShown(n.page, (id) => names.includes(id)); return q.map((id) => [id, names.includes(id)]); };
      const ids = (await rowsOf(n.page)).map((r) => r.id);
      // Stelle „Rose“ nur zusammen mit dem Wort „Rose“ (ohne das Wort gibt es ihre Einzelfrage nicht)
      const rose = await n.page.evaluate(() => window.__anon.questions().filter((q) => q.kind === 'place' && window.__anon.app.result.fullText.slice(q.hit.s, q.hit.e) === 'Rose').map((q) => q.id));
      const okPick = (l) => l.filter((x) => !rose.includes(x) || l.includes('p:S|rose'));
      const pick1 = okPick(ids.filter((_, i) => i % 2 === 0));
      const pick2 = okPick(ids.filter((_, i) => i % 2 === 1));
      const s1 = await set(pick1);
      const n1 = await state(n.page);
      await n.page.evaluate(() => window.__anon.showQ('b:namen'));
      const s2 = await set(pick2);
      const n2 = await state(n.page);
      await n.page.evaluate(() => window.__anon.showQ('b:namen'));
      const s3 = await set(pick1);
      const n3 = await state(n.page);
      await n.ctx.close();
      const o = await open(OLD, f, { unsure });
      check(`Antwort ändern (${unsure ? 'an' : 'aus'}): gleicher Start wie 2.14.0`, !diffOf(start, await state(o.page)).length);
      await oldAnswer(o.page, s1);
      const d1 = diffOf(n1, await state(o.page), ['stellen', 'antworten']);
      await oldAnswer(o.page, s2);
      const d2 = diffOf(n2, await state(o.page), ['stellen', 'antworten']);
      await oldAnswer(o.page, s3);
      const d3 = diffOf(n3, await state(o.page), ['stellen', 'antworten']);
      await o.ctx.close();
      check(`… Liste zweimal wieder geöffnet und Haken umgesetzt: Stellen und Antworten wie bei Einzelfragen`, ![...d1, ...d2, ...d3].length, [d1, d2, d3].map((x) => x.join(',') || 'gleich').join(' / '));
      // Rücknahme: Haken umsetzen und wieder zurück = Zustand vorher (Wörter ohne eigene Stellen-Fragen)
      const z = await open(NEW, textFile(`zurueck-${unsure}.txt`, T3), { unsure });
      const go = async (names) => { if (await z.page.$('#q-again')) await z.page.click('#q-again'); await answerShown(z.page, (id) => names.includes(id)); return state(z.page); };
      const z1 = await go(['p:S|koch']); const z2 = await go(['p:S|bauer', 'p:S|fuchs']); const z3 = await go(['p:S|koch']);
      await z.ctx.close();
      check('… Rücknahme exakt: umgesetzt und wieder zurück = Zustand vorher (Stellen, Antworten, Merkzettel, Umschaltungen)', !diffOf(z1, z3).length && diffOf(z1, z2).length > 0, diffOf(z1, z3).join(', '));
    }
  },
  async (check) => {
    // Stelle von Hand umgeschaltet, danach übernehmen
    const f = textFile('hand.txt', T3);
    const res2 = {};
    for (const [v, html] of [['neu', NEW], ['alt', OLD]]) {
      const { page, ctx } = await open(html, f);
      const click = (w) => page.click(`#docview mark:text-is("${w}")`);
      await click('Bauer');
      if (v === 'neu') { await tick(page, 'Koch'); await take(page); } else await oldAnswer(page, [['p:S|bauer', false], ['p:S|koch', true], ['p:S|fuchs', false]]);
      const s1 = await state(page);
      await click('Koch');
      if (v === 'neu') { await page.evaluate(() => window.__anon.showQ('b:namen')); await tick(page, 'Koch', false); await tick(page, 'Fuchs'); await take(page); } else await oldAnswer(page, [['p:S|koch', false], ['p:S|fuchs', true]]);
      res2[v] = [s1, await state(page)];
      await ctx.close();
    }
    check('Stelle von Hand umgeschaltet, danach Liste übernommen: Stellen, Antworten und Merkzettel wie bei Einzelfragen', !diffOf(res2.neu[0], res2.alt[0]).length && !diffOf(res2.neu[1], res2.alt[1]).length, diffOf(res2.neu[1], res2.alt[1]).join(', ') || res2.neu[1].stellen);
  },
  async (check) => {
    // Einstellung geändert
    const { page, ctx } = await open(NEW, textFile('einstellung.txt', T3));
    await tick(page, 'Koch');
    await take(page);
    await page.click('#q-again');
    await tick(page, 'Fuchs'); // angehakt, nicht übernommen
    await goTo(page, 'a1');
    if (await page.isHidden('#opt-unsureOn')) await page.click('#tgl-adv');
    await page.uncheck('#opt-unsureOn');
    await goTo(page, 'a2');
    const rows = await rowsOf(page);
    check('Einstellung geändert: Fragen wieder offen, Liste leer von Haken, Hinweis sichtbar', rows.length === 3 && rows.every((r) => !r.on) && await page.isVisible('#q-note') && /Du hast eine Einstellung geändert\. Die Fragen sind wieder offen\./.test(await page.textContent('#q-note')) && /Noch 1 Frage offen/.test(await page.textContent('#a2-info')));
    await ctx.close();
  },
  async (check) => {
    // Lange Liste
    const { page, ctx } = await open(NEW, textFile('lang.txt', LONG));
    const n = (await rowsOf(page)).length;
    const locked = () => page.$eval('#q-batch', (b) => b.disabled);
    const l0 = await locked();
    const hint = (await page.textContent('#batch-more')).trim();
    await page.focus('#scr-a2 h1');
    await page.keyboard.press('n');
    const a0 = await page.evaluate(() => window.__anon.app.answers.size);
    check(`Liste mit ${n} Zeilen: „Übernehmen“ gesperrt, Hinweis sichtbar, Taste N wirkt nicht`, n > 40 && l0 && a0 === 0 && await page.isVisible('#batch-more') && hint === 'Rolle die Liste bis zum Ende. Dann kannst du übernehmen.', hint);
    await page.$eval('#batch-list', (l) => { l.scrollTop = 300; });
    await page.waitForTimeout(60);
    const id = await page.$$eval('#batch-list .batchrow', (l) => { const b = l[0].parentElement.getBoundingClientRect(); return l.find((x) => { const r = x.getBoundingClientRect(); return r.top >= b.top && r.bottom <= b.bottom; }).dataset.id; });
    await page.click(`#batch-list .batchrow[data-id="${id}"] input`);
    const top = await page.$eval('#batch-list', (l) => l.scrollTop);
    check('Rollposition und Fokus bleiben beim Anhaken; Knopf weiter gesperrt', top === 300 && await locked() && (await page.evaluate(() => document.activeElement.closest('.batchrow') && document.activeElement.closest('.batchrow').dataset.id)) === id, `Rollposition ${top}`);
    await page.click('#batch-all');
    check('„Alle anhaken“ gibt den Knopf nicht frei', await locked());
    await goTo(page, 'a3'); await goTo(page, 'a2'); await page.waitForTimeout(80);
    check('Zu „Speichern“ und zurück gibt den Knopf nicht frei', await locked());
    for (const size of [{ width: 1366, height: 500 }, { width: 700, height: 420 }, { width: 390, height: 800 }]) { await page.setViewportSize(size); await page.waitForTimeout(60); }
    check('Fenstergröße ändern (auch sehr klein) gibt den Knopf nicht frei', await locked());
    await page.setViewportSize({ width: 1366, height: 625 });
    await batchToEnd(page);
    check('Am Ende der Liste ist der Knopf frei', !(await locked()) && await page.isHidden('#batch-more'));
    await ctx.close();
  },
  async (check) => {
    // „Info an Sommer“
    for (const unsure of [true, false]) {
      const a = await open(NEW, textFile(`sommer1-${unsure}.txt`, TS1), { unsure });
      await tick(a.page, 'Sommer');
      await take(a.page);
      const t = await a.page.evaluate(async () => (await window.__anon.buildOutput('txt')).text);
      check(`„Info an Sommer“ (${unsure ? 'an' : 'aus'}): ein Haken genügt, keine zweite Frage, Name ersetzt`, /Alle Fragen beantwortet/.test(await a.page.textContent('#qcard')) && !/Sommer/.test(t), t.split(/\r?\n/)[0]);
      await a.ctx.close();
      const b = await open(NEW, textFile(`sommer2-${unsure}.txt`, TS2), { unsure });
      await tick(b.page, 'Sommer');
      await take(b.page);
      const rows = await b.page.$$eval('#batch-list > li', (l) => { const i = l.findIndex((x) => /Schon entschieden/.test(x.textContent)); return l.slice(0, i).map((x) => x.querySelector('.batchctx').textContent); });
      check(`… mit zwei solchen Stellen (${unsure ? 'an' : 'aus'}): zwei offene Zeilen nach dem Übernehmen, oben in der Liste`, rows.length === 2 && rows.every((x) => /Info an Sommer/.test(x)), rows.join(' · '));
      await tick(b.page, 'Sommer', true, 0);
      await batchToEnd(b.page);
      await take(b.page);
      const t2 = await b.page.evaluate(async () => (await window.__anon.buildOutput('txt')).text);
      check('… eine davon angehakt: genau diese Stelle ersetzt', (t2.match(/Sommer/g) || []).length === 1 && /noch einmal Info an Sommer/.test(t2));
      await b.ctx.close();
    }
  },
  async (check) => {
    // Stelle angehakt, ihr Wort nicht: Haken geht nicht verloren
    const { page, ctx } = await open(NEW, textFile('stelle.txt', 'Rose kommt.\nDie Rose blüht.\nEine Rose fehlt.\nFrau Rose ist da.\n' + T2));
    const r0 = await page.evaluate(() => window.__anon.questions().map((q) => ({ id: q.id, kind: q.kind })));
    const pl = r0.filter((q) => q.kind === 'place');
    const wd = r0.find((q) => q.kind === 'word' && /rose/.test(q.id));
    if (pl.length && wd) {
      const key = await page.evaluate((id) => window.__anon.questions().find((q) => q.id === id).hit.key, pl[0].id);
      await answerShown(page, (id) => id === pl[0].id);
      check('Stelle angehakt, ihr Wort nicht: die Stelle wird ersetzt', await page.evaluate((k) => window.__anon.app.result.hits.find((h) => h.key === k).on, key));
    } else check('Stelle angehakt, ihr Wort nicht: Beispieltext hat Wort- und Stellenfrage', false, JSON.stringify(r0));
    await ctx.close();
  },
  async (check) => {
    // Schon übernommene Stelle, danach nur das Wort wegnehmen (Guardian-Lauf 1, Fund 1)
    const tx = 'Rose kommt.\nInfo an Rose wegen der Liste.\nFrau Rose ist da.\n' + T2;
    for (const unsure of [true, false]) {
      const { page, ctx } = await open(NEW, textFile(`wort-weg-${unsure}.txt`, tx), { unsure });
      const line = () => page.evaluate(async () => (await window.__anon.buildOutput('txt')).text.split(/\r?\n/).slice(0, 2).join(' '));
      await tick(page, 'Rose', true, 0); await tick(page, 'Rose', true, 1);
      await take(page);
      const l1 = await line();
      await page.click('#q-again');
      const word = page.locator('#batch-list .batchrow[data-id="p:S|rose"] input');
      const place = page.locator('#batch-list .batchrow[data-id^="h:"] input');
      await word.setChecked(false);
      const gone = !(await place.isChecked()) && (await page.textContent('#q-batch')) === 'Kein Name dabei';
      await word.setChecked(true);
      const back = await place.isChecked() && /2 Namen/.test(await page.textContent('#q-batch'));
      check(`Wort weggenommen (${unsure ? 'an' : 'aus'}): der Haken seiner übernommenen Stelle verschwindet sichtbar mit, mit dem Wort kommt er zurück`, gone && back && !/Rose/.test(l1), l1);
      await word.setChecked(false);
      await place.setChecked(true);
      const label = await page.textContent('#q-batch');
      await take(page);
      const l2 = await line();
      check('… Stelle danach selbst wieder angehakt: Was angehakt ist, wird ersetzt', /1 Name,/.test(label) && /Rose kommt/.test(l2) && !/an Rose/.test(l2), l2);
      await ctx.close();
      const n = await open(NEW, textFile(`wort-weg2-${unsure}.txt`, tx), { unsure });
      const o = await open(OLD, textFile(`wort-weg2-${unsure}.txt`, tx), { unsure });
      const ids = await o.page.evaluate(() => window.__anon.questions().filter((q) => q.kind === 'word' || q.kind === 'place').map((q) => q.id));
      await answerShown(n.page, (id) => /^h:|rose/.test(id));
      await n.page.click('#q-again');
      await n.page.locator('#batch-list .batchrow[data-id="p:S|rose"] input').setChecked(false);
      await take(n.page);
      await oldAnswer(o.page, ids.map((id) => [id, /^h:|rose/.test(id)]));
      await oldAnswer(o.page, [['p:S|rose', false]]);
      const d = diffOf(await state(n.page), await state(o.page), ['stellen', 'antworten']);
      check('… nur das Wort weggenommen und übernommen: wie „Antwort ändern“ der Einzelfrage in 2.14.0', !d.length, d.join(', '));
      await n.ctx.close(); await o.ctx.close();
    }
  },
  async (check) => {
    // Niedrige Fenster: die rechte Spalte rollt selbst (Guardian-Lauf 1, Fund 2)
    for (const viewport of [{ width: 1093, height: 520 }, { width: 911, height: 512 }, { width: 1366, height: 500 }]) {
      const a = await open(NEW, textFile(`niedrig-${viewport.width}.txt`, T3), { viewport });
      await a.page.waitForTimeout(60);
      const l0 = await a.page.$eval('#q-batch', (b) => b.disabled);
      await a.page.mouse.move(viewport.width - 150, viewport.height - 60);
      await a.page.mouse.wheel(0, 150);
      await a.page.waitForTimeout(150);
      const g = await a.page.evaluate(() => ({ end: document.querySelector('#batch-list').getBoundingClientRect().bottom <= innerHeight, off: document.querySelector('#q-batch').disabled }));
      await a.ctx.close();
      const k = await open(NEW, textFile(`niedrig-${viewport.width}.txt`, T3), { viewport });
      await k.page.focus('#batch-all');
      for (let i = 0; i < 3; i++) await k.page.keyboard.press('Tab');
      await k.page.waitForTimeout(100);
      await k.page.keyboard.press('n');
      const n = await k.page.evaluate(() => window.__anon.app.answers.size);
      await k.ctx.close();
      check(`Fenster ${viewport.width}×${viewport.height}: nach dem Rollen der rechten Spalte ist der Knopf frei; mit Tab bis zur letzten Zeile und N übernommen`, g.end && !g.off && n === 3, `am Anfang ${l0 ? 'gesperrt' : 'frei (Liste ganz zu sehen)'}, ${n} Antworten`);
    }
  },
  // in vier Teilen gleichzeitig
  ...[0, 1, 2, 3].map((teil) => async (check) => {
    // Wort aus „Eigene Namen“ (Guardian-Lauf 2, Hinweis 1): vorgewählt, oben, „aus deiner Liste“
    const tx = 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nWinter bringt Kuchen mit.\n';
    const info = (page) => page.$$eval('#batch-list .batchrow', (l) => l.map((x) => ({ text: x.querySelector('.batchctx').textContent, on: x.querySelector('input').checked, own: !!x.querySelector('.batchown') && x.querySelector('.batchown').textContent === 'aus deiner Liste' && (x.querySelector('.batchown').offsetParent !== null || /aus deiner Liste/.test(getComputedStyle(x.querySelector('.batchctx'), '::after').content)) })));
    const outOf = (page) => page.evaluate(async () => (await window.__anon.buildOutput('txt')).text.replace(/\r?\n/g, ' ').trim());
    const addOwn = async (page, name, kind = 'person') => { if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.fill('#name-input', name); await page.selectOption('#name-kind', kind); await page.click('#name-add button[type=submit]'); };
    // Datei mit Eintrag öffnen: a) vor dem Laden, b) nach dem Laden über „Zurück“, c) „für nächstes Mal merken“ in der Liste der Personen
    const start = async (way, text, names, { unsure = true, before = null } = {}) => {
      const g = await newPage();
      await startAnon(g.page, 'person');
      if (!unsure) { await g.page.click('#tgl-adv'); await g.page.uncheck('#opt-unsureOn'); }
      if (way === 'a') for (const n of names) await addOwn(g.page, n);
      await loadIn(g.page, textFile(`eigen-${way}-${unsure}-${shaOf(text + names).slice(0, 6)}.txt`, text));
      if (before) await before(g.page);
      if (way === 'b') { await goTo(g.page, 'a1'); for (const n of names) await addOwn(g.page, n); await goTo(g.page, 'a2'); }
      if (way === 'c') {
        await g.page.click('#tgl-entities');
        await g.page.locator('#entities > .entity', { has: g.page.locator('.ename strong', { hasText: new RegExp(`^${names[0]}$`) }) }).locator('.menubtn').click();
        await g.page.click('.emenu button:text-is("für nächstes Mal merken")');
      }
      return g;
    };
    const WAY = { a: 'vor dem Laden eingetragen', b: 'nach dem Laden über die Einstellungen', c: 'über „für nächstes Mal merken“' };
    if (teil < 2) for (const way of ['a', 'b', 'c']) {
      const unsure = teil === 0;
      const name = `Eigener Name „Winter“, ${WAY[way]} (${unsure ? 'an' : 'aus'})`;
      // Personen ohne eingeschaltete Stelle stehen weiter in „Liste zeigen“; bei b war „Winter“ vorher angehakt, nicht übernommen (Fall des Guardian)
      const opt = { unsure, before: way === 'b' ? (page) => tick(page, 'Winter') : null };
      const g = await start(way, tx, ['Winter'], opt);
      const r = await info(g.page);
      check(`${name}: steht oben, Haken an, „aus deiner Liste“; kein anderer Haken`, r.length === 3 && /^Winter/.test(r[0].text) && r[0].on && r[0].own && r.slice(1).every((x) => !x.on && !x.own) && (await g.page.textContent('#q-batch')) === 'Übernehmen: 1 Name, 2 kein Name', r.map((x) => `${x.on ? '[x]' : '[ ]'} ${x.text}`).join(' · '));
      await g.page.click('#q-batch');
      const t1 = await outOf(g.page);
      check('… „Übernehmen“ ohne weiteren Klick ersetzt das Wort', !/Winter/.test(t1) && /Bauer/.test(t1) && /Fuchs/.test(t1), t1);
      await g.ctx.close();
      const k = await start(way, tx, ['Winter'], opt);
      await tick(k.page, 'Winter', false);
      const label = await k.page.textContent('#q-batch');
      await k.page.click('#q-batch');
      const t2 = await outOf(k.page);
      check('… Haken entfernt und übernommen: das Wort bleibt stehen', label === 'Kein Name dabei' && /Winter bringt/.test(t2), t2);
      await k.ctx.close();
    }
    if (teil === 2) {
      // nach einem Artikel, mit Genitiv-s, andere Schreibung, Teil eines Eintrags aus zwei Wörtern
      const t = 'Bauer kommt morgen.\nDer Winter hat angerufen.\nWinters Kuchen war gut.\nWinter bringt Kuchen mit.\nKoch hilft.\nDie Rose blüht.\nRose kommt.\nFrau Rose ist da.\n';
      for (const unsure of [true, false]) {
        const g = await start('a', t, ['WINTER', 'Anna Koch'], { unsure });
        const r = await info(g.page);
        const own = r.filter((x) => x.own);
        const n = own.length;
        check(`Eigene Namen (${unsure ? 'an' : 'aus'}): auch nach einem Artikel, mit Genitiv-s, in anderer Schreibung und als Teil von „Anna Koch“ oben und angehakt; alle anderen ohne Haken`, n === 4 && r.slice(0, n).every((x) => x.own && x.on) && r.slice(n).every((x) => !x.on) && r.slice(0, n).some((x) => /^Der Winter/.test(x.text)) && r.slice(0, n).some((x) => /^Winters/.test(x.text)) && r.slice(0, n).some((x) => /^Koch/.test(x.text)) && r.slice(n).some((x) => /^Die Rose/.test(x.text)), r.map((x) => `${x.on ? '[x]' : '[ ]'} ${x.text}`).join(' · '));
        const b0 = await g.page.textContent('#q-batch');
        await g.page.click('#batch-all'); await g.page.click('#batch-all');
        const off = await info(g.page);
        check('… „Alle Haken entfernen“ nimmt auch diese weg; Knopftext zählt richtig', b0 === `Übernehmen: ${n} Namen, ${r.length - n} kein Name` && off.every((x) => !x.on) && off.filter((x) => x.own).length === n && (await g.page.textContent('#q-batch')) === 'Kein Name dabei', b0);
        await g.ctx.close();
        // gleiche Entscheidungen in 2.14.0: gleiches Ergebnis
        const res3 = [];
        for (const html of [NEW, OLD]) {
          const p = await newPage(html);
          await startAnon(p.page, 'person');
          if (!unsure) { await p.page.click('#tgl-adv'); await p.page.uncheck('#opt-unsureOn'); }
          for (const x of ['WINTER', 'Anna Koch']) await addOwn(p.page, x);
          await loadIn(p.page, textFile(`eigen-gleich-${unsure}.txt`, t));
          await goTo(p.page, 'a2');
          if (html === NEW) { await batchToEnd(p.page); await p.page.click('#q-batch'); } else await oldAnswer(p.page, res3[0].dec);
          res3.push({ st: await state(p.page), dec: html === NEW ? await p.page.evaluate(() => [...window.__anon.app.answerLog].sort((a, b) => a[1].seq - b[1].seq).map(([id]) => [id, window.__anon.app.answers.get(id) === 'ja'])) : null });
          await p.ctx.close();
        }
        check('… vorgewählte Haken übernommen: Stellen, Antworten, Reihenfolge und Merkzettel wie Einzelfragen in 2.14.0', !diffOf(res3[0].st, res3[1].st).length, diffOf(res3[0].st, res3[1].st).join(', '));
      }
    }
    if (teil === 3) for (const unsure of [true, false]) {
      const u = unsure ? 'an' : 'aus';
      // Nur Eintrag + s, nicht umgekehrt
      const e = await start('a', 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nWolf fehlt heute.\nEngel kommt auch.\n', ['Engels'], { unsure });
      const er = await info(e.page);
      check(`Eingetragen „Engels“, im Text „Engel“ (${u}): kein Haken, kein Zusatz`, er.length === 4 && er.every((x) => !x.on && !x.own), er.map((x) => `${x.on ? '[x]' : '[ ]'} ${x.text}`).join(' · '));
      await e.ctx.close();
      // Die Zeile zeigt ein anderes Wort derselben Person, gilt aber auch für den eigenen Namen
      const vt = 'Frau Rose Winter ist neu.\nRose kommt spät.\nWinter hilft.\nBauer geht.\nFuchs schreibt.\n';
      const v = await start('a', vt, ['Winter'], { unsure });
      const vr = await info(v.page);
      const vn = await v.page.textContent('#batch-list .batchrow');
      await v.page.click('#q-batch');
      const vo = await outOf(v.page);
      check(`„Winter“ eingetragen, Zeile zeigt „Rose“ aus „Rose Winter“ (${u}): oben, Haken an, „Gilt auch für „Winter““; übernommen wird beides ersetzt`, vr[0].on && vr[0].own && vr.slice(1).every((x) => !x.on && !x.own) && /Gilt auch für „Winter“\./.test(vn) && !/Winter|Rose/.test(vo) && /Bauer geht\. Fuchs schreibt/.test(vo), `${vn} → ${vo}`);
      await v.ctx.close();
      // Einrichtung ist keine Person
      const o = await newPage();
      await startAnon(o.page, 'person');
      if (!unsure) { await o.page.click('#tgl-adv'); await o.page.uncheck('#opt-unsureOn'); }
      await addOwn(o.page, 'Winter', 'org');
      await loadIn(o.page, textFile(`eigen-einrichtung-${u}.txt`, 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nWinter bringt Kuchen mit.\nWolf fehlt heute.\n'));
      await goTo(o.page, 'a2');
      const or = await info(o.page);
      check(`„Winter“ als Einrichtung eingetragen (${u}): kein Haken, kein Zusatz`, or.length === 3 && or.every((x) => !x.on && !x.own), or.map((x) => x.text).join(' · '));
      await o.ctx.close();
      // Alle Haken weg: keine Stelle wird ersetzt, auch keine, die die Erkennung von selbst ersetzt („Die Rosen“)
      const rt = 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nDie Rosen blühen.\nRose ruft an.\n';
      const k = await start('a', rt, ['Rose'], { unsure });
      if ((await k.page.textContent('#batch-all')) !== 'Alle Haken entfernen') await k.page.click('#batch-all');
      await k.page.click('#batch-all');
      const kl = await k.page.textContent('#q-batch');
      await batchToEnd(k.page); await k.page.click('#q-batch');
      const kt = await outOf(k.page);
      check(`Eigener Name „Rose“, alle Haken entfernt und übernommen (${u}): alles bleibt stehen`, kl === 'Kein Name dabei' && kt === rt.replace(/\n/g, ' ').trim(), kt);
      await k.ctx.close();
      // vorgewählt, nicht übernommen: eigener Punkt beim Speichern
      const s = await start('a', tx, ['Winter'], { unsure });
      await goTo(s.page, 'a3'); await waitCheck(s.page);
      const sp = await savePoints(s.page);
      check(`Vorgewählter Haken nicht übernommen (${u}): eigener Punkt beim Speichern`, sp.some((x) => /^Ein Haken ist in der Namensliste noch nicht übernommen/.test(x)), sp.join(' | '));
      await s.ctx.close();
      // selbst weggenommen bleibt weg; selbst angehakt bleibt an, wenn der Eintrag entfernt wird
      const wt = 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nFrau Winter ruft an.\nIm Winter ist es kalt.\nWolf geht.\n';
      const im = async (page) => (await info(page)).find((x) => /^Im Winter/.test(x.text));
      const setIm = (page, on) => page.locator('#batch-list .batchrow').filter({ hasText: 'Im Winter ist' }).locator('input').setChecked(on);
      const w = await start('a', wt, ['Winter'], { unsure });
      const w0 = await im(w.page);
      await setIm(w.page, false);
      await goTo(w.page, 'a1'); await addOwn(w.page, 'Seidel'); await goTo(w.page, 'a2');
      const w1 = await im(w.page);
      await setIm(w.page, true);
      await goTo(w.page, 'a1');
      await w.page.locator('#names-chips .chip', { hasText: 'Winter' }).locator('button.x').click();
      await goTo(w.page, 'a2');
      const w2 = await im(w.page);
      check(`Selbst geänderter Haken bleibt nach Änderung der Liste (${u}): weg bleibt weg, an bleibt an`, !!w0 && w0.on && w0.own && !!w1 && !w1.on && w1.own && !!w2 && w2.on && !w2.own, JSON.stringify([w0, w1, w2]));
      await w.ctx.close();
    }
    if (teil === 2) for (const unsure of [true, false]) {
      // aus der Liste entfernt -> kein Haken; unter drei Fragen Einzelfrage wie bisher
      const g = await start('a', tx, ['Winter'], { unsure });
      await goTo(g.page, 'a1');
      if (await g.page.isHidden('#advanced')) await g.page.click('#tgl-adv');
      await g.page.click('#names-chips button.x');
      await goTo(g.page, 'a2');
      const r = await info(g.page);
      check(`Eigener Name wieder entfernt (${unsure ? 'an' : 'aus'}): kein Haken, kein Zusatz`, r.length === 3 && r.every((x) => !x.on && !x.own));
      await g.ctx.close();
      const z = await start('a', 'Bauer kommt morgen.\nWinter bringt Kuchen mit.\n', ['Winter'], { unsure });
      check(`Unter drei Fragen mit eigenem Namen (${unsure ? 'an' : 'aus'}): Einzelfragen wie bisher`, !(await z.page.$('#batch-list')) && !!(await z.page.$('#q-yes')));
      await z.ctx.close();
    }
  }),
  async (check) => {
    // Excel mit mehreren Blättern
    const g = await newPage();
    await startAnon(g.page, 'person');
    await loadIn(g.page, path.join(here, 'fixtures-anzeige', 'mehrblatt.xlsx'));
    await columnsAsBefore(g.page);
    const n = (await g.page.$$('#batch-list .batchrow')).length;
    const seen = [];
    for (let i = 0; i < n; i++) {
      await g.page.locator('#batch-list .batchrow').nth(i).locator('.batchctx').click();
      await g.page.waitForTimeout(60);
      seen.push(await g.page.evaluate(() => { const A = window.__anon; const hit = A.app.result.hits.find((x) => x.id === A.currentHits()[0]); const si = A.app.doc.raw.view.findIndex((s) => s.cells.some((c) => c.u === hit.unit)); const m = document.querySelector(`#docview mark.cur[data-h="${hit.id}"]`); const r = m && m.getBoundingClientRect(); return { si, tab: A.app.sheetTab, vis: !!r && r.top >= 0 && r.bottom <= innerHeight }; }));
    }
    check('Excel: Klick auf eine Zeile wechselt zum Blatt der Stelle und zeigt sie', n >= 3 && seen.every((s) => s.si === s.tab && s.vis) && new Set(seen.map((s) => s.tab)).size > 1, `${n} Zeilen, Blätter ${seen.map((s) => s.tab + 1).join(', ')}`);
    await g.ctx.close();
  },
  async (check) => {
    // Speichern-Bildschirm mit halb beantworteter Liste
    const { page, ctx } = await open(NEW, textFile('halb.txt', TS2));
    await tick(page, 'Sommer');
    await take(page); // zwei neue Zeilen offen
    await goTo(page, 'a3'); await waitCheck(page);
    const p = await savePoints(page);
    check('Speichern mit halb beantworteter Liste: „2 Fragen sind noch offen.“', p.some((x) => /^2 Fragen sind noch offen\./.test(x)), p.join(' | '));
    await page.locator('#points li', { hasText: 'Fragen sind noch offen' }).locator('button').click();
    check('… „Beantworten“ führt zur Liste', (await page.evaluate(() => window.__anon.app.screen)) === 'a2' && await page.isVisible('#batch-list'));
    // Haken gesetzt, aber nicht übernommen
    await tick(page, 'Sommer');
    await goTo(page, 'a3'); await waitCheck(page);
    const p2 = await savePoints(page);
    check('… nicht übernommene Haken stehen als eigener Punkt da', p2.some((x) => /Ein Haken ist in der Namensliste noch nicht übernommen/.test(x)) && p2.some((x) => /^2 Fragen sind noch offen\./.test(x)), p2.join(' | '));
    await page.click('#btn-haken');
    check('… „Ansehen“ führt zur Liste, Haken noch da', await page.isVisible('#batch-list') && (await rowsOf(page)).some((r) => r.on));
    await ctx.close();
  },
  async (check) => {
    // 1366×625, Tastatur
    for (const f of ['protokoll.docx', 'protokoll.pdf', 'kurse.docx']) {
      const { page, ctx } = await newPage();
      await startAnon(page, 'person');
      await loadIn(page, path.join(here, 'fixtures', f));
      for (let i = 0; i < 5 && !(await page.$('#q-batch')); i++) await page.click('#q-yes');
      await page.waitForTimeout(80);
      const g = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const a = r('#batch-list'); const b = r('#q-batch'); return { l: a.top, u: a.bottom, b: b.bottom, h: innerHeight }; });
      const y0 = await page.evaluate(() => scrollY);
      await batchToEnd(page);
      check(`1366×625, ${f}: Liste und Knopf ohne Rollen der Seite erreichbar`, g.l >= 0 && g.u <= g.h && g.b <= g.h && (await page.evaluate(() => scrollY)) === y0 && await page.isEnabled('#q-batch'), `Liste ${Math.round(g.l)}–${Math.round(g.u)}, Knopf bis ${Math.round(g.b)} px`);
      await ctx.close();
    }
    const { page, ctx } = await open(NEW, textFile('tasten.txt', T3));
    await page.keyboard.press('j');
    const j = await page.evaluate(() => window.__anon.app.answers.size);
    await page.focus('#batch-all');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    const rows = await rowsOf(page);
    check('Tastatur: Haken mit Tab und Leertaste (Zeile 1 und 3), J ohne Wirkung', j === 0 && rows.map((r) => r.on).join() === 'true,false,true', rows.map((r) => `${r.text} ${r.on ? 'an' : 'aus'}`).join(', '));
    await page.keyboard.press('n');
    const ans = await page.evaluate(() => [...window.__anon.app.answers.values()].join());
    check('Tastatur: N übernimmt', ans === 'ja,nein,ja', ans);
    await ctx.close();
  },
  async (check) => {
    // Nach dem Laden
    const { page, ctx } = await newPage();
    await page.click('#go-anon');
    await page.setInputFiles('#file', path.join(here, 'fixtures', 'protokoll.txt'));
    await page.waitForFunction(() => /Gelesen/.test(document.querySelector('#load-status').textContent));
    check('Ohne Antwort zum Rückbau: nach dem Laden bleibt „Datei wählen“', (await page.evaluate(() => window.__anon.app.screen)) === 'a1');
    await page.check('input[name=mode][value="person"]');
    check('… die Antwort danach wechselt nicht von selbst, „Weiter zum Prüfen“ ist frei', (await page.evaluate(() => window.__anon.app.screen)) === 'a1' && await page.isEnabled('#a1-next'));
    await loadIn(page, path.join(here, 'fixtures', 'protokoll.docx'));
    check('Mit Antwort: nach dem Laden „Namen prüfen“, „Gelesen: …“ steht dort', (await page.evaluate(() => window.__anon.app.screen)) === 'a2' && /^Gelesen: protokoll\.docx/.test(await page.textContent('#a2-file')) && await page.isVisible('#a2-file'), await page.textContent('#a2-file'));
    await page.click('#scr-a2 [data-back]');
    check('… „Zurück“: Datei, Antwort und „Weiter zum Prüfen“ da', await page.isEnabled('#a1-next') && await page.isChecked('input[name=mode][value="person"]') && /Gelesen: protokoll\.docx/.test(await page.textContent('#load-status')));
    await loadIn(page, path.join(here, 'fixtures', 'alt-format.doc'));
    check('Lesefehler: bleibt auf „Datei wählen“, Meldung sichtbar', (await page.evaluate(() => window.__anon.app.screen)) === 'a1' && await page.isVisible('#load-status') && /bad/.test(await page.$eval('#load-status', (e) => e.className)), await page.textContent('#load-status'));
    await page.click('#tgl-paste'); await page.fill('#paste', T3); await page.click('#btn-text');
    await page.waitForFunction(() => window.__anon.app.screen === 'a2');
    check('Eingefügter Text: ebenso zu „Namen prüfen“', /^Gelesen/.test(await page.textContent('#a2-file')) && !!(await page.$('#batch-list')));
    await ctx.close();
  },
];
const lines = await parallel(parts, 4, async (fn, i) => { const l = []; try { await fn((...a) => l.push(a)); } catch (e) { l.push([`Teil 3.${i + 1} läuft ohne Abbruch`, false, String(e.stack || e).slice(0, 600)]); } return l; });
for (const l of lines) for (const a of l) check(...a);

// ---------- 4. Rückbau in beide Richtungen ----------
log('');
log('## 4. Rückbau über die Versionen hinweg (rückbaufähig, Fragen richtig beantwortet)');
log('');
async function textOf(p) {
  if (/\.txt$/.test(p)) return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
  const z = await JSZip.loadAsync(fs.readFileSync(p));
  const out = [];
  const texts = (xml) => [...xml.matchAll(/<\/(?:w:p|si|comment|is)>|<(?:w:t|w:delText|t)(?: [^>]*)?>([^<]*)</g)].map((m) => m[1] ?? '\n').join('');
  const part = async (n) => z.file(n).async('string');
  for (const n of Object.keys(z.files).filter((x) => /^(word\/(document|header\d*|footer\d*|footnotes|endnotes|comments)|xl\/comments\d*)\.xml$/.test(x)).sort()) out.push(n + ': ' + texts(await part(n)));
  // Excel: je Zelle der sichtbare Wert (gemeinsame Texte aufgelöst)
  const ss = z.file('xl/sharedStrings.xml') ? [...(await part('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => texts(m[1])) : [];
  for (const n of Object.keys(z.files).filter((x) => /^xl\/worksheets\/sheet\d+\.xml$/.test(x)).sort()) {
    for (const c of (await part(n)).matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const v = ((c[3] || '').match(/<v>([^<]*)<\/v>/) || [])[1] || '';
      const t = /t="s"/.test(c[2]) ? ss[Number(v)] : /inlineStr/.test(c[2]) ? texts(c[3]) : v;
      out.push(`${n} ${c[1]}: ${t.replace(/\n$/, '')}`);
    }
  }
  return out.join('\n');
}
const diffLine = (a, b) => { if (a === b) return ''; const x = a.split('\n'); const y = b.split('\n'); const i = x.findIndex((l, k) => l !== y[k]); return `Abweichung in Zeile ${i + 1}: „${x[i]}“ / „${y[i]}“; `; };
const cross = await parallel([['fixtures', 'protokoll.txt'], ['fixtures', 'protokoll.docx'], ['fixtures', 'mitarbeiter.xlsx'], ['fixtures-anzeige', 'mehrblatt.xlsx']].flatMap(([d, f]) => [[d, f, NEW, OLD, '2.15.0 → 2.14.0'], [d, f, OLD, NEW, '2.14.0 → 2.15.0']]), 4, async ([d, f, from, to, label], i) => {
  const src = path.join(here, d, f);
  const ext = f.split('.').pop();
  const a = await open(from, src, { mode: 'reversible' });
  await setTruth(a.page, { names: [...new Set(Object.values(PERSONS).flatMap((p) => (p.name || '').split(/[\s-]+/)).filter((w) => w.length > 1 && !/^(von|Al)$/.test(w)))], traps: TRAPS });
  const c = await answerRight(a.page);
  await ackAll(a.page);
  const kp = path.join(outDir, `rb${i}-schluessel.json`);
  await (await saveKey(a.page)).saveAs(kp);
  const ap = path.join(outDir, `rb${i}-anonym.${ext}`);
  await (await exportWithAck(a.page, ext)).dl.saveAs(ap);
  await a.ctx.close();
  const { page, ctx } = await newPage(to);
  await page.click('#go-restore');
  await page.setInputFiles('#rb-file', ap);
  await page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await page.setInputFiles('#rb-key', kp);
  await page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await page.click('#rb-btn-check');
  const n = await page.evaluate(() => window.__anon.rb.plan.totalFound);
  await rbConfirm(page, true);
  await rbNext(page);
  const dl = page.waitForEvent('download');
  await page.click('#rb-btn-save');
  const rp = path.join(outDir, `rb${i}-zurueck.${ext}`);
  await (await dl).saveAs(rp);
  await ctx.close();
  const o = await textOf(src);
  return [`${f}, ${label}: Rückbau exakt`, diffLine(o, await textOf(rp)) === '' && (await textOf(ap)) !== o && n > 0, `${diffLine(o, await textOf(rp))}${n} Platzhalter zurück${c.listen ? ', Fragen über die Liste' : ''}`];
});
for (const x of cross) check(...x);

log('');
log('## 5. Offline');
log('');
check('0 Anfragen nach außen, keine JavaScript-Fehler', !requests.length && !errors.length, [...requests, ...errors].slice(0, 5).join(' | '));
const csp = (f) => (fs.readFileSync(f, 'utf8').match(/<meta[^>]+Content-Security-Policy[^>]*>/i) || [''])[0].replace(/'sha256-[^']+'/g, "'sha256-…'");
check('Sicherheitsregel (CSP) unverändert (bis auf die Prüfsummen der eingebetteten Skripte)', !!csp(NEW) && csp(NEW) === csp(OLD));
log('');
log(refNote());
flush();
await browser.close();
log('');
log(`**Prüfungen: ${ok} von ${ok + bad.length} bestanden${bad.length ? ' – FEHLER: ' + bad.join('; ') : ''}.**`);
fs.writeFileSync(path.join(here, 'KLICKS-REPORT.md'), report.join('\n') + '\n');
process.exit(bad.length ? 1 : 0);
