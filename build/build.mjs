// Baut die eigenständige index.html (alles eingebettet, keine externen Quellen).
// Aufruf: npm run build
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gen = path.join(root, 'src/generated');
fs.mkdirSync(gen, { recursive: true });

// 1) Namenslisten
execFileSync(process.execPath, [path.join(root, 'build/build-names.mjs')], { stdio: 'inherit' });

// 1b) Wortliste (Version 2.9.0): exakte, gepackte Nachschlage-Struktur, als Datenblock in index.html (kein Code)
execFileSync(process.execPath, [path.join(root, 'build/build-woerter.mjs')], { stdio: 'inherit' });
const woerter = fs.readFileSync(path.join(gen, 'woerter.b64'), 'utf8');
if (!/^[A-Za-z0-9+/=]+$/.test(woerter)) throw new Error('Wortliste: unerwartete Zeichen');

// 2) CMaps von pdf.js (für PDFs mit asiatischen Schriften), base64-eingebettet
const cmapDir = path.join(root, 'node_modules/pdfjs-dist/cmaps');
const cmaps = {};
for (const f of fs.readdirSync(cmapDir).filter((x) => x.endsWith('.bcmap')).sort()) {
  cmaps[f.replace(/\.bcmap$/, '')] = fs.readFileSync(path.join(cmapDir, f)).toString('base64');
}
fs.writeFileSync(path.join(gen, 'cmaps.js'), '// AUTOMATISCH ERZEUGT aus pdfjs-dist/cmaps (Lizenz: siehe README)\nexport const CMAPS = ' + JSON.stringify(cmaps) + ';\n');

// 3) Bündeln (Version und Stand kommen aus package.json, damit der Build reproduzierbar bleibt)
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const res = await esbuild.build({
  entryPoints: [path.join(root, 'src/ui/app.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020', 'safari15', 'chrome100', 'firefox100'],
  minify: true,
  legalComments: 'eof',
  charset: 'utf8',
  write: false,
  logLevel: 'warning',
  define: { 'process.env.NODE_ENV': '"production"', __APP_VERSION__: JSON.stringify(pkg.version) },
});
let js = res.outputFiles[0].text;
// "</script" darf im Skript nicht vorkommen (würde das HTML-Element beenden)
js = js.replace(/<\/(script)/gi, '<\\/$1');
if (/<!--/.test(js) && /<script/i.test(js)) js = js.replace(/<script/gi, '\\x3Cscript');

// 4) Schrift Inter (Version 2.12.0): zwei woff2-Dateien aus node_modules, base64-eingebettet. Die Seite lädt nichts nach;
//    font-src data: erlaubt nur diese eingebetteten Daten. Lizenz: INTER-LIZENZ.md
const FONTS = [
  ['inter-latin-opsz-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  ['inter-latin-ext-opsz-normal.woff2', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'],
];
const fontDir = path.join(root, 'node_modules/@fontsource-variable/inter/files');
const fontCss = '/* Schrift Inter: Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter). SIL Open Font License 1.1 */\n'
  + FONTS.map(([f, range]) => `@font-face { font-family: "Tool Inter"; font-weight: 100 900; font-style: normal; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, f)).toString('base64')}) format("woff2"); unicode-range: ${range}; }\n`).join('');
const css = fontCss + fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');

const sha = (s) => "'sha256-" + crypto.createHash('sha256').update(s, 'utf8').digest('base64') + "'";
const csp = [
  "default-src 'none'",
  `script-src ${sha(js)}`,
  `style-src ${sha(css)}`,
  "img-src blob:", "font-src data:", "connect-src 'none'", "media-src 'none'", "object-src 'none'",
  "frame-src 'none'", "worker-src 'none'", "manifest-src 'none'", "form-action 'none'", "base-uri 'none'",
].join('; ');

const tpl = fs.readFileSync(path.join(root, 'src/ui/template.html'), 'utf8');
const html = tpl.replace('__VERSION__', pkg.version).replace('__DATE__', pkg.releaseDate).replace('__CSP__', csp).replace('__STYLE__', () => css).replace('__WOERTER__', () => woerter).replace('__SCRIPT__', () => js);
fs.writeFileSync(path.join(root, 'index.html'), html);
const hash = crypto.createHash('sha256').update(html).digest('hex');
console.log(`index.html: ${(html.length / 1024 / 1024).toFixed(2)} MB, SHA-256 ${hash}`);
