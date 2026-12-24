// Version 3.2.0: „Mit ersetzte Wörter“. Gewöhnliche Wörter, die nur wegen eines Vornamens davor mit ersetzt wurden
// („Jonas Zeugnis ist gut.“). Die Erkennung bleibt genau wie in 3.1.0; hier wird nur gelesen und gerechnet, nie ersetzt oder
// freigegeben. Ein Wort wird erst durch einen Klick frei und wirkt dann wie ein Eintrag unter „Ausnahmen“ (nur für das
// geladene Dokument, siehe app.docFree in src/ui/app.js).
//   candidateWords: Wörter der festen Liste hinter einem Vornamen, die angeboten werden DÜRFEN (Anrede, Rolle usw. sperren)
//   probeWord:      Proberechnung mit und ohne Ausnahme. Angeboten wird nur, wenn genau das Wort frei wird und sonst nichts
// Im Zweifel wird ein Wort nicht angeboten; dann bleibt es ersetzt.
import { fold, umlautVariant } from './fold.js';
import * as lex from './lexicon.js';
import { analyze, tokenize, replacementsByUnit, applyReplacements, leakForms, orgLeakPhrases, findLeaks } from './detect.js';
import { restWords } from './restwoerter.js';

const letters = (w) => fold(w).replace(/[^\p{L}\p{N}]+/gu, '');
const partsOf = (t) => String(t || '').normalize('NFC').split(/[^\p{L}\p{M}]+/u).filter(Boolean);
const spellings = (w) => { const v = umlautVariant(w); return v ? [fold(w), fold(v)] : [fold(w)]; };
// gleiches Wort, auch mit einer Endung („Zeugnisses“) oder ohne die Endung des Wortes („Zeugnis“ zu „Zeugnisse“)
const akin = (k, key) => k === key || (k.startsWith(key) && k.length <= key.length + 3) || (k.length >= 4 && key.startsWith(k) && key.length <= k.length + 2);

// ---------- Anrede, Titel, Rolle, „Familie“ ----------
const TITLE_MORE = new Set(['hrn', 'hr', 'hrrn', 'herren', 'frauen', 'damen', 'fam', 'familien', 'geschw', 'geschwister', 'ehepaar', 'eheleute', 'klassenltg', 'kl', 'ltg', 'schulltg', 'stv',
  'eltern', 'grosseltern', 'mama', 'papa', 'mutti', 'vati', 'kind', 'kinder', 'kindes', 'junge', 'jungen', 'madchen', 'baby', 'zwilling', 'zwillinge',
  'chef', 'chefin', 'pate', 'patin', 'vormund', 'hausmeister', 'hausmeisterin', 'sekretar', 'sekretarin', 'werte', 'werter', 'geehrtes', 'geehrten', 'lieben', 'grusse', 'gruss', 'gez', 'unterschrift',
  'su', 'sus', 'schul', 'sch', 'schw', 'mdm', 'mdme', 'lk', 'lehrkraft', 'fachkraft', 'person', 'geb', 'geborene', 'geborener', 'geborenen', 'geboren', 'verh', 'verheiratete', 'em', 'emer', 'habil', 'mult', 'sc', 'ed', 'eng', 'akad', 'staatl', 'arzt', 'arztin', 'zahnarzt', 'azubis']);
// das Wort wird als Name eingeführt („Sie heißt …“, „ein Kind namens …“, „Nachname: …“)
const CALLED = /^(?:heisst|heissen|heisse|heiss|hiess|hiessen|namens|genannt\p{L}*|nennt|nennen|nannte\p{L}*|\p{L}*namen?s?)$/u;
const ROLE_PART = [...lex.WEAK_TITLES].filter((x) => x.length >= 5).concat(['familie', 'eltern', 'leitung', 'leiter', 'leiterin', 'erzieher', 'erzieherin', 'padagoge', 'padagogin',
  'therapeut', 'therapeutin', 'psychologe', 'psychologin', 'berater', 'beraterin', 'sprecher', 'sprecherin', 'praktikant', 'praktikantin', 'assistent', 'assistentin', 'referent', 'referentin', 'helfer', 'helferin', 'pfleger', 'pflegerin', 'tutor', 'dozent', 'wart', 'meister', 'beamter', 'beamte', 'auszubildende', 'angehorige', 'verwandte', 'arzt', 'arztin', 'vertreter', 'vertreterin', 'begleitung', 'begleiter', 'begleiterin', 'trainer', 'trainerin', 'kraft', 'vertretung', 'geschwister']);
// weitere Titel, Berufe und Rollen, auch solche, die zugleich in den Namenslisten stehen („Graf“, „Koch“), und kleingeschrieben
const ROLE_MORE = new Set([
  'graf', 'grafin', 'baron', 'baronin', 'baroness', 'freiherr', 'freifrau', 'freiin', 'herzog', 'konig', 'prinz', 'prinzessin', 'furst', 'kaiser', 'ritter', 'edler', 'lord', 'lady', 'sir', 'kaplan', 'kantor',
  'abt', 'abtissin', 'imam', 'rabbi', 'rabbiner', 'papst', 'bischof', 'bischofin', 'kardinal', 'diakon', 'diakonisse', 'priester', 'vikar', 'kuster', 'mesner', 'propst', 'superintendent', 'monch', 'nonne',
  'prediger', 'organist', 'hodscha', 'seelsorger', 'ministrant', 'konfirmand', 'major', 'general', 'feldwebel', 'polizist', 'soldat', 'schoffe', 'tater', 'opfer', 'forster', 'koch', 'kochin', 'backer',
  'metzger', 'fahrer', 'handwerker', 'gartner', 'maler', 'schreiner', 'tischler', 'friseur', 'verkaufer', 'kaufmann', 'kauffrau', 'putzfrau', 'techniker', 'ingenieur', 'architekt', 'programmierer', 'kunstler',
  'musiker', 'autor', 'journalist', 'fotograf', 'schwager', 'vetter', 'cousin', 'kusine', 'enkelkind', 'schwiegersohn', 'pflegekind', 'uroma', 'partner', 'verlobter', 'verlobte', 'witwe', 'witwer', 'bub',
  'bube', 'madel', 'mann', 'manner', 'coach', 'bewerber', 'mieter', 'vermieter', 'bewohner', 'teilnehmer', 'dolmetscher', 'ubersetzer', 'hebamme', 'arbeiter', 'fsjler', 'bfdler', 'bufdi', 'antragsteller',
  'gast', 'besucher', 'betroffener', 'betroffene', 'pflegebedurftiger', 'fluchtling', 'schutzling', 'mundel', 'spieler', 'mitglied', 'vorstand', 'inhaber', 'besitzer', 'senator', 'stadtrat', 'studierende',
  'referendar', 'anwarter', 'lehrling', 'hospitant', 'doktorand', 'absolvent', 'kamerad', 'sportler', 'klassler', 'abiturient', 'schlichter', 'logopade', 'logopadin', 'sanitater', 'apotheker', 'heilpraktiker',
  'orthopade', 'psychiater', 'chirurg', 'babysitter', 'kinderfrau', 'elternteil', 'berechtigter', 'berechtigte', 'bezugsperson', 'kontaktperson', 'kontakt', 'ansprechpartner', 'sachbearbeiter', 'moderator',
  'mentor', 'boss', 'lotse', 'lotsin', 'zivi', 'aushilfe', 'ehrenamtliche', 'ehrenamtlicher', 'freiwillige', 'freiwilliger', 'beauftragte', 'beauftragter', 'bevollmachtigter', 'bevollmachtigte', 'unterzeichner',
  'empfanger', 'absender', 'verfasser', 'geschadigter', 'geschadigte', 'verletzter', 'verletzte', 'verstorbene', 'verstorbener', 'erbe', 'erbin', 'schwesterherz', 'hauptmann', 'feuerwehrmann', 'feuerwehrfrau',
  'obmann', 'fachmann', 'schulkoch']);
const ROLE_VERB = new Set(['kochen', 'koche', 'malern']); // Tätigkeitswörter, keine Rolle
const ROLE_TAIL = [...ROLE_MORE].filter((x) => x.length >= 6 || x === 'graf'); // auch als Ende eines Worts („Busfahrer“, „Schulsozialarbeiter“)
const ROLE_END = ['', 'n', 'en', 's', 'es', 'in', 'innen', 'r', 'e'];
function isRole(word) {
  const k = letters(word);
  if (!k) return false;
  if (/\p{L}[-‐‑]\p{L}/u.test(word) && word.split(/[-‐‑]/u).some(isRole)) return true; // „Ex-Mann“, „Co-Trainer“
  if (lex.isTitle(k) || TITLE_MORE.has(k) || CALLED.test(k)) return true;
  if (k.length >= 7 && /(?:er|ist|ent|ant|tor|sor|loge|log|arzt|wart|age)in(?:nen)?$/.test(k)) return true; // „praktikantin“, „ergotherapeutin“
  for (const e of ROLE_END) {
    if (!k.endsWith(e)) continue;
    const b = k.slice(0, k.length - e.length);
    if (b.length >= 3 && lex.isTitle(b) && b.length + e.length >= 5) return true;
    if (ROLE_PART.some((x) => b.endsWith(x))) return true;
    if (!ROLE_VERB.has(k) && (ROLE_MORE.has(b) || ROLE_TAIL.some((x) => b.endsWith(x)))) return true;
  }
  return false;
}
const LINK = new Set(['und', 'oder', 'sowie', 'bzw', 'u', 'ist', 'war', 'sind', 'waren', 'als', 'wie', 'von', 'van', 'vom', 'de', 'del', 'della', 'di', 'da', 'dos', 'du', 'le', 'la', 'al', 'el', 'bin', 'ibn', 'bint',
  'ben', 'abu', 'ter', 'ten', 'zu', 'zum', 'zur', 'af', 'y', 'e', 'mac', 'ap']);
const MAX_BACK = 12;
const MAX_SCAN = 60;
const MONTH_ABBR = new Set(['jan', 'jän', 'feb', 'febr', 'mär', 'mrz', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'okt', 'nov', 'dez'].map(fold));

// Steht das Wort toks[k] hinter Anrede, Titel, Rolle, „Familie“ (auch mit Vornamen, Zeichen, Zeilenwechsel oder „ist“ dazwischen)?
// names(tok): bekannter Name aus den Listen. word(text): steht in der deutschen Wortliste. Zurück bis zum ersten gewöhnlichen Wort.
function behindRole(unitToks, ui, k, names, word) {
  let toks = unitToks[ui];
  let j = k - 1;
  // Punkt nach einem Kürzel („Hrn.“, „Geschw.“, „Sozialpäd.“, „mult.“, „A.“) ist kein Satzende
  const abbrev = (p) => [...p.t].length <= 2 || isRole(p.t) || (!names(p) && ((p.cap && [...p.t].length <= 3) || !word(p.t)));
  // auch nicht nach einer Zahl oder einem Monatskürzel („ab 1. August“, „01.08.2025“, „8.30 Uhr“, „Sept. 2025“)
  const dotted = (p) => /\p{N}$/u.test(p.t) || (p.word && (MONTH_ABBR.has(fold(p.t)) || abbrev(p)));
  const ends = (i) => /^[.!?…;]$/.test(toks[i].t) && !(toks[i].t === '.' && i > 0 && (toks[i - 1].e === toks[i].s || !toks[i - 1].word) && dotted(toks[i - 1]));
  // Rolle an dieser Stelle, auch „M.A.“, „B. Sc.“
  const roleAt = (i) => toks[i].word && (isRole(toks[i].t) || (/^[MB]$/.test(toks[i].t) && !!toks[i + 2] && toks[i + 1].t === '.' && /^(?:A|Sc|Ed|Eng)$/.test(toks[i + 2].t)));
  // Beim ersten gewöhnlichen Wort: Steht vorher im selben Satz (auch über Zeilen hinweg) eine Rolle, im Zweifel sperren
  // („die Mutter der Lena …“, „Lehrerin ist jetzt Lena …“)
  const stop = () => {
    for (let n = 0; n < MAX_SCAN; n++, j--) {
      while (j < 0) { if (ui === 0) return false; ui -= 1; toks = unitToks[ui]; j = toks.length - 1; if (j < 0) return false; }
      if (roleAt(j)) return true;
      if (!toks[j].word && ends(j)) return false;
    }
    return false;
  };
  for (let n = 0; n < MAX_BACK; n++, j--) {
    while (j < 0) {
      if (ui === 0) return false;
      ui -= 1; toks = unitToks[ui]; j = toks.length - 1;
    }
    const t = toks[j];
    if (!t.word) {
      if (ends(j)) return !!(toks[j - 1] && toks[j - 1].word && isRole(toks[j - 1].t));
      continue;
    }
    if (roleAt(j)) return true;
    const f = fold(t.t);
    const glued = j > 0 && !toks[j - 1].word && toks[j - 1].e === t.s;
    if (names(t) || [...t.t].length === 1 || LINK.has(f)) continue;
    if (glued && /^(?:in|innen|r|n|en|rin)$/.test(f)) continue; // „Schüler/in“, „Lehrer*innen“
    if ((f === 'der' || f === 'den' || f === 'dem') && j > 0 && LINK.has(fold(toks[j - 1].t))) continue; // „von der …“
    // ein anderes großgeschriebenes Wort direkt davor kann eine Rolle sein („Schulsprecherin Anna …“): im Zweifel sperren;
    // Satzanfang mit einem gewöhnlichen kleinen Wort („Heute Zeugnis …“, „Das Zeugnis …“) nicht
    if (t.cap && !(lex.isStopWord(t.t) || lex.DETERMINERS.has(f) || lex.PREPOSITIONS.has(f))) return true;
    return stop();
  }
  return true; // sehr lange Kette: im Zweifel sperren
}

const sortedOn = (result) => result.hits.filter((h) => h.on).sort((a, b) => a.s - b.s);
const typeCode = { person: 1, org: 2 };
// je Zeichen des ganzen Texts: 0 = bleibt stehen, sonst Art des Treffers
function maskOf(result) {
  const m = new Uint8Array(result.fullText.length);
  for (const h of result.hits) {
    if (!h.on) continue;
    const c = typeCode[h.type] || 3;
    if (h.parts && h.type === 'person') for (const p of h.parts) m.fill(c, p.s, p.e);
    else m.fill(c, h.s, h.e);
  }
  return m;
}

// Gewöhnliche Wörter der festen Liste, die hinter einem Vornamen mit ersetzt sind. Liefert [{key, word}] in der Reihenfolge des
// Dokuments. ctx: {units, state, result, known, metaNames, linkTexts}
export function candidateWords(ctx) {
  const { units, state, result } = ctx;
  const { fullText } = result;
  const found = new Map();
  for (const h of sortedOn(result)) {
    if (h.type !== 'person' || h.origin !== 'auto') continue;
    const comps = h.comps || [];
    let given = false;
    for (const c of comps) {
      if (c.type !== 'W') continue;
      const word = fullText.slice(c.s, c.e);
      if (given && !found.has(c.key) && c.key === fold(word) && lex.isNormalWord(c.key) && !lex.isAnyFirst(c.key) && !lex.inLists(c.key)) found.set(c.key, { key: c.key, word });
      if (lex.isAnyFirst(c.key)) given = true;
    }
  }
  if (!found.size) return [];
  const blocked = new Set();
  const keys = [...found.keys()];
  const block = (w) => { for (const k of spellings(w)) for (const key of keys) if (akin(k, key)) blocked.add(key); };
  const blockText = (t) => { for (const w of partsOf(t)) block(w); };
  // von Hand Eingetragenes, Namen aus den Dateiangaben, Adressen (E-Mail, Web, Konten), Einrichtungen
  for (const t of [...(state.manualTerms || []), ...(state.orgTerms || [])]) blockText(t);
  for (const m of ctx.metaNames || []) blockText(m.name);
  for (const t of ctx.linkTexts || []) blockText(t);
  for (const m of fullText.matchAll(/[^\s<>()"„“,;]*(?:@|:\/\/|www\.)[^\s<>()"„“,;]+/gu)) blockText(m[0]);
  for (const h of result.hits) {
    if (h.type !== 'person') { blockText(fullText.slice(h.s, h.e)); continue; }
    // hinter einer Anrede oder Rolle erkannt, Namensspalte, von Hand, GROSS-Form: kein Fall „nur wegen eines Vornamens“
    if (h.titled || h.role || h.column || h.colHit || h.capsManual || (h.origin !== 'auto' && h.origin !== 'propagated')) blockText(fullText.slice(h.s, h.e));
  }
  // jede Stelle im Dokument (auch Doppelwörter und gebeugte Formen, auch wenn sie nicht ersetzt ist)
  const unitToks = units.map((u, i) => tokenize(u.text, result.unitStarts[i]));
  const names = (t) => (t.cap && (lex.isAnyFirst(fold(t.t)) || lex.inLists(fold(t.t))) && !lex.isStopWord(t.t));
  const role = (text) => tokenize(text).some((t) => t.word && isRole(t.t));
  units.forEach((u, ui) => {
    const toks = unitToks[ui];
    toks.forEach((t, k) => {
      if (!t.word) return;
      const own = new Set([t.t, ...partsOf(t.t)].flatMap(spellings));
      const mine = keys.filter((key) => !blocked.has(key) && [...own].some((x) => akin(x, key)));
      if (!mine.length) return;
      const nx = toks[k + 1];
      const near = nx && nx.word && /^\s+$/.test(fullText.slice(t.e, nx.s));
      if (behindRole(unitToks, ui, k, names, ctx.known) || (near && lex.POST_TITLES.has(fold(nx.t))) || (u.leftUnits || []).some((l) => units[l] && role(units[l].text))) for (const key of mine) blocked.add(key);
    });
  });
  return [...found.values()].filter((w) => !blocked.has(w.key));
}

const withWord = (state, words) => ({ ...state, exceptions: [...state.exceptions, ...words] });
const restSig = (units, result, exceptions, known) => restWords(units, result, exceptions, known).map((w) => w.key + '@' + w.where.join(',')).join('|');
// Funde des Schlusschecks im fertigen Text: 'Abschnitt|Wort' -> Anzahl
function leakCounts(units, result) {
  const forms = leakForms(result);
  const phrases = orgLeakPhrases(result);
  const reps = replacementsByUnit(result, units);
  const out = new Map();
  units.forEach((u, i) => {
    const text = applyReplacements(u.text, reps[i]);
    for (const l of findLeaks(forms, [{ where: '', text, plain: text }], phrases)) { const k = i + '|' + l.word; out.set(k, (out.get(k) || 0) + 1); }
  });
  return out;
}
export function wordInTexts(key, words) { for (const w of words) if (akin(w, key)) return true; return false; }
// Wörter aus Texten außerhalb der Prüfansicht (Dateieigenschaften, Feldfunktionen, Link-Ziele …) als Vergleichsmenge
export function hiddenWordSet(texts) {
  const s = new Set();
  for (const t of texts) for (const w of partsOf(t)) for (const k of spellings(w)) s.add(k);
  return s;
}

// Proberechnung für EIN Wort. ctx: {units, state (samt schon freigegebener Wörter), extra (für analyze), result (Stand ohne die
// Freigabe), known (Wortliste), asks(result) -> Kennungen der offenen und beantworteten Fragen, hidden (hiddenWordSet)}.
// Liefert {ok: true, places: [{unit, s, e}], result} oder {ok: false, why}.
// opt.keep: Prüfung einer schon gegebenen Freigabe (zusätzlich Ersetztes stört dann nicht).
export function probeWord(ctx, w, opt = {}) {
  const { units, state } = ctx;
  const no = (why) => ({ ok: false, why });
  if (!ctx.hidden || wordInTexts(w.key, ctx.hidden)) return no('versteckter Text');
  const a = ctx.result;
  const st = withWord(state, [w.word]);
  const b = analyze(units, st, ctx.extra);
  const ma = maskOf(a);
  const mb = maskOf(b);
  const places = [];
  for (let ui = 0; ui < units.length; ui++) {
    const base = a.unitStarts[ui];
    const end = base + units[ui].text.length;
    let diff = false;
    for (let i = base; i < end; i++) if (ma[i] !== mb[i]) { diff = true; break; }
    if (!diff) continue;
    const inWord = new Uint8Array(end - base);
    for (const t of tokenize(units[ui].text, base)) {
      if (fold(t.t) !== w.key) continue;
      let lost = 0;
      for (let i = t.s; i < t.e; i++) if (ma[i] && !mb[i]) lost++;
      if (!lost) continue;
      if (lost !== t.e - t.s) return no('Teil eines Worts');
      inWord.fill(1, t.s - base, t.e - base);
      places.push({ unit: ui, s: t.s - base, e: t.e - base });
    }
    for (let i = base; i < end; i++) {
      if (ma[i] === mb[i] || inWord[i - base] || !/[\p{L}\p{M}\p{N}@\uD800-\uDFFF]/u.test(a.fullText[i])) continue;
      if (ma[i] && !mb[i]) return no('anderer Text wird frei');
      if (!opt.keep) return no('anderer Text wird anders ersetzt');
    }
  }
  if (!places.length) return no('keine Stelle');
  if (restSig(units, a, state.exceptions, ctx.known) !== restSig(units, b, st.exceptions, ctx.known)) return no('Sammelfrage ändert sich');
  if (ctx.asks(a) !== ctx.asks(b)) return no('Frage ändert sich');
  // Außer dem Wort selbst bleibt jeder Name dem Schlusscheck und dem Ersetzer für versteckte Texte bekannt
  const fb = leakForms(b);
  const own = new Set(spellings(w.word));
  for (const k of leakForms(a).keys()) if (!fb.has(k) && !own.has(k)) return no('ein anderer Name entfällt');
  const pb = new Set(orgLeakPhrases(b).map((x) => x.full));
  for (const x of orgLeakPhrases(a)) if (!pb.has(x.full)) return no('eine Einrichtung entfällt');
  // Der Schlusscheck darf keinen Fund verlieren
  const lb = leakCounts(units, b);
  for (const [k, n] of leakCounts(units, a)) if ((lb.get(k) || 0) < n) return no('Schlusscheck meldet weniger');
  return { ok: true, places, result: b };
}
