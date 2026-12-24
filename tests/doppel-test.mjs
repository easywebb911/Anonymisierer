// Version 2.15.1 „Doppelnamen: Ausnahme bei einem Teil lässt den anderen Teil in der Frage“.
// 1. Erkennung: jede Zeile der Tabelle aus dem Auftrag, 2.15.0 und jetzt, „Unsichere Treffer“ an und aus
// 2. ohne Ausnahmen: alle Testtexte Treffer für Treffer und Sammelfrage Wort für Wort wie 2.15.0; mit Ausnahmen nie weniger
// 3. Oberfläche: Klickfolgen mit „bleibt immer stehen“, „Name“, „Kein Name dabei“, Rücknahme, Feld „Ausnahmen“
// 4. Rückbau exakt, auch mit 2.15.0
// Aufruf: node tests/doppel-test.mjs <Ordner src von 2.15.0> <index-2.15.0.html>   (Ergebnis: tests/DOPPEL-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { testDocs } from './testtexte.mjs';
import { startAnon, loadIn, goTo, waitCheck, exportWithAck, saveKey, rbConfirm, ackPoints } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/doppel-test.mjs <src 2.15.0> <index-2.15.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'doppel');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), names: await m('generated/names.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Doppelnamen mit Ausnahme bei einem Teil (Version 2.15.1 gegen 2.15.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');
function run(v, units, on, exc = [], names = []) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.exceptions = [...exc]; st.manualTerms = [...names];
  const r = v.d.analyze(units, st);
  return { r, rest: v.rw.restWords(units, r, exc, known), rep: r.hits.filter((h) => h.on).map((h) => r.fullText.slice(h.s, h.e)) };
}
const short = (x) => [x.rep.length ? `ersetzt ${x.rep.join(', ')}` : '', x.rest.length ? `Frage ${x.rest.map((w) => w.word).join(', ')}` : ''].filter(Boolean).join('; ') || 'nichts';

// ---------- 1. Tabelle ----------
out.push('## Tabelle aus dem Auftrag', '');
const ZH = 'Heute fehlt Zeller-Hofbauer.'; const KB = 'Heute fehlt Kühne-Binder.'; const ZM = 'Heute fehlt Zeller-Müller.';
const LANG = `${ZH}\nTermin mit Zeller Anna Müller`;
const rows = [
  [ZH, [], [], 'Frage Zeller, Hofbauer', 'Frage Zeller, Hofbauer'], [ZH, ['Hofbauer'], [], 'nichts', 'Frage Zeller'], [ZH, ['Zeller'], [], 'nichts', 'Frage Hofbauer'],
  [ZH, ['Zeller', 'Hofbauer'], [], 'nichts', 'nichts'], [ZH, ['Zeller-Hofbauer'], [], 'nichts', 'nichts'],
  [KB, ['Binder'], [], 'nichts', 'Frage Kühne'], [KB, ['Kühne'], [], 'nichts', 'Frage Binder'],
  [ZM, [], [], 'ersetzt Zeller-Müller', 'ersetzt Zeller-Müller'], [ZM, ['Müller'], [], 'nichts', 'Frage Zeller'], [ZM, ['Zeller'], [], 'nichts', 'Frage Müller'],
  ['Hewlett-Packard liefert.', ['Packard'], [], 'nichts', 'Frage Hewlett'], ['Heute fehlt Müller-Schmidt.', ['Schmidt'], [], 'nichts', 'nichts'],
  ['Heute fehlt Anna-Lena.', ['Lena'], [], 'ersetzt Anna-Lena', 'ersetzt Anna-Lena'], ['Der Hans-Sachs-Preis.', ['Sachs'], [], 'nichts', 'nichts'],
  // „Name“ beim anderen Teil: ganzes Wort; ganzes Wort oder beide Teile als Ausnahme gewinnen
  [LANG, ['Hofbauer'], ['Zeller'], 'ersetzt Zeller, Anna Müller', 'ersetzt Zeller-Hofbauer, Zeller, Anna Müller'],
  [KB, ['Binder'], ['Kühne'], 'nichts', 'ersetzt Kühne-Binder'], [ZH, ['Zeller-Hofbauer', 'Hofbauer'], ['Zeller'], 'nichts', 'nichts'], [ZM, ['Müller'], ['Zeller'], 'nichts', 'ersetzt Zeller-Müller'],
  // die Ausnahme gilt an den anderen Stellen weiter
  [`${ZH}\nHofbauer fehlt auch.`, ['Hofbauer'], ['Zeller'], 'nichts', 'ersetzt Zeller-Hofbauer'], ['ZELLER-HOFBAUER fehlt.', ['Hofbauer'], [], 'nichts', 'Frage ZELLER'],
];
out.push('| Satz | Ausnahmen | „Name“ gewählt | 2.15.0 | jetzt |', '|---|---|---|---|---|');
const lines = [];
for (const [t, exc, names, a, n] of rows) for (const on of [true, false]) {
  const u = t.split('\n').map((text) => ({ text }));
  const x = short(run(alt, u, on, exc, names)); const y = short(run(neu, u, on, exc, names));
  if (on) out.push(`| ${t.replace(/\n/g, ' ⏎ ')} | ${exc.join(', ') || '–'} | ${names.join(', ') || '–'} | ${x} | ${y} |`);
  lines.push([`„${t.replace(/\n/g, '⏎')}“, Ausnahme ${exc.join(', ') || '–'}, Name ${names.join(', ') || '–'} (${sw(on)}): 2.15.0 ${a}, jetzt ${n}`, x === a && y === n, `${x} / ${y}`]);
}
out.push('');
for (const l of lines) check(...l);

// ---------- 2. Vergleich mit 2.15.0 ----------
out.push('', '## Vergleich mit 2.15.0', '');
// GND_AFTER gibt es erst seit 3.1.0, COMMON_NONAME und COMMON_ASK seit 3.2.0 (genau nachgerechnet in korpus4)
const NEW_LISTS = new Set(['GND_AFTER', 'COMMON_NONAME', 'COMMON_ASK']);
for (const k of new Set([...Object.keys(alt.names), ...Object.keys(neu.names)])) if (!NEW_LISTS.has(k)) check(`Liste ${k} Zeichen für Zeichen wie 2.15.0`, alt.names[k] !== undefined && alt.names[k] === neu.names[k]);
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, t.replace(/[⟦⟧]/g, '').split('\n').map((text) => ({ text }))]);
docs.push(['alltag', (await import('./namenbank/alltag.mjs')).ALLTAG.split('\n').map((text) => ({ text }))]);
// seit 2.15.2 merkt jeder Eintrag der Sammelfrage seine Stellen (where, seit 3.0.0 auch places); 2.15.0 kennt die Felder nicht
const sig = (x) => JSON.stringify([x.r.hits, x.r.orgWeak, x.rest.map(({ where, places, ...w }) => w)]);
for (const on of [true, false]) {
  const bad = docs.filter(([, u]) => sig(run(alt, u, on)) !== sig(run(neu, u, on))).map(([n]) => n);
  check(`${docs.length} Texte ohne Ausnahmen: Treffer, Hinweise und Sammelfrage gleich (${sw(on)})`, !bad.length, bad.slice(0, 5).join(', '));
}
{
  // Doppelwörter aus allen Arten von Teilen, mit jeder Kombination von Ausnahme und „Name“: nie schwächer; anders nur, wenn genau ein Teil eine Ausnahme hat
  const P = ['Zeller', 'Hofbauer', 'Kühne', 'Binder', 'Müller', 'Schmidt', 'Hewlett', 'Packard', 'Anna', 'Lena', 'Rose', 'Schubert', 'Storch', 'Susi', 'Ben', 'Richter', 'Xaqui', 'Haus', 'ACE', 'Von', 'hofbauer', 'Li'];
  const weaker = []; const other = []; const silent = []; let n = 0;
  const rank = (x, w) => (x.rep.some((r) => r.includes(w)) ? 2 : x.rest.some((r) => r.word === w) ? 1 : 0);
  for (const a of P) for (const b of P) if (a !== b) for (const exc of [[], [a], [b], [a, b], [`${a}-${b}`]]) for (const names of [[], [a], [b]]) for (const on of [true, false]) {
    if (names.some((w) => exc.includes(w))) continue;
    n++;
    const u = [{ text: `Heute fehlt ${a}-${b} im Haus.` }];
    const x = run(alt, u, on, exc, names); const y = run(neu, u, on, exc, names); const tag = `${a}-${b} [${exc}] [${names}]`;
    for (const w of [a, b]) if (rank(y, w) < rank(x, w)) weaker.push(tag);
    if (exc.length !== 1 || exc[0].includes('-')) { if (sig(x) !== sig(y)) other.push(tag); continue; }
    // ohne diese Ausnahme gefragt oder ersetzt: der andere Teil darf nicht still sein
    const free = run(neu, u, on, [], names); const w = exc[0] === a ? b : a;
    if (free.rest.some((r) => r.word === w) && !rank(y, w)) silent.push(tag);
  }
  check(`${n} gebaute Fälle: kein Teil schwächer als 2.15.0`, !weaker.length, weaker.slice(0, 8).join('; '));
  check('… Unterschied nur, wenn genau ein Teil eine Ausnahme hat', !other.length, other.slice(0, 8).join('; '));
  check('… ein Teil in der Frage wird durch die Ausnahme beim anderen Teil nie still', !silent.length, silent.slice(0, 8).join('; '));
}

// ---------- 3. Oberfläche ----------
out.push('', '## Oberfläche (Chromium, TXT)', '');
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
async function open(text, on, mode = 'person', excField = []) {
  const { page, ctx } = await newPage();
  await startAnon(page, mode);
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  if (!on) await page.uncheck('#opt-unsureOn');
  for (const e of excField) await addExc(page, e);
  const f = path.join(outDir, `t${++seq}.txt`);
  fs.writeFileSync(f, text + '\n');
  await loadIn(page, f);
  await goTo(page, 'a2');
  return { page, ctx };
}
// Feld „Ausnahmen“ und die Listen in den Einstellungen wie ein Mensch bedienen
async function addExc(page, w) {
  await page.evaluate(() => { const d = document.querySelector('#exc-input').closest('details'); if (d) d.open = true; });
  await page.fill('#exc-input', w);
  await page.press('#exc-input', 'Enter');
}
async function dropChip(page, box, w) {
  await goTo(page, 'a1');
  if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
  await page.evaluate((b) => { const d = document.querySelector(b).closest('details'); if (d) d.open = true; }, box);
  await page.locator(`${box} > *`).filter({ hasText: w }).locator('button').first().click();
  await goTo(page, 'a2');
}
const words = (page) => page.evaluate(() => { const q = window.__anon.questions().find((x) => x.kind === 'rest'); return q ? q.words.map((w) => `${w.word} ${w.count}`).join(', ') : ''; });
const text = (page) => page.evaluate(async () => (await window.__anon.buildOutput('txt')).text.replace(/^\ufeff/, '').replace(/\r/g, '').trimEnd());
const click = (page, k, act) => page.click(`#rest-list li[data-key="${k}"] button[data-act="${act}"]`);
const answered = (page) => page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); return !!(q && A.answerOf(q)); });
const points = async (page) => { await goTo(page, 'a3'); await waitCheck(page); return (await page.$$eval('#points > li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()))).join(' | '); };
const uiCases = [];
for (const on of [true, false]) {
  for (const [first, second] of [['Hofbauer', 'Zeller'], ['Zeller', 'Hofbauer']]) uiCases.push(async (chk) => {
    const { page, ctx } = await open(ZH, on);
    const s0 = await words(page);
    await click(page, first.toLowerCase(), 'immer');
    const s1 = await words(page); const t1 = await text(page);
    chk(`„${first}“ bleibt immer stehen: „${second}“ steht weiter in der Frage (${sw(on)})`, s0 === 'Zeller 1, Hofbauer 1' && s1 === `${second} 1` && t1 === ZH, `${s0} / ${s1} / ${t1}`);
    const p1 = await points(page);
    chk(`… beim Speichern: Wort noch nicht geprüft (${sw(on)})`, /1 Wort ist noch nicht geprüft|Ein Wort ist noch nicht geprüft/.test(p1), p1);
    await goTo(page, 'a2');
    await page.evaluate(() => window.__anon.showQ(window.__anon.questions().find((x) => x.kind === 'rest').id));
    await page.click('#q-no');
    const t2 = await text(page);
    chk(`… „Kein Name dabei“: beantwortet, Wort bleibt stehen (${sw(on)})`, (await answered(page)) && t2 === ZH, t2);
    const p2 = await points(page);
    chk(`… danach beim Speichern kein offenes Wort (${sw(on)})`, !/noch nicht geprüft/.test(p2), p2);
    // Antwort ändern: Frage noch einmal zeigen, „Name“
    await goTo(page, 'a2');
    await page.evaluate(() => window.__anon.showQ(window.__anon.questions().find((x) => x.kind === 'rest').id));
    await click(page, second.toLowerCase(), 'name');
    const t3 = await text(page); const s3 = await words(page);
    const exc = await page.evaluate(() => window.__anon.app.state.exceptions.join());
    chk(`… Antwort geändert zu „Name“: ganzes Wort ersetzt, keine Frage mehr, Ausnahme „${first}“ bleibt in der Liste (${sw(on)})`, t3 === 'Heute fehlt Person A.' && s3 === '' && exc === first, `${t3} / ${s3} / ${exc}`);
    const p3 = await points(page);
    chk(`… Schlusscheck ohne Meldung (${sw(on)})`, p3 === '', p3);
    // Rücknahme: Name aus der Liste, dann Ausnahme aus der Liste
    await dropChip(page, '#names-chips', second);
    const s4 = await words(page); const t4 = await text(page);
    chk(`… „${second}“ aus den eigenen Namen entfernt: wieder in der Frage (${sw(on)})`, s4 === `${second} 1` && t4 === ZH, `${s4} / ${t4}`);
    await dropChip(page, '#exc-chips', first);
    const s5 = await words(page);
    chk(`… Ausnahme „${first}“ entfernt: beide in der Frage wie am Anfang (${sw(on)})`, s5 === s0, s5);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    const { page, ctx } = await open(ZH, on);
    await click(page, 'hofbauer', 'immer');
    await click(page, 'zeller', 'immer');
    const s = await words(page); const t = await text(page);
    chk(`beide Teile „bleibt immer stehen“: keine Frage, Wort bleibt stehen (${sw(on)})`, s === '' && t === ZH, `${s} / ${t}`);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    // umgekehrte Reihenfolge: erst „Name“, dann Ausnahme über das Feld
    const { page, ctx } = await open(ZH, on);
    await click(page, 'zeller', 'name');
    const t1 = await text(page);
    await goTo(page, 'a1');
    if (await page.isHidden('#advanced')) await page.click('#tgl-adv');
    await addExc(page, 'Hofbauer');
    await goTo(page, 'a2');
    const t2 = await text(page); const p = await points(page);
    chk(`erst „Zeller“ = Name, dann Ausnahme „Hofbauer“ im Feld: bleibt ersetzt, Schlusscheck ohne Meldung (${sw(on)})`, t1 === 'Heute fehlt Person A.' && t2 === t1 && p === '', `${t1} / ${t2} / ${p}`);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    const { page, ctx } = await open(ZH, on, 'person', ['Hofbauer']);
    const s = await words(page);
    await click(page, 'zeller', 'name');
    const t = await text(page);
    chk(`Ausnahme „Hofbauer“ vorher im Feld eingetragen: wirkt wie der Klick (${sw(on)})`, s === 'Zeller 1' && t === 'Heute fehlt Person A.', `${s} / ${t}`);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    const { page, ctx } = await open(ZM, on, 'person', ['Müller']);
    const s = await words(page); const t0 = await text(page);
    await click(page, 'zeller', 'name');
    const t = await text(page);
    chk(`„Zeller-Müller“ mit Ausnahme „Müller“: Frage Zeller, nach „Name“ ersetzt (${sw(on)})`, s === 'Zeller 1' && t0 === ZM && t === 'Heute fehlt Person A.', `${s} / ${t0} / ${t}`);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    // dasselbe Wort auch allein im Text: Zahl der Stellen, Name und Ausnahme überall
    const T = `${ZH}\nHeute hat Zeller Dienst.\nDas ist Hofbauer Klasse 3b`;
    const { page, ctx } = await open(T, on);
    const s0 = await words(page);
    await click(page, 'hofbauer', 'immer');
    const s1 = await words(page);
    await click(page, 'zeller', 'name');
    const t = await text(page); const s2 = await words(page); const p = await points(page);
    chk(`„Zeller“ und „Hofbauer“ auch allein im Text: je 2 Stellen; Zeller überall ersetzt, „Hofbauer“ allein bleibt stehen (${sw(on)})`, s0 === 'Zeller 2, Hofbauer 2' && s1 === 'Zeller 2' && s2 === '' && t === 'Heute fehlt Person A.\nHeute hat Person B Dienst.\nDas ist Hofbauer Klasse 3b' && p === '', `${s0} / ${s1} / ${s2} / ${t} / ${p}`);
    await ctx.close();
  });
  uiCases.push(async (chk) => {
    // allein ersetzt („Zeller kommt.“): der Knopf „bleibt immer stehen“ fehlt, die Frage zum Doppelnamen bleibt
    const { page, ctx } = await open(`${ZH}\nZeller kommt.`, on);
    const s0 = await words(page);
    const btn = await page.$$eval('#rest-list li', (l) => l.map((x) => `${x.dataset.key}:${!!x.querySelector('[data-act="immer"]')}`).join());
    await click(page, 'hofbauer', 'immer');
    const s1 = await words(page);
    await click(page, 'zeller', 'name');
    const t = await text(page);
    chk(`„Zeller“ an anderer Stelle schon ersetzt: 1 offene Stelle, nur bei „Hofbauer“ der Knopf „bleibt immer stehen“; nach „Name“ alles ersetzt (${sw(on)})`, s0 === 'Zeller 1, Hofbauer 1' && btn === 'zeller:false,hofbauer:true' && s1 === 'Zeller 1' && !/Zeller/.test(t), `${s0} / ${btn} / ${s1} / ${t}`);
    await ctx.close();
  });
  // ---------- 4. Rückbau ----------
  uiCases.push(async (chk) => {
    const T = `${ZH}\nTermin mit Zeller Anna Müller\nDas ist Hofbauer Klasse 3b`;
    const { page, ctx } = await open(T, on, 'reversible');
    await click(page, 'hofbauer', 'immer');
    await click(page, 'zeller', 'name');
    await goTo(page, 'a3');
    await ackPoints(page);
    const kd = await saveKey(page); const kp = path.join(outDir, `k-${sw(on)}.json`); await kd.saveAs(kp);
    const e = await exportWithAck(page, 'txt'); const op = path.join(outDir, `r-${sw(on)}.txt`); await e.dl.saveAs(op);
    await ctx.close();
    const t = fs.readFileSync(op, 'utf8');
    chk(`rückbaufähig: „Zeller-Hofbauer“ steht nicht in der Ausgabe, „Hofbauer“ allein schon (${sw(on)})`, !/Zeller/.test(t) && /Hofbauer Klasse/.test(t), t);
    for (const [v, html] of [['jetzt', HTML], ['2.15.0', OLD_HTML]]) {
      const r = await newPage(html);
      await r.page.click('#go-restore');
      await r.page.setInputFiles('#rb-file', op);
      await r.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
      await r.page.setInputFiles('#rb-key', kp);
      await r.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
      await r.page.click('#rb-btn-check');
      await rbConfirm(r.page, true);
      await r.page.click('#r2-next');
      const dlP = r.page.waitForEvent('download');
      await r.page.click('#rb-btn-save');
      const f = path.join(outDir, `z-${sw(on)}-${v}.txt`); await (await dlP).saveAs(f);
      const back = fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '').replace(/\r/g, '').trimEnd();
      chk(`Rückbau mit ${v} exakt (${sw(on)})`, back === T, back);
      await r.ctx.close();
    }
  });
}
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < uiCases.length) { const k = i++; res[k] = []; try { await uiCases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'DOPPEL-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
