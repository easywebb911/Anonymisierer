// Version 2.15.2 „Sammelfrage ist wieder offen, wenn eine Stelle dazukommt“.
// 1. Kern: Treffer und Sammelfrage aller Testtexte wie 2.15.1; Stellen (where) vollständig, geordnet, bei jedem Rechnen gleich
// 2. Oberfläche: Fälle 1 bis 3 aus dem Auftrag bis „Speichern“ (TXT, DOCX-Tabelle, XLSX), Rücknahme, Rückbau
// 3. Die Frage geht nicht ohne Grund wieder auf (Hin und Her, Neu-Rechnen, Einstellungen, Namensliste, Spalten)
// 4. Zufällige Klickfolgen: beantwortet heißt immer, dass genau diese Stellen beim Antworten gezeigt wurden
// Aufruf: node tests/stellen-test.mjs <Ordner src von 2.15.1> <index-2.15.1.html>   (Ergebnis: tests/STELLEN-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { testDocs } from './testtexte.mjs';
import { startAnon, loadIn, goTo, waitCheck, exportWithAck, saveKey, rbConfirm, ackPoints, rbNext } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/stellen-test.mjs <src 2.15.1> <index-2.15.1.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'stellen');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const out = ['# Sammelfrage wieder offen, wenn eine Stelle dazukommt (Version 2.15.2 gegen 2.15.1)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');

// ---------- 1. Kern ----------
out.push('## Kern: gleich wie 2.15.1', '');
{
  const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js') }; };
  const alt = await load(OLD); const neu = await load(path.join(here, '../src'));
  const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
  const known = (w, f) => neu.rw.isKnown(dict, w, f);
  const docs = await testDocs();
  for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, t.replace(/[⟦⟧]/g, '').split('\n').map((text) => ({ text }))]);
  docs.push(['alltag', (await import('./namenbank/alltag.mjs')).ALLTAG.split('\n').map((text) => ({ text }))]);
  for (const on of [true, false]) {
    const diff = []; const wrong = []; let n = 0;
    for (const [name, u] of docs) for (const exc of [[], ['Müller', 'Binder']]) {
      const go = (v) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.exceptions = exc; const r = v.d.analyze(u, st); return { r, rest: v.rw.restWords(u, r, exc, known) }; };
      const a = go(alt); const b = go(neu); const c = go(neu);
      if (JSON.stringify([a.r.hits, a.r.orgWeak, a.rest]) !== JSON.stringify([b.r.hits, b.r.orgWeak, b.rest.map(({ where, places, ...w }) => w)])) diff.push(name);
      for (const w of b.rest) {
        n++;
        const p = w.where.map((x) => x.split(':').map(Number));
        const sorted = p.every((x, i) => !i || x[0] > p[i - 1][0] || (x[0] === p[i - 1][0] && x[1] > p[i - 1][1]));
        if (w.where.length !== w.count || w.where[0] !== `${w.first.unit}:${w.first.s}` || !sorted || !p.every(([ui, s]) => u[ui].text.slice(s, s + w.word.length).toLowerCase() === w.word.toLowerCase())) wrong.push(`${name}: ${w.word}`);
      }
      if (JSON.stringify(b.rest) !== JSON.stringify(c.rest)) wrong.push(`${name}: zweites Rechnen anders`);
    }
    check(`${docs.length} Texte, ohne und mit Ausnahmen: Treffer, Hinweise und Wörter der Sammelfrage gleich (${sw(on)})`, !diff.length, diff.slice(0, 5).join(', '));
    check(`… ${n} Einträge: alle Stellen gemerkt, in der Reihenfolge des Dokuments, bei erneutem Rechnen gleich (${sw(on)})`, !wrong.length, wrong.slice(0, 5).join(', '));
  }
}

// ---------- Oberfläche ----------
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = []; let seq = 0;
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
const ZO = { date: new Date(Date.UTC(2026, 0, 1, 12)), createFolders: false };
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const zip = async (files) => { const z = new JSZip(); for (const [n, c] of Object.entries(files)) z.file(n, X + c, ZO); return z.generateAsync({ type: 'nodebuffer' }); };
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PREL = '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
const CT = '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>';
// Zeilen als TXT, als Word-Tabelle (eine Zelle je Zeile) oder als Excel-Blatt (Spalte A)
async function makeFile(kind, lines) {
  const f = path.join(outDir, `t${++seq}.${kind}`);
  if (kind === 'txt') fs.writeFileSync(f, lines.join('\n') + '\n');
  if (kind === 'docx') fs.writeFileSync(f, await zip({
    '[Content_Types].xml': `${CT}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Plan für heute</w:t></w:r></w:p><w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="5000"/></w:tblGrid>${lines.map((l) => `<w:tr><w:tc><w:p><w:r><w:t>${l}</w:t></w:r></w:p></w:tc></w:tr>`).join('')}</w:tbl><w:p/></w:body></w:document>` }));
  if (kind === 'xlsx') fs.writeFileSync(f, await zip({
    '[Content_Types].xml': `${CT}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets><sheet name="Plan" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${PREL}<Relationship Id="r1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${lines.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>${l}</t></is></c></row>`).join('')}</sheetData></worksheet>` }));
  return f;
}
async function open(kind, lines, on, { mode = 'person', html = HTML, exc = [] } = {}) {
  const { page, ctx } = await newPage(html);
  await startAnon(page, mode);
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  if (!on) await page.uncheck('#opt-unsureOn');
  for (const e of exc) await typeExc(page, e);
  await loadIn(page, await makeFile(kind, lines));
  await toA2(page);
  return { page, ctx };
}
async function toA2(page) {
  if ((await page.evaluate(() => window.__anon.app.screen)) !== 'a2') await goTo(page, 'a2');
  if (await page.isVisible('#col-ok').catch(() => false)) await page.click('#col-ok');
}
async function settings(page) {
  await goTo(page, 'a1');
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
}
async function typeExc(page, w) {
  await page.evaluate(() => { const d = document.querySelector('#exc-input').closest('details'); if (d) d.open = true; });
  await page.fill('#exc-input', w);
  await page.press('#exc-input', 'Enter');
}
async function addExc(page, w) { await settings(page); await typeExc(page, w); await toA2(page); }
async function dropExc(page, w) {
  await settings(page);
  await page.evaluate(() => { const d = document.querySelector('#exc-chips').closest('details'); if (d) d.open = true; });
  await page.locator('#exc-chips > *').filter({ hasText: w }).locator('button').first().click();
  await toA2(page);
}
const restSt = (page) => page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); return q ? `${q.words.map((w) => `${w.word} ${w.count}`).join(', ')} ${A.answerOf(q) ? 'beantwortet' : 'offen'}` : 'keine Frage'; });
const showRest = (page) => page.evaluate(() => { const A = window.__anon; A.showQ(A.questions().find((x) => x.kind === 'rest').id); });
async function no(page) { await showRest(page); await page.click('#q-no'); }
// „Speichern“: Punkte, Sperre des Knopfs, Häkchen
async function save(page) {
  await goTo(page, 'a3'); await waitCheck(page);
  const r = await page.evaluate(() => ({ punkte: [...document.querySelectorAll('#points > li')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
    ack: !document.querySelector('#ack-all').closest('label').hidden && document.querySelector('#ack-all').offsetParent !== null, haken: document.querySelector('#ack-all').checked,
    knoepfe: [...document.querySelectorAll('#scr-a3 button')].filter((b) => b.offsetParent !== null).map((b) => `${b.textContent.trim()}:${b.disabled ? 'gesperrt' : 'frei'}`), lead: document.querySelector('#save-lead').textContent }));
  await toA2(page);
  return JSON.stringify(r);
}
const OFFEN = /Ein Wort ist noch nicht geprüft|1 Wort ist noch nicht geprüft/;
const cases = [];
const L1 = ['Heute hat Zeller Dienst.', 'Heute fehlt Zeller-Müller.'];
for (const on of [true, false]) {
  for (const kind of ['txt', 'docx', 'xlsx']) {
    const tag = `${kind.toUpperCase()}, ${sw(on)}`;
    cases.push(async (chk) => {
      const { page, ctx } = await open(kind, L1, on);
      const s0 = await restSt(page);
      await no(page);
      const s1 = await restSt(page); const p1 = await save(page);
      await addExc(page, 'Müller');
      const s2 = await restSt(page); const p2 = await save(page);
      chk(`Fall 1 (${tag}): „Zeller“ 1 Stelle beantwortet, nach Ausnahme „Müller“ 2 Stellen und offen`, s0 === 'Zeller 1 offen' && s1 === 'Zeller 1 beantwortet' && s2 === 'Zeller 2 offen', [s0, s1, s2].join(' / '));
      chk(`… beim Speichern vorher kein offenes Wort, danach gemeldet (${tag})`, !OFFEN.test(p1) && OFFEN.test(p2), `${p1} / ${p2}`);
      // genauso wie eine nie beantwortete Frage in 2.15.1
      const o = await open(kind, L1, on, { html: OLD_HTML, exc: ['Müller'] });
      const s3 = await restSt(o.page); const p3 = await save(o.page);
      chk(`… Hinweis, Häkchen und Sperre genau wie bei der nie beantworteten Frage in 2.15.1 (${tag})`, s3 === s2 && p3.replace('Bitte prüfe Schulname', 'Bitte prüfe Namen, Schulname') === p2 /* Wortlaut seit 3.4.0 */, `${s3} / ${p3} statt ${p2}`);
      await o.ctx.close();
      await no(page);
      const s4 = await restSt(page); const p4 = await save(page);
      chk(`… nach erneutem „Kein Name dabei“ beantwortet, beim Speichern kein offenes Wort (${tag})`, s4 === 'Zeller 2 beantwortet' && !OFFEN.test(p4), `${s4} / ${p4}`);
      await dropExc(page, 'Müller');
      const s5 = await restSt(page);
      chk(`Fall 2 (${tag}): Ausnahme wieder entfernt → „Zeller“ 1 Stelle, offen`, s5 === 'Zeller 1 offen', s5);
      await ctx.close();
    });
    cases.push(async (chk) => {
      const { page, ctx } = await open(kind, ['Heute hat Zeller Dienst.', 'Heute kommt Anna Schmidt.'], on);
      await no(page);
      await addExc(page, 'Schmidt');
      const s = await restSt(page); const p = await save(page);
      chk(`Fall 3 (${tag}): Ausnahme „Schmidt“ ändert Liste und Stellen nicht, Frage bleibt beantwortet`, s === 'Zeller 1 beantwortet' && !OFFEN.test(p), `${s} / ${p}`);
      await ctx.close();
    });
  }
  cases.push(async (chk) => {
    // zum Vergleich: 2.15.1
    const { page, ctx } = await open('txt', L1, on, { html: OLD_HTML });
    await no(page); await addExc(page, 'Müller');
    const a = await restSt(page);
    await dropExc(page, 'Müller');
    const b = await restSt(page);
    chk(`zum Vergleich 2.15.1 (${sw(on)}): Fall 1 „beantwortet“ mit 2 Stellen, Fall 2 „beantwortet“ mit 1 Stelle`, a === 'Zeller 2 beantwortet' && b === 'Zeller 1 beantwortet', `${a} / ${b}`);
    await ctx.close();
  });
  cases.push(async (chk) => {
    // das Häkchen auf „Speichern“ gilt nur für den Stand, den es bestätigt hat
    const { page, ctx } = await open('txt', L1, on);
    await goTo(page, 'a3'); await waitCheck(page);
    await page.check('#ack-all');
    await addExc(page, 'Müller');
    const p = JSON.parse(await save(page));
    chk(`Häkchen auf „Speichern“ verfällt, wenn eine Stelle dazukommt (${sw(on)})`, p.haken === false && OFFEN.test(p.punkte.join()), JSON.stringify(p));
    await ctx.close();
  });
  cases.push(async (chk) => {
    // nichts geändert: Frage bleibt beantwortet
    const { page, ctx } = await open('txt', [...L1, 'Die Rose blüht. Rose kommt. Winter auch. Heute kommt Frau Rose.', 'Der Winter ist kalt. Herr Winter fehlt.', 'Lilie und Fuchs. Frau Fuchs kommt.'], on);
    const nb = await page.evaluate(() => window.__anon.questions().filter((q) => q.kind !== 'rest').length);
    for (let i = 0; i < 30; i++) { const more = await page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind !== 'rest' && !A.answerOf(x)); if (q) A.answer(q, false); return !!q; }); if (!more) break; }
    await no(page);
    const s0 = await restSt(page); const seen = [];
    const step = async (name, fn) => { await fn(); const s = await restSt(page); if (s !== s0) seen.push(`${name}: ${s}`); };
    await step('Speichern und zurück', () => save(page));
    await step('Datei und zurück', async () => { await goTo(page, 'a1'); await toA2(page); });
    await step('neu rechnen', () => page.evaluate(() => { for (let i = 0; i < 3; i++) window.__anon.runAnalysis(); }));
    await step('Fragen noch einmal zeigen, vor und zurück', async () => { await showRest(page); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); });
    await step('Klick auf ein Wort', async () => { await showRest(page); await page.click('#rest-list .restword'); });
    await step('„Kein Name dabei“ noch einmal', () => no(page));
    await step('Modus wechseln', async () => { await goTo(page, 'a1'); await page.check('input[name=mode][value="reversible"]'); await toA2(page); });
    await step('andere Antwort noch einmal gleich gegeben', () => page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind !== 'rest'); A.answer(q, false); }));
    chk(`Frage bleibt beantwortet bei Hin und Her, Neu-Rechnen, Moduswechsel; davor ${nb} andere Fragen (${sw(on)})`, nb >= 2 && /beantwortet$/.test(s0) && !seen.length, `${nb} / ${s0} / ${seen.join('; ')}`);
    await ctx.close();
  });
  cases.push(async (chk) => {
    // Trefferarten und Spaltenwahl umstellen setzt wie in 2.15.1 alle Antworten zurück (nicht nur die Sammelfrage)
    const r = [];
    for (const html of [HTML, OLD_HTML]) {
      const { page, ctx } = await open('xlsx', ['Heute hat Zeller Dienst.', 'Rose kommt heute.'], on, { html });
      await page.evaluate(() => { const A = window.__anon; A.answer(A.questions().find((x) => x.kind === 'word'), false); });
      const n = () => page.evaluate(() => window.__anon.app.answers.size);
      await no(page);
      const a = await n();
      await settings(page); await page.click('#opt-unsureOn'); await page.click('#opt-unsureOn'); await toA2(page);
      const b = await n();
      await no(page);
      const c = await n();
      await page.evaluate(() => window.__anon.applyColumns());
      r.push(`${a} ${b} ${c} ${await n()}`);
      await ctx.close();
    }
    chk(`„Unsichere Treffer“ oder Spaltenwahl umstellen: alle Antworten zurückgesetzt wie in 2.15.1 (${sw(on)})`, r[0] === r[1] && r[0] === '2 0 1 0', r.join(' / '));
  });
  cases.push(async (chk) => {
    // frühere Antwort ändern und zurück: spätere Antworten werden wiederholt; die Sammelfrage ohne geänderte Stellen bleibt beantwortet
    const r = [];
    for (const html of [HTML, OLD_HTML]) {
      const { page, ctx } = await open('txt', ['Heute hat Zeller Dienst.', 'Rose kommt heute.'], on, { html });
      const has = await page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'word'); if (q) A.answer(q, false); return !!q; });
      await no(page);
      await page.evaluate(() => { const A = window.__anon; A.answer(A.questions().find((x) => x.kind === 'word'), true); });
      const a = await restSt(page);
      await page.evaluate(() => { const A = window.__anon; A.answer(A.questions().find((x) => x.kind === 'word'), false); });
      r.push(`${has} ${a} ${await restSt(page)}`);
      await ctx.close();
    }
    chk(`frühere Antwort ändern: Sammelfrage bleibt beantwortet wie in 2.15.1 (${sw(on)})`, r[0] === r[1] && r[0] === 'true Zeller 1 beantwortet Zeller 1 beantwortet', r.join(' / '));
  });
  cases.push(async (chk) => {
    // Guardian-Lauf 1, Fund 1: Art wechseln rechnet mehrmals; der Zwischenstand verwirft die Antwort nicht
    for (const [mark, L, erst, dann] of [['Zeller-Müller', L1, 'addOrg', 'addManual'], ['Zeller-Müller', L1, 'addManual', 'addOrg'], ['Tannhofen', ['Heute hat Zeller Dienst.', 'Heute kommt Herr Tannhofen.'], 'addOrg', 'addManual']]) {
      const { page, ctx } = await open('txt', L, on);
      await page.evaluate((w) => [...document.querySelectorAll('#docview mark')].find((m) => m.textContent === w).click(), mark);
      await page.evaluate(([f, w]) => window.__anon[f](w), [erst, mark]);
      await no(page);
      const a = await restSt(page);
      await page.evaluate(([f, w]) => window.__anon[f](w), [dann, mark]);
      const b = await restSt(page);
      const t = await page.evaluate(async () => (await window.__anon.buildOutput('txt')).text);
      chk(`„${mark}“ ausgeschaltet, ${erst}, „Kein Name dabei“, ${dann}: gleiche Stellen, Frage bleibt beantwortet (${sw(on)})`, a === 'Zeller 1 beantwortet' && b === a && !t.includes(mark), `${a} / ${b} / ${t}`);
      await ctx.close();
    }
  });
  cases.push(async (chk) => {
    // rückbaufähig: Fall 1, speichern, Rückbau exakt
    const { page, ctx } = await open('txt', [...L1, 'Frau Okonkwo kommt.'], on, { mode: 'reversible' });
    await no(page); await addExc(page, 'Müller'); await no(page);
    await goTo(page, 'a3'); await ackPoints(page);
    const kd = await saveKey(page); const kp = path.join(outDir, `k-${sw(on)}.json`); await kd.saveAs(kp);
    const e = await exportWithAck(page, 'txt'); const op = path.join(outDir, `r-${sw(on)}.txt`); await e.dl.saveAs(op);
    await ctx.close();
    const r = await newPage();
    await r.page.click('#go-restore');
    await r.page.setInputFiles('#rb-file', op);
    await r.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
    await r.page.setInputFiles('#rb-key', kp);
    await r.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
    await r.page.click('#rb-btn-check');
    await rbConfirm(r.page, true);
    await rbNext(r.page);
    const dlP = r.page.waitForEvent('download');
    await r.page.click('#rb-btn-save');
    const f = path.join(outDir, `z-${sw(on)}.txt`); await (await dlP).saveAs(f);
    const back = fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '').replace(/\r/g, '').trimEnd();
    chk(`Rückbau exakt, Schlüsseldatei ohne Kennung der Sammelfrage (${sw(on)})`, back === [...L1, 'Frau Okonkwo kommt.'].join('\n') && !/Okonkwo/.test(fs.readFileSync(op, 'utf8')) && !/r:|zeller@/i.test(fs.readFileSync(kp, 'utf8')), back);
    await r.ctx.close();
  });
  // ---------- zufällige Klickfolgen ----------
  for (const kind of ['txt', 'xlsx']) cases.push(async (chk) => {
    const LZ = ['Heute hat Zeller Dienst.', 'Heute fehlt Zeller-Müller.', 'Termin mit Kühne-Binder und Binder.', 'Rose kommt. Die Rose blüht. Frau Rose fehlt.', 'Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Kirchberg kommt. Herr Müller fehlt. Hofbauer Lisa.', 'Winter kommt, Fuchs auch. Zeller-Hofbauer fehlt.'];
    const { page, ctx } = await open(kind, LZ, on);
    const r = await page.evaluate(() => {
      const A = window.__anon; const { app } = A; let s = 7; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
      const W = ['Müller', 'Zeller', 'Binder', 'Kühne', 'Hofbauer', 'Kirchberg', 'Rose', 'Lisa'];
      const lists = ['exceptions', 'manualTerms', 'orgTerms'];
      // unabhängig gezählt: jede nicht ersetzte Stelle der gezeigten Wörter im Text
      const places = () => { const q = A.questions().find((x) => x.kind === 'rest'); if (!q) return null; const t = app.result.fullText; const on = app.result.hits.filter((h) => h.on); const keys = new Set(q.words.map((w) => w.word.toLowerCase()));
        return { q, p: [...t.matchAll(/[\p{L}\p{M}]+/gu)].filter((m) => /^\p{Lu}/u.test(m[0]) && keys.has(m[0].toLowerCase()) && !on.some((h) => h.s < m.index + m[0].length && h.e > m.index)).map((m) => m[0] + m.index).join(' ') }; };
      let shown = new Set(); const bad = []; const reopened = []; let answered = 0; let grown = 0; const trail = [];
      for (let run = 0; run < 20; run++) for (let i = 0; i < 25; i++) {
        const before = places(); const was = before && A.answerOf(before.q);
        const k = rnd(10); const w = W[rnd(W.length)]; let what = '';
        if (k < 3) { const l = lists[rnd(3)]; const a = app.state[l]; what = `${l} ${w}`; if (a.includes(w)) app.state[l] = a.filter((x) => x !== w); else a.push(w); A.runAnalysis(); }
        else if (k === 3) { app.state.settings.unsureOn = !app.state.settings.unsureOn; what = 'Unsichere'; A.runAnalysis(); }
        else if (k === 4) { const qs = A.questions().filter((x) => x.kind !== 'rest'); const q = qs.length ? qs[rnd(qs.length)] : null; what = q ? `Antwort ${q.id}` : ''; if (q) A.answer(q, !!rnd(2)); }
        else if (k === 8) { const f = rnd(2) ? 'addManual' : 'addOrg'; what = `${f} ${w}`; A[f](w); }
        else if (k === 9) { const m = [...document.querySelectorAll('#docview mark')]; what = 'Stelle an/aus'; if (m.length) m[rnd(m.length)].click(); }
        else if (k === 5) { what = 'neu rechnen'; A.runAnalysis(); }
        else { const q = A.questions().find((x) => x.kind === 'rest'); what = 'Kein Name dabei'; if (q) { shown.add(places().p); A.answer(q, false); } }
        trail.push(what);
        const now = places(); if (!now) continue;
        if (A.answerOf(now.q)) { answered++; if (!shown.has(now.p)) bad.push(trail.slice(-3).join(' > ')); }
        else { if (was && now.q.id === before.q.id) reopened.push(what); if (was && now.p !== before.p) grown++; }
      }
      return { bad, reopened, answered, grown };
    });
    chk(`500 zufällige Schritte (${kind.toUpperCase()}, ${sw(on)}): beantwortet nur mit genau den gezeigten Stellen; bei gleichen Stellen geht die Frage nicht wieder auf`, !r.bad.length && !r.reopened.length && r.answered > 30 && r.grown > 5, JSON.stringify(r).slice(0, 400));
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
fs.writeFileSync(path.join(here, 'STELLEN-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
