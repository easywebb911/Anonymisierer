// Version 3.6.0 „Platzhalter, die zur Person passen“ gegen 3.5.0
// 1. Nur die Benennung: Treffer, An/Aus, Fragen und Gruppen genau wie 3.5.0 (Testtexte, drei Modi, „Unsichere Stellen“ an und aus, ohne
//    und mit bestätigten Wörtern); ohne den neuen Schritt auch die Ausgabe
// 2. Fälle alt/neu, darunter alles, was bewusst getrennt bleibt
// 3. Zufallstexte mit bekannten Personen: nie zwei Personen neu auf einem Buchstaben; Rückbau exakt mit dem Rückbau von 3.6.0 und 3.5.0
// 4. Texte außerhalb des Dokumenttextes (Bildbeschreibungen, Dateiangaben)
// 5. Oberfläche: TXT, Word, Excel; Zählung, Liste, Schalter; Rückbau über Kreuz mit 3.5.0
// Aufruf: node tests/benennung-test.mjs <Ordner src von 3.5.0> <index-3.5.0.html>   (Ergebnis: tests/BENENNUNG-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import JSZip from 'jszip';
import { testDocs } from './testtexte.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';
import { ALLTAG_VORNAMEN } from './namenbank/alltag-vornamen.mjs';
import { FALLEN, NAMEN } from './namenbank/wortnamen.mjs';
import { startAnon, loadIn, goTo, saveKey, ackAll, exportWithAck, rbConfirm, rbNext, screenOf } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [OLD, OLD_HTML] = process.argv.slice(2);
if (!OLD || !OLD_HTML) { console.error('Aufruf: node tests/benennung-test.mjs <src 3.5.0> <index-3.5.0.html>'); process.exit(2); }
const HTML = path.join(here, '..', 'index.html');
const outDir = path.join(here, 'out', 'benennung');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rev: await m('core/reversible.js'), rst: await m('core/restore.js'), names: await m('generated/names.js') }; };
const alt = await load(OLD);
const neu = await load(path.join(here, '../src'));
const out = ['# Platzhalter, die zur Person passen (Version 3.6.0 gegen 3.5.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => `Unsichere Stellen ${on ? 'an' : 'aus'}`;
const txt = (t) => { const L = t.split('\n'); return L.map((text, i) => ({ text, follows: i > 0, joinNext: i + 1 < L.length, eol: '\n' })); };
const one = (t) => [{ text: t }];
function run(v, units, { on = true, mode = 'reversible', man = [], ov = {}, merges = {}, aus = false } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.manualTerms = man; st.overrides = ov; st.merges = merges; if (aus) st.benennung = false;
  const r = v.d.analyze(units, st); const reps = v.d.replacementsByUnit(r, units);
  return { r, parts: units.map((u, i) => v.d.applyReplacements(u.text, reps[i])), get text() { return this.parts.join('\n'); } };
}
const same = ({ r }) => JSON.stringify([r.hits.map((h) => [h.s, h.e, h.on, h.type, h.cert, h.entity, h.origEntity, h.suffix, h.key, h.origin, h.sachkontext, h.defaultOff]),
  [...r.entities.values()].map((e) => [e.key, e.display, e.count, [...e.forms]]), r.gndAsk.map((x) => [x.s, x.e]), r.orgWeak.map((w) => [w.unit, w.s, w.e])]);
// Rückbau eines Texts mit Schlüssel (über JSON, wie aus der Datei)
function back(v, x) { const p = v.rst.parseKeyFile(JSON.stringify(neu.rev.buildRestoreKey(x.r, { version: '3.6.0', kind: 'txt' }))); if (!p.ok) return null; const plan = v.rst.planRestore(x.parts.map((text) => ({ text })), p.key); return { text: x.parts.map((t, k) => v.d.applyReplacements(t, plan.repsPerUnit[k])).join('\n'), clean: !plan.needsConfirm }; }

// ---------- 1. Nur die Benennung ----------
out.push('## Nur die Benennung', '');
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, txt(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['alltag', txt(ALLTAG)], ['alltag-vornamen', txt(ALLTAG_VORNAMEN)]);
const own = [...NAMEN, ...FALLEN].map((t) => [t, txt(t)]);
for (const on of [true, false]) {
  const bad = []; const off = []; const plain = new Set(); const named = new Set(); const sent = new Set(); let n = 0;
  for (const [name, u] of [...docs, ...own]) {
    const base = run(alt, u, { on }); const ask = [...new Set(base.r.gndAsk.map((x) => base.r.fullText.slice(x.s, x.e)))];
    for (const mode of ['reversible', 'person', 'name']) for (const man of ask.length ? [[], ask] : [[]]) {
      n++; const a = run(alt, u, { on, mode, man }); const b = run(neu, u, { on, mode, man }); const c = run(neu, u, { on, mode, man, aus: true });
      if (same(a) !== same(b)) bad.push(name);
      if (a.text !== c.text || JSON.stringify(a.r.hits) !== JSON.stringify(c.r.hits)) off.push(name);
      if (a.text !== b.text) (docs.some((d) => d[1] === u) ? (man.length ? named : plain) : sent).add(name);
      if (mode === 'name' && a.text !== b.text) bad.push(name + ' [NAME]');
    }
  }
  check(`${docs.length} Texte und ${own.length} Sätze, ${n} Vergleiche (${sw(on)}): dieselben Treffer, Schalter, Fragen und Gruppen wie 3.5.0`, !bad.length, bad.slice(0, 5).join('; '));
  check(`  ohne den neuen Schritt auch dieselbe Ausgabe und dieselben Trefferdaten (${sw(on)})`, !off.length, off.slice(0, 5).join('; '));
  check(`  Ausgabe anders (${sw(on)}): ohne Antworten in ${plain.size} Texten (erwartet 0), mit jedem Sammelfrage-Wort als „Name“ in ${named.size} (erwartet 1), dazu in ${sent.size} der Sätze (erwartet 4)`, plain.size === 0 && named.size === 1 && sent.size === 4, [...plain, ...named, ...sent].join('; '));
}
{ const N = neu.names; const L = N.GENITIV.split('|'); const cnt = (f) => new Set(fs.readFileSync(path.join(here, '../src/data', f), 'utf8').split('\n').map((l) => l.split('\t')[0].toLowerCase()));
  const v = cnt('gnd-vornamen.txt'); const s = cnt('gnd-nachnamen.txt'); const F = new Set(N.FIRST.split('|'));
  check('Liste GENITIV: genau die 12 geprüften Formen', L.join(' ') === 'adas ayas colins dags joes kays laras leos maras oles rudis tinas', L.join(' '));
  check('  keine steht in den amtlichen Listen, die Grundform ist ein Vorname', L.every((x) => !v.has(x) && !s.has(x) && F.has(x.slice(0, -1)) && v.has(x.slice(0, -1))));
  check('  „Andreas“, „Lukas“, „Lias“, „Peters“, „Emils“ fehlen', !['andreas', 'lukas', 'lias', 'peters', 'emils', 'jonas'].some((x) => L.includes(x))); }

// ---------- 2. Fälle ----------
out.push('', '## Fälle', '');
// [Text, bestätigte Namen, rückbaufähig, Modus „Person A“]
const S = ['Sturm'];
const CASES = [
  ['Frau Wiebke Sturm kam. Sturm bleibt. Wiebke auch.', S, 'Frau Vorname A Nachname A kam. Nachname B bleibt. Nachname C auch.', 'Frau Person A kam. Person B bleibt. Person C auch.'],
  ['Wiebke Sturms Heft', S, null, null],
  ['Hans-Peter Sturm', S, 'Vorname A Nachname A', 'Person A'], ['WIEBKE STURM kam.', S, 'Vorname A Nachname A kam.', 'Person A kam.'],
  ['Emma Frühling, Emma Sonntag', ['Frühling'], 'Vorname A Nachname A, Vorname B Sonntag', 'Person A, Person B Sonntag'],
  ['Frau Wiebke Sturm kam.', ['Wiebke Sturm'], 'Frau Vorname A Nachname A kam.', 'Frau Person A kam.'],
  ['Mara fehlt. Maras Mutter rief an.', [], 'Vorname A fehlt. Vorname As Mutter rief an.', 'Person A fehlt. Person As Mutter rief an.'],
  ['Mara Koch fehlt. Maras neue Lehrerin kam.', [], 'Vorname A Nachname A fehlt. Vorname As neue Lehrerin kam.', 'Person A fehlt. Person As neue Lehrerin kam.'],
  // getrennt
  ['Wiebke Sturm fehlt. Frau Sturm rief an.', S, 'Vorname A Nachname A fehlt. Frau Nachname B rief an.', 'Person A fehlt. Frau Person B rief an.'],
  ['Frau Wiebke Sturm und Herr Sturm. Sturm kam.', S, 'Frau Vorname A Nachname A und Herr Nachname B. Nachname B kam.', 'Frau Person A und Herr Person B. Person B kam.'],
  ['Wiebke Sturm fehlt. Familie Sturm weiß es.', S, 'Vorname A Nachname A fehlt. Familie Nachname B weiß es.', 'Person A fehlt. Familie Person B weiß es.'],
  ['Wiebke Sturm und Jan Sturm fehlen. Sturm kommt.', S, 'Vorname A Nachname A und Vorname B Nachname B fehlen. Nachname C kommt.', 'Person A und Person B fehlen. Person C kommt.'],
  ['Wiebke Sturm und Wiebke Koch fehlen. Wiebke kommt.', S, 'Vorname A Nachname A und Vorname B Nachname B fehlen. Vorname C kommt.', 'Person A und Person B fehlen. Person C kommt.'],
  // Guardian-Funde: einzelne Namen, neben denen etwas gegen die Zuordnung spricht
  ['Wiebke Sturm fehlt.\nWiebke K. und Wiebke B. kommen.\nSturm, Susi fehlt auch.', S, 'Vorname A Nachname A fehlt.\nVorname B K. und Vorname B B. kommen.\nNachname C, Susi fehlt auch.', 'Person A fehlt.\nPerson B K. und Person B B. kommen.\nPerson C, Susi fehlt auch.'],
  ['Jan Sturm fehlt heute. Jan Hammer-Koch kam. Sturm ist krank.', S, 'Vorname A Nachname A fehlt heute. Vorname B Hammer-Koch kam. Nachname C ist krank.', 'Person A fehlt heute. Person B Hammer-Koch kam. Person C ist krank.'],
  ['Wiebke Sturm fehlt. Sturm, Zorabell', S, 'Vorname A Nachname A fehlt. Nachname B, Zorabell', 'Person A fehlt. Person B, Zorabell'],
  ['Wiebke Sturm fehlt. Wiebke (Quorl) kam.', S, 'Vorname A Nachname A fehlt. Vorname B (Quorl) kam.', 'Person A fehlt. Person B (Quorl) kam.'],
  ['Wiebke Sturm fehlt. Ihr Vater heißt Sturm.', S, 'Vorname A Nachname A fehlt. Ihr Vater heißt Nachname B.', 'Person A fehlt. Ihr Vater heißt Person B.'],
  ['Wiebke Sturm fehlt. Eltern: Sturm', S, 'Vorname A Nachname A fehlt. Eltern: Nachname B', 'Person A fehlt. Eltern: Person B'],
  ['Frau Wiebke Sturm fehlt. Herr und Frau Sturm kamen.', S, 'Frau Vorname A Nachname A fehlt. Herr und Frau Nachname B kamen.', 'Frau Person A fehlt. Herr und Frau Person B kamen.'],
  ['Wiebke Sturm fehlt. Der alte Sturm kam.', S, 'Vorname A Nachname A fehlt. Der alte Nachname B kam.', 'Person A fehlt. Der alte Person B kam.'],
  ['Herr Jan Sturm kam. Herr Dr. Sturm auch.', S, 'Herr Vorname A Nachname A kam. Herr Dr. Nachname B auch.', 'Herr Person A kam. Herr Dr. Person B auch.'], ['Herr Dr. Jan Sturm kam. Herr Sturm auch.', S, 'Herr Dr. Vorname A Nachname A kam. Herr Nachname B auch.', 'Herr Dr. Person A kam. Herr Person B auch.'],
  ['Wiebke Sturm und Wiebke kamen.', S, 'Vorname A Nachname A und Vorname B kamen.', 'Person A und Person B kamen.'],
  ['Mara Koch und Mara K. fehlen. Maras Mutter kam.', [], null, null],
  // Guardian-Funde aus Lauf 2: Einzeln stehende Namen gehören nie zum vollen Namen, „Maras“ nie zu einer möglichen anderen Mara
  ['Frau Emma Sturm kam. Ihre Mutter, Frau Sturm, auch.', S, 'Frau Vorname A Nachname A kam. Ihre Mutter, Frau Nachname B, auch.', 'Frau Person A kam. Ihre Mutter, Frau Person B, auch.'],
  ['Emma Sturm fehlt. Ihr Bruder ist Sturm.', S, 'Vorname A Nachname A fehlt. Ihr Bruder ist Nachname B.', 'Person A fehlt. Ihr Bruder ist Person B.'],
  ['Emma Sturm fehlt. Gespräch mit Sturm senior.', S, 'Vorname A Nachname A fehlt. Gespräch mit Nachname B senior.', 'Person A fehlt. Gespräch mit Person B senior.'],
  ['Emma Sturm fehlt. Sturm sen. rief an.', S, 'Vorname A Nachname A fehlt. Nachname B sen. rief an.', 'Person A fehlt. Person B sen. rief an.'],
  ['Emma Sturm sitzt neben Emma aus der 4b.', S, 'Vorname A Nachname A sitzt neben Vorname B aus der 4b.', 'Person A sitzt neben Person B aus der 4b.'],
  ['Wiebke Koch fehlt. Wiebke kommt. Wiebke Sturm auch.', S, 'Vorname A Nachname A fehlt. Vorname B kommt. Vorname C Nachname C auch.', 'Person A fehlt. Person B kommt. Person C auch.'],
  ['Maras Freundin Mara kam.', [], null, null],
  ['Frau Mara unterrichtet Mathe. Maras Mutter rief an.', [], null, null],
  ['Herr Leo unterrichtet 3a. Leos Mutter rief an.', [], null, null],
  ['Mara fehlt. Maras Mutter rief an. Mara kommt morgen.', [], 'Vorname A fehlt. Vorname As Mutter rief an. Vorname A kommt morgen.', 'Person A fehlt. Person As Mutter rief an. Person A kommt morgen.'],
  ['Mara fehlt. Maras Cousine Mara kam auch.', [], null, null],
  ['Maras Freundin kam. Sie heißt Mara.', [], null, null],
  ['Maras Freundin kam. Das ist Mara.', [], null, null],
  ['Mara aus der 4b fehlt. Maras Mutter kam.', [], null, null],
  ['Mara, 4b, fehlt. Maras Mutter kam.', [], null, null],
  ['Eine andere Mara kam. Maras Mutter auch.', [], null, null],
  ['Mara\nMaras Mutter kam.', [], null, null],
  ['Lehrerin Mara kam. Maras Mutter auch.', [], null, null],
  ['Mara K. fehlt. Maras Mutter kam.', [], null, null],
  ['Mara fehlt usw. Maras Mutter kam.', [], null, null],
  ['Kurz, Wiebke Quorl, Wiebke Sturm, Mara', ['Kurz', 'Quorl', 'Sturm'], null, null], ['Wiebke Kurz, Emma Sturm, Mara fehlen.', ['Kurz', 'Sturm'], 'Vorname A Nachname A, Vorname B Nachname B, Vorname C fehlen.', 'Person A, Person B, Person C fehlen.'],
  ['Jan Sturm fehlt. Jan Sturm senior kam.', S, null, null], ['Quorl Emma Sturm Zorabell', S, null, null], ['Mara und Mara Koch fehlen. Maras Mutter kam.', [], null, null],
  ['Frau Kim Sturm und Herr Kim Sturm.', S, null, null], ['Quorl, Mara Sturm, Leo', ['Quorl', 'Sturm'], null, null],
  ['Maras fehlt. Mara kommt.', [], null, null], ['Mara kam. Frau Maras auch.', [], null, null], ['Heute hat Maras Geburtstag. Mara nicht.', [], null, null],
  ['Mara kam. Quirine Maras Mutter auch.', [], null, null], ['Emil fehlt. Emils Mutter kam.', [], null, null], ['Andrea fehlt. Andreas Mutter kam.', [], null, null], ['Lia fehlt. Lias Mutter kam.', [], null, null], ['Peter fehlt. Peters Mutter kam.', [], null, null],
  ['Susi Sturm kam.', ['Susi', 'Sturm'], null, null], ['Wiebke Marie Sturm kam.', S, null, null], ['Sturm, Wiebke', S, null, null], ['Frau Wiebke\nSturm kam.', S, null, null], ['Wiebke  Sturm', S, null, null], ['Lenas Sturm', S, null, null],
];
for (const on of [true, false]) for (const [t, man, rev, per] of CASES) for (const [mode, want] of [['reversible', rev], ['person', per]]) {
  const got = [txt(t), one(t)].map((u) => run(neu, u, { on, mode, man }).text); const old = [txt(t), one(t)].map((u) => run(alt, u, { on, mode, man }).text);
  check(`„${t.replace('\n', '⏎')}“ ${mode === 'person' ? '(Person A)' : '(rückbaufähig)'}: ${want === null ? 'wie 3.5.0' : `„${want}“`} (${sw(on)})`, got.every((g, i) => g === (want === null ? old[i] : want)), `${got.join(' / ')} | 3.5.0 ${old[0]}`.replaceAll('\n', '⏎'));
}
{ const t = txt('Wiebke Sturm kam. Sturm auch.'); const a = run(neu, t, { man: S }); const w = a.r.hits[0]; const b = run(neu, t, { man: S, ov: { [w.key]: false } }); 
  check('„Wiebke“ ausgeschaltet: bleibt stehen, sonst ändert sich nichts', b.text === 'Wiebke Nachname A kam. Nachname B auch.', b.text);
  const c = run(neu, t, { man: S, merges: { 'S|wiebke': 'M|sturm' }, mode: 'person' }); check('von Hand zusammengeführt: eine Person', c.text === 'Person A kam. Person A auch.' && c.r.persons.size === 1, c.text);
  for (const on of [true, false]) { const q = txt('Mara fehlt.\nMaras Mutter rief an.'); const [x, y] = [alt, neu].map((v) => run(v, q, { on, mode: 'name' })); check(`„Maras Mutter“ im Modus [NAME] wie 3.5.0 (${sw(on)})`, x.text === y.text && x.text === '[NAME] fehlt.\n[NAME] Mutter rief an.', y.text); }
const z = run(neu, txt('Wiebke Sturm kam.'), { man: S }); check('Zählung: 1 Person statt 2, die Liste behält 2 Zeilen mit demselben Buchstaben', z.r.persons.size === 1 && z.r.entities.size === 2 && [...z.r.entities.values()].every((e) => e.label === 'Person A')); }

// ---------- 3. Zufallstexte ----------
out.push('', '## Zufallstexte mit bekannten Personen', '');
{
  let z = 36; const rnd = (n) => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); }; const pick = (a) => a[rnd(a.length)];
  const G = [['Wiebke', 'w'], ['Jan', 'm'], ['Emma', 'w'], ['Hans-Peter', 'm'], ['Kai', 'm'], ['Mara', 'w'], ['Lena', 'w'], ['Leo', 'm']]; const SN = ['Sturm', 'Hammer', 'Koch', 'Winter', 'Kurz', 'Maras', 'Quorl'];
  // [Text, wahre Person oder null]; einzeln stehende Namen sind nie sicher die Person mit dem vollen Namen
  const mention = () => { const [g, s] = pick(G); const n = pick(SN); return pick([[`${g} ${n}`, g + n], [`${s === 'w' ? 'Frau' : 'Herr'} ${g} ${n}`, g + n], [`Frau ${n}`, 'F' + n], [`Herr ${n}`, 'H' + n], [`Herrn Dr. ${n}`, 'H' + n], [`Familie ${n}`, 'Fam' + n], [n, 'allein ' + n], [g, 'allein ' + g], [`${g}s Mutter`, null],
    [`${g} ${n}s Heft`, g + n], [`${n}, ${g}`, g + n], [`${g} ${n}`.toUpperCase(), g + n], [`Quirine ${n}`, 'Quirine' + n], [`${g} K.`, g + 'K.'], [`${g} (${n})`, g + n], [`${g} ${n}-Yildirim`, g + n + 'Y'], [`${n}, Susi`, 'Susi' + n], [`der alte ${n}`, 'alt' + n], [`Herr und Frau ${n}`, 'Eltern' + n], [`ihr Vater heißt ${n}`, 'Vater' + n], [`Eltern: ${n}`, 'Eltern' + n], [`${g[0]}. ${n}`, 'Initiale ' + n], [`Lehrer ${n}`, 'Lehrer ' + n], [`Ihre Mutter, Frau ${n},`, 'Mutter ' + n], [`${n} senior`, 'senior' + n], [`${g} aus der 4b`, '4b' + g]]); };
  const GAP = [' kam. ', ' und ', ' fehlt. ', ', ', '.\n', '\n', ' hat angerufen. Heute fehlt ', ' war da. Mit ', ' bei ', ' von ', ' '];
  const key = (h) => h.nameKey || h.entity; const N = 12000;
  const viaNew = (r, p, q) => { const k = (m) => r.hits.filter((h) => h.type === 'person' && h.on && h.s >= m[0] && h.e <= m[1]); const y = k(q); return k(p).some((h) => y.some((x) => key(x) === key(h) && /^N\|/.test(key(x)) && (x.nameKey || h.nameKey))); }; // auch wer in 3.5.0 schon den Buchstaben teilte, darf nicht auf einen neu zusammengefassten Namen fallen
  const diff = []; const share = []; const rb = []; const gen = []; let gens = 0; const cl = []; let clicks = 0; let named = 0; let fewer = 0; let rbs = 0;
  for (let i = 0; i < N; i++) {
    let t = ''; const M = []; for (let k = 0, n = 2 + rnd(6); k < n; k++) { const [m, id] = mention(); M.push([t.length, t.length + m.length, id, m]); t += m + pick(GAP); }
    const u = i % 3 ? txt(t) : one(t); const man = SN.filter(() => rnd(3) > 0); if (!rnd(5)) man.push('Wiebke Sturm'); if (!rnd(6)) man.push('Emma');
    const o = { on: i % 2 === 0, mode: i % 4 === 3 ? 'person' : 'reversible', man, ov: {} }; let a = run(alt, u, o); if (a.r.hits.length && !rnd(3)) { o.ov[pick(a.r.hits).key] = rnd(2) === 0; a = run(alt, u, o); }
    const b = run(neu, u, o); if (same(a) !== same(b)) diff.push(t); if (b.r.hits.some((h) => h.nameKey)) named++; if (b.r.persons.size < a.r.entities.size) fewer++;
    if (Object.keys(o.ov).length) { // Klick in der Oberfläche schaltet nur um, ohne neu zu rechnen: muss dasselbe ergeben
      const click = (v) => { const c = run(v, u, { ...o, ov: {} }).r; for (const h of c.hits) if (h.key in o.ov) h.on = o.ov[h.key]; const reps = v.d.replacementsByUnit(c, u); return [u.map((x, k) => v.d.applyReplacements(x.text, reps[k])).join('\n'), o.mode === 'reversible' ? JSON.stringify([v.rev.buildRestoreKey(c, { version: 'x', kind: 'txt' }).platzhalter, ...['Sturm', 'Wiebke', 'Emma Sturm', 'Koch'].map(v.d.makeGenericReplacer(c, {}))]) : ''].join('|'); };
      const full = (v, x) => [x.text, o.mode === 'reversible' ? JSON.stringify([v.rev.buildRestoreKey(x.r, { version: 'x', kind: 'txt' }).platzhalter, ...['Sturm', 'Wiebke', 'Emma Sturm', 'Koch'].map(v.d.makeGenericReplacer(x.r, {}))]) : ''].join('|');
      clicks++; if (click(alt) === full(alt, a) && click(neu) !== full(neu, b)) cl.push(t); }
    const of = (r, m) => new Set(r.hits.filter((h) => h.type === 'person' && h.on && h.s >= m[0] && h.e <= m[1]).map(key)); // nur Treffer innerhalb der Nennung
    const meet = (r, p, q) => { const y = of(r, q); return [...of(r, p)].some((x) => y.has(x)); };
    for (let p = 0; p < M.length; p++) for (let q = p + 1; q < M.length; q++) if (!(q === p + 1 && t.slice(M[p][1], M[q][0]) === ' ') /* „Lena“ + „Sturm, Wiebke“ ohne Satzzeichen liest sich als „Lena Sturm, Wiebke“ */ && M[p][2] && M[q][2] && M[p][2] !== M[q][2] && meet(b.r, M[p], M[q]) && ((!meet(a.r, M[p], M[q]) && ![M[p][2], M[q][2]].some((x) => /^allein /.test(x))) || viaNew(b.r, M[p], M[q]))) share.push(JSON.stringify([t, man, b.text]));
    if (o.mode === 'reversible' && b.r.hits.some((h) => h.nameKey)) { // Link-Hinweise u. Ä.: Was 3.5.0 exakt zurückbaut, baut auch 3.6.0 exakt zurück
      const g = [[alt, a], [neu, b]].map(([v, x]) => { const f = v.d.makeGenericReplacer(x.r, {}); const p = v.rst.parseKeyFile(JSON.stringify(v.rev.buildRestoreKey(x.r, { version: 'x', kind: 'txt' }))); return (w) => { const c = f(w); if (!p.ok) return [c, c]; return [c, v.d.applyReplacements(c, v.rst.planRestore([{ text: c }], p.key).repsPerUnit[0])]; }; });
      for (const w of [...new Set(b.r.hits.filter((h) => h.type === 'person').map((h) => b.r.fullText.slice(h.s, h.e)))].map((x) => 'Liste ' + x)) { gens++; const [c0, r0] = g[0](w); const [c1, r1] = g[1](w); if ((r0 === w && r1 !== w) || (c0 !== w) !== (c1 !== w)) gen.push(JSON.stringify([w, c0, c1, t, man, o.ov])); }
      for (const y of b.r.hits.filter((h) => h.nameRole === 'Nachname' && h.namePair && h.on)) { // „Foto Emma Sturm“ = Emma Sturm im Text; „Foto Sturm“ und „Foto Emma“ = nicht
        const x = b.r.hits.find((h) => h.e === y.s - 1 && h.namePair); if (!x || !x.on || x.suffix || y.suffix) continue; const T = (h) => b.r.fullText.slice(h.s, h.e); const L = b.r.persons.get(y.nameKey).letter; const [f, v, n] = [`${T(x)} ${T(y)}`, T(x), T(y)].map((w) => g[1](w)[0]);
        if (f !== `${x.label} ${y.label}` || new RegExp(` ${L}\\d*$`).test(v) || new RegExp(` ${L}\\d*$`).test(n)) gen.push(JSON.stringify(['voller Name', f, v, n, t, man]));
      }
    }
    if (o.mode === 'reversible' && b.r.hits.some((h) => h.on)) for (const v of [neu, alt]) { rbs++; const x = back(v, b); if (!x || !x.clean || x.text !== u.map((y) => y.text).join('\n')) rb.push(JSON.stringify([t, man, o, v === neu ? '3.6.0' : '3.5.0', b.text, x])); }
  }
  check(`${N} Texte: Treffer, Schalter und Gruppen wie 3.5.0`, !diff.length, diff.slice(0, 3).join(' | '));
  check(`  in keinem bekommen zwei bekannte Personen neu denselben Buchstaben (${named} Texte anders benannt, ${fewer} mit weniger Personen)`, !share.length && named > 1000, share.length + ': ' + share.slice(0, 6).join(' | '));
  check(`  ${gens} Texte außerhalb des Dokumenttexts („Liste Sturm“): ersetzt wie 3.5.0, und was 3.5.0 exakt zurückbaut, baut auch 3.6.0 exakt zurück`, !gen.length && gens > 1000, `${gen.length}: ${gen.slice(0, 3).join(' | ')}`);
  check(`  ${clicks}-mal eine Stelle umgeschaltet: Ausgabe, Schlüssel und Hinweise gleich, ob neu gerechnet wird oder nicht`, !cl.length && clicks > 1000, `${cl.length}: ${cl.slice(0, 3).join(' | ')}`);
  check(`  ${rbs} Rückbauten (3.6.0 und 3.5.0) genau wie das Original, ohne Auffälligkeit`, !rb.length, rb.slice(0, 3).join(' | '));
}

// ---------- 4. Bildbeschreibungen, Dateiangaben ----------
out.push('', '## Texte außerhalb des Dokumenttextes', '');
{
  const bad = []; let n = 0;
  for (const [name, u] of docs) for (const mode of ['reversible', 'person', 'name']) { const [a, b] = [alt, neu].map((v) => { const r = run(v, u, { mode }).r; return { r, g: v.d.makeGenericReplacer(r, { web: true }) }; });
    for (const x of [...u.map((y) => y.text), ...[...a.r.entities.values()].flatMap((e) => [...e.forms.keys()].flatMap((f) => [f, f + 's', f + '2', 'Bild von ' + f]))]) { n++; if (a.g(x) !== b.g(x)) bad.push(name); } }
  check(`${n} Texte: wie 3.5.0`, !bad.length, bad.slice(0, 5).join(', '));
  const r = run(neu, txt('Wiebke Sturm und Jan Sturm fehlen. Sturm kommt.'), { man: S }).r; const g = neu.d.makeGenericReplacer(r, {});
  check('„Bild von Jan Sturm“: beide Platzhalter von Jan', g('Bild von Jan Sturm') === 'Bild von Vorname B Nachname B', g('Bild von Jan Sturm')); check('„Bild von Jan“ und „Bild von Frau Sturm“ ohne Jan Sturm', g('Bild von Jan') === 'Bild von Vorname D' || g('Bild von Jan') === 'Bild von Vorname E', g('Bild von Jan')); check('„Sturm“ allein: der Buchstabe der allein stehenden Stelle', g('Sturm') === 'Nachname C', g('Sturm'));
}

// ---------- 5. Oberfläche ----------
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
async function anon(file, on, mode, html) {
  const ext = file.split('.').pop(); const x = await open(file, on, mode, html);
  if (await x.page.isVisible('#col-ok').catch(() => false)) await x.page.click('#col-ok');
  await x.page.evaluate(() => window.__anon.addManual('Sturm')); await x.page.waitForTimeout(200); const sum = await x.page.textContent('#summary');
  await ackAll(x.page); const lead = await x.page.textContent('#save-lead'); const d = dir(); let key = null;
  if (mode === 'reversible') { const k = await saveKey(x.page); key = path.join(d, k.suggestedFilename()); await k.saveAs(key); }
  const { dl } = await exportWithAck(x.page, ext); const f = path.join(d, dl.suggestedFilename()); await dl.saveAs(f);
  await x.ctx.close();
  return { file: f, key, sum, lead };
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

const LINES = ['Frau Wiebke Sturm kam.', 'Sturm bleibt. Wiebke auch.', 'Mara fehlt. Maras Mutter rief an.'];
const textOf = async (b, kind) => { if (kind === 'txt') return plain(b).trim().split('\n'); const z = await JSZip.loadAsync(b); const x = await z.file(kind === 'docx' ? 'word/document.xml' : 'xl/worksheets/sheet1.xml').async('string'); return [...x.matchAll(kind === 'docx' ? /<w:p[ >].*?<\/w:p>/gs : /<c [^>]*>.*?<\/c>/gs)].map((m) => m[0].replace(/<[^>]+>/g, '')).filter(Boolean); };
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'; const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
async function make(kind) {
  if (kind === 'txt') return LINES.join('\n') + '\n';
  const z = new JSZip(); const rels = (t) => `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${REL}/officeDocument" Target="${t}"/></Relationships>`;
  const types = (p, c) => `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${p.map((x, i) => `<Override PartName="${x}" ContentType="${c[i]}"/>`).join('')}</Types>`;
  const F = kind === 'docx' ? { // „Wiebke“ fett und „Sturm“ in einem eigenen Textlauf
    '[Content_Types].xml': types(['/word/document.xml'], ['application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml']), '_rels/.rels': rels('word/document.xml'),
    'word/document.xml': `<w:document xmlns:w="${W}"><w:body><w:p><w:r><w:t xml:space="preserve">Frau </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>Wiebke</w:t></w:r><w:r><w:t xml:space="preserve"> </w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>Sturm</w:t></w:r><w:r><w:t xml:space="preserve"> kam.</w:t></w:r></w:p>${LINES.slice(1).map((l) => `<w:p><w:r><w:t>${l}</w:t></w:r></w:p>`).join('')}</w:body></w:document>`,
  } : {
    '[Content_Types].xml': types(['/xl/workbook.xml', '/xl/worksheets/sheet1.xml'], ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml']), '_rels/.rels': rels('xl/workbook.xml'),
    'xl/workbook.xml': `<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets><sheet name="Liste" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${MAIN}"><sheetData>${LINES.map((l, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>${l}</t></is></c></row>`).join('')}</sheetData></worksheet>`,
  };
  for (const [n, c] of Object.entries(F)) z.file(n, X + c);
  return z.generateAsync({ type: 'nodebuffer' });
}
const WANT = { reversible: ['Frau Vorname A Nachname A kam.', 'Nachname B bleibt. Nachname C auch.', 'Vorname D fehlt. Vorname Ds Mutter rief an.'], person: ['Frau Person A kam.', 'Person B bleibt. Person C auch.', 'Person D fehlt. Person Ds Mutter rief an.'] };
const cases = [];
for (const on of [true, false]) for (const kind of ['txt', 'docx', 'xlsx']) {
  cases.push(async (chk) => {
    const src = write('text.' + kind, await make(kind));
    const p = await anon(src, on, 'person'); const pt = await textOf(fs.readFileSync(p.file), kind);
    chk(`${kind}, „Person A“ (${sw(on)}): Ausgabe`, pt.join('|') === WANT.person.join('|'), pt.join('|')); chk('  Zählung 4 Personen', p.sum.startsWith('4 Personen') && p.lead.startsWith('4 Personen sind ersetzt'), `${p.sum} | ${p.lead}`);
    const a = await anon(src, on, 'reversible'); const at = await textOf(fs.readFileSync(a.file), kind); chk(`${kind}, rückbaufähig (${sw(on)}): Ausgabe`, at.join('|') === WANT.reversible.join('|'), at.join('|'));
    for (const [v, h] of [['3.6.0', HTML], ['3.5.0', OLD_HTML]]) { const t = await textOf(await rebuilt(a.file, a.key, h), kind); chk(`  Rückbau in ${v} genau wie das Original`, t.join('|') === LINES.join('|'), t.join('|')); }
    const o = await anon(src, on, 'reversible', OLD_HTML); const t = await rebuilt(o.file, o.key); const t2 = await rebuilt(o.file, o.key, OLD_HTML);
    chk('  Datei und Schlüssel aus 3.5.0: Rückbau in 3.6.0 genau wie das Original', (await textOf(t, kind)).join('|') === LINES.join('|') && (await textOf(t2, kind)).join('|') === LINES.join('|'));
  });
}
for (const on of [true, false]) cases.push(async (chk) => { // Guardian-Fälle: Link-Hinweise in Word, eine Stelle ausgeschaltet
  const z = await JSZip.loadAsync(await make('docx')); const link = (t) => `<w:p><w:hyperlink w:anchor="x" w:tooltip="${t}"><w:r><w:t>Zur Liste</w:t></w:r></w:hyperlink></w:p>`; const TIPS = ['Liste Sturm', 'Foto Wiebke Sturm', 'Foto Wiebke', 'Frau Sturm'];
  z.file('word/document.xml', `${X}<w:document xmlns:w="${W}"><w:body><w:p><w:r><w:t>Frau Wiebke Sturm fehlt.</w:t></w:r></w:p><w:p><w:r><w:t>Im Sturm fiel ein Baum um.</w:t></w:r></w:p>${TIPS.map(link).join('')}</w:body></w:document>`);
  const src = write('hinweise.docx', await z.generateAsync({ type: 'nodebuffer' })); const tips = async (b) => [...(await (await JSZip.loadAsync(b)).file('word/document.xml').async('string')).matchAll(/w:tooltip="([^"]*)"/g)].map((m) => m[1]).join('|');
  const x = await open(src, on, 'reversible'); await x.page.evaluate(() => window.__anon.addManual('Sturm')); await x.page.waitForTimeout(200);
  await x.page.evaluate(() => { const a = window.__anon.app; const h = a.result.hits.filter((y) => a.result.fullText.slice(y.s, y.e) === 'Sturm')[1]; document.querySelector(`#docview mark[data-h="${h.id}"]`).click(); }); await x.page.waitForTimeout(200);
  const off = await x.page.evaluate(() => window.__anon.app.result.hits.map((h) => h.on).join()); await ackAll(x.page); const d = dir(); const k = await saveKey(x.page); const key = path.join(d, k.suggestedFilename()); await k.saveAs(key); const { dl } = await exportWithAck(x.page, 'docx'); const f = path.join(d, dl.suggestedFilename()); await dl.saveAs(f); await x.ctx.close();
  const t = await tips(fs.readFileSync(f)); chk(`Word-Link-Hinweise (${sw(on)}): voller Name wie im Text, einzelner Name eigener Buchstabe`, off === 'true,true,false' && t === 'Liste Nachname B|Foto Vorname A Nachname A|Foto Vorname C|Frau Nachname B', off + ' ' + t);
  for (const [v, h] of [['3.6.0', HTML], ['3.5.0', OLD_HTML]]) { const q = await rebuilt(f, key, h); chk(`  Rückbau in ${v}: Hinweise und Text exakt`, (await tips(q)) === TIPS.join('|') && (await textOf(q, 'docx')).slice(0, 2).join('|') === 'Frau Wiebke Sturm fehlt.|Im Sturm fiel ein Baum um.', await tips(q)); }
});
for (const on of [true, false]) cases.push(async (chk) => {
  const x = await open(write('liste.txt', await make('txt')), on, 'person'); await x.page.evaluate(() => window.__anon.addManual('Sturm')); await x.page.waitForTimeout(200);
  if (await x.page.isHidden('#entities')) await x.page.click('#tgl-entities');
  const rows = () => x.page.$$eval('#entities > .entity', (l) => l.map((e) => e.querySelector('.ename').innerText.replace(/\s+/g, ' ').trim())); const r = await rows();
  chk(`Liste (${sw(on)}): eigene Zeilen, gleicher Buchstabe`, ['Wiebke Person A, C', 'Sturm Person A, B', 'Mara Person D', 'Maras Person D'].every((t) => r.includes(t)) && r.length === 4, r.join(', '));
  await x.page.uncheck('#entities input[aria-label="Wiebke an/aus"]'); await x.page.waitForTimeout(200);
  const st = await x.page.evaluate(() => window.__anon.app.result.hits.filter((h) => h.type === 'person').map((h) => window.__anon.app.result.fullText.slice(h.s, h.e) + ':' + h.on).join());
  chk('  „Wiebke“ ausschalten lässt „Sturm“ an', st === 'Wiebke:false,Sturm:true,Sturm:true,Wiebke:false,Mara:true,Maras:true', st); await x.ctx.close();
});
{
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < cases.length) { const k = i++; res[k] = []; try { await cases[k]((...a) => res[k].push(a)); } catch (e) { res[k].push([`Ablauf ${k + 1} ohne Abbruch`, false, e.message.split('\n')[0]]); } } }));
  for (const l of res) for (const a of l) check(...a);
}
await browser.close();
check('0 Anfragen nach außen', !requests.length, requests.slice(0, 3).join(', '));
check('keine Fehler auf der Seite', !errors.length, errors.slice(0, 3).join(' | '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'BENENNUNG-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
