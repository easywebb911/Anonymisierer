// Version 3.6.0 „Vorname und Nachname nebeneinander“ gegen 3.5.0
// 1. Nur die Platzhalter der Paare: alles Übrige genau wie 3.5.0 (Testtexte, drei Modi, „Unsichere Stellen“ an und aus)
// 2. Fälle alt/neu, darunter alles, was bewusst wie 3.5.0 bleibt
// 3. Zufallstexte: Buchstaben, Klicks, Schlüssel, Rückbau mit 3.6.0 und 3.5.0
// 4. Word/Excel: Alles, was nebenbei ersetzt wird, ist der Analyse vorher bekannt
// 5. Oberfläche: TXT, Word, Excel; Zählung, Liste, Schalter, Word-Links; Rückbau über Kreuz mit 3.5.0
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
import { build } from 'esbuild';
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
const out = ['# Vorname und Nachname nebeneinander (Version 3.6.0 gegen 3.5.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => `Unsichere Stellen ${on ? 'an' : 'aus'}`;
const txt = (t) => { const L = t.split('\n'); return L.map((text, i) => ({ text, follows: i > 0, joinNext: i + 1 < L.length, eol: '\n' })); };
const one = (t) => [{ text: t }];
function run(v, units, { on = true, mode = 'reversible', man = [], ov = {}, merges = {}, aus = false, outside } = {}) {
  const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; st.manualTerms = man; st.overrides = ov; st.merges = merges; if (aus) st.benennung = false;
  const r = v.d.analyze(units, st, outside ? { outside: v.d.outsideWords ? v.d.outsideWords(outside) : null } : {}); const reps = v.d.replacementsByUnit(r, units);
  return { r, parts: units.map((u, i) => v.d.applyReplacements(u.text, reps[i])), get text() { return this.parts.join('\n'); } };
}
const same = ({ r }) => JSON.stringify([r.hits.map((h) => [h.s, h.e, h.on, h.type, h.cert, h.entity, h.origEntity, h.suffix, h.key, h.origin, h.sachkontext, h.defaultOff]),
  [...r.entities.values()].map((e) => [e.key, e.display, e.count, [...e.forms]]), r.gndAsk.map((x) => [x.s, x.e]), r.orgWeak.map((w) => [w.unit, w.s, w.e])]);
// Rückbau eines Texts mit Schlüssel (über JSON, wie aus der Datei)
function back(v, x) { const p = v.rst.parseKeyFile(JSON.stringify((x.r.pairs ? neu : alt).rev.buildRestoreKey(x.r, { version: '3.6.0', kind: 'txt' }))); if (!p.ok) return null; const plan = v.rst.planRestore(x.parts.map((text) => ({ text })), p.key); return { text: x.parts.map((t, k) => v.d.applyReplacements(t, plan.repsPerUnit[k])).join('\n'), clean: !plan.needsConfirm }; }

// ---------- 1. Nur die Benennung ----------
// Der Kern des Nachweises: Jede Stelle außerhalb eines Paars hat genau den Platzhalter aus 3.5.0; der Buchstabe eines Paars steht sonst nirgends
const phs = (r) => r.hits.map((h) => (h.parts ? h.parts.map((p) => [p.s, p.e, p.text]) : h.label));
const letters = (h, r) => (h.parts ? h.parts.map((p) => p.text.match(/ ([A-Z]+)\d*$/)[1]) : [r.entities.get(h.entity).letter]);
function onlyPairs(a, b) {
  const pa = phs(a.r); const pb = phs(b.r);
  for (let i = 0; i < pb.length; i++) if (!b.r.hits[i].pair && JSON.stringify(pa[i]) !== JSON.stringify(pb[i])) return 'andere Stelle geändert';
  const own = new Map(); // Buchstabe -> Paar
  for (const g of b.r.pairs) { if (own.has(g.letter)) return 'zwei Paare auf einem Buchstaben'; own.set(g.letter, g); }
  for (const h of b.r.hits) if (h.type === 'person' && !h.pair && letters(h, b.r).some((l) => own.has(l))) return 'Buchstabe eines Paars auch an anderer Stelle';
  for (const g of b.r.pairs) for (const { x, y } of g.places) { // was 3.5.0 getrennt hat, kommt nicht zusammen: überall dieselben zwei Gruppen
    if (x.entity !== g.places[0].x.entity || y.entity !== g.places[0].y.entity) return 'Paar aus verschiedenen Personen';
    if (h2(b.r, x) !== h2(b.r, g.places[0].x) || h2(b.r, y) !== h2(b.r, g.places[0].y)) return 'Paar mit verschiedenen Namen';
  }
  return '';
}
const h2 = (r, h) => h.comps[0].key;

out.push('## Nur die Platzhalter der Paare', '');
const docs = await testDocs();
for (const n of [3, 4, 5]) for (const [sec, t] of Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS)) docs.push([`korpus${n}/${sec}`, txt(t.replace(/[⟦⟧]/g, ''))]);
docs.push(['alltag', txt(ALLTAG)], ['alltag-vornamen', txt(ALLTAG_VORNAMEN)]);
const own = [...NAMEN, ...FALLEN].map((t) => [t, txt(t)]);
for (const on of [true, false]) {
  const bad = []; const off = []; const wo = []; const plain = new Set(); const named = new Set(); const sent = new Set(); let n = 0;
  for (const [name, u] of [...docs, ...own]) {
    const base = run(alt, u, { on }); const ask = [...new Set(base.r.gndAsk.map((x) => base.r.fullText.slice(x.s, x.e)))];
    for (const mode of ['reversible', 'person', 'name']) for (const man of ask.length ? [[], ask] : [[]]) {
      n++; const a = run(alt, u, { on, mode, man }); const b = run(neu, u, { on, mode, man }); const c = run(neu, u, { on, mode, man, aus: true });
      if (same(a) !== same(b)) bad.push(name);
      const w = onlyPairs(a, b); if (w) wo.push(`${name}: ${w}`);
      if (a.text !== c.text || JSON.stringify(a.r.hits) !== JSON.stringify(c.r.hits)) off.push(name);
      if (a.text !== b.text) (docs.some((d) => d[1] === u) ? (man.length ? named : plain) : sent).add(name);
      if (mode === 'name' && a.text !== b.text) bad.push(name + ' [NAME]');
    }
  }
  check(`${docs.length} Texte und ${own.length} Sätze, ${n} Vergleiche (${sw(on)}): dieselben Treffer, Schalter, Fragen und Gruppen wie 3.5.0`, !bad.length, bad.slice(0, 5).join('; '));
  check(`  jede Stelle außerhalb eines Paars behält ihren Platzhalter, der Buchstabe eines Paars steht sonst nirgends (${sw(on)})`, !wo.length, wo.slice(0, 5).join('; '));
  check(`  ohne den neuen Schritt auch dieselbe Ausgabe und dieselben Trefferdaten (${sw(on)})`, !off.length, off.slice(0, 5).join('; '));
  check(`  Ausgabe anders (${sw(on)}): ohne Antworten in ${plain.size} Texten (erwartet 0), mit jedem Sammelfrage-Wort als „Name“ in ${named.size} (erwartet 1), dazu in ${sent.size} der Sätze (erwartet 4)`, plain.size === 0 && named.size === 1 && sent.size === 4, [...plain, ...named, ...sent].join('; '));
}

// ---------- 2. Fälle ----------
out.push('', '## Fälle', '');
// [Text, bestätigte Namen, rückbaufähig, Modus „Person A“]; null = genau wie 3.5.0
const S = ['Sturm'];
const CASES = [
  ['Frau Wiebke Sturm kam.', S, 'Frau Vorname A Nachname A kam.', 'Frau Person A kam.'],
  ['Wiebke Sturm kam. Wiebke Sturm ging.', S, 'Vorname A Nachname A kam. Vorname A Nachname A ging.', 'Person A kam. Person A ging.'],
  ['Hans-Peter Sturm', S, 'Vorname A Nachname A', 'Person A'],
  // Einzelne Namen behalten Platzhalter und Buchstaben aus 3.5.0
  ['Frau Wiebke Sturm kam. Sturm bleibt.', S, 'Frau Vorname A Nachname A kam. Name B bleibt.', 'Frau Person A kam. Person B bleibt.'],
  ['Emma Sturm fehlt. Ihre Mutter, Frau Sturm, rief an.', S, 'Vorname A Nachname A fehlt. Ihre Mutter, Frau Name B, rief an.', 'Person A fehlt. Ihre Mutter, Frau Person B, rief an.'],
  ['Emma Sturm sitzt neben Emma aus der 4b.', S, 'Vorname B Nachname B sitzt neben Vorname A aus der 4b.', 'Person B sitzt neben Person A aus der 4b.'],
  ['Emma Sturm fehlt. Emma und Sturm kommen.', S, 'Vorname C Nachname C fehlt. Vorname A und Name B kommen.', 'Person C fehlt. Person A und Person B kommen.'],
  ['Wiebke Koch fehlt. Wiebke Sturm auch.', S, 'Vorname A Nachname A fehlt. Vorname B Nachname B auch.', 'Person A fehlt. Person B auch.'],
  ['Emma Sturm und Jan Sturm fehlen.', S, 'Vorname A Nachname A und Vorname C Nachname C fehlen.', 'Person A und Person C fehlen.'],
  ['Emma Sturm fehlt. Gespräch mit Sturm senior.', S, 'Vorname A Nachname A fehlt. Gespräch mit Name B senior.', 'Person A fehlt. Gespräch mit Person B senior.'],
  ['Herr Dr. Jan Sturm kam. Herr Sturm auch.', S, 'Herr Dr. Vorname A Nachname A kam. Herr Name B auch.', 'Herr Dr. Person A kam. Herr Person B auch.'],
  ['Wiebke Sturm fehlt. Wiebke K. kommt.\nSturm, Susi fehlt auch.', S, 'Vorname C Nachname C fehlt. Vorname A K. kommt.\nName B, Susi fehlt auch.', 'Person C fehlt. Person A K. kommt.\nPerson B, Susi fehlt auch.'],
  ['Guten Tag, Emma Sturm fehlt.', S, 'Guten Tag, Vorname A Nachname A fehlt.', 'Guten Tag, Person A fehlt.'],
  ['Emma Kurz, Jan Sturm, Lena Quorl', ['Kurz', 'Sturm', 'Quorl'], 'Vorname A Nachname A, Vorname C Nachname C, Vorname E Nachname E', 'Person A, Person C, Person E'],
  // bleibt ganz wie 3.5.0
  ['Es fehlen Sturm, Jan Kurz, Mia', ['Sturm', 'Kurz'], null, null], ['Sturm,\nJan Kurz,\nMia', ['Sturm', 'Kurz'], null, null], ['Sturm; Jan Kurz; Mia', ['Sturm', 'Kurz'], null, null], ['Sturm / Jan Kurz / Mia', ['Sturm', 'Kurz'], null, null],
  ['Es fehlen Sturm, Jan Kurz fehlt auch.', ['Sturm', 'Kurz'], null, null], ['Quorl, Mara Sturm, Leo', ['Quorl', 'Sturm'], null, null], ['Kurz, Wiebke Quorl, Wiebke Sturm, Mara', ['Kurz', 'Quorl', 'Sturm'], null, null],
  ['Jan Sturm fehlt. Jan Sturm senior kam.', S, null, null], ['Frau Kim Sturm und Herr Kim Sturm.', S, null, null], ['Quorl Emma Sturm Zorabell', S, null, null], ['Emma Sturm fehlt. Emma Sturm Quorl kam.', S, null, null],
  ['Mara fehlt. Maras Mutter rief an.', [], null, null], ['Mara in der 4b fehlt. Maras Mutter aus der 3a rief an.', [], null, null], ['Sturm kam. Wiebke auch.', S, null, null],
  ['Frau Wiebke Sturm kam.', ['Wiebke Sturm'], null, null], ['Susi Sturm kam.', ['Susi', 'Sturm'], null, null], ['Wiebke Marie Sturm kam.', S, null, null], ['Sturm, Wiebke', S, null, null], ['Frau Wiebke\nSturm kam.', S, null, null], ['Wiebke  Sturm', S, null, null], ['Lenas Sturm', S, null, null], ['Wiebke Sturm2', S, null, null],
  ['Frau Lena Winter kam. Herr Winter auch.', [], null, null],
];
for (const on of [true, false]) for (const [t, man, rev, per] of CASES) for (const [mode, want] of [['reversible', rev], ['person', per], ['name', null]]) {
  const got = [txt(t), one(t)].map((u) => run(neu, u, { on, mode, man }).text); const old = [txt(t), one(t)].map((u) => run(alt, u, { on, mode, man }).text);
  check(`„${t.replaceAll('\n', '⏎')}“ (${{ reversible: 'rückbaufähig', person: 'Person A', name: '[NAME]' }[mode]}): ${want === null ? 'wie 3.5.0' : `„${want}“`} (${sw(on)})`, got.every((g, i) => g === (want === null ? old[i] : want)), `${got.join(' / ')} | 3.5.0 ${old[0]}`.replaceAll('\n', '⏎'));
}
for (const on of [true, false]) {
  const t = txt('Wiebke Sturms Heft'); for (const mode of ['reversible', 'person']) { const a = run(neu, t, { on, mode, man: S }); const b = run(alt, t, { on, mode, man: S }); check(`„Wiebke Sturms Heft“ wie 3.5.0 (${mode === 'person' ? 'Person A' : 'rückbaufähig'}, ${sw(on)})`, a.text === b.text, a.text + ' | ' + b.text); }
  const q = txt('Frau Wiebke Sturm kam.');
  for (const [w, outside] of [['Liste Sturm', ['Liste Sturm']], ['Foto Wiebke', ['Foto Wiebke']], ['Sturms Liste', ['Sturms Liste']], ['STURM', ['STURM']]]) for (const mode of ['reversible', 'person']) {
    const [x, y] = [alt, neu].map((v) => run(v, q, { on, man: S, mode, outside })); check(`Link-Hinweis „${w}“ vorhanden: Text und Hinweis wie 3.5.0 (${mode === 'person' ? 'Person A' : 'rückbaufähig'}, ${sw(on)})`, x.text === y.text && alt.d.makeGenericReplacer(x.r, {})(w) === neu.d.makeGenericReplacer(y.r, {})(w), y.text);
  }
  check(`Link-Hinweis „Sturmflut“ stört nicht (${sw(on)})`, run(neu, q, { on, man: S, outside: ['Sturmflut'] }).text === 'Frau Vorname A Nachname A kam.');
  const m = run(neu, txt('Wiebke Sturm kam. Sturm auch.'), { on, man: S, merges: { 'S|wiebke': 'M|sturm' } }); const m0 = run(alt, txt('Wiebke Sturm kam. Sturm auch.'), { on, man: S, merges: { 'S|wiebke': 'M|sturm' } }); check(`von Hand zusammengeführt: wie 3.5.0 (${sw(on)})`, m.text === m0.text, m.text);
  const c = run(neu, txt('Wiebke Sturm kam. Sturm auch.'), { on, man: S }); check(`Zählung: „Wiebke Sturm“ ist eine Person, „Sturm“ eine zweite (${sw(on)})`, neu.d.personCount(c.r) === 2 && neu.d.personCount(run(neu, q, { on, man: S }).r) === 1);
  const k = neu.rev.buildRestoreKey(c.r, { version: 'x', kind: 'txt' }); check(`Schlüssel: nur Platzhalter aus dem Text, Person A heißt „Wiebke Sturm“ (${sw(on)})`, k.platzhalter.map((p) => `${p.platzhalter}=${p.wert}:${p.anzahl}`).sort().join() === 'Nachname A=Sturm:1,Name B=Sturm:1,Vorname A=Wiebke:1' && k.personen.some((p) => p.person === 'A' && p.anzeige === 'Wiebke Sturm'), JSON.stringify(k.platzhalter));
}

// ---------- 3. Zufallstexte ----------
out.push('', '## Zufallstexte', '');
{
  let z = +(process.env.ANON_ZUFALL || 36); const rnd = (n) => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); }; const pick = (a) => a[rnd(a.length)];
  const G = [['Wiebke', 'w'], ['Jan', 'm'], ['Emma', 'w'], ['Hans-Peter', 'm'], ['Kai', 'm'], ['Mara', 'w'], ['Lena', 'w'], ['Leo', 'm']]; const SN = ['Sturm', 'Hammer', 'Koch', 'Winter', 'Kurz', 'Maras', 'Quorl'];
  const mention = () => { const [g, s] = pick(G); const n = pick(SN); return pick([`${g} ${n}`, `${g} ${n}`, `${s === 'w' ? 'Frau' : 'Herr'} ${g} ${n}`, `Frau ${n}`, `Herr ${n}`, `Herrn Dr. ${n}`, `Familie ${n}`, n, g, `${g}s Mutter`, `${g} ${n}s Heft`, `${n}, ${g}`, `${g} ${n}`.toUpperCase(), n.toUpperCase(), `Quirine ${n}`, `${g} K.`, `${g} (${n})`, `${g} ${n}-Yildirim`, `${n}, Susi`, `der alte ${n}`, `Herr und Frau ${n}`, `Eltern: ${n}`, `${g[0]}. ${n}`, `Ihre Mutter, Frau ${n},`, `${n} senior`, `${g} ${n} senior`, `${g} aus der 4b`, `im ${n}`, 'Nachname A', 'Person B', `${g}.${n}@schule.example`, `${n}2`]); };
  const GAP = [' kam. ', ' und ', ' fehlt. ', ', ', '; ', ' / ', '.\n', '\n', ',\n', ' hat angerufen. Heute fehlt ', ' war da. Mit ', ' bei ', ' von ', ' '];
  const N = 12000; const diff = []; const wo = []; const rb = []; const gen = []; const cl = []; const na = []; const cnt = []; let named = 0; let gens = 0; let clicks = 0; let rbs = 0; let fresh = 0;
  const W = ['Sturm', 'Wiebke', 'Emma Sturm', 'Koch', 'Foto Jan Hammer', 'KURZ', 'Quorls'];
  const keyText = (v, r) => JSON.stringify(v.rev.buildRestoreKey(r, { version: 'x', kind: 'txt' }));
  for (let i = 0; i < N; i++) {
    let t = ''; for (let k = 0, n = 1 + rnd(6); k < n; k++) t += mention() + pick(GAP);
    const u = i % 3 ? txt(t) : one(t); const man = SN.filter(() => rnd(3) > 0); if (!rnd(6)) man.push('Wiebke Sturm'); if (!rnd(6)) man.push('Emma');
    const o = { on: i % 2 === 0, mode: i % 4 === 3 ? 'person' : 'reversible', man, ov: {}, ...(rnd(3) ? {} : { outside: [pick(W), pick(W)] }) }; let a = run(alt, u, o); if (a.r.hits.length && !rnd(3)) { o.ov[pick(a.r.hits).key] = rnd(2) === 0; a = run(alt, u, o); }
    const b = run(neu, u, o); if (same(a) !== same(b)) diff.push(t); const w = onlyPairs(a, b); if (w) wo.push(w + ': ' + t);
    if (b.r.pairs.length) { named++; if (b.r.pairs.some((g) => ![...a.r.entities.values()].some((e) => e.letter === g.letter))) fresh++; }
    { const [x, y] = [alt, neu].map((v) => run(v, u, { ...o, mode: 'name' }).text); if (x !== y) na.push(t); }
    // Texte außerhalb des Dokumenttexts: Zeichen für Zeichen wie 3.5.0
    if (o.outside) { const [f, g] = [[alt, a], [neu, b]].map(([v, x]) => v.d.makeGenericReplacer(x.r, {})); for (const x of o.outside) { gens++; if (f(x) !== g(x)) gen.push(JSON.stringify([x, f(x), g(x), t, man])); } }
    if (Object.keys(o.ov).length) { // ein Klick schaltet nur um, ohne neu zu rechnen: muss dasselbe ergeben
      const c = run(neu, u, { ...o, ov: {} }).r; for (const h of c.hits) if (h.key in o.ov) h.on = o.ov[h.key]; const reps = neu.d.replacementsByUnit(c, u); const c0 = run(alt, u, { ...o, ov: {} }).r; for (const h of c0.hits) if (h.key in o.ov) h.on = o.ov[h.key];
      const full = (v, r, x) => x + (o.mode === 'reversible' ? keyText(v, r) : ''); const click = full(neu, c, u.map((x, k) => neu.d.applyReplacements(x.text, reps[k])).join('\n')); const reps0 = alt.d.replacementsByUnit(c0, u);
      clicks++; if (click !== full(neu, b.r, b.text) && full(alt, c0, u.map((x, k) => alt.d.applyReplacements(x.text, reps0[k])).join('\n')) === full(alt, a.r, a.text)) cl.push(t); }
    if (o.mode === 'reversible' && b.r.hits.some((h) => h.on)) {
      const [ka, kb] = [[alt, a], [neu, b]].map(([v, x]) => JSON.parse(keyText(v, x.r)).platzhalter); if (kb.some((p) => !p.anzahl) || kb.length < ka.length || (!b.r.pairs.length && JSON.stringify(ka) !== JSON.stringify(kb))) cnt.push(t);
      const want = u.map((y) => y.text).join('\n'); for (const [v, x] of [[neu, b], [alt, b], [neu, a]]) { rbs++; const e = back(v, x); if (!e || !e.clean || e.text !== want) rb.push(JSON.stringify([t, man, o, x.text, e])); }
    }
  }
  const r3 = (l) => `${l.length}: ${l.slice(0, 3).join(' | ')}`;
  check(`${N} Texte: Treffer, Schalter und Gruppen wie 3.5.0`, !diff.length, r3(diff));
  check(`  jede Stelle außerhalb eines Paars behält ihren Platzhalter aus 3.5.0, der Buchstabe eines Paars steht sonst nirgends (${named} Texte mit Paar, davon ${fresh} mit neuem Buchstaben)`, !wo.length && named > 1000 && fresh > 30, r3(wo));
  check('  Modus [NAME]: Ausgabe wie 3.5.0', !na.length, r3(na));
  check(`  ${gens} Texte außerhalb des Dokumenttexts („Sturm“): genau wie 3.5.0`, !gen.length && gens > 1000, r3(gen));
  check(`  ${clicks}-mal eine Stelle umgeschaltet: Ausgabe und Schlüssel gleich, ob neu gerechnet wird oder nicht`, !cl.length && clicks > 1000, r3(cl));
  check('  Schlüssel ohne Einträge mit Anzahl 0; ohne Paar genau wie 3.5.0', !cnt.length, r3(cnt));
  check(`  ${rbs} Rückbauten (3.6.0 mit 3.6.0, mit 3.5.0 und 3.5.0-Schlüssel in 3.6.0) genau wie das Original, ohne Meldung`, !rb.length, r3(rb));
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
// ---------- 4. Texte außerhalb des Dokumenttexts in allen Testdateien (Word und Excel) ----------
{
  const js = (await build({ stdin: { contents: ["export * from './formats/docx.js';", "export * from './formats/xlsx.js';", "export * from './formats/links.js';", "export { outsideWords } from './core/detect.js';"].join('\n'), resolveDir: path.join(here, '../src') }, bundle: true, format: 'iife', globalName: 'F', write: false, logLevel: 'silent', loader: { '.b64': 'text' } })).outputFiles[0].text;
  const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!/^out/.test(e.name)) walk(f); } else if (/\.(docx|xlsx)$/i.test(e.name)) files.push(f); } }; walk(here);
  const ctx = await browser.newContext(); const page = await ctx.newPage(); await page.addScriptTag({ content: js + ';window.F = F;' }); // leere Seite: index.html lässt keine fremden Skripte zu
  const miss = []; const broken = []; let n = 0; let read = 0;
  for (const f of files) {
    const res = await page.evaluate(async ([b64, docx]) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); let raw; try { raw = await (docx ? F.readDocx : F.readXlsx)(bytes); } catch (e) { return { err: e.message }; }
      const words = F.outsideWords(await F.collectSideTexts(raw)); const seen = []; const collect = (t) => { seen.push(t); return t; };
      await (docx ? F.writeDocx : F.writeXlsx)(bytes, raw.units.map(() => []), collect, { containsName: () => false });
      const miss = []; let n = 0; for (const t of [...seen, ...raw.units.map((u) => u.label || '')]) for (const w of F.outsideWords([t])) { n++; if (!words.has(w) && w !== 'benutzer') miss.push(w); } // „Benutzer“ setzt das Tool selbst in Pfade ein
      return { miss, n };
    }, [fs.readFileSync(f).toString('base64'), /docx$/i.test(f)]);
    if (res.err) { broken.push(path.basename(f)); continue; } read++; n += res.n; miss.push(...res.miss.map((w) => path.basename(f) + ': ' + w));
  }
  await ctx.close(); check(`${read} Word- und Excel-Dateien, ${n} Wörter, die beim Schreiben nebenbei ersetzt werden könnten: alle vorher bekannt (nicht lesbar: ${broken.length})`, !miss.length && read > 60 && n > 1000, `${miss.length}: ${miss.slice(0, 8).join('; ')} | ${broken.slice(0, 5)}`);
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

const LINES = ['Frau Wiebke Sturm kam.', 'Frau Sturm bleibt. Jan auch.', 'Mara fehlt. Maras Mutter rief an.'];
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
const WANT = { reversible: ['Frau Vorname A Nachname A kam.', 'Frau Name B bleibt. Vorname C auch.', 'Vorname D fehlt. Vorname E Mutter rief an.'], person: ['Frau Person A kam.', 'Frau Person B bleibt. Person C auch.', 'Person D fehlt. Person E Mutter rief an.'] };
const cases = [];
for (const on of [true, false]) for (const kind of ['txt', 'docx', 'xlsx']) {
  cases.push(async (chk) => {
    const src = write('text.' + kind, await make(kind));
    const p = await anon(src, on, 'person'); const pt = await textOf(fs.readFileSync(p.file), kind);
    chk(`${kind}, „Person A“ (${sw(on)}): Ausgabe`, pt.join('|') === WANT.person.join('|'), pt.join('|')); chk('  Zählung 5 Personen', p.sum.startsWith('5 Personen') && p.lead.startsWith('5 Personen sind ersetzt'), `${p.sum} | ${p.lead}`);
    const a = await anon(src, on, 'reversible'); const at = await textOf(fs.readFileSync(a.file), kind); chk(`${kind}, rückbaufähig (${sw(on)}): Ausgabe`, at.join('|') === WANT.reversible.join('|'), at.join('|'));
    for (const [v, h] of [['3.6.0', HTML], ['3.5.0', OLD_HTML]]) { const t = await textOf(await rebuilt(a.file, a.key, h), kind); chk(`  Rückbau in ${v} genau wie das Original`, t.join('|') === LINES.join('|'), t.join('|')); }
    const o = await anon(src, on, 'reversible', OLD_HTML); const t = await rebuilt(o.file, o.key); const t2 = await rebuilt(o.file, o.key, OLD_HTML);
    chk('  Datei und Schlüssel aus 3.5.0: Rückbau in 3.6.0 genau wie das Original', (await textOf(t, kind)).join('|') === LINES.join('|') && (await textOf(t2, kind)).join('|') === LINES.join('|'));
  });
}
// Word-Links: mit Webadresse als Ziel (steht mit Anzahl 0 im Schlüssel); Hinweise mit und ohne den Namen; Autor = derselbe Name
for (const on of [true, false]) for (const [name, tips, want] of [['ohne Namen im Hinweis', ['Zur Anmeldung'], 'Frau Vorname A Nachname A fehlt heute.'], ['mit „Liste Sturm“ im Hinweis', ['Liste Sturm', 'Foto Wiebke Sturm'], null]]) cases.push(async (chk) => {
  const z = await JSZip.loadAsync(await make('docx')); z.file('word/_rels/document.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${tips.map((_, i) => `<Relationship Id="l${i}" Type="${REL}/hyperlink" Target="https://www.lindenhof-beispiel.example/a${i}" TargetMode="External"/>`).join('')}</Relationships>`);
  z.file('word/document.xml', `${X}<w:document xmlns:w="${W}" xmlns:r="${REL}"><w:body><w:p><w:r><w:t>Frau Wiebke Sturm fehlt heute.</w:t></w:r></w:p>${tips.map((t, i) => `<w:p><w:hyperlink r:id="l${i}" w:tooltip="${t}"><w:r><w:t>hier</w:t></w:r></w:hyperlink></w:p>`).join('')}</w:body></w:document>`);
  const src = write('links.docx', await z.generateAsync({ type: 'nodebuffer' })); const read = async (f) => { const q = await JSZip.loadAsync(fs.readFileSync(f)); const s = await q.file('word/document.xml').async('string'); return { t: (await textOf(fs.readFileSync(f), 'docx'))[0], tips: [...s.matchAll(/w:tooltip="([^"]*)"/g)].map((m) => m[1]).join('|'), links: [...(await q.file('word/_rels/document.xml.rels').async('string')).matchAll(/Target="([^"]*)"/g)].map((m) => m[1]).join('|') }; };
  const a = await anon(src, on, 'reversible'); const o = await anon(src, on, 'reversible', OLD_HTML); const [x, y, s] = [await read(a.file), await read(o.file), await read(src)];
  chk(`Word-Link ${name} (${sw(on)}): ${want ? `„${want}“` : 'Text wie 3.5.0'}, Hinweis und Ziel wie 3.5.0`, x.t === (want || y.t) && x.tips === y.tips && x.links === y.links, `${x.t} | ${x.tips} | ${x.links}`);
  for (const [v, h] of [['3.6.0', HTML], ['3.5.0', OLD_HTML]]) {
    const p = await newPage(h); await p.page.click('#go-restore'); await p.page.setInputFiles('#rb-file', a.file); await p.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent); await p.page.setInputFiles('#rb-key', a.key); await p.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent); await p.page.click('#rb-btn-check'); await p.page.waitForTimeout(500);
    const text = await p.page.evaluate(() => document.body.innerText); await p.ctx.close(); chk(`  Rückbau in ${v}: keine Meldung`, !/falsche Schlüsseldatei|bitte ansehen/i.test(text), text.slice(0, 200));
    const f = write('zurueck.docx', await rebuilt(a.file, a.key, h)); const q = await read(f); chk(`  Rückbau in ${v}: Text, Hinweis und Ziel exakt`, JSON.stringify(q) === JSON.stringify(s), JSON.stringify(q));
  }
});
for (const on of [true, false]) cases.push(async (chk) => {
  const x = await open(write('liste.txt', await make('txt')), on, 'person'); await x.page.evaluate(() => window.__anon.addManual('Sturm')); await x.page.waitForTimeout(200);
  if (await x.page.isHidden('#entities')) await x.page.click('#tgl-entities');
  const rows = () => x.page.$$eval('#entities > .entity', (l) => l.map((e) => e.querySelector('.ename').innerText.replace(/\s+/g, ' ').trim())); const r = await rows();
  chk(`Liste (${sw(on)}): dieselben Zeilen wie 3.5.0, mit den Buchstaben aus dem Text`, r.join(', ') === 'Wiebke Person A, Sturm Person A, B, Jan Person C, Mara Person D, Maras Person E', r.join(', '));
  const title = await x.page.$$eval('#docview mark[data-h]', (l) => l.map((m) => m.title.split(' · ').slice(0, 2).join(' · '))); chk('  Hinweis an der Stelle nennt den vollen Namen', title[0] === 'wird ersetzt durch: Person A · Person: Wiebke Sturm' && title[1] === title[0] && title[2] === 'wird ersetzt durch: Person B · Person: Sturm', title.slice(0, 3).join(' | '));
  await x.page.uncheck('#entities input[aria-label="Wiebke an/aus"]'); await x.page.waitForTimeout(200);
  const st = await x.page.evaluate(() => window.__anon.app.result.hits.filter((h) => h.type === 'person').map((h) => window.__anon.app.result.fullText.slice(h.s, h.e) + ':' + h.on).join());
  chk('  „Wiebke“ ausschalten lässt „Sturm“ an', st === 'Wiebke:false,Sturm:true,Sturm:true,Jan:true,Mara:true,Maras:true', st);
  await ackAll(x.page); const { dl } = await exportWithAck(x.page, 'txt'); const f = path.join(dir(), 'aus.txt'); await dl.saveAs(f); const t = plain(fs.readFileSync(f)).split('\n')[0]; chk('  Ausgabe: „Frau Wiebke Person A kam.“', t.trim() === 'Frau Wiebke Person A kam.', t); await x.ctx.close();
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
