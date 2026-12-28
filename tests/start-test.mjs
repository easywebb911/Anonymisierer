// Version 3.5.1 bis 3.5.3 „Startbildschirm“ gegen 3.5.0 (Maße auch gegen 3.5.1): nur das Aussehen der Startseite. Über die echte Oberfläche (Chromium, file://). Alle Namen erfunden.
// 1. Maße der Startseite bei 1366×768, 1463×635, 1771×918 und 1920×1080 (vorher/nachher), Mitte des Blocks bei 44 % der Fensterhöhe, mindestens 24 px unter dem Kopf, nichts rollt
// 2. Heller Streifen hinter dem Kopf über die ganze Breite, ohne Kante (Bildpunkte; Gegenprobe 3.5.0)
// 3. Karten, Pillen, Farben und Texte der Startseite wie 3.5.0
// 4. Alle anderen Bildschirme Bildpunkt für Bildpunkt wie 3.5.0 („Unsichere Treffer“ an und aus)
// 5. Überschriften haben nach dem Wechsel den Fokus, aber keinen Rahmen (Gegenprobe 3.5.0); Knöpfe, Karten und Felder behalten ihn.
//    Für den Bildvergleich wird nur der Rahmen der Überschrift auch in 3.5.0 ausgeblendet
// 6. Karten unter der Maus: nur die Farbe ändert sich (150 ms; bei „weniger Bewegung“ sofort), die Karte bewegt sich nicht; Rand, runde Ecken und Klicks bei allen vier Fenstergrößen; Fokus-Rahmen; ohne Maus Bildpunkt für Bildpunkt wie 3.5.1
// Aufruf: node tests/start-test.mjs <index-3.5.0.html> <index-3.5.1.html>   (Ergebnis: tests/START-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, goTo, rbNext, rbConfirm, saveKey, exportWithAck, screenOf } from './ui-helpers.mjs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.resolve(here, '..', 'index.html');
const OLD = path.resolve(process.argv[2] || path.join(here, 'out-alt', 'index-3.5.0.html'));
const PREV = path.resolve(process.argv[3] || path.join(here, 'out-alt', 'index-3.5.1.html'));
if (!fs.existsSync(OLD) || !fs.existsSync(PREV)) { console.error('Aufruf: node tests/start-test.mjs <index-3.5.0.html> <index-3.5.1.html>'); process.exit(2); }
const outDir = path.join(here, 'out', 'start'); fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
const out = ['# Startbildschirm (Version 3.5.3 gegen 3.5.0 und 3.5.1)', '', 'Alle Namen erfunden. Chromium.', '']; let good = 0; let total = 0;
const check = (n, ok, d = '') => { total++; if (ok) good++; out.push(`- ${ok ? 'OK' : '**FEHLER**'}: ${n}${ok || !d ? '' : ` – ${d}`}`); };
const browser = await chromium.launch(); const errors = []; const requests = [];
async function newPage(html, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, reducedMotion: 'reduce' }); const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => errors.push(e.message)); page.on('dialog', (d) => d.accept());
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  await page.addInitScript(() => { let n = 7; crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) { n = (n * 1103515245 + 12345) % 2147483648; a[i] = n >>> 8; } return a; }; }); // wiederholbare Kennung, damit die Bilder vergleichbar sind
  await page.goto('file://' + html); await page.evaluate(() => document.fonts.ready); return { page, ctx };
}
// vor dem Bild: Rahmen am fokussierten Element merken, Fußzeile (Version, Datum) und Rahmen der Überschrift ausblenden
const PREP = () => { document.querySelector('.foot').style.visibility = 'hidden'; scrollTo(0, 0); const e = document.activeElement; const r = [e.tagName, getComputedStyle(e).outlineStyle]; if (e.tagName === 'H1') e.style.outline = 'none'; return r; };
const measure = (page) => page.evaluate(() => {
  const q = (s) => document.querySelector(s); const R = (s) => q(s).getBoundingClientRect(); const C = (s, p) => getComputedStyle(q(s), p); const f = (x) => Math.round(x * 10) / 10;
  const h = R('#scr-start h1'); const l = R('#scr-start .lead'); const c = R('.bigcards'); const w = R('.howto'); const hs = C('#scr-start h1'); const ls = C('#scr-start .lead'); const bar = C('.top', '::before'); const d = document.documentElement;
  const pick = ['font', 'color', 'background', 'border', 'borderRadius', 'boxShadow', 'padding', 'letterSpacing', 'lineHeight', 'width', 'height'];
  return { h1: `${hs.fontSize}/${hs.fontWeight}`, h1zeile: Math.round(parseFloat(hs.lineHeight) / parseFloat(hs.fontSize) * 100) / 100, h1abstand: Math.round(parseFloat(hs.letterSpacing) / parseFloat(hs.fontSize) * 1000) / 1000, nachH1: f(l.top - h.bottom), lead: ls.fontSize, leadzeile: f(parseFloat(ls.lineHeight) / parseFloat(ls.fontSize)), nachLead: f(c.top - l.bottom),
    oben: f(h.top), unten: f(w.bottom), mitte: f((h.top + w.bottom) / 2), fenster: innerHeight / 2, streifen: f(parseFloat(bar.width)), rollt: d.scrollHeight - innerHeight, quer: d.scrollWidth - innerWidth, fuss: f(R('.foot').top), luft: f(h.top - R('.top').bottom), titelstil: JSON.stringify([hs, ls].map((k) => pick.map((p) => k[p]))), kopf: JSON.stringify([R('.brand'), R('.offline')]),
    stil: JSON.stringify(['.brand', '.offline', '.dot', '#go-anon', '#go-restore', '#go-anon svg', '#go-restore svg', '#go-anon .bigcard-title', '#go-anon .bigcard-text', '#go-restore .bigcard-title', '#go-restore .bigcard-text', '.howto', '.howto li', '.num', '.foot'].map((s) => { const k = C(s); return pick.map((p) => k[p]); }).concat([[hs.color, ls.color, C('body', '::before').background, bar.backgroundImage]])),
    innen: JSON.stringify([...document.querySelectorAll('#scr-start .bigcard *, #scr-start .howto *')].map((e) => { const b = e.getBoundingClientRect(); return [e.tagName, f(b.left - c.left), f(b.top - c.top), f(b.width), f(b.height)]; })),
    text: q('#scr-start').innerText + q('.top').innerText + q('.foot').innerText.replace(/Version \S+ · Stand \S+/, '') };
});
// größter Farbsprung zwischen Nachbarpunkten einer Bildzeile im Streifen (y = 5, über den Pillen), Vergleich zweier Bilder
const helper = await (await browser.newContext()).newPage();
const jump = (png) => helper.evaluate(async (b) => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()); const c = new OffscreenCanvas(im.width, 1).getContext('2d'); c.drawImage(im, 0, -5); const d = c.getImageData(0, 0, im.width, 1).data; let m = 0; for (let i = 4; i < d.length; i++) if (i % 4 < 3) m = Math.max(m, Math.abs(d[i] - d[i - 4])); return m; }, png.toString('base64'));

out.push('## Maße vorher/nachher', '', '| Fenster | Fassung | Überschrift | Unterzeile | Abstand darunter | Block oben–unten | Mitte Block / 44 % | Abstand zum Kopf | Streifen | rollt |', '|---|---|---|---|---|---|---|---|---|---|');
const later = [];
for (const [w, h] of [[1366, 768], [1463, 635], [1771, 918], [1920, 1080]]) {
  const m = {}; const j = {};
  for (const [v, html] of [['3.5.0', OLD], ['3.5.1', PREV], ['3.5.3', NEW]]) { const { page, ctx } = await newPage(html, w, h); const x = m[v] = await measure(page); const png = await page.screenshot(); j[v] = await jump(png); fs.writeFileSync(path.join(outDir, `start-${v}-${w}.png`), png); await ctx.close();
    out.push(`| ${w}×${h} | ${v} | ${x.h1}, Zeile ${x.h1zeile}, ${x.h1abstand} em | ${x.lead}, Zeile ${x.leadzeile} | ${x.nachH1} / ${x.nachLead} px | ${x.oben}–${x.unten} | ${x.mitte} / ${Math.round(x.fenster * 8.8) / 10} | ${x.luft} px | ${x.streifen} px | ${x.rollt} px |`); }
  const [a, b, c] = [m['3.5.0'], m['3.5.3'], m['3.5.1']]; const n = `${w}×${h}`;
  later.push(() => {
    check(`${n}: Überschrift 32px/600, Zeile 1,2, −0,02 em, 8 px darunter`, b.h1 === '32px/600' && b.h1zeile === 1.2 && b.h1abstand === -0.02 && b.nachH1 === 8, JSON.stringify(b));
    check(`${n}: Unterzeile 16px, Zeile 1,5, 40 px bis zu den Karten`, b.lead === '16px' && b.leadzeile === 1.5 && b.nachLead === 40);
    check(`${n}: Mitte des Blocks bei 44 % der Fensterhöhe, mindestens 24 px unter dem Kopf, nichts rollt`, Math.abs(b.mitte - b.fenster * 0.88) <= 0.5 && b.luft >= 24 && b.rollt <= 0 && b.quer <= 0 && b.unten < b.fuss, `${b.mitte} / ${b.fenster}`);
    check(`${n}: Streifen über die ganze Breite, ohne Kante`, b.streifen === w && j['3.5.3'] <= 1, `${b.streifen}, Sprung ${j['3.5.3']}`);
    if (w === 1920) check('  Gegenprobe: 3.5.0 hat dort eine Kante', j['3.5.0'] > 1, String(j['3.5.0']));
    check(`${n}: Karten, Pillen, Schritte, Fußzeile, Farben und Texte wie 3.5.0`, a.stil === b.stil && a.innen === b.innen && a.text === b.text && a.kopf === b.kopf && a.fuss === b.fuss);
    check(`${n}: Größe des Blocks, Überschrift und Unterzeile wie 3.5.1`, Math.abs((b.unten - b.oben) - (c.unten - c.oben)) < 0.15 && b.titelstil === c.titelstil && b.stil === c.stil && b.innen === c.innen);
  });
}
out.push(''); for (const f of later) f();
for (const [w, h] of [[1366, 565], [2560, 1300], [901, 600], [390, 844]]) { const { page, ctx } = await newPage(NEW, w, h); const b = await measure(page); await ctx.close(); check(`${w}×${h}: nichts rollt, Streifen über die ganze Breite`, b.rollt <= 0 && b.quer <= 0 && b.streifen === w, JSON.stringify([b.rollt, b.quer, b.streifen])); }

out.push('', '## Karten unter der Maus', '');
{
  const state = (page, id) => page.evaluate((s) => { const e = document.querySelector(s); const c = getComputedStyle(e); const a = getComputedStyle(e, '::after'); const b = e.getBoundingClientRect(); return { y: Math.round(b.top * 100) / 100, x: b.left, w: b.width, h: b.height, op: +a.opacity, dauer: [c.transitionDuration, a.transitionDuration].join(' '), art: [c.transitionProperty, a.transitionProperty].join(' '), rahmen: c.outline }; }, id);
  // mittlere Helligkeit einer leeren Stelle der Karte (rechts oben)
  const light = async (page, id) => { const b = await page.locator(id).boundingBox(); const png = await page.screenshot({ clip: { x: b.x + b.width - 90, y: b.y + 40, width: 40, height: 40 } }); return helper.evaluate(async (d) => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0); const q = c.getImageData(0, 0, im.width, im.height).data; let s = 0; for (let i = 0; i < q.length; i += 4) s += q[i] + q[i + 1] + q[i + 2]; return Math.round(s / (q.length / 4) / 3 * 10) / 10; }, png.toString('base64')); };
  for (const motion of ['no-preference', 'reduce']) {
    const { page, ctx } = await newPage(NEW, 1366, 768); await page.emulateMedia({ reducedMotion: motion }); const still = motion === 'reduce';
    for (const [id, name, dir, deck] of [['#go-anon', 'dunkle Karte', 1, 0.12], ['#go-restore', 'helle Karte', -1, 0.07]]) {
      const other = id === '#go-anon' ? '#go-restore' : '#go-anon'; await page.mouse.move(2, 760); await page.waitForTimeout(250);
      const r = await state(page, id); const o = await state(page, other); const l0 = await light(page, id);
      await page.hover(id); await page.waitForTimeout(250); const q = await state(page, id); const l1 = await light(page, id); const o1 = await state(page, other); const d = Math.round((l1 - l0) * 10) / 10; const up = Math.round((r.y - q.y) * 100) / 100;
      check(`${name}${still ? ', „weniger Bewegung“' : ''}: ${dir > 0 ? 'heller' : 'dunkler'} (${l0} → ${l1} von 255), bewegt sich nicht, ${still ? 'kein Übergang' : 'Übergang 150 ms'}`, d * dir >= 12 && d * dir <= 30 && q.op === deck && r.op === 0 && up === 0 && q.dauer === (still ? '0s 0s' : '0s 0.15s') && (still || q.art === 'all opacity') && q.w === r.w && q.h === r.h && q.x === r.x && JSON.stringify(o) === JSON.stringify(o1), JSON.stringify([r, q, d]));
      // Kontrast der Schrift aus den gezeichneten Farben: Schriftfarbe und Grund (hellster bzw. dunkelster Punkt der leeren Karte), beide unter der Farbschicht
      const k = await page.evaluate(([s, png, o, w]) => (async () => { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(png), (c) => c.charCodeAt(0))])); const c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0); const q = c.getImageData(0, 0, im.width, im.height).data; const L = (f) => { const [r, g, b] = f.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const text = (t) => getComputedStyle(document.querySelector(`${s} ${t}`)).color.match(/\d+/g).slice(0, 3).map((v) => v * (1 - o) + (w ? 255 : 0) * o); const K = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); const min = (t) => { const l = L(text(t)); let m = 99; for (let i = 0; i < q.length; i += 4) m = Math.min(m, K(l, L([q[i], q[i + 1], q[i + 2]]))); return Math.floor(m * 10) / 10; }; return [min('.bigcard-title'), min('.bigcard-text')]; })(), [id, (await page.screenshot({ clip: await page.locator(id).boundingBox().then((b) => ({ x: b.x + 90, y: b.y + 20, width: b.width - 120, height: 80 })) })).toString('base64'), q.op, dir > 0]);
      check(`  Kontrast der Schrift unter der Maus: Titel ${k[0]}, Text ${k[1]} (mindestens 4,5)`, k.every((x) => x >= 4.5 && x < 25));
      // Maus genau auf dem unteren Rand: die Karte bleibt ruhig
      await page.mouse.move(2, 760); await page.waitForTimeout(250); const seen = []; await page.mouse.move(r.x + 200, r.y + r.h - 1); for (let i = 0; i < 10; i++) { await page.waitForTimeout(60); await page.mouse.move(r.x + 200 + i % 2, r.y + r.h - 1); if (i > 3) seen.push((await state(page, id)).y); }
      check('  Maus auf dem unteren Rand: kein Flackern', new Set(seen).size === 1 && seen[0] === q.y, seen.join(' '));
      await page.mouse.move(2, 760); await page.waitForTimeout(250); check('  Maus weg: wie vorher', JSON.stringify(await state(page, id)) === JSON.stringify(r));
    }
    await page.mouse.click(...await page.locator('#go-restore').boundingBox().then((b) => [b.x + 200, b.y + b.height - 1])); check('  Klick auf dem unteren Rand öffnet den Rückbau', await screenOf(page) === 'r1'); await ctx.close();
  }
  // Rand und runde Ecken bei allen vier Fenstergrößen: jeder Randpunkt gehört mit und ohne Maus zur Karte wie in 3.5.1, kein Zittern, kein verlorener Klick
  const edge = (page, id) => page.evaluate((s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); const on = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && e.contains(t); }; const x0 = Math.floor(b.left) - 3; const x1 = Math.ceil(b.right) + 3; const y0 = Math.floor(b.top) - 3; const y1 = Math.ceil(b.bottom) + 3; const map = []; const rim = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const corner = x <= x0 + 34 || x >= x1 - 34; const line = y <= y0 + 6 || y >= y1 - 6; if (!(corner && (y <= y0 + 34 || y >= y1 - 34)) && !(line && x % 20 === 0) && !((x <= x0 + 6 || x >= x1 - 6) && y % 20 === 0)) continue; const hit = on(x, y); map.push(hit ? 1 : 0); if (hit && corner && (y <= y0 + 34 || y >= y1 - 34) && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) rim.push([x, y]); }
    return { map: map.join(''), rim, mitte: [b.left + b.width / 2, b.top + b.height / 2] }; }, id);
  const edges = async ([w, h]) => {
    const { page, ctx } = await newPage(NEW, w, h); await page.emulateMedia({ reducedMotion: 'no-preference' }); const res = [];
    for (const [id, name, target] of [['#go-anon', 'dunkle Karte', 'a1'], ['#go-restore', 'helle Karte', 'r1']]) {
      await page.mouse.move(2, h - 5); await page.waitForTimeout(200); const a = await edge(page, id); await page.mouse.move(...a.mitte); await page.waitForTimeout(200); const b = await edge(page, id);
      await page.evaluate((s) => { window.__raus = 0; document.querySelector(s).addEventListener('mouseleave', () => { window.__raus++; }); }, id);
      const pts = a.rim.filter((_, i) => i % Math.ceil(a.rim.length / 16) === 0); let leaves = 0; let hits = 0;
      for (const [x, y] of pts) { await page.mouse.move(2, h - 5); await page.waitForTimeout(170); await page.evaluate(() => { window.__raus = 0; }); for (let i = 0; i < 12; i++) { await page.mouse.move(x, y); await page.waitForTimeout(12); } leaves += await page.evaluate(() => window.__raus); await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up(); if (await screenOf(page) === target) { hits++; await page.click(`#scr-${target} [data-back]`); } }
      res.push([`${w}×${h}, ${name}: ${a.map.length} Punkte an Rand und Ecken mit und ohne Maus gleich, kein Zittern, ${pts.length} von ${pts.length} Klicks auf die runden Ecken kommen an`, a.map === b.map && a.rim.length > 100 && pts.length >= 12 && !leaves && hits === pts.length, `${leaves}-mal verlassen, ${hits} Klicks`]);
    }
    await ctx.close(); return res;
  };
  for (const res of await Promise.all([[1366, 768], [1463, 635], [1771, 918], [1920, 1080]].map(edges))) for (const r of res) check(...r);
  const { page, ctx } = await newPage(NEW, 1366, 768); await page.keyboard.press('Tab'); const f = await state(page, '#go-anon'); check('Fokus-Rahmen mit der Tastatur: 3px wie bisher, kein Anheben, keine Farbe', f.rahmen === '3px solid rgb(26, 79, 214)' && f.op === 0, JSON.stringify(f)); await page.keyboard.press('Enter'); check('  Eingabetaste öffnet „Datei“', await screenOf(page) === 'a1'); await ctx.close();
  // ohne Maus: Karten Bildpunkt für Bildpunkt wie 3.5.1 (beide an dieselbe Stelle geschoben, Texte daneben ausgeblendet)
  const pics = []; for (const html of [PREV, NEW]) { const { page: p, ctx: x } = await newPage(html, 1366, 768); await p.evaluate(() => { for (const s of ['#scr-start h1', '#scr-start .lead', '.howto', '.foot']) document.querySelector(s).style.visibility = 'hidden'; const b = document.querySelector('.bigcards'); b.style.position = 'fixed'; b.style.left = '253px'; b.style.top = '200px'; b.style.width = '860px'; b.style.zIndex = 99; }); await p.waitForTimeout(150); pics.push(await p.screenshot({ clip: { x: 203, y: 150, width: 960, height: 330 }, animations: 'disabled' })); await x.close(); }
  check('ohne Maus: beide Karten Bildpunkt für Bildpunkt wie 3.5.1', pics[0].equals(pics[1]));
}

out.push('', '## Andere Bildschirme', '');
async function tour(html, w, h, on) { // Bilder aller anderen Bildschirme; Version und Datum in der Fußzeile ausgeblendet
  const { page, ctx } = await newPage(html, w, h); const pics = {}; const rims = {}; const rim = (n, r) => { rims[n] = r.join(' '); }; const snap = async (n) => { rim(n, await page.evaluate(PREP)); await page.mouse.move(0, 0); await page.waitForTimeout(150); pics[n + ' (' + await screenOf(page) + ')'] = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }); };
  await startAnon(page, 'reversible'); if (await page.isHidden('#advanced')) await page.click('#tgl-adv'); if (!on) await page.uncheck('#opt-unsureOn'); await snap('Datei');
  await page.click('#tgl-paste'); await page.fill('#paste', 'Frau Lena Winter kam.\nHerr Mehmet Yılmaz rief an. Im Sturm fiel ein Baum um. Wiebke Sturm auch.'); await page.click('#btn-text'); await page.waitForFunction(() => /Gelesen/.test(document.querySelector('#load-status').textContent)); await goTo(page, 'a2'); await snap('Prüfen');
  await goTo(page, 'a3'); await page.waitForTimeout(400); await snap('Speichern');
  const d = path.join(outDir, `${path.basename(html)}-${w}-${on}-${html === NEW ? 'neu' : 'alt'}`); fs.mkdirSync(d, { recursive: true }); const k = await saveKey(page); const key = path.join(d, k.suggestedFilename()); await k.saveAs(key); const { dl } = await exportWithAck(page, 'txt'); const file = path.join(d, dl.suggestedFilename()); await dl.saveAs(file); await ctx.close();
  const r = await newPage(html, w, h); const p = r.page; const shot = async (n) => { rim(n, await p.evaluate(PREP)); await p.mouse.move(0, 0); await p.waitForTimeout(150); pics[n + ' (' + await screenOf(p) + ')'] = await p.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }); };
  await p.click('#go-restore'); await shot('Rückbau 1'); await p.setInputFiles('#rb-file', file); await p.waitForFunction(() => document.querySelector('#rb-file-status').textContent); await p.setInputFiles('#rb-key', key); await p.waitForFunction(() => document.querySelector('#rb-key-status').textContent); await p.click('#rb-btn-check'); await rbConfirm(p, true); await shot('Rückbau 2'); await rbNext(p); await shot('Rückbau 3'); await r.ctx.close();
  return { pics, rims, text: fs.readFileSync(file, 'utf8') };
}
async function tiny(x, y) { // höchstens 1 von 255 Unterschied und nur in einer einzigen Bildzeile
  const p = await browser.newPage(); const r = await p.evaluate(async (l) => { const d = await Promise.all(l.map(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); })); if (d[0].width !== d[1].width || d[0].height !== d[1].height) return { max: 999, rows: 999 }; let max = 0; const rows = new Set(); for (let k = 0; k < d[0].data.length; k++) { const q = Math.abs(d[0].data[k] - d[1].data[k]); if (q) { max = Math.max(max, q); rows.add(Math.floor(k / 4 / d[0].width)); } } return { max, rows: rows.size }; }, [x, y].map((b) => b.toString('base64'))); await p.close(); console.log('Prüfen, Abweichung', JSON.stringify(r)); return r.max <= 1 && r.rows <= 1;
}
for (const on of [true, false]) for (const [w, h] of [[1366, 768], [1920, 1080]]) {
  const [a, b] = await Promise.all([tour(OLD, w, h, on), tour(NEW, w, h, on)]); const names = Object.keys(a.pics); const diff = [];
  // Chromium zeichnet einzelne Kantenpunkte bei etwa 2 % der Aufnahmen minimal anders (gemessen: 3.5.0 gegen sich selbst). Darum bei Abweichung beide Fassungen neu aufnehmen;
  // verlangt bleibt ein Bildpunkt für Bildpunkt gleiches Paar, eine echte Änderung weicht jedes Mal ab
  const seen = Object.fromEntries(names.map((n) => [n, [[a.pics[n]], [b.pics[n]].filter(Boolean)]])); const same = (n) => seen[n][0].some((x) => seen[n][1].some((y) => x.equals(y))) || near.has(n);
  // Version 3.5.5: Beim Prüfen ist die Sammelfrage selbst der Rollbereich, ihr Rand schneidet den Schatten der Knöpfe ab: eine Bildzeile weicht um 1 von 255 ab, unsichtbar. Mehr als das gilt weiter als Fehler
  const near = new Set(); const pr = names.find((n) => n.startsWith('Prüfen')); if (!same(pr) && await tiny(a.pics[pr], b.pics[pr])) near.add(pr);
  for (let i = 0; i < 3 && names.some((n) => !same(n)); i++) { const again = [await tour(OLD, w, h, on), await tour(NEW, w, h, on)]; for (const n of names) again.forEach((r, k) => { if (r.pics[n]) seen[n][k].push(r.pics[n]); }); }
  for (const n of names) if (!same(n)) { diff.push(n); fs.writeFileSync(path.join(outDir, `diff-${w}-${on}-${n.replace(/\W/g, '')}-alt.png`), a.pics[n]); if (b.pics[n]) fs.writeFileSync(path.join(outDir, `diff-${w}-${on}-${n.replace(/\W/g, '')}-neu.png`), b.pics[n]); }
  check(`${w}×${h}, Unsichere Treffer ${on ? 'an' : 'aus'}: ${names.join(', ')} Bildpunkt für Bildpunkt wie 3.5.0${near.size ? ' (Prüfen: eine Bildzeile um höchstens 1 von 255 anders)' : ''}`, names.length === 6 && !diff.length, diff.join(', ')); check('  anonymisierte Datei gleich', a.text === b.text);
  const h1 = (r) => Object.entries(r).filter(([, x]) => x.startsWith('H1')); // Bildschirme, auf denen die Überschrift gerade den Fokus hat
  check(`  Fokus wie 3.5.0, Überschrift ohne Rahmen (${h1(b.rims).map(([n]) => n).join(', ')})`, h1(b.rims).length >= 3 && names.length === Object.keys(b.rims).length && Object.keys(a.rims).every((n) => a.rims[n].split(' ')[0] === b.rims[n].split(' ')[0]) && h1(b.rims).every(([, x]) => x === 'H1 none'), JSON.stringify([a.rims, b.rims]));
}
// Rahmen mit der Tastatur: jeder Halt der Tabulatortaste auf jedem Bildschirm, alt und neu
async function tabs(html) {
  const { page, ctx } = await newPage(html, 1366, 768); const all = []; const heads = [];
  const walk = async (n) => {
    heads.push(await page.evaluate(() => { const s = document.querySelector('.screen:not([hidden]) h1'); return [s.textContent, document.activeElement === s, getComputedStyle(s).outlineStyle].join('|'); }));
    for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); const r = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e); return [e.tagName, e.id || e.className || e.type, c.outlineStyle, c.outlineWidth, c.outlineColor, c.outlineOffset].join(' '); }); if (!r) break; all.push(`${n}: ${r}`); }
  };
  const key = async (sel, screen) => { await page.waitForFunction((x) => !document.querySelector(x).disabled, sel); await page.focus(sel); await page.keyboard.press('Enter'); await page.waitForFunction((x) => !document.querySelector(`[data-screen=${x}]`).hidden, screen); };
  await walk('Start'); await key('#go-restore', 'r1'); await walk('Rückbau'); await page.goto('file://' + html); await key('#go-anon', 'a1'); await page.click('#tgl-paste'); await page.click('#tgl-adv'); await page.check('input[name=mode][value=reversible]'); await page.fill('#paste', 'Frau Lena Winter kam. Herr Tim Weber auch.');
  await page.keyboard.press('Tab'); await page.evaluate(() => document.querySelector('.screen:not([hidden]) h1').focus()); await walk('Datei'); await key('#btn-text', 'a2'); await walk('Prüfen'); await key('#a2-next', 'a3'); await walk('Speichern');
  await ctx.close(); return { all, heads };
}
{ const [a, b] = await Promise.all([tabs(OLD), tabs(NEW)]); const kinds = ['BUTTON go-anon', 'BUTTON go-restore', 'INPUT', 'TEXTAREA paste']; const st = (x) => / solid 3px rgb\(26, 79, 214\) 2px$/.test(x);
  check(`Knöpfe, Karten und Felder: Rahmen wie 3.5.0 (${b.all.length} Halte mit der Tabulatortaste)`, b.all.length > 20 && JSON.stringify(a.all) === JSON.stringify(b.all) && b.all.filter((x) => /BUTTON|INPUT|TEXTAREA|SELECT/.test(x)).every(st) && kinds.every((k) => b.all.some((x) => x.includes(k))), b.all.filter((x) => !st(x)).slice(0, 4).join(' | '));
  check('Überschriften: Fokus ja, Rahmen nein mit der Tastatur (Start, Rückbau, Datei, Prüfen, Speichern)', b.heads.length === 5 && b.heads.every((x) => x.endsWith('|none')) && JSON.stringify(a.heads.map((x) => x.split('|').slice(0, 2))) === JSON.stringify(b.heads.map((x) => x.split('|').slice(0, 2))), JSON.stringify([a.heads, b.heads])); out.push(`  (Fokus auf der Überschrift: ${b.heads.map((x) => x.split('|').slice(0, 2).join(' = ')).join('; ')})`);
  check('  Gegenprobe: 3.5.0 zeigt dort einen Rahmen', a.heads.every((x) => x.endsWith('|true|solid')), JSON.stringify(a.heads)); }
check('keine Fehler auf der Seite, 0 Anfragen nach außen', !errors.length && !requests.length, [...errors, ...requests].slice(0, 3).join(' | '));
await browser.close();
out.push('', `**Ergebnis: ${good === total ? 'bestanden' : 'NICHT bestanden'}** (${good}/${total})`);
fs.writeFileSync(path.join(here, 'START-REPORT.md'), out.join('\n') + '\n'); console.log(out.join('\n'));
process.exit(good === total ? 0 : 1);
