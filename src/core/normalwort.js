// Version 3.2.0: sicher normale Wörter nachträglich aus dem Treffer nehmen („Jonas Zeugnis ist gut“ -> nur „Jonas“).
// Die Erkennung bleibt genau wie in 3.1.0. Dieser Schritt läuft ganz am Ende von analyze(), wenn Treffer, Personen, Buchstaben
// und Platzhalter feststehen. Er nimmt nur Wörter der festen Liste src/data/normale-woerter.txt heraus und fügt nie etwas hinzu.
// Im Zweifel bleibt ein Wort überall im Dokument ersetzt (wie 3.1.0).
import { fold, umlautVariant } from './fold.js';
import * as lex from './lexicon.js';

const SPACE = /^[ \u00a0\u2000-\u200a\u202f]+$/;
const LOWER = /^\p{Ll}[^\p{Lu}]*$/u; // ganz klein geschrieben (nicht „l-Faḍl“)
const UPPER = /\p{Lu}/u;
const ALNUM = /[\p{L}\p{M}\p{N}]/u;
const BIRTH = /^geb(?:oren|orene[rnms]?)?$/;
const AND = new Set(['und', 'oder', 'sowie', 'bzw', 'u']);
const CALLED = /^(?:heisst|heissen|heisse|heiss|hiess|hiessen|heißt|heißen|heiße|hieß|hießen|namens|genannt|genannte|genannten|nennt|nannte|name|namen)$/; // „ein Kind namens Lena …“
const ROLE_END = [...lex.WEAK_TITLES].filter((x) => x.length >= 5); // „Klassenlehrerin“
const ENDINGS = ["'s", '’s', "'", '’', 'ns', 'es', 's', 'n']; // wie Übertragung (lex.stemFor) und Schlusscheck

// großgeschriebene Wörter, die am Satzanfang vor einem gewöhnlichen Hauptwort stehen („Das Zeugnis …“)
const ARTICLE = /^(?:der|die|das|de[nms]|(?:k|m|d|s)?ein(?:e[rnms]?)?|(?:ihr|unser|euer|eur|dies|jed|welch|all|manch)(?:e[rnms]?)?|beide[rn]?|im|am|zum|zur|vom|beim|ins|ans|mit|nach|in|an|auf|fur|zu|bei|ohne|vor|wegen|trotz|sie|ihnen|viele|einige|mehrere)$/;
const partsOf = (text) => String(text || '').normalize('NFC').split(/[^\p{L}\p{M}]+/u).filter(Boolean);
// Vergleichsformen eines Worts
const forms = (w) => { const uv = umlautVariant(w); return uv ? [fold(w), fold(uv)] : [fold(w)]; };
function addWords(set, text) {
  for (const w of partsOf(text)) for (const k of forms(w)) set.add(k);
  for (const w of String(text || '').split(/\s+/)) if (w) for (const k of forms(w)) set.add(k); // Doppelwörter auch ganz
}
// Steht das Wort (auch als Grundform mit Endung) in der Menge?
function related(word, set) {
  const cands = [word];
  for (const e of ENDINGS) if (word.length > e.length + 1 && word.toLowerCase().endsWith(e)) cands.push(word.slice(0, -e.length));
  return cands.some((c) => forms(c).some((k) => set.has(k)));
}

export function releaseNormalWords(result, units, unitToks, state, extra = {}) {
  const { fullText, hits } = result;
  result.freed = []; // herausgenommene Stellen [{s, e}]
  const index = unitToks.map((toks) => new Map(toks.map((t, i) => [t.s, i])));
  const listed = (c) => c.type === 'W' && lex.isNormalWord(c.key) && lex.isNormalWord(fold(fullText.slice(c.s, c.e)));
  const sure = (h) => h.type === 'person' && h.cert === 'sicher' && !h.defaultOff && !h.suffix && !h.sachkontext && !h.calendar && !h.capsManual
    && !h.a2group && !h.titled && !h.role && !h.column && !h.colHit && !(units[h.unit].tcells || []).length && !ALNUM.test(fullText.slice(h.e, h.e + 1));
  const isName = (c) => c.type === 'W' && lex.isAnyFirst(c.key);

  // Vorname(n) + Listenwort im Fließtext?
  const ends = new Set(hits.map((h) => h.e));
  const starts = new Set(hits.map((h) => h.s));
  const near2 = (from, to) => /^[^\p{L}\p{N}\n]{0,2}$/u.test(fullText.slice(from, to)); // höchstens zwei Zeichen dazwischen
  const candidate = (h) => {
    const comps = h.comps || [];
    if (h.origin !== 'auto' || !sure(h) || comps.length < 2) return false;
    const last = comps[comps.length - 1];
    if (last.e !== h.e || !listed(last) || isName(last) || !comps.slice(0, -1).every(isName)) return false;
    const toks = unitToks[h.unit];
    const j = index[h.unit].get(h.s);
    const k = index[h.unit].get(last.s);
    if (j === undefined || k === undefined || k - j !== comps.length - 1) return false;
    const gap = (a, b) => fullText.slice(a.e, b.s);
    const pv = toks[j - 1];
    const nx = toks[k + 1];
    const n2 = toks[k + 2];
    // ein anderer Treffer hängt daran
    for (let d = 0; d <= 2; d++) if ((starts.has(h.e + d) && near2(h.e, h.e + d)) || (ends.has(h.s - d) && near2(h.s - d, h.s))) return false;
    if ((nx && BIRTH.test(fold(nx.t))) || (nx && !nx.word && n2 && BIRTH.test(fold(n2.t)))) return false;
    if (nx && nx.word && nx.cap && SPACE.test(gap(toks[k], nx))) return false; // „Lena Knopf Petersen“
    let left = false;
    if (pv) {
      const g = gap(pv, toks[j]);
      if (pv.t === ':' || g.includes(':')) return false;
      const abbr = pv.t === '.' && toks[j - 2] && toks[j - 2].e === pv.s && SPACE.test(g) ? toks[j - 2] : null; // „Fr. Anna …“
      const w = abbr || pv;
      if (w.word && (lex.isTitle(fold(w.t)) || CALLED.test(fold(w.t)) || ROLE_END.some((x) => fold(w.t).endsWith(x)))) return false;
      if (pv.word && UPPER.test(pv.t) && SPACE.test(g)) return false; // „Schulleiterin Anna …“, „Kind Tim …“
      // „Anna und Tim Wort“, „Anna, Tim Wort“: gemeinsamer Nachname möglich
      const joint = AND.has(fold(pv.t)) || pv.t === ',' || pv.t === '&' || pv.t === '/' || pv.t === '+';
      if (joint && toks[j - 2] && ends.has(toks[j - 2].e)) return false;
      left = pv.word && LOWER.test(pv.t) && !joint && SPACE.test(g);
    }
    if (left) return true;
    if (!nx || !nx.word || !LOWER.test(nx.t) || AND.has(fold(nx.t)) || !SPACE.test(gap(toks[k], nx))) return false;
    // nur rechts ein kleines Wort: kurze Zeile ohne Satzzeichen („Lena Wort krank“) ist ein Listen-Eintrag
    const eol = fullText.indexOf('\n', h.e);
    const rest = fullText.slice(h.e, eol < 0 ? undefined : eol);
    return /[.!?,;:]/.test(rest) || partsOf(rest).length >= 4;
  };

  // einzelne weitere Stelle im Fließtext: „Das Zeugnis …“, „sein Zeugnis …“; nicht „Franzi Zeugnis“, „Entschuldigt: Zeugnis“ oder allein
  const loneWord = (h) => {
    const toks = unitToks[h.unit];
    const k = index[h.unit].get(h.s);
    if (k === undefined || h.origin !== 'propagated' || !sure(h) || h.comps.length !== 1 || !listed(h.comps[0])) return false;
    const pv = toks[k - 1];
    const nx = toks[k + 1];
    const near = (a, b) => a && b && SPACE.test(fullText.slice(a.e, b.s));
    if (nx && nx.word && nx.cap && near(toks[k], nx)) return false;
    if (pv && (/^[:'’`´]$/.test(pv.t) || (pv.word && UPPER.test(pv.t) && near(pv, toks[k]) && !ARTICLE.test(fold(pv.t))))) return false;
    if (pv && pv.word && near(pv, toks[k])) return !AND.has(fold(pv.t)) || (!!nx && nx.word && LOWER.test(nx.t) && near(toks[k], nx));
    return !!nx && nx.word && LOWER.test(nx.t) && !AND.has(fold(nx.t)) && near(toks[k], nx);
  };

  const open = new Map(); // Treffer -> Bestandteil, der herausgenommen werden soll
  for (const h of hits) if (candidate(h)) open.set(h, h.comps[h.comps.length - 1]);
  if (!open.size) return;
  // dieselbe Folge „Vorname Wort“ mehr als einmal im Dokument spricht für einen Nachnamen
  const pairs = new Map();
  const pairOf = (h) => h.comps.map((c) => c.key).join(' ');
  for (const h of open.keys()) pairs.set(pairOf(h), (pairs.get(pairOf(h)) || 0) + 1);
  for (const h of [...open.keys()]) if (pairs.get(pairOf(h)) > 1) open.delete(h);
  const words = new Set([...open.values()].map((c) => c.key));
  // einzelne weitere Stellen, die nur durch die Übertragung ersetzt sind („Das Zeugnis kommt am Freitag.“)
  for (const h of hits) if (words.has(((h.comps || [])[0] || {}).key) && loneWord(h)) open.set(h, h.comps[0]);

  // Ein anderer Hinweis auf einen Namen im Dokument sperrt das Wort überall
  const fixed = new Set();
  for (const t of [...(state.manualTerms || []), ...(state.orgTerms || [])]) addWords(fixed, t);
  for (const m of extra.metaNames || []) addWords(fixed, m.name);
  for (const t of [fullText, ...(extra.linkTexts || [])]) for (const m of String(t).matchAll(/[^\s<>()"„“,;:]+@[^\s<>()"„“,;:]+/gu)) addWords(fixed, m[0]);
  for (const x of result.gndAsk || []) { addWords(fixed, fullText.slice(x.s, x.e)); if (x.after && open.has(x.after)) open.delete(x.after); }
  for (let changed = true; changed && open.size;) {
    changed = false;
    const names = new Set(fixed);
    for (const h of hits) {
      const c = open.get(h);
      addWords(names, fullText.slice(h.s, c ? c.s : h.e));
      for (const x of h.comps || []) if (x !== c) names.add(x.key);
    }
    for (const [h, c] of [...open]) if (related(fullText.slice(c.s, c.e), names) || names.has(c.key)) { open.delete(h); changed = true; }
    // nur noch einzelne Stellen ohne „Vorname Wort“: wie 3.1.0
    const lead = new Set([...open].filter(([h]) => h.origin === 'auto').map(([, c]) => c.key));
    for (const [h, c] of [...open]) if (!lead.has(c.key)) { open.delete(h); changed = true; }
  }
  if (!open.size) return;

  const gone = new Set();
  const touched = new Set();
  for (const [h, c] of open) {
    result.freed.push({ s: c.s, e: c.e });
    touched.add(h.entity);
    if (h.comps.length === 1) { gone.add(h); continue; }
    // h.key bleibt: Umschalten einer Stelle gilt wie in 3.1.0
    h.comps = h.comps.slice(0, -1);
    h.e = h.comps[h.comps.length - 1].e;
    if (h.parts) { h.parts = h.parts.filter((p) => p.s < c.s); h.label = h.parts.map((p) => p.text).join(' … '); }
  }
  result.hits = hits.filter((h) => !gone.has(h));
  result.hits.forEach((h, i) => { h.id = i; });
  for (const key of touched) {
    const en = result.entities.get(key);
    en.hits = en.hits.filter((h) => !gone.has(h));
    en.linkable = en.linkable.filter((h) => !gone.has(h));
    en.count = en.hits.filter((x) => !x.capsManual).length;
    en.forms = new Map();
    for (const h of en.hits) {
      if (h.capsManual) continue;
      const surface = fullText.slice(h.s, h.e - (h.suffix ? h.suffix.length : 0));
      en.forms.set(surface, (en.forms.get(surface) || 0) + 1);
    }
    en.display = [...en.forms.entries()].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length || (a[0] < b[0] ? -1 : 1))[0][0];
  }
  // Schlüsseldatei: Platzhalter, die nur für herausgenommene Wörter standen, entfallen; alle anderen behalten ihre Nummer
  if (result.reversible) {
    const used = new Set();
    for (const h of result.hits) for (const p of h.parts || []) used.add(p.text);
    for (const [ph, info] of result.reversible.placeholderInfo) if (info.kategorie === 'Name' && !used.has(ph)) result.reversible.placeholderInfo.delete(ph);
  }
}
