// EINMALIGER Abruf der Zusatzliste Namen (Version 2.13.0) bei der Deutschen Nationalbibliothek (GND, CC0 1.0).
// NICHT Teil von „npm run build“: Der Build liest nur die eingecheckten Dateien und holt nichts aus dem Netz.
// Aufruf: node build/fetch-gnd.mjs <Ordner für Rohantworten> [--nur-verdichten]
//   Rohantworten (nachnamen.csv, vornamen.csv) werden NICHT eingecheckt. --nur-verdichten liest sie, ohne neu abzurufen.
// Ergebnis: src/data/gnd-nachnamen.txt, src/data/gnd-vornamen.txt (Name<TAB>Anzahl, sortiert), src/data/GND-QUELLE.md
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = process.argv[2] && path.resolve(process.argv[2]);
if (!raw || raw.startsWith(root + path.sep)) { console.error('Aufruf: node build/fetch-gnd.mjs <Ordner außerhalb des Projekts> [--nur-verdichten]'); process.exit(2); }
const ENDPOINT = 'https://sparql.dnb.de/api/gnd';
const query = (field, min) => `PREFIX gndo: <https://d-nb.info/standards/elementset/gnd#>
SELECT ?s (COUNT(*) AS ?c) WHERE { ?p gndo:preferredNameEntityForThePerson ?e . ?e gndo:${field} ?s } GROUP BY ?s HAVING (COUNT(*) >= ${min})`;
const QUERIES = { nachnamen: query('surname', 20), vornamen: query('forename', 3) };
const MIN = 20;

fs.mkdirSync(raw, { recursive: true });
if (!process.argv.includes('--nur-verdichten')) {
  for (const [name, q] of Object.entries(QUERIES)) {
    // curl, weil es die Proxy-Einstellungen der Umgebung beachtet
    execFileSync('curl', ['-sS', '--fail', '-m', '900', '-G', ENDPOINT, '-H', 'Accept: text/csv', '--data-urlencode', 'query=' + q, '-o', path.join(raw, name + '.csv')], { stdio: 'inherit' });
  }
  fs.writeFileSync(path.join(raw, 'datum.txt'), new Date().toISOString().slice(0, 10));
}

// CSV lesen (RFC 4180): [[s, c], …] ohne Kopfzeile
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  if (q) throw new Error('CSV: Anführungszeichen nicht geschlossen');
  const head = rows.shift();
  if (!head || head.length !== 2 || head[0].replace(/^\uFEFF/, '') !== 's' || head[1] !== 'c') throw new Error('CSV: unerwartete Kopfzeile ' + JSON.stringify(head));
  for (const r of rows) if (r.length !== 2 || !/^\d+$/.test(r[1])) throw new Error('CSV: unerwartete Zeile ' + JSON.stringify(r));
  return rows.map(([s, c]) => [s, Number(c)]);
}
const keep = (s) => /^\p{Lu}[\p{L}\p{M}'’-]+$/u.test(s) && /^[A-Za-zÀ-ɏḀ-ỿ'’-]+$/.test(s) && [...s].length >= 3;
const stats = {};
const files = {};
for (const name of Object.keys(QUERIES)) {
  const rows = parseCsv(fs.readFileSync(path.join(raw, name + '.csv'), 'utf8'));
  const sum = new Map();
  for (const [s0, c] of rows) {
    let s = s0.normalize('NFC').trim();
    // Vornamen: nur das erste Wort (hintere Wörter sind oft Vatersnamen)
    if (name === 'vornamen') s = s.split(/\s+/)[0].replace(/,+$/, '');
    if (s) sum.set(s, (sum.get(s) || 0) + c);
  }
  const min = [...sum].filter(([, c]) => c >= MIN);
  const out = min.filter(([s]) => keep(s)).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const text = out.map(([s, c]) => `${s}\t${c}\n`).join('');
  files[name] = crypto.createHash('sha256').update(text).digest('hex');
  fs.writeFileSync(path.join(root, `src/data/gnd-${name}.txt`), text);
  stats[name] = { antwort: rows.length, ab20: min.length, behalten: out.length };
}
const datum = fs.readFileSync(path.join(raw, 'datum.txt'), 'utf8').trim();
fs.writeFileSync(path.join(root, 'src/data/GND-QUELLE.md'), `# Quelle der Zusatzliste Namen (gnd-nachnamen.txt, gnd-vornamen.txt)

- **Quelle:** Gemeinsame Normdatei (GND) der Deutschen Nationalbibliothek, SPARQL-Dienst, Fundstelle: https://sparql.dnb.de/
- **Lizenz:** CC0 1.0
- **Abrufdatum:** ${datum} (einmaliger Abruf mit \`build/fetch-gnd.mjs\`; der normale Build holt nichts aus dem Netz)
- **Aufruf:** GET ${ENDPOINT} mit Parameter \`query\` und Header \`Accept: text/csv\`

| Datei | Zeilen der Antwort | ab ${MIN}, vor dem Zeichen-Filter | Zeilen der Datei | sha256 |
|---|---|---|---|---|
${Object.keys(QUERIES).map((n) => `| gnd-${n}.txt | ${stats[n].antwort} | ${stats[n].ab20} | ${stats[n].behalten} | \`${files[n]}\` |`).join('\n')}

Verdichtet: Zeichenkette NFC, Leerraum außen weg. Nachnamen: ganze Zeichenkette. Vornamen: nur das erste Wort (Komma am Ende weg), Anzahlen je Wort addiert. Behalten: großer Anfangsbuchstabe, nur Buchstaben, Bindestrich und Apostroph, lateinische Schrift, mindestens 3 Zeichen, Anzahl mindestens ${MIN}. Je Zeile „Name<TAB>Anzahl“, sortiert.

## Abfrage Nachnamen

\`\`\`sparql
${QUERIES.nachnamen}
\`\`\`

## Abfrage Vornamen

\`\`\`sparql
${QUERIES.vornamen}
\`\`\`
`);
console.log(JSON.stringify(stats, null, 1));
