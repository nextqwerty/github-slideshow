// Zorluk, sonsuz nöbet, iade, kayıt, görev ve yedek denemesi: node test/yeni.mjs
import { createRequire } from 'module'; import A from 'assert'; import fs from 'fs';
const req = createRequire(import.meta.url), D = req('../data.js'), E = req('../engine.js');
const ilkHp = zor => { const g = E.create(0, {}, 1, { zor }); g.wave = 0; E.build(g, 0, 'okcu'); E.callWave(g); E.step(g, 1 / 60); return g.enemies[0].max; };
A(ilkHp(0) < ilkHp(1) && ilkHp(1) < ilkHp(2)); A.equal(E.create(0, {}, 1, { zor: 0 }).lives, 20);
{ const g = E.create(0), a = g.gold; E.build(g, 0, 'okcu'); E.sell(g, 0); A.equal(g.gold, a); E.build(g, 0, 'okcu'); E.callWave(g); E.sell(g, 0); A(g.gold < a); console.log('iade tamam'); }
{ const g = E.create(3, {}, 1, { sonsuz: true }); g.tohum = 5; let once = 0; for (let w = 0; w < 60; w++) { g.wave = w; const V = E.wave(g), V2 = E.wave(g); A.deepEqual(V, V2); A(V.list.length); for (const [t, n, a] of V.list) { A(D.enemies[t] && n >= 1 && n < 90 && a > 0, `${w} ${t} ${n}`); } if (w % 10 === 9) A(V.list.some(l => D.enemies[l[0]].boss)); once += V.list.reduce((s, l) => s + l[1], 0); } for (let w = 0; w < 20; w++) { const k = E.create(0, {}, 1, { sonsuz: true }); k.wave = w; A(!E.wave(k).list.some(l => l[0] === 'kizak')); }
  g.wave = 0; A(E.canCall(g)); E.callWave(g); A.equal(g.ev.find(e => e.k === 'wave').last, false); A.deepEqual(JSON.parse(JSON.stringify(g)), g); console.log('sonsuz nöbet tamam', Math.round(once / 60), 'düşman/dalga'); }
{ const g = E.create(0); E.build(g, 1, 'kisla'); E.build(g, 4, 'okcu'); E.callWave(g); for (let i = 0; i < 1500; i++) E.step(g, 1 / 60); A(g.stat.kisla > 0 && g.stat.okcu > 0 && g.stat.hero > 0); console.log('özet tamam'); }
// kayıt
const ls = {}; globalThis.DATA = D; globalThis.window = {}; globalThis.localStorage = { getItem: k => ls[k] ?? null, setItem: (k, v) => ls[k] = v };
ls['son-fener-1'] = JSON.stringify({ isik: 50, stars: [3, 0, 0], ses: false, kesif: { 'buyu+buz': true }, up: { celik: 2 } });
const src = 'data:text/javascript;base64,' + Buffer.from(fs.readFileSync(new URL('../kayit.js', import.meta.url))).toString('base64'), K = await import(src), s = K.save;
A.equal(s.isik, 50); A.equal(s.stars.length, D.levels.length); A.equal(s.ayar.muzik, 0); A.equal(s.say.zafer, 1); A.equal(s.ogrendi, true); A(K.biten().some(q => q.id === 'ilk'));
A.equal(K.al('basari', 'ilk'), 15); A.equal(K.al('basari', 'ilk'), 0); A.equal(s.isik, 65); A.equal(K.al('hediye'), 10); A.equal(K.al('hediye'), 0); A(!K.hediyeVar());
const [q] = K.gun(); A.equal(new Set(K.gun()).size, 3); A.equal(K.al('gorev', q.id), 0); const y = K.say(q.say, q.n); A(y.some(z => z.id === q.id)); A.equal(K.al('gorev', q.id), q.odul); A.equal(K.al('gorev', q.id), 0);
for (let i = 1; i < 60; i++) { const d = new Date(2027, 0, i), R = Date; globalThis.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(d); } static now() { return +d; } }; A.equal(new Set(K.gun().map(q => q.id)).size, 3); globalThis.Date = R; }
s.hediye.d = ''; K.al('hediye'); A.equal(s.hediye.n, 2);
const kod = K.yedek(), isik = s.isik; K.sifirla(); A.equal(K.save.isik, 0); A.equal(K.save.ayar.muzik, 0); A(!K.yedekYukle('SF1.bozuk')); A(!K.yedekYukle('merhaba')); A(!K.yedekYukle('SF1.' + btoa('{"isik":"<b>","stars":[]}'))); A(K.yedekYukle(kod)); A.equal(K.save.isik, isik); A.equal(K.save.up.celik, 2); A(K.save.kesif['buyu+buz']); A(Object.keys(D.enemies).every(k => D.ogut[k])); for (const f of ['okcu']) A(D.towers[f]); console.log('kayıt, görev, yedek tamam');
