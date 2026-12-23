// Fünfter Messkorpus und Namen-Prüfbank (seit Version 2.15.0 „häufige Namen zurückholen“). „Unsichere Treffer“ an und aus.
// 1) tests/korpus5: jedes Namenswort ist ersetzt, steht in der Sammelfrage oder ist still (Doppelname: alle Teile in der
//    Sammelfrage); andere Wörter: Fehltreffer und Sammelfrage. Soll: tests/korpus5/erwartung.json.
// 2) tests/namenbank: häufige Nachnamen und Vornamen in vier Sätzen ohne Anrede. Kein Name schwächer als in 2.14.0.
// 3) tests/namenbank/alltag.mjs: eigener Alltagstext ohne Namen, Fehltreffer der Zusatzliste und Wörter der Sammelfrage.
// 4) Namenslisten: bisherige Listen Zeichen für Zeichen wie 2.14.0, Zahlen der Zusatzliste; alle zurückgeholten Namen mit der Zahl
//    der Datensätze (tests/ZURUECKGEHOLT-REPORT.md).
// 5) Regeln B1 bis B5 einzeln.
// Aufruf: node tests/korpus5-test.mjs <src 2.14.0> [--update]   (Ergebnis: tests/KORPUS5-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { fold } from '../src/core/fold.js';
import { SECTIONS } from './korpus5/korpus5-quelle.mjs';
import { NACHNAMEN, VORNAMEN, SAETZE } from './namenbank/namen.mjs';
import { ALLTAG } from './namenbank/alltag.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const [S2140] = args.filter((a) => !a.startsWith('--'));
if (!S2140) { console.error('Aufruf: node tests/korpus5-test.mjs <src 2.14.0> [--update]'); process.exit(2); }
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), names: await m('generated/names.js') }; };
const V = { '2.14.0': await load(S2140), jetzt: await load(path.resolve(here, '../src')) };
const EXP = path.join(here, 'korpus5', 'erwartung.json');
const b64 = fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8');
const dict = V.jetzt.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(b64, 'base64'))));
const known = (w, f) => V.jetzt.rw.isKnown(dict, w, f);
const out = ['# Fünfter Messkorpus, Namen-Prüfbank, Alltagstext (Version 2.15.0)', ''];
let ok = 0; let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };
const sw = (on) => (on ? 'an' : 'aus');

function parse(txt) {
  return txt.split('\n').map((p) => {
    let text = ''; const spans = []; let pos = 0;
    for (const m of p.matchAll(/⟦([^⟧]*)⟧/g)) { text += p.slice(pos, m.index); spans.push([text.length, text.length + m[1].length]); text += m[1]; pos = m.index + m[0].length; }
    return { text: text + p.slice(pos), spans };
  });
}
function run(v, units, on, exceptions = []) {
  const st = v.d.defaultState();
  st.settings.unsureOn = on;
  st.exceptions = exceptions;
  const r = v.d.analyze(units, st);
  return { r, rest: v.rw.restWords(units, r, exceptions, known) };
}
const inAsk = (asked, w) => asked.has(fold(w)) || (/[-‐‑]/.test(w) && w.split(/[-‐‑]/).every((p) => asked.has(fold(p))));

// ---------- 1. Korpus 5 ----------
const KEYS = ['namenswoerter', 'ersetzt', 'sammelfrage', 'still', 'fehltreffer', 'andere_in_sammelfrage'];
function measure(v, on) {
  const res = Object.fromEntries(KEYS.map((k) => [k, 0])); const words = {}; const add = (k, w) => { res[k]++; (words[k] = words[k] || []).push(w); };
  const gndBad = [];
  for (const [sec, txt] of Object.entries(SECTIONS)) {
    const units = parse(txt);
    const { r, rest } = run(v, units.map((u) => ({ text: u.text })), on);
    const asked = new Set(rest.map((w) => w.key)); const names = new Set();
    units.forEach((u, ui) => {
      const base = r.unitStarts[ui];
      for (const tk of v.d.tokenize(u.text)) {
        if (!tk.word) continue;
        const isName = u.spans.some(([s, e]) => tk.s >= s && tk.e <= e);
        const h = r.hits.find((x) => x.on && x.type === 'person' && x.s < base + tk.e && x.e > base + tk.s);
        if (isName) {
          for (const p of [tk.t, ...tk.t.split(/[-‐‑]/)]) names.add(fold(p));
          res.namenswoerter++;
          add(h ? 'ersetzt' : inAsk(asked, tk.t) ? 'sammelfrage' : 'still', `${tk.t} (${sec})`);
        } else if (h) { add('fehltreffer', `${tk.t} (${sec})`); if (h.origin === 'gnd') gndBad.push(tk.t); }
      }
    });
    for (const w of rest) if (!names.has(w.key)) add('andere_in_sammelfrage', `${w.word} (${sec})`);
  }
  return { res, words, gndBad };
}
const M = Object.fromEntries([true, false].map((on) => [sw(on), Object.fromEntries(Object.entries(V).map(([v, m]) => [v, measure(m, on)]))]));
const got = Object.fromEntries(Object.entries(M).map(([k, x]) => [k, Object.fromEntries(Object.entries(x).map(([v, y]) => [v, y.res]))]));
if (UPDATE) fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n');
const exp = JSON.parse(fs.readFileSync(EXP, 'utf8'));
for (const [k, x] of Object.entries(M)) {
  out.push(`## Korpus 5, „Unsichere Treffer“ ${k}`, '', `| Stand | ${KEYS.join(' | ')} |`, `|---|${KEYS.map(() => '---').join('|')}|`);
  for (const [v, y] of Object.entries(x)) out.push(`| ${v} | ${KEYS.map((q) => y.res[q]).join(' | ')} |`);
  out.push('');
  for (const q of KEYS.slice(1)) for (const [v, y] of Object.entries(x)) out.push(`- ${q} ${v}: ${(y.words[q] || []).join(', ') || '–'}`);
  out.push('');
  for (const v of Object.keys(V)) { const diff = KEYS.filter((q) => exp[k][v][q] !== got[k][v][q]); check(`Zahlen ${v} wie erwartet (${k})`, !diff.length, diff.map((q) => `${q} ${exp[k][v][q]} → ${got[k][v][q]}`).join('; ')); }
  const j = x.jetzt; const a = x['2.14.0'];
  check(`kein Name still (${k})`, j.res.still === 0, (j.words.still || []).join(', '));
  check(`kein Fehltreffer durch die Zusatzliste (${k})`, !j.gndBad.length, j.gndBad.join(', '));
  const old = new Set(a.words.fehltreffer || []);
  check(`q1 bis q8: kein Wort ersetzt, das 2.14.0 nicht ersetzt (${k})`, (j.words.fehltreffer || []).every((w) => old.has(w)), (j.words.fehltreffer || []).filter((w) => !old.has(w)).join(', '));
}

// ---------- 2. Namen-Prüfbank ----------
out.push('', '## Namen-Prüfbank', '');
const state = (v, name, satz, on) => {
  const text = satz.replace('X', name); const p = text.indexOf(name);
  const { r, rest } = run(v, [{ text }], on);
  if (r.hits.some((h) => h.on && h.type === 'person' && h.s <= p && h.e >= p + name.length)) return 'ersetzt';
  if (inAsk(new Set(rest.map((w) => w.key)), name)) return 'sammelfrage';
  // unsicherer Treffer, der im Moment aus ist: Das Tool fragt „Ist „X“ ein Name?“
  return r.hits.some((h) => h.type === 'person' && h.s <= p && h.e >= p + name.length) ? 'gefragt' : 'still';
};
for (const on of [true, false]) {
  out.push(`„Unsichere Treffer“ ${sw(on)}:`, '', '| Gruppe | Sätze | Stand | ersetzt | eigene Frage | Sammelfrage | still |', '|---|---|---|---|---|---|---|');
  const weaker = []; const stillNow = []; const lines = [];
  for (const [g, list] of [['Nachnamen', NACHNAMEN], ['Vornamen', VORNAMEN]]) {
    const names = [...new Set(list)];
    const cnt = Object.fromEntries(Object.keys(V).map((v) => [v, { ersetzt: 0, gefragt: 0, sammelfrage: 0, still: 0 }]));
    const quiet = Object.fromEntries(Object.keys(V).map((v) => [v, new Map()]));
    for (const n of names) for (const s of SAETZE) {
      const st = Object.fromEntries(Object.entries(V).map(([v, m]) => [v, state(m, n, s, on)]));
      for (const v of Object.keys(V)) { cnt[v][st[v]]++; if (st[v] === 'still') quiet[v].set(n, (quiet[v].get(n) || 0) + 1); }
      const rank = { still: 0, sammelfrage: 1, gefragt: 1, ersetzt: 2 };
      if (rank[st.jetzt] < rank[st['2.14.0']]) weaker.push(`${n}: ${s} ${st['2.14.0']} → ${st.jetzt}`);
    }
    for (const v of Object.keys(V)) { out.push(`| ${g} (${names.length}) | ${names.length * SAETZE.length} | ${v} | ${cnt[v].ersetzt} | ${cnt[v].gefragt} | ${cnt[v].sammelfrage} | ${cnt[v].still} |`); lines.push(`- ${g}, still in ${v} (Sätze von 4): ${[...quiet[v]].map(([n, c]) => `${n} ${c}`).join(', ') || '–'}`); }
    stillNow.push(...quiet.jetzt.keys());
  }
  out.push('', ...lines, '');
  check(`kein Name schwächer als in 2.14.0 (${sw(on)})`, !weaker.length, weaker.slice(0, 20).join('; '));
  // bekannte Grenze (README): nur diese Namen bleiben noch still
  const LIMIT = new Set((exp.grenze || []));
  if (!UPDATE) check(`still bleiben nur die bekannten Namen (${sw(on)})`, stillNow.every((n) => LIMIT.has(n)), stillNow.filter((n) => !LIMIT.has(n)).join(', '));
  else { got.grenze = [...new Set([...(got.grenze || []), ...stillNow])]; fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n'); }
}

// ---------- 3. Alltagstext ohne Namen ----------
const alltag = ALLTAG.split('\n').map((text) => ({ text }));
out.push('', '## Alltagstext ohne Namen', '', `${V.jetzt.d.tokenize(ALLTAG).filter((t) => t.word).length} Wörter.`, '');
for (const on of [true, false]) {
  const x = Object.fromEntries(Object.entries(V).map(([v, m]) => { const { r, rest } = run(m, alltag, on); const hs = r.hits.filter((h) => h.on && h.type === 'person'); return [v, { gnd: hs.filter((h) => h.origin === 'gnd').map((h) => r.fullText.slice(h.s, h.e)), all: hs.map((h) => r.fullText.slice(h.s, h.e)), rest: rest.map((w) => w.word) }]; }));
  for (const [v, y] of Object.entries(x)) out.push(`- ${v} (${sw(on)}): Fehltreffer der Zusatzliste ${y.gnd.length}: ${y.gnd.join(', ') || '–'}; alle Personen-Treffer ${y.all.length}; Sammelfrage ${y.rest.length}: ${y.rest.join(', ') || '–'}`);
  const had = new Set(x['2.14.0'].rest);
  out.push(`- neu in der Sammelfrage (${sw(on)}): ${x.jetzt.rest.filter((w) => !had.has(w)).join(', ') || '–'}`);
  const g = `alltag_${sw(on)}`; const val = { fehltreffer: x.jetzt.gnd, neu: x.jetzt.rest.filter((w) => !had.has(w)) };
  if (UPDATE) { got[g] = val; fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n'); }
  else check(`Alltagstext wie erwartet (${sw(on)})`, JSON.stringify(exp[g]) === JSON.stringify(val), JSON.stringify(val));
  check(`Alltagstext: kein Wort der Sammelfrage verloren (${sw(on)})`, x['2.14.0'].rest.every((w) => x.jetzt.rest.includes(w) || x.jetzt.gnd.includes(w)));
}

// ---------- 4. Listen ----------
out.push('', '## Namenslisten', '');
const A = V['2.14.0'].names; const N = V.jetzt.names; const L = (s) => s.split('|');
for (const k of ['FIRST', 'LAST', 'AMBIGUOUS', 'STOP', 'STOP_RAW', 'GND_LAST']) check(`${k} Zeichen für Zeichen wie 2.14.0`, A[k] === N[k]);
for (const [k, n] of [['GND_FIRST', 5713], ['GND_LAST', 28880], ['GND_ASK', 1442], ['GND_HERKUNFT', 139]]) {
  check(`${k}: ${n} Schlüssel`, L(N[k]).length === n, String(L(N[k]).length));
  const now = new Set(L(N[k])); check(`${k}: kein Schlüssel von 2.14.0 fehlt`, L(A[k]).every((x) => now.has(x)));
}
check('1.765 häufige Wörter verworfen', JSON.parse(fs.readFileSync(path.join(here, '../src/generated/names-report.json'), 'utf8')).gnd.haeufigeWoerterVerworfen === 1765);
const cnt = new Map();
for (const f of ['gnd-vornamen.txt', 'gnd-nachnamen.txt']) for (const l of fs.readFileSync(path.join(here, '../src/data', f), 'utf8').split('\n')) { const [w, c] = l.split('\t'); if (!w || !c) continue; for (const part of w.split(/\s+/)) { const k = fold(part); const e = cnt.get(k) || {}; const q = f.includes('vor') ? 'v' : 'n'; if (!(e[q] >= Number(c))) { e[q] = Number(c); e.w = e.w && Math.max(e.v || 0, e.n || 0) > Number(c) ? e.w : part; } cnt.set(k, e); } }
const fresh = (k) => { const o = new Set(L(A[k])); return L(N[k]).filter((x) => !o.has(x)); };
const max = (k) => Math.max((cnt.get(k) || {}).v || 0, (cnt.get(k) || {}).n || 0);
const table = (keys) => ['| Schlüssel | Datensätze als Vorname | als Nachname |', '|---|---|---|', ...[...keys].sort((x, y) => max(y) - max(x) || (x < y ? -1 : 1)).map((k) => `| ${k} | ${(cnt.get(k) || {}).v || '–'} | ${(cnt.get(k) || {}).n || '–'} |`)];
const F = fresh('GND_FIRST'); const Q = fresh('GND_ASK');
check('zurückgeholt: 16 „ersetzen“, 346 „Sammelfrage“', F.length === 16 && Q.length === 346, `${F.length}, ${Q.length}`);
// gestrichen geblieben: Namen der GND ab 100 Datensätzen, die in keiner Liste des Tools stehen und die der Filter „häufige Wörter“ streicht
const common = new Set(JSON.parse(fs.readFileSync(path.join(here, '../node_modules/@zxcvbn-ts/language-de/src/commonWords.json'), 'utf8')).map((w) => fold(w)));
const inTool = new Set(['FIRST', 'LAST', 'STOP', 'GND_FIRST', 'GND_LAST', 'GND_ASK'].flatMap((k) => L(N[k])));
const gone = [...cnt.keys()].filter((k) => common.has(k) && !inTool.has(k) && max(k) >= 100 && k.length >= 3);
fs.writeFileSync(path.join(here, 'ZURUECKGEHOLT-REPORT.md'), ['# Zurückgeholte Namen (Version 2.15.0)', '', 'Schlüssel (klein, ohne Umlaut-Punkte), die der Filter „häufige Wörter“ bis 2.14.0 gestrichen hat, mit der Zahl der GND-Datensätze. „–“: nicht in der Liste dieser Art.', '',
  `## Ersetzen (${F.length} Vornamen)`, '', ...table(F), '', `## Sammelfrage (${Q.length})`, '', ...table(Q), '', `## Gestrichen geblieben (ab 100 Datensätzen, ${gone.length})`, '', ...table(gone), ''].join('\n'));

// ---------- 5. Regeln einzeln ----------
// [Text, ersetzt, Sammelfrage, still]; ⇥ Tabulator, ⏎ Umbruch; Ausnahmen als fünfter Eintrag
out.push('', '## Regeln B1 bis B5, Nachtrag N1 bis N4', '');
for (const on of [true, false]) for (const [t0, rep, askW, still, exc] of [
  // B1 Ben
  ['Ben fehlt seit Montag.', 'Ben', '', ''], ['Bens Mutter ruft an.', 'Bens', '', ''], ['Mia, Ben, Emil', 'Ben', '', ''], ['Sitzplan⇥Ben⇥3b', 'Ben', '', ''], ['Ben⏎Mia', 'Ben', '', ''], ['Yusuf ben Salah und Mia', '', '', ''], ['Ben fehlt.', '', '', 'Ben', ['Ben']], ['Bens Heft', '', '', 'Bens', ['Bens']],
  // B2 Doppelnamen
  ['Heute fehlt Zeller-Müller.', 'Zeller-Müller', '', ''], ['Heute fehlt Zeller-Hofbauer.', '', 'Zeller,Hofbauer', ''], ['ZELLER-HOFBAUER fehlt.', '', 'ZELLER,HOFBAUER', ''], ['Heute fehlt Kühne-Binder.', '', 'Kühne,Binder', ''], ['Schubert-Reuter ruft an.', '', 'Schubert,Reuter', ''], ['Heute fehlt Anna-Barbara.', 'Anna-Barbara', '', ''],
  ['Heute kommt Zeller-Hofbauer.', '', '', 'Zeller-Hofbauer', ['Zeller-Hofbauer']], ['Wir lesen über Hans-Sachs-Preis und Nord-Süd-Gefälle.', '', '', 'Nord'],
  // B3 Richter
  ['Heute fehlt Richter.', '', 'Richter', ''], ['Kopie an Richter und Mia', '', 'Richter', ''], ['Der Richter sprach das Urteil.', '', '', 'Richter'], ['Ein Richter entscheidet.', '', '', 'Richter'], ['Wir sprachen mit dem Richter.', '', '', 'Richter'],
  // B4 mehrdeutige Wörter der Sammelfrage-Liste
  ['Storch kommt später.', '', 'Storch', ''], ['Heute fehlt Hummel.', '', 'Hummel', ''], ['Die Hummel fliegt.', '', '', 'Hummel'], ['Ein Specht klopft.', '', '', 'Specht'],
  // B5 Herkunfts- und Straßenwörter
  ['Termin mit Zeller Anna am Montag.', 'Zeller,Anna', '', ''], ['Das machte Zeller Dienst.', '', 'Zeller', ''], ['Aufsicht am⇥Zeller Klasse 3b', '', 'Zeller', ''], ['Wir sind im Nürnberger Zoo.', '', '', 'Nürnberger'], ['Sie wohnt in der Kirchberger Straße.', '', '', ''],
  // Nachtrag N1: nur Vornamen ab 500 Datensätzen ersetzen; die übrigen 46 fragen, auch hinter Artikel und Ortswort
  ['Hänsel und Gretel, Mickey Mouse, Uschi und Kati', '', 'Gretel,Mickey,Uschi,Kati', ''], ['Bing und Google', '', 'Bing', ''], ['Burton Jacken', '', 'Burton', ''], ['Flemming Stiefel', '', 'Flemming', ''], ['Lazarus stand auf.', '', 'Lazarus', ''],
  ['Die Susi kommt.', '', 'Susi', ''], ['Mit der Mascha reden.', '', 'Mascha', ''], ['Unsere Olli', '', 'Olli', ''], ['Beim Hajo', '', 'Hajo', ''], ['Post aus Uschis Klasse', '', 'Uschis', ''], ['Die Susi kommt.', '', '', 'Susi', ['Susi']], ['Die Storch steht da.', '', '', 'Storch'],
  // N2 „Ben“ vor einem großgeschriebenen Wort und in „Big Ben“
  ['Big Ben steht in London.', '', 'Ben', ''], ['Flughafen Ben Gurion', '', 'Ben', ''], ['Restaurant Ben GmbH', '', 'Ben', ''], ['Rechnung von Ben Schubert GmbH am Montag.', '', 'Ben', ''], ['Schülervertreter Ben', 'Ben', '', ''], ['Kindergarten Ben', 'Ben', '', ''], ['Verein Ben hilft e.V.', 'Ben', '', ''], ['Ben kommt morgen.', 'Ben', '', ''], ['Sitzordnung: Ben, Mia', 'Ben,Mia', '', ''], ['Heute kommt Ben Zeller.', 'Zeller', 'Ben', ''],
  // N3 Doppelname nur aus der Zusatzliste
  ['Drucker von Hewlett-Packard', '', 'Hewlett,Packard', ''], ['Wir fahren nach Clermont-Ferrand.', '', 'Clermont,Ferrand', ''], ['Schieder-Schwalenberg', '', 'Schieder,Schwalenberg', ''],
  // N4 Herkunftswort vor Vorname und weiterem Wort: nicht ersetzen, aber zeigen; ohne Artikel oder Präposition davor wie 2.14.0
  ['im Augsburger Paul Klee Haus', '', 'Augsburger', ''], ['die Regensburger Max Reger Schule', '', 'Regensburger', ''], ['beim Nürnberger Christian Markt', '', 'Nürnberger', ''], ['Das Nürnberger Max Morlock Stadion', '', 'Nürnberger', ''], ['Termin im Nürnberger Albrecht Dürer Haus', '', 'Nürnberger', ''], ['Unser Augsburger Florian Fest', '', 'Augsburger', ''],
  ['Termin mit Zeller Anna Müller', 'Anna,Müller', 'Zeller', ''], ['An Hofbauer Anna Klasse 3b', 'Anna', 'Hofbauer', ''], ['Heute kommt Zeller Anna Klasse 3b', 'Zeller,Anna', '', ''], ['Anruf von Hofbauer Lisa.', 'Hofbauer,Lisa', '', ''], ['Zeller Anna, Klasse 3b', 'Zeller,Anna', '', ''],
  // A
  ['Ulrike und Jochen kommen.', 'Ulrike,Jochen', '', ''], ['Heute fehlt Bergmann.', '', 'Bergmann', ''], ['Der Bergmann fuhr in die Grube.', '', '', 'Bergmann'],
]) {
  const t = t0.replace(/⏎/g, '\n').replace(/⇥/g, '\t');
  const { r, rest } = run(V.jetzt, [{ text: t }], on, exc);
  const isRep = (w) => { const p = t.indexOf(w); return p >= 0 && r.hits.some((h) => h.on && h.type === 'person' && h.s <= p && h.e >= p + w.length); };
  const asked = rest.map((w) => w.word); const S = (s) => s.split(',').filter(Boolean);
  const bad = [...S(rep).filter((w) => !isRep(w)).map((w) => `${w} nicht ersetzt`), ...S(askW).filter((w) => !asked.includes(w) || isRep(w)).map((w) => `${w} nicht (nur) in der Sammelfrage`), ...S(still).filter((w) => asked.includes(w) || isRep(w)).map((w) => `${w} nicht still`)];
  check(`„${t0}“: ${[rep && `ersetzt ${rep}`, askW && `Sammelfrage ${askW}`, still && `still ${still}`, exc && `Ausnahme ${exc}`].filter(Boolean).join('; ') || 'läuft'} (${sw(on)})`, !bad.length, bad.join(', '));
}

// „Name“ in der Sammelfrage bei einem Teil eines Doppelnamens: das ganze Wort wird ersetzt, die Frage ist damit erledigt;
// die Rücknahme (Name wieder aus der Liste) stellt den Zustand vorher her
for (const on of [true, false]) for (const w of ['Kühne', 'Binder']) {
  const an = (terms) => { const st = V.jetzt.d.defaultState(); st.settings.unsureOn = on; st.manualTerms = terms; const r = V.jetzt.d.analyze([{ text: 'Heute fehlt Kühne-Binder.' }], st);
    return `${r.hits.filter((h) => h.on).map((h) => r.fullText.slice(h.s, h.e)).join()}|${V.jetzt.rw.restWords([{ text: 'Heute fehlt Kühne-Binder.' }], r, [], known).map((x) => x.word).join()}`; };
  const got = [an([]), an([w]), an([])].join(' → ');
  check(`„Kühne-Binder“, „${w}“ als Name gewählt: ganzes Wort ersetzt, keine Frage mehr, Rücknahme (${sw(on)})`, got === '|Kühne,Binder → Kühne-Binder| → |Kühne,Binder', got);
}

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'KORPUS5-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
