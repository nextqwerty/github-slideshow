// Fetih haritası: altıgen taşlardan bir ada. Kazanılan bölge taş taş renklenir, köy büyür.
import * as T from './lib/three.js';
import { V, prop, many, Kisi } from './varlik.js';
import { Efekt } from './efekt.js';
import { nesne, nesneler, su, Deniz, NESNE } from './diyar.js';
const bina = (n, renk) => NESNE[n] ? nesne(n, renk) : prop(n);
const hex = (q, r) => [2 * (q + r / 2), 1.732 * r], rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
// Beş perde, beş ada. Her adada dört bölge durur
const ADA = [[[-2, 7], [1, 3], [-2, 0], [1, -3]], [[-5, 7], [-4, 3], [2, 0], [1, -3]], [[-2, 7], [-3, 3], [1, 0], [0, -3]], [[-4, 7], [0, 3], [-2, 0], [2, -3]], [[-2, 7], [-3, 3], [1, 0], [-1, -3]]].map(a => a.map(([q, r]) => ({ q, r, p: hex(q, r) })));
const DENIZ = ['#2f8fae', '#37698f', '#454a84', '#1f9aae', '#c98a9a'], SU = ['#2b93b6', '#3f7ba4', '#4d5698', '#189ab2', '#b8788e'], SIG = ['#8ff0dc', '#8fd0dc', '#8f9ae0', '#a4fbe4', '#ffd8c0'];
const RENK = ['#a4ec86', '#6fe0a8', '#ffc58a', '#dff4ff', '#a8d890', '#ffe07a', '#b8b0dc', '#a8e4f4', '#e8b09c', '#b8d4b0', '#c9a8e0', '#8fc4f0', '#ffe6a8', '#ffc678', '#7fc8d8', '#b8c8b0', '#b88a8a', '#a8ec7a', '#b8a4f0', '#ffd0dc'];
const KAR = [3]; // karlı bölgeler
const AGAC = [ // [olasılık sınırı, model]
  [[.45, 'trees_B_medium'], [.7, 'trees_B_small'], [1, 'hill_single_A']], [[.7, 'trees_A_medium'], [1, 'tree_single_A']], [[.4, 'mountain_C'], [.7, 'rock_single_E'], [1, 'trees_B_small']], [[.35, 'mountain_A'], [.8, 'trees_B_small'], [1, 'rock_single_E']],
  [[.6, 'trees_A_small'], [1, 'trees_A_medium']], [[.5, 'building_grain'], [.8, 'trees_B_small'], [1, 'hill_single_B']], [[.6, 'mountain_B'], [1, 'rock_single_E']], [[.4, 'trees_B_small'], [.7, 'trees_A_small'], [1, 'hill_single_A']],
  [[.4, 'mountain_C'], [.8, 'tree_single_A_cut'], [1, 'rock_single_E']], [[.5, 'trees_A_small'], [.8, 'rock_single_E'], [1, 'tree_single_B_cut']], [[.6, 'mountain_A'], [1, 'mountain_C']], [[.4, 'rock_single_E'], [1, 'trees_B_small']],
  [[.6, 'palmiye'], [.8, 'mercanA'], [1, 'mercanB']], [[.3, 'piramit'], [.7, 'kaktus'], [.85, 'dikilitas'], [1, 'kemikler']], [[.6, 'devmantar'], [1, 'isikmantar']], [[.5, 'batikDevrik'], [.75, 'kayaada'], [1, 'batikDik']],
  [[.3, 'yanardag'], [1, 'lavkaya']], [[.45, 'servi'], [.85, 'laletarh'], [1, 'cesme']], [[.65, 'kristal'], [1, 'sarkit']], [[.4, 'sutun'], [.7, 'kirikSutun'], [1, 'trees_B_small']]];
const NB = { palmiye: .85, mercanA: 1.1, mercanB: .9, piramit: .5, kaktus: .8, dikilitas: .55, kemikler: .6, devmantar: .72, isikmantar: 1.5, batikDevrik: .5, batikDik: .5, kayaada: .6, yanardag: .3, lavkaya: 1.1, servi: .6, laletarh: 1, cesme: .75, kristal: .95, sarkit: .8, sutun: .75, kirikSutun: .8 }, NR = { devmantar: ['#ff7ab0', '#8a7aff', '#4ac8d8'], kristal: ['#c49aff', '#7fe8ff', '#ff9ae0'] };
const YERI = [[1, -1, .3, 1], [-1, 0, .8, 1], [1, 0, -.7, 1], [-1, 1, .4, 2], [0, 1, 0, 2], [0, -1, .2, 3]], ev = (...l) => l.map(([m, b], i) => ['building_' + m, YERI[i][0], YERI[i][1], b, YERI[i][2], YERI[i][3]]);
const ozel = l => l.map(([m, b, c], i) => [m, YERI[i][0], YERI[i][1], b, YERI[i][2], YERI[i][3], c]);
const YAPI = [ // [model, dq, dr, boy, dönüş, kaç yıldızda]
  [['building_church_yellow', 1, -1, 1.25, .3, 1], ['building_home_A_yellow', -1, 0, 1.3, .8, 1], ['building_home_B_red', 1, 0, 1.2, -.7, 1], ['building_windmill_yellow', -1, 1, 1.3, .4, 2], ['building_market_yellow', 0, 1, .95, 0, 2], ['building_tavern_yellow', 0, -1, 1.05, .2, 3]],
  [['building_lumbermill_yellow', 1, 0, 1.1, -.6, 1], ['building_home_A_blue', -1, 0, 1.3, .8, 1], ['tent', 0, 1, 2, .3, 1], ['building_well_yellow', -1, 1, 1.4, 0, 2], ['building_home_B_yellow', 1, -1, 1.2, -.3, 2], ['building_church_yellow', 0, -1, 1.15, .1, 3]],
  [['building_blacksmith_yellow', 1, 0, 1.15, -.6, 1], ['building_home_B_red', -1, 0, 1.2, .7, 1], ['building_market_yellow', 0, 1, .95, .1, 1], ['building_home_A_yellow', -1, 1, 1.3, .5, 2], ['building_tavern_yellow', 1, -1, 1.05, -.3, 2], ['building_barracks_blue', 0, -1, 1, 0, 3]],
  [['building_market_yellow', 1, 0, .95, -.5, 1], ['building_home_A_blue', -1, 0, 1.3, .8, 1], ['crate_long_A', 0, 1, 2.6, .4, 1], ['building_tavern_yellow', -1, 1, 1.05, .4, 2], ['building_home_B_red', 1, -1, 1.2, -.3, 2], ['building_windmill_yellow', 0, -1, 1.2, .2, 3]],
  ev(['home_A_yellow', 1.3], ['home_B_yellow', 1.2], ['well_yellow', 1.4], ['lumbermill_yellow', 1.1], ['market_yellow', .95], ['church_yellow', 1.15]),
  ev(['windmill_yellow', 1.4], ['windmill_yellow', 1.3], ['home_B_red', 1.2], ['windmill_yellow', 1.3], ['market_yellow', .95], ['tavern_yellow', 1.05]),
  ev(['blacksmith_yellow', 1.15], ['home_A_blue', 1.3], ['tower_B_yellow', .9], ['home_B_yellow', 1.2], ['tavern_yellow', 1.05], ['barracks_blue', 1]),
  ev(['church_yellow', 1.25], ['home_A_blue', 1.3], ['home_B_yellow', 1.2], ['well_yellow', 1.4], ['tavern_yellow', 1.05], ['windmill_yellow', 1.2]),
  ev(['home_A_yellow', 1.3], ['well_yellow', 1.4], ['home_B_red', 1.2], ['blacksmith_yellow', 1.1], ['market_yellow', .95], ['church_yellow', 1.15]),
  ev(['church_yellow', 1.25], ['home_B_yellow', 1.2], ['home_A_blue', 1.3], ['well_yellow', 1.4], ['tavern_yellow', 1.05], ['church_yellow', 1.2]),
  ev(['castle_yellow', .85], ['barracks_blue', 1], ['tower_A_yellow', 1], ['home_B_red', 1.2], ['market_yellow', .95], ['tower_B_yellow', 1]),
  ev(['home_A_blue', 1.3], ['tavern_yellow', 1.05], ['market_yellow', .95], ['home_B_yellow', 1.2], ['church_yellow', 1.15], ['castle_yellow', .8]),
  ozel([['palmiye', 1], ['cadir', .75], ['iskele', .6], ['building_home_A_yellow', 1.2], ['palmiye', .9], ['minifener', .7]]),
  ozel([['piramit', .55], ['cadir', .8], ['cadir', .7], ['building_well_yellow', 1.4], ['dikilitas', .7], ['building_market_yellow', .95]]),
  ozel([['devmantar', .9, '#ff7ab0'], ['tent', 1.9], ['devmantar', .8, '#4ac8d8'], ['building_home_B_yellow', 1.2], ['isikmantar', 2], ['building_lumbermill_yellow', 1]]),
  ozel([['iskele', .65], ['building_tavern_yellow', 1.05], ['yelkenliA', .5], ['building_home_A_blue', 1.3], ['building_market_yellow', .95], ['minifener', .75]]),
  ozel([['building_blacksmith_yellow', 1.1], ['building_home_B_red', 1.2], ['lavkaya', 1.4], ['building_barracks_blue', 1], ['building_well_yellow', 1.4], ['yanardag', .42]]),
  ozel([['kosk', .62], ['laletarh', 1.1], ['cesme', .85], ['building_home_A_yellow', 1.3], ['laletarh', 1], ['kosk', .55]]),
  ozel([['kristal', 1.3, '#7fe8ff'], ['building_home_B_yellow', 1.2], ['kristal', 1.1, '#c49aff'], ['building_blacksmith_yellow', 1.1], ['sarkit', 1.1], ['building_church_yellow', 1.1]]),
  ozel([['sutun', .95], ['can', .65], ['sutun', .9], ['building_home_A_blue', 1.3], ['building_church_yellow', 1.1], ['building_castle_yellow', .75]])];

export class Harita {
  constructor(save, taze, perde = 0) { // i0: bu adanın ilk bölgesinin sırası, ada içinde bölgeler 0-3
    const YER = this.yer = ADA[perde], i0 = this.i0 = perde * 4, fresh = taze != null ? taze - i0 : null; this.perde = perde; this.save = save; this.t = 0; const s = this.s = new T.Scene(); s.background = new T.Color(DENIZ[perde]); s.fog = new T.Fog(DENIZ[perde], 40, 78);
    s.add(new T.HemisphereLight('#e6f0ff', '#6a7a9a', 1.7)); const d = new T.DirectionalLight('#ffe2b0', 2.7); d.position.set(-10, 18, 9); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -13, right: 13, top: 18, bottom: -18, near: 1, far: 60 }); d.shadow.bias = -.0008; d.shadow.normalBias = .04; s.add(d);
    this.fx = new Efekt(s); 
    const cells = this.cells = []; for (let r = -9; r <= 10; r++) for (let q = -12; q <= 12; q++) {
      const [x, z] = hex(q, r); let b = 0, m = 1e9; YER.forEach((y, i) => { const k = Math.hypot(y.p[0] - x, y.p[1] - z); if (k < m) { m = k; b = i; } });
      let seg = 1e9; for (let i = 0; i < 3; i++) { const a = YER[i].p, c = YER[i + 1].p, vx = c[0] - a[0], vz = c[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); seg = Math.min(seg, Math.hypot(a[0] + vx * k - x, a[1] + vz * k - z)); }
      if (m < 2.1 || seg < 1.1 || (m < 4.1 && rnd(q, r) > .66)) cells.push({ q, r, x, z, b, m, h: m < 2.1 ? 0 : (rnd(r, q) - .5) * .3 });
    }
    this.deniz = new Deniz(s, this.fx, perde, cells.map(c => [c.x, c.z])); this.water = su({ en: 100, boy: 80, bol: 130, renk: SU[perde], sig: SIG[perde], adalar: [...cells.map(c => [c.x, c.z, 1.02]), ...this.deniz.adalar] }); s.add(this.water);
    this.im = many('hex_grass', cells.map(c => [c.x, c.h, c.z, 0, 1, '#fff'])); s.add(this.im); this.kar = many('hex_grass', cells.map(c => [c.x, c.h, c.z, 0, 1, '#fff']), new T.MeshLambertMaterial({ flatShading: true })); s.add(this.kar); this.lit = cells.map(c => this.won(c.b) && c.b !== fresh ? 1 : 0); this.obj = new T.Object3D(); this.col = new T.Color();
    this.towers = []; this.b = YER.map(() => []); this.clouds = []; this.ppl = [];
    YER.forEach((y, i) => { const [x, z] = y.p, won = this.won(i), f = prop('building_tower_base_blue'); f.scale.setScalar(1.5); f.position.set(x, 0, z); s.add(f); const g = this.glow(x, 2.6, z, (DATA.alevler.find(q => q.id === save.alev) || DATA.alevler[0]).renk[1], 2.6); g.visible = won && i !== fresh; this.towers.push({ f, g });
      if (won && i !== fresh) this.village(i, save.stars[i0 + i], false);
      if (!this.won(i) || i === fresh) for (let k = 0; k < (i === this.next(fresh) ? 2 : 5); k++) { const c = prop(k % 2 ? 'cloud_small' : 'cloud_big', this.cm ||= new T.MeshLambertMaterial({ color: '#59608c', transparent: true, opacity: .78, depthWrite: false })); c.castShadow = false; c.scale.setScalar(.62); c.b = i; c.a = k * 1.3; c.r = i === this.next(fresh) ? 2.6 : 1.5; c.position.set(x, 2.2 + (k % 3) * .4, z); s.add(c); this.clouds.push(c); } });
    // Ağaç ve kayalar
    const bag = {}; cells.forEach(c => { if (c.m < .5) return; const used = YAPI[i0 + c.b].some(y => y[1] === c.q - YER[c.b].q && y[2] === c.r - YER[c.b].r); if (used) return; const k = rnd(c.q + 3, c.r); const n = AGAC[i0 + c.b].find(a => k <= a[0])[1]; (bag[n] ||= []).push([c.x, c.h, c.z, k * 6, NB[n] || (n.startsWith('batik') ? .5 : 0) ? NB[n] : n.includes('rock') ? 2 : n.includes('mountain') ? .8 : n.includes('grain') ? .9 : .95, this.won(c.b) && c.b !== fresh ? (KAR.includes(i0 + c.b) ? '#e4f6ff' : NR[n]?.[Math.floor(k * 97) % 3] || '#ffffff') : '#7d86a8']); });
    for (const n in bag) s.add(NB[n] ? nesneler(n, bag[n]) : many(n, bag[n]));
    // Bölgeler arası yol noktaları
    const dg = new T.CylinderGeometry(.13, .13, .06, 8); for (let i = 0; i < 3; i++) { const a = YER[i].p, b = YER[i + 1].p, on = this.won(i); for (let k = 2; k < 9; k++) { const m = new T.Mesh(dg, new T.MeshBasicMaterial({ color: on ? '#ffe9a8' : '#7a83a8' })); m.position.set(a[0] + (b[0] - a[0]) * k / 10.5, .1, a[1] + (b[1] - a[1]) * k / 10.5); m.position.y = .16; s.add(m); } }
    this.paint(); this.fresh = fresh != null ? { i: fresh, t: -.7 } : null;
  }
  won(i) { return (this.save.stars[this.i0 + i] || 0) > 0; }
  next() { const n = this.save.stars.findIndex(x => !x); return (n < 0 ? this.save.stars.length : n) - this.i0; }
  glow(x, y, z, c, s) { const m = new T.Sprite(new T.SpriteMaterial({ map: this.fx.tex, color: c, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); m.s = s; this.s.add(m); return m; }
  paint(li, wave) { const dark = this.col, base = new T.Color(); this.cells.forEach((c, i) => { const k = this.lit[i], up = this.lift?.[i] || 0; this.obj.position.set(c.x, c.h + up, c.z); this.obj.rotation.set(up * 1.2, 0, 0); this.obj.scale.setScalar(1); this.obj.updateMatrix(); const A = KAR.includes(this.i0 + c.b) ? this.kar : this.im, B = KAR.includes(this.i0 + c.b) ? this.im : this.kar; A.setMatrixAt(i, this.obj.matrix); this.obj.scale.setScalar(0); this.obj.updateMatrix(); B.setMatrixAt(i, this.obj.matrix); const v = .92 + rnd(c.q, c.r) * .14; dark.set(c.b === this.next() ? '#7f8bb0' : '#59638c').lerp(base.set(RENK[this.i0 + c.b]), k).multiplyScalar(v); A.setColorAt(i, dark); }); for (const m of [this.im, this.kar]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
  village(i, n, anim) {
    const y = this.yer[i]; YAPI[this.i0 + i].filter(b => b[5] <= n).forEach(([m, dq, dr, sc, ro, , renk], k) => { const [x, z] = hex(y.q + dq, y.r + dr), o = bina(m, renk); o.position.set(x, 0, z); o.rotation.y = ro; o.sc = sc; o.wait = anim ? k * .22 : -9; o.scale.setScalar(anim ? .001 : sc); this.s.add(o); this.b[i].push(o); });
    for (let k = 0; k < 1 + n; k++) { const c = new Kisi(['asker', 'okcu', 'buyucu', 'okcu'][k % 4], .3); c.a = k * 1.7 + i; c.c = y.p; c.R = 1.15 + (k % 2) * .25; c.v = (k % 2 ? 1 : -1) * .35; c.play('Running_A', { speed: .8 }); this.s.add(c.o); this.ppl.push(c); }
  }
  tick(dt) {
    this.t += dt; const t = this.t; this.water.kare(t); this.deniz.kare(dt);
    const F = this.fresh; if (F) {
      const a = F.t; F.t += dt; const y = this.yer[F.i].p; this.lift ||= this.cells.map(() => 0); let ch = false;
      this.cells.forEach((c, i) => { if (c.b !== F.i) return; const k = Math.max(0, Math.min(1, (F.t - c.m * .22) / .5)); if (k !== this.lit[i]) { if (!this.lit[i]) this.fx.glow(c.x, .5, c.z, 1.8, '#ffe28a', .5); this.lit[i] = k; this.lift[i] = Math.sin(k * Math.PI) * .7; ch = true; } }); if (ch) this.paint();
      if (a < 0 && F.t >= 0) { this.towers[F.i].g.visible = true; this.fx.glow(y[0], 2.6, y[1], 11, '#ffc45a', 1); this.fx.ring(y[0], .3, y[1], 6, '#ffe28a', 1.1); this.on?.('fener'); }
      if (a < 1 && F.t >= 1) { this.village(F.i, this.save.stars[this.i0 + F.i], true); this.on?.('koy'); for (let i = 0; i < 70; i++) this.fx.bit(y[0], 1.5, y[1], Math.random() * 7 - 3.5, 4 + Math.random() * 5, Math.random() * 7 - 3.5, ['#ffd23f', '#ff6a4d', '#7fe3ff', '#8fe07c', '#fff'][i % 5], 1.3, 2, 6); }
      if (F.t > 3.6) { this.fresh = null; this.on?.('bitti'); }
    }
    for (const l of this.b) for (const o of l) if (o.wait > -5) { o.wait -= dt; if (o.wait < 0) { const k = Math.min(1, -o.wait * 2), b = k < 1 ? 1 - Math.pow(2, -9 * k) * Math.cos(k * 11) : 1; o.scale.setScalar(o.sc * Math.max(.01, b)); if (k === 1) o.wait = -9; } }
    for (const c of this.ppl) { c.a += dt * c.v; const x = c.c[0] + Math.cos(c.a) * c.R, z = c.c[1] + Math.sin(c.a) * c.R; c.face(x - c.o.position.x, z - c.o.position.z, dt); c.o.position.set(x, 0, z); c.mix.update(dt); }
    for (const c of this.clouds) { const y = this.yer[c.b].p; if (F && F.i === c.b && F.t > 0) c.r += dt * 5; if (c.r > 9) c.visible = false; c.position.x = y[0] + Math.cos(c.a + t * .12) * c.r; c.position.z = y[1] + Math.sin(c.a + t * .12) * c.r * .8; }
    this.towers.forEach((q, i) => { if (q.g.visible) { q.g.scale.setScalar(q.g.s * (1 + Math.sin(t * 8 + i) * .09)); if (Math.random() < dt * 3) this.fx.bit(q.f.position.x, 2.5, q.f.position.z, Math.random() - .5, 1.4, Math.random() - .5, '#ffc45a', .5, 1, -.5); } });
    this.fx.tick(dt);
  }
  dispose() { this.s.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
}
