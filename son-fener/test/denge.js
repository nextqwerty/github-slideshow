// Denge ve geometri denemesi: node test/denge.js [bot,bot] [bölge,bölge]
// Oyuncu ilerledikçe güçlendirme alır; botlar da her bölgeye oraya kadar biriken güçle girer (GUC=0 kapatır)
const D = require('../data.js'), E = require('../engine.js'), assert = require('assert');
if (process.env.CAN) D.levels.forEach(L => L.hpMul *= +process.env.CAN); // denemek için: bütün düşman canını çarpar
D.levels.forEach((L, li) => {
  const { pts } = E.path(li);
  L.spots.forEach(([x, y], i) => {
    assert(Math.min(...pts.map(p => Math.hypot(p.x - x, p.y - y))) >= 34, `${L.name} nokta ${i} yola yakın`);
    L.spots.forEach(([a, b], j) => assert(j <= i || Math.hypot(a - x, b - y) >= 38, `${L.name} nokta ${i}-${j} çok yakın`));
  });
});
function play(li, bot, up, seed) {
  const g = E.create(li, up, seed, { zor: +(process.env.ZOR ?? 1), sonsuz: !!process.env.SONSUZ }), { pts, len } = E.path(li), L = D.levels[li];
  const cover = L.spots.map(([x, y], i) => [i, pts.filter(p => Math.hypot(p.x - x, p.y - y) < 95).length]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  let n = 0; const hp = E.at(li, len * 0.55); if (bot.hero) E.moveHero(g, hp.x, hp.y);
  while (!g.over && g.t < 1800) {
    if (g.offer) { assert(g.offer.length && new Set(g.offer).size === g.offer.length); E.pick(g, seed % 3); }
    if (g.hsel?.length) E.learn(g, seed % 2);
    if (g.gate) E.choose(g, bot.early || !bot.hero ? 0 : seed % 2);
    if (bot.order) {
      const free = cover.filter(i => !g.towers[i]), built = g.towers.filter(Boolean).length;
      if (free.length && built < bot.max) { const ty = bot.order[n % bot.order.length], i = (bot.zone && free.find(i => E.good(g, i, ty))) ?? free[0]; if (E.build(g, i, ty)) n++; }
      else for (const i of cover) if (g.towers[i] && E.upgrade(g, i, g.towers[i].lvl === 1 ? bot.branch : 0)) break;
    }
    if (g.wave === 0 && (g.t > 3 || !bot.order)) E.callWave(g);
    if (bot.early && E.canCall(g)) E.callWave(g);
    if (bot.skills && g.enemies.length > 4) { const e = g.enemies[3]; E.meteor(g, e.x, e.y); if (g.cd.meteor < 20) E.isik(g); if (g.hero.n) E.kasirga(g); }
    E.step(g, 1 / 30); g.ev.length = 0;
  }
  if (!g.over) console.log('BİTMEDİ', L.name, 'tohum', seed, 'dalga', g.wave, g.cleared, 'offer', !!g.offer, 'gate', !!g.gate, 'can', g.lives, JSON.stringify(g.enemies.slice(0, 5).map(e => [e.type, Math.round(e.hp), Math.round(e.max), Math.round(e.d), e.held])), g.towers.filter(Boolean).map(t => t.type + t.lvl).join());
  assert(g.over, 'bölüm bitmedi'); assert(g.gold >= 0); return g;
}
const bots = {
  hicbirsey: {}, yalnizKahraman: { hero: 1, skills: 1 },
  yalnizOkcu: { order: ['okcu'], max: 5, branch: 1, hero: 1 },
  acemi: { order: ['okcu', 'top', 'kisla', 'buz'], max: 8, branch: 0 },
  iyi: { order: ['okcu', 'top', 'buz', 'buyu', 'kisla'], max: 5, branch: 0, hero: 1, skills: 1 },
  iyi2: { order: ['okcu', 'buyu', 'kisla', 'top'], max: 6, branch: 1, hero: 1, skills: 1 },
  isikli: { order: ['okcu', 'fener', 'kisla', 'top', 'buyu', 'buz'], max: 6, branch: 1, hero: 1, skills: 1, zone: 1 },
  hatli: { order: ['okcu', 'kisla', 'top', 'buz', 'buyu'], max: 6, branch: 0, hero: 1, skills: 1, zone: 1 },
  atak: { order: ['okcu', 'top', 'buz', 'buyu'], max: 5, branch: 1, hero: 1, skills: 1, early: 1 }
};
const seeds = [1, 2, 3, 4, 5, 6], sum = (li, b, up) => { const r = seeds.map(s => play(li, b, up, s)), w = r.filter(g => g.over === 'win'); return `${w.length}/6 kazandı ★${(w.reduce((a, g) => a + g.stars, 0) / (w.length || 1)).toFixed(1)} ${(r.reduce((a, g) => a + g.t, 0) / 360).toFixed(1)}dk ${(r.reduce((a, g) => a + g.towers.filter(Boolean).reduce((a, t, _, l) => a + (t.lvl + 1) / l.length, 0), 0) / 6).toFixed(1)}r`; };
const guclu = li => process.env.GUC === '0' ? {} : { celik: Math.min(8, Math.round(li * 0.7)), hazine: Math.min(8, Math.round(li * 0.5)), talim: Math.min(8, Math.round(li * 0.4)), sur: Math.min(8, Math.round(li * 0.2)) };
const only = process.argv[2]?.split(','), yer = process.argv[3]?.split(',').map(Number) ?? D.levels.map((_, i) => i);
for (const li of yer) console.log(D.levels[li].name.padEnd(21) + Object.keys(bots).filter(b => !only || only.includes(b)).map(b => b + ' ' + sum(li, bots[b], guclu(li))).join(' | '));
const g = E.create(0); E.build(g, 1, 'okcu'); E.build(g, 3, 'kisla'); E.callWave(g); for (let i = 0; i < 300; i++) E.step(g, 1 / 30);
const c = JSON.parse(JSON.stringify(g)); for (let i = 0; i < 300; i++) { E.step(g, 1 / 30); E.step(c, 1 / 30); }
assert.strictEqual(JSON.stringify(c), JSON.stringify(g)); console.log('kayıt/yükleme aynı');
