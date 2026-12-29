// Yeni bölgelerin ve düşmanların kuralları: node test/bolgeler.js
const D = require('../data.js'), E = require('../engine.js'), A = require('assert');
const kur = (id, tip, d, kule) => { const li = D.levels.findIndex(L => L.id === id), g = E.create(li, {}, 1); g.gold = 9999; kule?.forEach(([i, t]) => E.build(g, i, t)); g.wave = 1; g.hero.x = g.hero.tx = -900; g.hero.go = false; g.queue = [{ type: tip, at: 0, w: 0, from: d / E.path(li).len, hp: 1, sp: 1 }]; for (let i = 0; i < 40; i++) E.step(g, 1 / 30); return [g, g.enemies[0], li]; };
const yuru = (g, sn) => { const ev = []; for (let i = 0; i < sn * 30; i++) { E.step(g, 1 / 30); ev.push(...g.ev); g.ev.length = 0; } return ev; };
// Gölge: ışık yoksa vurulmaz, ışıkta vurulur
{ const [i] = D.levels[4].spots.map((_, i) => i); const [g, e] = kur('sazlik', 'golge', 330, [[i + 1, 'okcu']]); g.hero.x = -900; yuru(g, 2); A.equal(e.hp, e.max); A(!E.gorur(g, e)); const [q, f] = kur('sazlik', 'golge', 330, [[1, 'okcu'], [2, 'fener']]); yuru(q, 3); A(f.hp < f.max, 'ışıkta vurulmalı'); }
// Tünel: içeride hedef olmaz, çıkınca olur
{ const [g, e] = kur('ocak', 'kemik', 580); A(e.tun); const h = e.hp; E.meteor(g, e.x, e.y); yuru(g, 1); A.equal(e.hp, h); yuru(g, 5); A(!e.tun); }
// Çamur yavaşlatır ve ateş tutturmaz; kor yakar ama koşturur
{ const yol = (id, d) => { const [g, e] = kur(id, 'kemik', d), a = e.d; yuru(g, 1); return [e.d - a, e]; }; const [c] = yol('sazlik', 700), [n] = yol('sazlik', 200), [k, e] = yol('kul', 380), [m] = yol('kul', 150); A(c < n * .85, `çamur ${c} ${n}`); A(k > m * 1.1, `kor ${k} ${m}`); A(e.burnT > 0 && e.hp < e.max); }
// Davulcu yanındakini hızlandırır
{ const git = d => { const [g, e] = kur('degirmen', 'kemik', 200); if (d) { g.queue = [{ type: 'davulcu', at: 0, w: 0, from: .11, hp: 1, sp: 1 }]; yuru(g, 1.5); } else yuru(g, 1.5); const a = e.d; yuru(g, 1); return e.d - a; }; A(git(1) > git(0) * 1.2); }
// Rüzgâr düzenli eser
{ const [g] = kur('degirmen', 'dev', 0); A(yuru(g, 20).some(e => e.k === 'ruzgar')); }
// Ağıtçı en çok dört kez çağırır
{ const [g, e] = kur('mezar', 'agitci', 0); e.hp = e.max = 1e9; const ev = yuru(g, 45); A.equal(ev.filter(q => q.k === 'cagir').length, D.enemies.agitci.cagir[3]); A(ev.filter(q => q.k === 'cagir').length * 2 >= g.enemies.filter(q => q.type === 'kemik').length); }
// Kor taşıyan ölünce yanındaki kahramanı yakar
{ const [g, e] = kur('kul', 'kor', 100); Object.assign(g.hero, { x: e.x + 10, y: e.y, tx: e.x + 10, ty: e.y }); const h = g.hero.hp; e.hp = .01; e.held = false; E.meteor(g, e.x, e.y); const ev = yuru(g, 2); A(ev.some(q => q.k === 'korpat')); A(g.hero.hp < h); }
// Karan'ın kalkanı kalkıkken can gitmez
{ const [g, e] = kur('kapi', 'karan', 200, [[0, 'okcu'], [1, 'okcu'], [2, 'buyu']]); let n = 0, once; for (let i = 0; i < 900; i++) { once = e.hp; const v = e.sur > .1; E.step(g, 1 / 30); if (v) { n++; A(e.hp >= once); } } A(n > 60); A(e.hp < e.max); }
// Metinler: her bölgede konuşan kişi tanımlı, hatıra ve büyük düşman tutarlı
for (const L of D.levels) { for (const [k] of [...L.intro, ...L.outro, ...Object.values(L.ara)]) A(D.people[k] && D.yuz[k], L.id + ' ' + k); A(L.hatira.length === 2); for (const w of Object.keys(L.ara)) A(+w < L.waves.length); if (L.bekci) A(L.waves.at(-1).some(q => q[0] === L.bekci)); for (const q of L.waves.flat()) A(D.enemies[q[0]]); }
console.log('yeni bölgeler ve düşmanlar tamam');
