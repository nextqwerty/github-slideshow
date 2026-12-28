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

  function create(li, up = {}, seed = 1) {
    const L = D.levels[li], h = D.hero, k = 1 + 0.12 * (up.talim || 0), lives = L.lives + 2 * (up.sur || 0);
    const hp = h.hp * k, e = L.path[L.path.length - 1], x = e[0] - 42, y = e[1] + 18;
    return { v: 5, li, t: 0, gold: L.gold + 15 * (up.hazine || 0), lives, maxLives: lives, wave: 0, cleared: 0, next: null, over: null, rs: seed >>> 0,
      dmgMul: 1 + 0.06 * (up.celik || 0), queue: [], enemies: [], shots: [], pend: [], ev: [], id: 1, kills: 0, combo: 0, comboT: 0, best: 0,
      cards: {}, offer: null, gate: null, mod: null, links: [], towers: L.spots.map(() => null), cd: { kasirga: 0, meteor: 0, isik: 0 },
      hero: { x, y, ...(p => ({ tx: p.x, ty: p.y, go: true }))(at(li, path(li).len * 0.5)), hp, max: hp, dmg: h.dmg * k, cd: 0, dead: 0, dx: 0, dy: 1, lvl: 1, xp: 0, n: 0 } };
  }

  const specs = {};
  function specAt(type, lvl, branch) { // rütbesine göre kulenin sayıları
    const T = D.towers[type]; if (lvl < 2) return T.levels[lvl]; const B = T.branches[branch]; if (lvl === 2) return B;
    return specs[type + lvl + branch] ||= (r => ({ ...B, cost: Math.round(B.cost * r.cost / 5) * 5, dmg: Math.round(B.dmg * r.dmg), rate: B.rate * r.rate, range: B.range * (type === 'kisla' ? 1 : r.range),
      ...(B.hp && { hp: Math.round(B.hp * r.hp), n: B.n + (lvl === 4 ? 1 : 0) }), ...(B.splash && { splash: B.splash * r.area }), ...(B.burn && { burn: Math.round(B.burn * r.dmg) }), ...(B.slow && { slow: Math.min(0.8, B.slow * r.area) }), ...(B.chain && { chain: B.chain + (lvl === 4 ? 1 : 0) }) }))(D.ranks[lvl]);
  }
  const spec = t => specAt(t.type, t.lvl, t.branch);
  const range = (g, t) => spec(t).range * (t.type === 'kisla' ? 1 : 1 + 0.12 * has(g, 'menzil'));
  const zone = (g, i) => D.zones[D.levels[g.li].spots[i][2]];
  const good = (g, i, type) => zone(g, i).iyi.includes(type);
  const power = (g, i) => g.towers[i] && good(g, i, g.towers[i].type) ? 1.3 : 1;
  const canCall = g => !g.over && !g.offer && !g.gate && !g.queue.length && g.wave < D.levels[g.li].waves.length;

  // Sıradaki dalganın içeriği, seçilen kapının etkisiyle
  function wave(g) {
    const m = g.mod && g.mod.w == null ? D.gates[g.mod.id] : {}, L = D.levels[g.li].waves[g.wave]; if (!L) return null;
    return { hp: m.hp || 1, speed: m.speed || 1, list: [...L.map(([t, n, ...r]) => [t, t === 'boss' ? n : Math.round(n * (m.count || 1)), ...r]), ...(m.extra ? [m.extra] : [])] };
  }
  function choose(g, i) {
    const id = g.gate && g.gate[i], c = D.gates[id]; if (!c) return false;
    g.gate = null; g.next = 12; g.mod = { id, w: null }; if (c.gold) g.gold += c.gold; if (c.lives) g.lives += c.lives;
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
  }

  function callWave(g) {
    if (!canCall(g)) return false;
    const early = g.wave > g.cleared ? 25 : g.next ? Math.ceil(g.next) : 0;
    if (early) { g.gold += early; g.ev.push({ k: 'bonus', n: early }); }
    const V = wave(g); if (g.mod && g.mod.w == null) g.mod.w = g.wave;
    for (const [type, n, gap, delay, from] of V.list)
      for (let i = 0; i < n; i++) g.queue.push({ type, hp: V.hp, sp: V.speed, at: g.t + delay + i * gap, from: from ? from + (i % 5) * 0.012 : 0, w: g.wave });
    g.queue.sort((a, b) => a.at - b.at);
    g.wave++; g.next = null; g.ev.push({ k: 'wave', n: g.wave, last: g.wave === D.levels[g.li].waves.length });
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
    g.gold -= c; g.towers[i] = { type, lvl: 0, branch: null, cd: 0, spent: c, dx: 0, dy: 1 };
    if (type === 'kisla') muster(g, i);
    g.ev.push({ k: 'build', i }); relink(g, i); return true;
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
  function promote(g, i, o) { const t = g.towers[i]; t.lvl = o.lvl; t.branch = o.branch; if (t.type === 'kisla') muster(g, i); g.ev.push({ k: 'build', i, up: true }); }
  const refund = t => Math.floor(t.spent * 0.7);
  function sell(g, i) { const t = g.towers[i]; if (!t) return; g.gold += refund(t); g.towers[i] = null; relink(g, i); g.ev.push({ k: 'sell', i }); }
  function moveHero(g, x, y) { if (g.hero.dead) return false; g.hero.tx = Math.max(8, Math.min(D.W - 8, x)); g.hero.ty = Math.max(16, Math.min(D.H - 30, y)); g.hero.go = true; g.hero.tg = 0; g.hero.w = 0; return true; }

  // Yetenekler
  const cool = (g, k) => { g.cd[k] = D.skills[k].cd * Math.pow(0.7, has(g, 'zaman')); };
  function meteor(g, x, y) {
    if (g.cd.meteor > 0 || g.over) return false;
    cool(g, 'meteor'); const s = D.skills.meteor;
    const drop = (dx, dy, t, m) => { g.pend.push({ t, x: x + dx, y: y + dy, m }); g.ev.push({ k: 'meteor', x: x + dx, y: y + dy, t }); };
    drop(0, 0, s.fall, 1);
    if (has(g, 'yagmur')) { drop(-46, 18, s.fall + 0.25, 0.7); drop(40, -26, s.fall + 0.45, 0.7); }
    return true;
  }
  function isik(g) {
    if (g.cd.isik > 0 || g.over) return false;
    cool(g, 'isik');
    for (const e of g.enemies) e.stun = Math.max(e.stun, e.type === 'boss' ? 1.2 : D.skills.isik.stun);
    g.ev.push({ k: 'isik' }); return true;
  }
  function kasirga(g) {
    const H = g.hero, s = D.skills.kasirga; if (g.cd.kasirga > 0 || g.over || H.dead) return false;
    cool(g, 'kasirga'); H.spin = 0.7;
    for (const e of g.enemies) if (!hid(e) && hyp(e.x - H.x, e.y - H.y) < s.radius) { hurt(g, e, heroDmg(g) * s.mul, { hero: true, kb: 150, from: H }); e.stun = Math.max(e.stun, 0.5); }
    g.ev.push({ k: 'kasirga', x: H.x, y: H.y, r: s.radius }); return true;
  }
  const hid = e => e.spawn > 0 || e.dig > 0; // toprak altındaki hedef alınamaz
  const heroDmg = g => g.hero.dmg * (1 + 0.15 * (g.hero.lvl - 1)) * (1 + 0.4 * has(g, 'kahr1'));

  // o: {pierce, type, hero, quiet, chain}
  function hurt(g, e, dmg, o = {}) {
    if (e.hp <= 0) return;
    const S = D.enemies[e.type], up = { okcu: 'ok1', top: 'top1', buyu: 'buyu1' }[o.type];
    if (up) dmg *= 1 + 0.3 * has(g, up);
    if (e.slowT > 0 || e.stun > 0) dmg *= 1 + 0.35 * has(g, 'kiril');
    if (e.type === 'kalkan' && o.type === 'okcu' && !o.pierce) { dmg *= 0.2; g.ev.push({ k: 'sek', x: e.x, y: e.y }); }
    if (o.shatter && (e.slowT > 0 || e.stun > 0)) dmg *= 1.6;
    const crit = (o.type || o.hero) && rnd(g) < 0.05 + 0.12 * has(g, 'kritik'); if (crit) dmg *= 2.2;
    const real = Math.max(dmg * 0.3, dmg - (o.pierce ? 0 : S.armor));
    if (o.from) { e.hx = e.x - o.from.x; e.hy = e.y - o.from.y; } if (o.kb && e.type !== 'boss') e.kb = Math.max(e.kb || 0, o.kb * (e.type === 'zirhli' ? 0.5 : e.type === 'dev' ? 0.2 : 1));
    e.hp -= real; if (!o.quiet) { e.hit = 0.12; g.ev.push({ k: 'dmg', x: e.x, y: e.y, n: Math.round(real), crit, id: e.id }); }
    if (e.hp > 0) return;
    let v = Math.round(S.gold * (1 + 0.3 * has(g, 'ganimet')));
    g.kills++; g.combo = g.comboT > 0 ? g.combo + 1 : 1; g.comboT = 1.3; g.best = Math.max(g.best, g.combo);
    if (g.combo % 5 === 0) { g.gold += g.combo; g.ev.push({ k: 'combo', n: g.combo }); }
    g.gold += v; g.ev.push({ k: 'die', x: e.x, y: e.y, n: v, type: e.type, id: e.id, hx: e.hx || 0, hy: e.hy || 0, big: !!(o.kb || crit || o.splash) });
    if (e.type === 'bolunen') for (const q of [-1, 1]) { const y = add(g, 'yavru', e.w, Math.max(0, e.d + q * 9), e.max * 0.33, 1); y.spawn = 0.3; }
    const H = g.hero; H.xp += S.gold / 6;
    while (H.lvl <= D.hero.xp.length && H.xp >= D.hero.xp[H.lvl - 1]) { H.lvl++; H.max *= 1.15; H.hp = H.max; g.ev.push({ k: 'level', n: H.lvl, x: H.x, y: H.y }); }
    if (has(g, 'patla') && !o.chain) {
      g.ev.push({ k: 'pop', x: e.x, y: e.y });
      for (const q of g.enemies) if (q !== e && !hid(q) && hyp(q.x - e.x, q.y - e.y) < 42) hurt(g, q, Math.min(120, e.max * 0.25) * has(g, 'patla'), { pierce: true, chain: true });
    }
  }
  function impact(g, s, x, y, e) {
    const list = s.splash ? g.enemies.filter(o => !o.spawn && hyp(o.x - x, o.y - y) < s.splash && !(s.ground && D.enemies[o.type].fly)) : e ? [e] : [];
    for (const o of list) {
      hurt(g, o, s.dmg, { ...s, kb: s.ground ? 110 : 0, from: s.ground ? { x, y: y + 1 } : { x: s.sx, y: s.sy } });
      if (s.slow) { const v = o.type === 'boss' ? s.slow * 0.5 : s.slow; if (o.slowT <= 0 || v >= o.slow) o.slow = v; o.slowT = 1.6 * (s.pow || 1); }
      if (s.stun && o.type !== 'boss') o.stun = Math.max(o.stun, s.stun);
      if (s.burn) { o.burn = s.burn; o.burnT = 3; }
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
    for (const q of big ? g.enemies.filter(q => !hid(q) && hyp(q.x - u.x, q.y - u.y) < 46) : [e]) hurt(g, q, dmg * (big ? 1.5 : 1), { ...o, from: u, kb: big ? 120 : o.hero ? 45 : 25 });
    if (o.frost && e.hp > 0) { if (e.slowT <= 0) e.slow = 0.35; e.slowT = Math.max(e.slowT, 1.5); }
    g.ev.push({ k: 'slash', x: e.x, y: e.y, ux: u.x, uy: u.y, hero: o.hero, big });
  }
  function walk(u, tx, ty, v, dt) {
    const dx = tx - u.x, dy = ty - u.y, m = hyp(dx, dy); if (m < 2) return u.moving = false;
    const s = Math.min(m, v * dt); u.x += dx / m * s; u.y += dy / m * s; u.dx = dx; u.dy = dy; return u.moving = true;
  }

  function add(g, type, w, d, hp, sp) {
    const id = g.id++, e = { id, type, w, hp, max: hp, d, ...at(g.li, d), slow: 0, slowT: 0, stun: 0, burn: 0, burnT: 0, hit: 0, off: (id % 2 ? 7 : -7) + (id * 7 % 5) - 2, dx: 0, dy: 1, held: false, sp: (0.92 + (id * 13 % 9) * 0.02) * sp, spawn: type === 'boss' ? 2 : D.enemies[type].fly ? 0.5 : 1.0 };
    g.enemies.push(e); return e;
  }

  function step(g, dt) {
    if (g.over || g.offer || g.gate) return;
    const L = D.levels[g.li], P = path(g.li), H = g.hero, hd = D.hero;
    g.t += dt; g.comboT -= dt; if (g.comboT <= 0) g.combo = 0;
    for (const k in g.cd) g.cd[k] = Math.max(0, g.cd[k] - dt);
    if (g.next != null && (g.next -= dt) <= 0) { g.next = 0; callWave(g); }
    while (g.queue.length && g.queue[0].at <= g.t) {
      const { type, from, w, hp, sp } = g.queue.shift(); add(g, type, w, from ? from * P.len : P.start, D.enemies[type].hp * L.hpMul * (1 + L.grow * w) * (hp || 1), sp || 1);
      g.ev.push({ k: type === 'boss' ? 'boss' : 'spawn', x: g.enemies[g.enemies.length - 1].x, y: g.enemies[g.enemies.length - 1].y, mid: !!from });
    }
    for (const p of g.pend) if ((p.t -= dt) <= 0) {
      const s = D.skills.meteor;
      for (const e of g.enemies) if (!e.spawn && hyp(e.x - p.x, e.y - p.y) < s.radius) hurt(g, e, s.dmg * p.m * (1 + 0.12 * g.wave), { pierce: true });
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
      else { const e = brain(g, H, H.tx, H.ty, hd, true); H.cap = 2; if (e) { if (chase(H, e, hd.reach, hd.speed * 1.5, 2) && H.cd <= 0 && !H.spin) { swing(g, H, e, heroDmg(g), hd.rate, { hero: true }); if (has(g, 'vampir')) H.hp = Math.min(H.max, H.hp + 9); } } else { // nöbet noktasının çevresinde, yol boyunca devriye
        if ((H.w = (H.w || 0) - dt) <= 0) { H.w = 1.4 + rnd(g) * 2; let b = 0, m = 1e9; for (let d = 0; d < P.len; d += 12) { const p = at(g.li, d), q = hyp(p.x - H.tx, p.y - H.ty); if (q < m) { m = q; b = d; } } const p = m < 60 ? at(g.li, Math.max(0, Math.min(P.len - 20, b + rnd(g) * 110 - 55))) : { x: H.tx + rnd(g) * 50 - 25, y: H.ty + rnd(g) * 40 - 20 }; H.wx = p.x; H.wy = p.y; }
        walk(H, H.wx, H.wy, hd.speed * 0.55, dt); } }
    }
    const men = [];
    g.towers.forEach((t, i) => t && t.men && t.men.forEach((m, n) => {
      m.moving = false;
      if (m.dead > 0) { if ((m.dead -= dt * (syn(g, i, 'buyu+kisla') ? 2 : 1)) <= 0) { m.dead = 0; m.hp = m.max; m.tg = 0; m.x = L.spots[i][0]; m.y = L.spots[i][1] + 12; } return; }
      m.cd -= dt; m.cap = 1; m.n = 0; m.own = i; units.push(m); men.push(m); const e = brain(g, m, m.hx, m.hy, D.soldier, false), s = spec(t);
      if (e) { if (chase(m, e, 17, D.soldier.speed * 1.5, n) && m.cd <= 0) swing(g, m, e, s.dmg * g.dmgMul * (1 + 0.5 * has(g, 'asker1')), s.rate, { frost: syn(g, i, 'buz+kisla') }); return; }
      if ((m.w -= dt) <= 0) { m.w = 1.3 + rnd(g) * 1.7; m.sd = -(m.sd || 1); const p = at(g.li, m.d + m.sd * (12 + rnd(g) * 14)); m.wx = p.x + rnd(g) * 16 - 8; m.wy = p.y + rnd(g) * 16 - 8; }
      walk(m, m.wx ?? m.hx, m.wy ?? m.hy, D.soldier.speed * 0.5, dt);
    }));

    // Düşmanlar
    for (const e of g.enemies) {
      const S = D.enemies[e.type];
      if (e.spawn > 0) { e.spawn = Math.max(0, e.spawn - dt); continue; }
      e.hit = Math.max(0, e.hit - dt); e.slowT -= dt; e.held = false; e.rush = false;
      if (e.burnT > 0) { e.burnT -= dt; hurt(g, e, e.burn * dt, { pierce: true, quiet: true }); }
      if (e.hp <= 0) continue;
      if (e.kb > 0) { e.d = Math.max(P.start, e.d - e.kb * dt); e.kb -= 700 * dt; const p = at(g.li, e.d); e.x = p.x; e.y = p.y; continue; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (e.gloat > 0) { e.gloat -= dt; continue; }
      if (e.type === 'sifaci' && (e.heal = (e.heal ?? 1.5) - dt) <= 0) {
        e.heal = 2.6; let any = false; for (const q of g.enemies) if (q !== e && q.hp > 0 && q.hp < q.max && !q.spawn && hyp(q.x - e.x, q.y - e.y) < 75) { q.hp = Math.min(q.max, q.hp + q.max * (q.type === 'boss' ? 0.012 : 0.08)); any = true; }
        if (any) g.ev.push({ k: 'sifa', x: e.x, y: e.y, r: 75, id: e.id });
      }
      if (e.type === 'kazici') {
        if (e.dig > 0) { if ((e.dig -= dt) <= 0) { e.dig = 0; e.digCd = 4; g.ev.push({ k: 'cik', x: e.x, y: e.y }); } }
        else if ((e.digCd = (e.digCd || 0) - dt) <= 0 && units.some(u => u.hp > 0 && hyp(e.x - u.x, e.y - u.y) < 44)) { e.dig = 1.7; g.ev.push({ k: 'kaz', x: e.x, y: e.y }); }
      }
      if (e.yar > 0) e.yar -= dt;
      const u = !S.fly && !(e.dig > 0) && !(e.yar > 0) && units.find(u => u.hp > 0 && u.n < (u.cap || 0) && hyp(e.x - u.x, e.y - u.y) < (u.tg === e.id ? 30 : 15) + S.r);
      if (u) {
        if (S.yar && (e.tut = (e.tut || 0) + dt) > S.yar[0]) { // iri düşman yeri sarsıp askerleri yarar
          e.tut = 0; e.yar = S.yar[1]; g.ev.push({ k: 'sars', x: e.x, y: e.y, type: e.type });
          for (const q of units) if (q.hp > 0 && hyp(q.x - e.x, q.y - e.y) < 55) { q.hp -= S.yar[2] * (1 + 0.25 * g.li); q.hurt = 0.25; q.tg = 0; if (q.hp <= 0) { q.hp = 0; q.dead = q === H ? hd.revive : D.soldier.respawn; g.ev.push({ k: 'fall', x: q.x, y: q.y, hero: q === H }); } }
          continue;
        }
        u.n++; e.held = true; e.dx = u.x - e.x; e.dy = u.y - e.y; e.ac = (e.ac ?? 0.45) - dt;
        if (e.ac <= 0) { // tek tek, hissedilen vuruşlar
          e.ac = e.type === 'boss' ? 1.7 : 1.1; e.bites = (e.bites || 0) + 1; u.hp -= S.dps * e.ac * (1.15 + 0.15 * g.li); u.hurt = 0.2; g.ev.push({ k: 'bite', x: u.x, y: u.y, id: e.id, type: e.type, hero: u === H });
          if (u.hp <= 0) { u.hp = 0; u.tg = 0; u.dead = u === H ? hd.revive : D.soldier.respawn; e.gloat = 0.9; g.ev.push({ k: 'fall', x: u.x, y: u.y, hero: u === H });
            if (u !== H && syn(g, u.own, 'kisla+top')) { g.ev.push({ k: 'pop', x: u.x, y: u.y }); for (const q of [...g.enemies]) if (!hid(q) && hyp(q.x - u.x, q.y - u.y) < 52) hurt(g, q, 45 * (1 + g.towers[u.own].lvl), { pierce: true, kb: 90, from: u }); } }
        }
        continue;
      }
      e.rush = P.len - e.d < 150 && !S.fly && e.type !== 'boss'; // fenere yaklaşınca hücuma kalkar
      e.d += S.speed * e.sp * (e.rush ? 1.35 : 1) * (e.slowT > 0 ? 1 - e.slow : 1) * dt;
      const p = at(g.li, e.d); if (hyp(p.x - e.x, p.y - e.y) > 0.02) { e.dx = p.x - e.x; e.dy = p.y - e.y; } e.x = p.x; e.y = p.y;
      if (e.d >= P.len) { e.hp = 0; e.leaked = true; g.lives = Math.max(0, g.lives - S.leak); g.ev.push({ k: 'leak', n: S.leak, id: e.id }); }
    }
    for (const u of units) { u.hurt = Math.max(0, (u.hurt || 0) - dt); if (u.hp > 0 && !u.n && !u.tg) u.hp = Math.min(u.max, u.hp + (u === H ? hd.regen : D.soldier.regen) * dt); }

    // Kuleler
    g.towers.forEach((t, i) => {
      if (!t || t.men) return;
      if ((t.cd -= dt) > 0) return;
      const s = spec(t), T = D.towers[t.type], [x, y] = L.spots[i], R = range(g, t);
      const seen = g.enemies.filter(e => e.hp > 0 && !e.spawn && !(e.dig > 0 && !T.ground) && !(T.ground && D.enemies[e.type].fly) && hyp(e.x - x, e.y - y) < R)
        .sort((a, b) => (b.d - (s.slow && b.slowT > 0.3 ? 1e4 : 0)) - (a.d - (s.slow && a.slowT > 0.3 ? 1e4 : 0))); // buz önce yavaşlamamışa bakar
      const e = seen[0]; if (!e) return;
      t.cd = s.rate / (t.type === 'okcu' && syn(g, i, 'kisla+okcu') ? 1.25 : 1); t.dx = e.x - x; t.dy = e.y - y;
      const fire = e => { const m = hyp(e.x - x, e.y - y); g.shots.push({ id: g.id++, type: t.type, i, x, y, sx: x, sy: y, len: m, to: e.id, tx: e.x, ty: e.y, dmg: s.dmg * g.dmgMul * power(g, i) * (t.type === 'top' && (t.shots || 0) % 4 === 3 && syn(g, i, 'buyu+top') ? 2 : 1), pow: power(g, i), splash: s.splash, slow: s.slow || (t.type === 'okcu' && syn(g, i, 'buz+okcu') ? 0.25 : undefined),
        pierce: t.type === 'okcu' && syn(g, i, 'buyu+okcu'), shatter: t.type === 'top' && syn(g, i, 'buz+top'), stun: s.stun, ground: T.ground,
        burn: t.type === 'okcu' ? (has(g, 'alevok') || syn(g, i, 'okcu+top') ? 5 + s.dmg * 0.25 : 0) : s.burn && s.burn * g.dmgMul }); };
      if (t.type === 'buyu') {
        const cast = () => {
          const chain = [e];
          for (let n = 0; n < (s.chain || 0) + (syn(g, i, 'buyu+buz') ? 1 : 0); n++) { const l = chain[chain.length - 1], o = g.enemies.find(o => o.hp > 0 && !hid(o) && !chain.includes(o) && hyp(o.x - l.x, o.y - l.y) < 68); if (!o) break; chain.push(o); }
          g.ev.push({ k: 'bolt', i, ids: chain.map(o => o.id), pts: chain.map(o => [o.x, o.y, !!D.enemies[o.type].fly]), beam: t.branch === 1 });
          chain.forEach((o, n) => hurt(g, o, s.dmg * g.dmgMul * power(g, i) * (n ? 0.65 : 1), { pierce: true, type: 'buyu', from: { x, y } }));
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

    if (g.lives <= 0) { g.over = 'lose'; g.stars = 0; return; }
    if (g.cleared < g.wave && !g.queue.some(q => q.w <= g.cleared) && !g.enemies.some(e => e.w <= g.cleared)) {
      g.cleared++;
      if (g.cleared === L.waves.length) { g.over = 'win'; const r = g.lives / g.maxLives; g.stars = r >= 0.85 ? 3 : r >= 0.45 ? 2 : 1; }
      else {
        g.next = 12; if (g.cleared % D.offerEvery === 0) g.offer = deal(g);
        if (g.mod && g.mod.w != null && g.mod.w < g.cleared) prize(g);
        if (g.cleared % D.gateEvery === D.gateEvery - 1) { const ids = Object.keys(D.gates), one = l => l[Math.floor(rnd(g) * l.length)]; g.gate = [one(ids.filter(k => !D.gates[k].danger)), one(ids.filter(k => D.gates[k].danger))]; }
        if (g.offer || g.gate) { g.next = null; g.ev.push({ k: 'offer' }); }
      }
    }
  }
  return { path, at, create, spec, specAt, range, zone, good, power, options, refund, canCall, callWave, build, upgrade, sell, moveHero, meteor, isik, kasirga, pick, step, wave, choose, would, syn, muster };
})();
if (typeof module !== 'undefined') module.exports = Engine;
