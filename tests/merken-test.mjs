// Version 3.5.4 „Merken anbieten, wo man Namen bestätigt“ gegen 3.5.3. Über die echte Oberfläche (Chromium, file://). Alle Namen erfunden.
// Jede Regel mit „Unsichere Treffer“ an und aus.
// 1. Jeder Weg, auf dem bei „Namen prüfen“ ein Wort in „Eigene Namen“ oder „Ausnahmen“ kommt: Zeile mit Wortlaut und Knopf, nichts im Browser-Speicher
// 2. Einmal: ein zweites Wort bringt keine zweite Zeile; nach dem Verlassen von „Namen prüfen“ kommt sie nicht wieder, auch nicht beim nächsten Dokument
// 3. Knopf: dieselbe Nachfrage und derselbe Speicherinhalt wie der Schalter in 3.5.3; Abbrechen speichert nichts, die Zeile bleibt
// 4. Keine Zeile: Speichern ist an, Wort schon vorher gemerkt, Wort in den Einstellungen eingetragen, Umschalten einer Stelle, „Kein Name dabei“; nimmt man das Wort zurück, verschwindet sie
// 5. Gemerkte Listen und Ergebnis auf jedem Weg wie 3.5.3
// 6. Aufbau: Zeile im Fenster sichtbar, Karte und Zeile überdecken sich nicht
// Aufruf: node tests/merken-test.mjs <index-3.5.3.html>   (Ergebnis: tests/MERKEN-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, goTo } from './ui-helpers.mjs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.resolve(here, '..', 'index.html');
const OLD = path.resolve(process.argv[2] || path.join(here, 'out-alt', 'index-3.5.3.html'));
if (!fs.existsSync(OLD)) { console.error('Aufruf: node tests/merken-test.mjs <index-3.5.3.html>'); process.exit(2); }
const out = ['# Merken anbieten (Version 3.5.4 gegen 3.5.3)', '', 'Alle Namen erfunden. Chromium.', '']; let good = 0; let total = 0;
const check = (n, ok, d = '') => { total++; if (ok) good++; out.push(`- ${ok ? 'OK' : '**FEHLER**'}: ${n}${ok || !d ? '' : ` – ${d}`}`); };
const browser = await chromium.launch(); const errors = []; const requests = [];
const TEXT = 'Frau Lena Winter kam um neun Uhr. Herr Mehmet Yılmaz rief an.\nDie Gruppe war im Garten. Quendelin half beim Aufräumen.\nDer Verein Sonnenhof lädt ein. Zwirbelkraut wächst am Zaun.';
const TEXT2 = 'Frau Mia Hammer kam. Quendelin war auch da. Der Ausflug war schön.';

async function open(html, unsure, { w = 1366, h = 768 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.asked = []; page.say = true;
  page.on('dialog', (d) => { page.asked.push(d.message()); return page.say ? d.accept() : d.dismiss(); });
  await page.goto('file://' + html); await startAnon(page);
  if (!unsure) { if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.uncheck('#opt-unsureOn'); }
  return { ctx, page };
}
async function text(page, t = TEXT) {
  if (await page.isHidden('#paste')) await page.click('#tgl-paste');
  await page.fill('#paste', t); await page.click('#btn-text'); await page.waitForFunction(() => window.__anon.app.screen === 'a2');
}
const line = (page) => page.evaluate(() => { const e = document.querySelector('#merkline'); return e && e.offsetParent ? e.innerText.replace(/\s+/g, ' ').trim() : null; });
const says = (w) => `„${w}“ ist gemerkt, aber nur bis du die Seite schließt. Dauerhaft in diesem Browser speichern`;
const stored = (page) => page.evaluate(() => JSON.stringify({ ...localStorage }));
const lists = (page) => page.evaluate(() => { const s = window.__anon.app.state; const r = window.__anon.app.result; return JSON.stringify([s.manualTerms, s.orgTerms, s.exceptions, r.hits.map((x) => [r.fullText.slice(x.s, x.e), x.on, x.label])]); });
async function mark(page, word, btn = '#btn-mark') {
  const p = await page.evaluate((w) => { const tw = document.createTreeWalker(document.querySelector('#docview'), 4); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i < 0) continue; n.parentElement.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length); const b = r.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; } return null; }, word);
  await page.mouse.click(...p); await page.click(btn);
}
const menu = async (page, name, btn) => {
  if (await page.isHidden('#entities')) await page.click('#tgl-entities');
  await page.click(`#entities [aria-label="Mehr zu ${name}"]`); await page.locator('#entities .emenu button', { hasText: btn }).click();
};
const rest = async (page, word, act) => {
  for (let i = 0; i < 20 && !(await page.$('#rest-list')); i++) await page.click('#q-no');
  await page.locator('#rest-list .restrow', { hasText: word }).locator('button').first().click();
  await page.locator('#rest-list .restrow', { hasText: word }).locator(`[data-act=${act}]`).click();
};
const WAYS = [
  ['Markieren „Als Name“', (p) => mark(p, 'Garten'), 'Garten'],
  ['Markieren „Als Einrichtung“', (p) => mark(p, 'Garten', '#btn-mark-org'), 'Garten'],
  ['Sammelfrage „Name“', (p) => rest(p, 'Zwirbelkraut', 'name'), 'Zwirbelkraut'],
  ['Sammelfrage „Einrichtung“', (p) => rest(p, 'Zwirbelkraut', 'einr'), 'Zwirbelkraut'],
  ['Sammelfrage „bleibt immer stehen“ (Ausnahmen)', (p) => rest(p, 'Zwirbelkraut', 'immer'), 'Zwirbelkraut'],
  ['Personenliste „für nächstes Mal merken“', (p) => menu(p, 'Lena Winter', 'für nächstes Mal merken'), 'Lena Winter'],
  ['Personenliste „nie anonymisieren“ (Ausnahmen)', (p) => menu(p, 'Lena Winter', 'nie anonymisieren'), 'Lena'],
  ['Personenliste „ist eine Einrichtung“', (p) => menu(p, 'Lena Winter', 'ist eine Einrichtung'), 'Lena Winter'],
];
async function group(unsure) {
  const u = `Unsichere ${unsure ? 'an' : 'aus'}`;
  for (const [name, act, word] of WAYS) {
    const [a, b] = await Promise.all([NEW, OLD].map(async (html) => {
      const { ctx, page } = await open(html, unsure); await text(page); const before = html === NEW ? await line(page) : null; await act(page);
      const r = { before, line: await line(page), stored: await stored(page), lists: await lists(page), asked: page.asked.length }; await ctx.close(); return r;
    }));
    check(`${u}: ${name}: vorher keine Zeile, danach die Zeile mit „${word}“`, a.before === null && a.line === says(word), `${a.before} / ${a.line}`);
    check(`${u}: ${name}: nichts gespeichert, keine Nachfrage, Listen und Ergebnis wie 3.5.3`, a.stored === '{}' && a.asked === 0 && a.lists === b.lists && b.line === null, `${a.stored} ${a.lists} / ${b.lists}`);
  }
  { // einmal
    const { ctx, page } = await open(NEW, unsure); await text(page); await mark(page, 'Garten'); await mark(page, 'Zaun');
    check(`${u}: Ein zweites Wort bringt keine zweite Zeile`, (await line(page)) === says('Garten') && (await page.locator('.merkline').count()) === 1, await line(page));
    await goTo(page, 'a3'); await goTo(page, 'a2'); const back = await line(page); await mark(page, 'Gruppe'); const more = await line(page);
    await goTo(page, 'a1'); await text(page, TEXT2); await mark(page, 'Ausflug');
    check(`${u}: Nach dem Verlassen kommt die Zeile nicht wieder (Zurück, neues Wort, nächstes Dokument)`, back === null && more === null && (await line(page)) === null && (await stored(page)) === '{}', `${back} / ${more} / ${await line(page)}`);
    await page.reload(); await startAnon(page); await text(page, TEXT2); const fresh = await line(page); await mark(page, 'Ausflug');
    check(`${u}: Seite neu geöffnet: nichts gemerkt, beim nächsten Wort wieder die Zeile`, fresh === null && (await line(page)) === says('Ausflug'), await line(page)); await ctx.close();
  }
  { // Knopf gegen den Schalter in 3.5.3
    const { ctx, page } = await open(NEW, unsure); await text(page); await mark(page, 'Garten'); await rest(page, 'Zwirbelkraut', 'immer');
    page.say = false; await page.click('#btn-merk'); const no = [await line(page), await stored(page), await page.evaluate(() => window.__anon.app.persist)];
    check(`${u}: Knopf, Nachfrage abgebrochen: nichts gespeichert, Zeile bleibt`, no[0] === says('Garten') && no[1] === '{}' && no[2] === false, JSON.stringify(no));
    page.say = true; const l0 = await lists(page); await page.click('#btn-merk'); const yes = [await line(page), await stored(page), await lists(page)];
    const o = await open(OLD, unsure); await text(o.page); await mark(o.page, 'Garten'); await rest(o.page, 'Zwirbelkraut', 'immer'); await goTo(o.page, 'a1'); if (await o.page.isHidden('#advanced')) await o.page.click('#tgl-adv'); await o.page.click('#persist');
    check(`${u}: Knopf, bestätigt: Zeile weg, Speicherinhalt genau wie mit dem Schalter in 3.5.3`, yes[0] === null && yes[1] === await stored(o.page) && /Garten/.test(yes[1]) && /Zwirbelkraut/.test(yes[1]) && yes[2] === l0, `${yes[1]} / ${await stored(o.page)}`);
    check(`${u}: Dieselbe Nachfrage wie beim Schalter`, page.asked.length === 2 && page.asked[0] === page.asked[1] && page.asked[1] === o.page.asked[0] && /ECHTE NAMEN/.test(page.asked[0]), JSON.stringify([page.asked, o.page.asked])); await o.ctx.close();
    await mark(page, 'Zaun'); const auto = await stored(page); const l2 = await line(page); await goTo(page, 'a1'); if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
    check(`${u}: Danach: Schalter in den Einstellungen an, weitere Wörter gespeichert, keine Zeile`, await page.isChecked('#persist') && /Zaun/.test(auto) && l2 === null, auto);
    await page.click('#persist'); check(`${u}: Schalter aus löscht den Speicher wie bisher`, (await stored(page)) === '{}'); await ctx.close();
  }
  { // Speichern schon an
    const { ctx, page } = await open(NEW, unsure); if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.click('#persist'); await text(page); await mark(page, 'Garten');
    check(`${u}: Speichern ist schon an: keine Zeile`, (await line(page)) === null && /Garten/.test(await stored(page))); await ctx.close();
  }
  { // vorher gemerkt, umschalten, zurücknehmen
    const { ctx, page } = await open(NEW, unsure); if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); check(`${u}: Schalter steht am Anfang auf aus`, !(await page.isChecked('#persist')));
    await page.fill('#name-input', 'Garten'); await page.click('#name-add button[type=submit]'); await page.fill('#exc-input', 'Zaun'); await page.click('#exc-add button[type=submit]'); const hint = await page.isVisible('#persist-hint');
    await text(page); const l0 = await line(page); await page.locator('#docview mark.hit').first().click(); const l1 = await line(page);
    for (let i = 0; i < 20 && !(await page.$('#rest-list')); i++) await page.click('#q-no'); await page.click('#q-no'); const l2 = await line(page);
    check(`${u}: In den Einstellungen eingetragen, Stelle umgeschaltet, „Kein Name dabei“: keine Zeile`, hint && [l0, l1, l2].every((x) => x === null), JSON.stringify([hint, l0, l1, l2]));
    await mark(page, 'Gruppe', '#btn-mark-org'); const l3 = await line(page); await menu(page, 'Gruppe', 'nicht als Einrichtung ersetzen'); const l4 = await line(page); await mark(page, 'Aufräumen'); const l5 = await line(page);
    check(`${u}: Wort zurückgenommen: Zeile weg; beim nächsten gemerkten Wort wieder da`, l3 === says('Gruppe') && l4 === null && l5 === says('Aufräumen'), JSON.stringify([l3, l4, l5])); await ctx.close();
  }
}
async function question(unsure) { // Vorschlag aus den Angaben zur Datei: „Ja“ merkt, „Nein“ danach nimmt zurück
  const u = `Unsichere ${unsure ? 'an' : 'aus'}`; const { ctx, page } = await open(NEW, unsure); await page.setInputFiles('#file', path.join(here, 'fixtures', 'meta-word.docx')); await page.waitForFunction(() => window.__anon.app.screen === 'a2');
  let seen = null;
  for (let i = 0; i < 20 && await page.$('#q-yes'); i++) {
    const n0 = await page.evaluate(() => window.__anon.app.state.manualTerms.length + window.__anon.app.state.orgTerms.length); const l0 = await line(page); await page.click('#q-yes');
    const n1 = await page.evaluate(() => { const s = window.__anon.app.state; return [...s.manualTerms, ...s.orgTerms]; });
    if (n1.length === n0) { if (l0 !== null || await line(page) !== null) break; continue; }
    seen = [n1[n1.length - 1], await line(page)]; await page.click('#q-prev'); await page.click('#q-no'); seen.push(await line(page)); break;
  }
  check(`${u}: Frage mit „Ja, Name“ (Vorschlag aus den Angaben zur Datei): Zeile; Antwort auf „Nein“ geändert: Zeile weg`, !!seen && seen[1] === says(seen[0]) && seen[2] === null, JSON.stringify(seen)); await ctx.close();
}
async function layout() {
  for (const [w, h] of [[1366, 768], [1463, 635], [1771, 918], [1920, 1080]]) {
    const { ctx, page } = await open(NEW, true, { w, h }); await text(page, Array.from({ length: 30 }, (_, i) => `Absatz ${i}: Die Gruppe mit ${`${['Otto', 'Jan', 'Ida', 'Ben', 'Max', 'Tom'][i % 6]} ${['Kurz', 'Sturm', 'Wolf', 'Lang', 'Klein'][i % 5]}`} plant ein Fest. Quendelin half. Zwirbelkraut${'abcdefghijklmnopqrstuvwxyz'[i % 26]} blüht.`).join('\n')); await mark(page, 'Fest');
    const m = await page.evaluate(() => { const f = (s) => document.querySelector(s).getBoundingClientRect(); const q = f('#qcard'); const z = f('#merkline'); const n = f('#scr-a2 .navbar'); const l = f('.listline'); return { q: q.bottom, z: [z.top, z.bottom], l: [l.top, l.bottom], n: n.top, karte: Math.round(q.height), platz: innerHeight - 340, quer: document.documentElement.scrollWidth - innerWidth }; });
    check(`${w}×${h}: Zeile unter der Karte und über der unteren Leiste sichtbar, nichts überdeckt`, m.z[0] >= m.q && m.z[1] <= m.l[0] + 1 && m.l[1] <= m.n + 1 && m.quer <= 0, JSON.stringify(m));
    if (h < 800) check(`${w}×${h}: Probe mit voller Karte (Namensliste rollt)`, m.karte >= m.platz - 1, JSON.stringify(m)); await ctx.close();
  }
}
await Promise.all([group(true).then(() => question(true)), group(false).then(() => question(false)), layout()]);
check('Keine Fehler auf der Seite, keine Anfragen ins Netz', !errors.length && !requests.length, JSON.stringify([errors, requests]));
await browser.close();
out.splice(4, 0, `**${good}/${total} Prüfungen bestanden.**`, '');
fs.writeFileSync(path.join(here, 'MERKEN-REPORT.md'), out.join('\n') + '\n');
console.log(out.filter((l) => l.includes('FEHLER')).join('\n')); console.log(`Ergebnis: ${good}/${total} bestanden`); process.exit(good === total ? 0 : 1);
