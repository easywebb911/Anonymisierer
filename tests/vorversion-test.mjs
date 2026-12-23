// Vergleich mit Version 2.14.0 (seit 2.15.0; vorher gegen 2.13.1): Jedes Wort, das 2.14.0 ersetzt, ist auch jetzt ersetzt. Jedes Wort, das 2.14.0 in der
// Sammelfrage zeigt, steht auch jetzt dort oder ist ersetzt; keine Zahl der Stellen wird kleiner. Einrichtungen, Fragen und
// Einrichtungs-Hinweise gleich, neue Treffer nur durch die Zusatzliste. Länge der Sammelfrage vorher und jetzt, neue Wörter.
// Rückbau in beide Richtungen, Format der Schlüsseldatei. Texte: tests/testtexte.mjs, dazu Korpus 3, 4 und 5 einzeln.
// „Unsichere Treffer“ an und aus, „Person A“ und rückbaufähig.
// Aufruf: node tests/vorversion-test.mjs <Ordner src von 2.14.0>   (Ergebnis: tests/VORVERSION-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { fold } from '../src/core/fold.js';
import { testDocs } from './testtexte.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OLD = process.argv[2];
if (!OLD) { console.error('Aufruf: node tests/vorversion-test.mjs <Ordner src von 2.14.0>'); process.exit(2); }
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), rev: await m('core/reversible.js'), restore: await m('core/restore.js') }; };
const alt = await load(OLD);
const neu = await load(path.resolve(here, '../src'));
const b64 = fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8');
const dict = neu.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(b64, 'base64'))));
const known = (w, f) => neu.rw.isKnown(dict, w, f);
const out = ['# Vergleich mit 2.14.0 (Version 2.15.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const uniq = (a) => [...new Set(a)].slice(0, 20).join('; ');

const corpus = async (n) => Object.entries((await import(`./korpus${n}/korpus${n}-quelle.mjs`)).SECTIONS).map(([sec, t]) => [`korpus${n}/${sec}`, t.replace(/[⟦⟧]/g, '').split('\n').map((text) => ({ text }))]);
const docs = await testDocs();
const k3 = await corpus(3);
const k4 = await corpus(4);
const k5 = await corpus(5);
const all = [...docs, ...k3, ...k4, ...k5];
const run = (v, units, on, mode) => { const st = v.d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; return v.d.analyze(units, st); };

function compare(list, title, want) {
  const weaker = []; const lost = []; const other = []; const rows = []; const newRep = new Map(); const newAsk = new Map();
  const inc = (m, w) => m.set(w, (m.get(w) || 0) + 1);
  for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
    let r0 = 0; let r1 = 0; let q0 = 0; let q1 = 0;
    for (const [name, units] of list) {
      const a = run(alt, units, on, mode); const n = run(neu, units, on, mode);
      const cover = (r) => { const hs = r.hits.filter((h) => h.on); return (tk) => hs.find((h) => h.s < tk.e && h.e > tk.s); };
      const ca = cover(a); const cn = cover(n);
      const repNow = new Set();
      for (const tk of neu.d.tokenize(a.fullText)) {
        if (!tk.word) continue;
        const x = ca(tk); const y = cn(tk);
        if (x) r0++;
        if (y) { r1++; repNow.add(fold(tk.t)); }
        if (x && !y) weaker.push(`${name}: ${tk.t}`);
        if (!x && y) { if (y.origin !== 'gnd') other.push(`${name}: ${tk.t} neu, nicht durch die Zusatzliste`); if (on && mode === 'person') inc(newRep, tk.t); }
      }
      const sig = (r) => JSON.stringify([r.hits.filter((h) => h.origin !== 'gnd').map((h) => [h.s, h.e, h.type, h.on, h.cert]), r.orgWeak.map((w) => [w.unit, w.s, w.e])]);
      if (sig(a) !== sig(n)) other.push(`${name}: andere Treffer, Einrichtungen oder Hinweise`);
      const la = alt.rw.restWords(units, a, [], known); const ln = neu.rw.restWords(units, n, [], known);
      q0 += la.length; q1 += ln.length;
      const kn = new Map(ln.map((w) => [w.key, w.count])); const ka = new Set(la.map((w) => w.key));
      for (const w of la) if (!repNow.has(w.key) && !(kn.get(w.key) >= w.count)) lost.push(`${name}: ${w.word}`);
      if (on && mode === 'person') for (const w of ln) if (!ka.has(w.key)) inc(newAsk, w.word);
    }
    rows.push(`| ${on ? 'an' : 'aus'} | ${mode} | ${r0} | ${r1} | ${q0} | ${q1} |`);
  }
  const fmt = (m) => [...m].map(([w, c]) => `${w} ${c}`).join(', ') || '–';
  out.push(`## ${title}`, '', '| „Unsichere Treffer“ | Modus | ersetzte Wörter 2.14.0 | jetzt | Sammelfrage 2.14.0 (Wörter) | jetzt |', '|---|---|---|---|---|---|', ...rows, '', `Neu ersetzt (an, „Person A“): ${fmt(newRep)}`, '', `Neu in der Sammelfrage (Zahl = Texte): ${fmt(newAsk)}`, '');
  check(`${title}: jedes Wort, das 2.14.0 ersetzt, ist ersetzt`, !weaker.length, uniq(weaker));
  check(`${title}: kein Wort der Sammelfrage geht verloren`, !lost.length, uniq(lost));
  check(`${title}: Einrichtungen, Fragen, Hinweise und übrige Treffer gleich`, !other.length, uniq(other));
  // erlaubte Unterschiede einzeln (Version 2.15.0): Wort und Zahl; alles andere Wort für Wort gleich
  if (want) check(`${title}: neu ersetzt nur ${want[0]}; neu in der Sammelfrage nur ${want[1]}`, fmt(newRep) === want[0] && fmt(newAsk) === want[1], `${fmt(newRep)} / ${fmt(newAsk)}`);
}
compare(docs, `Alle bisherigen Testtexte (${docs.length} Durchgänge)`, ['Ben 1, Hilde 3', 'Reuter 1']);
compare(k3, 'Korpus 3', ['–', 'Hummel 1, Storch 1, Lechner 1']);
compare(k4, 'Korpus 4', ['–', '–']);
compare(k5, 'Korpus 5');

out.push('', '## Rückbau (rückbaufähig)', '');
const text = (units) => units.map((u) => u.text);
const fmtBad = [];
for (const on of [true, false]) for (const [a, b, name] of [[neu, neu, 'jetzt → jetzt'], [alt, neu, '2.14.0 → jetzt'], [neu, alt, 'jetzt → 2.14.0']]) {
  const bad = [];
  for (const [sec, units] of all) {
    const orig = text(units);
    const r = run(a, units, on, a.rev.MODE_REVERSIBLE);
    const reps = a.d.replacementsByUnit(r, units);
    const anon = orig.map((t, i) => a.d.applyReplacements(t, reps[i]));
    const obj = a.rev.buildRestoreKey(r, { version: 'Test', kind: 'txt' });
    if (a !== b) { const o2 = b.rev.buildRestoreKey(run(b, units, on, b.rev.MODE_REVERSIBLE), { version: 'Test', kind: 'txt' }); if (`${obj.formatVersion}:${Object.keys(obj)}` !== `${o2.formatVersion}:${Object.keys(o2)}`) fmtBad.push(sec); }
    const parsed = b.restore.parseKeyFile(JSON.stringify(obj));
    if (!parsed.ok) { if (anon.join('\n') !== orig.join('\n')) bad.push(`${sec}: ${parsed.error}`); continue; }
    const plan = b.restore.planRestore(anon.map((t) => ({ text: t })), parsed.key);
    // Ein Treffer über den Zeilenumbruch steht ganz in der ersten Zeile; der Umbruch dahinter entfällt (wie beim Speichern)
    const eaten = new Set(r.hits.filter((h) => h.on && h.unit2 !== undefined && h.unit2 !== h.unit).map((h) => h.unit2));
    const back = anon.map((t, i) => (i && !eaten.has(i) ? '\n' : '') + b.d.applyReplacements(t, plan.repsPerUnit[i])).join('');
    if (back.replace(/\r\n/g, '\n') !== orig.join('\n')) bad.push(sec);
  }
  check(`${name}: ${all.length} Texte exakt wie das Original („Unsichere Treffer“ ${on ? 'an' : 'aus'})`, !bad.length, uniq(bad));
}
check('Format der Schlüsseldatei unverändert (je Text dieselben Felder wie 2.14.0)', !fmtBad.length, uniq(fmtBad));

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'VORVERSION-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
