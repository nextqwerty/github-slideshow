// Askerler ve Toprak yaşıyor mu? node test/hareket.js
global.DATA = require('../data.js'); const E = require('../engine.js'), D = DATA;
let hata = 0;
for (let li = 0; li < D.levels.length; li++) {
  const g = E.create(li, {}, 5), k = D.levels[li].spots.findIndex(s => s[2] === 'on'); g.gold = 999; E.build(g, k, 'kisla');
  const last = new Map(); let still = 0, worst = 0, hits = 0, bites = 0, kb = 0, see = 0, hs = 0, hw = 0, hx = 0, hy = 0;
  for (let i = 0; i < 60 * 45; i++) {
    if (i === 60 * 12) E.callWave(g);
    g.offer = null; g.gate = null; g.hsel = null;
    E.step(g, 1 / 60); for (const e of g.ev) { if (e.k === 'slash') hits++; if (e.k === 'bite') bites++; if (e.k === 'gor') see++; } g.ev.length = 0; kb += g.enemies.filter(e => e.kb > 0).length;
    const H = g.hero; if (H.dead > 0 || H.tg || H.spin || Math.hypot(H.x - hx, H.y - hy) > .01) hs = 0; else hs += 1 / 60; hw = Math.max(hw, hs); hx = H.x; hy = H.y;
    for (const m of g.towers[k].men) { const p = last.get(m) || { x: 1e9 }; if (m.dead > 0 || m.tg || Math.hypot(m.x - p.x, m.y - p.y) > .01) p.t = 0; else p.t = (p.t || 0) + 1 / 60; worst = Math.max(worst, p.t); p.x = m.x; p.y = m.y; last.set(m, p); }
  }
  console.log(D.levels[li].name, 'Toprak en uzun duruş', hw.toFixed(1) + 'sn', 'asker', worst.toFixed(1) + 'sn', 'vuruş', hits, 'düşman vuruşu', bites, 'geri itme karesi', kb, 'fark etme', see); if (worst > 5 || hw > 4 || !hits || !kb || !see) hata = 1;
}
console.log(hata ? 'HATA' : 'hareket tamam'); process.exit(hata);
