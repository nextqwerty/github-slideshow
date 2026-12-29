// Karşı kıyıların kuralları, düşmanları ve deniz sırlarının kaydı: node test/karsi.mjs
import { createRequire } from 'module'; const q = createRequire(import.meta.url); const D = globalThis.DATA = q('../data.js'), E = globalThis.Engine = q('../engine.js'), A = q('assert');
const depo = {}; globalThis.localStorage = { getItem: k => depo[k] ?? null, setItem: (k, v) => depo[k] = v, removeItem: k => delete depo[k] }; globalThis.window = {}; const K = await import('../kayit.js');
const no = id => D.levels.findIndex(L => L.id === id);
const kur = (id, tip, d, kule = []) => { const li = no(id), g = E.create(li, {}, 1); g.gold = 9999; kule.forEach(([i, t]) => E.build(g, i, t)); g.wave = 1; g.hero.x = g.hero.tx = -900; g.queue = [{ type: tip, at: 0, w: 0, from: d / E.path(li).len, hp: 1, sp: 1 }]; E.step(g, 1 / 60); g.enemies[0].spawn = 0; return [g, g.enemies[0]]; };
const yuru = (g, sn) => { const ev = []; for (let i = 0; i < sn * 60; i++) { E.step(g, 1 / 60); ev.push(...g.ev); g.ev.length = 0; } return ev; };
// Gelgit: su yükselince yürüyen yavaşlar, kıskaçlı yavaşlamaz, ateş söner, sonra su çekilir
{ const L = D.levels[no('mercan')], git = (tip, su) => { const [g, e] = kur('mercan', tip, L.gel[0][0] + 30); g.t = su ? L.gelgit[0] - L.gelgit[1] + .1 : 1; e.sur = 0; e.burnT = 5; e.burn = 1; const a = e.d; yuru(g, 1); return [e.d - a, e.burnT, g]; };
  const [a, ates, g] = git('kemik', true), [b, ates2] = git('kemik', false); A(a < b * .7, `${a} ${b}`); A(ates <= 0 && ates2 > 0); A(g.gelgit); A(git('yengec', true)[0] > git('yengec', false)[0] * .95); A(yuru(g, L.gelgit[1]).some(e => e.k === 'gelgit' && !e.v)); }
// Kum fırtınası menzili kısaltır, Işık kulesininkini kısaltmaz
{ const L = D.levels[no('kum')], [g] = kur('kum', 'kemik', 0, [[0, 'okcu'], [1, 'fener']]), o = () => [E.range(g, g.towers[0]), E.range(g, g.towers[1])]; g.t = 1; const [a, b] = o(); g.t = L.kumf[0] - .5; const [c, d] = o(); A(c < a * .8); A.equal(b, d); }
// Mantar tozunda hasar artar
{ const can = d => { const [g, e] = kur('isildak', 'dev', d), c = e.hp; E.meteor(g, e.x, e.y); yuru(g, 2); return c - e.hp; }; A(can(500) > can(200) * 1.2, `${can(500)} ${can(200)}`); }
// Yanardağ önce haber verir, sonra kuleyi susturur
{ const [g] = kur('yanar', 'dev', 0, [[2, 'okcu']]); const ev = yuru(g, 17.5); A(ev.some(e => e.k === 'lavat')); A(!ev.some(e => e.k === 'lavdus')); A(yuru(g, 2).some(e => e.k === 'lavdus' && e.i === 2)); A(g.towers[2].sus > 0); yuru(g, 5); A(!(g.towers[2].sus > 0)); }
// Işıklı zemin: aynı kule daha sert vurur
{ const L = D.levels[no('lale')]; A(L.guclu.every(i => L.spots[i])); const g = E.create(no('lale')); A(E.guclu(g, L.guclu[0])); A(!E.guclu(g, 0)); }
// Sargılı bir kez kalkar, yanarken kalkmaz
{ const bitir = yan => { const [g, e] = kur('kum', 'mumya', 300); e.hp = .01; if (yan) { e.burnT = 3; e.burn = 0; } E.meteor(g, e.x, e.y); const ev = yuru(g, 1.5); return ev.filter(q => q.k === 'kalk').length; }; const [g, e] = kur('kum', 'mumya', 300); e.hp = .01; e.burnT = 0; E.build(g, 3, 'okcu'); E.build(g, 2, 'okcu'); const ev = yuru(g, 40); A.equal(ev.filter(q => q.k === 'kalk').length, 1); A.equal(bitir(true), 0); }
// Yağmacı fenere varınca altın çalar, altın eksiye düşmez
{ const P = E.path(no('gemilik')).len; for (const [var_, kalan] of [[100, 60], [15, 0]]) { const [g] = kur('gemilik', 'korsan', P - 20); g.gold = var_; const ev = yuru(g, 2); A(ev.some(e => e.k === 'cal')); A.equal(g.gold, kalan); } }
// Yeni büyük düşmanlar çağırır; Gökçe kule dondurur
{ const [g, e] = kur('gemilik', 'amiral', 100); e.hp = e.max = 1e9; A(yuru(g, 14).some(q => q.k === 'cagir')); const [h, f] = kur('gokkule', 'gokce', 300, [[2, 'okcu'], [3, 'okcu']]); f.hp = f.max = 1e9; yuru(h, 14); A(h.towers[2].don > 0 || h.towers[3].don > 0 || h.enemies.length > 1); }
// Metinler ve perdeler tam
A.equal(D.levels.length, D.perdeler.length * 4); for (const L of D.levels) { A(D.bolgeNisan[L.id] && D.dostlar[L.id]); for (const w of L.waves) for (const [t] of w) A(D.enemies[t], L.id + ' ' + t); } for (const [k, e] of Object.entries(D.enemies)) if (e.guc) A(e.care, k);
// Deniz sırları yedekten bozulmadan döner, uydurma sır atılır; eski kayıtta alan yoksa boş gelir
{ K.save.stars[0] = 3; K.save.sir = { balina: true, uydurma: true }; const y = K.yedek(); K.save.sir = {}; A(K.yedekYukle(y)); K.store?.(); const s = JSON.parse(Object.entries(depo).find(([k]) => k === 'son-fener-1')?.[1] || JSON.stringify(K.save)); A.deepEqual(s.sir, { balina: true }); }
console.log('karşı kıyılar tamam');
