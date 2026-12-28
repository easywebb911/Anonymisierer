// Version 3.0.0 „Sammelfrage zeigt, welche Stelle neu ist“.
// 1. Kern: Treffer und Sammelfrage aller Testtexte wie 2.15.2; places = dieselben Stellen wie where
// 2. Oberfläche: Fälle A und B aus dem Auftrag (TXT, DOCX-Tabelle, XLSX), langes Dokument, anderes Blatt, Tastatur
// 3. Kein Hinweis ohne neue Stelle: Ausnahme entfernt, Antwort geändert und zurück, „Unsichere Treffer“, Spaltenwahl, neues Dokument
// 4. Lange Liste bei 1366×625 ohne Überlauf
// 5. Zufällige Klickfolgen: Hinweis, Marken und Klickziel stimmen immer mit den nie gezeigten Stellen überein
// Aufruf: node tests/neu-test.mjs <Ordner src von 2.15.2> <index-2.15.2.html>   (Ergebnis: tests/NEU-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import JSZip from 'jszip';
import { testDocs } from './testtexte.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, rbNext } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/neu-test.mjs <src 2.15.2> <index-2.15.2.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'neu');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const out = ['# Sammelfrage zeigt, welche Stelle neu ist (Version 3.0.0 gegen 2.15.2)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');

// ---------- 1. Kern ----------
out.push('## Kern: gleich wie 2.15.2', '');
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
      const a = go(alt); const b = go(neu);
      if (JSON.stringify([a.r.hits, a.r.orgWeak, a.rest]) !== JSON.stringify([b.r.hits, b.r.orgWeak, b.rest.map(({ places, ...w }) => w)])) diff.push(name);
      for (const w of b.rest) { n++; if (w.places.map((p) => `${p.unit}:${p.s}`).join() !== w.where.join() || w.places.length !== w.count || !w.places.every((p) => u[p.unit].text.slice(p.s, p.e).toLowerCase() === w.word.toLowerCase())) wrong.push(`${name}: ${w.word}`); }
    }
    check(`${docs.length} Texte, ohne und mit Ausnahmen: Treffer, Hinweise und Sammelfrage samt Stellen gleich (${sw(on)})`, !diff.length, diff.slice(0, 5).join(', '));
    check(`… ${n} Einträge: places und where gleich viele, gleiche Reihenfolge, richtiger Text (${sw(on)})`, !wrong.length, wrong.slice(0, 5).join(', '));
  }
}

// ---------- Oberfläche ----------
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = []; let seq = 0;
async function newPage(html = HTML) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, acceptDownloads: true, reducedMotion: 'reduce' });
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
  if (kind === 'xlsx') {
    const sheets = lines.join('\n').split('\n---\n').map((x) => x.split('\n')); // „---“ beginnt ein neues Blatt
    await fs.promises.writeFile(f, await zip({
      '[Content_Types].xml': `${CT}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
      '_rels/.rels': `${PREL}<Relationship Id="r1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets>${sheets.map((_, i) => `<sheet name="Plan${i + 1}" sheetId="${i + 1}" r:id="r${i + 1}"/>`).join('')}</sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': `${PREL}${sheets.map((_, i) => `<Relationship Id="r${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`,
      ...Object.fromEntries(sheets.map((ls, k) => [`xl/worksheets/sheet${k + 1}.xml`, `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${ls.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>${l}</t></is></c></row>`).join('')}</sheetData></worksheet>`])) }));
  }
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
// Fragekarte lesen: Zustand, Hinweis, je Wort „Stellen | Marke | Tooltip“
const card = (page) => page.evaluate(() => {
  const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest');
  if (!q) return 'keine Frage';
  A.showQ(q.id);
  const hint = document.querySelector('#rest-new');
  return `${A.answerOf(q) ? 'beantwortet' : 'offen'} | ${hint ? hint.innerText + (/^Seit deiner Antwort (ist eine Stelle|sind \d+ Stellen) dazugekommen\. Sie (ist|sind) mit „neu“ gekennzeichnet, ein Klick auf das Wort zeigt sie\.$/.test(hint.querySelector('.lang').textContent) ? '' : ' lange Fassung falsch') : '–'} | ${[...document.querySelectorAll('#rest-list li')].map((li) => [li.querySelector('.restword').textContent, li.querySelector('.restn').textContent, li.querySelector('.restneu') ? li.querySelector('.restneu').textContent : null, li.querySelector('.restword').title === 'Erste neue Stelle zeigen' ? '→neu' : null].filter(Boolean).join(' ')).join(', ')}`;
});
// Version 3.5.5: Bei 625 px Fensterhöhe steht die kurze Fassung da, die lange (ab 768 px) wird in card() mitgeprüft
const H1 = 'Seit deiner Antwort ist eine Stelle dazugekommen („neu“).';
const Hn = (n) => `Seit deiner Antwort sind ${n} Stellen dazugekommen („neu“).`;
async function no(page) { await card(page); await page.click('#q-no'); }
// Klick auf ein Wort: markierte Stelle samt Zeile, sichtbar im Fenster?
async function clickW(page, key) {
  await card(page);
  await page.click(`#rest-list li[data-key="${key}"] .restword`);
  await page.waitForTimeout(150);
  return page.evaluate(() => {
    const m = [...document.querySelectorAll('#docview mark.restmark')].filter((x) => x.classList.contains('cur'));
    if (m.length !== 1) return `${m.length} Marken`;
    const line = m[0].closest('[data-u]'); const r = m[0].getBoundingClientRect(); const v = document.querySelector('#docview').getBoundingClientRect();
    return `${m[0].textContent} in „${line ? line.textContent : ''}“${r.height > 0 && r.top >= Math.max(0, v.top) - 1 && r.bottom <= Math.min(innerHeight, v.bottom) + 1 ? '' : ' nicht sichtbar'}`;
  });
}
const LA = ['Heute hat Zeller Dienst.', 'Der Plan steht.', 'Heute fehlt Zeller-Müller.', 'Gruß Tannhofen'];
const LB = ['Heute hat Zeller Dienst.', 'Gruß Tannhofen-Müller'];
const Z1 = 'Zeller in „Heute hat Zeller Dienst.“'; const Z3 = 'Zeller in „Heute fehlt Zeller-Müller.“';
const cases = [];
const same = (chk, name, got, want) => chk(name, got === want, `${got} statt ${want}`);
for (const on of [true, false]) {
  for (const kind of ['txt', 'docx', 'xlsx']) {
    const tag = `${kind.toUpperCase()}, ${sw(on)}`;
    cases.push(async (chk) => {
      const { page, ctx } = await open(kind, LA, on);
      same(chk, `Fall A (${tag}): am Anfang kein Hinweis, keine Marke`, await card(page), 'offen | – | Zeller 1 Stelle, Tannhofen 1 Stelle');
      same(chk, `… Klick auf „Zeller“ zeigt Zeile 1 (${tag})`, await clickW(page, 'zeller'), Z1);
      await no(page); await addExc(page, 'Müller');
      same(chk, `… nach Antwort und Ausnahme „Müller“: offen, Hinweis, „1 neu“ nur bei „Zeller“ (${tag})`, await card(page), `offen | ${H1} | Zeller 2 Stellen 1 neu →neu, Tannhofen 1 Stelle`);
      same(chk, `… Klick auf „Zeller“ zeigt die neue Stelle in Zeile 3 (${tag})`, await clickW(page, 'zeller'), Z3);
      same(chk, `… Klick auf „Tannhofen“ zeigt seine Stelle (${tag})`, await clickW(page, 'tannhofen'), 'Tannhofen in „Gruß Tannhofen“');
      await no(page);
      same(chk, `… erneut „Kein Name dabei“: beantwortet, kein Hinweis, keine Marke (${tag})`, await card(page), 'beantwortet | – | Zeller 2 Stellen, Tannhofen 1 Stelle');
      same(chk, `… Klick auf „Zeller“ zeigt wieder Zeile 1 (${tag})`, await clickW(page, 'zeller'), Z1);
      await dropExc(page, 'Müller');
      same(chk, `… Ausnahme wieder entfernt: offen, aber nichts neu, also kein Hinweis und keine Marke (${tag})`, await card(page), 'offen | – | Zeller 1 Stelle, Tannhofen 1 Stelle');
      await ctx.close();
    });
    cases.push(async (chk) => {
      const { page, ctx } = await open(kind, LB, on);
      const s0 = await card(page);
      await no(page); await addExc(page, 'Müller');
      const s = await card(page);
      chk(`Fall B (${tag}): neues Wort „Tannhofen“ mit „neu“, Hinweis mit einer Stelle, „Zeller“ ohne Marke`, s0 === 'offen | – | Zeller 1 Stelle' && s === `offen | ${H1} | Zeller 1 Stelle, Tannhofen 1 Stelle neu →neu`, `${s0} / ${s}`);
      await ctx.close();
    });
  }
  cases.push(async (chk) => {
    // mehrere neue Stellen, Antwort mit der Taste N, vorher keine Antwort = kein Hinweis
    const L = ['Heute hat Zeller Dienst.', 'Heute fehlt Zeller-Müller.', 'Morgen fehlt Zeller-Müller.', 'Gruß Tannhofen-Müller'];
    const { page, ctx } = await open('txt', L, on);
    await addExc(page, 'Müller');
    const s0 = await card(page);
    await dropExc(page, 'Müller');
    await card(page); await page.keyboard.press('n');
    const s1 = await card(page);
    await addExc(page, 'Müller');
    const s2 = await card(page);
    chk(`Stellen kommen vor der ersten Antwort dazu: kein Hinweis, keine Marke (${sw(on)})`, s0 === 'offen | – | Zeller 3 Stellen, Tannhofen 1 Stelle', s0);
    chk(`Antwort mit Taste N, dann drei neue Stellen: Hinweis „3 Stellen“, Marken „2 neu“ und „neu“ (${sw(on)})`, s1 === 'beantwortet | – | Zeller 1 Stelle' && s2 === `offen | ${Hn(3)} | Zeller 3 Stellen 2 neu →neu, Tannhofen 1 Stelle neu →neu`, `${s1} / ${s2}`);
    const a11y = await page.evaluate(() => { const m = [...document.querySelectorAll('.restneu')]; const hint = document.querySelector('#rest-new'); return m.every((x) => x.tabIndex < 0 && x.previousElementSibling.classList.contains('restn') && x.closest('.restw').querySelector('.restword')) && hint.tagName === 'P' && hint.previousElementSibling.classList.contains('qask') && document.querySelectorAll('#rest-list li:first-child button').length; });
    chk(`Marke steht direkt beim Wort und ist kein Tab-Stopp, Hinweis steht als Absatz unter der Frage (${sw(on)})`, a11y >= 2, String(a11y));
    await card(page); await page.focus('#rest-list li[data-key="zeller"] .restword'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    chk(`Enter auf dem Wort zeigt die erste neue Stelle (${sw(on)})`, (await page.evaluate(() => document.querySelector('#docview mark.restmark.cur').closest('[data-u]').textContent)) === L[1]);
    await ctx.close();
  });
  for (const kind of ['txt', 'docx']) cases.push(async (chk) => {
    const fillL = Array.from({ length: 300 }, (_, i) => `Der Plan für Raum ${i + 1} steht.`);
    const { page, ctx } = await open(kind, ['Heute hat Zeller Dienst.', ...fillL, 'Heute fehlt Zeller-Müller.', ...fillL], on);
    const s0 = await clickW(page, 'zeller');
    await no(page); await addExc(page, 'Müller');
    const s = await clickW(page, 'zeller');
    chk(`langes Dokument (${kind.toUpperCase()}, ${sw(on)}): Klick rollt zur neuen Stelle weit unten`, s0 === Z1 && s === Z3, `${s0} / ${s}`);
    await ctx.close();
  });
  cases.push(async (chk) => {
    const { page, ctx } = await open('xlsx', ['Heute hat Zeller Dienst.', 'Der Plan steht.', '---', 'Der Plan steht.', 'Heute fehlt Zeller-Müller.'], on);
    const tab = () => page.evaluate(() => window.__anon.app.sheetTab || 0);
    const s0 = `${await clickW(page, 'zeller')} ${await tab()}`;
    await no(page); await addExc(page, 'Müller');
    const s1 = `${await clickW(page, 'zeller')} ${await tab()}`;
    await no(page);
    const s2 = `${await clickW(page, 'zeller')} ${await tab()}`;
    chk(`XLSX, neue Stelle auf dem zweiten Blatt (${sw(on)}): Klick öffnet Blatt 2, nach der Antwort wieder Blatt 1`, s0 === `${Z1} 0` && s1 === `${Z3} 1` && s2 === s0, [s0, s1, s2].join(' / '));
    await ctx.close();
  });
  cases.push(async (chk) => {
    // Antwort geändert und zurückgeändert (Guardian-Fund 4 zu 2.15.2): offen, aber nichts neu
    const { page, ctx } = await open('txt', ['Heute hat Zeller Dienst.', 'Rose-Zeller kommt.', 'Rose kommt heute.', 'Heute fehlt Zeller-Müller.'], on);
    const rose = (y) => page.evaluate((v) => { const A = window.__anon; A.answer(A.questions().find((q) => q.kind === 'word'), v); }, y);
    await rose(true); const s0 = await card(page); await no(page);
    await rose(false); const s1 = await card(page);
    await rose(true); const s2 = await card(page);
    chk(`Antwort geändert: neue Stelle mit Hinweis und Marke; zurückgeändert: offen ohne Hinweis und ohne Marke (${sw(on)})`, s0 === 'offen | – | Zeller 2 Stellen, Rose 1 Stelle' && s1 === `offen | ${H1} | Zeller 2 Stellen, Rose 2 Stellen 1 neu →neu` && s2 === s0, [s0, s1, s2].join(' / '));
    await ctx.close();
  });
  cases.push(async (chk) => {
    // „Unsichere Treffer“ und Spaltenwahl setzen alle Antworten zurück; gezeigte Stellen gelten weiter als gesehen
    const { page, ctx } = await open('xlsx', LA, on);
    await no(page);
    await settings(page); await page.click('#opt-unsureOn'); await toA2(page);
    const s1 = await card(page);
    await addExc(page, 'Müller');
    const s2 = await card(page);
    await no(page);
    await page.evaluate(() => window.__anon.applyColumns());
    const s3 = await card(page);
    chk(`„Unsichere Treffer“ oder Spaltenwahl umgestellt: offen ohne Hinweis; danach neue Stelle wird trotzdem gezeigt (${sw(on)})`, s1 === 'offen | – | Zeller 1 Stelle, Tannhofen 1 Stelle' && s2 === `offen | ${H1} | Zeller 2 Stellen 1 neu →neu, Tannhofen 1 Stelle` && s3 === 'offen | – | Zeller 2 Stellen, Tannhofen 1 Stelle', [s1, s2, s3].join(' / '));
    // neues Dokument: nichts mehr gesehen
    await goTo(page, 'a1');
    await loadIn(page, await makeFile('txt', LA)); await toA2(page);
    const s4 = await card(page);
    chk(`neues Dokument (${sw(on)}): kein Hinweis, keine Marke`, s4 === 'offen | – | Zeller 2 Stellen, Tannhofen 1 Stelle', s4);
    const st = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)) + JSON.stringify(window.__anon.app.state));
    chk(`gezeigte Stellen stehen weder im Browser-Speicher noch in den Einstellungen (${sw(on)})`, !/restSeen|0:10/.test(st));
    await ctx.close();
  });
  cases.push(async (chk) => {
    // Guardian-Lauf 1, Fund 1: neue Stelle in einer mit „Nein“ beantworteten Einrichtung ist nach dem Klick auch markiert
    const { page, ctx } = await open('txt', ['Heute hat Quandtner Dienst.', ...Array(60).fill('Der Plan steht.'), 'Frau Lindqvist aus der Kita Quandtner Lindqvist ruft an.', 'Quandtner kommt.'], on);
    const org = (y) => page.evaluate((v) => { const A = window.__anon; A.answer(A.questions().find((q) => q.kind === 'org'), v); }, y);
    await org(true); await no(page); await org(false);
    await page.evaluate(() => { const A = window.__anon; for (let i = 0; i < 9; i++) { const q = A.questions().find((x) => x.kind !== 'rest' && !A.answerOf(x)); if (q) A.answer(q, false); } });
    const s = await card(page); const res = [];
    for (const k of ['quandtner', 'lindqvist']) {
      await card(page); await page.click(`#rest-list li[data-key="${k}"] .restword`); await page.waitForTimeout(150);
      res.push(await page.evaluate(() => { const m = [...document.querySelectorAll('#docview mark.cur')]; const b = m[0] && m[0].getBoundingClientRect(); return `${m.map((x) => x.textContent).join('+')} in „${m[0] ? m[0].closest('[data-u]').textContent : ''}“${b && b.top >= 0 && b.bottom <= innerHeight ? '' : ' nicht sichtbar'}`; }));
    }
    chk(`neue Stelle in einer abgelehnten Einrichtung (${sw(on)}): Klick rollt hin und markiert sie`, /Quandtner 3 Stellen 1 neu →neu/.test(s) && /Lindqvist 1 Stelle neu →neu/.test(s) && /^Quandtner( Lindqvist)? in „Frau Lindqvist aus der Kita Quandtner Lindqvist ruft an\.“$/.test(res[0]) && /Lindqvist in „Frau Lindqvist aus der Kita Quandtner Lindqvist ruft an\.“$/.test(res[1]), `${s} / ${res.join(' / ')}`);
    await ctx.close();
  });
  cases.push(async (chk) => {
    // Guardian-Lauf 2, Fund 1: abgelehnte Einrichtung über einen Zeilenumbruch – Stelle in der zweiten Zeile ist markiert
    const org = (p, y) => p.evaluate((v) => { const A = window.__anon; A.answer(A.questions().find((q) => q.kind === 'org'), v); }, y);
    const rest0 = (p) => p.evaluate(() => { const A = window.__anon; for (let i = 0; i < 9; i++) { const q = A.questions().find((x) => x.kind !== 'rest' && !A.answerOf(x)); if (q) A.answer(q, false); } });
    const click = async (p, k) => {
      await card(p); await p.click(`#rest-list li[data-key="${k}"] .restword`); await p.waitForTimeout(150);
      return p.evaluate(() => { const m = [...document.querySelectorAll('#docview mark.cur')]; const b = m[0] && m[0].getBoundingClientRect(); return `${m.map((x) => x.textContent).join('+')} in „${m[0] ? m[0].closest('[data-u]').textContent : ''}“${b && b.top >= 0 && b.bottom <= innerHeight ? '' : ' nicht sichtbar'}`; });
    };
    const A1 = ['Heute hat Quandtner Dienst.', ...Array(60).fill('Der Plan steht.'), 'Wir fahren zur Kita', 'Sommer Quandtner ist heute zu.', 'Der Plan steht.', 'Heute war die Kita Sommer Quandtner offen.'];
    const a = await open('txt', A1, on);
    await org(a.page, true); await no(a.page); await org(a.page, false); await rest0(a.page);
    const s = await card(a.page); const r = await click(a.page, 'quandtner');
    chk(`Einrichtung über einen Zeilenumbruch (${sw(on)}): Hinweis da, Klick rollt zur neuen Stelle in der zweiten Zeile und markiert sie`, s.includes('Seit deiner Antwort') && /neu →neu/.test(s) && /Quandtner in „Sommer Quandtner ist heute zu\.“$/.test(r), `${s} / ${r}`);
    await a.ctx.close();
    const B1 = ['Wir fahren zur Kita', 'Quandtner Vogel Tannhofen ist heute zu.', 'Der Plan steht.', 'Heute war die Kita Quandtner Vogel Tannhofen offen.'];
    const res = [];
    for (const html of [OLD_HTML, HTML]) {
      const p = await open('txt', B1, on, { html });
      await org(p.page, true); await org(p.page, false); await rest0(p.page);
      res.push([await click(p.page, 'quandtner'), await click(p.page, 'tannhofen')].join(' / '));
      await p.ctx.close();
    }
    chk(`… ohne neue Stelle wie 2.15.2 (${sw(on)}): „Quandtner“ und „Tannhofen“ in der zweiten Zeile markiert`, res[0] === res[1] && !/nicht sichtbar/.test(res[1]) && (res[1].match(/in „Quandtner Vogel/g) || []).length === 2, res.join(' <> '));
  });
  // Neue Versionsnummer 3.0.0: Rückbau mit Schlüsseldatei aus 2.15.2 in 3.0.0 und umgekehrt
  for (const kind of ['txt', 'docx', 'xlsx']) for (const [from, to, label] of [[OLD_HTML, HTML, '2.15.2 → jetzt'], [HTML, OLD_HTML, 'jetzt → 2.15.2']]) cases.push(async (chk) => {
    const lines = ['Frau Lisa Brunovski ruft an.', 'Herr Jonas Lindembro kommt am Montag.', 'Lisa Brunovski und Jonas Lindembro sind da.', 'Der Plan steht.'];
    const units = (p) => p.evaluate(() => window.__anon.app.doc.units.map((u) => u.text).join('\n'));
    const a = await open(kind, lines, on, { mode: 'reversible', html: from });
    const orig = await units(a.page);
    await ackAll(a.page);
    const base = path.join(outDir, `rb-${kind}-${label.slice(0, 1)}-${sw(on)}`);
    await (await saveKey(a.page)).saveAs(base + '.json');
    await (await exportWithAck(a.page, kind)).dl.saveAs(`${base}-anonym.${kind}`);
    await a.ctx.close();
    const { page, ctx } = await newPage(to);
    await page.click('#go-restore');
    await page.setInputFiles('#rb-file', `${base}-anonym.${kind}`);
    await page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
    await page.setInputFiles('#rb-key', base + '.json');
    await page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
    const st = await page.textContent('#rb-key-status');
    await page.click('#rb-btn-check');
    await rbConfirm(page, true);
    await rbNext(page);
    const dl = page.waitForEvent('download');
    await page.click('#rb-btn-save');
    await (await dl).saveAs(`${base}-zurueck.${kind}`);
    await ctx.close();
    const read = async (f) => { const x = await newPage(HTML); await startAnon(x.page); await loadIn(x.page, f); const t = await units(x.page); await x.ctx.close(); return t; };
    const anon = await read(`${base}-anonym.${kind}`); const back = await read(`${base}-zurueck.${kind}`);
    const key = JSON.parse(fs.readFileSync(base + '.json', 'utf8').replace(/^\uFEFF/, ''));
    chk(`Rückbau ${label} (${kind.toUpperCase()}, ${sw(on)}): Schlüssel angenommen, Text genau wie das Original`, back === orig && !/Brunovski|Lindembro/.test(anon) && st.includes(key.toolVersion), `${st} / ${back}`);
  });
  cases.push(async (chk) => {
    // „bleibt immer stehen“ blendet ein Wort vor der Antwort aus: kommt es zurück, war es bei keiner Antwort dabei
    const { page, ctx } = await open('txt', LA, on);
    await card(page); await page.click('#rest-list li[data-key="tannhofen"] button[data-act="immer"]');
    await no(page);
    await dropExc(page, 'Tannhofen');
    const s = await card(page);
    chk(`nie gezeigtes Wort kommt zurück: gilt nicht als gesehen (${sw(on)})`, s === `offen | ${H1} | Zeller 1 Stelle, Tannhofen 1 Stelle neu →neu`, s);
    await ctx.close();
  });
  cases.push(async (chk) => {
    // lange Liste (über 40 Wörter) bei 1366×625: nichts läuft über
    const syl = ['Brun', 'Dorf', 'Lind', 'Stein', 'Wald', 'Kess', 'Mohr', 'Tann', 'Hall', 'Gras', 'Feld', 'Horn']; const end = ['ovski', 'aqui', 'embro', 'uvelt', 'ixhofen'];
    const names = syl.flatMap((a) => end.map((e) => a + e));
    const L = ['Heute hat Zeller Dienst.', ...names.map((n) => `Heute war ${n} im Haus.`), 'Heute fehlt Zeller-Müller.'];
    const { page, ctx } = await open('txt', L, on);
    const n0 = await page.evaluate(() => window.__anon.questions().find((q) => q.kind === 'rest').words.length);
    await no(page); await addExc(page, 'Müller');
    const s = await clickW(page, 'zeller');
    const box = await page.evaluate(() => {
      const c = document.querySelector('#qcard').getBoundingClientRect(); const bad = [];
      for (const e of document.querySelectorAll('#rest-new, .restneu, #rest-list li, #q-no')) { const r = e.getBoundingClientRect(); if (r.left < c.left - 1 || r.right > c.right + 1) bad.push(e.className || e.id); }
      const l = document.querySelector('#rest-list'); const no = document.querySelector('#q-no').getBoundingClientRect(); const m = document.querySelector('.restneu').getBoundingClientRect();
      return { bad, quer: document.documentElement.scrollWidth > innerWidth || l.scrollWidth > l.clientWidth, scroll: l.classList.contains('scroll'), knopf: no.bottom <= innerHeight, marke: m.height > 0 && m.height < 26, breite: innerWidth };
    });
    const top = (p) => p.evaluate(() => { const A = window.__anon; A.showQ(A.questions().find((q) => q.kind === 'rest').id); const c = document.querySelector('#qcard').getBoundingClientRect(); return Math.round(document.querySelector('#q-no').getBoundingClientRect().bottom - c.top); });
    const o = await open('txt', L, on, { html: OLD_HTML, exc: ['Müller'] });
    const y0 = await top(o.page); const y1 = await top(page);
    await o.ctx.close();
    chk(`… „Kein Name dabei“ steht mit Hinweis nicht tiefer in der Karte als in 2.15.2 (${sw(on)})`, y1 <= y0 + 1, `${y1} statt ${y0}`);
    chk(`${n0} Wörter in der Liste, 1366×625 (${sw(on)}): Hinweis, Marke und Knopf ohne Überlauf; Klick zeigt die neue Stelle`, n0 >= 40 && !box.bad.length && !box.quer && box.scroll && box.knopf && box.marke && s === Z3, `${n0} ${JSON.stringify(box)} ${s}`);
    await ctx.close();
  });
  // ---------- zufällige Klickfolgen ----------
  for (const kind of ['txt', 'xlsx']) cases.push(async (chk) => {
    const LZ = ['Heute hat Zeller Dienst.', 'Heute fehlt Zeller-Müller.', 'Termin mit Kühne-Binder und Binder.', 'Rose kommt. Die Rose blüht. Frau Rose fehlt.', 'Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Kirchberg kommt. Herr Müller fehlt. Hofbauer Lisa.', 'Winter kommt, Fuchs auch. Zeller-Hofbauer fehlt.'];
    const { page, ctx } = await open(kind, LZ, on);
    const r = await page.evaluate(() => {
      const A = window.__anon; const { app } = A; let s = 11; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
      const W = ['Müller', 'Zeller', 'Binder', 'Kühne', 'Hofbauer', 'Kirchberg', 'Rose', 'Lisa']; const lists = ['exceptions', 'manualTerms', 'orgTerms'];
      // unabhängig vom Tool gezählt: nicht ersetzte Stellen der angezeigten Wörter im Text
      const shownPlaces = () => { const q = A.questions().find((x) => x.kind === 'rest'); if (!q) return null; A.showQ(q.id); const t = app.result.fullText; const on = app.result.hits.filter((h) => h.on);
        const words = [...document.querySelectorAll('#rest-list li')].map((li) => ({ w: li.querySelector('.restword').textContent, mark: li.querySelector('.restneu') ? li.querySelector('.restneu').textContent : '', li }));
        const all = [...t.matchAll(/[\p{L}\p{M}]+/gu)].filter((m) => /^\p{Lu}/u.test(m[0]) && !on.some((h) => h.s < m.index + m[0].length && h.e > m.index));
        return { q, words: words.map((x) => ({ ...x, p: all.filter((m) => m[0].toLowerCase() === x.w.toLowerCase()).map((m) => m.index) })) }; };
      const seen = new Set(); const bad = []; let hints = 0; let openNoHint = 0; let clicks = 0; const trail = [];
      for (let i = 0; i < 500; i++) {
        // alle 50 Schritte Zustand wie nach dem Laden (nichts beantwortet, nichts gezeigt)
        if (i % 50 === 0) { seen.clear(); app.restSeen = new Map(); app.answers = new Map(); app.answerLog = new Map(); }
        const k = rnd(11); const w = W[rnd(W.length)]; let what = '';
        if (k < 3) { const l = lists[rnd(3)]; const a = app.state[l]; what = `${l} ${w}`; if (a.includes(w)) app.state[l] = a.filter((x) => x !== w); else a.push(w); A.runAnalysis(); }
        else if (k === 3) { app.state.settings.unsureOn = !app.state.settings.unsureOn; what = 'Unsichere'; A.runAnalysis(); }
        else if (k === 4) { const qs = A.questions().filter((x) => x.kind !== 'rest'); const q = qs.length ? qs[rnd(qs.length)] : null; what = q ? `Antwort ${q.id}` : ''; if (q) A.answer(q, !!rnd(2)); }
        else if (k === 5) { const f = rnd(2) ? 'addManual' : 'addOrg'; what = `${f} ${w}`; A[f](w); }
        else if (k === 6) { const m = [...document.querySelectorAll('#docview mark')]; what = 'Stelle an/aus'; if (m.length) m[rnd(m.length)].click(); }
        else if (k === 7) { const b = shownPlaces() ? [...document.querySelectorAll('#rest-list button[data-act]')] : []; what = 'Knopf am Wort'; if (b.length) b[rnd(b.length)].click(); }
        else { const c = shownPlaces(); what = 'Kein Name dabei'; if (c) { for (const x of c.words) for (const p of x.p) seen.add(p); document.querySelector('#q-no').click(); } }
        trail.push(what);
        const c = shownPlaces(); if (!c) continue;
        const fresh = c.words.map((x) => (seen.size ? x.p.filter((p) => !seen.has(p)) : [])); const n = fresh.reduce((a, b) => a + b.length, 0);
        const hint = document.querySelector('#rest-new'); const open = !A.answerOf(c.q);
        const wantHint = !n ? '' : n === 1 ? 'ist eine Stelle dazugekommen' : `sind ${n} Stellen dazugekommen`;
        const say = (x) => bad.push(`${x}: ${trail.slice(-3).join(' > ')}`);
        if (hint ? !n || !hint.textContent.includes(wantHint) : n) say('Hinweis');
        if (n && !open) say('neu, aber beantwortet');
        c.words.forEach((x, j) => { const f = fresh[j].length; if (x.mark !== (!f ? '' : f === x.p.length ? 'neu' : `${f} neu`)) say(`Marke ${x.w} ${x.mark}`); });
        if (n) hints++; else if (open && seen.size) openNoHint++;
        const j = rnd(c.words.length); const target = fresh[j].length ? fresh[j][0] : c.words[j].p[0];
        c.words[j].li.querySelector('.restword').click(); clicks++;
        const cur = document.querySelector('#docview mark.restmark.cur'); const strong = A.currentHits();
        const base = app.result.unitStarts;
        if (cur) { const el = cur.closest('[data-u]'); let off = 0; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { if (cur.contains(tw.currentNode)) break; off += tw.currentNode.data.length; } if (kindOff(el) && base[Number(el.dataset.u)] + off !== target) say(`Klickziel ${c.words[j].w}`); }
        else { const h = app.result.hits.find((x) => x.id === strong[0]); if (!h || h.s > target || h.e < target || !document.querySelector(`#docview mark.cur[data-h="${h.id}"]`)) say(`Klickziel ohne Marke ${c.words[j].w}`); }
      }
      function kindOff(el) { return el.textContent === app.doc.units[Number(el.dataset.u)].text; }
      return { bad, hints, openNoHint, clicks };
    });
    chk(`500 zufällige Schritte (${kind.toUpperCase()}, ${sw(on)}): Hinweis, Marken und Klickziel genau nach den nie gezeigten Stellen`, !r.bad.length && r.hints > 20 && r.openNoHint > 10 && r.clicks > 200, JSON.stringify(r).slice(0, 500));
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
fs.writeFileSync(path.join(here, 'NEU-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
