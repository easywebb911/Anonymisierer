// Gemeinsame Textsammlung (schwaecher-test, einstufung-test): jeder Abschnitt der Messkorpora 1 und 2 (einzeln) und jede .txt- und
// .csv-Datei unter tests/ (ohne out*, referenz), gelesen wie im Tool (readTxt, readCsv).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTxt, readCsv } from '../src/formats/text.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export async function testDocs() {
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
  return docs;
}
