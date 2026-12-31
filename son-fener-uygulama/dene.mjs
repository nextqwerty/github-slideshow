// Üretilen bilgisayar uygulamasını açar, oyunun gerçekten yüklendiğini denetler: node dene.mjs <program yolu> [resim.png]
import { spawn } from 'child_process'; import fs from 'fs';
const [, , prog, resim] = process.argv, ek = process.platform === 'linux' ? ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-unsafe-swiftshader'], bekle = ms => new Promise(r => setTimeout(r, ms));
const c = spawn(prog, [...(process.env.KLASOR ? [process.env.KLASOR] : []), '--remote-debugging-port=9333', ...ek], { stdio: 'ignore' }); let kod = 1;
try {
  let t; for (let i = 0; i < 60 && !t; i++) { await bekle(1000); try { t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'); } catch { } } if (!t) throw 'pencere açılmadı';
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); let id = 0; const bek = {}; ws.onmessage = e => { const m = JSON.parse(e.data); bek[m.id]?.(m.result); }; const cdp = (method, params = {}) => new Promise(r => { bek[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), js = async s => (await cdp('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true })).result.value;
  for (let i = 0; i < 90 && await js("document.querySelector('#yukle.hazir:not(.gidiyor)')?.click(),!!document.getElementById('yukle')"); i++) await bekle(1000);
  const d = await js("(async()=>{const ses=await fetch('ses/harita.mp3').then(r=>r.ok&&r.headers.get('content-length')||r.status);await document.fonts.load('800 20px \"Baloo 2\"');return {adres:location.href,yukleniyor:!!document.getElementById('yukle'),oyun:!!window.sonFener,ses,yazi:document.fonts.check('800 20px \"Baloo 2\"')&&[...document.fonts].some(f=>f.status==='loaded')}})()"); console.log(d);
  if (d.yukleniyor || !d.oyun || !d.yazi) throw 'oyun yüklenmedi'; if (resim) { await bekle(1500); fs.writeFileSync(resim, Buffer.from((await cdp('Page.captureScreenshot')).data, 'base64')); } console.log('uygulama çalışıyor'); kod = 0;
} catch (e) { console.error('HATA', e); } finally { c.kill(); process.exit(kod); }
