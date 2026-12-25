// Version 3.6.0 „Vorname und Nachname nebeneinander“: „Frau Wiebke Sturm“ mit bestätigtem Nachnamen „Sturm“ wird „Frau Vorname A Nachname A“
// statt „Frau Nachname A Name B“ („Person A“: „Frau Person A“ statt „Frau Person A Person B“).
// Die Berechnung läuft vollständig wie in 3.5.0. Erst DANACH werden nur die Platzhalter dieser beiden Wörter umbenannt. Alle übrigen Stellen,
// auch ein einzelnes „Sturm“ oder „Wiebke“, behalten Platzhalter und Buchstaben aus 3.5.0. Der Buchstabe des Paars gehört nur ihm:
// ein bisheriger der beiden, wenn ihn sonst keine Stelle benutzt, sonst ein neuer hinter allen anderen. Im Zweifel bleibt alles wie in 3.5.0.
import * as lex from './lexicon.js';
import { fold, umlautVariant } from './fold.js';

const HER = new Set(['frau', 'frl', 'fraulein']);
const HIM = new Set(['herr', 'herrn']);
const AGE = /^,?\s*(sen|jun|der ältere|der jüngere|die ältere|die jüngere|d\. ?[äj]\.)/iu;
const single = (h) => { const c = h.comps || []; return c.length === 1 && c[0].type === 'W' ? c[0].key : null; };
const firstName = (key) => lex.isAnyFirst(key) || (key.includes('-') && key.split('-').every((x) => lex.isAnyFirst(x)));

// Wörter aus Texten außerhalb des Dokumenttexts (Link-Hinweise, Feldfunktionen, Blattnamen …), so zerlegt wie beim Ersetzen dort
export function outsideWordSet(texts, tokenize) {
  const out = new Set();
  for (const t of texts) for (const tk of tokenize(t)) {
    if (!tk.word) continue;
    out.add(fold(tk.t));
    const m = tk.t.match(/^(.+?)(['’]s|s)$/u);
    if (m) out.add(fold(m[1]));
  }
  return out;
}

// Paare je Name: [{letter, display, places: [{x, y}]}] (letter leer = neuer Buchstabe nötig)
export function findPairs({ hits, unitToks, fullText, merges, outside }) {
  const P = hits.filter((h) => h.type === 'person');
  const toks = unitToks.flat();
  const at = new Map(toks.map((t, i) => [t.s, i]));
  const byEnd = new Map(P.map((h) => [h.e, h]));
  const starts = new Set(P.map((h) => h.s));
  const near = (a, b) => /^[ \u00a0]$/.test(fullText.slice(a, b));
  const locked = new Set([...Object.keys(merges || {}), ...Object.values(merges || {})]); // vom Nutzer zusammengeführt
  const isLocked = (h) => locked.has(h.entity) || locked.has(h.origEntity);
  // „Sturm, Jan Kurz, Mia“ (auch mit „;“, „/“ und über Zeilen): „Jan“ kann zu „Sturm“ gehören und „Kurz“ zu „Mia“
  // Folgt dahinter kein solches Zeichen („Guten Tag, Emma Sturm fehlt“), zählt davor nur ein erkannter Name.
  const surnameFirst = (k) => {
    const more = toks[k + 2] && /^[,;/]$/.test(toks[k + 2].t);
    while (k > 1 && /^[,;/]$/.test(toks[k - 1].t)) {
      const w = toks[k - 2]; const w0 = toks[k - 3];
      if (!w.word || !w.cap || firstName(fold(w.t)) || (!starts.has(w.s) && (!more || lex.isNormalWord(fold(w.t)) || lex.isStopWord(w.t)))) return false;
      if (!(w0 && w0.word && near(w0.e, w.s))) return true;
      if (lex.isTitle(fold(w0.t))) return false;
      if (!firstName(fold(w0.t))) return true;
      k -= 3;
    }
    return false;
  };
  const sexBefore = (k) => {
    for (let i = k - 1; i >= 0; i--) {
      const f = fold(toks[i].t);
      if (toks[i].t === '.' && i > 0 && lex.isTitle(fold(toks[i - 1].t))) continue;
      if (!toks[i].word || !lex.isTitle(f)) return '';
      if (HER.has(f)) return 'w';
      if (HIM.has(f)) return 'm';
    }
    return '';
  };

  const groups = new Map(); // „wiebke sturm“ -> {places, entX, sex, age}
  const pairAt = new Set();
  for (const y of P) {
    const x = byEnd.get(y.s - 1); const given = x && single(x); const sur = single(y);
    // „Unsichere Treffer“ zählt mit (defaultOff), einzelne Klicks nicht: sonst wechselten Buchstaben beim Umschalten
    if (!given || !sur || x.unit !== y.unit || x.defaultOff || y.defaultOff || x.capsManual || y.capsManual || x.role || y.role || x.suffix || !near(x.e, y.s)) continue;
    if (y.origin !== 'manual' || y.entity !== 'M|' + sur || !/^[MSN]\|/.test(x.entity) || x.entity === y.entity || isLocked(x) || isLocked(y)) continue;
    if (!firstName(given) || firstName(sur) || [...sur].length < 3 || /\p{Lu}/u.test(y.suffix || '')) continue;
    const kx = at.get(x.s); const ky = at.get(y.s);
    if (kx === undefined || ky !== kx + 1 || /^[\p{L}\p{N}]/u.test(fullText.slice(y.e))) continue;
    const pv = toks[kx - 1]; const nx = toks[ky + 1];
    if (pv && near(pv.e, x.s) && byEnd.has(pv.e)) continue; // drei Namen hintereinander
    if (nx && nx.word && nx.cap && near(y.e, nx.s)) continue; // „Emma Sturm Zorabell“
    if (surnameFirst(kx)) continue;
    const key = given + ' ' + sur;
    if (!groups.has(key)) groups.set(key, { given, sur, places: [], entX: new Set(), sex: new Set(), age: new Set() });
    const g = groups.get(key);
    g.places.push({ x, y });
    g.entX.add(x.entity);
    const sex = sexBefore(kx); if (sex) g.sex.add(sex);
    const m = AGE.exec(fullText.slice(y.e, y.e + 16)); g.age.add(m ? m[1].toLowerCase() : '');
    pairAt.add(x.s);
  }
  // Steht derselbe volle Name irgendwo anders als hier erlaubt, bleibt er überall wie in 3.5.0
  const veto = new Set();
  for (let k = 0; groups.size && k + 1 < toks.length; k++) {
    if (!toks[k].word || !toks[k + 1].word || pairAt.has(toks[k].s) || !near(toks[k].e, toks[k + 1].s)) continue;
    const a = fold(toks[k].t); const b = fold(toks[k + 1].t);
    for (const z of [b, b.replace(/'?s$/, '')]) if (groups.has(a + ' ' + z)) veto.add(a + ' ' + z);
  }
  const forms = (g) => new Set(g.places.flatMap(({ x, y }) => [x, y].flatMap((h) => { const w = fullText.slice(h.s, h.e - (h.suffix || '').length); return [w, umlautVariant(w)].filter(Boolean).map(fold); })).concat(g.given, g.sur));
  const good = [];
  for (const [key, g] of groups) {
    if (veto.has(key) || g.entX.size > 1 || g.sex.size > 1 || g.age.size > 1) continue;
    if (outside && [...forms(g)].some((w) => outside.has(w))) continue; // auch in einem Link-Hinweis o. Ä.: dort gelten die Platzhalter aus 3.5.0, sie müssen im Schlüssel stehen
    good.push(g);
  }
  return good;
}

// Buchstabe je Paar: der bisherige des Vornamens, sonst der des Nachnamens, wenn ihn nur dieses Paar benutzt (auch ausgeschaltete Stellen zählen)
export function pairLetters(pairs, hits, entities, nextLetter) {
  for (const g of pairs) {
    const mine = new Set(g.places.flatMap(({ x, y }) => [x, y]));
    const own = [g.places[0].x.entity, g.places[0].y.entity].find((ent) => hits.every((h) => h.type !== 'person' || h.entity !== ent || mine.has(h)));
    g.letter = own ? entities.get(own).letter : nextLetter();
  }
}
