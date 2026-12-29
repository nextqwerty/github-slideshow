// Yüklenirken görünen iki kapak resmini üretir (sönük ve yanan). Kullanım: node arac/kapak.js  (playwright gerekir)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), G = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = path.join(G, q.url === '/' ? 'bos' : q.url.split('?')[0]); if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!DOCTYPE html><script src="data.js"></script><script src="engine.js"></script>'); } if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', { '.js': 'text/javascript', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log('HATA', e.message)); await p.goto(`http://localhost:${srv.address().port}/`);
  const o = await p.evaluate(async () => {
    const T = await import('./lib/three.js'), { load } = await import('./varlik.js'), { Kapak } = await import('./kapak.js'); await load(() => { });
    const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setSize(1600, 1600, false); const k = new Kapak(0); k.boyut(1600, 1600); const cik = {};
    for (const [ad, i] of [['sonuk', 0], ['yanik', 1]]) { k.isik = i; k.tick(0, true); R.render(k.s, k.cam); cik[ad] = R.domElement.toDataURL('image/jpeg', .82); } return cik;
  });
  fs.mkdirSync(path.join(G, 'kapak'), { recursive: true }); for (const k in o) { const d = Buffer.from(o[k].split(',')[1], 'base64'); fs.writeFileSync(path.join(G, 'kapak', k + '.jpg'), d); console.log(k, Math.round(d.length / 1024) + ' KB'); } await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
