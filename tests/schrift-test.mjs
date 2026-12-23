// Version 2.12.0: Schrift Inter fest eingebaut. Über die echte Oberfläche (Chromium, file://). Alle Namen erfunden.
// 1. Beide Schrift-Dateien (latin, latin-ext) sind bei Text mit „Ayşe Yıldız, Tomáš Dvořák“ geladen (document.fonts)
// 2. 0 Anfragen nach außen, keine CSP-Meldung und kein Fehler auf Start, Datei, Prüfen, Speichern und in den drei
//    Rückbau-Ansichten; der ganze Weg läuft auch mit „Unsichere Treffer“ aus
// 3. Gegenprobe: die Vorversion (2.11.2) hat keine Schrift „Tool Inter“
// Ergebnis: tests/SCHRIFT-REPORT.md. Aufruf: node tests/schrift-test.mjs <index.html der Version 2.11.2>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, goTo, ackAll, saveKey, exportWithAck, rbConfirm, screenOf } from './ui-helpers.mjs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.resolve(here, '..', 'index.html');
const OLD = path.resolve(process.argv[2] || path.join(here, 'out-alt', 'index-2.11.2.html'));
if (!fs.existsSync(OLD)) { console.error('Bitte Pfad zur index.html von main (2.11.2) angeben.'); process.exit(2); }
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'schrift-'));
const TEXT = 'Protokoll der Sitzung.\nFrau Ayşe Yıldız und Herr Tomáš Dvořák kommen um 9 Uhr.\nHerr Dvořák schreibt das Protokoll.';
const report = [];
const log = (s = '') => { report.push(s); console.log(s); };
const checks = [];
const check = (name, ok, detail = '') => { checks.push([name, ok]); log(`- ${ok ? 'OK' : 'FEHLER'}: ${name}${detail ? ' – ' + detail : ''}`); };
const browser = await chromium.launch();
const requests = [];
const messages = [];
let view = '';
async function newPage(html) {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  page.on('request', (r) => requests.push(r.url()));
  page.on('pageerror', (e) => messages.push(`${view}: ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || /Content.Security.Policy/i.test(m.text())) messages.push(`${view}: ${m.text()}`); });
  page.on('dialog', (d) => d.accept());
  // jede verletzte CSP-Regel, auch ohne Konsolen-Meldung
  await page.exposeFunction('cspMeldung', (t) => { messages.push(`${view}: CSP ${t}`); });
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => window.cspMeldung(`${e.violatedDirective} ${e.blockedURI}`)));
  await page.goto('file://' + html);
  return { page, ctx };
}
const fonts = (page) => page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].map((f) => ({ family: f.family.replace(/"/g, ''), status: f.status, ext: /U\+100-2BA|U\+0100-02BA/i.test(f.unicodeRange) })); });
// Ansicht prüfen: richtiger Bildschirm, seit der letzten Ansicht keine Meldung
let seen = 0;
async function step(page, name, screen) {
  view = name;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
  const now = await screenOf(page);
  check(`${name}: keine CSP-Meldung, kein Fehler in der Konsole`, now === screen && messages.length === seen, messages.slice(seen).join('; ') || `Bildschirm ${now}`);
  seen = messages.length;
}
async function pasteText(page) {
  await page.click('#tgl-paste');
  await page.fill('#paste', TEXT);
  await page.click('#btn-text');
  await page.waitForFunction(() => /Gelesen/.test(document.querySelector('#load-status').textContent));
}

log('# Eingebettete Schrift (Version 2.12.0)');
log('');
for (const unsure of [true, false]) {
  log(`## „Unsichere Treffer“ ${unsure ? 'an' : 'aus'}`);
  const { page, ctx } = await newPage(NEW);
  await step(page, 'Start', 'start');
  await startAnon(page, 'reversible');
  if (!unsure) { await page.click('#tgl-adv'); await page.uncheck('#opt-unsureOn'); }
  await pasteText(page);
  await goTo(page, 'a1'); // Version 2.14.0: nach dem Einfügen zeigt das Tool schon „Prüfen“
  await step(page, 'Datei', 'a1');
  await goTo(page, 'a2');
  await step(page, 'Prüfen', 'a2');
  const f = await fonts(page);
  check('Beide Schrift-Dateien geladen (latin und latin-ext)', f.length === 2 && f.every((x) => x.family === 'Tool Inter' && x.status === 'loaded') && f.filter((x) => x.ext).length === 1, JSON.stringify(f));
  check('Dokumenttext nutzt „Tool Inter“', /^"?Tool Inter/.test(await page.$eval('#docview', (e) => getComputedStyle(e).fontFamily)));
  await ackAll(page);
  await step(page, 'Speichern', 'a3');
  const key = path.join(out, `schluessel-${unsure}.json`);
  const anon = path.join(out, `anonym-${unsure}.txt`);
  await (await saveKey(page)).saveAs(key);
  await (await exportWithAck(page, 'txt')).dl.saveAs(anon);
  const text = fs.readFileSync(anon, 'utf8');
  check('Ausgabe ohne die Namen', !/Ayşe|Yıldız|Tomáš|Dvořák/.test(text), text.split('\n')[1]);
  await ctx.close();
  const r = await newPage(NEW);
  await r.page.click('#go-restore');
  await r.page.setInputFiles('#rb-file', anon);
  await r.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await r.page.setInputFiles('#rb-key', key);
  await r.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await step(r.page, 'Rückbau: Dateien', 'r1');
  await r.page.click('#rb-btn-check');
  await rbConfirm(r.page);
  await step(r.page, 'Rückbau: Prüfen', 'r2');
  await r.page.click('#r2-next');
  const dl = r.page.waitForEvent('download');
  await r.page.click('#rb-btn-save');
  const back = path.join(out, `zurueck-${unsure}.txt`);
  await (await dl).saveAs(back);
  await step(r.page, 'Rückbau: Speichern', 'r3');
  check('Rückbau ergibt den Ausgangstext', fs.readFileSync(back, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim() === TEXT);
  await r.ctx.close();
  log('');
}
log('## Netz und Gegenprobe');
const ext = requests.filter((u) => !/^(file|blob|data|about):/.test(u));
check('0 Anfragen nach außen', ext.length === 0, ext.join(', '));
{
  const { page, ctx } = await newPage(OLD);
  const f = await fonts(page);
  check('Gegenprobe: Version 2.11.2 hat keine eingebettete Schrift', f.length === 0, `${f.length} Schriften`);
  await ctx.close();
}
await browser.close();
fs.rmSync(out, { recursive: true, force: true });
const failed = checks.filter((c) => !c[1]);
log('');
log(`Prüfungen: ${checks.length - failed.length} von ${checks.length} bestanden${failed.length ? ' – FEHLER: ' + failed.map((c) => c[0]).join('; ') : ''}.`);
fs.writeFileSync(path.join(here, 'SCHRIFT-REPORT.md'), report.join('\n') + '\n');
process.exit(failed.length ? 1 : 0);
