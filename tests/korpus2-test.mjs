// Zweiter Messkorpus (seit Version 2.13.0, Zusatzliste Namen): zwölf erfundene Texte, tests/korpus2/korpus2-quelle.mjs.
// Zählweise anders als korpus-test: JEDER Abschnitt wird einzeln analysiert (wie zwölf eigene Dokumente).
// Gemessen mit „Unsichere Treffer“ an und aus; Soll: tests/korpus2/erwartung.json (darin auch die Zahlen von 2.12.1).
// Dazu: Einrichtungen wie in 2.12.1, Entscheidungen des Nutzers („Nein“, Ausnahme, Abwählen), Genitiv, bisherige Listen
// unverändert, Rückbau der zwölf Texte exakt (rückbaufähig).
// Aufruf: node tests/korpus2-test.mjs <Ordner src von 2.12.1> [--update]   (Ergebnis: tests/KORPUS2-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const OLD_SRC = args.find((a) => !a.startsWith('--'));
if (!OLD_SRC) { console.error('Aufruf: node tests/korpus2-test.mjs <Ordner src von 2.12.1> [--update]'); process.exit(2); }
const load = async (src) => ({ d: await import(pathToFileURL(path.join(src, 'core/detect.js')).href), names: await import(pathToFileURL(path.join(src, 'generated/names.js')).href), 
  rev: await import(pathToFileURL(path.join(src, 'core/reversible.js')).href), restore: await import(pathToFileURL(path.join(src, 'core/restore.js')).href) });
const neu = await load(path.resolve(here, '../src'));
const alt = await load(path.resolve(OLD_SRC));
const { SECTIONS } = await import('./korpus2/korpus2-quelle.mjs');
const EXP = path.join(here, 'korpus2', 'erwartung.json');

const out = ['# Zweiter Messkorpus und Zusatzliste Namen (Version 2.13.0)', ''];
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
function state(d, unsureOn, mode) { const st = d.defaultState(); st.settings.unsureOn = unsureOn; if (mode) st.settings.mode = mode; return st; }
function measure({ d }, unsureOn) {
  const res = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const words = {};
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
        res[cat]++;
        (words[cat] = words[cat] || []).push(`${tk.t} (${sec})`);
      }
    });
  }
  return { res, words };
}
const M = { 'an': [measure(alt, true), measure(neu, true)], 'aus': [measure(alt, false), measure(neu, false)] };
const got = Object.fromEntries(Object.entries(M).map(([k, [a, n]]) => [k, { '2.12.1': a.res, jetzt: n.res }]));
if (UPDATE) fs.writeFileSync(EXP, JSON.stringify(got, null, 2) + '\n');
const exp = JSON.parse(fs.readFileSync(EXP, 'utf8'));
for (const [sw, [a, n]] of Object.entries(M)) {
  out.push(`## Messung, „Unsichere Treffer“ ${sw}`, '', `| Stand | ${KEYS.join(' | ')} |`, `|---|${KEYS.map(() => '---').join('|')}|`,
    `| 2.12.1 | ${KEYS.map((k) => a.res[k]).join(' | ')} |`, `| jetzt | ${KEYS.map((k) => n.res[k]).join(' | ')} |`, '');
  for (const k of KEYS.filter((x) => /_|uebersehen/.test(x))) out.push(`- ${k} 2.12.1: ${(a.words[k] || []).join(', ') || '–'}`, `- ${k} jetzt: ${(n.words[k] || []).join(', ') || '–'}`);
  out.push('');
  for (const v of ['2.12.1', 'jetzt']) {
    const diff = KEYS.filter((k) => exp[sw][v][k] !== got[sw][v][k]);
    check(`Zahlen ${v} wie erwartet (${sw})`, !diff.length, diff.map((k) => `${k} ${exp[sw][v][k]} → ${got[sw][v][k]}`).join('; '));
  }
  // Grenzen aus dem Auftrag, unabhängig von der Erwartungsdatei
  check(`keine Zahl schlechter als 2.12.1 (${sw})`, ['fehl_sicher', 'fehl_unsicher_an', 'fehl_unsicher_aus', 'Fragen', 'uebersehen'].every((k) => n.res[k] <= a.res[k])
    && n.res.ersetzt_sicher >= a.res.ersetzt_sicher && n.res.ersetzt_mit_Frage >= a.res.ersetzt_mit_Frage);
  out.push('');
}
check('höchstens 5 Namen übersehen („Unsichere Treffer“ an)', M.an[1].res.uebersehen <= 5);

// ---------- 2. Bisherige Listen unverändert ----------
out.push('', '## Listen', '');
for (const k of ['FIRST', 'LAST', 'AMBIGUOUS', 'STOP', 'STOP_RAW']) check(`${k} Zeichen für Zeichen wie 2.12.1`, alt.names[k] === neu.names[k]);
const oldKeys = new Set([...neu.names.FIRST.split('|'), ...neu.names.LAST.split('|')]);
const gf = neu.names.GND_FIRST.split('|');
const gl = neu.names.GND_LAST.split('|');
check(`Zusatzliste (${gf.length} + ${gl.length} Schlüssel) ohne Schlüssel der bisherigen Listen und ohne Doppelte`, ![...gf, ...gl].some((k) => oldKeys.has(k)) && new Set([...gf, ...gl]).size === gf.length + gl.length);

// ---------- 3. Einzelfälle, „Unsichere Treffer“ an und aus ----------
out.push('', '## Einzelfälle', '');
function render(v, text, st) {
  const units = text.split('\n').map((t) => ({ text: t }));
  const r = v.d.analyze(units, st);
  const reps = v.d.replacementsByUnit(r, units);
  return { r, text: units.map((u, i) => v.d.applyReplacements(u.text, reps[i])).join('\n') };
}
// Antwort „Nein“ auf jede Einrichtungs-Frage (wie die Oberfläche: Umschaltung je Stelle, dann neu rechnen)
function nein(v, text, st) {
  for (const h of render(v, text, st).r.hits) if (h.type === 'org' && h.auto) st.overrides[h.key] = false;
  return render(v, text, st);
}
for (const on of [true, false]) {
  const sw = `„Unsichere Treffer“ ${on ? 'an' : 'aus'}`;
  const orgsOf = (r) => JSON.stringify(r.hits.filter((h) => h.type === 'org').map((h) => [h.s, h.e, h.on, h.label]));
  // Texte, in denen 2.12.1 eine Einrichtung findet
  const B = 'Die offene Ganztagsschule mit „Brandner lern und spiel“\nWeitere Informationen zur OGTS von Brandner lern und spiel finden Sie hier.';
  for (const t of ['Grundschule am Mühlbach', 'Wir sind an der Grundschule am Mühlbach.', 'Gymnasium Kirchberg Tannhofen', 'Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Wir besuchen das Gymnasium Mühlbach Tannhofen.', B]) {
    const a = render(alt, t, state(alt.d, on));
    const n = render(neu, t, state(neu.d, on));
    const short = t.replace(/\n[^]*/, ' …');
    check(`2.12.1 findet eine Einrichtung in „${short}“ (${sw})`, a.r.hits.some((h) => h.type === 'org' && h.auto));
    check(`Einrichtungen in „${short}“ wie 2.12.1 (${sw})`, orgsOf(a.r) === orgsOf(n.r), `${a.text} / ${n.text}`);
    check(`Ausgabe „${short}“ wie 2.12.1 (${sw}): „${n.text.replace(/\n/g, ' ⏎ ')}“`, a.text === n.text, a.text);
    check(`„${short}“ nach „Nein“ bleibt ganz stehen, wie 2.12.1 (${sw})`, nein(neu, t, state(neu.d, on)).text === t && nein(alt, t, state(alt.d, on)).text === t, nein(neu, t, state(neu.d, on)).text);
  }
  // „Nein“ gilt für die Stellen der Einrichtung; derselbe Name an anderer Stelle wird ersetzt
  const far = B + '\nSpäter rief Brandner an.';
  const farOut = nein(neu, far, state(neu.d, on)).text;
  check(`Name außerhalb der Einrichtung nach „Nein“ ersetzt (${sw})`, farOut.startsWith(B) && !/Brandner an\.$/.test(farOut), farOut);
  // neuer Schritt: Grundform, Genitiv, gleiche Person; keine andere Endung
  const p = render(neu, 'Thielemann kam. Später ging Thielemann. Thielemanns kleiner hund blieb.', state(neu.d, on));
  check(`Thielemann, Thielemanns: dieselbe Person (${sw})`, p.text === 'Person A kam. Später ging Person A. Person As kleiner hund blieb.' && p.r.entities.size === 1, p.text);
  check(`Herkunft „gnd“, sicher, an (${sw})`, p.r.hits.every((h) => h.origin === 'gnd' && h.cert === 'sicher' && h.on));
  check(`kleingeschrieben und andere Endungen: kein Treffer (${sw})`, !render(neu, 'die Eltern, thielemann, Thielemannen', state(neu.d, on)).r.hits.length);
  // Entscheidungen des Nutzers
  const ex = state(neu.d, on); ex.exceptions = ['Thielemann'];
  check(`Ausnahme gilt auch für den Genitiv (${sw})`, render(neu, 'Thielemann und Thielemanns hund', ex).text === 'Thielemann und Thielemanns hund');
  // Ausnahme aus mehreren Wörtern oder ein Wort einer Einrichtung (Guardian-Lauf 1, Fund 1): alles bleibt stehen wie in 2.12.1
  for (const [t, e] of [['Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Gymnasium Kirchberg Tannhofen'], ['Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Tannhofen'],
    ['Wir besuchen das Gymnasium Kirchberg Tannhofen.', 'Kirchberg'],
    ...['Gymnasium Mühlbach Tannhofen', 'Tannhofen', 'Mühlbach'].map((e) => ['Wir besuchen das Gymnasium Mühlbach Tannhofen.', e]), [B, 'Brandner lern und spiel'], ['Die Seite von Brandner lern und spiel ist neu.', 'Brandner lern und spiel']]) {
    const [a, n] = [alt, neu].map((v) => { const st = state(v.d, on); st.exceptions = [e]; return render(v, t, st).text; });
    check(`Ausnahme „${e}“ in „${t.replace(/\n[^]*/, ' …')}“: bleibt ganz stehen, wie 2.12.1 (${sw})`, n === t && a === t, n);
  }
  // seit 2.13.1 mit „Mühlbach“ (Einstufung „ersetzen“); „Kirchberg“ steht jetzt nur noch in der Sammelfrage
  const ex2 = state(neu.d, on); ex2.exceptions = ['Gymnasium Mühlbach Tannhofen'];
  check(`Ausnahme gilt nicht für den Namen an anderer Stelle (${sw})`, /^Gymnasium Mühlbach Tannhofen\nSpäter rief Person A an\.$/.test(render(neu, 'Gymnasium Mühlbach Tannhofen\nSpäter rief Mühlbach an.', ex2).text));
  // Hinweis „Hier könnte eine Einrichtung stehen“ bleibt, wenn nur ein Teil ersetzt ist (Guardian-Lauf 1, Fund 2). Zählt wie die
  // Oberfläche (orgHintPlaces, freeSpans): blocked bleibt, solange keine Einrichtung die Stelle ersetzt
  const hints = (r) => r.orgWeak.filter((w) => { const a = r.unitStarts[w.unit] + w.s; const b = r.unitStarts[w.unit] + w.e; return !r.hits.some((h) => h.on && h.s < b && h.e > a && (!w.blocked || h.type === 'org')); }).length;
  for (const [t, want] of [['Heute gehen wir in den „Mühlbach Pavillon“ und essen dort.', 1], ['Heute trafen wir uns bei „Brandner Quirlzimt“ im Hof.\nDie Kinder mögen „Mühlbach Quirlzimt Pavillon“ sehr.', 2]]) {
    const a = hints(render(alt, t, state(alt.d, on)).r);
    const n = render(neu, t, state(neu.d, on));
    check(`Hinweis auf mögliche Einrichtung bleibt: ${want} (${sw})`, a === want && hints(n.r) === want && n.r.hits.some((h) => h.origin === 'gnd'), `${a} / ${hints(n.r)}`);
  }
  // dasselbe mit einem mehrdeutigen Wort daneben (Guardian-Lauf 2, Fund 1): „Nein“ schaltet dessen Treffer aus, ohne neu zu rechnen
  for (const t of ['Heute gehen wir in den „Winter Mühlbach“ und essen dort.', 'Heute gehen wir in den „Mühlbach Koch“ und essen dort.']) for (const val of [false, true]) {
    const [a, n] = [alt, neu].map((v) => { const { r } = render(v, t, state(v.d, on)); for (const h of r.hits) if (/^(Winter|Koch)$/.test(r.fullText.slice(h.s, h.e))) h.on = val; return hints(r); });
    check(`Hinweis bei ${t.match(/„.*“/)[0]}, Frage ${val ? '„Ja“' : '„Nein“'}: wie 2.12.1 (${sw})`, n === a && a === (val ? 0 : 1), `${a} / ${n}`);
  }
  const off = state(neu.d, on); off.overrides['0:10'] = false;
  check(`Abwählen einer Stelle gilt nur dort (${sw})`, /^Thielemann und Person /.test(render(neu, 'Thielemann und Thielemann', off).text), render(neu, 'Thielemann und Thielemann', off).text);
  const mg = state(neu.d, on); mg.merges = { 'S|thielemann': 'S|gesine' };
  check(`Zusammenführen wirkt (${sw})`, render(neu, 'Gesine und Thielemann', mg).r.entities.size === 1);
}

// ---------- 4. Rückbau exakt; Schlüssel aus 2.12.1 baut mit der jetzigen Version zurück und umgekehrt ----------
out.push('', '## Rückbau (rückbaufähig)', '');
// a anonymisiert (rückbaufähig) und schreibt den Schlüssel, b baut zurück
function buildRoundtrip(a, b, orig, on) {
  const units = orig.map((text) => ({ text }));
  const r = a.d.analyze(units, state(a.d, on, a.rev.MODE_REVERSIBLE));
  const reps = a.d.replacementsByUnit(r, units);
  const anon = orig.map((t, i) => a.d.applyReplacements(t, reps[i]));
  const file = JSON.stringify(a.rev.buildRestoreKey(r, { version: 'Test', kind: 'txt' }), null, 2);
  const parsed = b.restore.parseKeyFile(file);
  if (!parsed.ok) throw new Error(parsed.error);
  const plan = b.restore.planRestore(anon.map((text) => ({ text })), parsed.key);
  return { anon, entries: parsed.key.entries.size, exact: !plan.needsConfirm && !plan.rests.length, back: anon.map((t, i) => b.d.applyReplacements(t, plan.repsPerUnit[i])) };
}
for (const on of [true, false]) for (const [a, b, name] of [[neu, neu, 'jetzt → jetzt'], [alt, neu, 'Schlüssel aus 2.12.1 → jetzt'], [neu, alt, 'Schlüssel von jetzt → 2.12.1']]) {
  const bad = [];
  let phs = 0;
  for (const [sec, txt] of Object.entries(SECTIONS)) {
    const orig = parse(txt).map((u) => u.text);
    const rt = buildRoundtrip(a, b, orig, on);
    phs += rt.entries;
    if (!rt.exact || rt.back.join('\n') !== orig.join('\n') || rt.anon.join('\n') === orig.join('\n')) bad.push(sec);
  }
  check(`${name}: 12 Texte exakt wie das Original (${phs} Platzhalter, „Unsichere Treffer“ ${on ? 'an' : 'aus'})`, !bad.length, bad.join(', '));
}

out.push('', `**Ergebnis: ${ok === total ? 'bestanden' : 'NICHT bestanden'}** (${ok}/${total})`);
fs.writeFileSync(path.join(here, 'KORPUS2-REPORT.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
process.exit(ok === total ? 0 : 1);
