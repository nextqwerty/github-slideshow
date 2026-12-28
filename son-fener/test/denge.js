// Denge ve geometri denemesi: node test/denge.js
const D = require('../data.js'), E = require('../engine.js'), assert = require('assert');
D.levels.forEach((L, li) => {
  const { pts } = E.path(li);
  L.spots.forEach(([x, y], i) => {
    const m = Math.min(...pts.map(p => Math.hypot(p.x - x, p.y - y)));
    if (m < 34) { console.log(`${L.name} nokta ${i} yola yakın: ${m.toFixed(0)}`); process.exitCode = 1; }
    if (m > 75) console.log(`${L.name} nokta ${i} yola uzak: ${m.toFixed(0)}`);
    L.spots.forEach(([a, b], j) => { if (j > i && Math.hypot(a - x, b - y) < 44) { console.log(`${L.name} nokta ${i}-${j} çok yakın`); process.exitCode = 1; } });
  });
});
function play(li, bot, up) {
  const g = E.create(li, up), { pts, len } = E.path(li), L = D.levels[li];
  const cover = L.spots.map(([x, y], i) => [i, pts.filter(p => Math.hypot(p.x - x, p.y - y) < 95).length]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  let n = 0;
  const hp = E.at(li, len * 0.6);
  if (bot.hero) E.moveHero(g, hp.x, hp.y);
  while (!g.over && g.t < 900) {
    if (bot.order) {
      const free = cover.filter(i => !g.towers[i]);
      const want = bot.order[n % bot.order.length], built = g.towers.filter(Boolean).length;
      if (free.length && built < bot.max) { if (E.build(g, free[0], want)) n++; }
      else for (const i of cover) if (g.towers[i] && E.upgrade(g, i, bot.branch)) break;
    }
    if (g.wave === 0 && (g.t > 3 || !bot.order)) E.callWave(g);
    if (bot.early && g.next != null) E.callWave(g);
    if (bot.skills && g.enemies.length > 5) { const e = g.enemies[3]; E.meteor(g, e.x, e.y); if (g.cd.meteor < 20) E.isik(g); }
    E.step(g, 1 / 30); g.ev.length = 0;
  }
  assert(g.over, 'bölüm bitmedi'); assert(g.gold >= 0);
  return `${g.over === 'win' ? g.stars + ' yıldız' : 'yenilgi d' + g.wave} can${g.lives} ${(g.t / 60).toFixed(1)}dk`;
}
const bots = {
  hicbirsey: {}, yalnizKahraman: { hero: 1, skills: 1 },
  yalnizOkcu: { order: ['okcu'], max: 5, branch: 1, hero: 1 },
  acemi: { order: ['okcu', 'top', 'buz'], max: 7, branch: 0 },
  iyi: { order: ['okcu', 'top', 'buz', 'buyu'], max: 5, branch: 0, hero: 1, skills: 1 },
  iyi2: { order: ['okcu', 'buyu', 'top', 'buz'], max: 6, branch: 1, hero: 1, skills: 1 },
  atak: { order: ['okcu', 'top', 'buz', 'buyu'], max: 5, branch: 1, hero: 1, skills: 1, early: 1 }
};
const up = { celik: 2, hazine: 1, talim: 1, sur: 0 };
for (const b in bots) console.log(b.padEnd(15), D.levels.map((L, i) => play(i, bots[b]).padEnd(24)).join('| '), '| güçlendirmeli son:', play(2, bots[b], up));
// Durum JSON'a çevrilip geri yüklenince aynı sonucu vermeli
const g = E.create(0); E.build(g, 1, 'okcu'); E.callWave(g); for (let i = 0; i < 300; i++) E.step(g, 1 / 30);
const c = JSON.parse(JSON.stringify(g)); for (let i = 0; i < 300; i++) { E.step(g, 1 / 30); E.step(c, 1 / 30); }
assert.strictEqual(JSON.stringify(c), JSON.stringify(g));
