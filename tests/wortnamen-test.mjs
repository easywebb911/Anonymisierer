// Version 3.5.0 „Nachnamen, die auch Wörter sind“ gegen 3.4.0
// 1. Nur dazu: gleiche Treffer, gleiche Einrichtungen; jede Frage aus 3.4.0 bleibt (Testtexte, Alltagstexte, Fälle, Zufallszeilen und
//    -tabellen; „Unsichere Stellen“ an und aus, drei Modi, mit Ausnahmen und eigenen Namen). Ohne den Schritt: genau wie 3.4.0
// 2. Fälle: Zielsätze gefragt, „Der Sturm“, „Im Herbst“, „am Sonntag“ still
// 3. Kosten: zusätzliche Fragen in den Alltagstexten, umgebrochen, in allen Testtexten und in 110 gewöhnlichen Sätzen
// 4. Oberfläche: nie von selbst ersetzt, Punkt beim Speichern, „Name“, „Kein Name“, Rückbau
// Aufruf: node tests/wortnamen-test.mjs <Ordner src von 3.4.0> <index-3.4.0.html>   (Ergebnis: tests/WORTNAMEN-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { testDocs } from './testtexte.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { FALLEN, NAMEN } from './namenbank/wortnamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, rbNext, savePoints, screenOf } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/wortnamen-test.mjs <src 3.4.0> <index-3.4.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'wortnamen');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8'), 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Nachnamen, die auch Wörter sind (Version 3.5.0 gegen 3.4.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => `Unsichere Stellen ${on ? 'an' : 'aus'}`;
const txt = (t) => { const L = t.split('\n'); return L.map((text, i) => ({ text, follows: i > 0, joinNext: i + 1 < L.length, eol: '\n' })); };
const one = (t) => [{ text: t }];
const joined = (u) => (u.some((x) => x.tcells) ? u : u.map((x, k) => ({ ...x, follows: k > 0, joinNext: k + 1 < u.length, eol: '\n' })));
function run(v, units, on, { mode = 'person', exc = [], man = [], org = [], ohne, benennung = true } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.exceptions = exc; st.manualTerms = man; st.orgTerms = org; if (ohne) st.ohne340 = ohne; if (!benennung) st.benennung = false;
  const r = v.d.analyze(units, st);
  return { r, rest: v.rw.restWords(units, r, exc, known) };
}
// Fragen und Hinweise: was geht verloren? Dazu müssen alle Treffer gleich sein (der Schritt ersetzt nie)
function lost(a, b) {
  const bad = []; const onB = b.r.hits.filter((h) => h.on);
  for (const h of a.r.hits) if (!(h.on ? onB : b.r.hits).some((x) => x.s <= h.s && x.e >= h.e)) bad.push(a.r.fullText.slice(h.s, h.e));
  const pl = new Set(b.rest.flatMap((w) => w.places.map((p) => `${p.unit}:${p.s}`)));
  for (const w of a.rest) for (const p of w.places) { const s = b.r.unitStarts[p.unit] + p.s; if (!pl.has(`${p.unit}:${p.s}`) && !onB.some((h) => h.s <= s && h.e >= s + p.e - p.s)) bad.push('Frage ' + w.word); }
  if (JSON.stringify(a.r.orgWeak.map((w) => [w.unit, w.s, w.e])) !== JSON.stringify(b.r.orgWeak.map((w) => [w.unit, w.s, w.e]))) bad.push('Einrichtungs-Hinweis');
  return bad;
}
const hitsOf = (x) => JSON.stringify([x.r.hits, [...x.r.entities.keys()]]);
const words = (x) => x.rest.map((w) => w.word);
const fresh = (u, on) => { const a = new Set(words(run(alt, u, on))); return words(run(neu, u, on)).filter((w) => !a.has(w)); };

// ---------- 2. Fälle (zuerst festgelegt, sie dienen auch für 1) ----------
// [Text, Wörter der Sammelfrage]
const F = [
  ['Sturm hat sich bisher nicht gemeldet.', 'Sturm'], ['Wir haben das gestern mit Hammer besprochen.', 'Hammer'], ['Rückfrage bei Kurz.', 'Kurz'], ['Die Mutter von Emma Frühling kam.', 'Frühling'], ['Emma Sonntag', 'Sonntag'],
  ['Der Sturm war stark.', ''], ['Im Herbst', ''], ['am Sonntag', ''],
  ['Heute fehlt Sturm.', 'Sturm'], ['Gestern hat Hammer angerufen.', 'Hammer'], ['Bitte Rückruf an Baum.', 'Baum'], ['Frag bitte Baum.', 'Baum'], ['Sturms Mutter hat angerufen.', 'Sturms'], ['Wir sprachen mit⏎Hammer darüber.', 'Hammer'], ['Danach kam⏎Sturm dazu.', 'Sturm'],
  ['Lena Freitag kommt später.', 'Freitag'], ['Mai Schatz fehlt.', 'Schatz'], ['Gestern hat Kai Knapp gefehlt.', 'Knapp'], ['Frank Katz', 'Katz'], ['Lena Freund kam.', 'Freund'], ['Von Freitag an gilt das.', ''], ['Lenas Hammer liegt im Werkraum.', ''], ['Schwerer Sturm hat Bäume umgeworfen.', ''], ['Emma⏎⏎Frühling', ''], ['Rückfrage bei⏎⏎Hammer', ''], ['Bitte Baum fragen.', 'Baum'], ['Hans-Peter Frühling', 'Frühling'], ['Emma Gold kam.', 'Gold'], ['Hammer hat angerufen. Der Hammer liegt dort.', 'Hammer'],
  ['Der⏎Sturm hat Bäume umgeworfen.', ''], ['Der starke Sturm hat Bäume umgeworfen.', ''], ['Sturm und Regen kamen.', ''], ['Bis Freitag bitte zurück.', ''], ['Freitag ist frei.', ''], ['Frühling ist da.', ''], ['Der Frühling kommt.', ''],
  ['Kurz hat es geregnet.', ''], ['Kurz war ich weg.', ''], ['Kurz gesagt: nein.', ''], ['Mit Herz und Verstand', ''], ['Berlin hat neue Regeln.', ''], ['Gold ist teuer.', ''], ['Aus Baum wird Papier.', ''], ['Heute kommt Sturm Allee.', ''], ['Emma kommt Sonntag.', ''], ['Emma hat Sonntag frei.', ''], ['Emma⏎Herbst', 'Herbst'],
  ['Emma Montag', ''], ['Katz hat angerufen.', ''], ['Anwesend: Sturm, Baum', ''], ['Knapp hat abgesagt.', ''],
];
const docs = (await testDocs()).flatMap(([n, u]) => (u.some((x) => x.tcells) ? [[n, u]] : [[n, u], [n + ' (Zeilen verbunden)', joined(u)]]));
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, txt(t.replace(/[⟦⟧]/g, ''))]);
const plainDocs = docs.filter(([n, u]) => / \(Zeilen verbunden\)$/.test(n) || /^korpus[345]\//.test(n) || u.some((x) => x.tcells));
docs.push(['alltag', txt(ALLTAG)], ['alltag-vornamen', txt(ALLTAG_VORNAMEN)], ['alltag (ein Abschnitt)', one(ALLTAG)]);
for (const t of [...F.map((x) => x[0].replaceAll('⏎', '\n')), ...FALLEN, ...NAMEN, FALLEN.join('\n'), NAMEN.join('\n'), [...NAMEN, ...FALLEN].join(' ')]) docs.push([t.slice(0, 60), txt(t)], [t.slice(0, 60) + ' (ein Abschnitt)', one(t)]);
{ // Zufallszeilen und -tabellen
  let z = 35; const rnd = (n) => { z = (z * 1103515245 + 12345) & 0x7fffffff; return Math.floor(z / 0x80000000 * n); }; const pick = (a) => a[rnd(a.length)];
  const W = 'Sturm Hammer Kurz Baum Sturms STURM Frühling Sonntag Freitag Herbst Katz Schatz Gold Berlin Emma Emma Paul Jan Mai Hans-Peter Sturm-Baum Petersen Zeller Binder Richter Frau Herr Familie Eheleute der Der die im am mit bei von an Mit Heute heute bitte hat fehlt ist kommt und geb. 3. 2012 GmbH Praxis „Haus Straße . , : ( ) . \n \n \n'.split(' ');
  for (let k = 0; k < 2500; k++) { const t = Array.from({ length: 5 + rnd(12) }, () => pick(W)).join(' '); docs.push([t, k % 2 ? txt(t) : one(t)]); }
  const V = ['Sturm', 'Emma Sturm', 'Baum', 'Emma', 'Frau Hammer', 'mit Hammer', 'Sturm hat gefehlt', '3.5.2014', '', 'Klasse', 'Name', 'Geburtstag', 'Kurz', 'Dienst'];
  for (let k = 0; k < 500; k++) { const c = 1 + rnd(3); const u = []; for (let r = 0, n = 2 + rnd(5); r < n; r++) for (let i = 0; i < c; i++) u.push({ text: pick(V), tcells: [{ t: k % 2 ? 'csv' : 'x|1', r, c: i }] }); docs.push([u.map((x) => x.text).join(';'), u]); }
}
out.push('## Nur dazu, nie weg', '');
for (const on of [true, false]) {
  const bad = []; const hit = []; let n = 0; let q = 0;
  docs.forEach(([name, u], i) => {
    const opts = [{}, { mode: 'reversible' }, i % 2 ? { mode: 'name' } : { exc: ['Sturm', 'Emma'] }, i % 2 ? { man: ['Hammer', 'Baum'] } : { man: ['Sturm'], exc: ['Kurz'] }];
    for (const o of opts) { n++; const a = run(alt, u, on, o); const b = run(neu, u, on, { ...o, benennung: false }); // ohne die neue Benennung aus 3.6.0; dass sie nur Buchstaben und Rollen ändert, prüft benennung-test.mjs
      if (hitsOf(a) !== hitsOf(b)) hit.push(name); const l = lost(a, b); if (l.length) bad.push(`${name}: ${l}`); if (b.rest.length > a.rest.length) q++; }
  });
  check(`${docs.length} Texte und Tabellen, ${n} Vergleiche (${sw(on)}): alle Treffer genau wie 3.4.0, von selbst wird nichts zusätzlich ersetzt`, !hit.length, hit.slice(0, 5).join('; '));
  check(`  jede Frage und jeder Hinweis aus 3.4.0 bleibt; ${q}-mal kommt eine Frage dazu (${sw(on)})`, !bad.length && q > 100, bad.slice(0, 5).join('; '));
  const ohne = docs.filter(([, u]) => { const a = run(alt, u, on); const b = run(neu, u, on, { ohne: ['woerter'] }); return hitsOf(a) !== hitsOf(b) || JSON.stringify(a.r.gndAsk) !== JSON.stringify(b.r.gndAsk); });
  check(`  ohne den neuen Schritt genau wie 3.4.0 (${sw(on)})`, !ohne.length, ohne.slice(0, 5).map((x) => x[0]).join('; '));
}
{ // welche der 73 Nachnamen werden ohne Vornamen gefragt?
  const { GND_AFTER } = await import('../src/generated/names.js'); const big = (w) => w[0].toUpperCase() + w.slice(1);
  const yes = GND_AFTER.split('|').filter((w) => fresh(txt(`Rückfrage bei ${big(w)}.`), true).length); out.push('', `Ohne Vornamen gefragt: ${yes.map(big).join(', ')}`, '');
  check(`51 der 73 Nachnamen werden an einer Namensstelle gefragt`, yes.length === 51 && !['ball', 'berlin', 'gold', 'herr', 'freitag', 'sonntag'].some((w) => yes.includes(w)), String(yes.length));
}
// Antwort bei EINEM Wort der Sammelfrage („Name“, „Einrichtung“, „bleibt immer stehen“): keine der übrigen neuen Fragen fällt still weg
// („Sturm“ bleibt immer stehen: gilt auch für „Sturms“)
for (const on of [true, false]) {
  const bad = []; let n = 0; let z = 7; const S = 'Susi Rosenberg Storch Kai Lena Lenas Petersen'.split(' ').flatMap((v) => ['Sturm', 'Kurz', 'Frühling', 'Sonntag'].flatMap((w) => [`${v} ${w} kam.\nHeute war ${v} da.`, `Heute kam ${v} ${w}.`, `${v}\n${w} kam. Heute fehlt Hammer.`]));
  for (const u of [...S.flatMap((t) => [txt(t), one(t)]), ...docs.filter((_, i) => i % 3 === z % 3).map((d) => d[1])]) {
    const old = new Set(run(alt, u, on).rest.flatMap((w) => w.places.map((p) => `${p.unit}:${p.s}`))); const b = run(neu, u, on);
    const mine = b.rest.flatMap((w) => w.places.map((p) => ({ w, p }))).filter(({ p }) => !old.has(`${p.unit}:${p.s}`)); if (!mine.length) continue;
    for (const w of b.rest.slice(0, 5)) for (const kind of ['man', 'org', 'exc']) {
      n++; const c = run(neu, u, on, { [kind]: [w.word] }); const pl = new Set(c.rest.flatMap((x) => x.places.map((p) => `${p.unit}:${p.s}`)));
      for (const m of mine) { const s = c.r.unitStarts[m.p.unit] + m.p.s; if (m.w !== w && !(kind === 'exc' && m.w.word === w.word + 's') && !pl.has(`${m.p.unit}:${m.p.s}`) && !c.r.hits.some((h) => h.s <= s && h.e >= s + m.p.e - m.p.s)) bad.push(`…${c.r.fullText.slice(Math.max(0, s - 30), s + 20).replaceAll("\n", "⏎")}… [${kind} ${w.word}] ${m.w.word}`); }
    }
  }
  check(`${n} Antworten bei einem Wort (${sw(on)}): keine andere neue Frage verschwindet`, n > 1000 && !bad.length, `${bad.length}: ${bad.slice(0, 12).join('; ')}`);
}
out.push('', '## Fälle', '');
for (const on of [true, false]) for (const [t, want] of F) {
  const p = t.replaceAll('⏎', '\n'); const got = [txt(p), one(p)].map((u) => words(run(neu, u, on)).join('|'));
  check(`„${t}“: ${want ? `Frage „${want}“` : 'keine Frage'} (${sw(on)})`, got.every((g) => g === want), got.join(' / '));
}
{ const u = txt('Heute fehlt Sturm.'); check('Ausnahme „Sturm“: keine Frage', !words(run(neu, u, true, { exc: ['Sturm'] })).length); const m = run(neu, u, true, { man: ['Sturm'] }); check('eigener Name „Sturm“: ersetzt statt gefragt', m.r.hits.some((h) => h.on) && !m.rest.length); }

// ---------- 3. Kosten ----------
out.push('', '## Kosten', '');
const wrap = (t, w) => t.split('\n').map((l) => { const o = []; let c = ''; for (const x of l.split(' ')) { if (c && (c + ' ' + x).length > w) { o.push(c); c = x; } else c = c ? c + ' ' + x : x; } o.push(c); return o.join('\n'); }).join('\n');
const A2 = [ALLTAG, ALLTAG_VORNAMEN];
for (const on of [true, false]) {
  for (const [n, list, max] of [['2 Alltagstexte', A2.map(txt), 1], ['dieselben umgebrochen (40 bis 90 Zeichen, 12 Fassungen)', A2.flatMap((t) => [40, 50, 60, 70, 80, 90].map((w) => txt(wrap(t, w)))), 5], [`${plainDocs.length} Testtexte`, plainDocs.map((d) => d[1]), 1], [`${FALLEN.length} gewöhnliche Sätze mit diesen Wörtern`, FALLEN.map(txt), 13]]) {
    const q = list.flatMap((u) => fresh(u, on)); check(`${n} (${sw(on)}): ${q.length} zusätzliche Fragen (${[...new Set(q)].join(', ') || '–'}), höchstens ${max}`, q.length <= max);
  }
  const g = NAMEN.filter((t) => fresh(txt(t), on).length).length; check(`${NAMEN.length} Sätze mit solchen Nachnamen (${sw(on)}): ${g} neu gefragt, mindestens 23`, g >= 23);
}

// ---------- 4. Oberfläche ----------
out.push('', '## Oberfläche (Chromium, 1366×768)', '');
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const requests = []; const errors = [];
async function newPage(html = HTML) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('file://' + path.resolve(html));
  return { page, ctx };
}
async function open(file, on, mode, html) {
  const x = await newPage(html);
  await startAnon(x.page, mode);
  if (await x.page.isHidden('#advanced')) await x.page.click('#tgl-adv');
  if (!on) await x.page.uncheck('#opt-unsureOn');
  await loadIn(x.page, file);
  if ((await screenOf(x.page)) !== 'a2') await goTo(x.page, 'a2');
  return x;
}
let seq = 0;
const dir = () => { const d = path.join(outDir, String(++seq)); fs.mkdirSync(d); return d; };
const write = (name, data) => { const f = path.join(dir(), name); fs.writeFileSync(f, data); return f; };
async function anon(file, on, mode) {
  const ext = file.split('.').pop(); const x = await open(file, on, mode);
  if (await x.page.isVisible('#col-ok').catch(() => false)) await x.page.click('#col-ok');
  await ackAll(x.page); const d = dir(); let key = null;
  if (mode === 'reversible') { const k = await saveKey(x.page); key = path.join(d, k.suggestedFilename()); await k.saveAs(key); }
  const { dl } = await exportWithAck(x.page, ext); const f = path.join(d, dl.suggestedFilename()); await dl.saveAs(f);
  await x.ctx.close();
  return { file: f, key };
}
async function restore(file, key, html) {
  const x = await newPage(html);
  await x.page.click('#go-restore');
  await x.page.setInputFiles('#rb-file', file); await x.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await x.page.setInputFiles('#rb-key', key); await x.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await x.page.click('#rb-btn-check'); await rbConfirm(x.page, true);
  return x;
}
async function rebuilt(file, key, html) {
  const x = await restore(file, key, html); await rbNext(x.page);
  const p = x.page.waitForEvent('download'); await x.page.click('#rb-btn-save'); const f = path.join(dir(), 'zurueck.' + file.split('.').pop()); await (await p).saveAs(f); await x.ctx.close();
  return fs.readFileSync(f);
}
const plain = (b) => b.toString('utf8').replace(/^\uFEFF/, '');
const TEXT = 'Sturm hat sich bisher nicht gemeldet.\nWir haben das gestern mit Hammer besprochen.\nRückfrage bei Kurz.\nDie Mutter von Emma Frühling kam.\nDer Sturm war stark.\nFrau Petersen war da.\n';
const rest = (page) => page.evaluate(() => { const A = window.__anon; const q = A.questions().find((x) => x.kind === 'rest'); return q ? `${q.words.map((w) => `${w.word} ${w.count}`).join(', ')} ${A.answerOf(q) ? 'beantwortet' : 'offen'}` : 'keine Frage'; });
const card = (page) => page.evaluate(() => { const A = window.__anon; A.showQ(A.questions().find((x) => x.kind === 'rest').id); });
const OPEN = /Wörter sind noch nicht geprüft|Wort ist noch nicht geprüft/;
const cases = [];
for (const on of [true, false]) {
  cases.push(async (chk) => {
    const f = write('text.txt', TEXT); const x = await open(f, on, 'person');
    chk(`Sammelfrage (${sw(on)}): vier Wörter, „Sturm“ mit beiden Stellen`, (await rest(x.page)) === 'Sturm 2, Hammer 1, Kurz 1, Frühling 1 offen', await rest(x.page));
    await goTo(x.page, 'a3'); chk('  offen beim Speichern: eigener Punkt', (await savePoints(x.page)).some((t) => OPEN.test(t)), (await savePoints(x.page)).join(' | '));
    await goTo(x.page, 'a2'); await card(x.page); await x.page.click('#rest-list li[data-key="hammer"] button[data-act="name"]'); await x.page.waitForTimeout(200);
    chk('  „Name“ bei Hammer: ersetzt, die übrigen bleiben gefragt', (await rest(x.page)) === 'Sturm 2, Kurz 1, Frühling 1 offen', await rest(x.page));
    await card(x.page); await x.page.click('#q-no'); await x.page.waitForTimeout(200);
    chk('  „Kein Name dabei“: beantwortet', / beantwortet$/.test(await rest(x.page)), await rest(x.page));
    await goTo(x.page, 'a3'); chk('  danach kein Punkt mehr dazu', !(await savePoints(x.page)).some((t) => OPEN.test(t)));
    await ackAll(x.page); const { dl } = await exportWithAck(x.page, 'txt'); const o = path.join(dir(), 'aus.txt'); await dl.saveAs(o); const t = plain(fs.readFileSync(o));
    chk('  Ausgabe: Hammer ersetzt, Sturm, Kurz und Frühling stehen da', !/Hammer/.test(t) && /Sturm hat/.test(t) && /bei Kurz/.test(t) && /Frühling/.test(t) && !/Petersen|Emma/.test(t), t); await x.ctx.close();
    const y = await open(f, on, 'person', OLD_HTML); chk('  Gegenprobe: in 3.4.0 keine Frage', (await rest(y.page)) === 'keine Frage', await rest(y.page)); await y.ctx.close();
  });
  cases.push(async (chk) => { // „Name“ beim Wort davor: die Frage nach dem Nachnamen bleibt offen
    const x = await open(write('susi.txt', 'Susi Sturm kam.\nHeute war Susi da.\n'), on, 'person'); const a = await rest(x.page);
    await card(x.page); await x.page.click('#rest-list li[data-key="susi"] button[data-act="name"]'); await x.page.waitForTimeout(200);
    chk(`„Name“ bei Susi (${sw(on)}): „Sturm“ bleibt gefragt`, a === 'Susi 2, Sturm 1 offen' && (await rest(x.page)) === 'Sturm 1 offen', `${a} / ${await rest(x.page)}`);
    await goTo(x.page, 'a3'); chk('  beim Speichern weiter ein offener Punkt', (await savePoints(x.page)).some((t) => OPEN.test(t))); await x.ctx.close();
  });
  cases.push(async (chk) => { // rückbaufähig, mit „Name“ für Sturm (gilt für alle Stellen)
    const f = write('text.txt', TEXT); const x = await open(f, on, 'reversible'); await card(x.page); await x.page.click('#rest-list li[data-key="sturm"] button[data-act="name"]'); await x.page.waitForTimeout(200);
    await ackAll(x.page); const d = dir(); const k = await saveKey(x.page); const key = path.join(d, k.suggestedFilename()); await k.saveAs(key);
    const { dl } = await exportWithAck(x.page, 'txt'); const o = path.join(d, dl.suggestedFilename()); await dl.saveAs(o); await x.ctx.close(); const t = plain(fs.readFileSync(o));
    chk(`rückbaufähig (${sw(on)}): „Name“ bei Sturm ersetzt beide Stellen`, !/Sturm/.test(t), t);
    chk('  Rückbau genau wie das Original', plain(await rebuilt(o, key)) === TEXT); chk('  Rückbau in 3.4.0 genauso', plain(await rebuilt(o, key, OLD_HTML)) === TEXT);
  });
}
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'WORTNAMEN-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
