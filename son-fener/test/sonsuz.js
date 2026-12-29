// Sonsuz nöbette basit bir oyuncu kaç dalga dayanır: node test/sonsuz.js
const D = require('../data.js'), E = require('../engine.js');
for (const li of process.argv[2] ? [+process.argv[2]] : [0]) { const out = [];
  for (let s = 1; s < 5; s++) { const g = E.create(li, s > 2 ? { celik: 3, hazine: 3, talim: 3, sur: 3 } : {}, s, { sonsuz: true }); g.tohum = s * 7; const o = ['kisla', 'okcu', 'top', 'buz', 'buyu', 'okcu'], L = D.levels[li].spots; let n = 0;
    while (!g.over && g.t < 2700) { if (g.offer) E.pick(g, s % 3); if (g.hsel?.length) E.learn(g, 0); if (g.gate) E.choose(g, 0); const f = L.map((q, i) => i).filter(i => !g.towers[i]);
      if (f.length && n < 8) { const t = o[n % 6], i = f.find(i => E.good(g, i, t)) ?? f[0]; if (E.build(g, i, t)) n++; } else for (let i = 0; i < L.length; i++) if (g.towers[i] && E.upgrade(g, i, 0)) break; if (E.canCall(g) && !g.wave) E.callWave(g); E.step(g, 1 / 30); g.ev.length = 0; }
    out.push(`${g.cleared} dalga ${(g.t / 60).toFixed(0)}dk`); } console.log(D.levels[li].name, out.join(' | ')); }
