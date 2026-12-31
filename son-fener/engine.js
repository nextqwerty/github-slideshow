// Oyun kuralları. Ekrana dokunmaz; durum (g) düz JSON'dur, kaydedilip geri yüklenebilir.
// Olanlar g.ev dizisine yazılır, sahne ve ses oradan okur.
const Engine = (() => {
  const D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const paths = {}, hyp = Math.hypot;

  function path(li) {
    if (paths[li]) return paths[li];
    const p = D.levels[li].path, pts = [], R = 20; // düz çizgiler, yuvarlatılmış köşeler
    let from = p[0];
    for (let i = 1; i < p.length; i++) {
      const b = p[i], c = p[i + 1], m = hyp(b[0] - p[i - 1][0], b[1] - p[i - 1][1]), ux = (b[0] - p[i - 1][0]) / m, uy = (b[1] - p[i - 1][1]) / m, r = c ? R : 0;
      const to = [b[0] - ux * r, b[1] - uy * r], n = Math.max(1, Math.round(hyp(to[0] - from[0], to[1] - from[1]) / 9));
      for (let k = 0; k < n; k++) pts.push({ x: from[0] + (to[0] - from[0]) * k / n, y: from[1] + (to[1] - from[1]) * k / n });
      if (!c) { pts.push({ x: b[0], y: b[1] }); break; }
      const q = hyp(c[0] - b[0], c[1] - b[1]), out = [b[0] + (c[0] - b[0]) / q * R, b[1] + (c[1] - b[1]) / q * R];
      for (let k = 0; k < 5; k++) { const t = k / 5, f = j => (1 - t) * (1 - t) * to[j] + 2 * t * (1 - t) * b[j] + t * t * out[j]; pts.push({ x: f(0), y: f(1) }); }
      from = out;
    }
    pts[0].d = 0;
    for (let i = 1; i < pts.length; i++) pts[i].d = pts[i - 1].d + hyp(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    return paths[li] = { pts, len: pts[pts.length - 1].d - 14, start: pts.find(q => q.y > 6).d };
  }
  function at(li, d) {
    const { pts } = path(li);
    let lo = 0, hi = pts.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; pts[m].d <= d ? lo = m : hi = m; }
    const a = pts[lo], b = pts[hi], t = Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d || 1)));
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  const rnd = g => { g.rs = (Math.imul(g.rs, 1664525) + 1013904223) >>> 0; return g.rs / 4294967296; };
  const has = (g, id) => g.cards[id] || 0;

  function create(li, up = {}, seed = 1, { zor = 1, sonsuz = false, gun = null } = {}) {
    const L = D.levels[li], h = D.hero, k = 1 + 0.12 * (up.talim || 0), lives = gun?.includes('cam') ? 8 : L.lives + 2 * (up.sur || 0) + D.modes[zor].lives;
    const hp = h.hp * k, e = L.path[L.path.length - 1], x = e[0] - 42, y = e[1] + 18;
    return { v: 5, li, zor, sonsuz, gun, iz: {}, hy: 0, stat: {}, kacan: {}, t: 0, gold: L.gold + 15 * (up.hazine || 0) + (sonsuz ? D.endless.gold : 0), lives, maxLives: lives, wave: 0, cleared: 0, next: null, over: null, rs: seed >>> 0,
      dmgMul: 1 + 0.06 * (up.celik || 0), queue: [], enemies: [], shots: [], pend: [], ev: [], id: 1, kills: 0, combo: 0, comboT: 0, best: 0,
      cards: {}, offer: null, gate: null, mod: null, links: [], towers: L.spots.map(() => null), cd: { kasirga: 0, meteor: 0, isik: 0 },
      hero: { x, y, ...(p => ({ tx: p.x, ty: p.y, go: true }))(at(li, path(li).len * 0.5)), hp, max: hp, dmg: h.dmg * k, cd: 0, dead: 0, dx: 0, dy: 1, lvl: 1, xp: 0, n: 0 } };
  }

  const deg = (g, id) => !!g.gun && g.gun.includes(id); // günün nöbetindeki değişiklikler
  const total = g => g.gun ? D.gunun.dalga : g.sonsuz ? 1e9 : D.levels[g.li].waves.length;

  const yerde = (g, k, d) => (D.levels[g.li][k] || []).some(([a, b]) => d > a && d < b);

  const specs = {};
  function specAt(type, lvl, branch) { // rütbesine göre kulenin sayıları
    const T = D.towers[type]; if (lvl < 2) return T.levels[lvl]; const B = T.branches[branch]; if (lvl === 2) return B;
    return specs[type + lvl + branch] ||= (r => ({ ...B, cost: Math.round(B.cost * r.cost / 5) * 5, dmg: Math.round(B.dmg * r.dmg), rate: B.rate * r.rate, range: B.range * (type === 'kisla' ? 1 : r.range),
      ...(B.hp && { hp: Math.round(B.hp * r.hp), n: B.n + (lvl === 4 ? 1 : 0) }), ...(B.splash && { splash: B.splash * r.area }), ...(B.burn && { burn: Math.round(B.burn * r.dmg) }), ...(B.slow && { slow: Math.min(0.8, B.slow * r.area) }), ...(B.chain && { chain: B.chain + (lvl === 4 ? 1 : 0) }) }))(D.ranks[lvl]);
  }
  const spec = t => specAt(t.type, t.lvl, t.branch);
  const range = (g, t) => spec(t).range * (t.type === 'kisla' ? 1 : (1 + 0.12 * has(g, 'menzil')) * (deg(g, 'goz') ? 1.15 : 1) * (t.type !== 'fener' && nabiz(g, 'kumf') ? D.yerler.kum : 1) * (dark(g) && !lit(g, g.towers.indexOf(t)) ? D.light.kor : 1));
  // Yerin kendi kuralları: gelgit, kum fırtınası, spor, yanardağ, ışıklı zemin. [aralık, süre]
  const nabiz = (g, k) => { const r = D.levels[g.li][k]; return !!r && g.wave > g.cleared && g.t % r[0] > r[0] - r[1]; };
  const guclu = (g, i) => (D.levels[g.li].guclu || []).includes(i);
  const zone = (g, i) => D.zones[D.levels[g.li].spots[i][2]];
  const good = (g, i, type) => zone(g, i).iyi.includes(type);
  const power = (g, i) => (guclu(g, i) ? D.yerler.guclu : 1) * (g.towers[i] && good(g, i, g.towers[i].type) ? 1.3 : 1) * (g.towers.some((t, j) => j !== i && t && t.type === 'fener' && t.branch === 0 && near(g, i).includes(j)) ? 1.2 : 1);
  // Gece: nightEvery dalgada bir. Işığın dışındaki kule yakını görür
  const night = (g, w) => !!D.levels[g.li].hep || (deg(g, 'gece') ? w % 2 === 1 : w % D.nightEvery === D.nightEvery - 1); // hep: bölgede gece hiç bitmez
  const dark = g => g.wave > g.cleared && night(g, g.wave - 1);
  function lights(g) {
    const e = D.levels[g.li].path.at(-1), l = [[e[0], e[1], D.light.fener]]; if (!(g.hero.dead > 0)) l.push([g.hero.x, g.hero.y, D.light.hero]);
    g.towers.forEach((t, i) => { const r = t && (t.type === 'fener' ? D.light.kule : D.light[t.type] || (t.type === 'top' && t.branch === 1 ? D.light.alev : 0)); if (r) l.push([...D.levels[g.li].spots[i].slice(0, 2), r]); }); return l;
  }
  const lit = (g, i) => { const [x, y] = D.levels[g.li].spots[i]; return lights(g).some(l => hyp(l[0] - x, l[1] - y) < l[2]); };
  const aydin = (g, x, y) => lights(g).some(l => hyp(l[0] - x, l[1] - y) < l[2]);
  const gorur = (g, e) => !D.enemies[e.type].gizli || e.burnT > 0 || aydin(g, e.x, e.y); // gölge yalnız ışıkta ya da yanarken hedef olur
  // Canlanma: her kule çevresine hayat verir. Bölgenin ne kadarı canlandı (0-1)? Çizim de aynı yarıçapı kullanır
  const canR = t => 124 + t.lvl * 14 + (t.type === 'fener' ? 26 : 0), CAN = 0.84, ornek = {};
  const canli = (g, x, y) => { const L = D.levels[g.li], e = L.path.at(-1); return hyp(e[0] - x, e[1] - y) < 78 * CAN || g.towers.some((t, i) => t && hyp(L.spots[i][0] - x, L.spots[i][1] - y) < canR(t) * CAN); };
  function hayat(g) {
    const o = ornek[g.li] ||= (() => { const l = []; for (let y = 50; y <= 590; y += 36) for (let x = 38; x <= 362; x += 36) l.push([x, y]); return l; })();
    return Math.min(1, o.filter(q => canli(g, ...q)).length / o.length / D.hayat.tam);
  }
  function yesert(g) { // eşikler geçildikçe bir kez altın verir
    const h = hayat(g); while (g.hy < D.hayat.odul.length && h >= D.hayat.odul[g.hy][0]) { const n = D.hayat.odul[g.hy++][1]; g.gold += n; g.ev.push({ k: 'hayat', n, tam: g.hy === D.hayat.odul.length }); }
  }
  // Kurtlar gece, canlanmamış yerlerden yola iner. Bölge canlandıkça azalır, hepsi canlanınca hiç gelmez
  function kurtlar(g) {
    const w = g.wave, K = D.hayat.kurt; if (!night(g, w) || (D.levels[g.li].hep && w % D.nightEvery !== D.nightEvery - 1) || (!g.li && w < K.ilk)) return null;
    const h = hayat(g); if (h >= 1) return null; const P = path(g.li), l = []; for (let k = 0.14; k < 0.6; k += 0.02) { const q = at(g.li, k * P.len); if (!canli(g, q.x, q.y) && !yerde(g, 'tunel', k * P.len)) l.push(k); }
    if (!l.length) return null; const x = Math.sin((w + 1) * 57.3 + g.li * 13.7) * 9871.3; return ['kurt', Math.max(1, Math.round((1 - h) * (K.n + w * K.artis) * (deg(g, 'kurt') ? 2.2 : 1))), 0.55, 4, l[Math.floor((x - Math.floor(x)) * l.length)]];
  }
  const iz = (g, k, n = 1) => { (g.iz ||= {})[k] = (g.iz[k] || 0) + n; };
  // Bölge nişanları: kazanınca bakılır. Savaş sürerken de tutup tutmadığı sorulabilir
  const NISAN = {
    hayat: g => hayat(g) >= 1, kacak: g => !Object.keys(g.kacan || {}).length, azkule: g => (g.iz?.kule || 0) <= 7, dimdik: g => !g.iz?.dus, goksuz: g => !g.iz?.meteor,
    acele: g => (g.iz?.erken || 0) >= 5, cesur: g => (g.iz?.tehlike || 0) >= 2, omuz: g => (g.iz?.bag || 0) >= 5, efsane: g => g.towers.some(t => t && t.lvl === 4) };
  const nisan = (g, id) => NISAN[id](g);
  const puan = g => Math.round(g.cleared * 100 + (g.over === 'win' ? 300 + g.lives * 15 : 0) + g.kills * 2 + hayat(g) * 200 + g.best * 5);
  const know = (g, id) => !!g.hero.guc && g.hero.guc.includes(id);
  const flag = (g, x, y) => know(g, 'sancak') && !(g.hero.dead > 0) && hyp(g.hero.x - x, g.hero.y - y) < 115;
  function learn(g, i) { // Toprak'ın seviye gücü
    const id = g.hsel && g.hsel.length && D.hero.pairs[g.hsel[0]][i]; if (!id) return false; g.hsel.shift(); (g.hero.guc ||= []).push(id);
    if (id === 'durus') { g.hero.max *= 1.6; g.hero.hp = g.hero.max; } g.ev.push({ k: 'ogren', id, x: g.hero.x, y: g.hero.y }); return true;
  }
  const canCall = g => !g.over && !(g.hsel && g.hsel.length) && !g.offer && !g.gate && !g.queue.length && g.wave < total(g);

  // Sıradaki dalganın içeriği, seçilen kapının etkisiyle
  function sonsuzDalga(g) { // sonsuz mod: dalga numarasından üretilir, aynı tohum aynı dalgayı verir
    const w = g.wave, S = D.endless, r = (n => { const x = Math.sin((w + 1) * 91.7 + n * 47.3 + (g.tohum || 0)) * 43758.5; return x - Math.floor(x); }), havuz = S.pool.filter(q => w >= q[1] && (!D.enemies[q[0]].kay || D.levels[g.li].ice));
    if (w % 10 === 9) return [[['boss', 'kaptan', 'ayna', 'karan', 'amiral'][Math.floor(w / 10) % 5], 1 + Math.floor(w / 30), 9, 0], ['dev', 1 + Math.floor(w / 10), 5, 6], ['kemik', 10 + w, 0.35, 12]];
    const n = Math.min(3, 1 + Math.floor(w / 4) + (r(9) > 0.6 ? 1 : 0)), out = [];
    for (let i = 0; i < n && havuz.length; i++) { const [t, , agir] = havuz.splice(Math.floor(r(i) * havuz.length), 1)[0]; out.push([t, Math.max(1, Math.round((8 + w * 0.75) / agir / Math.sqrt(n))), Math.max(0.28, Math.min(5, agir * 0.75 - w * 0.012)), i * 3.5]); }
    return out;
  }
  const guc = (g, w) => D.levels[g.li].hpMul * D.modes[g.zor ?? 1].hp * (g.zor === 2 ? D.levels[g.li].zorK || 1 : 1) * (g.gun ? D.gunun.can + D.gunun.artis * w : 1) * (1 + D.levels[g.li].grow * w) * (g.sonsuz ? Math.pow(D.endless.grow, Math.max(0, w - 8)) : 1);
  function wave(g) {
    const m = g.mod && g.mod.w == null ? D.gates[g.mod.id] : {}, L = g.sonsuz ? sonsuzDalga(g) : D.levels[g.li].waves[g.wave]; if (!L) return null;
    const ks = kurtlar(g), kal = deg(g, 'suru') ? 1.4 : 1;
    return { hp: (m.hp || 1) * (kal > 1 ? 0.85 : 1) * (g.sonsuz && g.wave % 10 === 9 ? Math.min(1, 0.36 + (g.wave - 9) * 0.03) : 1), speed: (m.speed || 1) * (deg(g, 'telas') ? 1.18 : 1), list: [...L.map(([t, n, ...r]) => [t, D.enemies[t].boss ? n : Math.round(n * (m.count || 1) * kal), ...r]), ...(m.extra ? [m.extra] : []), ...(ks ? [ks] : [])] };
  }
  function choose(g, i) {
    const id = g.gate && g.gate[i], c = D.gates[id]; if (!c) return false;
    if (c.danger) iz(g, 'tehlike'); g.gate = null; g.next = 12; g.mod = { id, w: null }; if (c.gold) g.gold += c.gold; if (c.lives) g.lives += c.lives;
    g.ev.push({ k: 'yol', id }); return true;
  }
  function prize(g) {
    const c = D.gates[g.mod.id]; g.mod = null; if (!c.win) return;
    if (c.win === 'epic') g.offer = deal(g, true);
    if (c.win === 'altin') g.gold += c.n;
    if (c.win === 'terfi') {
      const i = g.towers.map((t, i) => [t, i]).filter(([t]) => t && t.lvl < D.ranks.length - 1).sort((a, b) => b[0].lvl - a[0].lvl || b[0].spent - a[0].spent)[0]?.[1];
      if (i == null) g.gold += 200; else { const o = options(g.towers[i]); promote(g, i, o[Math.floor(rnd(g) * o.length)]); }
    }
    g.ev.push({ k: 'odul', s: c.prize });
  }

  // Yan yana kuleler arasındaki birleşimler
  const pair = (a, b) => [a, b].sort().join('+');
  const near = (g, i) => D.levels[g.li].spots.map((s, j) => j).filter(j => j !== i && hyp(D.levels[g.li].spots[i][0] - D.levels[g.li].spots[j][0], D.levels[g.li].spots[i][1] - D.levels[g.li].spots[j][1]) <= D.linkDist);
  const would = (g, i, type) => [...new Set(near(g, i).filter(j => g.towers[j] && g.towers[j].type !== type).map(j => pair(type, g.towers[j].type)))];
  const syn = (g, i, id) => g.links.some(l => l[2] === id && (l[0] === i || l[1] === i));
  function relink(g, i) {
    g.links = g.links.filter(l => l[0] !== i && l[1] !== i); const t = g.towers[i]; if (!t) return;
    for (const j of near(g, i)) { const q = g.towers[j]; if (q && q.type !== t.type) { const id = pair(t.type, q.type); g.links.push([i, j, id]); g.ev.push({ k: 'birles', id, i, j }); } }
    (g.iz ||= {}).bag = Math.max(g.iz.bag || 0, g.links.length);
  }

  function callWave(g) {
    if (!canCall(g)) return false;
    const early = g.wave > g.cleared ? 25 : g.next ? Math.ceil(g.next) : 0;
    if (early > 4) iz(g, 'erken'); if (early) { g.gold += early; g.ev.push({ k: 'bonus', n: early }); }
    const V = wave(g); if (g.mod && g.mod.w == null) g.mod.w = g.wave;
    for (const [type, n, gap, delay, from] of V.list)
      for (let i = 0; i < n; i++) g.queue.push({ type, hp: V.hp, sp: V.speed, at: g.t + delay + i * gap, from: from ? from + (i % 5) * 0.012 : 0, w: g.wave });
    g.queue.sort((a, b) => a.at - b.at);
    g.wave++; g.next = null; g.ev.push({ k: 'wave', n: g.wave, last: g.wave === total(g) });
    return true;
  }

  // Kışla askerleri
  function muster(g, i) {
    const t = g.towers[i], s = spec(t), [sx, sy] = D.levels[g.li].spots[i], { pts } = path(g.li);
    const far = p => hyp(p.x - sx, p.y - sy), lim = Math.max(Math.min(...pts.map(far)) + 12, D.levels[g.li].spots[i][2] === 'on' ? 125 : 0);
    // İki yol arasındaki kışla, düşmanın ilk geçtiği yolu tutar
    let n0 = pts.findIndex(p => far(p) <= lim); while (pts[n0 + 1] && far(pts[n0 + 1]) < far(pts[n0])) n0++;
    const c = pts[n0], k = (1 + 0.5 * has(g, 'asker1')) * (good(g, i, 'kisla') ? 1.4 : 1);
    t.men = Array.from({ length: s.n }, (_, n) => {
      const p = at(g.li, c.d + (n - (s.n - 1) / 2) * 19), o = t.men && t.men[n];
      return { d: c.d + (n - (s.n - 1) / 2) * 19, hx: p.x, hy: p.y, x: o ? o.x : sx, y: o ? o.y : sy + 12, hp: s.hp * k, max: s.hp * k, dead: 0, cd: n * 0.25, n: 0, dx: 0, dy: -1, w: n, tg: 0 };
    });
  }
  function build(g, i, type) {
    const c = D.towers[type].levels[0].cost;
    if (g.towers[i] || g.gold < c) return false;
    g.gold -= c; g.towers[i] = { type, lvl: 0, branch: null, cd: 0, spent: c, w: g.wave, dx: 0, dy: 1 };
    if (type === 'kisla') muster(g, i);
    g.ev.push({ k: 'build', i }); relink(g, i); (g.iz ||= {}).kule = Math.max(g.iz.kule || 0, g.towers.filter(Boolean).length); yesert(g); return true;
  }
  function options(t) {
    const T = D.towers[t.type], lvl = t.lvl + 1; if (lvl >= D.ranks.length) return [];
    return (lvl === 2 ? [0, 1] : [t.branch]).map(branch => ({ name: T.name, info: T.info, ...specAt(t.type, lvl, branch), lvl, branch }));
  }
  function upgrade(g, i, n = 0) {
    const t = g.towers[i], o = t && options(t)[n];
    if (!o || g.gold < o.cost) return false;
    g.gold -= o.cost; t.spent += o.cost; promote(g, i, o); return true;
  }
  function promote(g, i, o) { const t = g.towers[i]; t.lvl = o.lvl; t.branch = o.branch; if (t.type === 'kisla') muster(g, i); g.ev.push({ k: 'build', i, up: true }); yesert(g); }
  const refund = (t, g) => g && t.w === g.wave && g.wave === g.cleared ? t.spent : Math.floor(t.spent * 0.7); // yanlış kurulan kule dalga başlamadan tam para eder
  function sell(g, i) { const t = g.towers[i]; if (!t) return; g.gold += refund(t, g); g.towers[i] = null; relink(g, i); g.ev.push({ k: 'sell', i }); }
  function moveHero(g, x, y) { if (g.hero.dead) return false; g.hero.tx = Math.max(8, Math.min(D.W - 8, x)); g.hero.ty = Math.max(16, Math.min(D.H - 30, y)); g.hero.go = true; g.hero.tg = 0; g.hero.w = 0; return true; }

  // Yetenekler
  const cool = (g, k) => { g.cd[k] = D.skills[k].cd * Math.pow(0.7, has(g, 'zaman')) * (deg(g, 'gok') ? 0.5 : 1); };
  function meteor(g, x, y) {
    if (g.cd.meteor > 0 || g.over) return false;
    cool(g, 'meteor'); iz(g, 'meteor'); const s = D.skills.meteor;
    const drop = (dx, dy, t, m) => { g.pend.push({ t, x: x + dx, y: y + dy, m }); g.ev.push({ k: 'meteor', x: x + dx, y: y + dy, t }); };
    drop(0, 0, s.fall, 1);
    if (has(g, 'yagmur')) { drop(-46, 18, s.fall + 0.25, 0.7); drop(40, -26, s.fall + 0.45, 0.7); }
    return true;
  }
  function isik(g) {
    if (g.cd.isik > 0 || g.over) return false;
    cool(g, 'isik');
    for (const e of g.enemies) { e.stun = Math.max(e.stun, D.enemies[e.type].boss ? 1.2 : D.skills.isik.stun); e.buz = e.stun; if (e.burnT > 0) steam(g, e); }
    g.ev.push({ k: 'isik' }); return true;
  }
  function kasirga(g) {
    const H = g.hero, s = D.skills.kasirga; if (g.cd.kasirga > 0 || g.over || H.dead) return false;
    cool(g, 'kasirga'); if (know(g, 'firtina')) g.cd.kasirga *= 0.55; H.spin = 0.7;
    for (const e of g.enemies) if (!hid(e) && hyp(e.x - H.x, e.y - H.y) < s.radius) { hurt(g, e, heroDmg(g) * s.mul, { hero: true, kb: 150, from: H }); e.stun = Math.max(e.stun, 0.5); if (know(g, 'firtina')) burn(g, e, heroDmg(g) * 0.6); }
    g.ev.push({ k: 'kasirga', x: H.x, y: H.y, r: s.radius }); return true;
  }
  const hid = e => e.spawn > 0 || e.dig > 0 || e.tun; // toprak altındaki ve tüneldeki hedef alınamaz
  const esinti = g => { const r = D.levels[g.li].ruzgar; return !!r && g.wave > g.cleared && g.t % r[0] > r[0] - r[1]; }; // rüzgâr belli aralıkla eser
  const sertlik = g => Math.min(g.li, 3 + (g.li - 3) * 0.3); // bölge ilerledikçe düşman vuruşu artar
  const heroDmg = g => g.hero.dmg * (1 + 0.15 * (g.hero.lvl - 1)) * (1 + 0.4 * has(g, 'kahr1')) * (deg(g, 'kahraman') ? 2 : 1);

  const islak = (g, e) => !D.enemies[e.type].fly && yerde(g, 'gel', e.d) && nabiz(g, 'gelgit');
  const onIce = (g, d) => yerde(g, 'ice', d);
  function steam(g, e) { // ateşle buz buluşunca buhar patlar
    if ((e.buhar || 0) > g.t || e.hp <= 0) return; e.buhar = g.t + 3; e.burnT = 0; g.ev.push({ k: 'buhar', x: e.x, y: e.y });
    for (const q of [...g.enemies]) if (!hid(q) && q.hp > 0 && hyp(q.x - e.x, q.y - e.y) < 40) hurt(g, q, (q === e ? 1 : 0.5) * (22 + Math.min(150, e.max * 0.08)), { pierce: true });
  }
  function burn(g, e, dps) {
    if (e.hp <= 0 || D.enemies[e.type].patlar || yerde(g, 'camur', e.d) || islak(g, e)) return; if (D.enemies[e.type].ice && !e.eri) { e.eri = true; g.ev.push({ k: 'eri', x: e.x, y: e.y, id: e.id }); }
    e.burn = e.burnT > 0 ? Math.max(e.burn, dps) : dps; e.burnT = 3; if (e.slowT > 0 || e.buz > 0) { e.buz = 0; steam(g, e); }
  }
  function chill(g, e, slow, time) { if (D.enemies[e.type].kay) return; if (e.slowT <= 0 || slow >= e.slow) e.slow = slow; e.slowT = Math.max(e.slowT, time); if (e.burnT > 0) steam(g, e); }

  // o: {pierce, type, hero, quiet, chain}
  function hurt(g, e, dmg, o = {}) {
    if (e.hp <= 0) return; if (e.sur > 0) { if (!o.quiet) g.ev.push({ k: 'sur', x: e.x, y: e.y, id: e.id }); return; }
    const S = D.enemies[e.type], up = { okcu: 'ok1', top: 'top1', buyu: 'buyu1' }[o.type];
    if (up) dmg *= 1 + 0.3 * has(g, up);
    if (e.slowT > 0 || e.stun > 0) dmg *= 1 + 0.35 * has(g, 'kiril');
    if (e.type === 'kalkan' && !(e.kal <= 0)) { // kalkan önce çatlar, sonra kırılır
      const raw = dmg * (o.type === 'okcu' && !o.pierce ? 0.4 : 2.2); if (o.type === 'okcu' && !o.pierce) { dmg *= 0.2; g.ev.push({ k: 'sek', x: e.x, y: e.y }); }
      e.kal = (e.kal ?? e.max * 1.5) - raw; if (e.kal <= 0) { e.kal = 0; g.ev.push({ k: 'kirik', x: e.x, y: e.y, id: e.id }); }
    }
    if (S.ice && !e.eri) dmg *= 0.45; if (!S.fly && yerde(g, 'spor', e.d)) dmg *= D.yerler.spor;
    if (o.hero && know(g, 'cellat') && e.hp < e.max * 0.4) dmg *= 2.2;
    if (o.shatter && (e.slowT > 0 || e.stun > 0)) dmg *= 1.6;
    const crit = (o.type || o.hero) && rnd(g) < 0.05 + 0.12 * has(g, 'kritik'); if (crit) dmg *= 2.2;
    const real = Math.max(dmg * 0.3, dmg - (o.pierce ? 0 : S.armor + (deg(g, 'zirh') ? 3 : 0)));
    if (o.from) { e.hx = e.x - o.from.x; e.hy = e.y - o.from.y; } if (o.kb && !S.boss) e.kb = Math.max(e.kb || 0, o.kb * (onIce(g, e.d) ? 1.7 : 1) * (e.type === 'zirhli' ? 0.5 : e.type === 'dev' ? 0.2 : 1));
    const kim = o.hero ? 'hero' : o.type || o.kim; if (kim) (g.stat ||= {})[kim] = (g.stat[kim] || 0) + Math.min(real, e.hp);
    e.hp -= real; if (!o.quiet) { e.hit = 0.12; g.ev.push({ k: 'dmg', x: e.x, y: e.y, n: Math.round(real), crit, id: e.id }); }
    if (e.hp > 0) return;
    if (S.kalkar && !e.kk && !(e.burnT > 0) && !e.leaked) { e.kk = true; e.hp = e.max * S.kalkar; e.spawn = 1.5; e.slowT = e.stun = 0; g.ev.push({ k: 'kalk', x: e.x, y: e.y, id: e.id }); return; } // sargılı bir kez doğrulur, ateş onu bitirir
    let v = Math.round(S.gold * (1 + 0.3 * has(g, 'ganimet')) * (deg(g, 'bereket') ? 1.35 : 1) * (night(g, e.w) ? 1.25 : 1));
    g.kills++; g.combo = g.comboT > 0 ? g.combo + 1 : 1; g.comboT = 1.3; g.best = Math.max(g.best, g.combo);
    if (g.combo % 5 === 0) { g.gold += g.combo; g.ev.push({ k: 'combo', n: g.combo }); }
    g.gold += v; g.ev.push({ k: 'die', x: e.x, y: e.y, n: v, type: e.type, id: e.id, hx: e.hx || 0, hy: e.hy || 0, big: !!(o.kb || crit || o.splash), son: e.buz > 0 ? 'buz' : e.burnT > 0 ? 'ates' : '' });
    if (e.buz > 0) { // donmuş düşman kırılır, parçaları çevresine vurur
      g.ev.push({ k: 'kirilma', x: e.x, y: e.y }); e.buz = 0; for (const q of g.enemies) if (q !== e && !hid(q) && q.hp > 0 && hyp(q.x - e.x, q.y - e.y) < 46) hurt(g, q, Math.min(140, e.max * 0.15), { pierce: true });
    } else if (e.burnT > 0) { // ateş en yakındakine sıçrar
      const q = g.enemies.filter(q => q !== e && q.hp > 0 && !hid(q) && !(q.burnT > 0) && hyp(q.x - e.x, q.y - e.y) < 60).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))[0];
      if (q) { burn(g, q, e.burn * 0.85); g.ev.push({ k: 'sicra', x: e.x, y: e.y, tx: q.x, ty: q.y }); }
    }
    if (S.patlar) { // kor taşıyan ölünce yanındaki asker ve kahramanı yakar
      g.ev.push({ k: 'korpat', x: e.x, y: e.y, r: S.patlar[0] }); for (const u of [g.hero, ...g.towers.flatMap(t => t?.men || [])]) if (!(u.dead > 0) && u.hp > 0 && hyp(u.x - e.x, u.y - e.y) < S.patlar[0]) { u.hp -= S.patlar[1] * (1 + 0.12 * sertlik(g)) * (u === g.hero ? 0.6 : 1); u.hurt = 0.25; if (u.hp <= 0) { u.hp = 0; u.tg = 0; u.dead = u === g.hero ? D.hero.revive : D.soldier.respawn; g.ev.push({ k: 'fall', x: u.x, y: u.y, hero: u === g.hero }); } }
    }
    if (e.type === 'bolunen') for (const q of [-1, 1]) { const y = add(g, 'yavru', e.w, Math.max(0, e.d + q * 9), e.max * 0.33, 1); y.spawn = 0.3; }
    const H = g.hero; H.xp += S.gold / 6;
    while (H.lvl <= D.hero.xp.length && H.xp >= D.hero.xp[H.lvl - 1]) { H.lvl++; if (H.lvl % 2 === 0 && D.hero.pairs[H.lvl / 2 - 1]) { (g.hsel ||= []).push(H.lvl / 2 - 1); g.ev.push({ k: 'guc' }); } H.max *= 1.15; H.hp = H.max; g.ev.push({ k: 'level', n: H.lvl, x: H.x, y: H.y }); }
    if (has(g, 'patla') && !o.chain) {
      g.ev.push({ k: 'pop', x: e.x, y: e.y });
      for (const q of g.enemies) if (q !== e && !hid(q) && hyp(q.x - e.x, q.y - e.y) < 42) hurt(g, q, Math.min(120, e.max * 0.25) * has(g, 'patla'), { pierce: true, chain: true });
    }
  }
  function impact(g, s, x, y, e) {
    const list = s.splash ? g.enemies.filter(o => !o.spawn && !o.tun && hyp(o.x - x, o.y - y) < s.splash && !(s.ground && D.enemies[o.type].fly)) : e ? [e] : [];
    for (const o of list) {
      hurt(g, o, s.dmg, { ...s, kb: s.ground ? 110 : 0, from: s.ground ? { x, y: y + 1 } : { x: s.sx, y: s.sy } });
      if (s.slow) chill(g, o, D.enemies[o.type].boss ? s.slow * 0.5 : s.slow, 1.6 * (s.pow || 1));
      if (s.stun && !D.enemies[o.type].boss) { o.stun = Math.max(o.stun, s.stun); o.buz = o.stun; }
      if (s.burn) burn(g, o, s.burn);
    }
    g.ev.push({ k: 'hit', x, y, type: s.type, r: s.splash || 0, burn: !!s.burn });
  }

  // Kartlar
  function deal(g, epic) {
    const own = new Set(g.towers.filter(Boolean).map(t => t.type)), out = [];
    let pool = Object.entries(D.cards).filter(([id, c]) => (!epic || c.epic) && has(g, id) < c.max && (!c.need || c.need.every(n => own.has(n))) && !(id === 'can' && g.lives > g.maxLives - 2)).map(([id, c]) => [id, c.epic ? 1.1 : 1.4]);
    while (out.length < 3 && pool.length) {
      let r = rnd(g) * pool.reduce((a, b) => a + b[1], 0), i = 0;
      while (i < pool.length - 1 && (r -= pool[i][1]) > 0) i++;
      out.push(pool[i][0]); pool.splice(i, 1);
    }
    return out.length ? out : ['altin'];
  }
  function pick(g, i) {
    const id = g.offer && g.offer[i]; if (!id) return false;
    g.cards[id] = has(g, id) + 1; g.offer = null; if (!g.gate) g.next = 12;
    if (id === 'altin') g.gold += 90;
    if (id === 'can') g.lives += 4;
    if (id === 'asker1') g.towers.forEach((t, n) => t && t.type === 'kisla' && muster(g, n));
    g.ev.push({ k: 'card', id }); return true;
  }

  // Asker ve kahraman aklı: gözüne kestirdiği düşmana koşar, yoksa yerinde devriye gezer
  function brain(g, u, px, py, S, hero) {
    const ok = e => e && e.hp > 0 && !hid(e) && (hero || !D.enemies[e.type].fly) && hyp(e.x - px, e.y - py) < S.aggro;
    let e = u.tg && g.enemies.find(q => q.id === u.tg); if (e && !ok(e)) e = null;
    if (!e) {
      let best = 1e9; for (const q of g.enemies) if (ok(q)) { const s = hyp(q.x - u.x, q.y - u.y) + (q.eng || 0) * 34 + (D.enemies[q.type].fly ? 40 : 0); if (s < best) { best = s; e = q; } }
      if (e && !u.tg) g.ev.push({ k: 'gor', x: u.x, y: u.y, hero });
    }
    u.tg = e ? e.id : 0; if (e) e.eng = (e.eng || 0) + 1; return e;
  }
  function swing(g, u, e, dmg, rate, o) {
    u.cd = rate; u.dx = e.x - u.x; u.dy = e.y - u.y; u.hits = (u.hits || 0) + 1; const big = o.hero && u.hits % 3 === 0;
    for (const q of big ? g.enemies.filter(q => !hid(q) && hyp(q.x - u.x, q.y - u.y) < (know(g, 'sarsinti') ? 72 : 46)) : [e]) hurt(g, q, dmg * (big ? 1.5 : 1), { ...o, from: u, kb: big ? 120 : o.hero ? 45 : 25 });
    if (o.hero && know(g, 'alev')) burn(g, e, dmg * 0.4);
    if (big && know(g, 'sarsinti')) for (const q of g.enemies) if (!hid(q) && !D.enemies[q.type].boss && hyp(q.x - u.x, q.y - u.y) < 72) q.stun = Math.max(q.stun, 0.9);
    if (o.frost && e.hp > 0) chill(g, e, 0.35, 1.5);
    g.ev.push({ k: 'slash', x: e.x, y: e.y, ux: u.x, uy: u.y, hero: o.hero, big, sars: big && know(g, 'sarsinti') });
  }
  function walk(u, tx, ty, v, dt) {
    const dx = tx - u.x, dy = ty - u.y, m = hyp(dx, dy); if (m < 2) return u.moving = false;
    const s = Math.min(m, v * dt); u.x += dx / m * s; u.y += dy / m * s; u.dx = dx; u.dy = dy; return u.moving = true;
  }

  function add(g, type, w, d, hp, sp) {
    const id = g.id++, e = { id, type, w, hp, max: hp, d, ...at(g.li, d), slow: 0, slowT: 0, stun: 0, burn: 0, burnT: 0, hit: 0, off: (id % 2 ? 7 : -7) + (id * 7 % 5) - 2, dx: 0, dy: 1, held: false, sp: (0.92 + (id * 13 % 9) * 0.02) * sp, spawn: D.enemies[type].boss ? 2 : D.enemies[type].fly ? 0.5 : 1.0 };
    g.enemies.push(e); return e;
  }

  function step(g, dt) {
    if (g.over || g.offer || g.gate || (g.hsel && g.hsel.length)) return;
    const L = D.levels[g.li], P = path(g.li), H = g.hero, hd = D.hero;
    g.t += dt; g.comboT -= dt; if (g.comboT <= 0) g.combo = 0;
    for (const k in g.cd) g.cd[k] = Math.max(0, g.cd[k] - dt);
    if (g.next != null && (g.next -= dt) <= 0) { g.next = 0; callWave(g); }
    while (g.queue.length && g.queue[0].at <= g.t) {
      const { type, from, w, hp, sp } = g.queue.shift(); add(g, type, w, from ? from * P.len : P.start, D.enemies[type].hp * guc(g, w) * (hp || 1), (sp || 1) * (night(g, w) ? 1.1 : 1));
      g.ev.push({ k: D.enemies[type].boss ? 'boss' : 'spawn', type, x: g.enemies[g.enemies.length - 1].x, y: g.enemies[g.enemies.length - 1].y, mid: !!from });
    }
    for (const p of g.pend) if ((p.t -= dt) <= 0) {
      const s = D.skills.meteor;
      for (const e of g.enemies) if (!e.spawn && !e.tun && hyp(e.x - p.x, e.y - p.y) < s.radius) { hurt(g, e, s.dmg * p.m * (1 + 0.12 * g.wave), { pierce: true }); burn(g, e, s.dmg * 0.12 * (1 + 0.12 * g.wave)); }
      g.ev.push({ k: 'boom', x: p.x, y: p.y, r: s.radius });
    }
    g.pend = g.pend.filter(p => p.t > 0);

    // Kahraman ve askerler
    const units = []; for (const e of g.enemies) e.eng = 0;
    H.spin = Math.max(0, (H.spin || 0) - dt); H.moving = false;
    const chase = (u, e, reach, v, n) => { // düşmanın çevresinde kendine yer bulur
      const a = n * 2.1 + 0.6, r = D.enemies[e.type].r + 9, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.8;
      if (hyp(e.x - u.x, e.y - u.y) > reach + D.enemies[e.type].r) { walk(u, x, y, v, dt); return false; } u.moving = false; u.dx = e.x - u.x; u.dy = e.y - u.y; return true;
    };
    if (H.dead > 0) {
      if ((H.dead -= dt) <= 0) { const e = L.path[L.path.length - 1]; Object.assign(H, { dead: 0, hp: H.max, x: e[0] - 42, y: e[1] + 18, go: true, tg: 0 }); g.ev.push({ k: 'revive', x: H.x, y: H.y }); }
    } else {
      H.cd -= dt; H.n = 0; units.push(H);
      if (H.go) { H.go = walk(H, H.tx, H.ty, hd.speed * 1.25, dt); H.cap = 0; }
      else { const e = brain(g, H, H.tx, H.ty, hd, true); H.cap = know(g, 'durus') ? 4 : 2; if (e) { if (chase(H, e, hd.reach, hd.speed * 1.5, 2) && H.cd <= 0 && !H.spin) { swing(g, H, e, heroDmg(g), hd.rate, { hero: true }); if (has(g, 'vampir')) H.hp = Math.min(H.max, H.hp + 9); } } else { // nöbet noktasının çevresinde, yol boyunca devriye
        if ((H.w = (H.w || 0) - dt) <= 0) { H.w = 1.4 + rnd(g) * 2; let b = 0, m = 1e9; for (let d = 0; d < P.len; d += 12) { const p = at(g.li, d), q = hyp(p.x - H.tx, p.y - H.ty); if (q < m) { m = q; b = d; } } const p = m < 60 ? at(g.li, Math.max(0, Math.min(P.len - 20, b + rnd(g) * 110 - 55))) : { x: H.tx + rnd(g) * 50 - 25, y: H.ty + rnd(g) * 40 - 20 }; H.wx = p.x; H.wy = p.y; }
        walk(H, H.wx, H.wy, hd.speed * 0.55, dt); } }
    }
    const men = [];
    g.towers.forEach((t, i) => t && t.men && t.men.forEach((m, n) => {
      m.moving = false;
      if (m.dead > 0) { if ((m.dead -= dt * (syn(g, i, 'buyu+kisla') ? 2 : 1)) <= 0) { m.dead = 0; m.hp = m.max; m.tg = 0; m.x = L.spots[i][0]; m.y = L.spots[i][1] + 12; } return; }
      m.cd -= dt; m.cap = 1; m.n = 0; m.own = i; units.push(m); men.push(m); const e = brain(g, m, m.hx, m.hy, D.soldier, false), s = spec(t);
      if (e) { if (chase(m, e, 17, D.soldier.speed * 1.5, n) && m.cd <= 0) swing(g, m, e, s.dmg * g.dmgMul * (guclu(g, i) ? D.yerler.guclu : 1) * (flag(g, m.x, m.y) ? 1.3 : 1) * (1 + 0.5 * has(g, 'asker1')), s.rate, { frost: syn(g, i, 'buz+kisla'), kim: 'kisla' }); return; }
      if ((m.w -= dt) <= 0) { m.w = 1.3 + rnd(g) * 1.7; m.sd = -(m.sd || 1); const p = at(g.li, m.d + m.sd * (12 + rnd(g) * 14)); m.wx = p.x + rnd(g) * 16 - 8; m.wy = p.y + rnd(g) * 16 - 8; }
      walk(m, m.wx ?? m.hx, m.wy ?? m.hy, D.soldier.speed * 0.5, dt);
    }));

    // Düşmanlar
    const es = esinti(g), davul = g.enemies.filter(e => D.enemies[e.type].davul && !hid(e) && !(e.stun > 0)); if (es !== !!g.es) { g.es = es; if (es) g.ev.push({ k: 'ruzgar' }); }
    for (const k of ['gelgit', 'kumf']) { const v = nabiz(g, k); if (v !== !!g[k]) { g[k] = v; g.ev.push({ k, v }); } }
    if (L.lav && g.wave > g.cleared) { // yanardağ: taşın düşeceği yer önceden görünür, düşünce düşmanı yakar, kuleyi kısa süre susturur
      if (g.lv) { if ((g.lv.t -= dt) <= 0) { const { i, x, y } = g.lv; g.lv = null; if (g.towers[i]) g.towers[i].sus = L.lav[1]; g.ev.push({ k: 'lavdus', x, y, i }); for (const q of [...g.enemies]) if (!hid(q) && q.hp > 0 && hyp(q.x - x, q.y - y) < 72) { hurt(g, q, q.max * (D.enemies[q.type].boss ? 0.02 : 0.2), { pierce: true, kim: 'yer' }); burn(g, q, q.max * 0.03); } } }
      else if ((g.lvT = (g.lvT ?? L.lav[0]) - dt) <= 0) { g.lvT = L.lav[0]; const l = g.towers.map((t, i) => i).filter(i => g.towers[i] && !g.towers[i].men); if (l.length) { const i = l[Math.floor(rnd(g) * l.length)], [x, y] = L.spots[i]; g.lv = { i, x, y, t: 1.8 }; g.ev.push({ k: 'lavat', x, y, t: 1.8 }); } }
    }
    for (const e of [...g.enemies]) {
      const S = D.enemies[e.type];
      if (e.spawn > 0) { e.spawn = Math.max(0, e.spawn - dt); continue; }
      e.hit = Math.max(0, e.hit - dt); e.slowT -= dt; if (e.buz > 0) e.buz -= dt; if (e.sok > 0) e.sok -= dt; e.held = false; e.rush = false; e.sok2 = 0; const tn = !S.fly && yerde(g, 'tunel', e.d); if (tn !== !!e.tun) { e.tun = tn; g.ev.push({ k: 'tunel', x: e.x, y: e.y, gir: tn }); } if (yerde(g, 'kor', e.d) && !S.fly && !S.patlar && !S.boss) burn(g, e, e.max * 0.014);
      if (e.burnT > 0 && islak(g, e)) e.burnT = 0; if (e.burnT > 0) { e.burnT -= dt; hurt(g, e, e.burn * dt, { pierce: true, quiet: true }); }
      if (e.hp <= 0) continue;
      if (e.kb > 0) { e.d = Math.max(P.start, e.d - e.kb * dt); e.kb -= 700 * dt; const p = at(g.li, e.d); e.x = p.x; e.y = p.y; continue; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (e.gloat > 0) { e.gloat -= dt; continue; }
      if (e.type === 'sifaci' && (e.heal = (e.heal ?? 1.5) - dt) <= 0) {
        e.heal = 2.6; let any = false; for (const q of g.enemies) if (q !== e && q.type !== 'sifaci' && q.hp > 0 && q.hp < q.max && !q.spawn && hyp(q.x - e.x, q.y - e.y) < 75) { q.hp = Math.min(q.max, q.hp + q.max * (D.enemies[q.type].boss ? 0.012 : 0.08)); any = true; }
        if (any) g.ev.push({ k: 'sifa', x: e.x, y: e.y, r: 75, id: e.id });
      }
      if (S.cagir && !e.tun && (e.cagn || 0) < S.cagir[3] && (e.cag = (e.cag ?? 3) - dt) <= 0) { // yerden yenilerini kaldırır
        e.cag = S.cagir[2]; e.cagn = (e.cagn || 0) + 1; e.gloat = S.boss ? 0.8 : 1.1; g.ev.push({ k: 'cagir', x: e.x, y: e.y, id: e.id, type: e.type });
        for (let n = 0; n < S.cagir[1]; n++) { const t = S.cagir[0], y = add(g, t, e.w, Math.max(P.start, Math.min(P.len - 160, e.d + (n - (S.cagir[1] - 1) / 2) * 26 + 16)), D.enemies[t].hp * guc(g, e.w) * (S.boss ? 1 : 0.8), 1); y.spawn = 0.8; }
      }
      if (S.sur && (e.surcd = (e.surcd ?? 6) - dt) <= 0) { e.surcd = S.sur[0]; e.sur = S.sur[1]; g.ev.push({ k: 'surac', x: e.x, y: e.y, id: e.id }); } if (e.sur > 0) e.sur -= dt;
      if (e.type === 'kazici') {
        if (e.dig > 0) { if ((e.dig -= dt) <= 0) { e.dig = 0; e.digCd = 4; g.ev.push({ k: 'cik', x: e.x, y: e.y }); } }
        else if ((e.digCd = (e.digCd || 0) - dt) <= 0 && units.some(u => u.hp > 0 && hyp(e.x - u.x, e.y - u.y) < 44)) { e.dig = 1.7; g.ev.push({ k: 'kaz', x: e.x, y: e.y }); }
      }
      if (e.yar > 0) e.yar -= dt;
      const u = !S.fly && !e.tun && !(e.dig > 0) && !(e.yar > 0) && units.find(u => u.hp > 0 && u.n < (u.cap || 0) && hyp(e.x - u.x, e.y - u.y) < (u.tg === e.id ? 30 : 15) + S.r);
      if (u) {
        if (S.yar && (e.tut = (e.tut || 0) + dt) > S.yar[0]) { // iri düşman yeri sarsıp askerleri yarar
          e.tut = 0; e.yar = S.yar[1]; g.ev.push({ k: 'sars', x: e.x, y: e.y, type: e.type });
          for (const q of units) if (q.hp > 0 && hyp(q.x - e.x, q.y - e.y) < 55) { q.hp -= S.yar[2] * (1 + 0.25 * sertlik(g)); q.hurt = 0.25; q.tg = 0; if (q.hp <= 0) { q.hp = 0; q.dead = q === H ? hd.revive : D.soldier.respawn; g.ev.push({ k: 'fall', x: q.x, y: q.y, hero: q === H }); } }
          continue;
        }
        u.n++; e.held = true; e.dx = u.x - e.x; e.dy = u.y - e.y; e.ac = (e.ac ?? 0.45) - dt;
        if (e.ac <= 0) { // tek tek, hissedilen vuruşlar
          e.ac = S.boss ? 1.7 : 1.1; e.bites = (e.bites || 0) + 1; u.hp -= S.dps * e.ac * (1.15 + 0.15 * sertlik(g)) * (u === H && know(g, 'durus') ? 0.7 : 1); u.hurt = 0.2; g.ev.push({ k: 'bite', x: u.x, y: u.y, id: e.id, type: e.type, hero: u === H });
          if (u.hp <= 0) { u.hp = 0; u.tg = 0; u.dead = u === H ? hd.revive : D.soldier.respawn; e.gloat = 0.9; g.ev.push({ k: 'fall', x: u.x, y: u.y, hero: u === H });
            if (u !== H && syn(g, u.own, 'kisla+top')) { g.ev.push({ k: 'pop', x: u.x, y: u.y }); for (const q of [...g.enemies]) if (!hid(q) && hyp(q.x - u.x, q.y - u.y) < 52) hurt(g, q, 45 * (1 + g.towers[u.own].lvl), { pierce: true, kb: 90, from: u }); } }
        }
        continue;
      }
      e.rush = P.len - e.d < 150 && !S.fly && !S.boss; // fenere yaklaşınca hücuma kalkar
      if (S.dondur && (e.buzcd = (e.buzcd ?? 5) - dt) <= 0) { // en yakın kuleleri dondurur
        e.buzcd = S.dondur[0]; const l = g.towers.map((t, i) => i).filter(i => g.towers[i] && !g.towers[i].men && hyp(L.spots[i][0] - e.x, L.spots[i][1] - e.y) < S.dondur[2]).sort((a, b) => hyp(L.spots[a][0] - e.x, L.spots[a][1] - e.y) - hyp(L.spots[b][0] - e.x, L.spots[b][1] - e.y)).slice(0, 2);
        for (const i of l) g.towers[i].don = S.dondur[1]; if (l.length) g.ev.push({ k: 'dondur', x: e.x, y: e.y, ids: l });
      }
      e.d += S.speed * e.sp * (onIce(g, e.d) ? (S.kay || 1.2) : 1) * (e.rush ? 1.35 : 1) * (es && !S.boss ? 1.35 : 1) * (yerde(g, 'camur', e.d) && !S.fly ? 0.72 : 1) * (islak(g, e) && !S.yuzer ? D.yerler.gel : 1) * (e.burnT > 0 && yerde(g, 'kor', e.d) ? 1.3 : 1) * (!S.davul && davul.some(q => hyp(q.x - e.x, q.y - e.y) < D.enemies[q.type].davul[0]) ? 1.35 : 1) * (e.slowT > 0 ? 1 - e.slow : 1) * dt;
      const p = at(g.li, e.d); if (hyp(p.x - e.x, p.y - e.y) > 0.02) { e.dx = p.x - e.x; e.dy = p.y - e.y; } e.x = p.x; e.y = p.y;
      if (e.d >= P.len) { e.hp = 0; e.leaked = true; g.lives = Math.max(0, g.lives - S.leak); (g.kacan ||= {})[e.type] = (g.kacan[e.type] || 0) + 1; g.ev.push({ k: 'leak', n: S.leak, id: e.id }); if (S.calar && g.gold > 0) { const n = Math.min(g.gold, S.calar); g.gold -= n; g.ev.push({ k: 'cal', n, x: e.x, y: e.y }); } }
    }
    for (const u of units) { u.hurt = Math.max(0, (u.hurt || 0) - dt); if (u.hp > 0 && !u.n && !u.tg) u.hp = Math.min(u.max, u.hp + (u === H ? hd.regen : D.soldier.regen * (syn(g, u.own, 'fener+kisla') ? 4 : 1)) * dt); }

    // Kuleler
    g.towers.forEach((t, i) => {
      if (!t || t.men) return;
      if (t.don > 0) { t.don -= dt; return; } if (t.sus > 0) { t.sus -= dt; return; }
      if ((t.cd -= dt) > 0) return;
      const s = spec(t), T = D.towers[t.type], [x, y] = L.spots[i], R = range(g, t);
      const seen = g.enemies.filter(e => e.hp > 0 && !e.spawn && !e.tun && !(e.sur > 0) && gorur(g, e) && !(e.dig > 0 && !T.ground) && !(T.ground && D.enemies[e.type].fly) && hyp(e.x - x, e.y - y) < R)
        .sort((a, b) => (b.d - (s.slow && b.slowT > 0.3 ? 1e4 : 0)) - (a.d - (s.slow && a.slowT > 0.3 ? 1e4 : 0))); // buz önce yavaşlamamışa bakar
      const e = seen[0]; if (!e) return;
      t.cd = s.rate / (es ? 1.25 : 1) / (t.type === 'okcu' && syn(g, i, 'kisla+okcu') ? 1.25 : 1) / (t.type === 'buyu' && syn(g, i, 'buyu+fener') ? 1.25 : 1) / (flag(g, x, y) ? 1.25 : 1); t.dx = e.x - x; t.dy = e.y - y;
      if (t.type === 'fener') { // ışın aynı düşmanda kaldıkça güçlenir
        const h = seen.find(q => q.id === t.to) || e; t.ramp = t.to === h.id ? Math.min(s.ramp, (t.ramp || 1) + 0.16) : 1; t.to = h.id; t.dx = h.x - x; t.dy = h.y - y;
        const l = [h], o = syn(g, i, 'buz+fener') && seen.find(q => q !== h); if (o) l.push(o);
        l.forEach((q, n) => { hurt(g, q, s.dmg * g.dmgMul * power(g, i) * t.ramp * (n ? 0.6 : 1), { pierce: true, quiet: true, type: 'fener' }); if (s.burn && t.ramp > 3) burn(g, q, s.burn * g.dmgMul); });
        g.ev.push({ k: 'isin', i, k2: t.ramp / s.ramp, ids: l.map(q => q.id), pts: l.map(q => [q.x, q.y, !!D.enemies[q.type].fly]) }); t.shots = (t.shots || 0) + 1; return;
      }
      const fire = e => { const m = hyp(e.x - x, e.y - y); g.shots.push({ id: g.id++, type: t.type, i, x, y, sx: x, sy: y, len: m, to: e.id, tx: e.x, ty: e.y, dmg: s.dmg * g.dmgMul * power(g, i) * (t.type === 'okcu' && syn(g, i, 'fener+okcu') ? 1.25 : 1) * (t.type === 'top' && (t.shots || 0) % 4 === 3 && syn(g, i, 'buyu+top') ? 2 : 1), pow: power(g, i), splash: s.splash, slow: s.slow || (t.type === 'okcu' && syn(g, i, 'buz+okcu') ? 0.25 : undefined),
        pierce: t.type === 'okcu' && syn(g, i, 'buyu+okcu'), shatter: t.type === 'top' && syn(g, i, 'buz+top'), stun: s.stun, ground: T.ground,
        burn: t.type === 'okcu' ? (has(g, 'alevok') || syn(g, i, 'okcu+top') ? 5 + s.dmg * 0.25 : 0) : (s.burn || (t.type === 'top' && syn(g, i, 'fener+top') ? 3 + s.dmg * 0.2 : 0)) * g.dmgMul }); };
      if (t.type === 'buyu') {
        const cast = () => {
          const chain = [e];
          for (let n = 0; n < (s.chain || 0) + (syn(g, i, 'buyu+buz') ? 1 : 0); n++) { const l = chain[chain.length - 1], o = g.enemies.find(o => o.hp > 0 && !hid(o) && !chain.includes(o) && hyp(o.x - l.x, o.y - l.y) < 68); if (!o) break; chain.push(o); }
          g.ev.push({ k: 'bolt', i, ids: chain.map(o => o.id), pts: chain.map(o => [o.x, o.y, !!D.enemies[o.type].fly]), beam: t.branch === 1 });
          chain.forEach((o, n) => hurt(g, o, s.dmg * g.dmgMul * power(g, i) * (n ? 0.65 : 1), { pierce: true, type: 'buyu', from: { x, y } }));
          for (const o of chain) if (o.hp > 0 && !D.enemies[o.type].boss && !((o.sokCd || 0) > g.t)) { o.sokCd = g.t + 2.5; o.sok = 0.6; o.stun = Math.max(o.stun, 0.35); } // çarpılma
        };
        cast(); if (rnd(g) < 0.35 * has(g, 'yanki') && e.hp > 0) cast();
      } else { fire(e); if (t.type === 'okcu' && has(g, 'cift') && seen[1]) fire(seen[1]); g.ev.push({ k: 'shoot', type: t.type, i }); }
      t.shots = (t.shots || 0) + 1;
    });
    for (const s of g.shots) {
      const e = g.enemies.find(o => o.id === s.to && o.hp > 0);
      if (e) { s.tx = e.x; s.ty = e.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, m = hyp(dx, dy), v = (s.type === 'okcu' ? 380 : s.type === 'top' ? 170 : 240) * dt;
      if (m <= v) { s.done = true; impact(g, s, s.tx, s.ty, e); } else { s.x += dx / m * v; s.y += dy / m * v; }
    }
    g.shots = g.shots.filter(s => !s.done);
    g.enemies = g.enemies.filter(e => e.hp > 0);

    if (g.ev.some(e => e.k === 'fall' && e.hero && !e.say && (e.say = true))) iz(g, 'dus');
    if (g.lives <= 0) { g.over = 'lose'; g.stars = 0; return; }
    if (g.cleared < g.wave && !g.queue.some(q => q.w <= g.cleared) && !g.enemies.some(e => e.w <= g.cleared)) {
      g.cleared++;
      if (g.cleared === total(g)) { g.over = 'win'; const r = g.lives / g.maxLives; g.stars = g.geri ? 1 : r >= 0.85 ? 3 : r >= 0.45 ? 2 : 1; }
      else {
        g.next = 12; if (g.cleared % (deg(g, 'deste') ? 1 : D.offerEvery) === 0) g.offer = deal(g);
        if (g.mod && g.mod.w != null && g.mod.w < g.cleared) prize(g);
        if (g.cleared % D.gateEvery === D.gateEvery - 1) { const ids = Object.keys(D.gates), one = l => l[Math.floor(rnd(g) * l.length)]; g.gate = [one(ids.filter(k => !D.gates[k].danger)), one(ids.filter(k => D.gates[k].danger))]; }
        if (g.offer || g.gate) { g.next = null; g.ev.push({ k: 'offer' }); }
      }
    }
  }
  return { path, at, total, create, spec, specAt, range, zone, good, power, options, refund, canCall, callWave, build, upgrade, sell, moveHero, meteor, isik, kasirga, pick, step, wave, choose, would, syn, muster, learn, night, dark, lights, lit, yerde, esinti, gorur, guc, hayat, canR, canli, kurtlar, nabiz, guclu, nisan, puan };
})();
if (typeof module !== 'undefined') module.exports = Engine;
