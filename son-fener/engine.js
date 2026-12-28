// Oyun kuralları. Ekrana dokunmaz; durum (g) düz JSON'dur, kaydedilip geri yüklenebilir.
const Engine = (() => {
  const D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const paths = {};
  const hyp = Math.hypot;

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
    return paths[li] = { pts, len: pts[pts.length - 1].d };
  }
  function at(li, d) {
    const { pts } = path(li);
    let lo = 0, hi = pts.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; pts[m].d <= d ? lo = m : hi = m; }
    const a = pts[lo], b = pts[hi], t = Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d || 1)));
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  function create(li, up = {}) {
    const L = D.levels[li], h = D.hero, k = 1 + 0.12 * (up.talim || 0), lives = L.lives + 2 * (up.sur || 0);
    const hp = h.hp * k, end = L.path[L.path.length - 1];
    return { li, t: 0, gold: L.gold + 15 * (up.hazine || 0), lives, maxLives: lives, wave: 0, next: null, over: null,
      dmgMul: 1 + 0.06 * (up.celik || 0), queue: [], enemies: [], shots: [], ev: [], id: 1, kills: 0,
      towers: L.spots.map(() => null), cd: { meteor: 0, isik: 0 },
      hero: { x: end[0] - 42, y: end[1] - 30, tx: end[0] - 42, ty: end[1] - 30, hp, max: hp, dmg: h.dmg * k, cd: 0, dead: 0, face: 1, swing: 0 } };
  }

  const spec = t => t.branch != null ? D.towers[t.type].branches[t.branch] : D.towers[t.type].levels[t.lvl];
  const canCall = g => !g.over && !g.queue.length && g.wave < D.levels[g.li].waves.length;

  function callWave(g) {
    if (!canCall(g)) return false;
    const bonus = g.next ? Math.ceil(g.next) : 0;
    if (bonus) { g.gold += bonus; g.ev.push({ k: 'bonus', n: bonus }); }
    for (const [type, n, gap, delay] of D.levels[g.li].waves[g.wave])
      for (let i = 0; i < n; i++) g.queue.push({ type, at: g.t + delay + i * gap });
    g.queue.sort((a, b) => a.at - b.at);
    g.wave++; g.next = null; g.ev.push({ k: 'wave', n: g.wave });
    return true;
  }
  function build(g, i, type) {
    const c = D.towers[type].levels[0].cost;
    if (g.towers[i] || g.gold < c) return false;
    g.gold -= c; g.towers[i] = { type, lvl: 0, branch: null, cd: 0, spent: c, ang: -1.57, fire: 0 };
    g.ev.push({ k: 'build', i }); return true;
  }
  function options(t) { // sıradaki geliştirme seçenekleri
    if (t.branch != null) return [];
    return t.lvl === 0 ? [{ ...D.towers[t.type].levels[1], name: 'Seviye 2', info: 'Daha çok hasar ve menzil' }] : D.towers[t.type].branches;
  }
  function upgrade(g, i, n = 0) {
    const t = g.towers[i], o = t && options(t)[n];
    if (!o || g.gold < o.cost) return false;
    g.gold -= o.cost; t.spent += o.cost;
    if (t.lvl === 0) t.lvl = 1; else { t.lvl = 2; t.branch = n; }
    g.ev.push({ k: 'build', i }); return true;
  }
  const refund = t => Math.floor(t.spent * 0.7);
  function sell(g, i) { const t = g.towers[i]; if (!t) return; g.gold += refund(t); g.towers[i] = null; g.ev.push({ k: 'sell', i }); }
  function moveHero(g, x, y) { if (g.hero.dead) return false; g.hero.tx = Math.max(8, Math.min(D.W - 8, x)); g.hero.ty = Math.max(12, Math.min(D.H - 20, y)); return true; }
  function meteor(g, x, y) {
    if (g.cd.meteor > 0 || g.over) return false;
    const s = D.skills.meteor; g.cd.meteor = s.cd;
    for (const e of g.enemies) if (hyp(e.x - x, e.y - y) < s.radius) hurt(g, e, s.dmg, true);
    g.ev.push({ k: 'meteor', x, y, r: s.radius }); return true;
  }
  function isik(g) {
    if (g.cd.isik > 0 || g.over) return false;
    g.cd.isik = D.skills.isik.cd;
    for (const e of g.enemies) e.stun = Math.max(e.stun, e.type === 'boss' ? 1.2 : D.skills.isik.stun);
    g.ev.push({ k: 'isik' }); return true;
  }

  function hurt(g, e, dmg, pierce) {
    if (e.hp <= 0) return;
    const a = pierce ? 0 : D.enemies[e.type].armor;
    e.hp -= Math.max(dmg * 0.3, dmg - a); e.hit = 0.12;
    if (e.hp <= 0) { const v = D.enemies[e.type].gold; g.gold += v; g.kills++; g.ev.push({ k: 'die', x: e.x, y: e.y, n: v, type: e.type }); }
  }
  function impact(g, s, x, y, e) {
    const list = s.splash ? g.enemies.filter(o => hyp(o.x - x, o.y - y) < s.splash && !(s.ground && D.enemies[o.type].fly)) : e ? [e] : [];
    for (const o of list) {
      hurt(g, o, s.dmg, s.pierce);
      if (s.slow) { const v = o.type === 'boss' ? s.slow * 0.5 : s.slow; if (o.slowT <= 0 || v >= o.slow) o.slow = v; o.slowT = 1.6; }
      if (s.stun && o.type !== 'boss') o.stun = Math.max(o.stun, s.stun);
      if (s.burn) { o.burn = s.burn; o.burnT = 3; }
    }
    g.ev.push({ k: 'hit', x, y, type: s.type, r: s.splash || 0 });
  }

  function step(g, dt) {
    if (g.over) return;
    const L = D.levels[g.li], P = path(g.li), H = g.hero, hd = D.hero;
    g.t += dt;
    for (const k in g.cd) g.cd[k] = Math.max(0, g.cd[k] - dt);
    if (g.next != null && (g.next -= dt) <= 0) { g.next = 0; callWave(g); }
    while (g.queue.length && g.queue[0].at <= g.t) {
      const { type } = g.queue.shift(), hp = D.enemies[type].hp * L.hpMul;
      g.enemies.push({ id: g.id++, type, hp, max: hp, d: 0, ...at(g.li, 0), slow: 0, slowT: 0, stun: 0, burn: 0, burnT: 0, hit: 0, off: (g.id * 7 % 11) - 5, face: 1, held: false });
      if (type === 'boss') g.ev.push({ k: 'boss' });
      if (!g.queue.length && g.wave < L.waves.length) g.next = 20;
    }

    // Kahraman
    let moving = false;
    H.swing = Math.max(0, H.swing - dt);
    if (H.dead > 0) {
      if ((H.dead -= dt) <= 0) { const e = L.path[L.path.length - 1]; Object.assign(H, { dead: 0, hp: H.max, x: e[0] - 30, y: e[1] - 40, tx: e[0] - 30, ty: e[1] - 40 }); g.ev.push({ k: 'revive' }); }
    } else {
      const dx = H.tx - H.x, dy = H.ty - H.y, m = hyp(dx, dy);
      if (m > 2) { const s = Math.min(m, hd.speed * dt); H.x += dx / m * s; H.y += dy / m * s; if (Math.abs(dx) > 2) H.face = Math.sign(dx); moving = true; }
    }
    H.moving = moving;

    // Düşmanlar
    let held = 0;
    for (const e of g.enemies) {
      const S = D.enemies[e.type];
      e.hit = Math.max(0, e.hit - dt); e.slowT -= dt; e.held = false;
      if (e.burnT > 0) { e.burnT -= dt; hurt(g, e, e.burn * dt, true); }
      if (e.hp <= 0) continue;
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (!H.dead && !moving && !S.fly && held < 2 && hyp(e.x - H.x, e.y - H.y) < 20 + S.r) {
        held++; e.held = true; H.hp -= S.dps * dt;
        if (H.hp <= 0) { H.hp = 0; H.dead = hd.revive; g.ev.push({ k: 'fall', x: H.x, y: H.y }); }
        continue;
      }
      e.d += S.speed * (e.slowT > 0 ? 1 - e.slow : 1) * dt;
      const p = at(g.li, e.d); if (Math.abs(p.x - e.x) > 0.05) e.face = Math.sign(p.x - e.x); e.x = p.x; e.y = p.y;
      if (e.d >= P.len) { e.hp = 0; g.lives = Math.max(0, g.lives - S.leak); g.ev.push({ k: 'leak', n: S.leak }); }
    }
    if (!H.dead) {
      H.cd -= dt;
      if (!held) H.hp = Math.min(H.max, H.hp + hd.regen * dt);
      if (H.cd <= 0) {
        const e = g.enemies.filter(o => o.hp > 0 && hyp(o.x - H.x, o.y - H.y) < hd.reach + D.enemies[o.type].r).sort((a, b) => b.held - a.held || b.d - a.d)[0];
        if (e) { H.cd = hd.rate; H.swing = 0.22; H.face = Math.sign(e.x - H.x) || 1; hurt(g, e, H.dmg, false); g.ev.push({ k: 'slash', x: e.x, y: e.y }); }
      }
    }

    // Kuleler
    g.towers.forEach((t, i) => {
      if (!t) return;
      t.cd -= dt; t.fire = Math.max(0, t.fire - dt);
      if (t.cd > 0) return;
      const s = spec(t), T = D.towers[t.type], [x, y] = L.spots[i];
      let best = null;
      for (const e of g.enemies) if (e.hp > 0 && e.y > -5 && !(T.ground && D.enemies[e.type].fly) && hyp(e.x - x, e.y - y) < s.range) {
        // Buz kulesi önce yavaşlamamış düşmana bakar
        const score = e.d - (s.slow && e.slowT > 0.3 ? 1e4 : 0);
        if (!best || score > best.s) best = { e, s: score };
      }
      if (!best) return;
      const e = best.e; t.cd = s.rate; t.fire = 0.15; t.ang = Math.atan2(e.y - y, e.x - x);
      const shot = { type: t.type, x, y: y - 26, to: e.id, tx: e.x, ty: e.y, dmg: s.dmg * g.dmgMul, splash: s.splash, slow: s.slow, stun: s.stun, burn: s.burn && s.burn * g.dmgMul, pierce: T.pierce, ground: T.ground };
      if (t.type === 'buyu') {
        const chain = [e];
        for (let n = 0; n < (s.chain || 0); n++) {
          const l = chain[chain.length - 1], o = g.enemies.find(o => o.hp > 0 && !chain.includes(o) && hyp(o.x - l.x, o.y - l.y) < 65);
          if (!o) break; chain.push(o);
        }
        g.ev.push({ k: 'bolt', pts: [[x, y - 34], ...chain.map(o => [o.x, o.y - 6])], beam: t.branch === 1 });
        chain.forEach((o, n) => hurt(g, o, shot.dmg * (n ? 0.65 : 1), true));
      } else { g.shots.push(shot); g.ev.push({ k: 'shoot', type: t.type }); }
    });
    for (const s of g.shots) {
      const e = g.enemies.find(o => o.id === s.to && o.hp > 0);
      if (e) { s.tx = e.x; s.ty = e.y - 4; }
      const dx = s.tx - s.x, dy = s.ty - s.y, m = hyp(dx, dy), v = (s.type === 'okcu' ? 420 : 260) * dt;
      s.ang = Math.atan2(dy, dx);
      if (m <= v) { s.done = true; impact(g, s, s.tx, s.ty, e); } else { s.x += dx / m * v; s.y += dy / m * v; }
    }
    g.shots = g.shots.filter(s => !s.done);
    g.enemies = g.enemies.filter(e => e.hp > 0);

    if (g.lives <= 0) { g.over = 'lose'; g.stars = 0; }
    else if (g.wave === L.waves.length && !g.queue.length && !g.enemies.length) {
      g.over = 'win'; const r = g.lives / g.maxLives; g.stars = r >= 0.85 ? 3 : r >= 0.45 ? 2 : 1;
    }
  }
  return { path, at, create, spec, options, refund, canCall, callWave, build, upgrade, sell, moveHero, meteor, isik, step };
})();
if (typeof module !== 'undefined') module.exports = Engine;
