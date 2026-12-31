// Oyunu (../son-fener) uygulamanın içine kopyalar: www/. İnternetsiz çalışsın diye yazı tipi de yanına konur.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const B = path.dirname(fileURLToPath(import.meta.url)), OYUN = path.join(B, '../son-fener'), W = path.join(B, 'www'), YT = path.join(B, 'node_modules/@fontsource/baloo-2');
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(path.join(W, 'yazi'), { recursive: true });
for (const f of ['index.html', 'style.css', 'data.js', 'engine.js', 'main.js', 'sahne.js', 'harita.js', 'kapak.js', 'doga.js', 'diyar.js', 'kapak', 'efekt.js', 'varlik.js', 'ses.js', 'kayit.js', 'lib', 'model', 'ses']) fs.cpSync(path.join(OYUN, f), path.join(W, f), { recursive: true });
const kume = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD', 'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+20A0-20AB' }; let css = '';
for (const w of [500, 700, 800]) for (const [k, u] of Object.entries(kume)) { const f = `baloo-2-${k}-${w}-normal.woff2`; fs.copyFileSync(path.join(YT, 'files', f), path.join(W, 'yazi', f)); css += `@font-face{font-family:"Baloo 2";font-weight:${w};font-display:block;src:url(${f}) format("woff2");unicode-range:${u}}\n`; }
fs.writeFileSync(path.join(W, 'yazi/yazi.css'), css); fs.copyFileSync(path.join(YT, 'LICENSE'), path.join(W, 'yazi/LICENSE'));
let h = fs.readFileSync(path.join(W, 'index.html'), 'utf8'); const n = h.length;
h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]+>/, '<link rel="stylesheet" href="yazi/yazi.css">').replace(/<meta name="claude:search"[^>]*>\n?/, '')
  .replace('<head>', `<head>\n<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:">`);
if (h.length === n || /https?:\/\/(?!www\.w3\.org)/.test(h)) throw new Error('index.html beklenenden farklı, dış bağlantı kalmış olabilir');
fs.writeFileSync(path.join(W, 'index.html'), h); console.log('www hazır');
