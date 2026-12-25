// Version 2.7.0: Texte von Verweisen in Word/Excel, die keiner Einheit der Prüfansicht gehören: Link-Ziele (externe
// Beziehungen), Link-Hinweise (tooltip), Feldfunktionen (HYPERLINK in instr/instrText). Die Analyse vergibt für
// Webadressen und Konten darin im Modus „rückbaufähig“ eigene Nummern, damit der Rückbau sie exakt herstellt.
import { parseXml, allElements } from './xmlutil.js';
import { findPropertyParts, CORE_CLEAR, APP_CLEAR, hasAncestor } from './meta.js';

export async function collectLinkTexts(zip, docs) {
  const out = [];
  if (!zip) return out;
  for (const n of Object.keys(zip.files).filter((x) => !zip.files[x].dir && /\.rels$/i.test(x)).sort()) {
    let doc;
    try { doc = parseXml(await zip.file(n).async('string'), n); } catch { continue; }
    for (const r of allElements(doc)) {
      if (r.localName === 'Relationship' && r.getAttribute('TargetMode') === 'External') out.push(r.getAttribute('Target') || '');
    }
  }
  for (const [n, doc] of docs || []) {
    if (/\.rels$/i.test(n)) continue;
    for (const el of allElements(doc)) {
      for (const a of Array.from(el.attributes)) if (a.localName === 'tooltip' || a.localName === 'instr' || a.localName === 'display') out.push(a.value);
      if (el.localName === 'instrText' || (el.localName === 'f' && /HYPERLINK/i.test(el.textContent))) out.push(el.textContent);
    }
  }
  return out.filter((t) => t && /[./:@]/.test(t));
}

// Version 3.6.0: alle Texte, die beim Schreiben der Datei NICHT über die Prüfansicht, sondern nebenbei ersetzt werden (Link-Hinweise,
// Feldfunktionen, Formen- und Textmarkennamen, Link-Ziele, Zusatzdaten …), dazu die Bezeichnungen der Abschnitte (Blattnamen). Ohne das, was
// beim Schreiben ohnehin geleert wird (Autor, Titel …). Lieber zu viel als zu wenig: jedes Attribut und jeder Text ohne Abschnitt zählt
// (dass nichts fehlt, prüft tests/benennung-test.mjs an allen Testdateien). raw: Ergebnis von readDocx/readXlsx
const PERSON_ATTRS = /^(author|displayName|initials|userId|providerId|userName)$/;
export async function collectSideTexts(raw) {
  const out = [];
  for (const u of raw.units || []) if (u.label) out.push(u.label);
  if (!raw.zip) return out;
  const props = await findPropertyParts(raw.zip, raw.docs);
  const has = (list, n) => [...list].includes(n);
  for (const n of Object.keys(raw.zip.files).filter((x) => !raw.zip.files[x].dir && /\.(xml|rels)$/i.test(x))) {
    let doc = raw.docs.get(n);
    if (!doc) { try { doc = parseXml(await raw.zip.file(n).async('string'), n); } catch { continue; } }
    const rels = /\.rels$/i.test(n);
    for (const el of allElements(doc)) {
      if (rels) { if (el.getAttribute('TargetMode') === 'External') { const t = el.getAttribute('Target') || ''; out.push(t); try { out.push(decodeURIComponent(t)); } catch { /* ungültige Kodierung */ } } continue; }
      const own = raw.ownedAttrs && raw.ownedAttrs.get(el);
      for (const a of Array.from(el.attributes)) if (a.value && !(own && own.has(a.name)) && !PERSON_ATTRS.test(a.localName) && !/^xmlns/.test(a.name)) out.push(a.value);
      if (raw.owned && raw.owned.has(el)) continue;
      const ln = el.localName;
      if (has(props.core, n) && CORE_CLEAR.includes(ln)) continue;
      if (has(props.app, n) && (APP_CLEAR.includes(ln) || (raw.kind === 'docx' && ln === 'lpstr' && hasAncestor(el, 'TitlesOfParts')))) continue;
      if (has(props.custom, n) && /^(lpwstr|lpstr|bstr)$/.test(ln)) continue;
      if (raw.kind === 'xlsx' && ln === 'author' && el.parentNode && el.parentNode.localName === 'authors') continue;
      for (const c of Array.from(el.childNodes)) if ((c.nodeType === 3 || c.nodeType === 4) && c.nodeValue.trim()) out.push(c.nodeValue);
    }
  }
  return out;
}
