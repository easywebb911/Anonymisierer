// Tempo: alle Testläufe gleichzeitig (npm run test:all) oder nur einzelne (npm run test:quick -- <Namen>).
// 1) Alte index.html-Versionen für die Vergleiche aus der Git-Geschichte holen (tests/out-alt/, nicht im Repo; nur lokal,
//    kein Netz) und ihre Prüfsumme prüfen.
// 2) Testdateien EINMAL vorher erzeugen (make-traeger, make-anzeige, make-spalten); während der Läufe erzeugt kein Lauf
//    sie neu (ANON_FIXTURES_FERTIG=1).
// 3) Läufe gleichzeitig starten (so viele wie Rechenkerne; --jobs N), je Lauf eigenes Protokoll (tests/out-logs/<Name>.log),
//    „bestanden/gesamt“ und Dauer sammeln. Endet mit Fehler, wenn ein Lauf scheitert.
// 4) test:all schreibt tests/STAND.md (Version, sha256 der index.html, je Lauf bestanden/gesamt und Dauer, Gesamtdauer).
// Aufruf: node tests/run-all.mjs [--jobs N] [--quick name1 name2 …]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const ALT = path.join(here, 'out-alt');
const LOGS = path.join(here, 'out-logs');
const args = process.argv.slice(2);
let jobs = os.cpus().length;
const ji = args.indexOf('--jobs');
if (ji >= 0) jobs = Math.max(1, Number(args[ji + 1]) || 1);
const quick = args.includes('--quick') ? args.slice(args.indexOf('--quick') + 1).filter((a) => !a.startsWith('--')) : null;

// Alte Versionen: Name -> [Commit, sha256-Anfang der index.html]
const OLD = {
  '2.3.0': ['53cf64905a5e43ce0dbe64a856789148929dcaa6', '03d8c27ceb9230f6'],
  '2.3.1': ['176f15d92a4f1d0ef7c22f08913f4642f985e09c', 'df1f14af7f74ddfc'],
  '2.3.2': ['bc341bd71f545bfbe2e38201c5cd9a266e416716', '09aaa2f024ede98b'],
  '2.3.3': ['19b5697a34b96a53bedd9afbbff9c2a0485bf0ad', '22306d4f7a086342'],
  '2.4.0': ['a744a765d05c64689a6b2d798486ae0198d51193', 'f4162bb516cedf58'],
  '2.4.1': ['39b85d5ae3ba8d643036c8f6d53a8dcb00e5781e', '6e67c6f8f1fb70e2'],
  '2.5.0': ['ae8aec6f5a47062f61a8e3f6e3d6def7a1668198', '3d1acf7ceaf96b21'],
  '2.7.0': ['3ecfe3245b60e892fb764db6a1c07d44d9fb5838', '631a2bcd05e3aaf8'],
  '2.8.0': ['81b863b2786b1a8a62d310dc7310c33fcadf69c9', 'c3ce5b2b219992ef'],
  '2.8.1': ['cccf13c16473a6c1999e45427d4649bf12a009ed', '51b039c10a514d2a'],
  '2.9.0': ['fc3d7e172b1c72f3e0560f45edd80fb6f0ee0d9e', 'c8117f37c68689cf'],
  '2.10.0': ['c6d74d8cfd24c5fa041f5f8d3de3a88f5224f1dc', 'f6e9546bf17ad947'],
  '2.11.0': ['a9f6b1696e08a9ba8ee7f76a08cfaac9426ee7a0', '89e519fd9cf15896'],
  '2.11.1': ['0aec7e6cafdff096c0ef871c1cd4e543aa4979b7', 'e6da1f81267284a3'],
  '2.11.2': ['1067f95511469652147efe988ec81d0d0c7c8a93', '3bd747ff9c752d60'],
  '2.12.0': ['ded4f8fc08f1322d063175edbb088798b00f9df4', '02d046bd251bc2b0'],
  '2.12.1': ['5d09ff718cbd756408c08728d45984fffaa5af17', '90ae355b525bf2b7'],
  '2.13.0': ['1a15f49c6ba4e436ba130d841c06de5e704b469e', 'e4d495b33bc67952'],
  '2.13.1': ['5889faa32b7762a675b2a807d7c9b83de44f10c1', '9adf62319d46c558'],
  '2.13.2': ['0b3bd06518edd5f6f7a6d81f0146451d804f8ce0', '189494c497db5021'],
  '2.14.0': ['234d82e62ca4c34d114eef1e11ab067c7c859edc', '5b2a03c57f127a32'],
  '2.15.0': ['987f3164e72bc41a22eedd894feb968849b90cc4', 'e13030c3626c0c0c'],
  '2.15.1': ['f3dbaeb1106f642486f224bdfd62d017142885c7', '568121ab3b54829d'],
  '2.15.2': ['000419a39e80ee6bfd68b0281ad42e79afb50dd9', '386eaa964086a536'],
  '3.0.0': ['607434c21d922e3c9b886bbcca6e69f1ac35ad4a', '45170d961c213e41'],
  '3.1.0': ['11d36047fde91791f4d40f1f88298bd7e75ee2db', '526bbe625730100d'],
  '3.2.0': ['c6c62bebe9088e86f18eb45d79a1599985b306da', 'c84f604fd25a1580'],
  '3.3.0': ['44b2e00e25f484f3f394feea2ee3acbc31309df0', '6e7218b48180cebb'],
  '3.4.0': ['37991fcc98fd9957eda61b10bcbc979bd922ac39', '6e1414bc9c5760c0'],
  '3.5.0': ['26627df728d273df12d55c8314aa44ae679841ec', 'b310307aeb280b32'],
  '3.5.1': ['3a418a403cc3cbb489aabbbac0f219eef18a509d', 'f970edd5c9932772'],
  '3.5.2': ['cf18ed3ab69ccdfdcdf53567f424b97648321947', '693acf60637ac39f'],
  '3.5.3': ['7d97a9d9e8e2e9b5733911724948db184ee78da1', '9860325965939855'],
  '3.5.4': ['283f5baaad214271d019a70668d5e1ab04f3d34f', 'ed4e5a7c7c34c12a'],
};
const SRC_234 = '479aa0af98ff3d82723c6cc7e9715a4cafa5f349'; // src/ von Version 2.3.4 (wortliste-test)
const SRC_2121 = '5d09ff718cbd756408c08728d45984fffaa5af17'; // src/ von Version 2.12.1 (korpus2, schwaecher)
const SRC_2130 = '1a15f49c6ba4e436ba130d841c06de5e704b469e'; // src/ von Version 2.13.0 (korpus3, einstufung, korpus4)
const SRC_2131 = '5889faa32b7762a675b2a807d7c9b83de44f10c1'; // src/ von Version 2.13.1 (korpus4, vorversion)
const SRC_2140 = '234d82e62ca4c34d114eef1e11ab067c7c859edc'; // src/ von Version 2.14.0 (korpus5, vorversion)
const SRC_2150 = '987f3164e72bc41a22eedd894feb968849b90cc4'; // src/ von Version 2.15.0 (doppel)
const SRC_2151 = 'f3dbaeb1106f642486f224bdfd62d017142885c7'; // src/ von Version 2.15.1 (stellen)
const SRC_2152 = '000419a39e80ee6bfd68b0281ad42e79afb50dd9'; // src/ von Version 2.15.2 (neu)
const SRC_300 = '607434c21d922e3c9b886bbcca6e69f1ac35ad4a'; // src/ von Version 3.0.0 (nachname)
const SRC_310 = '11d36047fde91791f4d40f1f88298bd7e75ee2db'; // src/ von Version 3.1.0 (mitersetzt)
const SRC_330 = '44b2e00e25f484f3f394feea2ee3acbc31309df0'; // src/ von Version 3.3.0 (richtung)
const SRC_340 = '37991fcc98fd9957eda61b10bcbc979bd922ac39'; // src/ von Version 3.4.0 (wortnamen)
const alt = (v) => path.join(ALT, `index-${v}.html`);

// Testläufe: Name, Skript, Argumente
const TESTS = [
  ['korpus', 'korpus-test.mjs', []],
  ['korpus2', 'korpus2-test.mjs', [path.join(ALT, 'src-2.12.1', 'src')]], // Version 2.13.0: Zusatzliste Namen
  ['korpus3', 'korpus3-test.mjs', [path.join(ALT, 'src-2.12.1', 'src'), path.join(ALT, 'src-2.13.0', 'src')]], // Version 2.13.1: Zusatzliste schärfen
  ['einstufung', 'einstufung-test.mjs', [path.join(ALT, 'src-2.13.0', 'src')]], // Version 2.13.1: jeder Unterschied zu 2.13.0 begründet
  ['korpus4', 'korpus4-test.mjs', ['2.12.1', '2.13.0', '2.13.1'].map((v) => path.join(ALT, 'src-' + v, 'src'))], // Version 2.13.2: keine stillen Namen
  ['korpus5', 'korpus5-test.mjs', [path.join(ALT, 'src-2.14.0', 'src')]], // Version 2.15.0: häufige Namen zurückholen, Prüfbank, Alltagstext
  ['doppel', 'doppel-test.mjs', [path.join(ALT, 'src-2.15.0', 'src'), alt('2.15.0')]], // Version 2.15.1: Doppelnamen, Ausnahme bei einem Teil
  ['stellen', 'stellen-test.mjs', [path.join(ALT, 'src-2.15.1', 'src'), alt('2.15.1')]], // Version 2.15.2: Sammelfrage wieder offen, wenn eine Stelle dazukommt
  ['neu', 'neu-test.mjs', [path.join(ALT, 'src-2.15.2', 'src'), alt('2.15.2')]], // Version 3.0.0: Sammelfrage zeigt, welche Stelle neu ist
  ['nachname', 'nachname-test.mjs', [path.join(ALT, 'src-3.0.0', 'src'), alt('3.0.0')]], // Version 3.1.0: Nachname hinter einem Vornamen fragen
  ['mitersetzt', 'mitersetzt-test.mjs', [path.join(ALT, 'src-3.1.0', 'src'), alt('3.1.0')]], // Version 3.2.0: Anzeige „mit ersetzte Wörter“
  ['oberflaeche', 'oberflaeche-test.mjs', [alt('3.2.0')]], // Version 3.3.0: Prüfen passt in das Fenster, Rückbau, Texte
  ['richtung', 'richtung-test.mjs', [path.join(ALT, 'src-3.3.0', 'src'), alt('3.3.0')]], // Version 3.4.0: sichere Richtung, nur dazu
  ['wortnamen', 'wortnamen-test.mjs', [path.join(ALT, 'src-3.4.0', 'src'), alt('3.4.0')]], // Version 3.5.0: Nachnamen, die auch Wörter sind
  ['start', 'start-test.mjs', [alt('3.5.0'), alt('3.5.1')]], // Version 3.5.1 bis 3.5.3: Startbildschirm, alles andere wie 3.5.0
  ['merken', 'merken-test.mjs', [alt('3.5.3')]], // Version 3.5.4: Speichern anbieten, wo man Namen bestätigt
  ['karte', 'karte-test.mjs', [alt('3.5.4')]], // Version 3.5.5: Fragekarte ohne doppeltes Rollen, 1366×625, 1280×600, 1536×730
  ['vorversion', 'vorversion-test.mjs', [path.join(ALT, 'src-2.14.0', 'src')]], // seit 2.15.0: nichts schwächer als 2.14.0
  ['schwaecher', 'schwaecher-test.mjs', [path.join(ALT, 'src-2.12.1', 'src')]], // Version 2.13.0: nichts schwächer als 2.12.1
  ['wortliste', 'wortliste-test.mjs', [path.join(ALT, 'src-2.3.4', 'src')]],
  ['spalten', 'spalten-test.mjs', ['--alt', alt('2.5.0')]],
  ['run-tests', 'run-tests.mjs', []],
  ['roundtrip', 'roundtrip.mjs', []],
  ['ui-flow', 'ui-flow.mjs', []],
  ['endungen', 'endungen-test.mjs', [alt('2.3.0')]],
  ['gross', 'gross-test.mjs', [alt('2.3.1')]],
  ['platzhalter', 'platzhalter-test.mjs', [alt('2.3.2')]],
  ['kollision', 'kollision-test.mjs', [alt('2.3.3')]],
  ['kennung', 'kennung-test.mjs', []],
  ['bilder', 'bilder-test.mjs', []],
  ['schrift', 'schrift-test.mjs', [alt('2.11.2')]], // Version 2.12.0: eingebettete Schrift, keine Anfragen, keine CSP-Meldung
  ['einrichtung', 'einrichtung-test.mjs', []],
  ['meta-proof', 'meta-proof.mjs', []],
  ['pfade', 'pfade-test.mjs', [alt('2.4.0')]],
  ['bedienung', 'bedienung-test.mjs', [alt('2.4.1')]],
  ['anzeige', 'anzeige-test.mjs', []],
  ['regression', 'regression.mjs', [alt('3.5.4')]], // Version 3.5.5: Regression gegen main (3.5.4)
  ['bildrauschen', 'bildrauschen-test.mjs', [alt('2.11.1')]], // Version 2.11.2: Häkchen und Bilder, Zufallstreffer in Bilddaten
  ['traeger', 'traeger-test.mjs', [alt('2.7.0')]],
  ['massstab', 'massstab-test.mjs', [alt('2.7.0'), alt('2.8.0')]],
  ['nachbarn', 'nachbarn-test.mjs', [alt('2.7.0'), alt('2.8.0')]],
  ['restwoerter', 'restwoerter-test.mjs', []],
  ['klicks', 'klicks-test.mjs', [alt('2.14.0')]], // Namensliste (2.14.0), Klicks vorher/nachher; seit 2.15.0 gegen 2.14.0
  ['nummern', 'nummern-test.mjs', [alt('2.11.0'), alt('2.12.0')]], // Version 2.11.1: heikle Spalten, eigene Nummer je Zelle; 2.12.1: Schlusssatz im Hinweis für die KI
  ['spaltenwahl', 'spaltenwahl-test.mjs', [alt('2.10.0')]], // Version 2.10.0/2.11.0: Spalten behandeln (Gegenprobe gegen main 2.10.0)
];
// Längste zuerst (aus der Messung), damit die Gesamtzeit nicht vom Letzten abhängt
const ORDER = ['richtung', 'wortnamen', 'nachbarn', 'massstab', 'bedienung', 'spaltenwahl', 'nummern', 'bildrauschen', 'restwoerter', 'gross', 'run-tests', 'klicks', 'anzeige', 'regression', 'einrichtung', 'pfade', 'traeger', 'roundtrip', 'kollision', 'platzhalter', 'kennung', 'ui-flow', 'bilder', 'schrift', 'start', 'endungen', 'meta-proof', 'spalten', 'wortliste', 'schwaecher', 'einstufung', 'neu', 'nachname', 'mitersetzt', 'stellen', 'doppel', 'vorversion', 'korpus5', 'korpus4', 'korpus3', 'korpus2', 'korpus'];

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function prepareOld() {
  fs.mkdirSync(ALT, { recursive: true });
  for (const [v, [commit, pre]] of Object.entries(OLD)) {
    const f = alt(v);
    if (!fs.existsSync(f) || !sha(f).startsWith(pre)) fs.writeFileSync(f, execFileSync('git', ['show', `${commit}:index.html`], { cwd: root, maxBuffer: 64 << 20 }));
    if (!sha(f).startsWith(pre)) throw new Error(`Alte Version ${v}: Prüfsumme passt nicht`);
  }
  for (const [v, commit] of [['2.3.4', SRC_234], ['2.12.1', SRC_2121], ['2.13.0', SRC_2130], ['2.13.1', SRC_2131], ['2.14.0', SRC_2140], ['2.15.0', SRC_2150], ['2.15.1', SRC_2151], ['2.15.2', SRC_2152], ['3.0.0', SRC_300], ['3.1.0', SRC_310], ['3.3.0', SRC_330], ['3.4.0', SRC_340]]) {
    const s = path.join(ALT, 'src-' + v);
    if (fs.existsSync(path.join(s, 'src', 'core', 'detect.js'))) continue;
    fs.mkdirSync(s, { recursive: true });
    const tar = execFileSync('git', ['archive', commit, 'src'], { cwd: root, maxBuffer: 256 << 20 });
    execFileSync('tar', ['-x', '-C', s], { input: tar });
  }
}
async function prepareFixtures() {
  // einmal vorher, in derselben Reihenfolge wie die Läufe sie bisher erzeugt haben
  await (await import('./make-spalten.mjs')).makeAll();
  await (await import('./make-anzeige.mjs')).makeAll();
  await (await import('./make-traeger.mjs')).makeAll();
  await (await import('./make-spaltenwahl.mjs')).makeAll();
}
// „bestanden/gesamt“ aus dem Protokoll lesen (jeder Lauf hat sein eigenes Format)
function score(name, log) {
  const pick = (re) => { const m = [...log.matchAll(re)].pop(); return m || null; };
  let m;
  if ((m = pick(/Prüfungen: (\d+) von (\d+) bestanden/g)) || (m = pick(/Ergebnis: (\d+) von (\d+) Prüfungen bestanden/g)) || (m = pick(/Ergebnis: (?:NICHT )?bestanden\*\* \((\d+)\/(\d+)\)/g))
    || (m = pick(/Ergebnis: (\d+)\/(\d+) bestanden/g)) || (m = pick(/Fallen-Prüfungen: (\d+) von (\d+) bestanden/g))) return `${m[1]}/${m[2]}`;
  if (name === 'regression' && (m = pick(/Regression: (\d+) von (\d+) Ausgaben byte-identisch, (\d+) gleich bis auf die Kennung.*?, (\d+) unterschiedlich/g))) {
    const v = (log.match(/(\d+) durch die Spalten-Behandlung von Version 2\.11\.0 geändert/) || [])[1];
    const pc = (log.match(/(\d+) nur durch eigene Nummern je Zelle in heiklen Spalten/) || [])[1];
    const gn = (log.match(/(\d+) nur durch die Zusatzliste Namen/) || [])[1];
    return `${Number(m[2]) - Number(m[4])}/${m[2]} (${m[1]} byte-gleich, ${m[3]} nur Kennung${v !== undefined && v !== '0' ? `, ${v} Spalten-Behandlung` : ''}${pc !== undefined ? `, ${pc} eigene Nummer je Zelle` : ''}${gn !== undefined ? `, ${gn} Zusatzliste Namen` : ''})`;
  }
  if (name === 'massstab' && (m = pick(/Geprüft: (\d+) Dateien.*?, (\d+) Stellen der Vorversion.*?(?:: (\d+) Stellen von 2\.8\.0)?/g))) {
    const a = pick(/\((\d+) Abweichung\(en\)\)/g);
    return `${a ? a[1] : '?'} Abweichungen (${m[1]} Dateien, ${m[2]} + ${(log.match(/: (\d+) Stellen von 2\.8\.0/) || [])[1] || '?'} Stellen)`;
  }
  if (name === 'korpus') return /Alle Zahlen wie erwartet/.test(log) ? 'alle Zahlen wie erwartet' : 'Zahlen weichen ab';
  if (name === 'run-tests') return 'Messbericht ohne Zähler (Ende erreicht)';
  return 'ohne Zähler';
}
function run(name, script, a) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const out = fs.openSync(path.join(LOGS, name + '.log'), 'w');
    const p = spawn(process.execPath, [path.join(here, script), ...a], { cwd: root, stdio: ['ignore', out, out], env: { ...process.env, ANON_FIXTURES_FERTIG: '1' } });
    p.on('close', (code) => {
      fs.closeSync(out);
      const log = fs.readFileSync(path.join(LOGS, name + '.log'), 'utf8');
      resolve({ name, code, sec: Math.round((Date.now() - t0) / 1000), score: score(name, log) });
    });
  });
}

const t0 = Date.now();
fs.rmSync(LOGS, { recursive: true, force: true });
fs.mkdirSync(LOGS, { recursive: true });
prepareOld();
await prepareFixtures();
const wanted = quick && quick.length ? quick : null;
if (wanted) for (const n of wanted) if (!TESTS.some((t) => t[0] === n)) { console.error(`Unbekannter Testlauf: ${n}. Bekannt: ${TESTS.map((t) => t[0]).join(', ')}`); process.exit(2); }
const list = TESTS.filter((t) => !wanted || wanted.includes(t[0])).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
console.log(`${list.length} Testläufe, ${jobs} gleichzeitig (${os.cpus().length} Rechenkerne).`);
const results = [];
const queue = [...list];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
  while (queue.length) {
    const [n, s, a] = queue.shift();
    const r = await run(n, s, a);
    results.push(r);
    console.log(`${r.code === 0 ? 'OK    ' : 'FEHLER'} ${n.padEnd(12)} ${String(r.sec).padStart(4)} s  ${r.score}`);
  }
}));
const total = Math.round((Date.now() - t0) / 1000);
results.sort((a, b) => TESTS.findIndex((t) => t[0] === a.name) - TESTS.findIndex((t) => t[0] === b.name));
const bad = results.filter((r) => r.code !== 0);
console.log(`Gesamtdauer ${total} s; ${bad.length ? bad.length + ' Lauf/Läufe gescheitert: ' + bad.map((r) => r.name).join(', ') : 'alle bestanden'}. Protokolle: tests/out-logs/`);
if (!wanted) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const lines = ['# Stand der Tests (npm run test:all)', '', `Version ${pkg.version}; sha256 der index.html: ${sha(path.join(root, 'index.html'))}`, '',
    `${jobs} Läufe gleichzeitig auf ${os.cpus().length} Rechenkernen; Gesamtdauer ${total} s (mit Vorbereitung). Nur Chromium, Firefox prüft Easy.`, '',
    '| Testlauf | Ergebnis | bestanden/gesamt | Dauer |', '|---|---|---|---|',
    ...results.map((r) => `| ${r.name} | ${r.code === 0 ? 'bestanden' : '**NICHT bestanden**'} | ${r.score} | ${r.sec} s |`), ''];
  fs.writeFileSync(path.join(here, 'STAND.md'), lines.join('\n'));
}
process.exit(bad.length ? 1 : 0);
