// Dritter Messkorpus (seit Version 2.13.1, „Zusatzliste schärfen“): Beispiele des Guardians, Alltagstexte ohne Namen, bloße
// Namen (tests/korpus3/korpus3-quelle.mjs, alles erfunden). Zählweise wie korpus2-test: jeder Abschnitt einzeln. Abschnitte ohne
// ⟦…⟧ enthalten keine Namen, dort ist jeder Personen-Treffer ein Fehltreffer. Soll: tests/korpus3/erwartung.json (darin auch die
// Zahlen von 2.13.0). Dazu: Regeln C1 bis C4, Einstufungen, Sammelfrage; alles mit „Unsichere Treffer“ an und aus.
// Aufruf: node tests/korpus3-test.mjs <Ordner src von 2.12.1> <Ordner src von 2.13.0> [--update]   (Ergebnis: tests/KORPUS3-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const [S2121, S2130] = args.filter((a) => !a.startsWith('--'));
if (!S2130) { console.error('Aufruf: node tests/korpus3-test.mjs <src 2.12.1> <src 2.13.0> [--update]'); process.exit(2); }
const load = async (src) => ({ d: await import(pathToFileURL(path.join(src, 'core/detect.js')).href), names: await import(pathToFileURL(path.join(src, 'generated/names.js')).href),
});
const V = { '2.12.1': await load(path.resolve(S2121)), '2.13.0': await load(path.resolve(S2130)), jetzt: await load(path.resolve(here, '../src')) };
const { SECTIONS } = await import('./korpus3/korpus3-quelle.mjs');
const EXP = path.join(here, 'korpus3', 'erwartung.json');
const out = ['# Dritter Messkorpus und Einstufung der Zusatzliste (Version 2.13.1)', ''];
let ok = 0;
let total = 0;
const check = (name, good, detail = '') => { total++; if (good) ok++; out.push(`- ${good ? 'OK' : '**FEHLER**'}: ${name}${good || !detail ? '' : ` – ${detail}`}`); };

// ---------- 1. Messung ----------
const TITLES = new Set(['Dr', 'Dr.', 'Herr', 'Herrn', 'Frau']);
const KEYS = ['woerter', 'namenswoerter', 'ersetzt_sicher', 'ersetzt_mit_Frage', 'nur_Frage_aus', 'uebersehen', 'fehl_sicher', 'fehl_unsicher_an', 'fehl_unsicher_aus', 'Fragen'];
function parse(txt) {
  return txt.split('\n').map((p) => {
    let text = '';
    const spans = [];
    let pos = 0;
    for (const m of p.matchAll(/⟦([^⟧]*)⟧/g)) { text += p.slice(pos, m.index); spans.push([text.length, text.length + m[1].length]); text += m[1]; pos = m.index + m[0].length; }
    return { text: text + p.slice(pos), spans };
  });
}
function state(d, unsureOn) { const st = d.defaultState(); st.settings.unsureOn = unsureOn; return st; }
function measure({ d }, unsureOn) {
  const res = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const words = {};
  const gndBad = [];
  for (const [sec, txt] of Object.entries(SECTIONS)) {
    const units = parse(txt);
    const r = d.analyze(units.map((u) => ({ text: u.text })), state(d, unsureOn));
    res.Fragen += [...r.entities.values()].filter((en) => en.hits.some((x) => x.type === 'person' && x.cert === 'unsicher')).length;
    units.forEach((u, ui) => {
      const base = r.unitStarts[ui];
      for (const tk of d.tokenize(u.text)) {
        if (!tk.word || TITLES.has(tk.t)) continue;
        res.woerter++;
        const isName = u.spans.some(([s, e]) => tk.s >= s && tk.e <= e);
        if (isName) res.namenswoerter++;
        const h = r.hits.find((x) => x.s < base + tk.e && x.e > base + tk.s && (x.type === 'person' || isName));
        let cat = null;
        if (isName) cat = !h ? 'uebersehen' : h.on ? (h.cert === 'sicher' ? 'ersetzt_sicher' : 'ersetzt_mit_Frage') : 'nur_Frage_aus';
        else if (h) cat = h.cert === 'sicher' && h.on ? 'fehl_sicher' : h.on ? 'fehl_unsicher_an' : 'fehl_unsicher_aus';
        if (!cat) continue;
        if (!isName && h.origin === 'gnd') gndBad.push(`${tk.t} (${sec})`);
        res[cat]++;
        (words[cat] = words[cat] || []).push(`${tk.t} (${sec})`);
      }
    });
  }
  return { res, words, gndBad };
}
const M = Object.fromEntries([['an', true], ['aus', false]].map(([sw, on]) => [sw, Object.fromEntries(Object.entries(V).map(([v, m]) => [v, measure(m, on)]))]));
const got = Object.fromEntries(Object.entries(M).map(([sw, x]) => [sw, Object.fromEntries(Object.entries(x).map(([v, y]) => [v, y.res]))]));
if (UPDATE) fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n');
const exp = JSON.parse(fs.readFileSync(EXP, 'utf8'));
for (const [sw, x] of Object.entries(M)) {
  out.push(`## Messung, „Unsichere Treffer“ ${sw}`, '', `| Stand | ${KEYS.join(' | ')} |`, `|---|${KEYS.map(() => '---').join('|')}|`);
  for (const [v, y] of Object.entries(x)) out.push(`| ${v} | ${KEYS.map((k) => y.res[k]).join(' | ')} |`);
  out.push('');
  for (const k of KEYS.filter((q) => /_|uebersehen/.test(q))) for (const [v, y] of Object.entries(x)) out.push(`- ${k} ${v}: ${(y.words[k] || []).join(', ') || '–'}`);
  out.push('');
  for (const v of Object.keys(V)) {
    const diff = KEYS.filter((k) => exp[sw][v][k] !== got[sw][v][k]);
    check(`Zahlen ${v} wie erwartet (${sw})`, !diff.length, diff.map((k) => `${k} ${exp[sw][v][k]} → ${got[sw][v][k]}`).join('; '));
  }
}
// Pflichten aus dem Auftrag, unabhängig von der Erwartungsdatei
for (const [sw, x] of Object.entries(M)) {
  check(`fehl_sicher genau 3: Basar, Brett, Brett (${sw})`, (x.jetzt.words.fehl_sicher || []).map((w) => w.split(' ')[0]).join() === 'Basar,Brett,Brett');
  check(`kein Fehltreffer durch die Zusatzliste (${sw})`, !x.jetzt.gndBad.length, x.jetzt.gndBad.join(', '));
  check(`ersetzt_sicher mindestens 25 (${sw})`, x.jetzt.res.ersetzt_sicher >= 25);
  check(`keine Zahl schlechter als 2.12.1 (${sw})`, ['fehl_sicher', 'fehl_unsicher_an', 'fehl_unsicher_aus', 'Fragen', 'uebersehen'].every((k) => x.jetzt.res[k] <= x['2.12.1'].res[k]) && x.jetzt.res.ersetzt_sicher >= x['2.12.1'].res.ersetzt_sicher);
}

// ---------- 2. Einstufungen ----------
out.push('', '## Einstufungen', '');
const N = V.jetzt.names;
const alt = V['2.13.0'].names;
const set = (s) => new Set(s.split('|'));
const auto = set(N.GND_FIRST + '|' + N.GND_LAST);
const ask = set(N.GND_ASK);
const her = set(N.GND_HERKUNFT);
const vorher = set(alt.GND_FIRST + '|' + alt.GND_LAST);
const weg = [...vorher].filter((k) => !auto.has(k) && !ask.has(k));
// Version 2.15.0: dazu 362 Schlüssel, die der Filter „häufige Wörter“ gestrichen hatte (16 ersetzen, 346 Sammelfrage, 1 davon Herkunft)
const neuA = [...auto].filter((k) => !vorher.has(k)); const neuQ = [...ask].filter((k) => !vorher.has(k));
check(`von 37.201 Schlüsseln: ersetzen 34.577, Sammelfrage 1.096, weglassen 1.528; Herkunft 138; seit 2.15.0 dazu 16 ersetzen, 346 Sammelfrage, Herkunft 1`, vorher.size === 37201 && auto.size === 34577 + 16 && ask.size === 1096 + 346 && neuA.length === 16 && neuQ.length === 346 && weg.length === 1528 && her.size === 139 && [...her].filter((k) => !vorher.has(k)).join() === 'heiner', `${vorher.size}: ${auto.size}, ${ask.size}, ${weg.length}; ${her.size}`);
check('jeder Schlüssel hat genau eine Einstufung', ![...ask].some((k) => auto.has(k)) && [...her].every((k) => auto.has(k)));
for (const k of ['FIRST', 'LAST', 'AMBIGUOUS', 'STOP', 'STOP_RAW']) check(`${k} Zeichen für Zeichen wie 2.13.0`, alt[k] === N[k]);

// ---------- 3. Einzelfälle, „Unsichere Treffer“ an und aus ----------
out.push('', '## Einzelfälle', '');
for (const on of [true, false]) {
  const sw = `„Unsichere Treffer“ ${on ? 'an' : 'aus'}`;
  const run = (text) => { const units = [{ text }]; // ein Absatz, auch mit Umbruch darin (Word)
    const r = V.jetzt.d.analyze(units, state(V.jetzt.d, on)); const w = (x) => r.fullText.slice(x.s, x.e); return { gnd: r.hits.filter((h) => h.origin === 'gnd').map(w).join(), ask: r.gndAsk.map(w).join() }; };
  // Beispiele des Guardians: kein einziges Wort wird vom Schritt ersetzt
  for (let i = 1; i <= 10; i++) { const x = run(SECTIONS['g' + i]); check(`g${i}: kein Wort durch die Zusatzliste ersetzt (${sw})`, x.gnd === '', x.gnd); }
  for (const [text, gnd, askW] of [
    // C1 Abkürzungen
    ['Format DIN A4, ISO 9001 und BAG', '', ''], ['Es kam THIELEMANN an', 'THIELEMANN', ''],
    // C2 Straßen; seit 2.13.2 ohne Artikel oder Präposition davor gemerkt, sonst still
    ['Treffpunkt Thielemann Weg', '', 'Thielemann'], ['Treffpunkt: Kirchberger Straße 5', '', 'Kirchberger'], ['Treffpunkt: Mühlbacher Str. 5', '', 'Mühlbacher'],
    ['Halt am Thielemann Weg', '', ''], ['Sie wohnt in der Kirchberger Straße 5', '', ''], ['Treffpunkt ist die Mühlbacher Str. 5', '', ''], ['Es kommen Thielemann, Weg frei', 'Thielemann', ''],
    // C3 Herkunft
    ['Wir besuchen den Nürnberger Christkindlesmarkt', '', ''], ['Die Regensburger Beratungsstelle hilft', '', ''], ['Anwesend: Zeller, Nürnberger, Unterberger', 'Zeller,Nürnberger,Unterberger', ''],
    // C2/C3 nur nach einem Leerzeichen, nicht nach Zeilenumbruch oder Tabulator (Guardian, Fund 1)
    ['Anwesend:\nNürnberger\nRegensburger\nUnterberger\nZeller', 'Nürnberger,Regensburger,Unterberger,Zeller', ''], ['Nürnberger\tKlasse 3b', 'Nürnberger', ''],
    ['Heute hat Reisinger\nWeg zum Bus erklärt', 'Reisinger', ''], ['Reisinger\tPlatz 4', 'Reisinger', ''], ['Heute kommt Binder\nWeg zum Bus', '', 'Binder'], ['Nürnberger\u00a0Christkindlesmarkt', '', 'Nürnberger'], ['Wir besuchen den Nürnberger\u00a0Christkindlesmarkt', '', ''],
    // C4 Sammelfrage; „an“ und „außer“ sind keine Artikel (Guardian, Fund 2)
    ['Rückfrage an Hirschfeld wegen der Aufsicht', '', 'Hirschfeld'], ['Brief an Kühne', '', 'Kühne'], ['Alle außer Binder kommen', '', 'Binder'], ['Brief an den Binder', '', ''], ['Alle Binder kommen', '', ''],
    ['Mit Binder ist alles geklärt', '', 'Binder'], ['Heute fehlt Binders kleiner hund', '', 'Binders'], ['Der Binder liegt da', '', ''], ['Der neue Binder liegt da', '', 'Binder'],
    ...['in', 'nach', 'aus', 'über', 'bis', 'ab'].map((p) => [`Wir fahren ${p} Bamberg`, '', '']), ['Treffpunkt ist Bamberg', '', 'Bamberg'], ['Es kommt BONN an', '', ''],
  ]) { const x = run(text); check(`„${text.replace(/\n/g, '⏎').replace(/\t/g, '⇥')}“: ersetzt ${gnd || '–'}, gemerkt ${askW || '–'} (${sw})`, x.gnd === gnd && x.ask === askW, `${x.gnd || '–'} / ${x.ask || '–'}`); }
}

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'KORPUS3-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
