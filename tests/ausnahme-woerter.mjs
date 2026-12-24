// Version 3.2.0: die eine erlaubte Ausnahme von „nichts schwächer“ (Entscheidung von Easy), streng geprüft und einzeln aufgezählt.
// Eine Stelle darf von „ersetzt“ auf „nicht ersetzt“ wechseln, wenn das Wort
//   a) in COMMON_NONAME steht, in der alten Version nur als Fortsetzung hinter einem Vornamen ersetzt wurde und im Fließtext steht
//      (hier eigenständig am Text geprüft, siehe fliesstext), oder
//   b) im selben Namen dahinter hing („Tim Fragen zu den Ritterrüstungen“), oder
//   c) eine weitere Stelle eines Worts aus a) oder b) im selben Dokument ist; auch dann gefragt, wenn das Wort nicht ohne Frage stehen darf.
// Ein Wort aus COMMON_ASK direkt hinter dem Vornamen und jedes Wort aus b), das kein häufiges Wort ohne Frage ist (auch ohne
// Genitiv-s), muss gefragt sein (oder einen eigenen Treffer haben).
// neu: { names, lex } der neuen Version; a, n: Ergebnis alt und neu; rest: Sammelfrage neu (restWords); known: Wortliste
import { fold } from '../src/core/fold.js';
import * as lex from '../src/core/lexicon.js';
import { tokenize } from '../src/core/detect.js';
import { COMMON_ASK } from '../src/generated/names.js';

const CA = new Set(COMMON_ASK.split('|'));
const inAny = (k) => lex.inLists(k) || lex.inGnd(k) || lex.inGndAsk(k) || lex.inAskAfter(k) || lex.isAmbiguous(k);
const key = (t) => fold(t.normalize('NFC'));
// Fließtext: vor „Vorname Wort“ oder dahinter ein kleingeschriebenes Wort, dazwischen nur Leerzeichen; nie nach Anrede, Titel, Gruß- oder
// Rollenwort, nach einem Doppelpunkt oder vor „geb.“
function fliesstext(text, s, e) {
  const B = text.slice(Math.max(0, s - 60), s); const N = text.slice(e, e + 40);
  if (/:[ \u00a0]*$/.test(B) || /^[ \u00a0,]*geb(?:\.|oren)/i.test(N)) return false;
  const w = /([\p{L}\p{M}]+)\.?[ \u00a0\u2000-\u200a\u202f]+$/u.exec(B);
  if (w && lex.isTitle(key(w[1]))) return false;
  return (!!w && /^\p{Ll}/u.test(w[1]) && !w[0].includes('.')) || /^[ \u00a0\u2000-\u200a\u202f]+\p{Ll}/u.test(N);
}
// Protokoll: jede Stelle, an der eine Prüfung die Ausnahme nutzt (wo = Datei); jeder Lauf schreibt sie in seinen Bericht
const genutzt = new Set();
export const genutztZeilen = () => ['', `Ausnahme von 3.2.0 genutzt (Datei, Satz, Wort): ${genutzt.size} Stellen`, '', ...[...genutzt].map((x) => `- ${x}`), ''];
export function ausnahme(a, n, rest, known, wo = null) {
  const cont = []; // [Anfang, Ende, direkt hinter dem Vornamen?]
  const keys = new Set();
  for (const h of a.hits) {
    if (h.type !== 'person' || !h.comps) continue;
    const W = h.comps.filter((c) => c.type === 'W');
    const p = W.findIndex((c, i) => i > 0 && W[i - 1].F && lex.isCommonNoName(c.key));
    if (p < 1 || !fliesstext(a.fullText, h.s, W[p].e)) continue;
    for (const c of h.comps.slice(h.comps.indexOf(W[p]))) { cont.push([c.s, c.e, c === W[p]]); if (c.type === 'W') keys.add(c.key); }
  }
  const over = (r, x) => r.hits.some((h) => h.on && h.s < x.e && h.e > x.s);
  const asked = new Set(rest.map((w) => w.key));
  const allowed = []; const bad = [];
  for (const tk of tokenize(a.fullText)) {
    if (!tk.word || !over(a, tk) || over(n, tk)) continue;
    const c = cont.find(([s, e]) => s < tk.e && e > tk.s);
    const k = key(tk.t);
    const again = !c && (keys.has(k) || keys.has(k.replace(/(?:es|s|n)$/, '')));
    if (!c && !again) { bad.push(`„${tk.t}“ nicht mehr ersetzt`); continue; }
    const own = n.hits.some((h) => h.s < tk.e && h.e > tk.s);
    if (tk.cap && !own) {
      // hinter dem Vornamen: COMMON_ASK; weiter hinten: alles außer häufigen Wörtern ohne Frage, die auch ohne -s kein Name sind
      // (Teile an Bindestrich und Apostroph einzeln, ab 3 Buchstaben, großgeschrieben)
      const parts = c && c[2] ? [tk.t] : (tk.t.match(/[\p{L}\p{M}]+/gu) || []).filter((p) => [...p].length >= 3 && /^\p{Lu}/u.test(p));
      const must = (p) => (c && c[2] ? CA.has(key(p)) : !lex.isStopWord(p) && (!lex.isCommonNoName(key(p)) || inAny(key(p)) || inAny(key(p).replace(/s$/, ''))));
      const open = parts.filter((p) => must(p) && !asked.has(key(p)));
      if (open.length) { bad.push(`„${open.join(', ')}“ weder ersetzt noch gefragt`); continue; }
    }
    const L = a.fullText.lastIndexOf('\n', tk.s - 1) + 1; const R = (a.fullText.indexOf('\n', tk.e) + 1 || a.fullText.length + 1) - 1;
    const part = a.fullText.slice(Math.max(L, tk.s - 45), Math.min(R, tk.e + 30));
    allowed.push({ s: tk.s, e: tk.e, word: tk.t, satz: part.trim(), how: again ? 'weitere Stelle' : c[2] ? 'hinter dem Vornamen' : 'dahinter im selben Namen', ask: asked.has(k) });
  }
  if (wo) for (const x of allowed) genutzt.add(`${wo}: „${x.satz}“ – „${x.word}“ (${x.how}${x.ask ? ', gefragt' : ''})`);
  // neue Wörter der Sammelfrage: hinter einem Vornamen (COMMON_ASK) oder eine der Stellen oben
  const after = new Set((n.gndAsk || []).filter((x) => x.after && CA.has(x.key)).map((x) => x.key));
  const newAsk = new Set([...after, ...allowed.flatMap((x) => [x.word, ...x.word.split(/[-‐‑'’]/)]).map(key).flatMap((k) => [k, k + 's', k.replace(/s$/, '')])]);
  return { allowed, bad, newAsk };
}
// Treffer der alten Version ohne die erlaubten Stellen (Ende gekürzt; ganz entfallene Treffer weg), zum Vergleich mit der neuen
export function trimHits(a, allowed) {
  const gone = (tk) => allowed.some((x) => x.s === tk.s);
  return a.hits.flatMap((h) => {
    if (!h.on || !allowed.some((x) => x.s < h.e && x.e > h.s)) return [h];
    const left = tokenize(a.fullText.slice(h.s, h.e), h.s).filter((tk) => tk.word && !gone(tk));
    return left.length ? [{ ...h, e: left[left.length - 1].e, cut: true }] : [];
  });
}
const slim = (h) => [h.s, h.e, h.type, h.on].join(':');
// Gleich bis auf die Ausnahme? Liefert { ok, allowed, why }. rest: Einträge der Sammelfrage ohne Felder, die die alte Version nicht kennt
export function gleichBisAusnahme(a, n, restA, restN, known, wo = null) {
  const x = ausnahme(a, n, restN, known, wo);
  const cut = trimHits(a, x.allowed);
  const why = [...x.bad];
  if (cut.map(slim).sort().join() !== n.hits.map(slim).sort().join()) why.push('andere Treffer');
  const certs = (list) => new Map(list.map((h) => [slim(h), h.cert]));
  const cn = certs(n.hits); if (cut.some((h) => !h.cut && cn.get(slim(h)) !== h.cert)) why.push('andere Einstufung');
  if (JSON.stringify(a.orgWeak) !== JSON.stringify(n.orgWeak)) why.push('andere Hinweise');
  const flat = (w) => `${w.key}:${w.count}`;
  const had = new Set(restA.map((w) => w.key));
  if (restN.filter((w) => had.has(w.key) || !x.newAsk.has(w.key)).map(flat).join() !== restA.map(flat).join()) why.push('andere Sammelfrage');
  return { ok: !why.length, why: why.join(', '), allowed: x.allowed };
}
