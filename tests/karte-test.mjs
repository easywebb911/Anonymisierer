// Version 3.5.5 „Fragekarte ohne doppeltes Rollen“ gegen 3.5.4. Über die echte Oberfläche (Chromium, file://). Alle Namen erfunden.
// Fenster 1366×625, 1280×600 und 1536×730 (so viel lässt der Browser auf üblichen Bildschirmen), „Unsichere Treffer“ an und aus:
// 1. Namensliste, kurze und lange Sammelfrage, Spaltenliste (große und kleine Tabelle), je ohne und mit Merken-Zeile: nur die Liste rollt,
//    Frage und Knopf ganz zu sehen, mindestens 5 ganze Zeilen, „Weiter zum Speichern“ und Merken-Zeile zu sehen; Maße vorher/nachher
// 2. Dasselbe mit „Spalten: … Ändern“, „mit ersetzt“-Zeile; aufgeklappte Listen darunter: nie zwei Rollbalken ineinander, Knopf zu sehen
// 3. Sperre „Ende der Liste gesehen“: Knopf erst frei, wenn die letzte Zeile zu sehen war; auch eine Liste, die nur ohne die Zeilen darunter passte
// 4. Antworten, Fragen und Ergebnis wie 3.5.4; Rollposition bleibt beim Anhaken, beim Klick auf ein Wort und beim Ändern einer Spalte
//    Sieben Fenster bis 1920×1080 mit „Liste zeigen“, Menü, „Ansehen“, beiden und Merken-Zeile: nie weniger Zeilen als 3.5.4, Mindesthöhe, Sperre
// 5. Alle Knöpfe und Zeilen der Karte sind lesbar: nichts läuft über den Rand, kein Text abgeschnitten
// Aufruf: node tests/karte-test.mjs <index-3.5.4.html>   (Ergebnis: tests/KARTE-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, loadIn, goTo, screenOf } from './ui-helpers.mjs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.resolve(here, '..', 'index.html');
const OLD = path.resolve(process.argv[2] || path.join(here, 'out-alt', 'index-3.5.4.html'));
if (!fs.existsSync(OLD)) { console.error('Aufruf: node tests/karte-test.mjs <index-3.5.4.html>'); process.exit(2); }
const dir = path.join(here, 'out', 'karte'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const results = []; let good = 0; let total = 0; const table = [];
const check = (n, ok, d = '') => { total++; if (ok) good++; results.push(`- ${ok ? 'OK' : '**FEHLER**'}: ${n}${ok || !d ? '' : ` – ${d}`}`); };
const browser = await chromium.launch(); const errors = []; const requests = [];
const SIZES = [[1366, 625], [1280, 600], [1536, 730]]; const sw = (on) => `Unsichere ${on ? 'an' : 'aus'}`;

const WORTE = 'Rose Sommer Winter Vogel Bach Stein Berg Busch Wolf Fuchs Kaiser Sturm Kurz Baum Hammer Koch Lang Klein'.split(' ');
const SAETZE = ['Nach der großen Pause am Dienstag kam % noch einmal zur Lehrerin und holte das Heft ab.', 'Gestern stand % vor der Tür.', 'Danach hat % lange gewartet, bis der Bus an der Haltestelle endlich da war und alle einsteigen konnten.'];
const FUELL = 'Der Tag war lang und schön. Alle waren zufrieden.\n'; const SILBEN = ['ba', 'do', 'ki', 'lu', 'me', 'no', 'pa', 'ri', 'so', 'tu'];
const kunst = (n) => Array.from({ length: n }, (_, i) => { const w = SILBEN[i % 10] + SILBEN[(i * 3 + 1) % 10] + SILBEN[Math.floor(i / 10)] + 'x' + (i % 4 ? '' : 'enberg'); return w[0].toUpperCase() + w.slice(1); });
const csv = (n) => 'Name;Vorname;Klasse;Religion;Bemerkung;Telefon;Ort;Beruf;Hort;Gruppe\n' + Array.from({ length: n }, (_, i) => `Kaya;Lena;${i % 4}a;evangelisch;Hat Heft dabei;0123 45${i};Neustadt;Maler;ja;${i % 3}`).join('\n') + '\n';
const write = (name, text) => { const f = path.join(dir, name); fs.writeFileSync(f, text); return f; };
const namen = 'Herr Kaya lacht.\n' + WORTE.map((w, i) => SAETZE[i % 3].replace('%', w)).join('\n') + '\n' + WORTE.slice(0, 8).map((w) => SAETZE[1].replace('%', w)).join('\n') + '\n';
const FILES = {
  'Namensliste': [write('liste.txt', namen + FUELL.repeat(30)), 'batch', 'Haltestelle'],
  'Sammelfrage kurz': [write('sammel15.txt', kunst(15).map((w) => `Heute steht hier ${w} auf dem Plan.`).join('\n') + '\n' + FUELL.repeat(20)), 'rest', 'Plan'],
  'Sammelfrage lang': [write('sammel55.txt', kunst(55).map((w) => `Heute steht hier ${w} auf dem Plan.`).join('\n') + '\n'), 'rest', 'Plan'],
  'Spaltenliste': [write('spalten.csv', csv(30)), 'col', 'ja'],
  'Spaltenliste, kleine Tabelle': [write('klein.csv', csv(12)), 'col', 'ja'],
  'Namensliste, lange Hinweise': [write('hinweise.txt', 'Herr Kaya lacht.\n' + 'Rose Sommer Winter Vogel Bach Stein Berg Busch Wolf Fuchs Kaiser Sturm Baum Hammer Koch'.split(' ').map((w) => `Heute kommt ${w} zu uns. Der ${w} ist da.`).join('\n') + '\n' + 'Der Tag war schön.\n'.repeat(20)), 'batch', 'Tag'],
  'Namensliste, lange Sätze': [write('saetze.txt', 'Herr Kaya lacht.\n' + (WORTE.map((w) => SAETZE[2].replace('%', w)).join('\n') + '\n').repeat(2)), 'batch', 'Haltestelle'],
  'Spaltenliste, lange Köpfe': [write('koepfe.csv', csv(12).replace(/^.*\n/, 'Name;Vorname;Klasse;Religionszugehörigkeit der Eltern;Bemerkung zum Lernstand;Telefonnummer Mutter;Ort;Beruf;Hort;Gruppe\n')), 'col', 'ja'],
};
const mitDatei = write('mit.txt', 'Jonas Zeugnis ist gut.\nDas Zeugnis kommt am Freitag.\nHeute hat Lena Geburtstag.\nLena lacht.\n' + namen + FUELL.repeat(20));

async function open(file, on, [w, h], html = NEW) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); }); page.on('dialog', (d) => d.accept());
  await page.goto('file://' + html); await startAnon(page, 'reversible');
  if (!on) { if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); await page.uncheck('#opt-unsureOn'); }
  await loadIn(page, file); if ((await screenOf(page)) !== 'a2') await goTo(page, 'a2'); await page.waitForTimeout(80); return { ctx, page };
}
// ein Wort im Text markieren wie mit der Maus (Auswahl), dann „Als Name markieren“
async function remember(page, word) {
  const ok = await page.evaluate((w) => { const tw = document.createTreeWalker(document.querySelector('#docview'), 4); let n; while ((n = tw.nextNode())) { const i = n.data.search(new RegExp(`\\b${w}\\b`)); if (i < 0 || n.parentElement.closest('mark')) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length); getSelection().removeAllRanges(); getSelection().addRange(r); return true; } return false; }, word);
  if (!ok) throw new Error('Wort nicht gefunden: ' + word);
  await page.waitForFunction(() => !document.querySelector('#markbar').hidden); await page.evaluate(() => { document.querySelector('#btn-mark').click(); scrollTo(0, 0); }); await page.waitForTimeout(60);
}
const measure = (page) => page.evaluate(() => {
  const R = (e) => e.getBoundingClientRect(); const $ = (s) => document.querySelector(s); const side = $('.side'); const q = $('#qcard'); const nav = R($('#scr-a2 .navbar'));
  // ganz zu sehen: oberer und unterer Rand gehören zu diesem Element, nichts liegt darüber
  const vis = (e) => { if (!e || !e.offsetParent) return false; const r = R(e); return [r.top + 2, r.bottom - 2].every((y) => { const x = document.elementFromPoint(r.left + r.width / 2, y); return !!x && (x === e || e.contains(x)); }); };
  const rolls = (e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1;
  const all = [side, ...side.querySelectorAll('*')].filter(rolls); const nested = all.filter((e) => all.some((x) => x !== e && x.contains(e)));
  const list = q.querySelector('.batchlist, .restlist, .colscroll'); const rows = [...q.querySelectorAll('.batchrow, .restrow, .colrow')].filter((e) => e.offsetParent); const box = list || q;
  const end = Math.min(R(box).bottom, R(q).bottom, R(side).bottom, nav.top, innerHeight);
  const over = [...q.querySelectorAll('button, select, p, small, li, strong')].filter((e) => e.offsetParent && (R(e).right > R(q).right + 1 || R(e).left < R(q).left - 1 || (e.matches('button') && e.scrollWidth > e.clientWidth + 1))).map((e) => e.className || e.tagName);
  return { ganz: rows.filter((e) => R(e).top >= R(box).top - 1 && R(e).bottom <= end + 1).length, zeilen: rows.length, rollt: all.map((e) => (e === side ? 'Spalte' : e === q ? 'Karte' : e.id || e.className.split(' ')[0])), nested: nested.length,
    frage: vis(q.querySelector('.qask')), knopf: vis(q.querySelector('#q-batch, #q-no, #col-ok')) && ['#q-prev', '#q-next'].every((s) => !q.querySelector(s) || vis(q.querySelector(s))), weiter: vis($('#a2-next')), merk: $('#merkline').offsetParent ? vis($('#merk-text')) && vis($('#btn-merk')) : null, liste: vis($('#tgl-entities')),
    karte: `${Math.round(R(q).top)}–${Math.round(R(q).bottom)}`, hoch: list ? Math.round(R(list).height) : 0, leiste: Math.round(nav.top), over, quer: document.documentElement.scrollWidth - innerWidth, seite: document.scrollingElement.scrollTop };
});
const J = JSON.stringify;
// zum ersten Mal zu der gewünschten Art Frage gehen
const KIND = { batch: '#q-batch', rest: '#rest-list', col: '#col-ok' };
async function toKind(page, kind) { for (let i = 0; i < 12 && !(await page.$(KIND[kind])); i++) await page.click(await page.$('#q-no') ? '#q-no' : '#q-batch'); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(40); }

const jobs = [];
for (const [w, h] of SIZES) for (const on of [true, false]) for (const [name, [file, kind, word]] of Object.entries(FILES)) jobs.push(async () => {
  const n = `${w}×${h}, ${name}, ${sw(on)}`; const r = {};
  for (const [v, html] of on ? [['3.5.4', OLD], ['3.5.5', NEW]] : [['3.5.5', NEW]]) for (const m of [false, true]) {
    const { ctx, page } = await open(file, on, [w, h], html); if (m) await remember(page, word); else await toKind(page, kind);
    if (m && !(await page.$(KIND[kind]))) await toKind(page, kind);
    r[v + m] = await measure(page).catch(() => null); await ctx.close();
  }
  for (const m of [false, true]) { const x = r['3.5.5' + m]; const y = r['3.5.4' + m]; const t = `${n}${m ? ', mit Merken-Zeile' : ''}`;
    if (on) table.push([SIZES.findIndex((s) => s[0] === w), name, m, `| ${w}×${h} | ${name}${m ? ' + Merken-Zeile' : ''} | ${y.ganz} → **${x.ganz}** von ${x.zeilen} | ${y.rollt.join(' + ') || '–'} → ${x.rollt.join(' + ') || '–'} | ${y.knopf ? 'ja' : 'nein'} → ${x.knopf ? 'ja' : 'nein'} | ${x.karte} | ${x.hoch} | ${x.leiste} |`]);
    check(`${t}: nur die Liste rollt, Frage, Knopf und Pfeile ganz zu sehen`, x.nested === 0 && !x.rollt.includes('Karte') && !x.rollt.includes('Spalte') && x.frage && x.knopf, J(x));
    check(`${t}: mindestens 5 ganze Zeilen`, x.ganz >= Math.min(5, x.zeilen) && x.zeilen >= 5, J(x));
    check(`${t}: „Weiter zum Speichern“, „Liste zeigen“${m ? ' und Merken-Zeile' : ''} zu sehen, nichts läuft über`, x.weiter && x.liste && x.merk === (m ? true : null) && !x.over.length && x.quer <= 0, J(x));
  }
});
// Zeilen und aufgeklappte Listen unter der Karte
for (const [w, h] of SIZES) for (const on of [true, false]) jobs.push(async () => {
  const n = `${w}×${h}, ${sw(on)}`;
  { const { ctx, page } = await open(mitDatei, on, [w, h]); await toKind(page, 'batch').catch(() => {}); const has = await page.isVisible('#mitbox'); const b = !!(await page.$('#q-batch'));
    const a = await measure(page); check(`${n}: mit „mit ersetzt“-Zeile: nur die Liste rollt, mindestens 5 Zeilen, Knopf zu sehen`, (has || !on) && a.nested === 0 && (!b || a.ganz >= 5) && a.knopf && a.weiter, J([has, a]));
    await remember(page, 'Haltestelle'); await toKind(page, 'batch').catch(() => {}); const m = await measure(page); check(`${n}: dazu die Merken-Zeile: nur die Liste rollt, Knopf und Merken-Zeile zu sehen`, m.nested === 0 && m.knopf && m.weiter && m.merk === true && (!b || m.ganz >= 5), J(m));
    await page.click('#tgl-entities'); const l = await measure(page); check(`${n}: „Liste zeigen“ aufgeklappt, dazu die Merken-Zeile: nie zwei Rollbalken ineinander, Knopf und mindestens ${h > 700 ? 4 : 2} Zeilen zu sehen`, l.ganz >= (h > 700 ? 4 : 2) && l.nested === 0 && l.knopf && l.weiter, J(l)); await page.click('#tgl-entities');
    if (await page.$('#mit-open')) { await page.click('#mit-open'); await page.waitForFunction(() => !document.querySelector('#mit-busy')); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(60); const o = await measure(page); check(`${n}: „mit ersetzt“ aufgeklappt: nie zwei Rollbalken ineinander, Knopf zu sehen`, o.nested === 0 && o.knopf && o.weiter, J(o));
      await page.click('#tgl-entities'); await page.waitForTimeout(60); const z = await measure(page); check(`${n}: beide Listen aufgeklappt, dazu die Merken-Zeile: nie zwei Rollbalken ineinander, Knopf zu sehen`, z.nested === 0 && z.knopf && z.weiter, J(z)); await page.screenshot({ path: path.join(dir, `beide-${w}-${on}.png`) }); }
    await ctx.close(); }
  { // Tabelle: Zeile „Spalten: … Ändern“ über der Karte, Rollposition beim Ändern einer Spalte
    const { ctx, page } = await open(FILES.Spaltenliste[0], on, [w, h]); const sel = page.locator('#col-scroll select').last(); await sel.scrollIntoViewIfNeeded(); const t0 = await page.$eval('#col-scroll', (e) => e.scrollTop); await sel.selectOption('ganz'); await page.waitForTimeout(100);
    const t1 = await page.$eval('#col-scroll', (e) => e.scrollTop); check(`${n}: Spalte ändern: die Liste springt nicht an den Anfang`, t1 > 0 && t0 > 0 || t0 === 0, `${t0} → ${t1}`);
    await page.click('#col-ok'); const c = await measure(page); check(`${n}: Zeile „Spalten: … Ändern“ über der Karte, nichts rollt doppelt`, await page.isVisible('#colline') && c.nested === 0 && c.weiter, J(c)); await ctx.close(); }
});
// Jedes Fenster, auch ab 768 px Höhe: „Liste zeigen“ (auch mit offenem Menü), „Ansehen“, beide, Merken-Zeile: nie weniger Zeilen als 3.5.4,
// Frageliste mindestens 8rem hoch (oder ganz zu sehen), nichts rollt doppelt, Frage und Knopf zu sehen; passen beide Listen nicht, bleibt nur die zuletzt geöffnete offen;
// Sperre in jedem dieser Zustände: frei erst, wenn das Ende der Liste zu sehen war
const HOCH = [...SIZES, [1366, 768], [1440, 800], [1920, 950], [1920, 1080]];
const rowsOf = (page) => page.evaluate(() => { const q = document.querySelector('#qcard'); const l = q.querySelector('.batchlist, .restlist, .colscroll') || q; return { hoch: l.clientHeight, lang: l.scrollHeight, beide: !document.querySelector('#entities').hidden && !!document.querySelector('#mit-list') }; });
const vieles = (n) => 'Jonas Zeugnis ist gut.\nDas Zeugnis kommt am Freitag.\nHerr Kaya lacht.\nFrau Demir und Herr Yilmaz und Frau Schmitt und Herr Lehmann und Frau Krause kommen.\n' + n + '\n' + 'Der Tag war schön.\n'.repeat(20);
const AUF = { 'Namensliste 15': [write('auf15.txt', vieles(WORTE.slice(0, 15).map((x) => SAETZE[1].replace('%', x)).join('\n'))), 'batch', 'Tag'], 'Namensliste 4': [write('auf4.txt', vieles(WORTE.slice(0, 4).map((x) => SAETZE[1].replace('%', x)).join('\n'))), 'batch', 'Tag'],
  'Sammelfrage 12': [write('auf12.txt', vieles(kunst(12).map((w) => `Heute steht hier ${w} auf dem Plan.`).join('\n'))), 'rest', 'Tag'], 'Spalten, lange Köpfe': [FILES['Spaltenliste, lange Köpfe'][0], 'col', 'ja'] };
for (const [w, h] of HOCH) for (const [name, [file, kind, word]] of Object.entries(AUF)) for (const on of [true, false]) jobs.push(async () => {
  const got = {}; const lock = [];
  for (const [v, html] of [['alt', OLD], ['neu', NEW]]) { const { ctx, page } = await open(file, on, [w, h], html); await toKind(page, kind);
    const note = async (t) => { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(50); (got[t] ||= {})[v] = { ...await measure(page), ...await rowsOf(page) };
      if (v === 'neu' && kind === 'batch') { // Sperre neu zählen lassen und in Schritten bis zum Ende rollen
        const z = await page.evaluate(`(async () => { const l = document.querySelector('#batch-list'); const b = document.querySelector('#q-batch'); const last = ${lastSeen}; const was = l.scrollTop; window.__anon.app.batchSeen = null; l.scrollTop = 0; const wait = () => new Promise((r) => setTimeout(r, 30)); await wait(); dispatchEvent(new Event('resize')); let early = 0; for (let y = 0; ; y += 25) { l.scrollTop = y; await wait(); await new Promise((r) => requestAnimationFrame(() => r())); if (!b.disabled && !last()) early++; if (!b.disabled || l.scrollTop + l.clientHeight >= l.scrollHeight - 1) break; } for (let k = 0; k < 40 && b.disabled; k++) await wait(); const r = { early, frei: !b.disabled, last: last() }; l.scrollTop = was; return r; })()`); if (z.early || !z.frei || !z.last) lock.push([t, z]); } };
    const liste = () => page.click('#tgl-entities');
    await note('zu'); await liste(); await note('Liste zeigen'); if (await page.$('#entities .menubtn')) { await page.locator('#entities .menubtn').first().click(); await note('Menü offen'); await page.locator('#entities .menubtn').first().click(); } await liste();
    if (await page.isVisible('#mit-open').catch(() => false)) { await page.click('#mit-open'); await page.waitForFunction(() => !document.querySelector('#mit-busy')); await note('Ansehen'); await liste(); await note('beide'); if (v === 'neu') { got.beide.offen = await page.isVisible('#entities'); if (!got.beide.neu.beide) { await page.click('#mit-open'); await page.waitForFunction(() => !document.querySelector('#mit-busy')); await note('beide, andersherum'); got['beide, andersherum'].offen = !!(await page.$('#mit-list')) && !(await page.isVisible('#entities')); } } if (await page.isVisible('#entities')) await liste(); if (await page.$('#mit-list')) await page.click('#mit-open'); }
    await remember(page, word); await toKind(page, kind); await note('Merken-Zeile'); await liste(); await note('Merken-Zeile und Liste zeigen'); await ctx.close(); }
  const bad = Object.entries(got).filter(([, x]) => { const n = x.neu; const a = x.alt; return !n || (a && n.ganz < Math.min(a.ganz, n.zeilen)) || n.nested || !n.frage || !n.knopf || !n.weiter || n.merk === false || (n.lang > n.hoch + 1 && n.hoch < 124) || x.offen === false; });
  check(`${w}×${h}, ${name}, ${sw(on)}: aufgeklappte Listen und Merken-Zeile (${Object.entries(got).map(([t, x]) => `${t} ${x.alt ? x.alt.ganz : '–'}→${x.neu.ganz}`).join(', ')}): nicht weniger Zeilen als 3.5.4, Mindesthöhe, nichts rollt doppelt, Knopf zu sehen`, !bad.length, J(bad));
  if (kind === 'batch') check(`${w}×${h}, ${name}, ${sw(on)}: Sperre in allen diesen Zuständen erst frei, wenn das Ende der Liste zu sehen war`, !lock.length, J(lock));
});
// kurze Namensliste: auch bei aufgeklappter Personenliste und Merken-Zeile ganz zu sehen, Knopf frei; mit „Unsichere“ aus steht dazu der Hinweis über dem Text
const kurzDatei = write('kurz.txt', 'Bauer kommt morgen.\nFuchs schreibt das Protokoll.\nWinter bringt Kuchen mit.\n');
for (const [w, h] of SIZES) for (const on of [true, false]) jobs.push(async () => {
  const { ctx, page } = await open(kurzDatei, on, [w, h]); const free = []; const step = async () => { await page.waitForTimeout(60); const m = await measure(page); free.push([m.ganz, m.nested, m.knopf && m.weiter, await page.isEnabled('#q-batch')]); if (free.length === 4) await page.screenshot({ path: path.join(dir, `kurz-${w}-${on}.png`) }); };
  await step(); await page.click('#tgl-entities'); await step(); await page.locator('#entities > .entity').first().locator('.menubtn').click(); await step(); await page.click('.emenu button:text-is("für nächstes Mal merken")'); await step();
  check(`${w}×${h}, ${sw(on)}: 3 Namen, „Liste zeigen“, Menü und Merken-Zeile offen: alle 3 Zeilen zu sehen, Knopf frei`, J(free) === J(Array(4).fill([3, 0, true, true])), J(free)); await ctx.close();
});
// „Liste zeigen“ bei langer Namensliste: mindestens 5 Zeilen der Frage, nicht weniger als in 3.5.4
for (const [w, h] of SIZES) for (const on of [true, false]) jobs.push(async () => {
  const f = write(`auf-${w}-${on}.txt`, 'Jonas Zeugnis ist gut.\nDas Zeugnis kommt am Freitag.\nHerr Kaya lacht.\nFrau Demir und Herr Yilmaz und Frau Schmitt und Herr Lehmann und Frau Krause kommen.\n' + WORTE.slice(0, 15).map((x) => SAETZE[1].replace('%', x)).join('\n') + '\n' + 'Der Tag war schön.\n'.repeat(20)); const r = [];
  for (const html of [OLD, NEW]) { const { ctx, page } = await open(f, on, [w, h], html); await page.click('#tgl-entities'); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(60); r.push(await measure(page)); if (html === NEW) { await page.locator('#entities .menubtn').first().click(); await page.waitForTimeout(60); r.push(await measure(page)); } await ctx.close(); }
  check(`${w}×${h}, ${sw(on)}: „Liste zeigen“ bei langer Namensliste: mindestens 5 Zeilen, nicht weniger als 3.5.4, nichts rollt doppelt (auch mit offenem Menü)`, r[1].ganz >= Math.max(5, r[0].ganz) && r[2].ganz >= 2 && r.slice(1).every((x) => x.nested === 0 && x.knopf && x.weiter), J(r));
});
// letzte Zeile höher als die Liste (kleine Fenster, langer Satz): Knopf wird frei wie in 3.5.4; Liste in keinem Fenster unter der Mindesthöhe
const HOHE = write('hohe-zeile.txt', ['Sommer', 'Winter', 'Vogel', 'Rose'].map((x) => `Nach der Zeugniskonferenz am Donnerstagnachmittag ${x} Elternsprechtagsvorbereitungen Klassenfahrtsanmeldungen besprochen.`).join('\n') + '\n' + ['Sommer', 'Winter', 'Vogel', 'Rose'].map((x) => `Gestern lachte ${x} laut.`).join('\n') + '\n' + 'Der Tag war schön.\n'.repeat(15));
for (const [w, h] of [[911, 416], [1093, 500], [1366, 430], [1366, 520], [320, 480], [320, 568], [390, 844], [1000, 570], ...SIZES, [1366, 768]]) for (const on of [true, false]) jobs.push(async () => {
  const got = []; for (const html of [OLD, NEW]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const page = await ctx.newPage(); page.setDefaultTimeout(15000); page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('file://' + html); await startAnon(page, 'reversible'); if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); if (!on) await page.uncheck('#opt-unsureOn');
    for (const x of ['Sommer', 'Winter', 'Vogel', 'Rose']) { await page.fill('#name-input', x); await page.click('#name-add button[type=submit]'); }
    await loadIn(page, HOHE); if ((await screenOf(page)) !== 'a2') await goTo(page, 'a2'); await page.waitForTimeout(80);
    const m = await page.evaluate(() => { const l = document.querySelector('#batch-list'); const z = [...l.querySelectorAll('.batchrow')].pop(); return { hoch: l.clientHeight, lang: l.scrollHeight, letzte: Math.round(z.getBoundingClientRect().height) }; });
    await page.evaluate(() => { const l = document.querySelector('#batch-list'); l.scrollTop = 1e6; l.scrollIntoView({ block: 'end' }); scrollBy(0, 90); });
    m.frei = await page.waitForFunction(() => !document.querySelector('#q-batch').disabled, null, { timeout: 4000 }).then(() => true, () => false); got.push(m); await ctx.close(); }
  const [a, n] = got; const klein = w < 901 || h < 561;
  check(`${w}×${h}, ${sw(on)}: langer letzter Satz (${n.letzte} px, Liste ${n.hoch} px): am Ende der Liste wird der Knopf frei wie in 3.5.4`, n.frei && a.frei, J(got));
  if ([911, 1093].includes(w)) check(`  der Fall ist getroffen: letzte Zeile höher als die Liste`, n.letzte > n.hoch, J(got));
  check(`  Liste nicht unter der Mindesthöhe${klein ? ', hier so hoch wie in 3.5.4' : ''}`, (n.hoch >= 124 || n.lang <= n.hoch + 1) && (!klein || n.hoch === a.hoch), J(got));
});
// Sperre: Schritt für Schritt rollen; frei erst, wenn die letzte Zeile wirklich ganz zu sehen war
const lastSeen = () => { const e = [...document.querySelectorAll('#batch-list .batchrow')].pop(); const r = e.getBoundingClientRect(); if (!r.height) return false; const end = Math.min(...['#batch-list', '#qcard', '.side'].map((s) => document.querySelector(s).getBoundingClientRect().bottom), document.querySelector('#scr-a2 .navbar').getBoundingClientRect().top, innerHeight); return r.bottom <= end + 5; }; // Spielraum wie in der Sperre (4 px)
for (const [w, h] of [...SIZES, [1366, 768], [1920, 1080], [1000, 570], [1100, 520], [390, 844]]) for (const on of [true, false]) jobs.push(async () => {
  const { ctx, page } = await open(FILES.Namensliste[0], on, [w, h]); if (!(await page.$('#q-batch'))) { check(`Sperre ${w}×${h}, ${sw(on)}: ohne Namensliste nichts zu prüfen`, !on); await ctx.close(); return; }
  const first = await page.evaluate(`({ free: !document.querySelector('#q-batch').disabled, last: (${lastSeen})() })`); let early = 0; let free = first.free;
  for (let y = 0; y < 3000 && !free; y += 30) { const s = await page.evaluate(`(async () => { const l = document.querySelector('#batch-list'); l.scrollTop = ${y}; await new Promise((r) => setTimeout(r, 25)); return { free: !document.querySelector('#q-batch').disabled, last: (${lastSeen})(), end: l.scrollTop + l.clientHeight >= l.scrollHeight - 1 }; })()`); free = s.free; if (s.free && !s.last) early++; if (s.end && !s.free) { await page.evaluate(() => document.querySelector('#batch-list').scrollIntoView({ block: 'end' })); await page.evaluate(() => scrollBy(0, 90)); free = await page.waitForFunction(() => !document.querySelector('#q-batch').disabled, null, { timeout: 5000 }).then(() => true, () => false); break; } }
  check(`Sperre ${w}×${h}, ${sw(on)}: Knopf erst frei, wenn die letzte Zeile zu sehen war`, (!first.free || first.last) && early === 0 && free, J([first, early, free])); await ctx.close();
});
// Sperre bei jeder Listenlänge: Wäre die Liste nur ohne die Zeilen darunter („mit ersetzt“) ganz zu sehen, darf der Knopf nicht frei sein
for (const on of [true, false]) jobs.push(async () => {
  const bad = []; let seen = 0;
  for (let k = 3; k <= 14; k++) { const f = write(`k${k}-${on}.txt`, 'Jonas Zeugnis ist gut.\nDas Zeugnis kommt am Freitag.\nHerr Kaya lacht.\n' + WORTE.slice(0, k).map((x, i) => SAETZE[i % 3].replace('%', x)).join('\n') + '\n' + FUELL.repeat(5)); const { ctx, page } = await open(f, on, [1280, 600]);
    if (await page.$('#q-batch')) { seen++; const s = await page.evaluate(`({ free: !document.querySelector('#q-batch').disabled, last: (${lastSeen})(), top: document.querySelector('#batch-list').scrollTop })`); if (s.free && !s.last) bad.push([k, s]); } await ctx.close(); }
  check(`Sperre bei 3 bis 14 Zeilen, ${sw(on)}: nie frei, bevor die letzte Zeile zu sehen war`, !bad.length && (seen >= 8 || !on), J([seen, bad]));
});
// Antworten und Ergebnis wie 3.5.4, Rollposition
for (const on of [true, false]) for (const [name, [file, kind]] of Object.entries(FILES)) jobs.push(async () => {
  const runs = await Promise.all([NEW, OLD].map(async (html) => {
    const { ctx, page } = await open(file, on, [1366, 625], html); const log = []; const state = () => page.evaluate(() => { const a = window.__anon.app; return JSON.stringify([window.__anon.questions().map((q) => [q.id, q.kind]), [...a.answers], a.state.manualTerms, a.state.orgTerms, a.state.exceptions, a.result.hits.map((x) => [x.s, x.e, x.on, x.label])]); });
    log.push(await state()); if (kind === 'col') { await page.locator('#qcard select').nth(2).selectOption('ganz'); await page.waitForTimeout(80); log.push(await state()); await page.click('#col-ok'); }
    let keep = null;
    for (let i = 0; i < 12; i++) {
      if (await page.$('#q-batch')) { await page.locator('#batch-list input').nth(1).click(); await page.evaluate(() => { const l = document.querySelector('#batch-list'); l.scrollTop = 1e6; }); await page.waitForFunction(() => !document.querySelector('#q-batch').disabled); await page.click('#q-batch'); }
      else if (await page.$('#rest-list')) { if (html === NEW) { const last = page.locator('#rest-list .restword').last(); await last.scrollIntoViewIfNeeded(); const a = await page.$eval('#rest-list', (e) => e.scrollTop); await last.click(); keep = [a, await page.$eval('#rest-list', (e) => e.scrollTop)]; } await page.locator('#rest-list [data-act=name]').first().click(); log.push(await state()); if (await page.$('#q-no')) await page.click('#q-no'); }
      else if (await page.$('#q-yes')) await page.click('#q-yes'); else break; log.push(await state()); }
    await ctx.close(); return { log, keep };
  }));
  check(`${name}, ${sw(on)}: Fragen, Antworten und Ergebnis Schritt für Schritt wie 3.5.4`, runs[0].log.length > 1 && J(runs[0].log) === J(runs[1].log), `${runs[0].log.length}/${runs[1].log.length}`);
  if (runs[0].keep) check(`${name}, ${sw(on)}: Klick auf ein Wort: die Liste springt nicht an den Anfang`, runs[0].keep[0] === runs[0].keep[1], J(runs[0].keep));
});
let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < jobs.length) { const k = i++; await jobs[k]().catch((e) => check(`Ablauf ${k}`, false, e.message.slice(0, 300))); } }));
check('Keine Fehler auf der Seite, keine Anfragen ins Netz', !errors.length && !requests.length, J([errors, requests])); await browser.close();
const names = Object.keys(FILES); table.sort((a, b) => a[0] - b[0] || names.indexOf(a[1]) - names.indexOf(b[1]) || a[2] - b[2]);
fs.writeFileSync(path.join(here, 'KARTE-REPORT.md'), ['# Fragekarte ohne doppeltes Rollen (Version 3.5.5 gegen 3.5.4)', '', 'Alle Namen erfunden. Chromium.', '', `**${good}/${total} Prüfungen bestanden.**`, '', '## Maße, „Unsichere Treffer“ an (3.5.4 → 3.5.5)', '', '| Fenster | Karte | ganze Zeilen | was rollt | Knopf ganz zu sehen | Karte oben–unten (px) | Liste hoch (px) | Leiste ab (px) |', '|---|---|---|---|---|---|---|---|', ...table.map((t) => t[3]), '', '## Prüfungen', '', ...results.sort()].join('\n') + '\n');
console.log(results.filter((l) => l.includes('FEHLER')).join('\n')); console.log(`Ergebnis: ${good}/${total} bestanden`); process.exit(good === total ? 0 : 1);
