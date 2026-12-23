// Version 2.9.0 „Diese Wörter bleiben stehen“: Testlauf restwoerter.
// 1. Testdatei „reste“ (txt, docx, xlsx; erfunden): Liste genau wie Soll; nach „Name“/„Einrichtung“ je Wort steht keines
//    mehr in der Ausgabe (Modi Person A, Name, rückbaufähig; dazu „Unsichere Treffer“ aus); Rückbau exakt.
// 2. anmeldung.*: Liste enthält GYMTH und OGTS; nach „Einrichtung“ auf GYMTH steht GYMTH 0-mal in der Ausgabe.
// 3. sachtext.txt: höchstens 5 Wörter, jedes benannt.
// 4. Kein stilles Speichern: offene Sammelfrage -> Punkt auf „Speichern“; „Kein Name dabei“ -> Punkt weg; neues Wort ->
//    Frage wieder offen.
// 5. Weg-Gleichheit: übernommen, dann ausgeschaltet = nie übernommen; „bleibt immer stehen“ und zurück = nie.
// Gegenprobe: RESTE_HTML=<index.html von main> muss scheitern.
// Aufruf: node tests/restwoerter-test.mjs   (Ergebnis: tests/RESTWOERTER-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { FXT as FXT_TRAEGER, makeAll } from './make-traeger.mjs';
import { startAnon, loadIn, goTo, waitCheck, exportWithAck, saveKey, rbConfirm, ackPoints } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const HTML = process.env.RESTE_HTML ? path.resolve(process.env.RESTE_HTML) : path.join(root, 'index.html');
const FX = path.join(here, 'fixtures-reste');
const outDir = path.join(here, 'out', 'restwoerter');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
let pwMod;
try { pwMod = createRequire(import.meta.url)('playwright'); } catch { pwMod = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
await makeAll();

// ---------- Testdatei „reste“ (alle Namen erfunden) ----------
export const RESTE = [
  'Herr Bodo Rautenbach kommt.',
  'Frau Gesine Kortlang kommt.',
  'Viele Grüße',
  'Karsten Dobbeling',
  'Frau Okonkwo vom Gymnasium Kirchberg Tannhofen',
  'Herr Dorfner vom Förderverein Lindenblick',
  'Wir freuen uns über unsere Arbeit am GYMTH.',
  'Es kommen Sonnleitner und Hallmayer.',
  'Der Elternabend beginnt um 19 Uhr in der Aula.',
  'Bitte bringen Sie das ausgefüllte Formular mit.',
  'Für Getränke und kleine Speisen ist gesorgt.',
  'Die Anmeldung für die Ferienbetreuung endet am Freitag.',
  'Fragen beantwortet gerne das Sekretariat.',
];
// Soll: Wort -> Knopf
// Version 2.13.0: „Rautenbach“ und „Sonnleitner“ stehen in der Zusatzliste Namen und werden schon von selbst ersetzt (GONE_213)
const SOLL = { Kortlang: 'name', Dobbeling: 'name', Tannhofen: 'einr', Lindenblick: 'einr', GYMTH: 'einr', Hallmayer: 'name', Kirchberg: 'name' };
// Version 2.13.1: „Kirchberg“ (Ort und häufiger Name) wird nicht mehr ersetzt und steht in der Sammelfrage
const GONE_213 = ['Rautenbach', 'Sonnleitner'];
const ZO = { date: new Date(Date.UTC(2026, 0, 1, 12)), createFolders: false };
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
async function save(name, files) {
  const z = new JSZip();
  for (const [n, c] of Object.entries(files)) z.file(n, c, ZO);
  fs.writeFileSync(path.join(FX, name), await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}
async function makeReste() {
  fs.mkdirSync(FX, { recursive: true });
  fs.writeFileSync(path.join(FX, 'reste.txt'), RESTE.join('\r\n') + '\r\n');
  const run = (t) => `<w:r><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
  await save('reste.docx', {
    '[Content_Types].xml': X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    '_rels/.rels': X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/document.xml': X + `<w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${RESTE.map((l) => `<w:p>${run(l)}</w:p>`).join('')}<w:sectPr/></w:body></w:document>`,
  });
  const rows = RESTE.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="s"><v>${i}</v></c></row>`).join('');
  await save('reste.xlsx', {
    '[Content_Types].xml': X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>',
    '_rels/.rels': X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': X + `<workbook xmlns="${S}" xmlns:r="${R}"><sheets><sheet name="Liste" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rIdS" Type="${R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': X + `<worksheet xmlns="${S}"><sheetData>${rows}</sheetData></worksheet>`,
    'xl/sharedStrings.xml': X + `<sst xmlns="${S}" count="${RESTE.length}" uniqueCount="${RESTE.length}">${RESTE.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join('')}</sst>`,
  });
}
await makeReste();

const report = [];
const log = (s = '') => { report.push(s); console.log(s); };
const results = [];
function check(name, ok, detail = '') { results.push([name, ok]); log(`- ${ok ? 'OK' : 'FEHLER'}: ${name}${detail ? ' – ' + detail : ''}`); }
const requests = [];
const errors = [];
const browser = await pwMod.chromium.launch();
let seq = 0;
async function newPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + HTML);
  return { page, ctx };
}
const MODES = ['person', 'name', 'reversible'];
const unxml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const countCI = (t, w) => t.toLowerCase().split(w.toLowerCase()).length - 1;
// Vergleichsinhalt: txt/csv als Text; Word/Excel: alle Texte je Teil (ohne docProps, dort steht die Kennung)
async function content(bytes, kind) {
  if (kind === 'txt' || kind === 'csv') return Buffer.from(bytes).toString('utf8').replace(/^﻿/, '');
  const z = await JSZip.loadAsync(bytes);
  const out = [];
  for (const n of Object.keys(z.files).sort()) {
    if (!/\.(xml|rels)$/.test(n) || /^docProps\//.test(n)) continue;
    const x = await z.file(n).async('string');
    const parts = [];
    for (const m of x.matchAll(/<(?:w:t|t|w:instrText)(?:\s[^>]*)?>([^<]*)<\//g)) parts.push(unxml(m[1]));
    for (const m of x.matchAll(/<sheet\b[^>]*\bname="([^"]*)"/g)) parts.push('BLATT ' + unxml(m[1]));
    if (parts.length) out.push(n + ': ' + parts.join(' ¦ '));
  }
  return out.join('\n');
}
// alle Teile der Ausgabe als Text (für das Zählen von Namen)
async function allText(bytes, kind) {
  if (kind === 'txt' || kind === 'csv') return Buffer.from(bytes).toString('utf8');
  const z = await JSZip.loadAsync(bytes);
  let t = '';
  for (const n of Object.keys(z.files).sort()) if (/\.(xml|rels)$/.test(n)) t += '\n' + unxml(await z.file(n).async('string'));
  return t;
}
async function openUI(file, mode, unsureOff = false) {
  const { page, ctx } = await newPage();
  await startAnon(page, mode);
  if (unsureOff) {
    if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
    await page.uncheck('#opt-unsureOn');
  }
  const st = await loadIn(page, file);
  if (!/Gelesen/.test(st)) throw new Error('Laden: ' + st);
  await goTo(page, 'a2');
  return { page, ctx };
}
const restQ = (page) => page.evaluate(() => { const q = window.__anon.questions().find((x) => x.kind === 'rest'); return q ? { id: q.id, words: q.words.map((w) => ({ key: w.key, word: w.word, count: w.count, keep: !w.replacedElsewhere })) } : null; });
// Sammelfrage zeigen (über den Punkt auf „Speichern“ wäre es auch möglich; hier über „Nächste Frage“ bis zum Ende)
async function showRestQ(page) {
  for (let i = 0; i < 200; i++) {
    const kind = await page.evaluate(() => { const r = window.__anon.shownQuestion(); const q = window.__anon.questions()[r.idx]; return q ? q.kind : null; });
    if (kind === 'rest') return true;
    if (await page.isDisabled('#q-next')) {
      // unbeantwortete Frage davor: weiter springen über die Testschnittstelle (keine Antwort geben)
      const id = await page.evaluate(() => (window.__anon.questions().find((x) => x.kind === 'rest') || {}).id);
      if (!id) return false;
      await page.evaluate((x) => window.__anon.showQ(x), id);
      return true;
    }
    await page.click('#q-next');
  }
  return false;
}
// Eintrag der Personen- bzw. Einrichtungsliste ausschalten (wie ein Mensch: Liste zeigen, Schalter aus)
async function switchOff(page, display) {
  if (await page.isHidden('#entities')) await page.click('#tgl-entities');
  await page.uncheck(`#entities input[aria-label="${display} an/aus"]`);
}
async function clickWord(page, key, act) {
  await showRestQ(page);
  await page.click(`#rest-list li[data-key="${key}"] button[data-act="${act}"]`);
}
async function exportFile(page, ext, mode, tag) {
  await goTo(page, 'a3');
  let keyPath = null;
  if (mode === 'reversible') {
    await ackPoints(page);
    const kd = await saveKey(page);
    keyPath = path.join(outDir, `${tag}-${++seq}-${kd.suggestedFilename()}`);
    await kd.saveAs(keyPath);
  }
  const r = await exportWithAck(page, ext);
  if (!r.dl) throw new Error('Speichern: ' + r.status);
  const outPath = path.join(outDir, `${tag}-${++seq}-${r.dl.suggestedFilename()}`);
  await r.dl.saveAs(outPath);
  return { outPath, keyPath };
}
async function restore(file, key) {
  const { page, ctx } = await newPage();
  await page.click('#go-restore');
  await page.setInputFiles('#rb-file', file);
  await page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await page.setInputFiles('#rb-key', key);
  await page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await page.click('#rb-btn-check');
  const verdict = await page.evaluate(() => window.__anon.rb.plan.verdict);
  await rbConfirm(page, true);
  let bytes = null;
  if (!(await page.$eval('#r2-next', (b) => b.disabled))) {
    await page.click('#r2-next');
    if (await page.$('#rb-left-ack')) await page.check('#rb-left-ack').catch(() => {});
    const dlP = page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await page.click('#rb-btn-save');
    const dl = await dlP;
    if (dl) { const p = path.join(outDir, `r${++seq}-${dl.suggestedFilename()}`); await dl.saveAs(p); bytes = fs.readFileSync(p); }
  }
  await ctx.close();
  return { bytes, verdict };
}

log('# Testlauf „restwoerter“ (Version 2.9.0: Diese Wörter bleiben stehen)');
log('');
log(`Geprüfte Datei: ${path.relative(root, HTML)}. Nur Chromium, Firefox prüft Easy. Alle Namen erfunden.`);
log('');
const table = [];

// ---------- 1. Testdatei „reste“ ----------
log('## 1. Testdatei „reste“ (txt, docx, xlsx)');
log('');
const sollKeys = Object.keys(SOLL);
for (const ext of ['txt', 'docx', 'xlsx']) {
  const file = path.join(FX, 'reste.' + ext);
  const orig = await content(fs.readFileSync(file), ext);
  for (const [mode, unsureOff] of [...MODES.map((m) => [m, false]), ['person', true]]) {
    const tag = `reste-${ext}-${mode}${unsureOff ? '-unsicher-aus' : ''}`;
    const { page, ctx } = await openUI(file, mode, unsureOff);
    const q = await restQ(page);
    const words = q ? q.words.map((w) => w.word) : [];
    const extra = words.filter((w) => !sollKeys.includes(w));
    const missing = sollKeys.filter((w) => !words.includes(w));
    const isLast = await page.evaluate(() => { const qs = window.__anon.questions(); return qs.length > 0 && qs[qs.length - 1].kind === 'rest'; });
    check(`${tag}: Liste = Soll (${sollKeys.length} Wörter), letzte Frage`, !extra.length && !missing.length && isLast, `gemessen: ${words.join(', ')}${extra.length ? ' · zusätzlich: ' + extra.join(', ') : ''}${missing.length ? ' · fehlt: ' + missing.join(', ') : ''}`);
    for (const w of sollKeys) {
      const cur = await restQ(page);
      const it = cur && cur.words.find((x) => x.word === w);
      if (it) await clickWord(page, it.key, SOLL[w]);
    }
    const after = await restQ(page);
    const { outPath, keyPath } = await exportFile(page, ext, mode, tag);
    await ctx.close();
    const t = await allText(fs.readFileSync(outPath), ext);
    const left = [...sollKeys, ...GONE_213].filter((w) => countCI(t, w) > 0);
    check(`${tag}: nach „Name“/„Einrichtung“ je Wort steht keines mehr in der Ausgabe`, !left.length, left.length ? 'noch da: ' + left.map((w) => `${w} (${countCI(t, w)})`).join(', ') : `Liste danach: ${after ? after.words.map((w) => w.word).join(', ') : 'leer'}`);
    let rb = '';
    if (mode === 'reversible') {
      const r = await restore(outPath, keyPath);
      const ok = !!r.bytes && (await content(r.bytes, ext)) === orig;
      check(`${tag}: Rückbau exakt`, ok, r.verdict);
      rb = ok ? 'exakt' : 'NICHT exakt';
    }
    table.push(`| 1 reste | ${ext} | ${mode}${unsureOff ? ', Unsichere aus' : ''} | Liste = ${sollKeys.length} Soll-Wörter; danach 0 in der Ausgabe${mode === 'reversible' ? '; Rückbau exakt' : ''} | ${words.length} Wörter${extra.length || missing.length ? ' (abweichend)' : ''}; danach ${left.length ? left.join(', ') : '0'}${rb ? '; Rückbau ' + rb : ''} |`);
  }
}
log('');

// ---------- 2. anmeldung.* ----------
log('## 2. anmeldung.*: GYMTH');
log('');
for (const ext of ['txt', 'csv', 'docx', 'xlsx', 'pdf']) {
  for (const mode of MODES) {
    const tag = `anmeldung-${ext}-${mode}`;
    const { page, ctx } = await openUI(path.join(FXT_TRAEGER, 'anmeldung.' + ext), mode);
    const q = await restQ(page);
    const words = q ? q.words.map((w) => w.word) : [];
    check(`${tag}: Liste enthält GYMTH und OGTS`, words.includes('GYMTH') && words.includes('OGTS'), `Liste: ${words.join(', ')}`);
    const it = q && q.words.find((w) => w.word === 'GYMTH');
    if (it) await clickWord(page, it.key, 'einr');
    const outExt = ext === 'pdf' ? 'txt' : ext;
    const { outPath } = await exportFile(page, outExt, mode, tag);
    await ctx.close();
    const n = (await allText(fs.readFileSync(outPath), outExt)).split('GYMTH').length - 1;
    check(`${tag}: nach „Einrichtung“ auf GYMTH steht GYMTH 0-mal in der Ausgabe`, n === 0, `${n}-mal`);
    table.push(`| 2 anmeldung | ${ext} | ${mode} | GYMTH und OGTS in der Liste; danach GYMTH 0-mal | Liste ${words.join(', ')}; GYMTH ${n}-mal |`);
  }
}
log('');

// ---------- 3. sachtext.txt ----------
log('## 3. sachtext.txt');
log('');
const WHY = {
  Pausenverkauf: 'Sachwort (zusammengesetzt, steht nicht in der Wortliste), kein Name',
  Klassenleitung: 'Sachwort (zusammengesetzt, steht nicht in der Wortliste), kein Name',
  Tannfeld: 'erfundener Ortsname („in die Stadt Tannfeld“), kein Personenname',
};
{
  const { page, ctx } = await openUI(path.join(FXT_TRAEGER, 'sachtext.txt'), 'person');
  const q = await restQ(page);
  await ctx.close();
  const words = q ? q.words.map((w) => w.word) : [];
  const unnamed = words.filter((w) => !WHY[w]);
  check('sachtext.txt: höchstens 5 Wörter in der Liste, jedes benannt', words.length <= 5 && !unnamed.length, `${words.length} Wörter: ${words.map((w) => `${w} – ${WHY[w] || 'NICHT BENANNT'}`).join('; ')}`);
  table.push(`| 3 sachtext | txt | person | ≤ 5 Wörter, jedes benannt | ${words.length}: ${words.join(', ')} |`);
}
log('');

// ---------- 4. Kein stilles Speichern ----------
log('## 4. Kein stilles Speichern');
log('');
for (const ext of ['txt', 'docx', 'xlsx']) {
  const { page, ctx } = await openUI(path.join(FX, 'reste.' + ext), 'person');
  // alle anderen Fragen beantworten („Nein“), damit nur die Sammelfrage offen ist
  for (let i = 0; i < 50; i++) {
    const kind = await page.evaluate(() => { const A = window.__anon; const r = A.shownQuestion(); const q = A.questions()[r.idx]; return q && !A.answerOf(q) ? q.kind : null; });
    if (!kind || kind === 'rest') break;
    await page.click('#q-no');
  }
  await goTo(page, 'a3');
  await waitCheck(page);
  const pts = async () => page.$$eval('#points > li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const p1 = await pts();
  const pt = p1.find((x) => /Wörter sind noch nicht geprüft\. Ist ein Name dabei\?/.test(x));
  check(`${ext}: offene Sammelfrage -> Punkt „${sollKeys.length} Wörter sind noch nicht geprüft. Ist ein Name dabei?“ mit „Ansehen“`, !!pt && pt.startsWith(`${sollKeys.length} Wörter`) && /Ansehen/.test(pt), pt || p1.join(' | '));
  // ohne Häkchen wird nicht gespeichert
  const blocked = await page.isVisible('#ack-all-row') && !(await page.isChecked('#ack-all'));
  check(`${ext}: Speichern braucht das eine Häkchen (Punkt läuft darüber)`, blocked);
  await page.click('#btn-rest');
  const shown = await page.evaluate(() => { const A = window.__anon; const r = A.shownQuestion(); return A.app.screen + ':' + (A.questions()[r.idx] || {}).kind; });
  check(`${ext}: „Ansehen“ zeigt die Sammelfrage auf „Prüfen“`, shown === 'a2:rest', shown);
  const counter = await page.textContent('#qcard .qcount');
  const total = await page.evaluate(() => window.__anon.questions().length);
  check(`${ext}: Sammelfrage zählt im Zähler mit (letzte Frage)`, counter.trim() === `Frage ${total} von ${total}`, counter);
  await page.click('#q-no'); // „Kein Name dabei“
  await goTo(page, 'a3');
  await waitCheck(page);
  const p2 = await pts();
  check(`${ext}: „Kein Name dabei“ -> Punkt weg`, !p2.some((x) => /noch nicht geprüft/.test(x)), p2.join(' | ') || 'keine Punkte');
  // neues Wort: die Person „Okonkwo vom Gymnasium“ ausschalten -> „Okonkwo“ bleibt stehen und ist kein gewöhnliches Wort
  // (Vornamen wie „Gesine“ stehen dagegen in der Wortliste und kämen nicht in die Liste)
  await goTo(page, 'a2');
  const before = (await restQ(page)).words.map((w) => w.word);
  const off = await page.evaluate(() => {
    const A = window.__anon;
    const en = [...A.app.result.entities.values()].find((e) => e.display === 'Okonkwo vom Gymnasium');
    return en ? en.display : null;
  });
  if (off) await switchOff(page, off);
  const q3 = await restQ(page);
  const now = q3 ? q3.words.map((w) => w.word) : [];
  const open = await page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); return !!q && !A.answerOf(q); });
  check(`${ext}: neues Wort (Person „${off}“ ausgeschaltet) -> Frage wieder offen`, !!off && now.includes('Okonkwo') && !before.includes('Okonkwo') && open, `vorher ${before.length}, jetzt ${now.length} Wörter (${now.filter((w) => !before.includes(w)).join(', ')} neu)`);
  await goTo(page, 'a3');
  await waitCheck(page);
  const p3 = await pts();
  check(`${ext}: Punkt wieder da`, p3.some((x) => x.startsWith(`${sollKeys.length + 1} Wörter sind noch nicht geprüft`)), p3.find((x) => /geprüft/.test(x)) || p3.join(' | '));
  await ctx.close();
  table.push(`| 4 stilles Speichern | ${ext} | person | Punkt da; nach „Kein Name dabei“ weg; neues Wort -> wieder offen | ${pt ? 'Punkt da' : 'kein Punkt'}; danach ${p2.some((x) => /geprüft/.test(x)) ? 'noch da' : 'weg'}; neues Wort ${open ? 'offen' : 'NICHT offen'} |`);
}
log('');

// ---------- 5. Weg-Gleichheit ----------
log('## 5. Weg-Gleichheit');
log('');
async function outputOf(ext, mode, steps, tag) {
  const { page, ctx } = await openUI(path.join(FX, 'reste.' + ext), mode);
  await steps(page);
  const { outPath } = await exportFile(page, ext, mode, tag);
  const words = (await restQ(page) || { words: [] }).words.map((w) => w.word);
  await ctx.close();
  return { c: await content(fs.readFileSync(outPath), ext), words };
}
for (const ext of ['txt', 'docx', 'xlsx']) {
  for (const mode of MODES) {
    const tag = `weg-${ext}-${mode}`;
    const never = await outputOf(ext, mode, async () => {}, tag + '-nie');
    const keyOf = async (page, w) => (await restQ(page)).words.find((x) => x.word === w).key;
    // a) Name „Hallmayer“ übernehmen, dann in der Personenliste ausschalten
    const a = await outputOf(ext, mode, async (page) => {
      await clickWord(page, await keyOf(page, 'Hallmayer'), 'name');
      await switchOff(page, 'Hallmayer');
    }, tag + '-name');
    // b) Einrichtung „Lindenblick“ übernehmen, dann in der Einrichtungsliste ausschalten
    const b = await outputOf(ext, mode, async (page) => {
      await clickWord(page, await keyOf(page, 'Lindenblick'), 'einr');
      await switchOff(page, 'Lindenblick');
    }, tag + '-einr');
    // c) „bleibt immer stehen“ für „Hallmayer“, dann aus „Ausnahmen“ wieder entfernen
    let inExc = false;
    const c = await outputOf(ext, mode, async (page) => {
      await clickWord(page, await keyOf(page, 'Hallmayer'), 'immer');
      inExc = await page.evaluate(() => window.__anon.app.state.exceptions.includes('Hallmayer'));
      // Ausnahmen stehen auf dem Bildschirm „Datei“ unter „Einstellungen und eigene Namen“
      await goTo(page, 'a1');
      if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
      await page.click('#exc-chips button[aria-label="Hallmayer entfernen"]');
      await goTo(page, 'a2');
    }, tag + '-immer');
    const same = (x) => x.c === never.c && JSON.stringify(x.words) === JSON.stringify(never.words);
    check(`${tag}: „Name“ übernommen, dann ausgeschaltet = nie übernommen`, same(a), same(a) ? '' : `Liste nie: ${never.words.join(', ')} / danach: ${a.words.join(', ')}`);
    check(`${tag}: „Einrichtung“ übernommen, dann ausgeschaltet = nie übernommen`, same(b), same(b) ? '' : `Liste nie: ${never.words.join(', ')} / danach: ${b.words.join(', ')}`);
    check(`${tag}: „bleibt immer stehen“ und zurück = nie`, inExc && same(c), `in Ausnahmen: ${inExc}`);
    table.push(`| 5 Weg-Gleichheit | ${ext} | ${mode} | übernommen+aus = nie (Name, Einrichtung); „bleibt immer stehen“+zurück = nie | ${same(a) ? 'gleich' : 'VERSCHIEDEN'} / ${same(b) ? 'gleich' : 'VERSCHIEDEN'} / ${same(c) ? 'gleich' : 'VERSCHIEDEN'} |`);
  }
}
log('');

// ---------- 6. Bedienung: Klick zeigt erste Stelle, mehr als 40 Wörter, Taste N ----------
log('## 6. Bedienung der Sammelfrage');
log('');
for (const ext of ['txt', 'docx', 'xlsx']) {
  // niedriges Fenster, damit gerollt werden muss
  const { page, ctx } = await newPage();
  await page.setViewportSize({ width: 1280, height: 420 });
  await startAnon(page, 'person');
  await loadIn(page, path.join(FX, 'reste.' + ext));
  await goTo(page, 'a2');
  await showRestQ(page);
  await page.click('#rest-list li[data-key="hallmayer"] button.restword');
  await page.waitForTimeout(700);
  const st = await page.evaluate(() => {
    const m = document.querySelector('#docview mark.restmark.cur');
    if (!m) return { found: false };
    const r = m.getBoundingClientRect();
    const top = document.querySelector('.top').getBoundingClientRect().bottom;
    return { found: true, text: m.textContent, vis: r.top >= top - 0.5 && r.bottom <= innerHeight + 0.5, bold: getComputedStyle(m).fontWeight };
  });
  check(`${ext}: Klick auf „Hallmayer“ zeigt die erste Stelle (kräftig markiert, im Bild)`, st.found && st.text === 'Hallmayer' && st.vis && Number(st.bold) >= 700, JSON.stringify(st));
  await page.keyboard.press('n');
  const ans = await page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); return A.answerOf(q); });
  check(`${ext}: Taste N = „Kein Name dabei“`, ans === 'nein', String(ans));
  await ctx.close();
}
{
  // 45 erfundene Wörter, die in keiner Wortliste stehen
  const syl = ['zor', 'bril', 'quen', 'vax', 'drum', 'pel', 'tik', 'wo', 'sna'];
  const many = [];
  for (let i = 0; many.length < 45; i++) many.push('Q' + syl[i % 9] + syl[Math.floor(i / 9) % 9] + 'ux');
  const f = path.join(outDir, 'viele.txt');
  fs.writeFileSync(f, many.map((w) => `Heute kam ${w} vorbei.`).join('\n') + '\n');
  const { page, ctx } = await openUI(f, 'person');
  await showRestQ(page);
  const st = await page.evaluate(() => { const l = document.querySelector('#rest-list'); return { n: l.children.length, scroll: l.classList.contains('scroll') && l.scrollHeight > l.clientHeight, all: /alle übernehmen/i.test(document.querySelector('#qcard').textContent) }; });
  check('mehr als 40 Wörter: die Liste rollt, kein „alle übernehmen“', st.n > 40 && st.scroll && !st.all, JSON.stringify(st));
  await ctx.close();
}
// Guardian-Lauf 1, Fund 1: eine Ausnahme aus mehreren Wörtern blendet ihre Einzelwörter nicht aus (wie die Erkennung)
for (const unsureOff of [false, true]) {
  const f = path.join(outDir, 'ausnahme.txt');
  fs.writeFileSync(f, 'Im Haus Wenzelhof wohnen viele.\nGruß aus Wenzelhof von Frau Okonkwo.\nAnsprechpartner: Herr Szymaniak\n');
  const { page, ctx } = await newPage();
  await startAnon(page, 'person');
  await page.evaluate(() => { window.__anon.app.state.exceptions.push('Haus Wenzelhof'); });
  if (unsureOff) { if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.uncheck('#opt-unsureOn'); }
  await loadIn(page, f);
  await goTo(page, 'a2');
  const words = ((await restQ(page)) || { words: [] }).words.map((w) => w.word);
  check(`Ausnahme „Haus Wenzelhof“${unsureOff ? ' (Unsichere Treffer aus)' : ''}: „Wenzelhof“ steht trotzdem in der Liste`, words.includes('Wenzelhof'), words.join(', '));
  await ctx.close();
}
log('');

// ---------- 7. Version 2.13.1: Wörter aus GND_ASK (Wort oder Ort und zugleich häufiger Name) ----------
log('## 7. Zusatzliste: Wörter, die auch Namen sind');
log('');
{
  const { SECTIONS } = await import('./korpus3/korpus3-quelle.mjs');
  const plain = (t) => t.replace(/[⟦⟧]/g, '');
  const open = async (text, name, { mode = 'person', unsureOff = false, exc = [] } = {}) => {
    const f = path.join(outDir, name + '.txt');
    fs.writeFileSync(f, text + '\n');
    const { page, ctx } = await newPage();
    await startAnon(page, mode);
    if (exc.length) await page.evaluate((e) => { window.__anon.app.state.exceptions.push(...e); }, exc);
    if (unsureOff) { if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.uncheck('#opt-unsureOn'); }
    await loadIn(page, f);
    await goTo(page, 'a2');
    return { page, ctx };
  };
  const list = async (page) => ((await restQ(page)) || { words: [] }).words.map((w) => w.word);
  const outText = (page) => page.evaluate(async () => (await window.__anon.buildOutput('txt')).text.replace(/^\ufeff/, '').replace(/\r/g, '').trimEnd());
  const SOLL3 = { liste: ['Binder', 'Rosenberg', 'Hummel', 'Brunnhuber'], notiz: ['Hirschfeld', 'Storch', 'Kühne', 'Wunderlich', 'Hartung', 'Lechner', 'Yevhen'] };
  for (const unsureOff of [false, true]) {
    const sw = unsureOff ? ' (Unsichere Treffer aus)' : '';
    for (const [sec, soll] of Object.entries(SOLL3)) {
      const { page, ctx } = await open(plain(SECTIONS[sec]), 'k3-' + sec, { unsureOff });
      const w = await list(page);
      check(`Korpus 3 „${sec}“${sw}: Sammelfrage = ${soll.join(', ')}`, w.join() === soll.join(), w.join(', '));
      await ctx.close();
    }
    const T = 'Rückfrage an Binder wegen der Aufsicht.\nDer Binder kommt heute, Binders Zettel fehlt.\nAnwesend: Rosenberg, Binder';
    {
      // als Namen übernehmen: überall ersetzt, auch hinter einem Artikel; Rückbau exakt
      const { page, ctx } = await open(T, 'ask-name', { mode: 'reversible', unsureOff });
      const w = await list(page);
      check(`Binder, Binders und Rosenberg in der Liste${sw}, vorher nichts ersetzt`, w.join() === 'Binder,Binders,Rosenberg' && (await outText(page)) === T, w.join(', '));
      await clickWord(page, 'binder', 'name');
      const after = await list(page);
      const { outPath, keyPath } = await exportFile(page, 'txt', 'reversible', 'ask-name');
      await ctx.close();
      const t = fs.readFileSync(outPath, 'utf8');
      check(`„Name“ bei Binder${sw}: überall ersetzt, auch hinter dem Artikel; Rosenberg bleibt in der Liste`, !/Binder/.test(t) && /Rosenberg/.test(t) && after.join() === 'Rosenberg', t.replace(/\s+/g, ' '));
      const r = await restore(outPath, keyPath);
      check(`„Name“ bei Binder${sw}: Rückbau exakt`, !!r.bytes && Buffer.from(r.bytes).toString('utf8').replace(/^\ufeff/, '').replace(/\r/g, '').trimEnd() === T, r.verdict);
    }
    {
      const { page, ctx } = await open(T, 'ask-immer', { unsureOff });
      await clickWord(page, 'binder', 'immer');
      const st = await page.evaluate(() => window.__anon.app.state.exceptions.slice());
      const w = await list(page);
      check(`„bleibt immer stehen“ bei Binder${sw}: Ausnahme, nicht mehr in der Liste, nichts ersetzt`, st.includes('Binder') && w.join() === 'Rosenberg' && (await outText(page)) === T, `${st.join(', ')} / ${w.join(', ')}`);
      // Zähler beim Speichern
      await goTo(page, 'a3');
      await waitCheck(page);
      const p = await page.$$eval('#points > li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
      check(`Zähler beim Speichern${sw}: 1 Wort offen`, p.some((x) => /^(?:1|Ein) Wort ist noch nicht geprüft/.test(x)), p.join(' | '));
      await ctx.close();
    }
    {
      // Version 2.13.2: Zahl der Stellen zählt alle Stellen im Dokument; als Name angehakt sind alle ersetzt; Satz unter der Frage
      const Z = 'Anfrage bei Binder. Der Binder kommt, Binders Heft fehlt. Anwesend: Rosenberg, BINDER';
      const { page, ctx } = await open(Z, 'ask-stellen', { unsureOff });
      const q = await restQ(page);
      await showRestQ(page);
      const li = await page.$$eval('#rest-list li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
      const c = Object.fromEntries(q.words.map((w) => [w.word, w.count]));
      check(`Zahl der Stellen${sw}: Binder 3, Binders 1, Rosenberg 1`, c.Binder === 3 && c.Binders === 1 && c.Rosenberg === 1 && /^Binder\b.*3 Stellen/.test(li[0] || ''), `${JSON.stringify(c)} / ${li.join(' | ')}`);
      const satz = 'Sie stehen in keiner Liste gewöhnlicher deutscher Wörter oder sind auch häufige Namen. Klick auf ein Wort zeigt seine erste Stelle.';
      check(`Satz unter der Sammelfrage sichtbar${sw}`, await page.getByText(satz, { exact: true }).isVisible());
      await clickWord(page, 'binder', 'name');
      const t = await outText(page);
      check(`„Name“ bei Binder${sw}: alle Stellen ersetzt`, !/binder/i.test(t) && /Rosenberg/.test(t), t);
      await goTo(page, 'a3');
      await waitCheck(page);
      await page.setViewportSize({ width: 1366, height: 768 });
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      check(`Speichern mit offener Sammelfrage${sw}: ohne Scrollen bei 1366×768`, h <= 768, `${h} px`);
      await ctx.close();
    }
    {
      // Version 2.13.2: Namen, die 2.13.1 ohne Frage stehen ließ
      const Z = 'Heute hat Zeller Dienst.\nDas machte Hartung.\nMit freundlichen Grüßen, Ihre Rosenberg\nDienst ab\tKühne\nHofbauer Lisa\nHeute ist Reisinger weg.';
      const { page, ctx } = await open(Z, 'ask-still', { unsureOff });
      const w = await list(page);
      const t = await outText(page);
      check(`Bisher stille Namen${sw}: Zeller, Hartung, Rosenberg, Kühne in der Sammelfrage; Hofbauer, Lisa, Reisinger ersetzt`, w.join() === 'Zeller,Hartung,Rosenberg,Kühne' && !/Hofbauer|Lisa|Reisinger/.test(t), `${w.join(', ')} / ${t}`);
      await ctx.close();
    }
    // abgelehnte oder durch eine Ausnahme geschützte Einrichtung: keines ihrer Wörter aus GND_ASK in der Liste
    const O = 'Wir besuchen das Gymnasium Kirchberg Tannhofen.';
    {
      const { page, ctx } = await open(O, 'ask-nein', { unsureOff });
      const n = await page.evaluate(() => { const A = window.__anon; const qs = A.questions().filter((q) => q.kind === 'org'); for (const q of qs) A.answer(q, false); return qs.length; });
      const w = await list(page);
      check(`Einrichtung mit „Nein“${sw}: Kirchberg nicht in der Liste, alles bleibt stehen`, n === 1 && !w.includes('Kirchberg') && (await outText(page)) === O, `${n} Frage / ${w.join(', ')}`);
      await ctx.close();
    }
    for (const e of ['Gymnasium Kirchberg Tannhofen', 'Tannhofen', 'Kirchberg']) {
      const { page, ctx } = await open(O, 'ask-ausnahme', { unsureOff, exc: [e] });
      const w = await list(page);
      check(`Ausnahme „${e}“${sw}: Kirchberg nicht in der Liste, alles bleibt stehen`, !w.includes('Kirchberg') && (await outText(page)) === O, w.join(', '));
      await ctx.close();
    }
    {
      // letzte Korrektur aus 2.13.0: Warnpunkt „Hier könnte eine Einrichtung stehen“ nach „Nein“ bei „Winter“
      const { page, ctx } = await open('Heute gehen wir in den „Winter Mühlbach“ und essen dort.', 'winter', { unsureOff });
      await page.evaluate(() => { const A = window.__anon; for (const q of A.questions().filter((x) => x.kind === 'word' || x.kind === 'place')) A.answer(q, false); });
      const p = await page.evaluate(() => JSON.stringify(window.__anon.savePoints()));
      const t = await outText(page);
      check(`„Winter Mühlbach“ nach „Nein“${sw}: Warnpunkt bleibt`, /Einrichtung stehen/.test(p) && /Winter Person/.test(t), t);
      await ctx.close();
    }
  }
}
log('');

await browser.close();
check('0 Anfragen nach außen', requests.length === 0, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', errors.length === 0, errors.slice(0, 3).join(' | '));
log('');
log('## Soll / gemessen');
log('');
log('| Test | Format | Modus | Soll | gemessen |');
log('|---|---|---|---|---|');
for (const r of table) log(r);
log('');
const ok = results.filter((r) => r[1]).length;
log(`**Ergebnis: ${ok === results.length ? '' : 'NICHT '}bestanden** (${ok}/${results.length})`);
if (!process.env.RESTE_HTML) fs.writeFileSync(path.join(here, 'RESTWOERTER-REPORT.md'), report.join('\n') + '\n');
process.exit(ok === results.length ? 0 : 1);
