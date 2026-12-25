// Version 3.6.0 „Platzhalter, die zur Person passen“: letzter Schritt vor der Vergabe der Buchstaben. Er bestimmt NUR, welche Stellen
// denselben Buchstaben und welche Rolle bekommen (h.nameKey, h.nameRole, h.nameSuffix, h.joinPrev). Treffer, An/Aus, Fragen und die Gruppen für
// Liste und Schalter (h.entity) bleiben genau wie in 3.5.0. Im Zweifel bleiben Stellen getrennt.
// a) Vorname direkt vor einem von Hand (Sammelfrage) bestätigten Nachnamen: „Frau Wiebke“ + „Sturm“ = eine Person
// b) „Maras Mutter“ gehört zu „Mara“, wenn „Maras“ in keiner amtlichen Namensliste steht (GENITIV) und ein Hauptwort folgt
import * as lex from './lexicon.js';
import { fold } from './fold.js';

const HER = new Set(['frau', 'frl', 'fraulein']);
const HIM = new Set(['herr', 'herrn']);
// Nur nach diesen Wörtern (oder am Satzanfang) zählen „Mara“ und „Maras“ füreinander; nicht „heißt“, „ist“, „eine“, „andere“
const BEFORE = new Set(('mit bei von fur ohne zu wegen uber durch statt und oder auch heute gestern morgen bitte dann hat hatte wird wurde kann will soll muss kommt kam geht ging fehlt fehlte ruft rief dass weil wenn ob da nur').split(' '));
const VERBS = new Set('hat hatte habe ist war wird wurde kann konnte will wollte soll sollte muss musste darf mag kommt kam geht ging fehlt fehlte heisst feiert feierte bekommt bekam braucht macht machte'.split(' '));
const KIN = new Set('mutter vater eltern bruder schwester geschwister oma opa grosseltern tante onkel freund freundin familie heft lehrer lehrerin note'.split(' ')); // stehen zum Teil auch in den Nachnamen-Listen
const single = (h) => { const w = h.comps || []; return w.length === 1 && w[0].type === 'W' ? w[0].key : null; };
const firstName = (key) => (lex.isAnyFirst(key) && !lex.isGenitive(key)) || (key.includes('-') && key.split('-').every((x) => lex.isAnyFirst(x)));

export function assignPersons({ hits, units, unitToks, fullText, gndAsk, merges, unlinks, mode, isOn }) {
  const P = hits.filter((h) => h.type === 'person');
  const keyOf = (h) => h.nameKey || h.entity; // nameKey steht nur an Stellen, die anders benannt werden
  const at = new Map(); // Anfang eines Treffers -> Treffer
  const byEnd = new Map();
  for (const h of P) { at.set(h.s, h); byEnd.set(h.e, h); }
  const locked = new Set([...Object.keys(merges || {}), ...Object.values(merges || {})]); // vom Nutzer zusammengeführt: nicht anfassen
  const isLocked = (h) => locked.has(h.entity) || locked.has(h.origEntity);
  const asked = new Set((gndAsk || []).map((x) => x.s));
  const idx = units.map((_, ui) => { const m = new Map(); unitToks[ui].forEach((t, k) => m.set(t.s, k)); return m; });
  const near = (a, b) => /^[ \u00a0]$/.test(fullText.slice(a, b));
  const toksOf = (h) => { const toks = unitToks[h.unit]; const k = idx[h.unit].get(h.s); let n = k; while (n !== undefined && toks[n + 1] && toks[n + 1].s < h.e) n++; return { toks, k, n }; };
  const nameLike = (t) => t.word && t.cap && (at.has(t.s) || asked.has(t.s) || lex.isAmbiguous(fold(t.t)) || lex.isAnyLast(fold(t.t)) || lex.inGndAfter(fold(t.t)) || lex.inGndWort(fold(t.t)));
  // Anreden und Titel davor und das Wort davor
  const before = (h) => {
    const { toks, k } = toksOf(h); const titles = []; let i = k - 1;
    while (i >= 0 && ((toks[i].word && lex.isTitle(fold(toks[i].t))) || (toks[i].t === '.' && i > 0 && lex.isTitle(fold(toks[i - 1].t))))) { if (toks[i].word) titles.push(fold(toks[i].t)); i--; }
    const pv = toks[i];
    return { titles, sex: titles.some((t) => HER.has(t)) ? 'w' : titles.some((t) => HIM.has(t)) ? 'm' : '', pv, start: i <= 0 || (!toks[i - 1].word && /[.!?:]/.test(toks[i - 1].t)) };
  };

  // „Quorl, Mara Kurz, Leo“: Nachname zuerst, „Kurz“ gehört vielleicht zu „Leo“. Die Reihe wird bis zu ihrem Anfang zurückverfolgt.
  const surnameFirst = (toks, k) => {
    while (k > 1 && toks[k - 1].t === ',') {
      const w = toks[k - 2]; const w0 = toks[k - 3];
      if (!w.word || !w.cap || firstName(fold(w.t))) return false;
      if (!(w0 && w0.word && near(w0.e, w.s))) return true;
      if (lex.isTitle(fold(w0.t))) return false;
      if (!firstName(fold(w0.t))) return true;
      k -= 3;
    }
    return false;
  };

  // ---------- a) Paare ----------
  const pairs = [];
  const roleFix = [];
  for (const y of P) {
    const sur = single(y); const x = byEnd.get(y.s - 1);
    if (!sur || !x || !isOn(y) || !isOn(x) || y.origin !== 'manual' || x.unit !== y.unit || x.capsManual || y.capsManual || x.role || y.role || x.suffix || !near(x.e, y.s)) continue;
    const given = single(x);
    if (!given || !firstName(given) || firstName(sur) || sur.length < 3) continue;
    const a = toksOf(x); const b = toksOf(y);
    if (a.k === undefined || b.k === undefined) continue;
    const pv = a.toks[a.k - 1]; const nx = b.toks[b.n + 1];
    if (pv && near(pv.e, x.s) && byEnd.has(pv.e)) continue; // drei Namen hintereinander
    if (nx && nx.word && near(y.e, nx.s) && (nx.cap || nameLike(nx))) continue; // „Quorl Emma Sturm Zorabell“: „Sturm“ kann zum nächsten Namen gehören
    if (surnameFirst(a.toks, a.k)) continue;
    if (x.entity === y.entity) { roleFix.push([x, y]); continue; }
    if (isLocked(x) || isLocked(y) || !/^[MSN]\|/.test(x.entity) || y.entity !== 'M|' + sur || /^M\|.* /.test(x.entity)) continue;
    pairs.push({ x, y, given, sur, key: `N|${given}|${sur}` });
  }
  // Dieselben Namen mit „Frau“ und mit „Herr“: zwei Personen -> alles wie bisher
  const sexOf = new Map();
  for (const p of pairs) { if (!sexOf.has(p.key)) sexOf.set(p.key, new Set()); const s = before(p.x).sex; if (s) sexOf.get(p.key).add(s); }
  // ebenso „Jan Sturm“ und „Jan Sturm senior“
  const ageOf = new Map();
  for (const p of pairs) { if (!ageOf.has(p.key)) ageOf.set(p.key, new Set()); const m = /^,?\s*(sen|jun|der ältere|der jüngere|d\. ?[äj]\.)/iu.exec(fullText.slice(p.y.e, p.y.e + 16)); ageOf.get(p.key).add(m ? m[1].toLowerCase() : ''); }
  const good = pairs.filter((p) => sexOf.get(p.key).size < 2 && ageOf.get(p.key).size < 2);
  const bySur = new Map(); const byGiven = new Map(); // Gruppe -> volle Namen darin
  const put = (m, k, v) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(v); };
  for (const p of pairs) { put(bySur, p.y.entity, p.key); put(byGiven, p.x.entity, p.key); }
  const full = (h) => { const m = /^N\|([^|]+)\|/.exec(h.origEntity || ''); return m && !/\.$/.test(m[1]) && !h.link ? h.origEntity : null; };
  for (const h of P) if (bySur.has(h.entity) && full(h)) put(bySur, h.entity, h.origEntity);
  const ofPair = new Set(good.flatMap((p) => [p.x, p.y]));
  for (const p of good) { p.x.nameKey = p.key; p.y.nameKey = p.key; p.y.joinPrev = p.x; p.x.namePair = 'S|' + p.given; p.y.namePair = p.y.entity; if (p.x.entity === 'M|' + p.given) p.x.namePair = p.x.entity; }
  // Einzeln stehende Namen („Sturm“, „Frau Sturm“, „Wiebke“) gehören NIE zum vollen Namen: Es kann die Mutter, der Bruder oder ein anderes Kind sein.
  const goodKeys = new Set(good.map((p) => p.key));
  for (const [ent, names] of bySur) {
    if (![...names].some((k) => goodKeys.has(k))) continue;
    for (const h of P) if (h.entity === ent && !ofPair.has(h)) { if (full(h)) h.nameKey = h.origEntity; if (single(h) === ent.slice(2)) h.nameRole = 'Nachname'; }
  }
  for (const [ent, names] of byGiven) {
    if (![...names].some((k) => goodKeys.has(k))) continue;
    const given = [...names][0].split('|')[1];
    if (ent === 'S|' + given || ent === 'M|' + given) continue;
    for (const h of P) if (h.entity === ent && !ofPair.has(h) && !h.capsManual && h.link === 'nur Vorname') h.nameKey = 'S|' + single(h); // „Wiebke“ gehörte bisher zu „Wiebke Koch“
  }
  for (const p of good) { p.x.nameRole = 'Vorname'; p.y.nameRole = 'Nachname'; }
  // „Wiebke Sturm“ als Ganzes gemerkt oder vom Nutzer zusammengeführt: schon eine Person, nur die Rolle stimmt noch nicht
  for (const [x, y] of roleFix) {
    y.joinPrev = x;
    for (const h of P) if (h.entity === x.entity && !h.role) { if (single(h) === single(x)) h.nameRole = 'Vorname'; else if (single(h) === single(y)) h.nameRole = 'Nachname'; }
  }
  if (mode !== 'person') for (const y of P) delete y.joinPrev;

  // ---------- b) „Maras Mutter“ und „Mara“ ----------
  const okBefore = (toks, k) => { // Satzanfang oder ein Wort aus BEFORE
    const pv = toks[k - 1]; if (!pv) return true;
    if (!pv.word) return /[.!?,]/.test(pv.t) && !(toks[k - 2] && (lex.isTitle(fold(toks[k - 2].t)) || [...toks[k - 2].t].length === 1));
    return near(pv.e, toks[k].s) && BEFORE.has(fold(pv.t)) && !lex.isTitle(fold(pv.t));
  };
  // Endet zwischen den beiden Stellen sicher ein Satz? (Abkürzungen und Zahlen vor dem Punkt zählen nicht)
  const satzende = (a, b) => /(?<!\p{L})(?!(?:usw|bzw|etc|str|tel|geb|inkl|evtl|ggf|vgl|bspw|abt|std|min)\.)(?:\p{L}{3,}|an|ab|da|zu|so|es|er|ja|um)["“”»)]?[.!?]["“”»)]?\s/iu.test(fullText.slice(a, b));
  // Jede „Mara“ im ganzen Text muss dieselbe sein können: keine Anrede, kein anderer Nachname, keine Initiale oder Klasse, kein „Mara aus der 4b“, nicht im selben Satz
  const oneOwner = (base, mates, list) => {
    let lastS = -1;
    for (let u = 0; u < unitToks.length; u++) { const toks = unitToks[u]; for (let k = 0; k < toks.length; k++) {
      const t = toks[k]; if (!t.word) continue; const f = fold(t.t);
      if (f !== base) { if (f.includes('-') && f.split('-').includes(base)) return false; continue; }
      if (!P.some((h) => isOn(h) && h.s <= t.s && h.e >= t.e) || !okBefore(toks, k)) return false;
      if (lastS >= 0 && !satzende(lastS, t.s)) return false; // zwei „Mara“ in einem Satz
      lastS = t.s;
      const nx = toks[k + 1]; const n2 = toks[k + 2]; const pv = toks[k - 1];
      if (pv && pv.t === ',' && toks[k - 2] && toks[k - 2].word && !firstName(fold(toks[k - 2].t))) return false; // „Koch, Mara“
      if (/^\s*(?:[(\/\d&-]|,\s*\d|,?\s*(?:aus|sen|senior|jun|junior|klasse|gruppe)(?!\p{L}))/iu.test(fullText.slice(t.e, t.e + 20))) return false;
      if (nx && nx.word && nx.cap && near(t.e, nx.s) && !mates.has(fold(nx.t))) return false; // „Mara K.“
      if (nx && nx.t === ',' && n2 && n2.word && n2.cap && !firstName(fold(n2.t))) return false;
      if (list.some((h) => !(h.s > t.s ? satzende(t.s, h.s) : satzende(h.s, t.s)))) return false; // „Maras Freundin Mara“
    } }
    return true;
  };
  const groups = new Map();
  for (const h of P) if (/^S\|[^ ]+s$/.test(h.entity) && lex.isGenitive(h.entity.slice(2))) { if (!groups.has(h.entity)) groups.set(h.entity, []); groups.get(h.entity).push(h); }
  for (const [ent, list] of groups) {
    const key = ent.slice(2); const base = key.slice(0, -1);
    if (locked.has(ent) || (unlinks || []).includes(ent)) continue;
    if (P.some((h) => h.entity !== ent && (h.comps || []).some((c) => c.key === key))) continue; // „Ivo Maras“
    const owners = new Set(P.filter((h) => !h.capsManual && isOn(h) && (h.comps || []).some((c) => c.type === 'W' && c.key === base)).map(keyOf));
    if (owners.size !== 1) continue;
    const own = P.filter((h) => keyOf(h) === [...owners][0]); // „Mara Koch“ und „Mara K.“: zwei Maras?
    if (!oneOwner(base, new Set(own.flatMap((h) => (h.comps || []).map((c) => c.key))), list)) continue;
    const genitive = (h) => {
      if (h.origEntity !== ent || h.suffix || h.role || h.titled || single(h) !== key || !/\p{Ll}s$/u.test(fullText.slice(h.s, h.e))) return false;
      const { toks, k, n } = toksOf(h); if (k === undefined || before(h).titles.length) return false;
      const pv = toks[k - 1]; let nx = toks[n + 1];
      if (!okBefore(toks, k)) return false; // „Quirine Maras“, „die andere Maras“
      if (pv && pv.word && (VERBS.has(fold(pv.t)) || (byEnd.has(pv.e) && near(pv.e, h.s)))) return false;
      if (!nx || !nx.word || !near(h.e, nx.s)) return false;
      if (!nx.cap && /(?:e|er|es|en|em)$/.test(nx.t) && !VERBS.has(fold(nx.t)) && toks[n + 2] && near(nx.e, toks[n + 2].s)) nx = toks[n + 2]; // „Maras neue Lehrerin“
      return nx.cap && !at.has(nx.s) && (!nameLike(nx) || (!asked.has(nx.s) && (KIN.has(fold(nx.t)) || lex.isNormalWord(fold(nx.t)))));
    };
    if (!list.every(genitive)) continue;
    for (const h of list) { h.nameKey = [...owners][0]; if (mode !== 'name') h.nameSuffix = 's'; h.nameRole = 'Vorname'; }
  }
}
