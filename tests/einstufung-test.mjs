// Vergleich mit Version 2.13.0 (seit 2.13.1): Jedes Wort, das die Zusatzliste in 2.13.0 ersetzt und jetzt nicht mehr, steht in
// GND_ASK (Sammelfrage), ist „weglassen“ oder fällt unter Regel C1 (Abkürzung), C2 (Straße) oder C3 (Herkunftswort). Sonst ist
// nichts anders: keine neuen Treffer, keine anderen Einrichtungen, gleiche Fragen. Dazu die Länge der Sammelfrage vorher und jetzt.
// Texte: tests/testtexte.mjs; „Unsichere Treffer“ an und aus, „Person A“ und rückbaufähig. Rückbau von Korpus 3 und zurück
// (2.13.0 → jetzt und umgekehrt).
// Aufruf: node tests/einstufung-test.mjs <Ordner src von 2.13.0>   (Ergebnis: tests/EINSTUFUNG-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { fold } from '../src/core/fold.js';
import { testDocs } from './testtexte.mjs';
import { SECTIONS } from './korpus3/korpus3-quelle.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OLD = process.argv[2];
if (!OLD) { console.error('Aufruf: node tests/einstufung-test.mjs <Ordner src von 2.13.0>'); process.exit(2); }
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), names: await m('generated/names.js'), rw: await m('core/restwoerter.js'), rev: await m('core/reversible.js'), restore: await m('core/restore.js') }; };
const alt = await load(OLD);
const neu = await load(path.resolve(here, '../src'));
const b64 = fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8');
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(b64, 'base64'))));
const out = ['# Vergleich mit 2.13.0 und Länge der Sammelfrage (Version 2.13.1)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };

const set = (s) => new Set(s.split('|'));
const auto = set(neu.names.GND_FIRST + '|' + neu.names.GND_LAST);
const ask = set(neu.names.GND_ASK);
const her = set(neu.names.GND_HERKUNFT);
// seit 2.13.2: Straßenwort groß geschrieben oder „str“, Herkunftswort nie im Genitiv
const STREET = /^[ \u00a0](?:str|STR|(?:Stra(?:ß|ss)e|Str|Weg|Platz|Gasse|Allee|Ring|Damm|Ufer|Chaussee|Steig|Pfad))(?![\p{L}\p{N}])/u;
// Einstufung eines weggefallenen Treffers (h aus 2.13.0), unabhängig vom Code des Schritts bestimmt
function why(h, full) {
  const w = full.slice(h.s, h.e);
  const k = h.comps[0].key;
  if (ask.has(k)) return 'Sammelfrage';
  if (!auto.has(k)) return 'weglassen';
  if ([...w].length <= 4 && w === w.toUpperCase()) return 'C1 Abkürzung';
  const rest = full.slice(h.e);
  if (STREET.test(rest)) return 'C2 Straße';
  if (her.has(k) && !h.suffix && /^[ \u00a0]\p{Lu}/u.test(rest)) return 'C3 Herkunftswort';
  return null;
}
const docs = await testDocs();
const k3 = Object.entries(SECTIONS).map(([sec, t]) => [`korpus3/${sec}`, t.replace(/[⟦⟧]/g, '').split('\n').map((text) => ({ text }))]);
const known = (w, f) => neu.rw.isKnown(dict, w, f);
// Version 2.15.0 (häufige Namen zurückholen): genau diese Wörter sind zusätzlich ersetzt
const NEU_215 = new Set(['korpus2/konferenz|Ben', 'fixtures-spaltenwahl/g-p1.csv|Hilde', 'fixtures-spaltenwahl/g-p1.csv (als Zeilen)|Hilde', 'fixtures-spaltenwahl/g-p5.csv (als Zeilen)|Hilde']);
function compare(list, title) {
  const gone = new Map(); const bad = []; const rows = []; const newWords = new Map(); const lost = [];
  for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
    let n0 = 0; let n1 = 0; let r0 = 0; let r1 = 0;
    for (const [name, units] of list) {
      const run = (v) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; return v.d.analyze(units, st); };
      const a = run(alt); const n = run(neu);
      const sig = (h) => `${h.s}:${h.e}:${h.type}:${h.on}:${h.cert}:${h.origin}`;
      const other = (r) => r.hits.filter((h) => h.origin !== 'gnd').map(sig).join();
      if (other(a) !== other(n)) bad.push(`${name}: andere Treffer als die der Zusatzliste verschieden`);
      const ag = a.hits.filter((h) => h.origin === 'gnd'); const ng = n.hits.filter((h) => h.origin === 'gnd');
      n0 += ag.length; n1 += ng.length;
      const has = new Set(ng.map(sig)); const had = new Set(ag.map(sig));
      for (const h of ng) if (!had.has(sig(h)) && !(NEU_215.has(`${name}|${n.fullText.slice(h.s, h.e)}`))) bad.push(`${name}: neu ersetzt „${n.fullText.slice(h.s, h.e)}“`);
      for (const h of ag) {
        if (has.has(sig(h))) continue;
        const w = a.fullText.slice(h.s, h.e); const y = why(h, a.fullText);
        if (!y) bad.push(`${name}: „${w}“ fehlt ohne Grund`);
        if (on && mode === 'person') { const key = `${w} (${y})`; gone.set(key, (gone.get(key) || 0) + 1); }
      }
      // Sammelfrage (gleiche Wortliste)
      const la = alt.rw.restWords(units, a, [], known); const ln = neu.rw.restWords(units, n, [], known);
      r0 += la.length; r1 += ln.length;
      const ka = new Set(la.map((w) => w.key)); const kn = new Set(ln.map((w) => w.key));
      for (const w of la) if (!kn.has(w.key)) lost.push(`${name}: ${w.word}`);
      for (const w of ln) if (!ka.has(w.key)) {
        if (on && mode === 'person') newWords.set(w.word, (newWords.get(w.word) || 0) + 1);
        const stem = w.key.replace(/s$/, '');
        if (!ask.has(w.key) && !ask.has(stem) && !ag.some((h) => fold(a.fullText.slice(h.s, h.e)) === w.key)) bad.push(`${name}: „${w.word}“ neu in der Sammelfrage, nicht in GND_ASK`);
      }
    }
    rows.push(`| ${on ? 'an' : 'aus'} | ${mode} | ${n0} | ${n1} | ${r0} | ${r1} |`);
  }
  const fmt = (m) => [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([w, c]) => `${w} ${c}`).join(', ') || '–';
  out.push(`## ${title}`, '', '| „Unsichere Treffer“ | Modus | Treffer der Zusatzliste 2.13.0 | jetzt | Sammelfrage 2.13.0 (Wörter) | jetzt |', '|---|---|---|---|---|---|', ...rows, '',
    `Nicht mehr ersetzt (an, „Person A“), mit Einstufung: ${fmt(gone)}`, '', `Neu in der Sammelfrage (Zahl = Texte): ${fmt(newWords)}`, '');
  check(`${title}: jeder Unterschied begründet`, !bad.length, [...new Set(bad)].slice(0, 20).join('; '));
  check(`${title}: kein Wort fällt aus der Sammelfrage`, !lost.length, [...new Set(lost)].join(', '));
}
compare(docs, `Alle Testtexte (${docs.length} Durchgänge)`);
compare(k3.filter(([n]) => /\/g\d/.test(n)), 'Korpus 3, Abschnitte g1 bis g10');
compare(k3.filter(([n]) => !/\/(?:g\d|liste|notiz)/.test(n)), 'Korpus 3, Abschnitte advent bis elternabend');
compare(k3.filter(([n]) => /\/(?:liste|notiz)/.test(n)), 'Korpus 3, Abschnitte liste und notiz');

// Rückbau: a anonymisiert und schreibt den Schlüssel, b baut zurück
out.push('', '## Rückbau (rückbaufähig)', '');
const fmtBad = [];
const keyFields = (v, units, on) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = v.rev.MODE_REVERSIBLE; const o = v.rev.buildRestoreKey(v.d.analyze(units, st), { version: 'Test', kind: 'txt' }); return `${o.formatVersion}:${Object.keys(o).join()}`; };
for (const on of [true, false]) for (const [sec, units] of [...k3, ...docs]) if (keyFields(alt, units, on) !== keyFields(neu, units, on)) fmtBad.push(sec);
for (const on of [true, false]) for (const [a, b, name] of [[neu, neu, 'jetzt → jetzt'], [alt, neu, '2.13.0 → jetzt'], [neu, alt, 'jetzt → 2.13.0']]) {
  const bad = [];
  for (const [sec, units] of [...k3, ...docs]) {
    const orig = units.map((u) => u.text);
    const st = a.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = a.rev.MODE_REVERSIBLE;
    const r = a.d.analyze(units, st);
    const reps = a.d.replacementsByUnit(r, units);
    const anon = orig.map((t, i) => a.d.applyReplacements(t, reps[i]));
    const obj = a.rev.buildRestoreKey(r, { version: 'Test', kind: 'txt' });
    const parsed = b.restore.parseKeyFile(JSON.stringify(obj));
    if (!parsed.ok) { if (anon.join('\n') !== orig.join('\n')) bad.push(`${sec}: ${parsed.error}`); continue; }
    const plan = b.restore.planRestore(anon.map((text) => ({ text })), parsed.key);
    // Ein Treffer über den Zeilenumbruch steht ganz in der ersten Zeile; der Umbruch dahinter entfällt (wie beim Speichern)
    const eaten = new Set(r.hits.filter((h) => h.on && h.unit2 !== undefined && h.unit2 !== h.unit).map((h) => h.unit2));
    const back = anon.map((t, i) => (i && !eaten.has(i) ? '\n' : '') + b.d.applyReplacements(t, plan.repsPerUnit[i])).join('');
    if (back.replace(/\r\n/g, '\n') !== orig.join('\n')) bad.push(sec); // Windows-Umbruch im Treffer selbst

  }
  check(`${name}: ${k3.length + docs.length} Texte exakt wie das Original („Unsichere Treffer“ ${on ? 'an' : 'aus'})`, !bad.length, bad.slice(0, 5).join(', '));
}
check('Format der Schlüsseldatei unverändert (je Text dieselben Felder wie 2.13.0)', !fmtBad.length, fmtBad.join(', '));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'EINSTUFUNG-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
