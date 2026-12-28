// Oyun kuralları. Ekrana dokunmaz; durum (g) düz JSON'dur, kaydedilip geri yüklenebilir.
// Olanlar g.ev dizisine yazılır, sahne ve ses oradan okur.
const Engine = (() => {
  const D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const paths = {}, hyp = Math.hypot;

  function path(li) {
    if (paths[li]) return paths[li];
    const p = D.levels[li].path, pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let k = 0; k < 16; k++) {
        const t = k / 16, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        pts.push({ x: f(0), y: f(1) });
      }
    }
    const e = p[p.length - 1]; pts.push({ x: e[0], y: e[1] });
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
    return { li, t: 0, gold: L.gold + 15 * (up.hazine || 0), lives, maxLives: lives, wave: 0, cleared: 0, next: null, over: null, rs: seed >>> 0,
      dmgMul: 1 + 0.06 * (up.celik || 0), queue: [], enemies: [], shots: [], pend: [], ev: [], id: 1, kills: 0, combo: 0, comboT: 0, best: 0,
      cards: {}, offer: null, towers: L.spots.map(() => null), cd: { kasirga: 0, meteor: 0, isik: 0 },
      hero: { x, y, tx: x, ty: y, hp, max: hp, dmg: h.dmg * k, cd: 0, dead: 0, dx: 0, dy: 1, lvl: 1, xp: 0, n: 0 } };
  }

  const spec = t => t.branch != null ? D.towers[t.type].branches[t.branch] : D.towers[t.type].levels[t.lvl];
  const range = (g, t) => spec(t).range * (t.type === 'kisla' ? 1 : 1 + 0.12 * has(g, 'menzil'));
  const canCall = g => !g.over && !g.offer && !g.queue.length && g.wave < D.levels[g.li].waves.length;

  function callWave(g) {
    if (!canCall(g)) return false;
    const early = g.wave > g.cleared ? 25 : g.next ? Math.ceil(g.next) : 0;
    if (early) { g.gold += early; g.ev.push({ k: 'bonus', n: early }); }
    for (const [type, n, gap, delay, from] of D.levels[g.li].waves[g.wave])
      for (let i = 0; i < n; i++) g.queue.push({ type, at: g.t + delay + i * gap, from: from ? from + (i % 5) * 0.012 : 0, w: g.wave });
    g.queue.sort((a, b) => a.at - b.at);
    g.wave++; g.next = null; g.ev.push({ k: 'wave', n: g.wave, last: g.wave === D.levels[g.li].waves.length });
    return true;
  }

  // Kışla askerleri
  function muster(g, i) {
    const t = g.towers[i], s = spec(t), [sx, sy] = D.levels[g.li].spots[i], { pts } = path(g.li);
    const c = pts.reduce((a, b) => hyp(b.x - sx, b.y - sy) < hyp(a.x - sx, a.y - sy) ? b : a), k = 1 + 0.5 * has(g, 'asker1');
    t.men = Array.from({ length: s.n }, (_, n) => {
      const p = at(g.li, c.d + (n - (s.n - 1) / 2) * 19), o = t.men && t.men[n];
      return { hx: p.x, hy: p.y, x: o ? o.x : sx, y: o ? o.y : sy + 12, hp: s.hp * k, max: s.hp * k, dead: 0, cd: 0, n: 0, dx: 0, dy: -1 };
    });
  }
  function build(g, i, type) {
    const c = D.towers[type].levels[0].cost;
    if (g.towers[i] || g.gold < c) return false;
    g.gold -= c; g.towers[i] = { type, lvl: 0, branch: null, cd: 0, spent: c, dx: 0, dy: 1 };
    if (type === 'kisla') muster(g, i);
    g.ev.push({ k: 'build', i }); return true;
  }
  function options(t) {
    if (t.branch != null) return [];
    return t.lvl === 0 ? [{ ...D.towers[t.type].levels[1], name: 'Seviye 2', info: t.type === 'kisla' ? 'Daha güçlü askerler' : 'Daha çok hasar ve menzil' }] : D.towers[t.type].branches;
  }
  function upgrade(g, i, n = 0) {
    const t = g.towers[i], o = t && options(t)[n];
    if (!o || g.gold < o.cost) return false;
    g.gold -= o.cost; t.spent += o.cost;
    if (t.lvl === 0) t.lvl = 1; else { t.lvl = 2; t.branch = n; }
    if (t.type === 'kisla') muster(g, i);
    g.ev.push({ k: 'build', i, up: true }); return true;
  }
  const refund = t => Math.floor(t.spent * 0.7);
  function sell(g, i) { const t = g.towers[i]; if (!t) return; g.gold += refund(t); g.towers[i] = null; g.ev.push({ k: 'sell', i }); }
  function moveHero(g, x, y) { if (g.hero.dead) return false; g.hero.tx = Math.max(8, Math.min(D.W - 8, x)); g.hero.ty = Math.max(16, Math.min(D.H - 30, y)); return true; }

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
    for (const e of g.enemies) if (!e.spawn && hyp(e.x - H.x, e.y - H.y) < s.radius) { hurt(g, e, heroDmg(g) * s.mul, { hero: true }); e.stun = Math.max(e.stun, 0.5); }
    g.ev.push({ k: 'kasirga', x: H.x, y: H.y, r: s.radius }); return true;
  }
  const heroDmg = g => g.hero.dmg * (1 + 0.15 * (g.hero.lvl - 1)) * (1 + 0.4 * has(g, 'kahr1'));

  // o: {pierce, type, hero, quiet, chain}
  function hurt(g, e, dmg, o = {}) {
    if (e.hp <= 0) return;
    const S = D.enemies[e.type], up = { okcu: 'ok1', top: 'top1', buyu: 'buyu1' }[o.type];
    if (up) dmg *= 1 + 0.3 * has(g, up);
    if (e.slowT > 0 || e.stun > 0) dmg *= 1 + 0.35 * has(g, 'kiril');
    const crit = (o.type || o.hero) && rnd(g) < 0.05 + 0.12 * has(g, 'kritik'); if (crit) dmg *= 2.2;
    const real = Math.max(dmg * 0.3, dmg - (o.pierce ? 0 : S.armor));
    e.hp -= real; if (!o.quiet) { e.hit = 0.12; g.ev.push({ k: 'dmg', x: e.x, y: e.y, n: Math.round(real), crit, id: e.id }); }
    if (e.hp > 0) return;
    let v = Math.round(S.gold * (1 + 0.3 * has(g, 'ganimet')));
    g.kills++; g.combo = g.comboT > 0 ? g.combo + 1 : 1; g.comboT = 1.3; g.best = Math.max(g.best, g.combo);
    if (g.combo % 5 === 0) { g.gold += g.combo; g.ev.push({ k: 'combo', n: g.combo }); }
    g.gold += v; g.ev.push({ k: 'die', x: e.x, y: e.y, n: v, type: e.type, id: e.id });
    const H = g.hero; H.xp += S.gold / 6;
    while (H.lvl <= D.hero.xp.length && H.xp >= D.hero.xp[H.lvl - 1]) { H.lvl++; H.max *= 1.15; H.hp = H.max; g.ev.push({ k: 'level', n: H.lvl, x: H.x, y: H.y }); }
    if (has(g, 'patla') && !o.chain) {
      g.ev.push({ k: 'pop', x: e.x, y: e.y });
      for (const q of g.enemies) if (q !== e && !q.spawn && hyp(q.x - e.x, q.y - e.y) < 42) hurt(g, q, Math.min(120, e.max * 0.25) * has(g, 'patla'), { pierce: true, chain: true });
    }
  }
  function impact(g, s, x, y, e) {
    const list = s.splash ? g.enemies.filter(o => !o.spawn && hyp(o.x - x, o.y - y) < s.splash && !(s.ground && D.enemies[o.type].fly)) : e ? [e] : [];
    for (const o of list) {
      hurt(g, o, s.dmg, s);
      if (s.slow) { const v = o.type === 'boss' ? s.slow * 0.5 : s.slow; if (o.slowT <= 0 || v >= o.slow) o.slow = v; o.slowT = 1.6; }
      if (s.stun && o.type !== 'boss') o.stun = Math.max(o.stun, s.stun);
      if (s.burn) { o.burn = s.burn; o.burnT = 3; }
    }
    g.ev.push({ k: 'hit', x, y, type: s.type, r: s.splash || 0, burn: !!s.burn });
  }

  // Kartlar
  function deal(g) {
    const own = new Set(g.towers.filter(Boolean).map(t => t.type)), out = [];
    let pool = Object.entries(D.cards).filter(([id, c]) => has(g, id) < c.max && (!c.need || c.need.every(n => own.has(n))) && !(id === 'can' && g.lives > g.maxLives - 2)).map(([id, c]) => [id, c.epic ? 1.1 : 1.4]);
    while (out.length < 3 && pool.length) {
      let r = rnd(g) * pool.reduce((a, b) => a + b[1], 0), i = 0;
      while (i < pool.length - 1 && (r -= pool[i][1]) > 0) i++;
      out.push(pool[i][0]); pool.splice(i, 1);
    }
    return out;
  }
  function pick(g, i) {
    const id = g.offer && g.offer[i]; if (!id) return false;
    g.cards[id] = has(g, id) + 1; g.offer = null; g.next = 12;
    if (id === 'altin') g.gold += 90;
    if (id === 'can') g.lives += 4;
    if (id === 'asker1') g.towers.forEach((t, n) => t && t.type === 'kisla' && muster(g, n));
    g.ev.push({ k: 'card', id }); return true;
  }

  function fight(g, u, dmg, reach, rate, dt, o) { // birim en öndeki yakın düşmana vurur
    u.cd -= dt; if (u.cd > 0) return;
    const e = g.enemies.filter(q => q.hp > 0 && !q.spawn && (!D.enemies[q.type].fly || o.hero) && hyp(q.x - u.x, q.y - u.y) < reach + D.enemies[q.type].r).sort((a, b) => b.held - a.held || b.d - a.d)[0];
    if (!e) return; u.cd = rate; u.dx = e.x - u.x; u.dy = e.y - u.y; u.hits = (u.hits || 0) + 1; hurt(g, e, dmg, o); g.ev.push({ k: 'slash', x: e.x, y: e.y, hero: o.hero }); return e;
  }
  function walk(u, tx, ty, v, dt) {
    const dx = tx - u.x, dy = ty - u.y, m = hyp(dx, dy); if (m < 2) return u.moving = false;
    const s = Math.min(m, v * dt); u.x += dx / m * s; u.y += dy / m * s; u.dx = dx; u.dy = dy; return u.moving = true;
  }

  function step(g, dt) {
    if (g.over || g.offer) return;
    const L = D.levels[g.li], P = path(g.li), H = g.hero, hd = D.hero;
    g.t += dt; g.comboT -= dt; if (g.comboT <= 0) g.combo = 0;
    for (const k in g.cd) g.cd[k] = Math.max(0, g.cd[k] - dt);
    if (g.next != null && (g.next -= dt) <= 0) { g.next = 0; callWave(g); }
    while (g.queue.length && g.queue[0].at <= g.t) {
      const { type, from, w } = g.queue.shift(), hp = D.enemies[type].hp * L.hpMul, d = from ? from * P.len : P.start, id = g.id++;
      g.enemies.push({ id, type, w, hp, max: hp, d, ...at(g.li, d), slow: 0, slowT: 0, stun: 0, burn: 0, burnT: 0, hit: 0, off: (id * 7 % 11) - 5, dx: 0, dy: 1, held: false, spawn: type === 'boss' ? 2 : D.enemies[type].fly ? 0.5 : 1.0 });
      g.ev.push({ k: type === 'boss' ? 'boss' : 'spawn', x: g.enemies[g.enemies.length - 1].x, y: g.enemies[g.enemies.length - 1].y, mid: !!from });
    }
    for (const p of g.pend) if ((p.t -= dt) <= 0) {
      const s = D.skills.meteor;
      for (const e of g.enemies) if (!e.spawn && hyp(e.x - p.x, e.y - p.y) < s.radius) hurt(g, e, s.dmg * p.m * (1 + 0.12 * g.wave), { pierce: true });
      g.ev.push({ k: 'boom', x: p.x, y: p.y, r: s.radius });
    }
    g.pend = g.pend.filter(p => p.t > 0);

    // Kahraman ve askerler
    const units = [];
    H.spin = Math.max(0, (H.spin || 0) - dt); H.moving = false;
    if (H.dead > 0) {
      if ((H.dead -= dt) <= 0) { const e = L.path[L.path.length - 1]; Object.assign(H, { dead: 0, hp: H.max, x: e[0] - 42, y: e[1] + 18, tx: e[0] - 42, ty: e[1] + 18 }); g.ev.push({ k: 'revive', x: H.x, y: H.y }); }
    } else { walk(H, H.tx, H.ty, hd.speed, dt); H.cap = H.moving ? 0 : 3; H.n = 0; units.push(H); }
    const men = [];
    g.towers.forEach(t => t && t.men && t.men.forEach(m => {
      m.moving = false;
      if (m.dead > 0) { if ((m.dead -= dt) <= 0) { const i = g.towers.indexOf(t); m.dead = 0; m.hp = m.max; m.x = L.spots[i][0]; m.y = L.spots[i][1] + 12; } return; }
      walk(m, m.hx, m.hy, 60, dt); m.cap = m.moving ? 0 : 1; m.n = 0; units.push(m); men.push([m, t]);
    }));

    // Düşmanlar
    for (const e of g.enemies) {
      const S = D.enemies[e.type];
      if (e.spawn > 0) { e.spawn = Math.max(0, e.spawn - dt); continue; }
      e.hit = Math.max(0, e.hit - dt); e.slowT -= dt; e.held = false;
      if (e.burnT > 0) { e.burnT -= dt; hurt(g, e, e.burn * dt, { pierce: true, quiet: true }); }
      if (e.hp <= 0) continue;
      if (e.stun > 0) { e.stun -= dt; continue; }
      const u = !S.fly && units.find(u => u.hp > 0 && u.n < u.cap && hyp(e.x - u.x, e.y - u.y) < 17 + S.r);
      if (u) {
        u.n++; e.held = true; e.dx = u.x - e.x; e.dy = u.y - e.y; u.hp -= S.dps * dt;
        if (u.hp <= 0) { u.hp = 0; u.dead = u === H ? hd.revive : D.soldier.respawn; g.ev.push({ k: 'fall', x: u.x, y: u.y, hero: u === H }); }
        continue;
      }
      e.d += S.speed * (e.slowT > 0 ? 1 - e.slow : 1) * dt;
      const p = at(g.li, e.d); if (hyp(p.x - e.x, p.y - e.y) > 0.02) { e.dx = p.x - e.x; e.dy = p.y - e.y; } e.x = p.x; e.y = p.y;
      if (e.d >= P.len) { e.hp = 0; e.leaked = true; g.lives = Math.max(0, g.lives - S.leak); g.ev.push({ k: 'leak', n: S.leak, id: e.id }); }
    }
    if (!H.dead) {
      if (!H.n) H.hp = Math.min(H.max, H.hp + hd.regen * dt);
      if (!(H.spin > 0) && fight(g, H, heroDmg(g), hd.reach, hd.rate, dt, { hero: true }) && has(g, 'vampir')) H.hp = Math.min(H.max, H.hp + 9);
    }
    for (const [m, t] of men) if (!m.dead) { if (!m.n) m.hp = Math.min(m.max, m.hp + D.soldier.regen * dt); if (!m.moving) fight(g, m, spec(t).dmg * g.dmgMul * (1 + 0.5 * has(g, 'asker1')), 24, spec(t).rate, dt, {}); }

    // Kuleler
    g.towers.forEach((t, i) => {
      if (!t || t.men) return;
      if ((t.cd -= dt) > 0) return;
      const s = spec(t), T = D.towers[t.type], [x, y] = L.spots[i], R = range(g, t);
      const near = g.enemies.filter(e => e.hp > 0 && !e.spawn && !(T.ground && D.enemies[e.type].fly) && hyp(e.x - x, e.y - y) < R)
        .sort((a, b) => (b.d - (s.slow && b.slowT > 0.3 ? 1e4 : 0)) - (a.d - (s.slow && a.slowT > 0.3 ? 1e4 : 0))); // buz önce yavaşlamamışa bakar
      const e = near[0]; if (!e) return;
      t.cd = s.rate; t.dx = e.x - x; t.dy = e.y - y;
      const fire = e => { const m = hyp(e.x - x, e.y - y); g.shots.push({ id: g.id++, type: t.type, i, x, y, sx: x, sy: y, len: m, to: e.id, tx: e.x, ty: e.y, dmg: s.dmg * g.dmgMul, splash: s.splash, slow: s.slow, stun: s.stun, ground: T.ground,
        burn: t.type === 'okcu' ? (has(g, 'alevok') ? 5 + s.dmg * 0.25 : 0) : s.burn && s.burn * g.dmgMul }); };
      if (t.type === 'buyu') {
        const cast = () => {
          const chain = [e];
          for (let n = 0; n < (s.chain || 0); n++) { const l = chain[chain.length - 1], o = g.enemies.find(o => o.hp > 0 && !o.spawn && !chain.includes(o) && hyp(o.x - l.x, o.y - l.y) < 68); if (!o) break; chain.push(o); }
          g.ev.push({ k: 'bolt', i, ids: chain.map(o => o.id), pts: chain.map(o => [o.x, o.y, !!D.enemies[o.type].fly]), beam: t.branch === 1 });
          chain.forEach((o, n) => hurt(g, o, s.dmg * g.dmgMul * (n ? 0.65 : 1), { pierce: true, type: 'buyu' }));
        };
        cast(); if (rnd(g) < 0.35 * has(g, 'yanki') && e.hp > 0) cast();
      } else { fire(e); if (t.type === 'okcu' && has(g, 'cift') && near[1]) fire(near[1]); g.ev.push({ k: 'shoot', type: t.type, i }); }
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
      else { g.offer = deal(g); g.ev.push({ k: 'offer' }); }
    }
  }
  return { path, at, create, spec, range, options, refund, canCall, callWave, build, upgrade, sell, moveHero, meteor, isik, kasirga, pick, step };
})();
if (typeof module !== 'undefined') module.exports = Engine;
