// Version 3.4.0: Hinweis „kaum Großbuchstaben“. Klein geschriebene Namen erkennt das Tool nicht („gestern war noch lukas
// petersen da“). Nur ein Hinweis: ersetzt nichts, fragt nichts. Gezählt werden Wörter ab 2 Buchstaben im ganzen Text; in
// gewöhnlichen deutschen Texten beginnt mindestens jedes vierte groß (alle Testtexte über 26 %), die Grenze liegt bei 15 %.
export const FEW_CAPS_SHARE = 0.15;
export const FEW_CAPS_WORDS = 4;
export function fewCapitals(texts) {
  let words = 0;
  let caps = 0;
  for (const t of texts) for (const w of String(t || '').match(/\p{L}[\p{L}\p{M}]+/gu) || []) { words++; if (/^\p{Lu}/u.test(w)) caps++; }
  return words >= FEW_CAPS_WORDS && caps < words * FEW_CAPS_SHARE;
}
