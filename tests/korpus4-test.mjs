// Vierter Messkorpus (seit Version 2.13.2, „Keine stillen Namen in der Zusatzliste“): stille Lücken aus dem Guardian-Bericht zu
// 2.13.1 und Gegenproben (tests/korpus4/korpus4-quelle.mjs, alles erfunden). Jeder Abschnitt einzeln. Jedes Namenswort ist ersetzt,
// steht in der Sammelfrage dieses Abschnitts (echte Wortliste des Tools) oder ist still. Alle anderen Wörter: Personen-Treffer
// (Fehltreffer) und Wörter in der Sammelfrage. „Unsichere Treffer“ an und aus. Soll: tests/korpus4/erwartung.json (mit den Zahlen
// von 2.12.1, 2.13.0 und 2.13.1). Dazu: Namenslisten wie 2.13.1 und jedes Beispiel aus den Guardian-Hinweisen einzeln.
// Aufruf: node tests/korpus4-test.mjs <src 2.12.1> <src 2.13.0> <src 2.13.1> [--update]   (Ergebnis: tests/KORPUS4-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pako from 'pako';
import { fold, umlautVariant } from '../src/core/fold.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const [S2121, S2130, S2131] = args.filter((a) => !a.startsWith('--'));
if (!S2131) { console.error('Aufruf: node tests/korpus4-test.mjs <src 2.12.1> <src 2.13.0> <src 2.13.1> [--update]'); process.exit(2); }
const load = async (src) => { const m = (f) => import(pathToFileURL(path.join(path.resolve(src), f)).href); return { d: await m('core/detect.js'), rw: await m('core/restwoerter.js'), names: await m('generated/names.js') }; };
const V = { '2.12.1': await load(S2121), '2.13.0': await load(S2130), '2.13.1': await load(S2131), jetzt: await load(path.resolve(here, '../src')) };
const { SECTIONS } = await import('./korpus4/korpus4-quelle.mjs');
const EXP = path.join(here, 'korpus4', 'erwartung.json');
const b64 = fs.readFileSync(path.join(here, '../src/generated/woerter.b64'), 'utf8');
const dict = V.jetzt.rw.makeDict(new TextDecoder().decode(pako.inflateRaw(Buffer.from(b64, 'base64'))));
const known = (w, f) => V.jetzt.rw.isKnown(dict, w, f);
const out = ['# Vierter Messkorpus: stille Namen (Version 2.13.2)', ''];
let ok = 0;
let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };

function parse(txt) {
  return txt.split('\n').map((p) => {
    let text = '';
    const spans = [];
    let pos = 0;
    for (const m of p.matchAll(/⟦([^⟧]*)⟧/g)) { text += p.slice(pos, m.index); spans.push([text.length, text.length + m[1].length]); text += m[1]; pos = m.index + m[0].length; }
    return { text: text + p.slice(pos), spans };
  });
}
function run(v, units, on) {
  const st = v.d.defaultState();
  st.settings.unsureOn = on;
  const r = v.d.analyze(units, st);
  return { r, rest: v.rw.restWords(units, r, [], known) };
}

// ---------- 1. Messung ----------
const KEYS = ['namenswoerter', 'ersetzt', 'sammelfrage', 'still', 'fehltreffer', 'andere_in_sammelfrage'];
function measure(v, on) {
  const res = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const words = {};
  const add = (k, w) => { res[k]++; (words[k] = words[k] || []).push(w); };
  let gndBad = 0;
  for (const [sec, txt] of Object.entries(SECTIONS)) {
    const units = parse(txt);
    const { r, rest } = run(v, units.map((u) => ({ text: u.text })), on);
    const asked = new Set(rest.map((w) => w.key));
    const names = new Set();
    units.forEach((u, ui) => {
      const base = r.unitStarts[ui];
      for (const tk of v.d.tokenize(u.text)) {
        if (!tk.word) continue;
        const isName = u.spans.some(([s, e]) => tk.s >= s && tk.e <= e);
        const h = r.hits.find((x) => x.on && x.type === 'person' && x.s < base + tk.e && x.e > base + tk.s);
        if (isName) {
          names.add(fold(tk.t));
          res.namenswoerter++;
          add(h ? 'ersetzt' : asked.has(fold(tk.t)) ? 'sammelfrage' : 'still', `${tk.t} (${sec})`);
        } else if (h) { add('fehltreffer', `${tk.t} (${sec})`); if (h.origin === 'gnd') gndBad++; }
      }
    });
    for (const w of rest) if (!names.has(w.key)) add('andere_in_sammelfrage', `${w.word} (${sec})`);
  }
  return { res, words, gndBad };
}
const M = Object.fromEntries([['an', true], ['aus', false]].map(([sw, on]) => [sw, Object.fromEntries(Object.entries(V).map(([v, m]) => [v, measure(m, on)]))]));
const got = Object.fromEntries(Object.entries(M).map(([sw, x]) => [sw, Object.fromEntries(Object.entries(x).map(([v, y]) => [v, y.res]))]));
if (UPDATE) fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n');
const exp = fs.existsSync(EXP) ? JSON.parse(fs.readFileSync(EXP, 'utf8')) : got;
for (const [sw, x] of Object.entries(M)) {
  out.push(`## Messung, „Unsichere Treffer“ ${sw}`, '', `| Stand | ${KEYS.join(' | ')} |`, `|---|${KEYS.map(() => '---').join('|')}|`);
  for (const [v, y] of Object.entries(x)) out.push(`| ${v} | ${KEYS.map((k) => y.res[k]).join(' | ')} |`);
  out.push('');
  for (const k of KEYS.slice(1)) for (const [v, y] of Object.entries(x)) out.push(`- ${k} ${v}: ${(y.words[k] || []).join(', ') || '–'}`);
  out.push('');
  for (const v of Object.keys(V)) {
    const diff = KEYS.filter((k) => exp[sw][v][k] !== got[sw][v][k]);
    check(`Zahlen ${v} wie erwartet (${sw})`, !diff.length, diff.map((k) => `${k} ${exp[sw][v][k]} → ${got[sw][v][k]}`).join('; '));
  }
  // Pflichten aus dem Auftrag, unabhängig von der Erwartungsdatei
  const j = x.jetzt;
  check(`kein Name still (${sw})`, j.res.still === 0, (j.words.still || []).join(', '));
  check(`höchstens 1 Fehltreffer durch die Zusatzliste (${sw})`, j.gndBad <= 1, (j.words.fehltreffer || []).join(', '));
  const count = (sec) => (SECTIONS[sec].match(/⟦/g) || []).length;
  for (const sec of ['n1', 'n2']) check(`${sec}: alle Namen ersetzt (${sw})`, (j.words.ersetzt || []).filter((w) => w.endsWith(`(${sec})`)).length === count(sec));
  check(`„Reisinger“ vor „weg“ ersetzt (${sw})`, run(V.jetzt, [{ text: 'Heute ist Reisinger weg.' }], sw === 'an').r.hits.some((h) => h.on && h.s === 10 && h.e === 19));
}

// ---------- 2. Listen ----------
out.push('', '## Namenslisten', '');
// Version 2.15.0 ergänzt drei Listen (Namen, die der Filter „häufige Wörter“ gestrichen hatte); kein Schlüssel fällt weg
const PLUS = { GND_FIRST: 16, GND_ASK: 346, GND_HERKUNFT: 1 };
for (const k of new Set([...Object.keys(V['2.13.1'].names), ...Object.keys(V.jetzt.names)])) {
  const a = V['2.13.1'].names[k]; const n = V.jetzt.names[k];
  if (k === 'GND_ASK_FIRST') { const ask = new Set(V.jetzt.names.GND_ASK.split('|')); check('GND_ASK_FIRST (neu in 2.15.0): 46 Schlüssel, alle in GND_ASK', n.split('|').length === 46 && n.split('|').every((x) => ask.has(x))); continue; }
  if (k === 'GND_AFTER') { // neu in 3.1.0: Regel hier nachgerechnet
    const N = V.jetzt.names; const cnt = new Map();
    for (const l of fs.readFileSync(path.join(here, '../src/data/gnd-nachnamen.txt'), 'utf8').split('\n')) { const [w, c] = l.split('\t'); if (w) cnt.set(fold(w), Math.max(cnt.get(fold(w)) || 0, Number(c))); }
    const other = new Set(['FIRST', 'LAST', 'GND_FIRST', 'GND_LAST', 'GND_ASK', 'STOP'].flatMap((x) => N[x].split('|')));
    const soll = N.AMBIGUOUS.split('|').filter((x) => !other.has(x) && [...x].length >= 3 && (cnt.get(x) || 0) >= 250 && !['kind', 'gluck', 'grund', 'ende'].includes(x)).sort();
    check('GND_AFTER (neu in 3.1.0): 73 Schlüssel, genau nach der Regel', soll.length === 73 && soll.join('|') === n, `${soll.length} / ${n.split('|').length}`); continue;
  }
  if (k === 'COMMON_ASK') continue; // mit COMMON_NONAME geprüft
  if (k === 'COMMON_NONAME') { // neu in 3.2.0: Regel hier nachgerechnet (Zusammensetzungen: eigene Zählung über alle Trennstellen)
    const N = V.jetzt.names; const cnt = new Map();
    for (const f of ['vornamen', 'nachnamen']) for (const l of fs.readFileSync(path.join(here, `../src/data/gnd-${f}.txt`), 'utf8').split('\n')) { const [w, c] = l.split('\t'); if (w) for (const y of [fold(w), fold(umlautVariant(w) || w)]) cnt.set(y, Math.max(cnt.get(y) || 0, Number(c))); }
    const D = createRequire(import.meta.url)('all-the-german-words').map((w) => w.normalize('NFC'));
    const all = new Set(D.map((w) => w.toLowerCase())); const low = new Set(D.filter((w) => w[0] === w[0].toLowerCase()).map((w) => w.toLowerCase()));
    const forms = new Map(); for (const l of all) { const y = fold(l); if (!forms.has(y)) forms.set(y, []); forms.get(y).push(l); }
    const uml = (y) => y.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
    const formsOf = (y) => [...new Set([...(forms.get(y) || []), ...(uml(y) !== y ? (forms.get(uml(y)) || []).filter((f) => /[äöü]/.test(f)) : [])])];
    const other = new Set(['FIRST', 'LAST', 'GND_FIRST', 'GND_LAST', 'GND_ASK', 'STOP', 'AMBIGUOUS'].flatMap((x) => N[x].split('|')));
    const src = JSON.parse(fs.readFileSync(path.join(here, '../node_modules/@zxcvbn-ts/language-de/src/commonWords.json'), 'utf8')).map((w) => fold(w));
    const soll = [...new Set([...src.filter((x) => [...x].length >= 3 && !other.has(x) && (cnt.get(x) || 0) < 250 && formsOf(x).length), 'deutsch', 'hunger'])].sort();
    const FUGE = ['', 's', 'es', 'n', 'en', 'e', 'er']; const isW = (x) => x.length >= 3 && all.has(x);
    const need = new Set(soll.flatMap(formsOf)); const comp = new Map(); const inc = (x) => comp.set(x, (comp.get(x) || 0) + 1);
    for (const w of all) for (let i = 3; i <= w.length - 3; i++) {
      const h = w.slice(0, i); const t = w.slice(i);
      if (need.has(t) && FUGE.some((g) => h.endsWith(g) && isW(h.slice(0, h.length - g.length)))) inc(t);
      if (need.has(h) && FUGE.some((g) => t.startsWith(g) && isW(t.slice(g.length)))) inc(h);
    }
    const cntL = new Map(); for (const l of fs.readFileSync(path.join(here, '../src/data/gnd-nachnamen.txt'), 'utf8').split('\n')) { const [w, c] = l.split('\t'); if (w) for (const y of [fold(w), fold(umlautVariant(w) || w)]) cntL.set(y, Math.max(cntL.get(y) || 0, Number(c))); }
    const EXTRA = ['beethoven', 'hitler', 'shakespeare', 'stalin', 'steuermann', 'bootsmann', 'balken', 'besen', 'braten', 'esel', 'floh', 'graben', 'hals', 'kissen', 'knochen', 'leim', 'ofen', 'pinsel', 'riemen', 'schinken', 'schlussel', 'stab', 'trommel', 'weizen', 'zwiebel', 'gurke', 'daumen', 'elend'];
    const ask = soll.filter((x) => (cnt.get(x) || 0) >= 20 || (x.endsWith('s') && !N.STOP.split('|').includes(x.slice(0, -1)) && (cntL.get(x.slice(0, -1)) || 0) >= 20) || EXTRA.includes(x) || !(formsOf(x).some((f) => low.has(f)) || Math.max(0, ...formsOf(x).map((f) => comp.get(f) || 0)) >= 3));
    check(`COMMON_NONAME (neu in 3.2.0): 16.336 Schlüssel, genau nach der Regel`, soll.length === 16336 && soll.join('|') === n, `${soll.length} / ${n.split('|').length}`);
    check(`COMMON_ASK (neu in 3.2.0): 2.614 Schlüssel, genau nach der Regel`, ask.length === 2614 && ask.join('|') === N.COMMON_ASK, `${ask.length} / ${N.COMMON_ASK.split('|').length}`); continue;
  }
  if (!PLUS[k]) { check(`${k} Zeichen für Zeichen wie 2.13.1`, a !== undefined && a === n); continue; }
  const now = new Set((n || '').split('|')); const was = (a || '').split('|');
  check(`${k} wie 2.13.1, dazu ${PLUS[k]} Schlüssel (2.15.0)`, was.every((x) => now.has(x)) && now.size === was.length + PLUS[k], `${was.length} → ${now.size}`);
}

// ---------- 3. Beispiele aus den Guardian-Hinweisen zu 2.13.1, Gegenproben ----------
// [Text, Wörter, die ersetzt sind, Wörter in der Sammelfrage, Wörter, die still bleiben]; ⏎ Umbruch im Absatz, ⇥ Tabulator
out.push('', '## Einzelfälle', '');
for (const on of [true, false]) for (const [text, rep, askW, still] of [
  // Lauf 1, Hinweis 3
  ['Hofbauer Klasse 3b', '', 'Hofbauer', ''], ['Heute hat Zeller Dienst.', '', 'Zeller', ''], ['Heute hat Nürnberger Aufsicht.', '', 'Nürnberger', ''], ['Sieber Anna', 'Sieber,Anna', '', ''],
  // Lauf 1, Hinweis 4
  ['Heute ist Reisinger weg.', 'Reisinger', '', ''], ['Hat Reisinger Platz im Bus?', '', 'Reisinger', ''], ['Heute ist Thielemann weg.', 'Thielemann', '', ''],
  // Lauf 1, Hinweis 6 (die Zahl der Stellen steht unten)
  ['Anfrage bei Binder.⏎Der Binder kommt, Binders Heft fehlt.⏎Anwesend: Rosenberg, BINDER', '', 'Binder,Binders,Rosenberg', ''],
  // Lauf 2, Hinweis 1
  ['Zellers Mutter ruft an.', 'Zellers', '', ''], ['Heute fehlt Zellers Heft.', 'Zellers', '', ''], ['Nürnbergers Heft', 'Nürnbergers', '', ''], ['Unterbergers Mutter', 'Unterbergers', '', ''], ['Reisingers Platz ist frei.', '', 'Reisingers', ''],
  // Lauf 2, Hinweis 2
  ['Das übernehmen Kühne und das sagte Binder.', '', 'Kühne,Binder', ''], ['Das machte Hartung.', '', 'Hartung', ''], ['Das hatte Rosenberg gemeldet.', '', 'Rosenberg', ''], ['Alle ohne Binder', '', 'Binder', ''], ['Das Kind, das neben Kühne sitzt', '', 'Kühne', ''], ['Alle außer Binder', '', 'Binder', ''],
  // Lauf 2, Hinweis 3
  ['Mit freundlichen Grüßen, Ihre Rosenberg', '', 'Rosenberg', ''], ['Mit freundlichen Grüßen⏎Ihre⏎Kühne', '', 'Kühne', ''], ['Mit freundlichen Grüßen⏎Ihr⏎Binder', '', 'Binder', ''], ['Abwesend sind alle⏎Binder⏎Kühne', '', 'Binder,Kühne', ''], ['Dienst ab⏎Kühne', '', 'Kühne', ''], ['Vertretung ab⇥Kühne', '', 'Kühne', ''], ['Dienst ab⇥Kühne', '', 'Kühne', ''],
  // Lauf 2, Hinweis 4
  ['Zeller Anna, Klasse 3b', 'Zeller,Anna', '', ''], ['Hofbauer Lisa', 'Hofbauer,Lisa', '', ''], ['Nürnberger Regensburger Unterberger', 'Unterberger', 'Nürnberger,Regensburger', ''],
  // Gegenproben: hinter Artikel, Begleiter, Präposition bleibt es still
  ['Wir sind im Nürnberger Zoo.', '', '', 'Nürnberger'], ['Sie liegt an der Kirchberger Straße.', '', 'Kirchberger', ''], ['Halt am Reisinger Weg', '', '', 'Reisinger'], ['Adresse: Leipziger Str. 12', '', 'Leipziger', ''],
  ['Der Binder liegt da', '', '', 'Binder'], ['Der\u00a0Binder liegt da', '', '', 'Binder'], ['ihre Rosenberg', '', '', 'Rosenberg'], ['Reise nach Bamberg', '', '', 'Bamberg'], ['Der neue Prüfer ist streng.', '', 'Prüfer', ''],
]) {
  const t = text.replace(/⏎/g, '\n').replace(/⇥/g, '\t');
  const { r, rest } = run(V.jetzt, [{ text: t }], on);
  const isRep = (w) => { const p = t.search(new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'u')); return p >= 0 && r.hits.some((h) => h.on && h.type === 'person' && h.s <= p && h.e >= p + w.length - (/s$/.test(w) ? 1 : 0)); };
  const asked = rest.map((w) => w.word);
  const L = (s) => s.split(',').filter(Boolean);
  const bad = [...L(rep).filter((w) => !isRep(w)).map((w) => `${w} nicht ersetzt`), ...L(askW).filter((w) => !asked.includes(w) || isRep(w)).map((w) => `${w} nicht (nur) in der Sammelfrage`), ...L(still).filter((w) => asked.includes(w) || isRep(w)).map((w) => `${w} nicht still`)];
  check(`„${text}“: ${[rep && `ersetzt ${rep}`, askW && `Sammelfrage ${askW}`, still && `still ${still}`].filter(Boolean).join('; ')} (${on ? 'an' : 'aus'})`, !bad.length, bad.join(', '));
}
for (const on of [true, false]) {
  const { rest } = run(V.jetzt, [{ text: 'Anfrage bei Binder. Der Binder kommt, Binders Heft fehlt. Anwesend: Rosenberg, BINDER' }], on);
  const s = rest.map((w) => `${w.word} ${w.count}`).join(', ');
  check(`Zahl der Stellen: Binder 3, Binders 1, Rosenberg 1 (${on ? 'an' : 'aus'})`, s === 'Binder 3, Binders 1, Rosenberg 1', s);
}

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'KORPUS4-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
