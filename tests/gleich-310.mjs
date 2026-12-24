// Strenger Vergleich mit 3.1.0 (Version 3.2.0, Grenze 1): Der Unterschied besteht NUR aus Wörtern der festen Liste. Ohne Ausnahmeliste.
// Aus dem Ergebnis von 3.1.0 und den herausgenommenen Stellen wird das erwartete Ergebnis selbst gerechnet; alles muss gleich sein:
// Treffer (alle Felder), Personen mit Buchstaben, Einrichtungen, Fragen, Sammelfrage, Spalten, Ersetzungen, Ausgabetext, Schlüsseldatei,
// Suchwörter des Schlusschecks. Liefert {bad: [...], words: [...]} (words = herausgenommene Wörter in der Reihenfolge des Dokuments).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fold } from '../src/core/fold.js';

// eigene Kopie der Liste nur über ihre Prüfsumme gesichert (woerter-test prüft sie)
export const LISTE = new Set(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/normale-woerter.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')));

const plain = (x) => JSON.stringify(x, (k, v) => (v instanceof Map ? ['Map', ...v] : v instanceof Set ? ['Set', ...v] : k === 'after' && v ? v.key : v));
const hitSig = (h) => { const { id, ...x } = h; return plain(x); };
const cmpForm = (a, b) => b[1] - a[1] || b[0].length - a[0].length || (a[0] < b[0] ? -1 : 1);

export function vergleiche(alt, neu, units, a, n, known, exc = []) {
  const bad = []; const T = a.fullText;
  const say = (m) => bad.push(m);
  if (T !== n.fullText) say('Text verschieden');
  // 1) Treffer: gleich, oder am Ende um genau ein Listenwort kürzer, oder ein einzelnes Listenwort fehlt
  // (derselbe Schlüssel kann schon in 3.1.0 zweimal vorkommen, dann zählt die Reihenfolge)
  const keyed = (hits) => { const c = new Map(); return hits.map((h) => { const i = c.get(h.key) || 0; c.set(h.key, i + 1); return `${h.key}#${i}`; }); };
  const kn = keyed(n.hits); const byKey = new Map(n.hits.map((h, i) => [kn[i], h])); const kaHits = keyed(a.hits);
  const cut = []; const expect = [];
  for (const [i, h] of a.hits.entries()) {
    const m = byKey.get(kaHits[i]);
    if (m && hitSig(h) === hitSig(m)) { expect.push(h); continue; }
    const last = (h.comps || []).at(-1);
    const w = last && last.e === h.e && h.type === 'person' ? T.slice(last.s, last.e) : '';
    if (!w || !LISTE.has(fold(w)) || !h.on && h.defaultOff || h.cert !== 'sicher') { say(`anderer Treffer: ${T.slice(h.s, h.e)}`); expect.push(h); continue; }
    cut.push({ h, s: last.s, e: last.e, w });
    if (!m) { if (h.comps.length !== 1) say(`Treffer fehlt ganz: ${T.slice(h.s, h.e)}`); continue; }
    const comps = h.comps.slice(0, -1); const x = { ...h, comps, e: comps.length ? comps.at(-1).e : h.s };
    if (h.parts) { x.parts = h.parts.filter((p) => p.s < last.s); x.label = x.parts.map((p) => p.text).join(' … '); }
    if (hitSig(x) !== hitSig(m)) say(`falsch gekürzt: ${T.slice(h.s, h.e)}`);
    expect.push(x);
  }
  if (expect.length !== n.hits.length || n.hits.some((h, i) => h.key !== expect[i].key || h.id !== i)) say('Zahl, Reihenfolge oder Nummern der Treffer');
  // 2) Personen, Einrichtungen, Übriges
  const cutHits = new Set(cut.map((c) => c.h)); const single = (h) => cutHits.has(h) && h.comps.length === 1;
  if ([...a.entities.keys()].join('\n') !== [...n.entities.keys()].join('\n')) say('Personen verschieden');
  for (const [k, en] of a.entities) {
    const m = n.entities.get(k); if (!m) continue;
    if (en.letter !== m.letter || en.label !== m.label || en.manual !== m.manual) say(`Buchstabe verschieden: ${en.display}`);
    const mine = expect.filter((h) => h.type === 'person' && h.entity === k);
    if (mine.map((h) => h.key).sort().join() !== m.hits.map((h) => h.key).sort().join() || m.count !== mine.filter((h) => !h.capsManual).length) say(`Stellen der Person: ${en.display}`);
    if (!en.hits.some((h) => cutHits.has(h))) { if (en.display !== m.display || plain(en.forms) !== plain(m.forms)) say(`Anzeige: ${en.display}`); continue; }
    const f = new Map(); for (const h of mine) if (!h.capsManual) { const s = T.slice(h.s, h.e - (h.suffix || '').length); f.set(s, (f.get(s) || 0) + 1); }
    if (plain([...f].sort(cmpForm)) !== plain([...m.forms].sort(cmpForm)) || m.display !== [...f].sort(cmpForm)[0][0]) say(`Anzeige nach dem Kürzen: ${m.display}`);
  }
  const noHits = (r) => plain([...r.orgs].map(([k, o]) => [k, o.letter, o.label, o.display, o.count, o.forms, o.hits.map(hitSig)]));
  if (noHits(a) !== noHits(n)) say('Einrichtungen verschieden');
  for (const f of ['unitStarts', 'placeholderWords', 'columns', 'colPlan', 'headOnly', 'orgWeak', 'gndAsk', 'autoOrgTerms', 'linkTexts']) if (plain(a[f]) !== plain(n[f])) say(`${f} verschieden`);
  // 3) Sammelfrage: Wörter, Zahl, Stellen gleich (nur der Vermerk „anderswo ersetzt“ gilt für Listenwörter nicht mehr)
  const rest = (v, r) => plain(v.rw.restWords(units, r, exc, known).map((w) => (cut.some((c) => fold(c.w) === w.key) ? { ...w, replacedElsewhere: 0 } : w)));
  if (rest(alt, a) !== rest(neu, n)) say('Sammelfrage verschieden');
  // 4) Ersetzungen und Text: 3.1.0, nur ohne die herausgenommenen Wörter
  const ra = alt.d.replacementsByUnit({ ...a, hits: expect }, units); const rn = neu.d.replacementsByUnit(n, units);
  if (plain(ra) !== plain(rn)) say('Ersetzungen verschieden');
  const texts = units.map((u, i) => neu.d.applyReplacements(u.text, rn[i]));
  // 5) Schlüsseldatei
  let keyNew = null;
  if (a.reversible) {
    const meta = { version: 'x', kind: 'txt' }; const ka = alt.rev.buildRestoreKey(a, meta); keyNew = neu.rev.buildRestoreKey(n, meta);
    const words = new Set(cut.map((c) => c.w)); const cnt = new Map();
    for (const h of expect) if (h.on) for (const p of h.parts || [{ text: h.label }]) cnt.set(p.text, (cnt.get(p.text) || 0) + 1);
    const pl = ka.platzhalter.filter((x) => !(x.kategorie === 'Name' && words.has(x.wert))).map((x) => ({ ...x, anzahl: cnt.get(x.platzhalter) || 0 })); // Zahl je Platzhalter selbst nachgezählt
    const left = new Set(pl.map((x) => x.platzhalter));
    ka.platzhalter = pl; ka.personen = ka.personen.map((p) => ({ ...p, anzeige: [...n.entities.values()].find((e) => e.letter === p.person).display, platzhalter: p.platzhalter.filter((x) => left.has(x)) })).filter((p) => p.platzhalter.length);
    if (plain(ka) !== plain(keyNew)) say('Schlüsseldatei verschieden');
    if (cut.some((c) => plain(keyNew).normalize('NFC').split(/[^\p{L}]+/u).includes(c.w))) say('herausgenommenes Wort steht im Schlüssel');
  }
  // 6) Schlusscheck: gleiche Suchwörter ohne die herausgenommenen; er meldet sie nirgends
  const la = alt.d.leakForms(a); const ln = neu.d.leakForms(n); const gone = new Set(cut.map((c) => c.h.comps.at(-1).key));
  const expectForms = [...neu.d.leakForms({ ...n, entities: new Map([...n.entities]) }).keys()].sort().join();
  const want = [...la.keys()].filter((k) => !cut.some((c) => k === c.h.comps.at(-1).key || k === fold(c.w) || k === fold(neu.umlautVariant(c.w) || c.w))).sort().join();
  if (expectForms !== want || [...gone].some((k) => ln.has(k))) say('Suchwörter des Schlusschecks');
  if (cut.length) {
    const lk = neu.d.findLeaks(ln, cut.map((c) => ({ where: '', text: c.w }))); if (lk.length) say(`Schlusscheck meldet ${lk[0].word}`);
    const before = alt.d.findLeaks(la, a.unitStarts.map((_, i) => ({ where: '', text: alt.d.applyReplacements(units[i].text, alt.d.replacementsByUnit(a, units)[i]) }))).length;
    const now = neu.d.findLeaks(ln, texts.map((text) => ({ where: '', text }))).length; if (now > before) say(`Schlusscheck: ${before} -> ${now} Funde`);
    // 7) Texte außerhalb der Prüfansicht (Dateiangaben, Blattnamen): Wort bleibt stehen
    const g = neu.d.makeGenericReplacer(n, { mode: 'person', email: true, phone: true, iban: true, address: true, web: true });
    for (const c of cut) if (g(c.w) !== c.w) say(`Dateiangaben ersetzen ${c.w}`);
  }
  return { bad, words: cut.sort((x, y) => x.s - y.s).map((c) => c.w), cut, texts, key: keyNew };
}
