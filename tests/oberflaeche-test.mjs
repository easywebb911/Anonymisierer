// Version 3.3.0 „Oberfläche“ gegen 3.2.0
// A Prüfen bei 1366×768: Karte ganz im Bild, mehr Zeilen in der Namensliste, „Weiter zum Speichern“ immer sichtbar,
//   verdeckte Zeilen gelten nicht als gesehen
// B Rückbau: falsche Schlüsseldatei rot und oben, ohne Punkte kein Klick, Sperre mit Punkten, kein Browser-Dialog
// C Texte: Schlüsseldatei, Stelle; „Mit ersetzte Wörter“ mit ganzem Satz
// D Ausgabe und Schlüsseldatei wie 3.2.0. Alles mit „Unsichere Stellen“ an und aus.
// Aufruf: node tests/oberflaeche-test.mjs <index-3.2.0.html>   (Ergebnis: tests/OBERFLAECHE-REPORT.md)
import fs from 'node:fs';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startAnon, loadIn, goTo, saveKey, exportWithAck, rbNext, rbConfirm, screenOf } from './ui-helpers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.resolve(here, '..', 'index.html');
const OLD = process.argv[2] && path.resolve(process.argv[2]);
if (!OLD) { console.error('Aufruf: node tests/oberflaeche-test.mjs <index-3.2.0.html>'); process.exit(2); }
const outDir = path.join(here, 'out-oberflaeche');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
let pw;
try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const browser = await pw.chromium.launch();
const out = ['# Oberfläche (Version 3.3.0 gegen 3.2.0)', '', 'Alle Namen erfunden. Chromium, 1366×768.', ''];
let good = 0; let bad = 0; const errors = []; const requests = [];
const lines = new AsyncLocalStorage(); // je Teil eigene Zeilen, die Teile laufen gleichzeitig
const say = (...l) => (lines.getStore() || out).push(...l);
const check = (n, ok, d = '') => { if (ok) good++; else bad++; say(`- ${ok ? 'OK' : '**FEHLER**'} ${n}${d ? ` (${d})` : ''}`); };

async function newPage(html = NEW, viewport = { width: 1366, height: 768 }) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.dialogs = [];
  page.on('dialog', (d) => { page.dialogs.push(d.message()); d.accept(); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) requests.push(r.url()); });
  await page.goto('file://' + html);
  return { page, ctx };
}
let seq = 0;
// eigener Ordner je Datei: der Dateiname (mit Kennung) bleibt unverändert
const place = (name) => { const d = path.join(outDir, String(++seq)); fs.mkdirSync(d); return path.join(d, name); };
const write = (name, text) => { const f = place(name); fs.writeFileSync(f, text); return f; };
async function open(file, on, { html = NEW, mode = 'person', viewport } = {}) {
  const x = await newPage(html, viewport);
  await startAnon(x.page, mode);
  if (await x.page.isHidden('#advanced')) await x.page.click('#tgl-adv');
  if (!on) await x.page.uncheck('#opt-unsureOn');
  await loadIn(x.page, file);
  if ((await screenOf(x.page)) !== 'a2') await goTo(x.page, 'a2');
  await x.page.waitForTimeout(150);
  return x;
}
// Lage: Karte, Leiste, vollständig sichtbare Zeilen der Namensliste (ohne von der Leiste oder Karte Verdecktes)
const lage = (page) => page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); return e && e.offsetParent ? e.getBoundingClientRect() : null; };
  const q = r('#qcard'); const nav = r('#scr-a2 .navbar'); const w = r('#a2-next'); const l = r('#batch-list');
  const below = nav.top < innerHeight ? nav.top : innerHeight;
  let rows = 0;
  if (l) { const end = Math.min(l.bottom, below, q.bottom, r('.side').bottom); rows = [...document.querySelectorAll('#batch-list .batchrow')].filter((e) => { const z = e.getBoundingClientRect(); return z.top >= l.top - 1 && z.bottom <= end + 1; }).length; }
  const at = document.elementFromPoint(w.left + w.width / 2, Math.min(innerHeight - 1, w.top + w.height / 2));
  return { karte: q && q.top >= 0 && q.bottom <= below, top: q && Math.round(q.top), bottom: q && Math.round(q.bottom), leiste: Math.round(below), weiter: w.top >= 0 && w.bottom <= innerHeight && !!at && at.id === 'a2-next', rows, quer: document.documentElement.scrollWidth > innerWidth };
});
const sw = (on) => `Unsichere Stellen ${on ? 'an' : 'aus'}`;
const WORTE = 'Rose Sommer Winter Vogel Bach Stein Berg Busch Wolf Fuchs Kaiser'.split(' ');
const SAETZE = ['Nach der großen Pause am Dienstag kam % noch einmal zur Lehrerin und holte das Heft ab.', 'Gestern stand % vor der Tür.', 'Danach hat % lange gewartet, bis der Bus an der Haltestelle endlich da war und alle einsteigen konnten.'];
const FUELL = 'Der Tag war lang und schön. Alle waren zufrieden.\n';
const liste = write('liste.txt', 'Herr Kaya lacht.\n' + WORTE.map((w, i) => SAETZE[i % 3].replace('%', w)).join('\n') + '\n' + FUELL.repeat(30));
const einzel = write('einzel.txt', 'Hedwig Rose ist da. Heute kam Rose zu spät.\n' + FUELL.repeat(40));
const SILBEN = ['ba', 'do', 'ki', 'lu', 'me', 'no', 'pa', 'ri', 'so', 'tu'];
const sammel = write('sammel.txt', Array.from({ length: 55 }, (_, i) => { const w = SILBEN[i % 10] + SILBEN[(i * 3 + 1) % 10] + SILBEN[Math.floor(i / 10)] + 'x'; return `Heute steht hier ${w[0].toUpperCase()}${w.slice(1)} auf dem Plan.`; }).join('\n') + '\n');
const spalten = write('spalten.csv', 'Name;Vorname;Klasse;Religion;Bemerkung;Telefon;Ort;Beruf\n' + Array.from({ length: 30 }, (_, i) => `Kaya;Lena;${i % 4}a;evangelisch;Hat Heft dabei;0123 45${i};Neustadt;Maler`).join('\n') + '\n');

const partA = async () => {
  say('## A Prüfen', '');
  // Browserfenster auf einem Bildschirm mit 1366×768 (Leisten des Browsers abgezogen)
  for (const [name, f] of [['Namensliste', liste], ['Einzelfrage', einzel], ['Sammelfrage', sammel], ['Spalten', spalten]]) {
    const n = await open(f, true, { viewport: { width: 1366, height: 625 } });
    const l = await lage(n.page);
    check(`${name}, Fenster 1366×625: Karte und „Weiter“ im Bild`, l.karte && l.weiter && !l.quer, `Karte ${l.top}–${l.bottom}, Leiste ab ${l.leiste}${name === 'Namensliste' ? `, ${l.rows} Zeilen` : ''}`);
    await n.ctx.close();
  }
  for (const on of [true, false]) {
    for (const [name, f, kind] of [['Namensliste', liste, 'batch'], ['Einzelfrage', einzel, 'one'], ['Sammelfrage', sammel, 'rest'], ['Spalten', spalten, 'col']]) {
      const [a, n] = await Promise.all([open(f, on, { html: OLD }), open(f, on)]);
      const [la, ln] = [await lage(a.page), await lage(n.page)];
      const seen = await n.page.evaluate((k) => ({ batch: !!document.querySelector('#q-batch'), one: !!document.querySelector('#q-yes') && !document.querySelector('#q-batch'), rest: !!document.querySelector('#rest-list'), col: !!document.querySelector('#col-ok') }[k]), kind);
      // ohne Frage (Einstellung aus) genügt: Karte und Leiste passen
      check(`${name}, ${sw(on)}: Karte ganz im Bild, „Weiter zum Speichern“ sichtbar`, (seen || (!on && kind !== 'rest' && kind !== 'col')) && (ln.top === null || ln.karte) && ln.weiter && !ln.quer, `Karte ${ln.top}–${ln.bottom}, Leiste ab ${ln.leiste}; vorher „Weiter“ ${la.weiter ? 'sichtbar' : 'nicht sichtbar'}${seen ? '' : '; keine Frage'}`);
      if (kind === 'batch' && seen) check(`Namensliste, ${sw(on)}: mehr ganze Zeilen im Bild als 3.2.0`, ln.rows > la.rows, `${la.rows} → ${ln.rows}`);
      // Mitte und Ende der Seite
      for (const p of [0.5, 1]) {
        await n.page.evaluate((x) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * x), p);
        await n.page.waitForTimeout(60);
        const l = await lage(n.page);
        check(`${name}, ${sw(on)}, Seite bei ${p * 100} %: Karte und „Weiter“ im Bild`, (l.top === null || l.karte) && l.weiter);
      }
      await a.ctx.close(); await n.ctx.close();
    }
    // Knopf der Sammelfrage und der Spalten nicht näher als vorher: Reihenfolge in der Karte gleich
    for (const [name, f, btn, list] of [['Sammelfrage', sammel, '#q-no', '#rest-list'], ['Spalten', spalten, '#col-ok', '.collist']]) {
      const n = await open(f, on);
      const r = await n.page.evaluate(([b, l]) => { const x = document.querySelector(b); const y = [...document.querySelectorAll('#qcard ' + l)].pop(); if (!x || !y) return null; return !!(y.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING); }, [btn, list]);
      check(`${name}, ${sw(on)}: der Knopf steht weiter hinter der Liste`, r === true);
      await n.ctx.close();
    }
  }
  // „Kein Name dabei“ und „So übernehmen“ sind ohne Rollen nie zu sehen, wo sie es in 3.2.0 nicht waren
  const kurz = write('sammel41.txt', fs.readFileSync(sammel, 'utf8').split('\n').slice(0, 41).join('\n') + '\n');
  for (const [w, he] of [[1366, 565], [1366, 625], [1280, 640], [1366, 680], [1366, 720], [1366, 767], [1366, 768], [1000, 700], [1920, 1000]]) {
    const res = [];
    for (const [f, b] of [[sammel, '#q-no'], [kurz, '#q-no'], [spalten, '#col-ok']]) for (const html of [OLD, NEW]) {
      const x = await open(f, true, { html, viewport: { width: w, height: he } });
      res.push(await x.page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const c = e.getBoundingClientRect(); const at = document.elementFromPoint(c.left + c.width / 2, c.top + 3); return c.top + 3 < innerHeight && !!at && (at === e || e.contains(at)); }, b));
      await x.ctx.close();
    }
    check(`Knopf ${w}×${he} (55 Wörter, 41 Wörter, Spalten): nicht früher zu sehen als in 3.2.0`, !res.includes(null) && [0, 2, 4].every((i) => res[i] || !res[i + 1]), res.map((v, i) => `${i % 2 ? 'neu' : 'alt'} ${v ? 'ja' : 'nein'}`).join(', '));
  }
  // Sperre der Namensliste: jede Zeile muss wirklich zu sehen gewesen sein, auch bei flachem Fenster
  for (const viewport of [{ width: 1366, height: 768 }, { width: 1366, height: 625 }, { width: 1000, height: 570 }, { width: 1100, height: 520 }, { width: 1366, height: 430 }, { width: 390, height: 844 }]) {
    const n = await open(liste, true, { viewport });
    const label = `${viewport.width}×${viewport.height}`;
    const before = await n.page.isDisabled('#q-batch');
    const res = await n.page.evaluate(async () => {
      const list = document.querySelector('#batch-list'); const last = () => { const e = [...document.querySelectorAll('#batch-list .batchrow')].pop().getBoundingClientRect(); const l = document.querySelector('#batch-list').getBoundingClientRect(); const nav = document.querySelector('#scr-a2 .navbar'); const sticky = getComputedStyle(nav).position === 'sticky'; const c = document.querySelector('#qcard').getBoundingClientRect(); const end = Math.min(innerHeight, l.bottom, c.bottom, document.querySelector('.side').getBoundingClientRect().bottom, sticky ? nav.getBoundingClientRect().top : innerHeight); return e.bottom <= end + 3 && e.bottom > 0; };
      const wait = () => new Promise((r) => setTimeout(r, 40));
      let early = 0;
      const step = async () => { await wait(); const free = !document.querySelector('#q-batch').disabled; if (free && !last()) early++; return free; };
      // nur in der Liste rollen, dann erst Karte, Spalte und Seite
      for (let y = 0; y <= list.scrollHeight; y += 40) { document.querySelector('#batch-list').scrollTop = y; if (await step()) break; }
      for (const e of [document.querySelector('#qcard'), document.querySelector('.side'), document.scrollingElement]) for (let y = 0; y <= e.scrollHeight && document.querySelector('#q-batch').disabled; y += 20) { e.scrollTop = y; await step(); }
      return { early, free: !document.querySelector('#q-batch').disabled };
    });
    check(`Namensliste ${label}: Knopf erst frei, wenn die letzte Zeile zu sehen war, und dann erreichbar`, before && res.early === 0 && res.free, JSON.stringify(res));
    await n.ctx.close();
  }
  for (const on of [true, false]) { // Ende der Liste gesehen: Der Hinweis verschwindet, die Zeilen bleiben unter der Maus stehen
    const n = await open(liste, on);
    const r = await n.page.evaluate(async () => {
      const last = () => Math.round([...document.querySelectorAll('#batch-list .batchrow')].pop().getBoundingClientRect().top);
      const l = document.querySelector('#batch-list'); l.scrollTop = l.scrollHeight; const a = last();
      await new Promise((f) => setTimeout(f, 200));
      return { a, b: last(), free: !document.querySelector('#q-batch').disabled };
    });
    check(`Namensliste, ${sw(on)}: am Ende der Liste verrutschen die Zeilen nicht`, r.free && r.a === r.b, JSON.stringify(r));
    await n.ctx.close();
  }
  { // „Weiter zum Speichern“ hebt keine Sperre auf
    const n = await open(liste, true);
    await n.page.click('#a2-next');
    await n.page.waitForFunction(() => { const p = window.__anon.app.preview; return p && !p.busy; });
    check('Weiter mit offenen Fragen: Speichern verlangt weiter das Häkchen', await n.page.isVisible('#ack-all-row') && !(await n.page.isChecked('#ack-all')) && /Frage/.test(await n.page.innerText('#points')));
    await n.ctx.close();
  }
};

async function anon(html, text, on, name = 'brief.txt') {
  const x = await open(write(name, text), on, { html, mode: 'reversible' });
  await goTo(x.page, 'a3');
  const warn = await x.page.evaluate(() => { const e = document.querySelector('#key-warn'); return e && e.offsetParent ? { t: e.innerText, bottom: e.getBoundingClientRect().bottom, c: getComputedStyle(e).color } : null; });
  const lockBefore = await x.page.isDisabled('#btn-save');
  const kd = await saveKey(x.page);
  const kp = place(kd.suggestedFilename()); await kd.saveAs(kp);
  const r = await exportWithAck(x.page, 'txt');
  const ap = place(r.dl.suggestedFilename()); await r.dl.saveAs(ap);
  const res = { kp, ap, warn, lockBefore, dialogs: x.page.dialogs.slice(), key: JSON.parse(fs.readFileSync(kp, 'utf8').replace(/^\uFEFF/, '')), text: fs.readFileSync(ap, 'utf8') };
  await x.ctx.close();
  return res;
}
async function rebuild(ap, kp) {
  const x = await newPage();
  await x.page.click('#go-restore');
  await x.page.setInputFiles('#rb-file', ap);
  await x.page.waitForFunction(() => document.querySelector('#rb-file-status').textContent);
  await x.page.setInputFiles('#rb-key', kp);
  await x.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  await x.page.click('#rb-btn-check');
  await rbConfirm(x.page, false);
  await x.page.waitForTimeout(100);
  return x;
}
const rows = (page) => page.$$eval('#rb-points li', (l) => l.map((e) => ({ id: e.dataset.id, red: e.classList.contains('wrongkey') && getComputedStyle(e.querySelector('strong')).color !== getComputedStyle(document.body).color, text: e.innerText })));
const T1 = 'Frau Kaya kam mit Lena Petersen.\nHerr Müller lacht.\n';
const T2 = 'Herr Yilmaz schrieb. Herr Schuster rief Frau Kaya und Tim Weber an.\nweber@beispiel.de\n';
const partB = async () => {
  say('', '## B Rückbau', '');
  for (const on of [true, false]) {
    const [a, b] = [await anon(NEW, T1, on), await anon(NEW, T2, on)];
    check(`Schlüsseldatei speichern, ${sw(on)}: kein Browser-Dialog`, a.dialogs.length === 0 && b.dialogs.length === 0, a.dialogs.join('|'));
    check(`${sw(on)}: die Warnung steht vor dem Klick rot und ohne Rollen auf der Seite`, !!a.warn && ['echten Namen', 'Nie weitergeben', 'nie an eine KI', 'Getrennt', 'kein Rückbau möglich'].every((t) => a.warn.t.includes(t)) && a.warn.bottom <= 768 && a.warn.c === 'rgb(140, 29, 24)', a.warn && a.warn.c);
    check(`${sw(on)}: „2 Datei speichern“ bleibt bis zur Schlüsseldatei gesperrt`, a.lockBefore);
    // passt
    let x = await rebuild(a.ap, a.kp);
    check(`Passende Dateien, ${sw(on)}: ohne weiteren Klick auf „Speichern“, dort steht „Alles passt.“`, (await screenOf(x.page)) === 'r3' && /^Alles passt\./.test(await x.page.innerText('#rb-lead')));
    check('  gespeichert ist noch nichts, der Speichern-Klick bleibt nötig', !(await x.page.evaluate(() => window.__anon.rb.saved)));
    const dlP = x.page.waitForEvent('download'); await x.page.click('#rb-btn-save'); const dl = await dlP; const bp = path.join(outDir, `${++seq}.txt`); await dl.saveAs(bp);
    check('  Rückbau exakt', fs.readFileSync(bp, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') === T1);
    await x.page.click('#scr-r3 [data-back]'); await x.page.waitForTimeout(150);
    check('  „Zurück“ zeigt den Schritt „Prüfen“ und springt nicht wieder weiter', (await screenOf(x.page)) === 'r2' && /Alles passt/.test(await x.page.innerText('#scr-r2')));
    await x.ctx.close();
    // falsche Schlüsseldatei
    for (const [ap, kp, l] of [[a.ap, b.kp, '1'], [b.ap, a.kp, '2']]) {
      x = await rebuild(ap, kp);
      const p = await rows(x.page);
      const w = p.map((r) => r.red);
      check(`Falsche Schlüsseldatei ${l}, ${sw(on)}: rot und ganz oben, bleibt auf „Prüfen“, „Weiter“ gesperrt`, (await screenOf(x.page)) === 'r2' && p.length > 0 && w[0] && /anderen Dokument|falsche Schlüsseldatei|passt nicht/.test(p[0].text) && !w.slice(w.indexOf(false) < 0 ? w.length : w.indexOf(false)).includes(true) && await x.page.isDisabled('#r2-next'), p.map((r) => r.id).join(', '));
      await x.ctx.close();
    }
    // ganz andere Schlüsseldatei: kein Platzhalter gefunden
    const c = write('fremd.txt', 'Hier steht gar kein Platzhalter.\n');
    x = await rebuild(c, a.kp);
    const p = await rows(x.page);
    check(`Kein Platzhalter gefunden, ${sw(on)}: „passt nicht“ zuerst, kein Häkchen, gesperrt`, p[0].id === 'falsch' && p[0].red && !(await x.page.$('#rb-ack')) && await x.page.isDisabled('#r2-next') && (await screenOf(x.page)) === 'r2');
    await x.ctx.close();
    // ein einziger Punkt (Kennung fehlt) hält an
    const ohne = write('umbenannt.txt', fs.readFileSync(a.ap));
    x = await rebuild(ohne, a.kp);
    const q = await rows(x.page);
    check(`Nur ein Hinweis (keine Kennung), ${sw(on)}: hält an, nicht rot, Häkchen nötig`, (await screenOf(x.page)) === 'r2' && q.length === 1 && !q[0].red && await x.page.isDisabled('#r2-next'), q.map((r) => r.id).join(', '));
    await rbConfirm(x.page, true); await rbNext(x.page);
    check('  danach weiter; „Alles passt.“ steht dort nicht', (await screenOf(x.page)) === 'r3' && !/Alles passt/.test(await x.page.innerText('#rb-lead')));
    await x.ctx.close();
    // D: Ausgabe und Schlüsseldatei wie 3.2.0 (ohne die zufällige Kennung und Version)
    const o = await anon(OLD, T2, on);
    const norm = (k) => { const z = { ...k }; for (const f of ['kennung', 'erstellt', 'toolVersion', 'version', 'datum']) delete z[f]; return JSON.stringify(z).replaceAll('3.3.0', 'V').replaceAll('3.2.0', 'V').replaceAll(k.kennung, 'K').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'D'); };
    check(`D ${sw(on)}: Ausgabe gleich 3.2.0`, o.text === b.text);
    check(`D ${sw(on)}: Schlüsseldatei gleich 3.2.0 (bis auf Kennung, Zeit, Version)`, norm(o.key) === norm(b.key), norm(o.key) === norm(b.key) ? '' : `${norm(o.key).slice(0, 300)} / ${norm(b.key).slice(0, 300)}`);
    check('  3.2.0 zeigte beim Speichern den Browser-Dialog (Gegenprobe)', o.dialogs.length === 1);
  }
};

// ganzer Satz: [Datei, Zeilen, Wort, erwarteter Satz]
const LANG = 'Am Montag nach der langen Pause haben alle zusammen draußen auf dem Hof mit viel Freude und großer Ausdauer gespielt, und dann gab Tim Bescheid in der Schule, obwohl das Wetter an diesem Tag wirklich nicht besonders gut war und alle schon längst wieder nach drinnen gehen wollten';
const SATZ = [
  ['langer Satz', [`Es war schön. ${LANG}. Dann war Schluss.`], `${LANG}.`],
  ['Datum', ['Alle da. Am 1. August gab Tim Bescheid in der Schule. Ende.'], 'Am 1. August gab Tim Bescheid in der Schule.'],
  ['Kürzel', ['Alle da. Wir gehen ggf. Montag und Tim Bescheid kommt bzw. Dienstag nach. Ende.'], 'Wir gehen ggf. Montag und Tim Bescheid kommt bzw. Dienstag nach.'],
  ['Klammer', ['Alle da. Das Heft (neu!) bekam Tim Bescheid heute. Ende.'], 'Das Heft (neu!) bekam Tim Bescheid heute.'],
  ['über Zeilen', ['Alle waren da.', 'Am Dienstag nach der Pause', 'gab Tim Bescheid in der Schule und ging', 'danach nach Hause. Ende.'], 'Am Dienstag nach der Pause gab Tim Bescheid in der Schule und ging danach nach Hause.'],
  ['zwei Sätze im Zweifel', ['Es kam Frau Dr. Kaya. Heute gab Tim Bescheid in der Schule. Ende.'], 'Es kam Frau Dr. Kaya. Heute gab Tim Bescheid in der Schule.'],
  ['Zitat davor', ['Alle da. In der AG „Wer forscht mit?“ Tim Bescheid zu geben war gut. Ende.'], 'In der AG „Wer forscht mit?“ Tim Bescheid zu geben war gut.'],
  ['Zitat danach', ['Alle da. Heute hat Tim Bescheid im Kurs „Wer forscht mit?“ Montag früh bekommen. Ende.'], 'Heute hat Tim Bescheid im Kurs „Wer forscht mit?“ Montag früh bekommen.'],
  ['Leerzeile', ['Überschrift', '', 'Heute hat Tim Bescheid bekommen', '', 'Neuer Teil'], 'Heute hat Tim Bescheid bekommen'],
];
const partC = async () => {
  say('', '## C Texte', '');
  for (const on of [true, false]) {
    for (const [name, lines, want] of SATZ) {
      const x = await open(write('satz.txt', lines.join('\n') + '\n'), on);
      let got = 'nicht angeboten';
      if (await x.page.isVisible('#mit-open')) {
        await x.page.click('#mit-open'); await x.page.waitForFunction(() => !document.querySelector('#mit-busy'));
        got = await x.page.evaluate(() => { const e = document.querySelector('.mitrow .qctx'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : 'nicht angeboten'; });
      }
      check(`Ganzer Satz, ${name}, ${sw(on)}`, got === want, got === want ? `${got.length} Zeichen` : got);
      await x.ctx.close();
    }
    // Wörter auf allen Bildschirmen
    const x = await open(write('wort.txt', T2), on, { mode: 'reversible' });
    const words = async () => x.page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,#docview').forEach((e) => e.remove()); return c.textContent; });
    let all = await words(); await goTo(x.page, 'a3'); all += await words(); await saveKey(x.page); all += await words();
    const hits = all.match(/(?<![\p{L}])(Schlüssel|Rückbau-Schlüsseldatei|Fundort|Fundstellen?|Treffer|Restfunden?)(?!\p{L})/gu) || [];
    check(`Ein Begriff je Sache, ${sw(on)}: kein „Schlüssel“, „Fundort“, „Fundstelle“, „Treffer“ in der Oberfläche`, !hits.length, [...new Set(hits)].join(', '));
    await x.ctx.close();
  }
  const x = await newPage();
  await x.page.click('#go-restore');
  await x.page.setInputFiles('#rb-key', write('kaputt.json', '{"a":1}'));
  await x.page.waitForFunction(() => document.querySelector('#rb-key-status').textContent);
  const t = await x.page.textContent('#rb-key-status');
  check('Fehlertext bei fremder Datei sagt „Schlüsseldatei“', /Schlüsseldatei/.test(t) && !/Rückbau-Schlüssel/.test(t), t);
  await x.ctx.close();
};
const parts = await Promise.all([partA, partB, partC].map((f) => { const l = []; return lines.run(l, () => f().catch((e) => check('Lauf abgebrochen: ' + f.name, false, String(e.stack).slice(0, 600))).then(() => l)); }));
for (const l of parts) out.push(...l);
check('Keine Anfragen ins Netz, keine Skriptfehler', !requests.length && !errors.length, [...requests, ...errors].slice(0, 3).join(' | '));
await browser.close();
out.push('', `**${good}/${good + bad} bestanden.**`, '');
fs.writeFileSync(path.join(here, 'OBERFLAECHE-REPORT.md'), out.join('\n'));
console.log(out.join('\n'));
process.exit(bad ? 1 : 0);
