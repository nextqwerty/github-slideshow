// Savaş sahnesi: motorun durumunu (g) 3D dünyaya çevirir.
import * as T from './lib/three.js';
import { V, prop, many, Kisi } from './varlik.js';
import { Efekt } from './efekt.js';
const D = DATA, E = Engine, U = 20; // 20 oyun birimi = 1 metre
export const wx = x => (x - 200) / U, wz = y => (y - 320) / U;
const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0) >>> 0) / 4294967296, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const BOY = { kemik: .86, tazi: .84, zirhli: 1.02, hayalet: .88, dev: 1.55, boss: 2, kalkan: .95, sifaci: .95, kazici: .92, bolunen: 1.2, yavru: .58 }, MODEL = { boss: 'zirhli', dev: 'kemik', kalkan: 'zirhli', sifaci: 'hayalet', kazici: 'tazi', bolunen: 'kemik', yavru: 'tazi' },
  TEN = { kalkan: ['#9cc4ff', '#0a2a60'], sifaci: ['#b6ff9a', '#1c5a10'], kazici: ['#d8a878', '#3a1c06'], bolunen: ['#d9a4ff', '#3c0f5c'], yavru: ['#d9a4ff', '#3c0f5c'] }, RENK = { okcu: '#ffe9b0', top: '#ff9a4a', buz: '#7fe3ff', buyu: '#ff6fd0', kisla: '#8fd0ff' };
const HAVA = [ // karanlık, gündoğumu
  { sky: '#8fa6ff', gnd: '#6a5a78', hi: 2.1, sun: '#ffd9c4', si: 2.1, fog: '#41538f' },
  { sky: '#d6ecff', gnd: '#b89868', hi: 2.3, sun: '#ffe2a6', si: 3.6, fog: '#a9dcf0' }].map(h => ({ ...h, sky: new T.Color(h.sky), gnd: new T.Color(h.gnd), sun: new T.Color(h.sun), fog: new T.Color(h.fog) }));

export class Savas {
  constructor(li, day) {
    this.li = li; this.L = D.levels[li]; const s = this.s = new T.Scene(); this.day = this.dayTo = day; this.t = 0; this.shake = 0; this.slow = 1; this.slowT = 0; this.stop = 0;
    this.hemi = new T.HemisphereLight(); this.sun = new T.DirectionalLight(); this.sun.position.set(-13, 21, 9); this.sun.castShadow = true;
    const c = this.sun.shadow; c.mapSize.set(2048, 2048); Object.assign(c.camera, { left: -17, right: 17, top: 21, bottom: -21, near: 1, far: 60 }); c.bias = -0.0008; c.normalBias = 0.04; c.radius = 3;
    s.add(this.hemi, this.sun); s.fog = new T.Fog('#000', 30, 62); s.background = new T.Color();
    this.path = E.path(li).pts; this.fx = new Efekt(s); this.en = new Map(); this.free = {}; this.dead = []; this.tw = []; this.men = new Map(); this.shots = new Map(); this.meteors = []; this.nums = [];
    this.land(); this.props(); this.spots(); this.people(); this.light();
  }
  light() { const a = HAVA[0], b = HAVA[1], k = this.day; this.hemi.color.copy(a.sky).lerp(b.sky, k); this.hemi.groundColor.copy(a.gnd).lerp(b.gnd, k); this.hemi.intensity = a.hi + (b.hi - a.hi) * k; this.sun.color.copy(a.sun).lerp(b.sun, k); this.sun.intensity = a.si + (b.si - a.si) * k; this.s.fog.color.copy(a.fog).lerp(b.fog, k); this.s.background.copy(this.s.fog.color); }
  near(x, y) { let m = 1e9; for (const p of this.path) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < m) m = d; } if (y < 0) m = Math.min(m, (this.path[0].x - x) ** 2); return Math.sqrt(m); }
  safe(x, y) { let m = this.near(x, y); for (const [a, b] of this.L.spots) m = Math.min(m, Math.hypot(a - x, b - y)); const e = this.L.path.at(-1); return Math.min(m, Math.hypot(e[0] - x, e[1] - y) - 18); }
  h(x, y) { // arazi yüksekliği (oyun koordinatı)
    const d = this.safe(x, y), road = this.near(x, y); let h = clamp((d - 34) / 40, 0, 1) * clamp(Math.max(Math.abs(x - 200) - 205, -20 - y, y - 640) / 40, 0, 1) * (Math.sin(x * .031 + 2) * Math.cos(y * .027) * .5 + Math.sin(x * .07 + y * .05) * .18 + .28);
    const out = Math.max(0, (Math.abs(x - 200) - 215) / 60); h += clamp(out, 0, 2) * .9; h -= clamp((26 - road) / 9, 0, 1) * .09;
    if (this.L.river) { const r = clamp((30 - Math.abs(y - this.L.river)) / 12, 0, 1) * clamp((d - 24) / 8, 0, 1); h = h * (1 - r) - 1.5 * r; }
    return h;
  }
  put(x, y) { return new T.Vector3(wx(x), this.h(x, y), wz(y)); }

  land() {
    const X0 = -340, Y0 = -330, W = 1080, H = 1160, k = 1.5, cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k;
    const c = cv.getContext('2d'), L = this.L, R = rng(this.li * 77 + 5); c.scale(k, k); c.translate(-X0, -Y0); c.fillStyle = L.ground; c.fillRect(X0, Y0, W, H);
    const blob = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, R() * 3, 0, 7); c.fill(); };
    for (let i = 0; i < 150; i++) blob(X0 + R() * W, Y0 + R() * H, 20 + R() * 60, 14 + R() * 30, i % 3 ? L.ground2 + '55' : '#fff6b018');
    c.fillStyle = L.ground; c.fillRect(0, -40, 400, 700); for (let y = -40; y < 660; y += 40) for (let x = 0; x < 400; x += 40) if ((x + y) / 40 & 1) { c.fillStyle = L.ground2 + '66'; c.fillRect(x, y, 40, 40); } // biçilmiş çim
    const line = (w, s, j = 0) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(this.path[0].x, Y0); this.path.forEach((p, i) => c.lineTo(p.x + Math.sin(i * 1.7) * j, p.y + Math.cos(i * 2.3) * j)); c.stroke(); };
    line(47, L.ground2); line(41, L.edge); line(36, L.road);
    const P = E.path(this.li); c.save(); for (let d = 6, n = 0; d < P.len + 14; d += 11, n++) { // taş plakalar
      const a = E.at(this.li, d), b = E.at(this.li, d + 2), g = Math.atan2(b.y - a.y, b.x - a.x); for (let k = 0; k < 3; k++) { c.save(); c.translate(a.x, a.y); c.rotate(g); c.fillStyle = [L.edge + '38', '#fff6d830', L.edge + '1c'][Math.floor(R() * 3)]; c.beginPath(); c.roundRect(-4.8, -15.5 + k * 10.6 + (n % 2 ? 0 : 0), 9.6, 9.8, 2.2); c.fill(); c.restore(); } } c.restore();
    for (let i = 0; i < 500; i++) { const x = X0 + R() * W, y = Y0 + R() * H; if (x > -10 && x < 410 && y > -10) continue; c.strokeStyle = i % 2 ? L.ground2 : '#ffffb038'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 4 - 2, y - 4 - R() * 3); c.stroke(); }
    for (const [x, y] of L.spots) { c.fillStyle = L.edge + '77'; c.beginPath(); c.arc(x, y, 27, 0, 7); c.fill(); }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const g = new T.PlaneGeometry(W / U, H / U, 108, 116).rotateX(-Math.PI / 2), p = g.attributes.position, cx = X0 + W / 2, cy = Y0 + H / 2;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * U + cx, y = p.getZ(i) * U + cy; p.setY(i, this.h(x, y)); } g.translate(wx(cx), 0, wz(cy)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: t })); m.receiveShadow = true; this.s.add(m);
    if (L.river) { const w = this.water = new T.Mesh(new T.PlaneGeometry(56, 4.4, 60, 6).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#3fb0c9', flatShading: true, transparent: true, opacity: .9 })); w.position.set(0, -.55, wz(L.river)); this.s.add(w); }
  }
  props() {
    const R = rng(this.li * 31 + 3), id = this.L.id, bag = {}, add = (n, x, y, s, r = R() * 6.3, col) => (bag[n] ||= []).push([wx(x), this.h(x, y) - .04, wz(y), r, s, col]);
    const trees = id === 'orman' ? ['tree_single_A', 'tree_single_A', 'tree_single_B'] : ['tree_single_B', 'tree_single_B', 'tree_single_A'], tint = id === 'kopru' ? ['#ffc65c', '#ff9c4a', '#e8c070'] : id === 'orman' ? ['#a8fff0', '#d0ffe0', '#90e0d8'] : ['#ffffff', '#e8ffb0', '#d0ffc0'];
    const spot = []; let n = 0; const ok = (x, y, m) => this.safe(x, y) > m && this.near(x, y - 22) > 24 && !(this.L.river && Math.abs(y - this.L.river) < 40) && spot.every(q => Math.hypot(q[0] - x, q[1] - y) > 17);
    const total = id === 'kopru' ? 90 : id === 'orman' ? 260 : 170;
    for (let i = 0; i < 2600 && n < total; i++) { const x = -190 + R() * 780, y = -270 + R() * 930, inside = x > -5 && x < 405; if ((inside && y > -30) || !ok(x, y, 38) || y > 640) continue; spot.push([x, y]); n++; add(trees[n % 3], x, y, (inside ? 1.15 : 1.5) + R() * .6, undefined, tint[n % 3]); }
    for (let y = 20, k = 0; y < 640; y += 38, k++) for (const x of [6, 394]) if (this.safe(x, y) > 40 && !(this.L.river && Math.abs(y - this.L.river) < 40)) add(trees[0], x, y, 1.25, k * 1.3, tint[k % 3]); // iki yanda sıra ağaçlar
    { const g = V.geo.kaldirim ||= new T.BoxGeometry(.46, .3, .26), l = [], P = E.path(this.li); for (let d = 0, n = 0; d < P.len + 4; d += 10.4, n++) { const a = E.at(this.li, d), b = E.at(this.li, d + 1), t = Math.atan2(b.y - a.y, b.x - a.x); for (const q of [-1, 1]) { const x = a.x - Math.sin(t) * 19.5 * q, y = a.y + Math.cos(t) * 19.5 * q; if (this.near(x, y) > 17.5) l.push([wx(x), .03, wz(y), -t, 1, ['#d8cdbd', '#c4b8a8', '#e6dccb'][(n + q + 3) % 3]]); } } this.s.add(many('kaldirim', l, new T.MeshLambertMaterial())); } // kaldırım taşları
    for (let i = 0, k = 0; i < 300 && k < 24; i++) { const x = R() < .5 ? -70 + R() * 60 : 412 + R() * 60, y = -60 + R() * 690; if (ok(x, y, 30)) { k++; add('rock_single_' + 'ABCDE'[k % 5], x, y, 1.6 + R() * 1.6); } }
    for (const [x, y, s, t] of [[-150, -190, 3.4, 'A'], [-20, -250, 3.8, 'B'], [110, -285, 3.6, 'C'], [330, -290, 4, 'B'], [460, -230, 3.5, 'A'], [560, -150, 3.6, 'C'], [-230, -60, 3.2, 'C'], [620, 20, 3.2, 'A']]) add('mountain_' + t, x, y, s, R() * 6, '#b9b4d8');
    // Ölülerin çıktığı eski köy kapısı ve yıkıntılar
    const [px] = this.L.path[1]; add('building_destroyed', px + 62, -14, 1.5, .4); 
    const life = id === 'kulkoy' ? [['building_grain', -52, 470, 1.4], ['building_windmill_yellow', -30, 250, 1.9, .9], ['building_home_B_red', 440, 330, 1.8, -.8], ['building_home_A_yellow', 446, 420, 1.8, -1.3], ['building_well_yellow', 436, 240, 1.4]] : id === 'orman' ? [['tent', -35, 250, 2.6, 1], ['resource_lumber', 430, 330, 1.8, .4], ['building_lumbermill_yellow', -45, 330, 1.7, .7], ['weaponrack', -32, 280, 3, .5]] : [['building_blacksmith_yellow', 440, 200, 1.7, -.8], ['building_market_yellow', 445, 500, 1.6, -1.2], ['building_home_A_blue', -45, 480, 1.8, .9], ['resource_stone', 432, 420, 1.8, .4]];
    for (const [n, x, y, s, r] of life) add(n, x, y, s, r);
    const e = this.L.path.at(-1); for (const [n, dx, dy, s, r] of [['barrel', 38, 8, 2.2], ['barrel', 48, 14, 2.2], ['crate_A_big', 42, 24, 2.2, .4], ['weaponrack', -52, 20, 3, .4]]) add(n, e[0] + dx, e[1] + dy, s, r ?? R() * 6);
    for (const n in bag) { const m = many(n, bag[n]); this.s.add(m); }
    // Alacakaranlıkta uçuşan ateş böcekleri
    const fp = new Float32Array(60 * 3); for (let i = 0; i < 60; i++) fp.set([R() * 24 - 12, .5 + R() * 2.5, R() * 34 - 17], i * 3); const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3));
    this.fly = new T.Points(fg, new T.PointsMaterial({ map: this.fx.tex, size: .34, color: '#ffe28a', transparent: true, blending: T.AdditiveBlending, depthWrite: false })); this.s.add(this.fly);
  }
  spots() {
    const g = new T.CylinderGeometry(1.05, 1.2, .2, 10), m = new T.MeshLambertMaterial({ color: '#b3a9a5', flatShading: true }), p = new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, fog: false });
    this.pads = this.L.spots.map(([x, y, z]) => { const o = new T.Group(), b = new T.Mesh(g, m), rim = new T.Mesh(this.rg ||= new T.TorusGeometry(1.1, .075, 6, 30).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: D.zones[z].color, emissive: D.zones[z].color, emissiveIntensity: .35 })); rim.position.y = .1; b.receiveShadow = b.castShadow = true; o.add(b, rim); const q = new T.Group(); for (const r of [0, Math.PI / 2]) { const c = new T.Mesh(new T.BoxGeometry(.8, .05, .2), p); c.rotation.y = r; q.add(c); } q.position.y = .16; o.add(q); o.plus = q; o.position.copy(this.put(x, y)); o.position.y += .06; this.s.add(o); return o; });
    const rg = new T.RingGeometry(.975, 1, 72).rotateX(-Math.PI / 2), dg = new T.CircleGeometry(1, 72).rotateX(-Math.PI / 2); this.sel = new T.Group();
    this.sel.add(new T.Mesh(rg, new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: .95, depthTest: false, fog: false })), new T.Mesh(dg, new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .13, depthTest: false, fog: false }))); this.sel.visible = false; this.sel.renderOrder = 5; this.s.add(this.sel);
    this.mark = new T.Mesh(new T.RingGeometry(.5, .66, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, depthWrite: false, fog: false })); this.mark.k = 0; this.s.add(this.mark);
  }
  people() {
    const e = this.L.path.at(-1), f = this.fener = new T.Group(), b = prop('building_tower_base_blue'); b.scale.setScalar(2.5); f.add(b); f.position.copy(this.put(e[0], e[1] + 14)); this.s.add(f);
    this.fire = Array.from({ length: 5 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: this.fx.tex, blending: T.AdditiveBlending, depthWrite: false, fog: false, color: ['#ff7a2a', '#ffb347', '#ffe9a0', '#ff9a3a', '#ff5a20'][i] })); f.add(s); return s; });
    this.lamp = new T.PointLight('#ffb050', 40, 16, 1.7); this.lamp.position.y = 5; f.add(this.lamp); this.flame = .35;
    this.hero = new Kisi('sovalye', 1.02, true); this.s.add(this.hero.o); this.hring = new T.Mesh(new T.RingGeometry(.62, .76, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd766', transparent: true, opacity: .8, depthWrite: false })); this.s.add(this.hring);
    this.zuhre = new Kisi('buyucu', .84); this.zuhre.o.position.copy(this.put(e[0] + 44, e[1] + 24)); this.zuhre.o.rotation.y = -.2; this.zuhre.play('Idle'); this.s.add(this.zuhre.o);
  }

  tower(i, t) { // kule görünümünü kurar
    const old = this.tw[i]; if (old) this.s.remove(old.o); this.tw[i] = null; this.pads[i].plus.visible = !t; if (!t) return;
    const o = new T.Group(), k = 1.5 + t.lvl * .14, w = { o, key: t.type + t.lvl + t.branch, pop: 0, men: [], shots: t.shots || 0, k }; o.position.copy(this.pads[i].position); o.position.y += .08;
    const base = (n, s = k) => { const m = prop(n); m.scale.setScalar(s); o.add(m); return m; }, man = (n, y, s, x = 0) => { const c = new Kisi(n, s); c.o.position.set(x, y, 0); o.add(c.o); w.men.push(c); return c; };
    if (t.type === 'okcu') { base('building_tower_base_' + (t.branch === 1 ? 'red' : 'blue')); const h = 1.18 * k; if (t.branch === 1) { man('okcu', h, .58, -.34); man('okcu', h, .58, .34); } else man('okcu', h, t.branch === 0 ? .8 : .7); w.men.forEach(c => c.play('2H_Ranged_Aiming')); w.top = h + .7; }
    if (t.type === 'buyu') { base('building_tower_base_red'); const h = 1.18 * k; man('buyucu', h, .66 + t.lvl * .04).play('Idle'); w.top = h + 1.2; w.orb = this.orb(o, h + 2.05, t.branch === 1 ? '#ffd35e' : '#ff5fc8', 1.3 + t.lvl * .3); }
    if (t.type === 'top') { base('building_tower_catapult_' + (t.branch === 1 ? 'red' : 'blue')); w.top = 1.7 * k; if (t.branch === 1) w.orb = this.orb(o, 1.75 * k, '#ff7a2a', 1.2); }
    if (t.type === 'buz') { base('building_tower_A_blue', k * .78); w.top = 2.5 * k * .78; const g = new T.OctahedronGeometry(.42 + t.lvl * .08), m = new T.MeshLambertMaterial({ color: '#c8f6ff', emissive: '#2a9ad0', flatShading: true }); w.ice = new T.Group(); for (let j = 0; j <= t.lvl; j++) { const c = new T.Mesh(g, m); c.scale.set(.7, 1.5, .7).multiplyScalar(j ? .5 : 1); if (j) c.position.set(Math.cos(j * 3.1) * .75, -.3, Math.sin(j * 3.1) * .75); w.ice.add(c); } w.ice.position.y = w.top + .55; o.add(w.ice); w.orb = this.orb(o, w.top + .55, '#66d9ff', 2 + t.lvl * .4); }
    if (t.type === 'kisla') { base('building_barracks_' + (t.branch === 1 ? 'green' : 'blue'), 1.12 + t.lvl * .1); w.top = 1.5; }
    if (t.lvl > 1) { // rütbe süsleri: Usta tek, Şampiyon iki, Efsane dört bayrak
      const n = [0, 0, 1, 2, 4][t.lvl], f = t.lvl === 4 ? 'flag_red' : t.lvl === 3 ? 'flag_blue' : 'flag_yellow'; for (let j = 0; j < n; j++) { const m = prop(f), a = n === 1 ? .8 : n === 2 ? (j ? 2.45 : .7) : Math.PI / 4 + j * Math.PI / 2; m.scale.setScalar(5.6 + t.lvl * .3); m.rotation.y = 1.25; m.position.set(Math.cos(a) * 1.12, .05, Math.sin(a) * 1.12); o.add(m); }
      if (t.lvl > 2) { w.hale = new T.Group(); for (let j = 0; j < 5; j++) { const c = new T.Mesh(this.hg ||= new T.OctahedronGeometry(.13), new T.MeshLambertMaterial({ color: D.ranks[t.lvl].color, emissive: D.ranks[t.lvl].color, emissiveIntensity: .7, flatShading: true })), a = j * Math.PI * .4; c.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); c.scale.y = 1.6; w.hale.add(c); } w.hale.position.y = w.top * .62; o.add(w.hale); }
    }
    if (t.lvl) { const r = new T.Mesh(new T.TorusGeometry(1.12, .07, 6, 28).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: D.ranks[t.lvl].color, emissive: D.ranks[t.lvl].color, emissiveIntensity: .45 })); r.position.y = .1; o.add(r); }
    this.s.add(o); this.tw[i] = w;
  }
  orb(o, y, col, s) { const m = new T.Sprite(new T.SpriteMaterial({ map: this.fx.tex, color: col, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.y = y; m.scale.setScalar(s); m.s = s; o.add(m); return m; }

  enemy(e) {
    const c = (this.free[e.type] ||= []).pop() || new Kisi(MODEL[e.type] || e.type, BOY[e.type], true); c.type = e.type; c.o.visible = true; c.dieT = 0; c.o.scale.setScalar(1); this.s.add(c.o); c.state = '';
    const m = c.mat; m.color.set(e.type === 'boss' ? '#b98a9c' : e.type === 'hayalet' ? '#a8ffe8' : '#fff'); if (e.type === 'hayalet') { m.transparent = true; m.opacity = .8; m.emissive.set('#0c6a5a'); } if (e.type === 'dev') m.emissive.set('#1d3a12'); if (e.type === 'boss') { m.emissive.set('#3a0510'); c.mesh.material[1].color.set('#ff3a2a'); } if (TEN[e.type]) { m.color.set(TEN[e.type][0]); m.emissive.set(TEN[e.type][1]); }
    if (e.type === 'kalkan' && !c.ek) { const a = c.ek = new T.Mesh(new T.CylinderGeometry(.52, .52, .1, 6).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: '#3f7fe0', emissive: '#153a80', flatShading: true })), b = new T.Mesh(new T.CylinderGeometry(.2, .26, .1, 6).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: '#ffd34d', emissive: '#7a5200' })); b.position.z = .08; a.add(b); a.position.set(0, .8, .62); a.castShadow = true; c.o.add(a); }
    if (e.type === 'sifaci' && !c.ek) { c.ek = this.orb(c.o, 2.3, '#7dff5a', 1.1); } if (e.type === 'bolunen' && !c.ek) c.ek = this.orb(c.o, .9, '#b45cff', 1.5);
    m.em0 = m.emissive.clone(); return c;
  }
  soldiers(g) {
    const live = new Set(), dt = this.dt;
    g.towers.forEach((t, i) => t?.men?.forEach((m, n) => {
      const key = i + '-' + n; live.add(key); let c = this.men.get(key); if (!c) { c = new Kisi('asker', .78, true); this.s.add(c.o); this.men.set(key, c); c.hits = m.hits || 0; c.p = this.put(m.x, m.y); }
      c.o.visible = !(m.dead > 0 && m.dead < D.soldier.respawn - 1.4); if (m.dead > 0) { c.was = true; c.play('Death_A', { once: true, speed: 1.3 }); c.live(dt); return; }
      if (c.was) { c.was = false; const a = this.pads[i].position; this.fx.burst(a.x, a.y + .6, a.z + .9, 12, ['#d9c7a5', '#fff'], { v: 2.4, up: 3 }); }
      c.o.position.copy(this.put(m.x, m.y)); c.face(m.dx, m.dy, dt); this.hurt(c, m); if (c.tg && !m.tg && n % 2 === 0) c.cheer = 1; c.tg = m.tg; c.cheer = (c.cheer || 0) - dt;
      if ((m.hits || 0) !== c.hits) { c.hits = m.hits; c.lun = 1; c.play(c.hits % 2 ? '1H_Melee_Attack_Chop' : '1H_Melee_Attack_Slice_Diagonal', { once: true, speed: 1.9, again: true, fade: .06 }); c.busy = .5; }
      else if ((c.busy = (c.busy || 0) - dt) <= 0 || m.moving) c.play(m.moving ? (m.tg ? 'Running_A' : 'Walking_A') : c.cheer > 0 ? 'Cheer' : m.tg ? '2H_Melee_Idle' : 'Idle', { speed: m.moving && m.tg ? 1.4 : 1 }); c.live(dt, m.moving ? (m.tg ? 1.3 : .7) : 0, m.moving && m.tg ? .22 : 0); if (m.moving && m.tg) this.dust(c.o.position);
    }));
    for (const [k, c] of this.men) if (!live.has(k)) { this.s.remove(c.o); this.men.delete(k); }
  }
  hurt(c, u) { if (u.hurt > 0 && !(c.hw > 0)) c.rec = 1; c.hw = u.hurt || 0; if (u.hurt > 0) c.mat.emissive.set('#ff2a1a').multiplyScalar(u.hurt * 3); else c.mat.emissive.set('#000'); }
  dust(p) { if (Math.random() < this.dt * 13) this.fx.bit(p.x, .12, p.z, Math.random() - .5, .9, Math.random() - .5, this.L.road, 1.1, .4, 1); }

  sync(g, dt) {
    this.g = g; this.dt = dt; this.t += dt; const t = this.t, fx = this.fx;
    g.towers.forEach((q, i) => {
      const key = q && q.type + q.lvl + q.branch; if ((this.tw[i]?.key || null) !== (key || null)) this.tower(i, q); const w = this.tw[i]; if (!w) { const p = this.pads[i].plus; p.scale.setScalar(1 + Math.sin(t * 4 + i) * .14); return; }
      if (w.hale) { w.hale.rotation.y = t * 1.3; w.hale.position.y = w.top * .62 + Math.sin(t * 2 + i) * .12; } w.pop = Math.min(1, w.pop + dt * 2.6); const b = w.pop < 1 ? 1 - Math.pow(2, -9 * w.pop) * Math.cos(w.pop * 11) : 1; w.o.scale.set(2 - b > 0 ? 1 + (1 - b) * .35 : 1, Math.max(.05, b), 1 + (1 - b) * .35);
      const shot = (q.shots || 0) !== w.shots; w.shots = q.shots || 0;
      if (shot) { w.last = t; w.kk = 1; } w.kk = Math.max(0, (w.kk || 0) - dt * 6); w.o.scale.y *= 1 - w.kk * .07; const idle = t - (w.last ?? -9) > 1.6, sc = Math.sin(t * .55 + i * 1.9) * 1.5;
      for (const c of w.men) { idle ? c.face(Math.sin(sc), Math.cos(sc), dt * .25) : c.face(q.dx, q.dy, dt); if (shot) c.rec = .5; c.live(dt); if (shot) { c.play(q.type === 'okcu' ? '2H_Ranged_Shoot' : 'Spellcast_Shoot', { once: true, speed: q.type === 'okcu' ? 2.6 : 1.6, again: true, fade: .05 }); c.busy = .55; } else if ((c.busy = (c.busy || 0) - dt) <= 0) c.play(q.type === 'okcu' ? '2H_Ranged_Aiming' : 'Idle'); c.mix.update(dt); }
      if (q.type === 'top') { w.o.rotation.y += (Math.atan2(q.dx, q.dy) - w.o.rotation.y) * Math.min(1, dt * 8); w.kick = shot ? 1 : Math.max(0, (w.kick || 0) - dt * 4); w.o.children[0].rotation.x = -w.kick * .12; }
      if (w.ice) { w.ice.rotation.y += dt * 1.4; w.ice.position.y = w.top + .55 + Math.sin(t * 2 + i) * .1; } if (w.orb) w.orb.scale.setScalar(w.orb.s * (1 + Math.sin(t * 5 + i) * .1 + (shot ? .8 : 0)));
    });
    // Birleşim hatları
    const lk = g.links.map(l => l.join()).join(); if (lk !== this.lk) { this.lk = lk; for (const m of this.lines ||= []) { this.s.remove(m); m.geometry.dispose(); m.material.dispose(); } this.lines = g.links.map(([i, j, id]) => { const a = this.pads[i].position, b = this.pads[j].position, d = a.distanceTo(b), m = new T.Mesh(new T.PlaneGeometry(d - 2, .34).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: D.combos[id].color, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.position.copy(a).lerp(b, .5).y = .2; m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); m.a = a; m.b = b; m.c = D.combos[id].color; this.s.add(m); return m; }); }
    for (const m of this.lines) { m.material.opacity = .5 + Math.sin(t * 4) * .22; if (Math.random() < dt * 5) { const k = Math.random(); fx.glow(m.a.x + (m.b.x - m.a.x) * k, .3, m.a.z + (m.b.z - m.a.z) * k, .55, m.c, .5, .3, 1.2); } }
    // Düşmanlar
    const ids = new Set();
    for (const e of g.enemies) {
      ids.add(e.id); let c = this.en.get(e.id); if (!c) this.en.set(e.id, c = this.enemy(e)); const S = D.enemies[e.type], p = this.put(e.x + (e.held ? 0 : e.off * .9), e.y + e.off * .9); if (S.fly) p.y += .85 + Math.sin(t * 3 + e.id) * .18; c.dy = (c.dy || 0) + ((e.dig > 0 ? -1.9 : 0) - (c.dy || 0)) * Math.min(1, dt * 9); p.y += c.dy; if (e.dig > 0) for (let i = 0; i < 2; i++) if (Math.random() < dt * 26) fx.bit(p.x + Math.random() * .5 - .25, .1, p.z + Math.random() * .4 - .2, Math.random() - .5, 2.4, Math.random() - .5, i ? this.L.edge : this.L.road, 1.7, .5, 6);
      c.o.position.copy(p); c.face(e.dx, e.dy, dt); if (c.ek?.s) c.ek.scale.setScalar(c.ek.s * (1 + Math.sin(t * 5 + e.id) * .16)); if (c.ek && e.type === 'kalkan') c.ek.position.z = .62 - Math.max(0, (c.vur = (c.vur || 0) - dt * 5)) * .2;
      if (e.spawn > 0) { if (S.fly) { c.play('Spellcasting'); c.o.scale.setScalar(1 - e.spawn); } else c.play('Spawn_Ground_Skeletons', { once: true, speed: e.type === 'boss' ? 1.8 : 3.5, fade: 0 }); }
      else {
        c.o.scale.setScalar(1); const boss = e.type === 'boss', slow = e.slowT > 0 ? 1 - e.slow : 1, go = !e.held && !(e.stun > 0) && !(e.gloat > 0) && !(e.kb > 0);
        if ((e.bites || 0) !== (c.bites || 0)) { c.bites = e.bites || 0; c.lun = 1; c.busy = boss ? 1.1 : .6; c.play(boss ? '2H_Melee_Attack_Chop' : '1H_Melee_Attack_Chop', { once: true, speed: boss ? 1.5 : 1.8, again: true, fade: .06 }); }
        else if (e.kb > 0) c.play('Hit_A', { once: true, speed: 1.6, fade: .04 }); else if (e.gloat > 0) c.play('Taunt', { once: true, speed: 1.1 });
        else if ((c.busy = (c.busy || 0) - dt) <= 0 || go) c.play(S.fly ? 'Spellcasting' : e.held ? 'Idle_Combat' : e.rush || e.type === 'tazi' ? 'Running_C' : e.type === 'kemik' ? 'Walking_D_Skeletons' : 'Walking_A', { speed: (e.held ? 1.6 : e.rush ? 1.2 : e.type === 'kemik' ? 2 : boss ? .75 : 1.2) * slow, fade: .2 });
        c.live(e.stun > 0 ? 0 : dt, go && !S.fly ? (boss ? .5 : e.type === 'zirhli' ? .75 : e.type === 'tazi' || e.rush ? 1.5 : 1) * slow : 0, go ? (S.fly ? .3 : e.rush || e.type === 'tazi' ? .3 : .08) : 0); if (go && (e.rush || e.type === 'tazi')) this.dust(p);
        if (boss && go) { const f = Math.floor((c.ph || 0) / Math.PI); if (f !== c.foot) { c.foot = f; this.shake = Math.max(this.shake, .3); fx.burst(p.x, .1, p.z, 6, [this.L.road, this.L.edge], { v: 2.4, up: 2 }); } }
      }
      const m = c.mat; if (e.hit > 0) m.emissive.set('#ffffff').multiplyScalar(e.hit * 5); else if (e.stun > 0) m.emissive.set('#2a8fd0'); else if (e.burnT > 0) m.emissive.set('#a03000').multiplyScalar(.6 + Math.sin(t * 20) * .3); else if (e.slowT > 0) m.emissive.set('#0d4a78'); else m.emissive.copy(m.em0);
      if (e.burnT > 0 && Math.random() < dt * 14) fx.bit(p.x + Math.random() * .5 - .25, p.y + .7, p.z, 0, 1.5, 0, '#ff9a3a', .8, .5, -2); if (!(e.stun > 0)) c.mix.update(dt); c.p = p;
    }
    for (const [id, c] of this.en) if (!ids.has(id)) { this.en.delete(id); this.dead.push(c); c.dieT = .01; c.bites = 0; c.busy = 0;
      if (c.leak) { c.lun = 1; c.play('1H_Melee_Attack_Chop', { once: true, speed: 2.2, again: true }); } else c.play(c.type === 'boss' ? 'Death_B' : c.fly3 || c.type === 'hayalet' ? 'Death_A' : 'Death_C_Skeletons', { once: true, speed: c.type === 'boss' ? 1 : 2.4, fade: .06 }); c.mat.emissive.copy(c.mat.em0); }
    this.dead = this.dead.filter(c => { c.dieT += dt; c.mix.update(dt); c.live(dt); if (c.leak && c.dieT > .4) { c.gone = true; fx.burst(c.o.position.x, .8, c.o.position.z, 12, ['#fff6e0', '#7dffb0'], { v: 3, up: 4 }); } const f = c.fly3; if (f) { f.y -= 17 * dt; c.o.position.addScaledVector(f, dt); c.o.rotation.x -= dt * 7 * f.s; const y0 = .05; if (c.o.position.y < y0) { c.o.position.y = y0; if (f.y < -4) { f.y *= -.35; f.x *= .5; f.z *= .5; fx.burst(c.o.position.x, .1, c.o.position.z, 5, [this.L.road, '#fff6e0'], { v: 2, up: 2 }); } else { c.fly3 = null; c.o.rotation.x = 0; } } } if (c.type === 'hayalet') c.o.position.y -= dt; const L = c.type === 'boss' ? 4 : 1.3; if (c.dieT > L) c.o.position.y -= dt * 1.4; if (c.gone || c.dieT > L + .7) { this.s.remove(c.o); c.gone = c.leak = false; c.fly3 = null; c.rec = c.lun = 0; c.o.rotation.set(0, 0, 0); c.mix.stopAllAction(); c.cur = null; this.free[c.type].push(c); return false; } return true; });
    // Kahraman
    const H = g.hero, h = this.hero, hp = this.put(H.x, H.y); h.o.position.copy(hp); this.hring.position.copy(hp).y += .06; this.hring.visible = !H.dead;
    if (H.dead > 0) h.play('Death_A', { once: true }); else { h.face(H.dx, H.dy, dt); this.hurt(h, H); if (H.spin > 0) h.play('2H_Melee_Attack_Spin', { speed: 3 }); else if ((H.hits || 0) !== h.hits) { h.hits = H.hits || 0; h.lun = 1; h.play(h.hits % 3 ? '2H_Melee_Attack_Slice' : '2H_Melee_Attack_Chop', { once: true, speed: h.hits % 3 ? 1.9 : 2.7, again: true, fade: .08 }); h.busy = .5; } else if ((h.busy = (h.busy || 0) - dt) <= 0 || H.moving) h.play(g.over === 'win' ? 'Cheer' : H.moving ? (H.go || H.tg ? 'Running_A' : 'Walking_A') : H.tg ? '2H_Melee_Idle' : 'Idle', { speed: H.moving ? 1.5 : 1 }); h.live(dt, H.moving ? 1.2 : 0, H.moving && (H.go || H.tg) ? .24 : 0); if (H.moving && (H.go || H.tg)) this.dust(hp); }
    h.mix.update(dt); this.soldiers(g); for (const c of this.men.values()) c.mix.update(dt); this.zuhre.play(g.over === 'win' ? 'Cheer' : 'Idle'); this.zuhre.mix.update(dt);
    // Mermiler
    const sh = new Set(); for (const s of g.shots) {
      sh.add(s.id); let m = this.shots.get(s.id); if (!m) { m = s.type === 'top' ? prop('projectile_catapult') : new T.Mesh(this.ag ||= new T.BoxGeometry(.07, .07, .75), this.am ||= new T.MeshBasicMaterial({ color: '#fff3d0' })); if (s.type === 'top') m.scale.setScalar(2.1); if (s.type === 'buz') m = new T.Mesh(this.ig ||= new T.OctahedronGeometry(.24), this.im ||= new T.MeshBasicMaterial({ color: '#c8f6ff' })); this.shots.set(s.id, m); this.s.add(m); }
      const k = 1 - clamp(Math.hypot(s.tx - s.x, s.ty - s.y) / (s.len || 1), 0, 1), top = this.tw[s.i]?.top || 2, y = top * (1 - k) + .6 * k + Math.sin(k * Math.PI) * (s.type === 'top' ? 2.4 : .3), n = new T.Vector3(wx(s.x), y, wz(s.y)); if (m.position.lengthSq()) m.lookAt(n.clone().multiplyScalar(2).sub(m.position)); m.position.copy(n);
      if (s.type !== 'okcu' || s.burn) fx.glow(n.x, n.y, n.z, s.type === 'top' ? .55 : .8, s.type === 'buz' ? '#58cfff' : s.burn ? '#ff7a2a' : '#6a5a50', .22, .3);
    }
    for (const [id, m] of this.shots) if (!sh.has(id)) { this.s.remove(m); this.shots.delete(id); }
    this.meteors = this.meteors.filter(m => { m.t -= dt; const k = Math.max(0, m.t / m.T), a = m.p; m.o.position.set(a.x - k * 7, a.y + k * 17, a.z - k * 5); m.o.rotation.x += dt * 9; fx.glow(m.o.position.x, m.o.position.y, m.o.position.z, 2.4, '#ff7a2a', .35, .2); fx.bit(m.o.position.x, m.o.position.y, m.o.position.z, Math.random() - .5, 1, Math.random() - .5, '#ffb347', 1.4, .5, 2); if (m.t <= 0) { this.s.remove(m.o); return false; } return true; });
    // Ortam
    this.day += (this.dayTo - this.day) * Math.min(1, dt * .9); this.light(); const fl = this.flame += ((g.over === 'win' ? 1 : g.over ? 0 : .55) - this.flame) * Math.min(1, dt * 2);
    this.fire.forEach((s, i) => { const f = 1 + Math.sin(t * (9 + i * 2.3) + i) * .16; s.position.set(Math.sin(t * 5 + i * 2) * .1, 3.6 + i * .28 * fl, 0); s.scale.set((2.7 - i * .4) * f * fl, (3.1 - i * .35) * f * fl, 1); }); this.lamp.intensity = (34 + Math.sin(t * 11) * 5) * fl * 1.6;
    if (Math.random() < dt * 9 * fl) fx.bit(this.fener.position.x, this.fener.position.y + 4, this.fener.position.z, Math.random() - .5, 1.6, Math.random() - .5, '#ffc45a', .5, 1.2, -.6);
    this.fly.material.opacity = (1 - this.day) * (.6 + Math.sin(t * 2) * .3); this.fly.position.set(Math.sin(t * .3) * .8, Math.sin(t * .7) * .3, Math.cos(t * .25) * .8);
    if (this.water) { const p = this.water.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.3 + t * 1.6) * .07 + Math.cos(p.getZ(i) * 2 + t) * .06); p.needsUpdate = true; }
    if (this.mark.k > 0) { this.mark.k -= dt * 2; this.mark.scale.setScalar(.5 + this.mark.k); this.mark.material.opacity = Math.max(0, this.mark.k); } fx.tick(dt); this.shake = Math.max(0, this.shake - dt * 1.6);
  }
  target(x, y) { this.mark.position.copy(this.put(x, y)).y += .1; this.mark.k = 1; }
  choose(i, r) { this.sel.visible = i != null; if (i == null) return; this.sel.position.copy(this.pads[i].position).y += .15; this.sel.scale.setScalar(r / U); }

  event(e, g) { // motor olaylarının görüntüsü
    const fx = this.fx, p = e.x != null ? this.put(e.x, e.y) : null, num = (s, o) => { if (this.nums.length < 46) this.nums.push({ s, p: p.clone().add(new T.Vector3(Math.random() * .6 - .3, 1.3, 0)), t: 0, l: .7, c: '#fff', z: 15, ...o }); };
    switch (e.k) {
      case 'dmg': { const c = this.en.get(e.id); if (c) c.rec = Math.min(1, (c.rec || 0) + (e.type === 'boss' ? .15 : e.crit || e.n > 20 ? .9 : .45)); if (e.crit) { num(e.n + '!', { c: '#ffd23f', z: 23, l: .9 }); fx.glow(p.x, p.y + .7, p.z, 1.6, '#ffd23f', .16); } else if (e.n >= 45) num('' + e.n, { c: '#fff', z: 17 }); break; }
      case 'spawn': fx.burst(p.x, p.y, p.z, e.mid ? 16 : 9, [this.L.edge, '#5a4636', '#7dffb0'], { v: 2, up: 4 }); fx.ring(p.x, p.y + .1, p.z, 1.1, '#4aff9a', .5); break;
      case 'boss': fx.burst(p.x, p.y, p.z, 50, [this.L.edge, '#3a2a2a', '#ff5a3a'], { v: 5, up: 8, size: 2 }); fx.ring(p.x, p.y + .1, p.z, 5, '#ff3a2a', 1); this.shake = 1.1; break;
      case 'die': { const c = this.en.get(e.id), col = e.type === 'hayalet' ? ['#7dffe0', '#d0fff4'] : ['#fff6e0', '#e0d0b0', '#7dffb0']; if (e.type === 'boss') { this.shake = 1.4; this.slow = .22; this.slowT = 1.5; fx.burst(p.x, p.y + 1, p.z, 80, ['#ffd23f', '#ff7a3a', '#fff'], { v: 7, up: 9, size: 2, life: 1.2 }); fx.glow(p.x, p.y + 1, p.z, 9, '#ffb347', .8); fx.ring(p.x, p.y + .2, p.z, 7, '#ffd23f', .9); } else { fx.burst(p.x, p.y + .5, p.z, 9, col, { v: 2.6, up: 4 }); fx.glow(p.x, p.y + .6, p.z, 1.3, '#7dffb0', .25); if (c && e.big && !D.enemies[e.type].fly) { const m = Math.hypot(e.hx, e.hy) || 1, v = 3 + Math.random() * 3; c.fly3 = new T.Vector3(e.hx / m * v, 5 + Math.random() * 2.5, e.hy / m * v); c.fly3.s = 1; } if (c?.type === 'zirhli') this.stop = .05; } break; }
      case 'leak': { const c = this.en.get(e.id); if (c) c.leak = true; const f = this.fener.position; fx.glow(f.x, 2, f.z, 5, '#ff3a2a', .5); fx.burst(f.x, 1.5, f.z, 14, ['#ff5a3a', '#6a6a72'], { v: 4, up: 5 }); this.shake = .8; break; }
      case 'hit': if (e.type === 'top') { fx.burst(p.x, p.y + .2, p.z, e.burn ? 20 : 14, e.burn ? ['#ff7a2a', '#ffd23f', '#ff4a1a'] : [this.L.edge, '#8a8580', '#fff0c8'], { v: 4, up: 5 }); fx.ring(p.x, p.y + .1, p.z, e.r / U, e.burn ? '#ff7a2a' : '#ffcf8a', .35); fx.glow(p.x, p.y + .4, p.z, 2.4, '#ff9a4a', .2); this.shake = Math.max(this.shake, e.r > 60 ? .4 : .2); }
        else if (e.type === 'buz') { fx.ring(p.x, p.y + .1, p.z, e.r / U, '#58cfff', .4, true); fx.burst(p.x, p.y + .5, p.z, 8, ['#d8fbff', '#7fe3ff'], { v: 2.6, up: 3 }); } else fx.glow(p.x, p.y + .7, p.z, .8, '#ffe9b0', .12); break;
      case 'bolt': { const w = this.tw[e.i]; if (!w) break; let a = new T.Vector3(w.o.position.x, w.o.position.y + w.top, w.o.position.z); e.pts.forEach(([x, y, f]) => { const b = this.put(x, y); b.y += f ? 1.5 : .7; if (e.beam) { fx.beam(a, b, .42, '#ffb52e', .3); fx.beam(a, b, .16, '#fff', .24); } else fx.bolt(a, b, '#ff4fc3'); fx.glow(b.x, b.y, b.z, e.beam ? 2.6 : 1.7, e.beam ? '#ffc84d' : '#ff6fd0', .25); a = b; }); break; }
      case 'gor': num('!', { c: e.hero ? '#ffe28a' : '#ff6a4d', z: 28, l: .6 }); break;
      case 'birles': { const a = this.pads[e.i].position, b = this.pads[e.j].position, col = D.combos[e.id].color, u = a.clone().setY(1.6), w = b.clone().setY(1.6); fx.bolt(u, w, col); fx.beam(u, w, .3, col, .5); for (const q of [a, b]) { fx.ring(q.x, .2, q.z, 2.3, col, .7); fx.glow(q.x, 1.6, q.z, 3.4, col, .5); fx.burst(q.x, 1.2, q.z, 16, [col, '#fff'], { v: 4, up: 5 }); } this.shake = Math.max(this.shake, .3); break; }
      case 'sek': { const c = [...this.en.values()].find(c => c.type === 'kalkan' && c.p && Math.hypot(c.p.x - p.x, c.p.z - p.z) < .8); if (c) c.vur = 1; fx.burst(p.x, p.y + .9, p.z, 4, ['#cfe4ff', '#ffd34d'], { v: 4, up: 2, life: .25 }); break; }
      case 'sifa': fx.ring(p.x, p.y + .1, p.z, e.r / U, '#7dff5a', .6); fx.glow(p.x, p.y + 1.4, p.z, 2.6, '#7dff5a', .4); for (const q of g.enemies) if (q.id !== e.id && Math.hypot(q.x - e.x, q.y - e.y) < e.r) { const a = this.put(q.x, q.y); fx.glow(a.x, a.y + .6, a.z, .8, '#7dff5a', .7, .2, 2); } num('+', { c: '#8dff6a', z: 26, l: .8 }); break;
      case 'sars': fx.ring(p.x, p.y + .1, p.z, 2.8, '#ff7a3a', .5); fx.ring(p.x, p.y + .1, p.z, 2, '#ffd23f', .35, true); fx.burst(p.x, .2, p.z, 34, [this.L.edge, this.L.road, '#ff9a4a'], { v: 6, up: 6, size: 1.5 }); this.shake = Math.max(this.shake, e.type === 'boss' ? 1 : .65); this.stop = .05; break;
      case 'kaz': case 'cik': fx.burst(p.x, .1, p.z, 18, [this.L.edge, this.L.road, '#5a4636'], { v: 3, up: 5 }); fx.ring(p.x, .1, p.z, 1.2, this.L.edge, .4); break;
      case 'bite': fx.burst(p.x, p.y + .9, p.z, 5, ['#ff5a3a', '#ffd0b0'], { v: 2.4, up: 2, life: .3 }); if (e.type === 'boss') this.shake = Math.max(this.shake, .5); break;
      case 'slash': fx.arc(wx(e.ux), .95, wz(e.uy), e.x - e.ux, e.y - e.uy, e.big ? 2.5 : e.hero ? 1.75 : 1.15, e.big ? '#ffd23f' : e.hero ? '#fff2c0' : '#cfe4ff', e.big ? .3 : .18); if (e.big) { fx.ring(p.x, p.y + .1, p.z, 2, '#ffd23f', .3); this.stop = .045; this.shake = Math.max(this.shake, .35); } if (e.hero) { fx.glow(p.x, p.y + .7, p.z, 1.3, '#fff0c0', .14); fx.burst(p.x, p.y + .6, p.z, 4, ['#fff', '#ffd23f'], { v: 3, up: 2, life: .3 }); } break;
      case 'kasirga': fx.ring(p.x, p.y + .3, p.z, e.r / U, '#ffe28a', .45); fx.ring(p.x, p.y + .2, p.z, e.r / U * .8, '#ffb347', .55, true); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.3; fx.bit(p.x + Math.cos(a), p.y + .5, p.z + Math.sin(a), Math.cos(a + 1.1) * 7, 2 + Math.random() * 2, Math.sin(a + 1.1) * 7, i % 2 ? '#ffe28a' : '#fff', 1.3, .5, 4); } this.shake = .45; break;
      case 'meteor': { const o = prop('rock_single_E'); o.scale.setScalar(5); this.s.add(o); this.meteors.push({ o, p, t: e.t, T: e.t }); fx.ring(p.x, p.y + .12, p.z, 3, '#ff5a2a', e.t); break; }
      case 'boom': fx.burst(p.x, p.y + .3, p.z, 46, ['#ff7a2a', '#ffd23f', '#5a4636', '#ff4a1a'], { v: 6.5, up: 9, size: 1.7, life: .9 }); fx.glow(p.x, p.y + .8, p.z, 7, '#ff9a3a', .45); fx.glow(p.x, p.y + .6, p.z, 4, '#fff', .2); fx.ring(p.x, p.y + .15, p.z, e.r / U * 1.15, '#ffb347', .5); fx.ring(p.x, p.y + .12, p.z, e.r / U, '#ff5a1a', .8, true); this.shake = 1; this.stop = .06; break;
      case 'pop': fx.ring(p.x, p.y + .1, p.z, 2.1, '#ff9a3a', .35, true); fx.glow(p.x, p.y + .5, p.z, 2.6, '#ff7a2a', .25); fx.burst(p.x, p.y + .4, p.z, 10, ['#ff9a3a', '#fff0c0'], { v: 4, up: 4 }); break;
      case 'isik': { const f = this.fener.position; fx.ring(f.x, .4, f.z, 34, '#9fe8ff', 1.1); fx.glow(f.x, 4, f.z, 12, '#9fe8ff', .6); for (const q of g.enemies) { const a = this.put(q.x, q.y); fx.burst(a.x, a.y + .4, a.z, 6, ['#d8fbff', '#7fe3ff'], { v: 1.6, up: 3 }); } break; }
      case 'build': case 'sell': { const a = this.pads[e.i].position; fx.burst(a.x, a.y + .3, a.z, 22, e.up ? ['#ffd23f', '#fff', '#ffe9a8'] : ['#d9c7a5', '#b3a9a5', '#fff'], { v: 3.6, up: 4 }); fx.ring(a.x, a.y + .15, a.z, 2, e.up ? '#ffd23f' : '#fff', .4); if (e.up) for (let i = 0; i < 9; i++) fx.glow(a.x + Math.cos(i) * .9, a.y + .3, a.z + Math.sin(i) * .9, .7, '#ffd23f', .8, .3, 3); break; }
      case 'level': fx.ring(p.x, p.y + .1, p.z, 2.4, '#ffe28a', .7); for (let i = 0; i < 14; i++) fx.glow(p.x + Math.cos(i * 1.7) * .8, p.y + .2, p.z + Math.sin(i * 1.7) * .8, .8, '#ffe28a', 1, .3, 3.4); num('Seviye ' + e.n, { c: '#ffe28a', z: 21, l: 1.6 }); break;
      case 'fall': if (e.hero) { num('Toprak düştü', { c: '#ff9a8a', z: 18, l: 1.8 }); this.shake = .5; } break;
      case 'revive': fx.glow(p.x, p.y + 1, p.z, 5, '#ffe28a', .6); break;
    }
  }
  victory() { this.dayTo = 1; const f = this.fener.position; for (let i = 0; i < 90; i++) this.fx.bit(f.x, 4, f.z, Math.random() * 9 - 4.5, 5 + Math.random() * 6, Math.random() * 9 - 5, ['#ffd23f', '#ff6a4d', '#7fe3ff', '#8fe07c', '#fff'][i % 5], 1.5, 2.4, 6); this.fx.glow(f.x, 4, f.z, 13, '#ffcf6a', 1.2); this.fx.ring(f.x, .4, f.z, 30, '#ffe28a', 1.8); }
  guard() { const c = this.guardian = new Kisi('zirhli', 1.4, true); c.mat.color.set('#b98a9c'); c.mesh.material[1].color.set('#ff3a2a'); const e = this.L.path.at(-1); c.o.position.copy(this.put(e[0] + 2, e[1] + 52)); c.o.rotation.y = .15; c.play('Idle_Combat'); this.s.add(c.o); }
  dispose() { this.s.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !Object.values(V.geo).includes(o.geometry) && !o.isSkinnedMesh) o.geometry.dispose(); }); this.sun.shadow.map?.dispose(); }
}
