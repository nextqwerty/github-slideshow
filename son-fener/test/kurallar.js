// Özel düşman, birleşim ve kapı kuralları: node test/kurallar.js
global.DATA = require('../data.js'); const E = require('../engine.js'), D = DATA, A = require('assert');
const run = (g, s) => { const ev = []; for (let i = 0; i < s * 60; i++) { E.step(g, 1 / 60); ev.push(...g.ev); g.ev.length = 0; } return ev; };
const tek = (type, kur, extra = {}) => { const g = E.create(0, {}, 3); g.gold = 1e4; g.hero.dead = 1e9; kur(g); g.wave = 1; g.enemies.length = 0; g.ev.length = 0; g.queue.push({ type, at: 0, w: 0, from: 0.1, hp: 50, ...extra }); return g; };
const kayip = g => g.enemies[0].max - g.enemies[0].hp;
{ const a = tek('kemik', g => E.build(g, 0, 'okcu')), b = tek('kalkan', g => E.build(g, 0, 'okcu')), c = tek('kalkan', g => { E.build(g, 0, 'okcu'); E.build(g, 1, 'buyu'); g.towers[1].cd = 1e9; }); run(a, 6); const ev = run(b, 6); run(c, 6);
  A(kayip(a) > 0 && kayip(b) < kayip(a) * .45 && ev.some(e => e.k === 'sek')); A(kayip(c) > kayip(b) * 2); A(E.syn(c, 0, 'buyu+okcu')); console.log('kalkan ve büyülü ok tamam'); }
{ const g = tek('sifaci', () => {}); g.queue.push({ type: 'dev', at: 0, w: 0, from: 0.1, hp: 1 }); run(g, 1.5); const d = g.enemies.find(e => e.type === 'dev'); d.hp = d.max * .3; const ev = run(g, 6); A(d.hp > d.max * .35 && ev.some(e => e.k === 'sifa')); console.log('şifacı tamam'); }
{ const g = tek('kazici', g => E.build(g, 1, 'kisla')); const ev = run(g, 14); A(ev.some(e => e.k === 'kaz') && ev.some(e => e.k === 'cik')); console.log('kazıcı tamam'); }
{ const g = tek('bolunen', g => E.build(g, 0, 'buyu'), { hp: .1 }); g.lives = 99; let n = 0; for (let i = 0; i < 40 && !n; i++) { run(g, .25); n = g.enemies.filter(e => e.type === 'yavru').length; } A.equal(n, 2); console.log('bölünen tamam'); }
{ const g = E.create(0); g.gold = 1e4; E.build(g, 0, 'top'); A.deepEqual(E.would(g, 1, 'buz'), ['buz+top']); E.build(g, 1, 'buz'); A(g.ev.some(e => e.k === 'birles') && g.links.length === 1); E.sell(g, 1); A.equal(g.links.length, 0);
  for (const id in D.combos) { const [a, b] = id.split('+'); A(D.towers[a] && D.towers[b] && a < b, id); } A.equal(Object.keys(D.combos).length, 10); console.log('birleşimler tamam'); }
for (const id of Object.keys(D.gates)) { const g = E.create(0), G = D.gates[id]; g.gold = 1000; E.build(g, 0, 'okcu'); g.lives = 99; g.gate = [id, id]; const para = g.gold, can = g.lives; A(!E.canCall(g)); A(E.choose(g, 0)); A.equal(g.gold, para + (G.gold || 0)); A.equal(g.lives, can + (G.lives || 0));
  const n = E.wave(g).list.reduce((a, l) => a + l[1], 0); A(E.callWave(g)); A.equal(g.queue.length, n); const lv = g.towers[0].lvl, p2 = g.gold; let of = null; for (let i = 0; i < 400 && g.cleared < 1; i++) { run(g, .25); g.enemies.forEach(e => e.hp = Math.min(e.hp, 1e-9)); for (const e of g.enemies) e.hp = 0; }
  A.equal(g.cleared, 1); if (G.win === 'epic') A(g.offer.every(c => D.cards[c].epic)); if (G.win === 'terfi') A.equal(g.towers[0].lvl, lv + 1); if (G.win === 'altin') A(g.gold >= p2 + G.n); A.equal(g.mod, null); }
console.log('kapılar tamam');
// Kışla askerleri, kulenin yanından ilk geçen yolda düşmanı karşılamalı
{ const kotu = []; D.levels.forEach((L, li) => L.spots.forEach(([x, y, z], i) => {
    const g = E.create(li); g.gold = 1e4; E.build(g, i, 'kisla'); const { pts } = E.path(li), dist = p => Math.hypot(p.x - x, p.y - y), m = Math.min(...pts.map(dist)), ilk = pts.findIndex(p => dist(p) <= m + 12);
    const son = g.towers[i].men.map(q => pts.reduce((b, p, k) => Math.hypot(p.x - q.hx, p.y - q.hy) < Math.hypot(pts[b].x - q.hx, pts[b].y - q.hy) ? k : b, 0));
    if (Math.min(...son) > ilk + 14) kotu.push(`${L.name} ${z} ${i}`); })); console.log('geç karşılayan kışla yerleri:', kotu.length, kotu.join(', ')); A.equal(kotu.length, 0); }
{ const g = tek('dev', g => E.build(g, 0, 'kisla'), { hp: 500 }); const d0 = 160, ev = run(g, 60); A(ev.filter(e => e.k === 'sars').length > 1); A(!g.enemies[0] || g.enemies[0].d > 400, 'dev takıldı'); console.log('dev askerleri yarıyor'); }
