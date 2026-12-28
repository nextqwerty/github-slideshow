// Fetih haritası: altıgen taşlardan bir ada. Kazanılan bölge taş taş renklenir, köy büyür.
import * as T from './lib/three.js';
import { V, prop, many, Kisi } from './varlik.js';
import { Efekt } from './efekt.js';
const hex = (q, r) => [2 * (q + r / 2), 1.732 * r], rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
export const YER = [[-2, 7], [1, 3], [-2, 0], [1, -3], [1, -6]].map(([q, r]) => ({ q, r, p: hex(q, r) }));
const RENK = ['#a4ec86', '#6fe0a8', '#ffc58a', '#dff4ff', '#c9a0c8'];
const YAPI = [ // [model, dq, dr, boy, dönüş, kaç yıldızda]
  [['building_church_yellow', 1, -1, 1.25, .3, 1], ['building_home_A_yellow', -1, 0, 1.3, .8, 1], ['building_home_B_red', 1, 0, 1.2, -.7, 1], ['building_windmill_yellow', -1, 1, 1.3, .4, 2], ['building_market_yellow', 0, 1, .95, 0, 2], ['building_tavern_yellow', 0, -1, 1.05, .2, 3]],
  [['building_lumbermill_yellow', 1, 0, 1.1, -.6, 1], ['building_home_A_blue', -1, 0, 1.3, .8, 1], ['tent', 0, 1, 2, .3, 1], ['building_well_yellow', -1, 1, 1.4, 0, 2], ['building_home_B_yellow', 1, -1, 1.2, -.3, 2], ['building_church_yellow', 0, -1, 1.15, .1, 3]],
  [['building_blacksmith_yellow', 1, 0, 1.15, -.6, 1], ['building_home_B_red', -1, 0, 1.2, .7, 1], ['building_market_yellow', 0, 1, .95, .1, 1], ['building_home_A_yellow', -1, 1, 1.3, .5, 2], ['building_tavern_yellow', 1, -1, 1.05, -.3, 2], ['building_barracks_blue', 0, -1, 1, 0, 3]],
  [['building_market_yellow', 1, 0, .95, -.5, 1], ['building_home_A_blue', -1, 0, 1.3, .8, 1], ['crate_long_A', 0, 1, 2.6, .4, 1], ['building_tavern_yellow', -1, 1, 1.05, .4, 2], ['building_home_B_red', 1, -1, 1.2, -.3, 2], ['building_windmill_yellow', 0, -1, 1.2, .2, 3]]];

export class Harita {
  constructor(save, fresh) {
    this.save = save; this.t = 0; const s = this.s = new T.Scene(); s.background = new T.Color('#2f86a6'); s.fog = new T.Fog('#2f86a6', 34, 62);
    s.add(new T.HemisphereLight('#e6f0ff', '#6a7a9a', 1.7)); const d = new T.DirectionalLight('#ffe2b0', 2.7); d.position.set(-10, 18, 9); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -13, right: 13, top: 18, bottom: -18, near: 1, far: 60 }); d.shadow.bias = -.0008; d.shadow.normalBias = .04; s.add(d);
    this.fx = new Efekt(s); this.water = new T.Mesh(new T.PlaneGeometry(90, 90, 46, 46).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#3fa9c4', flatShading: true })); this.water.position.y = -.42; s.add(this.water);
    const cells = this.cells = []; for (let r = -9; r <= 10; r++) for (let q = -12; q <= 12; q++) {
      const [x, z] = hex(q, r); let b = 0, m = 1e9; YER.forEach((y, i) => { const k = Math.hypot(y.p[0] - x, y.p[1] - z); if (k < m) { m = k; b = i; } });
      let seg = 1e9; for (let i = 0; i < 4; i++) { const a = YER[i].p, c = YER[i + 1].p, vx = c[0] - a[0], vz = c[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); seg = Math.min(seg, Math.hypot(a[0] + vx * k - x, a[1] + vz * k - z)); }
      if (m < 2.1 || seg < 1.1 || (m < 4.1 && rnd(q, r) > .66)) cells.push({ q, r, x, z, b, m, h: m < 2.1 ? 0 : (rnd(r, q) - .5) * .3 });
    }
    this.im = many('hex_grass', cells.map(c => [c.x, c.h, c.z, 0, 1, '#fff'])); s.add(this.im); this.kar = many('hex_grass', cells.map(c => [c.x, c.h, c.z, 0, 1, '#fff']), new T.MeshLambertMaterial({ flatShading: true })); s.add(this.kar); this.lit = cells.map(c => this.won(c.b) && c.b !== fresh ? 1 : 0); this.obj = new T.Object3D(); this.col = new T.Color();
    this.towers = []; this.b = YER.map(() => []); this.clouds = []; this.ppl = [];
    YER.forEach((y, i) => { const [x, z] = y.p, won = this.won(i), f = prop('building_tower_base_blue'); f.scale.setScalar(1.5); f.position.set(x, 0, z); s.add(f); const g = this.glow(x, 2.6, z, '#ffb347', 2.6); g.visible = won && i !== fresh; this.towers.push({ f, g });
      if (won && i !== fresh) this.village(i, save.stars[i], false);
      if (!this.won(i) || i === fresh) for (let k = 0; k < (i === this.next(fresh) ? 2 : 5); k++) { const c = prop(k % 2 ? 'cloud_small' : 'cloud_big', this.cm ||= new T.MeshLambertMaterial({ color: '#59608c', transparent: true, opacity: .78, depthWrite: false })); c.castShadow = false; c.scale.setScalar(.62); c.b = i; c.a = k * 1.3; c.r = i === this.next(fresh) ? 2.6 : 1.5; c.position.set(x, 2.2 + (k % 3) * .4, z); s.add(c); this.clouds.push(c); } });
    // Ağaç ve kayalar
    const bag = {}; cells.forEach(c => { if (c.m < .5) return; const used = (YAPI[c.b] || []).some(y => y[1] === c.q - YER[c.b].q && y[2] === c.r - YER[c.b].r); if (used && this.save.stars.length > c.b) return; const k = rnd(c.q + 3, c.r); const n = c.b === 1 ? (k < .7 ? 'trees_A_medium' : 'tree_single_A') : c.b === 2 ? (k < .4 ? 'mountain_C' : k < .7 ? 'rock_single_E' : 'trees_B_small') : c.b === 3 ? (k < .35 ? 'mountain_A' : k < .8 ? 'trees_B_small' : 'rock_single_E') : c.b > 2 ? (k < .5 ? 'mountain_B' : 'mountain_A') : (k < .45 ? 'trees_B_medium' : k < .7 ? 'trees_B_small' : 'hill_single_A'); (bag[n] ||= []).push([c.x, c.h, c.z, k * 6, n.includes('rock') ? 2 : n.includes('mountain') ? .8 : .95, this.won(c.b) && c.b !== fresh ? (c.b === 3 ? '#e4f6ff' : '#ffffff') : c.b > 2 ? '#8b8fb8' : '#7d86a8']); });
    for (const n in bag) s.add(many(n, bag[n]));
    // Bölgeler arası yol noktaları
    const dg = new T.CylinderGeometry(.13, .13, .06, 8); for (let i = 0; i < 4; i++) { const a = YER[i].p, b = YER[i + 1].p, on = this.won(i); for (let k = 2; k < 9; k++) { const m = new T.Mesh(dg, new T.MeshBasicMaterial({ color: on ? '#ffe9a8' : '#7a83a8' })); m.position.set(a[0] + (b[0] - a[0]) * k / 10.5, .1, a[1] + (b[1] - a[1]) * k / 10.5); m.position.y = .16; s.add(m); } }
    this.paint(); this.fresh = fresh != null ? { i: fresh, t: -.7 } : null; this.boat();
  }
  won(i) { return (this.save.stars[i] || 0) > 0; }
  next() { const n = this.save.stars.findIndex(x => !x); return n < 0 ? this.save.stars.length : n; }
  glow(x, y, z, c, s) { const m = new T.Sprite(new T.SpriteMaterial({ map: this.fx.tex, color: c, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); m.s = s; this.s.add(m); return m; }
  boat() { const o = this.boats = new T.Group(), a = prop('crate_long_A'), b = prop('flag_yellow'); a.scale.set(3, 1.6, 3); b.scale.setScalar(4); b.position.set(-.1, .1, 0); o.add(a, b); this.s.add(o); }
  paint(li, wave) { const dark = this.col, base = new T.Color(); this.cells.forEach((c, i) => { const k = this.lit[i], up = this.lift?.[i] || 0; this.obj.position.set(c.x, c.h + up, c.z); this.obj.rotation.set(up * 1.2, 0, 0); this.obj.scale.setScalar(1); this.obj.updateMatrix(); const A = c.b === 3 ? this.kar : this.im, B = c.b === 3 ? this.im : this.kar; A.setMatrixAt(i, this.obj.matrix); this.obj.scale.setScalar(0); this.obj.updateMatrix(); B.setMatrixAt(i, this.obj.matrix); const v = .92 + rnd(c.q, c.r) * .14; dark.set(c.b === this.next() ? '#7f8bb0' : '#59638c').lerp(base.set(RENK[c.b]), k).multiplyScalar(v); A.setColorAt(i, dark); }); for (const m of [this.im, this.kar]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
  village(i, n, anim) {
    const y = YER[i]; YAPI[i].filter(b => b[5] <= n).forEach(([m, dq, dr, sc, ro], k) => { const [x, z] = hex(y.q + dq, y.r + dr), o = prop(m); o.position.set(x, 0, z); o.rotation.y = ro; o.sc = sc; o.wait = anim ? k * .22 : -9; o.scale.setScalar(anim ? .001 : sc); this.s.add(o); this.b[i].push(o); });
    for (let k = 0; k < 1 + n; k++) { const c = new Kisi(['asker', 'okcu', 'buyucu', 'okcu'][k % 4], .3); c.a = k * 1.7 + i; c.c = y.p; c.R = 1.15 + (k % 2) * .25; c.v = (k % 2 ? 1 : -1) * .35; c.play('Running_A', { speed: .8 }); this.s.add(c.o); this.ppl.push(c); }
  }
  tick(dt) {
    this.t += dt; const t = this.t, p = this.water.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * .7 + t * 1.1) * .13 + Math.cos(p.getZ(i) * .9 + t * .8) * .11); p.needsUpdate = true;
    const F = this.fresh; if (F) {
      const a = F.t; F.t += dt; const y = YER[F.i].p; this.lift ||= this.cells.map(() => 0); let ch = false;
      this.cells.forEach((c, i) => { if (c.b !== F.i) return; const k = Math.max(0, Math.min(1, (F.t - c.m * .22) / .5)); if (k !== this.lit[i]) { if (!this.lit[i]) this.fx.glow(c.x, .5, c.z, 1.8, '#ffe28a', .5); this.lit[i] = k; this.lift[i] = Math.sin(k * Math.PI) * .7; ch = true; } }); if (ch) this.paint();
      if (a < 0 && F.t >= 0) { this.towers[F.i].g.visible = true; this.fx.glow(y[0], 2.6, y[1], 11, '#ffc45a', 1); this.fx.ring(y[0], .3, y[1], 6, '#ffe28a', 1.1); this.on?.('fener'); }
      if (a < 1 && F.t >= 1) { this.village(F.i, this.save.stars[F.i], true); this.on?.('koy'); for (let i = 0; i < 70; i++) this.fx.bit(y[0], 1.5, y[1], Math.random() * 7 - 3.5, 4 + Math.random() * 5, Math.random() * 7 - 3.5, ['#ffd23f', '#ff6a4d', '#7fe3ff', '#8fe07c', '#fff'][i % 5], 1.3, 2, 6); }
      if (F.t > 3.6) { this.fresh = null; this.on?.('bitti'); }
    }
    for (const l of this.b) for (const o of l) if (o.wait > -5) { o.wait -= dt; if (o.wait < 0) { const k = Math.min(1, -o.wait * 2), b = k < 1 ? 1 - Math.pow(2, -9 * k) * Math.cos(k * 11) : 1; o.scale.setScalar(o.sc * Math.max(.01, b)); if (k === 1) o.wait = -9; } }
    for (const c of this.ppl) { c.a += dt * c.v; const x = c.c[0] + Math.cos(c.a) * c.R, z = c.c[1] + Math.sin(c.a) * c.R; c.face(x - c.o.position.x, z - c.o.position.z, dt); c.o.position.set(x, 0, z); c.mix.update(dt); }
    for (const c of this.clouds) { const y = YER[c.b].p; if (F && F.i === c.b && F.t > 0) c.r += dt * 5; if (c.r > 9) c.visible = false; c.position.x = y[0] + Math.cos(c.a + t * .12) * c.r; c.position.z = y[1] + Math.sin(c.a + t * .12) * c.r * .8; }
    this.towers.forEach((q, i) => { if (q.g.visible) { q.g.scale.setScalar(q.g.s * (1 + Math.sin(t * 8 + i) * .09)); if (Math.random() < dt * 3) this.fx.bit(q.f.position.x, 2.5, q.f.position.z, Math.random() - .5, 1.4, Math.random() - .5, '#ffc45a', .5, 1, -.5); } });
    const ba = t * .07; this.boats.position.set(-1 + Math.cos(ba) * 10, -.3 + Math.sin(t * 1.5) * .06, 2 + Math.sin(ba) * 13); this.boats.rotation.y = -ba; this.fx.tick(dt);
  }
  dispose() { this.s.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
}
