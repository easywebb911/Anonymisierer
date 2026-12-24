// Erzeugt src/generated/names.js aus
//  (1) @faker-js/faker (MIT) – Namenslisten vieler Länder (nur Daten, kein Faker-Code im Tool)
//  (2) src/data/names-extra.txt (selbst erstellt)
//  (3) src/data/common-words.txt (selbst erstellt, mehrdeutige Wörter)
//  (4) src/data/stopwords.txt (selbst erstellt, nie Namen)
//  (5) src/data/gnd-vornamen.txt, gnd-nachnamen.txt (GND der Deutschen Nationalbibliothek, CC0 1.0; siehe GND-QUELLE.md) –
//      seit Version 2.13.0, eigene Listen GND_FIRST und GND_LAST; die bisherigen Listen bleiben unverändert
//  (6) @zxcvbn-ts/language-de, nur die Datei src/commonWords.json (häufige deutsche Wörter): sortiert Wörter aus (5) aus,
//      wird NICHT eingebettet
//  (7) all-the-german-words (MIT), seit Version 2.13.1: stuft die Wörter aus (5) ein (ersetzen, Sammelfrage, weglassen); hier nur
//      beim Bau
// Deterministisch: sortierte Ausgabe, keine Zeitstempel.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { fold, umlautVariant } from '../src/core/fold.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fakerDir = path.join(root, 'node_modules/@faker-js/faker/dist/locale');

// Lateinische Schrift
const LATIN = ['af_ZA', 'az', 'cs_CZ', 'da', 'de', 'de_AT', 'de_CH', 'en', 'en_AU', 'en_GH', 'en_HK', 'en_IE', 'en_IN', 'en_NG',
  'en_NP', 'en_ZA', 'es', 'es_MX', 'fi', 'fr', 'fr_BE', 'fr_CH', 'fr_SN', 'hr', 'hu', 'id_ID', 'it', 'ku_kmr_latin', 'lv', 'nb_NO',
  'nl', 'nl_BE', 'pl', 'pt_BR', 'pt_PT', 'ro', 'ro_MD', 'sk', 'sl_SI', 'sr_RS_latin', 'sv', 'tr', 'uz_UZ_latin', 'vi', 'yo_NG', 'zu_ZA'];
// Kyrillisch: Original + Umschrift (deutsch und englisch)
const CYRILLIC = ['ru', 'uk', 'mk'];
// Andere Schriften mit Leerzeichen zwischen Wörtern (Originalschrift)
const OTHER_SCRIPT = ['ar', 'fa', 'ur', 'he', 'el', 'hy', 'ka_GE', 'ku_ckb'];

const TRANSLIT_DE = { а: 'a', б: 'b', в: 'w', г: 'g', д: 'd', е: 'e', ё: 'jo', ж: 'sch', з: 's', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'ch', ц: 'z', ч: 'tsch', ш: 'sch', щ: 'schtsch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'ju', я: 'ja', і: 'i', ї: 'ji', є: 'je', ґ: 'g', ј: 'j', љ: 'lj', њ: 'nj', ћ: 'c', ђ: 'dj', џ: 'dz', ѓ: 'gj', ќ: 'kj', ѕ: 'dz' };
const TRANSLIT_EN = { ...TRANSLIT_DE, в: 'v', ж: 'zh', з: 'z', й: 'y', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ю: 'yu', я: 'ya', ё: 'yo', ї: 'yi', є: 'ye' };
function translit(word, table) {
  let out = '';
  for (const ch of word) {
    const lower = ch.toLowerCase();
    const t = table[lower];
    if (t === undefined) out += ch; else out += (ch !== lower ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  }
  return out;
}

function flat(x) {
  if (!x) return [];
  if (Array.isArray(x)) return x.flat(Infinity);
  return Object.values(x).flat(Infinity);
}
function readWords(file) {
  return fs.readFileSync(path.join(root, file), 'utf8').split('\n')
    .map((l) => l.replace(/#.*/, '')).join(' ').split(/\s+/).filter(Boolean);
}

const stop = new Set(readWords('src/data/stopwords.txt').map(fold));
const amb = new Set(readWords('src/data/common-words.txt').map(fold));

const first = new Map(); // key -> Quelle(n)
const last = new Map();
const curated = new Set(); // Einträge aus der selbst erstellten Liste (dürfen 2 Buchstaben haben)
const stats = {};

function add(map, raw, src, isCurated) {
  for (const part0 of String(raw).normalize('NFC').split(/\s+/)) {
    const part = part0.replace(/^[-'’]+|[-'’.,]+$/g, '');
    if (!part || /[\d.()/]/.test(part)) continue;
    if (!/^[\p{L}\p{M}][\p{L}\p{M}'’-]*$/u.test(part)) continue;
    const forms = [part];
    const uv = umlautVariant(part); if (uv) forms.push(uv);
    for (const f of forms) {
      const k = fold(f);
      if (stop.has(k)) continue;
      if ([...k].length < 2) continue;
      if ([...k].length === 2 && !isCurated) continue;
      if (isCurated) curated.add(k);
      if (!map.has(k)) map.set(k, new Set());
      map.get(k).add(src);
    }
  }
}

async function loadLocale(loc) {
  const m = await import(path.join(fakerDir, loc + '.js'));
  const p = m.faker.rawDefinitions.person || {};
  const get = (k) => { try { return flat(p[k]); } catch { return []; } };
  return { f: get('first_name'), l: get('last_name') };
}

for (const loc of LATIN) {
  const { f, l } = await loadLocale(loc);
  f.forEach((n) => add(first, n, 'faker:' + loc));
  l.forEach((n) => add(last, n, 'faker:' + loc));
  stats[loc] = [f.length, l.length];
}
for (const loc of CYRILLIC) {
  const { f, l } = await loadLocale(loc);
  for (const [arr, map] of [[f, first], [l, last]]) {
    for (const n of arr) {
      add(map, n, 'faker:' + loc);
      add(map, translit(n, TRANSLIT_DE), 'faker:' + loc + '+translit');
      add(map, translit(n, TRANSLIT_EN), 'faker:' + loc + '+translit');
    }
  }
  stats[loc] = [f.length, l.length];
}
for (const loc of OTHER_SCRIPT) {
  const { f, l } = await loadLocale(loc);
  f.forEach((n) => add(first, n, 'faker:' + loc));
  l.forEach((n) => add(last, n, 'faker:' + loc));
  stats[loc] = [f.length, l.length];
}

// Selbst erstellte Ergänzungen
let mode = null;
for (const line0 of fs.readFileSync(path.join(root, 'src/data/names-extra.txt'), 'utf8').split('\n')) {
  const line = line0.replace(/#.*/, '').trim();
  if (!line) continue;
  const m = line.match(/^\[(F|L|FL)\]\s*(.*)$/);
  let rest = line;
  if (m) { mode = m[1]; rest = m[2]; }
  for (const w of rest.split(/\s+/).filter(Boolean)) {
    if (mode.includes('F')) add(first, w, 'eigen', true);
    if (mode.includes('L')) add(last, w, 'eigen', true);
  }
}

// Version 2.13.0: Zusatzliste aus der GND. Gleiche Normalisierung (add); ohne Schlüssel, die schon in den bisherigen Listen
// stehen, und ohne häufige deutsche Wörter.
const common = new Set(JSON.parse(fs.readFileSync(path.join(root, 'node_modules/@zxcvbn-ts/language-de/src/commonWords.json'), 'utf8')).map((w) => fold(w)));
const readGnd = (file) => fs.readFileSync(path.join(root, file), 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t')[0]);
const gndF = new Map();
const gndL = new Map();
for (const n of readGnd('src/data/gnd-vornamen.txt')) add(gndF, n, 'gnd');
for (const n of readGnd('src/data/gnd-nachnamen.txt')) add(gndL, n, 'gnd');
const gndNew = [...new Set([...gndF.keys(), ...gndL.keys()])].filter((k) => !first.has(k) && !last.has(k)).sort();
let gndUse = gndNew.filter((k) => !common.has(k));
// Version 2.13.1: Einteilung der Zusatzliste mit der deutschen Wortliste (nur beim Bau)
const readCnt = (file, into) => { for (const l of fs.readFileSync(path.join(root, file), 'utf8').split('\n')) { const [n, c] = l.split('\t'); if (!n) continue; const t = new Map(); add(t, n, 'gnd'); for (const k of t.keys()) into.set(k, Math.max(into.get(k) || 0, Number(c))); } };
const cntF = new Map(); const cntL = new Map();
readCnt('src/data/gnd-vornamen.txt', cntF); readCnt('src/data/gnd-nachnamen.txt', cntL);
const dictWords = createRequire(import.meta.url)('all-the-german-words');
const lowSet = new Set(); const capSet = new Set(); const allForms = new Map();
for (const w of dictWords) { const l = w.normalize('NFC').toLowerCase(); (w[0] !== w[0].toLowerCase() ? capSet : lowSet).add(l); const k = fold(w); let e = allForms.get(k); if (!e) allForms.set(k, e = new Set()); e.add(l); }
const formsOf = (k) => { const r = new Set(allForms.get(k) || []); const k2 = k.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u'); if (k2 !== k) for (const f of allForms.get(k2) || []) if (/[äöü]/.test(f)) r.add(f); return [...r]; };
const gndCommon = gndNew.filter((k) => common.has(k));
const wanted = new Set(); for (const k of [...gndUse, ...gndCommon, ...common]) for (const f of formsOf(k)) wanted.add(f);
const FUGE = ['', 's', 'es', 'n', 'en', 'e', 'er'];
const isWord = (x) => x.length >= 3 && (lowSet.has(x) || capSet.has(x));
const comp = new Map();
for (const w of new Set([...lowSet, ...capSet])) { const n = w.length;
  for (let i = 3; i <= n - 3; i++) {
    const tail = w.slice(i); if (wanted.has(tail)) { const head = w.slice(0, i); if (FUGE.some((g) => head.endsWith(g) && isWord(head.slice(0, head.length - g.length)))) comp.set(tail, (comp.get(tail) || 0) + 1); }
    const head2 = w.slice(0, i); if (wanted.has(head2)) { const tail2 = w.slice(i); if (FUGE.some((g) => tail2.startsWith(g) && isWord(tail2.slice(g.length)))) comp.set(head2, (comp.get(head2) || 0) + 1); }
  } }
const klasse = (k) => {
  const forms = formsOf(k); if (!forms.length) return 'auto';
  let c = 0; let low = false; let er = false;
  for (const f of forms) { c = Math.max(c, comp.get(f) || 0); if (lowSet.has(f)) low = true; if (capSet.has(f + 'er') || capSet.has(f + 'erin')) er = true; }
  const v = cntF.get(k) || 0; const n = Math.max(v, cntL.get(k) || 0);
  const ort = er && !low && c < 20;
  const wort = low || (!(v >= 100) && c >= 3 && n / c < 60);
  if (!ort && !wort) return n < 30 && v === 0 ? 'frage' : 'auto';
  return n >= 100 ? 'frage' : 'aus';
};
const kl = new Map(gndUse.map((k) => [k, klasse(k)]));
// abgeleitet von einem großgeschriebenen Wort der Wortliste (Nürnberg -> Nürnberger): vor einem großgeschriebenen Wort Eigenschaftswort, nicht Name
// Version 2.15.0: Namen, die der Filter „häufige Wörter“ gestrichen hat, mit Einstufung zurückholen (nur ab 100 Datensätzen)
const compOf = (k) => Math.max(0, ...formsOf(k).map((f) => comp.get(f) || 0));
const askFirst = new Set(); // Vornamen mit 100 bis 499 Datensätzen: fragen, auch hinter einem Artikel („die Susi“)
const klCommon = (k) => {
  const v = gndF.has(k) ? (cntF.get(k) || 0) : 0; const n = Math.max(cntF.get(k) || 0, cntL.get(k) || 0);
  if (n < 100) return 'aus';
  const forms = formsOf(k); const low = forms.some((f) => lowSet.has(f)); const er = forms.some((f) => capSet.has(f + 'er') || capSet.has(f + 'erin'));
  const c = compOf(k); const base = klasse(k);
  // häufiger Vorname, als Wort kaum belegt: ab 500 Datensätzen ersetzen (Ulrike, Jochen, Carsten); sonst nur fragen
  if (base === 'auto') {
    const rar = v >= 100 && k.length >= 4 && (c <= 2 || n >= 1000);
    if (rar && v < 500) askFirst.add(k);
    return rar && v >= 500 ? 'auto' : 'frage';
  }
  // großgeschriebenes Wort, als Name deutlich häufiger als in Zusammensetzungen (Bergmann, Gärtner, Kellner): fragen
  if (base === 'frage') return !low && !er && n >= 250 && n / Math.max(c, 1) >= 9 ? 'frage' : 'aus';
  return 'aus';
};
for (const k of gndCommon) kl.set(k, klCommon(k));
gndUse.push(...gndCommon.filter((k) => kl.get(k) !== 'aus'));
gndUse.sort();
const GH = gndUse.filter((k) => kl.get(k) === 'auto' && formsOf(k).some((f) => f.endsWith('er') && f.length >= 6 && capSet.has(f.slice(0, -2)) && !lowSet.has(f.slice(0, -2))));
const GF = gndUse.filter((k) => kl.get(k) === 'auto' && gndF.has(k));
const GL = gndUse.filter((k) => kl.get(k) === 'auto' && !gndF.has(k));
const GA = gndUse.filter((k) => kl.get(k) === 'frage');
// Version 3.1.0: Nachnamen, die auch ein gewöhnliches Wort sind und sonst in keiner Namensliste stehen („Sturm“, „Hammer“):
// nur hinter einem Vornamen für die Sammelfrage merken. Ohne Wörter, die hinter einem Vornamen üblich sind („Da hatte Lena Glück“)
const AFTER_MIN = 250;
const AFTER_NOT = new Set(['kind', 'gluck', 'grund', 'ende']);
const inUse = new Set([...first.keys(), ...last.keys(), ...GF, ...GL, ...GA]);
const GN = [...amb].filter((k) => !inUse.has(k) && !stop.has(k) && !AFTER_NOT.has(k) && [...k].length >= 3 && (cntL.get(k) || 0) >= AFTER_MIN).sort();
// Version 3.2.0: häufige deutsche Wörter, die in keiner Namensliste stehen und in der GND selten Name sind („Zeugnis“, „Leistungen“):
// setzen einen Namen hinter einem Vornamen nicht fort. Nur Wörter der deutschen Wortliste: Die Quelle der häufigen Wörter kennt auch
// Namen aus Filmen („Kaltenthal“), die weiter ersetzt werden.
// CA = die davon, die hinter einem Vornamen gefragt werden: auch als Name belegt („Fieber“, „Knopf“) oder nicht sicher ein normales Wort
// (keine kleingeschriebene Form und weniger als 3 Zusammensetzungen: „Bauchweh“, aber auch „Houdini“). Alle übrigen bleiben ohne Frage stehen
const NONAME_MAX = 250;
const NONAME_ASK = 20;
const NONAME_EXTRA = ['deutsch', 'hunger'];
const NONAME_COMP = 3;
const ASK_EXTRA = new Set(['beethoven', 'hitler', 'shakespeare', 'stalin', // viele Zusammensetzungen, trotzdem ein Name
  // normale Wörter, die vereinzelt auch Familienname sind (Guardian-Lauf 2, Fund 6; Entscheidung Easy)
  'steuermann', 'bootsmann', 'balken', 'besen', 'braten', 'esel', 'floh', 'graben', 'hals', 'kissen', 'knochen', 'leim', 'ofen', 'pinsel', 'riemen', 'schinken',
  'schlussel', 'stab', 'trommel', 'weizen', 'zwiebel', 'gurke', 'daumen', 'elend']);
const cntOf = (k) => Math.max(cntF.get(k) || 0, cntL.get(k) || 0);
const CN = [...new Set([...[...common].filter((k) => [...k].length >= 3 && !inUse.has(k) && !amb.has(k) && !stop.has(k) && formsOf(k).length && cntOf(k) < NONAME_MAX), ...NONAME_EXTRA])].sort();
const plainWord = (k) => formsOf(k).some((f) => lowSet.has(f)) || compOf(k) >= NONAME_COMP;
// auch der Genitiv eines Namens wird gefragt („Lena Wildes Jacke“, „Lena Tölles Heft“): ohne -s mindestens NONAME_ASK Datensätze als Nachname
const genitive = (k) => /s$/.test(k) && (cntL.get(k.slice(0, -1)) || 0) >= NONAME_ASK;
const CA = CN.filter((k) => cntOf(k) >= NONAME_ASK || genitive(k) || !plainWord(k) || ASK_EXTRA.has(k));

const allKeys = [...new Set([...first.keys(), ...last.keys()])].sort();
const F = allKeys.filter((k) => first.has(k));
const L = allKeys.filter((k) => last.has(k));
const AMB = [...amb].filter((k) => first.has(k) || last.has(k)).sort();
const SHORT = allKeys.filter((k) => [...k].length <= 2).sort();

const out = `// AUTOMATISCH ERZEUGT von build/build-names.mjs – nicht von Hand ändern.
// Quellen: @faker-js/faker (MIT), src/data/*.txt (selbst erstellt); GND_…: Gemeinsame Normdatei (GND) der
// Deutschen Nationalbibliothek (CC0 1.0).
export const FIRST = ${JSON.stringify(F.join('|'))};
export const LAST = ${JSON.stringify(L.join('|'))};
export const AMBIGUOUS = ${JSON.stringify([...amb].sort().join('|'))};
export const STOP = ${JSON.stringify([...stop].sort().join('|'))};
export const STOP_RAW = ${JSON.stringify([...new Set(readWords('src/data/stopwords.txt').map((w) => w.normalize('NFC').toLowerCase()))].sort().join('|'))};
export const GND_FIRST = ${JSON.stringify(GF.join('|'))};
export const GND_LAST = ${JSON.stringify(GL.join('|'))};
export const GND_ASK = ${JSON.stringify(GA.join('|'))};
export const GND_HERKUNFT = ${JSON.stringify(GH.join('|'))};
export const GND_ASK_FIRST = ${JSON.stringify([...askFirst].sort().join('|'))};
export const GND_AFTER = ${JSON.stringify(GN.join('|'))};
export const COMMON_NONAME = ${JSON.stringify(CN.join('|'))};
export const COMMON_ASK = ${JSON.stringify(CA.join('|'))};
`;
fs.mkdirSync(path.join(root, 'src/generated'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/generated/names.js'), out);
const report = { vornamen: F.length, nachnamen: L.length, gesamtSchluessel: allKeys.length, mehrdeutigInListen: AMB.length, kurz: SHORT, gnd: { vornamen: GF.length, nachnamen: GL.length, sammelfrage: GA.length, weggelassen: gndUse.length - GF.length - GL.length - GA.length, herkunft: GH.length, haeufigeWoerterVerworfen: gndNew.length - gndUse.length }, locales: stats };
fs.writeFileSync(path.join(root, 'src/generated/names-report.json'), JSON.stringify(report, null, 1));
console.log(`Namen: ${F.length} Vornamen-Schlüssel, ${L.length} Nachnamen-Schlüssel, ${AMB.length} mehrdeutig, Zusatzliste GND ${GF.length} + ${GL.length}, Sammelfrage ${GA.length}, hinter Vornamen ${GN.length}, häufige Wörter ohne Name ${CN.length} (davon gefragt ${CA.length}), weggelassen ${gndUse.length - GF.length - GL.length - GA.length}, Herkunft ${GH.length} (${gndNew.length - gndUse.length} häufige Wörter verworfen), Datei ${(out.length / 1024).toFixed(0)} KB`);
