// „Nicht schwächer“ (Version 2.13.0): Jedes Wort, das src/core der Vorversion ersetzt (Treffer mit on), ist auch jetzt ersetzt.
// Texte: jeder Abschnitt beider Messkorpora (einzeln) und jede .txt- und .csv-Datei unter tests/ (ohne out*, referenz),
// gelesen wie im Tool (readTxt, readCsv). „Unsichere Treffer“ an und aus, Modus „Person A“ und rückbaufähig.
// Dazu: Einrichtungen (Stelle, Länge, an/aus) und Fragen genau wie in der Vorversion; häufigste Wörter des neuen Schritts.
// Aufruf: node tests/schwaecher-test.mjs <Ordner src der Vorversion>   (Ergebnis: tests/SCHWAECHER-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readTxt, readCsv } from '../src/formats/text.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const OLD_SRC = process.argv[2];
if (!OLD_SRC) { console.error('Aufruf: node tests/schwaecher-test.mjs <Ordner src der Vorversion>'); process.exit(2); }
const load = (src) => import(pathToFileURL(path.join(path.resolve(src), 'core/detect.js')).href);
const neu = await load(path.resolve(here, '../src'));
const alt = await load(OLD_SRC);

const docs = [];
for (const [k, f] of [['korpus', './korpus/korpus-quelle.mjs'], ['korpus2', './korpus2/korpus2-quelle.mjs']]) {
  for (const [sec, txt] of Object.entries((await import(f)).SECTIONS)) docs.push([`${k}/${sec}`, txt.replace(/[⟦⟧]/g, '').split('\n').map((text) => ({ text }))]);
}
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/^out/.test(e.name) && e.name !== 'referenz') walk(p); continue; }
    if (!/\.(txt|csv)$/i.test(e.name)) continue;
    const doc = (/\.csv$/i.test(e.name) ? readCsv : readTxt)(new Uint8Array(fs.readFileSync(p)));
    docs.push([path.relative(here, p), doc.units.map((u, i) => ({ text: u.text, ...(u.tcells ? { tcells: u.tcells } : {}), ...(doc.eols ? { joinNext: i + 1 < doc.units.length, eol: doc.eols[i] || '\n' } : {}) }))]);
    // CSV zusätzlich als reine Zeilen (ohne Tabellen-Regeln, wie eingefügter Text)
    if (/\.csv$/i.test(e.name)) docs.push([path.relative(here, p) + ' (als Zeilen)', readTxt(new Uint8Array(fs.readFileSync(p))).units.map((u) => ({ text: u.text }))]);
  }
})(here);

const out = ['# Nicht schwächer als die Vorversion', '', `${docs.length} Durchgänge (CSV-Dateien zweimal: als Tabelle und als reine Zeilen).`, '', '| „Unsichere Treffer“ | Modus | ersetzte Wörter vorher | schwächer | zusätzlich ersetzt | davon nicht durch die Zusatzliste | Einrichtungen anders | Fragen vorher → jetzt |', '|---|---|---|---|---|---|---|---|'];
const problems = [];
const added = new Map();
for (const on of [true, false]) for (const mode of ['person', 'reversible']) {
  let before = 0; let weaker = 0; let more = 0; let other = 0; let orgDiff = 0; let q0 = 0; let q1 = 0;
  for (const [name, units] of docs) {
    const run = (d) => { const st = d.defaultState(); st.settings.unsureOn = on; st.settings.mode = mode; return d.analyze(units, st); };
    const a = run(alt);
    const n = run(neu);
    const orgs = (r) => r.hits.filter((h) => h.type === 'org').map((h) => `${h.s}:${h.e}:${h.on}`).join();
    if (orgs(a) !== orgs(n)) { orgDiff++; problems.push(`${name}: Einrichtungen anders`); }
    // Hinweise „Hier könnte eine Einrichtung stehen“ (wie die Oberfläche: orgHintPlaces, freeSpans): keiner fällt weg, solange
    // noch ein Wort der Stelle im Klartext steht
    const hint = (r) => r.orgWeak.map((w) => ({ a: r.unitStarts[w.unit] + w.s, b: r.unitStarts[w.unit] + w.e, blocked: w.blocked })).filter((w) => !r.hits.some((h) => h.on && h.s < w.b && h.e > w.a && (!w.blocked || h.type === 'org')));
    const hn = hint(n);
    for (const w of hint(a)) {
      if (hn.some((x) => x.a === w.a && x.b === w.b)) continue;
      if (neu.tokenize(n.fullText.slice(w.a, w.b), w.a).some((tk) => tk.word && !n.hits.some((h) => h.on && h.s < tk.e && h.e > tk.s))) problems.push(`${name}: Hinweis auf mögliche Einrichtung fehlt: ${n.fullText.slice(w.a, w.b)}`);
    }
    const qs = (r) => [...r.entities.values()].filter((en) => en.hits.some((x) => x.type === 'person' && x.cert === 'unsicher')).length;
    const qa = qs(a); const qn = qs(n);
    q0 += qa; q1 += qn;
    if (qn > qa) problems.push(`${name}: mehr Fragen (${qa} → ${qn})`);
    const cover = (r) => { const hs = r.hits.filter((h) => h.on).sort((x, y) => x.s - y.s); return (tk) => hs.find((h) => h.s < tk.e && h.e > tk.s); };
    const ca = cover(a); const cn = cover(n);
    for (const tk of neu.tokenize(a.fullText)) {
      if (!tk.word) continue;
      const x = ca(tk); const y = cn(tk);
      if (x) { before++; if (!y) { weaker++; problems.push(`${name}: „${tk.t}“ nicht mehr ersetzt`); } } else if (y) {
        more++;
        if (y.origin !== 'gnd') { other++; problems.push(`${name}: „${tk.t}“ zusätzlich, aber nicht durch die Zusatzliste`); }
        if (on && mode === 'person') added.set(tk.t, (added.get(tk.t) || 0) + 1);
      }
    }
  }
  out.push(`| ${on ? 'an' : 'aus'} | ${mode} | ${before} | ${weaker} | ${more} | ${other} | ${orgDiff} | ${q0} → ${q1} |`);
}
const top = [...added].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
out.push('', `Zusätzlich ersetzt (an, „Person A“): ${top.length} verschiedene Wörter. Alle, häufigste zuerst: ${top.map(([w, c]) => `${w} ${c}`).join(', ')}`, '');
for (const p of problems) out.push(`- **FEHLER**: ${p}`);
out.push(`**Ergebnis: ${problems.length ? 'NICHT bestanden' : 'bestanden'}** (${problems.length ? 0 : docs.length * 4}/${docs.length * 4})`);
fs.writeFileSync(path.join(here, 'SCHWAECHER-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(problems.length ? 1 : 0);
