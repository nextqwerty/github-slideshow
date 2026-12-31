// Doğa: bölge ölü başlar; kule kuruldukça çevresi canlanır. Yalnız görüntüdür, oyun kurallarına dokunmaz.
// Canlanma ekran kartında hesaplanır: her ışık kaynağı (kule, fener) bir daire, dairenin içindeki bitki kendi kendine büyür.
import * as T from './lib/three.js';
import { V, many } from './varlik.js';
import { save } from './kayit.js';
const U = 20, wx = x => (x - 200) / U, wz = y => (y - 320) / U, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), NK = 18;
const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
const ORTAK = `uniform vec4 uKay[${NK}]; uniform float uT;
float can(vec2 p){ float m = 0.; p += sin(p.yx * 1.35 + vec2(0., 1.7)) * .3 + sin(p.yx * 3.1) * .1; for (int i = 0; i < ${NK}; i++) { vec4 k = uKay[i]; if (k.z > .01) m = max(m, 1. - smoothstep(k.z * .68, k.z, distance(p, k.xy))); } return m; }
`;
// Bölgenin canlanınca aldığı renkler: [çimen, çiçekler, taze yaprak]
const BAHAR = { liman: [null, ['#ffffff', '#9fd8ff', '#c9b8ff'], '#f4fbff'], sazlik: ['#86bd62', ['#ffe066', '#ffffff', '#c58aff'], '#c4e89a'], ocak: ['#7fb070', ['#8fd8ff', '#ffffff', '#b99aff'], '#b8e0a0'], gol: ['#7fc08a', ['#ffffff', '#8fc4ff', '#ffb0d8'], '#c8f0d0'], kul: ['#8fb45e', ['#ff8a4a', '#ffd23f', '#ff5f6a'], '#c8e890'], mezar: ['#86b07a', ['#ffffff', '#d8b8ff', '#ffe28a'], '#c0e0a8'], kapi: ['#84ac72', ['#ff6f8a', '#ffd23f', '#e0b0ff'], '#bfe0a0'], burun: ['#78a87a', ['#ffffff', '#ffc4dc', '#ffe28a'], '#c0e4c8'], mercan: ['#b4d870', ['#ff7a9a', '#ffffff', '#ffb040'], '#d8f0a0'], kum: ['#b8cc5a', ['#ff6a5a', '#ffd23f', '#ffffff'], '#e0e890'], isildak: ['#4fb898', ['#7ff4e0', '#ff9ae0', '#c8b0ff'], '#a0f0d8'], gemilik: ['#88c890', ['#ffffff', '#8fd8ff', '#ffe28a'], '#c8f0d0'], yanar: ['#86a858', ['#ff7a3a', '#ffd23f', '#ff5a6a'], '#d0e080'], lale: ['#86d45a', ['#ff4a5a', '#ffd23f', '#ff8ac0'], '#ffd0e0'], kristal: ['#6aa8b8', ['#c49aff', '#7fe8ff', '#ff9ae0'], '#b8d8ff'], gokkule: ['#a8d890', ['#ffffff', '#ffc4e0', '#ffe28a'], '#ffe0ec'], degirmen: ['#a8c850', ['#ff5a4a', '#ffffff', '#5a9aff'], '#e8f090'], kopru: ['#8cc05a', ['#ff8a5a', '#ffffff', '#ffd23f'], '#e0e890'], orman: ['#6fbf6a', ['#ff9ad0', '#ffffff', '#ffe066'], '#b8f0c0'], kulkoy: ['#8fd052', ['#ff6f91', '#ffffff', '#ffd23f'], '#e4ffb8'] };

// Küçük parçalardan model: [biçim, boy, yer, renk, {rx, rz, bacak|bas|kanat, isik}]
const S1 = new T.IcosahedronGeometry(1, 1), KU = new T.BoxGeometry(1, 1, 1), KN = new T.ConeGeometry(1, 1, 5, 1, true), SL = new T.CylinderGeometry(.7, 1, 1, 5, 1, true), S0 = new T.IcosahedronGeometry(1, 0), S8 = new T.OctahedronGeometry(1), C3 = new T.ConeGeometry(1, 1, 3, 1, true), D3 = new T.CylinderGeometry(.7, 1, 1, 3, 1, true); // büyük parçalar ince, küçükler az yüzlü
export const SEK = { S1, KU, KN, SL, S0, S8, C3, D3 };
export function yap(parca) {
  const c = new T.Color(); return T.mergeGeometries(parca.map(([g, b, y, renk, o = {}]) => {
    const q = (g.index ? g.toNonIndexed() : g.clone()); q.deleteAttribute('uv'); q.scale(...b); if (o.rx) q.rotateX(o.rx); if (o.rz) q.rotateZ(o.rz); if (o.ry) q.rotateY(o.ry); q.translate(...y);
    const n = q.attributes.position.count, C = new Float32Array(n * 3), A = new Float32Array(n * 4), I = new Float32Array(n), t = o.bacak ? [1, o.bacak[0], o.bacak[1], o.bacak[2]] : o.bas ? [2, 1, o.bas[0], o.bas[1]] : o.kanat ? [3, o.kanat, 0, 0] : [0, 0, 0, 0]; c.set(renk);
    for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); A.set(t, i * 4); I[i] = o.isik ? 1 : 0; }
    q.setAttribute('color', new T.BufferAttribute(C, 3)); q.setAttribute('aUz', new T.BufferAttribute(A, 4)); q.setAttribute('aIs', new T.BufferAttribute(I, 1)); return q;
  }));
}
const bacaklar = (x, z0, z1, h, k, renk, pati = renk) => [[x, z1, 1], [-x, z1, -1], [x, z0, -1], [-x, z0, 1]].flatMap(([a, z, s]) => [[SL, [k, h, k], [a, h / 2, z], renk, { bacak: [s, h, z] }], [S0, [k * 1.25, k * .8, k * 1.5], [a, k * .5, z + k * .3], pati, { bacak: [s, h, z] }]]);
const MODEL = {
  tavsan: () => { const b = [.42, .28], a = '#f3e6d4'; return [[S1, [.27, .27, .36], [0, .3, -.06], '#fff'], [S0, [.12, .12, .12], [0, .34, -.44], '#ffffff'], [S1, [.22, .21, .22], [0, .58, .26], '#fff', { bas: b }], [S1, [.07, .28, .05], [.1, .92, .2], '#fff', { bas: b, rz: -.18, rx: -.15 }], [S1, [.07, .28, .05], [-.1, .92, .2], '#fff', { bas: b, rz: .18, rx: -.15 }], [S1, [.035, .2, .03], [.105, .92, .245], '#ff9fb0', { bas: b, rz: -.18, rx: -.15 }], [S1, [.035, .2, .03], [-.105, .92, .245], '#ff9fb0', { bas: b, rz: .18, rx: -.15 }], [S0, [.045, .055, .03], [.12, .62, .43], '#2a1a22', { bas: b }], [S0, [.045, .055, .03], [-.12, .62, .43], '#2a1a22', { bas: b }], [S0, [.04, .03, .03], [0, .55, .48], '#ff7f92', { bas: b }], ...bacaklar(.15, -.18, .16, .16, .07, a)]; },
  geyik: () => { const k = '#c98a4e', a = '#f6e3c4', b = [1.0, .42], d = '#6a4428', boynuz = s => [[SL, [.035, .42, .035], [s * .16, 1.92, .5], d, { bas: b, rz: -s * .45 }], [SL, [.028, .24, .028], [s * .34, 2.06, .5], d, { bas: b, rz: s * .35 }], [SL, [.026, .2, .026], [s * .14, 1.98, .62], d, { bas: b, rx: .7 }]]; return [[S1, [.31, .32, .58], [0, .95, 0], k], [S1, [.24, .2, .46], [0, .82, .02], a], [S1, [.1, .13, .1], [0, 1.05, -.6], a], [SL, [.15, .55, .15], [0, 1.3, .5], k, { bas: b, rx: .35 }], [S1, [.18, .18, .26], [0, 1.6, .66], k, { bas: b }], [S1, [.11, .1, .14], [0, 1.54, .88], a, { bas: b }], [S0, [.05, .045, .04], [0, 1.57, 1.01], '#2a1a22', { bas: b }], [S0, [.04, .055, .035], [.15, 1.66, .78], '#2a1a22', { bas: b }], [S0, [.04, .055, .035], [-.15, 1.66, .78], '#2a1a22', { bas: b }], [S1, [.13, .06, .04], [.25, 1.72, .56], k, { bas: b, rz: .3 }], [S1, [.13, .06, .04], [-.25, 1.72, .56], k, { bas: b, rz: -.3 }], ...boynuz(1), ...boynuz(-1), ...[[.2, 1.18, -.2], [-.18, 1.2, .05], [.12, 1.24, .2], [-.2, 1.14, -.3]].map(q => [S0, [.05, .03, .06], q, '#fff3da']), ...bacaklar(.18, -.36, .34, .72, .07, k, d)]; },
  kurt: () => { const k = '#565a74', a = '#8a8ea8', b = [.86, .5]; return [[S1, [.3, .31, .56], [0, .78, -.04], k], [S1, [.35, .36, .34], [0, .84, .34], '#474a63'], [KN, [.12, .62, .12], [0, .82, -.78], k, { rx: -1.95 }], [S1, [.23, .22, .25], [0, 1.06, .7], k, { bas: b }], [KN, [.13, .36, .11], [0, 1.0, 1.0], a, { bas: b, rx: 1.57 }], [S0, [.05, .05, .05], [0, 1.03, 1.17], '#15131f', { bas: b }], [KN, [.09, .24, .06], [.14, 1.34, .64], '#474a63', { bas: b }], [KN, [.09, .24, .06], [-.14, 1.34, .64], '#474a63', { bas: b }], [S0, [.055, .045, .04], [.12, 1.12, .9], '#ffcf3a', { bas: b, isik: 1 }], [S0, [.055, .045, .04], [-.12, 1.12, .9], '#ffcf3a', { bas: b, isik: 1 }], ...bacaklar(.17, -.36, .34, .56, .085, k, a)]; },
  ayi: () => { const k = '#5a4038', a = '#8a6a55', b = [1.05, .6]; return [[S1, [.56, .56, .8], [0, 1.0, -.05], k], [S1, [.5, .5, .42], [0, 1.18, .4], '#4d362f'], [S1, [.36, .34, .34], [0, 1.4, .92], k, { bas: b }], [S1, [.18, .15, .2], [0, 1.32, 1.22], a, { bas: b }], [S0, [.07, .06, .05], [0, 1.38, 1.4], '#1a1018', { bas: b }], [S0, [.12, .12, .07], [.26, 1.7, .84], k, { bas: b }], [S0, [.12, .12, .07], [-.26, 1.7, .84], k, { bas: b }], [S0, [.055, .05, .04], [.15, 1.48, 1.2], '#ff7a3a', { bas: b, isik: 1 }], [S0, [.055, .05, .04], [-.15, 1.48, 1.2], '#ff7a3a', { bas: b, isik: 1 }], ...bacaklar(.33, -.5, .42, .62, .19, k, '#3a2822')]; },
  kus: () => [[S1, [.12, .12, .3], [0, 0, 0], '#fff'], [KN, [.05, .16, .05], [0, .02, .34], '#ffb03a', { rx: 1.57 }], [KU, [.62, .03, .24], [.38, .02, 0], '#fff', { kanat: 1 }], [KU, [.62, .03, .24], [-.38, .02, 0], '#fff', { kanat: 1 }]],
  kelebek: () => [[KU, [.03, .03, .2], [0, 0, 0], '#33222e'], [S1, [.15, .012, .13], [.15, 0, .05], '#fff', { kanat: 1 }], [S1, [.15, .012, .13], [-.15, 0, .05], '#fff', { kanat: 1 }], [S0, [.1, .012, .09], [.11, 0, -.12], '#fff', { kanat: 1 }], [S0, [.1, .012, .09], [-.11, 0, -.12], '#fff', { kanat: 1 }]],
};
const BITKI = {
  kuruA: () => { const k = '#5a4658', d = '#4a394c'; return [[D3, [.09, 1, .09], [0, .5, 0], k], [D3, [.055, .6, .055], [.2, 1.1, 0], d, { rz: -.7 }], [D3, [.05, .56, .05], [-.17, 1.18, .05], d, { rz: .6 }], [D3, [.045, .55, .045], [.02, 1.28, -.1], k, { rx: -.35 }], [D3, [.03, .36, .03], [.44, 1.42, .02], d, { rz: -.25 }], [D3, [.028, .3, .028], [-.38, 1.5, .06], d, { rz: .9 }], [D3, [.03, .34, .03], [-.05, .84, .16], d, { rx: .9 }], [D3, [.025, .28, .025], [.24, 1.44, .08], k, { rz: .3 }]]; },
  kuruB: () => { const k = '#544056', d = '#463548'; return [[D3, [.1, .8, .1], [.03, .4, 0], k, { rz: -.08 }], [D3, [.06, .75, .06], [-.2, 1.02, 0], d, { rz: .55 }], [D3, [.055, .7, .055], [.24, 1.04, .02], k, { rz: -.5 }], [D3, [.035, .42, .035], [-.5, 1.4, 0], d, { rz: 1.0 }], [D3, [.035, .4, .035], [-.3, 1.5, .04], d, { rz: .05 }], [D3, [.035, .42, .035], [.42, 1.5, 0], k, { rz: .1 }], [D3, [.03, .34, .03], [.56, 1.34, 0], d, { rz: -1.1 }]]; },
  cicekAgac: () => [[D3, [.1, .8, .1], [0, .4, 0], '#8a5a44'], [D3, [.06, .45, .06], [.16, .82, 0], '#8a5a44', { rz: -.6 }], ...[[0, 1.42, 0, .5], [.4, 1.16, .08, .36], [-.38, 1.2, -.04, .38], [.06, 1.12, .36, .34], [-.04, 1.2, -.36, .34]].map(([x, y, z, r], i) => [S0, [r, r * .85, r], [x, y, z], i % 2 ? '#ffffff' : '#f3dfe8']), ...[[.2, 1.75, .28], [-.3, 1.5, .28], [.55, 1.38, .3], [-.05, 1.42, .52], [.3, 1.3, .55]].map(q => [S8, [.07, .07, .07], q, '#fff6c8'])],
  cicek: () => [[D3, [.028, .34, .028], [0, .17, 0], '#4f9a3c'], [S8, [.1, .025, .05], [.09, .12, 0], '#5fb048', { rz: .5 }], ...[0, 1, 2, 3, 4].map(i => [S8, [.085, .035, .085], [Math.cos(i * 1.257) * .105, .37, Math.sin(i * 1.257) * .105], '#fff']), [S8, [.065, .055, .065], [0, .395, 0], '#ffc93a']],
  lale: () => [[D3, [.03, .4, .03], [0, .2, 0], '#4f9a3c'], [S8, [.05, .16, .03], [.09, .17, 0], '#5fb048', { rz: -.5 }], [S8, [.1, .13, .1], [0, .47, 0], '#fff'], [C3, [.055, .13, .055], [.05, .58, .02], '#fff'], [C3, [.055, .13, .055], [-.05, .58, -.01], '#fff']],
  cim: () => [[-.12, .05, .3, .35], [0, 0, .42, 0], [.12, -.03, .32, -.35], [.04, .1, .28, -.12]].map(([x, z, h, r]) => [C3, [.055, h, .03], [x, h / 2, z], '#fff', { rz: r }]),
  mantar: () => [[D3, [.07, .24, .07], [0, .12, 0], '#fff2dc'], [S0, [.2, .13, .2], [0, .28, 0], '#e8483a'], [S8, [.045, .03, .045], [.08, .385, .06], '#fff'], [S8, [.045, .03, .045], [-.08, .38, .05], '#fff'], [S8, [.04, .03, .04], [.01, .39, -.09], '#fff'], [D3, [.045, .15, .045], [.2, .07, .1], '#fff2dc'], [S8, [.12, .08, .12], [.2, .17, .1], '#e8483a']],
  cali: () => [[S0, [.34, .28, .32], [0, .22, 0], '#fff'], [S0, [.25, .21, .25], [.27, .16, .08], '#e8f4d8'], [S0, [.23, .2, .23], [-.26, .15, .05], '#e8f4d8'], ...[[.12, .44, .16], [-.14, .4, .2], [.3, .32, .2], [-.3, .28, .2], [.02, .3, .32]].map(q => [S8, [.05, .05, .05], q, '#ff6f8a', {}])],
};

// Yola inen kurt. Öteki düşmanlarla aynı arayüz: play, live, face. Yenilince ölmez, karanlıktan kurtulup ormana kaçar
const BOS = { uKay: { value: Array.from({ length: NK }, () => new T.Vector4()) }, uT: { value: 0 } };
export class Kurt {
  constructor(boy = 1, tur = 'kurt') {
    this.tur = tur; V.geo['h_' + tur] ||= yap((MODEL[tur] || EK[tur])()); this.o = new T.Group(); this.body = new T.Group(); this.o.add(this.body); const g = V.geo['h_' + tur].clone(); this.yur = new T.InstancedBufferAttribute(new Float32Array(3), 3); g.setAttribute('aYur', this.yur);
    this.mat = Doga.prototype.yama.call({ u: BOS }, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'hayvan'); const m = new T.InstancedMesh(g, this.mat, 1); m.setMatrixAt(0, new T.Matrix4()); m.castShadow = true; m.frustumCulled = false; this.body.add(m); this.mesh = { material: this.mat }; this.boy = boy; this.act = {};
    this.mix = { update: dt => this.kare(dt), stopAllAction: () => { this.st = ''; } }; this.basla();
  }
  basla() { this.st = 'Idle'; this.adim = this.lun = this.rec = 0; this.ph = Math.random() * 6; this.kos = 0; this.amp = 0; this.bas = 0; this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); this.body.scale.setScalar(this.boy); }
  play(n) { if (n.startsWith('Death') && !this.st.startsWith('Death')) { this.kos = 0; this.yon = this.o.position.x < 0 ? -1 : 1; } this.st = n; }
  live(dt, step = 0) { this.adim = step; this.lun = Math.max(0, (this.lun || 0) - dt * 4); this.rec = Math.max(0, (this.rec || 0) - dt * 4.5); }
  kare(dt) {
    const kac = this.st.startsWith('Death'), v = kac ? 1.6 : this.adim || 0; this.ph += dt * (v ? 5 + v * 7 : 2); this.amp += ((v ? .62 : 0) - this.amp) * Math.min(1, dt * 9); const l = this.lun > 0 ? Math.sin((1 - this.lun) * Math.PI) : 0; this.bas += ((l ? -.5 : v ? .12 : Math.sin(this.ph * .4) * .12) - this.bas) * Math.min(1, dt * 12);
    if (kac) { this.kos += dt; this.o.rotation.y = this.yon * 1.45; this.o.rotation.x = 0; this.body.position.set(0, Math.abs(Math.sin(this.ph * .5)) * .25, this.kos * 5.2); this.body.scale.setScalar(this.boy * Math.max(.001, Math.min(1, 1.9 - this.kos * 1.5))); this.mat.color.lerp(KURTAK, Math.min(1, dt * 5)); } else { this.body.position.set(0, (v ? Math.abs(Math.sin(this.ph * .5)) * .14 : 0), l * .7 - this.rec * .25); this.body.rotation.x = -l * .2; }
    this.yur.setXYZ(0, this.ph, this.amp, this.bas); this.yur.needsUpdate = true;
  }
  face(dx, dz, dt = 1) { if (!dx && !dz) return; let d = (Math.atan2(dx, dz) + (this.tur === 'yengec' ? 1.15 : 0) - this.o.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.o.rotation.y += d * Math.min(1, dt * 12); }
}
export const EK = {}; // diyar.js yengeci buraya yazar
const KURTAK = new T.Color('#c8d8ff');
export function hayvanModel(tur, renk) { V.geo['p_' + tur] ||= yap(MODEL[tur]()); const g = V.geo['p_' + tur], m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: renk, side: tur === 'kelebek' ? T.DoubleSide : T.FrontSide })); return m; } // defterdeki resimler için duran model

export class Doga {
  constructor(sc) {
    this.sc = sc; this.t = 0; this.ilk = true; const L = this.L = sc.L; this.u = { uKay: { value: Array.from({ length: NK }, () => new T.Vector4()) }, uT: { value: 0 } }; this.bahar = BAHAR[L.id] || BAHAR.kulkoy;
    const e = L.path.at(-1); this.kay = [{ x: e[0], y: e[1], R: 78, k: 1 }, ...L.spots.map(([x, y]) => ({ x, y, R: 0, k: 0, h: 0 })), { x: 200, y: 320, R: 1100, k: 0, h: 0, hepsi: 1 }];
    const b = this.renkMat = tur => this.yama(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), tur); this.canli = b('canli'); this.kuru = b('kuru'); this.dunya = this.yama(V.mat.dunya.clone(), 'canli'); this.dunyaKuru = this.yama(V.mat.dunya.clone(), 'kuru');
    for (const [n, f] of Object.entries(BITKI)) V.geo['b_' + n] ||= yap(f());
  }
  // Çizicinin gölgelendiricisine canlanmayı ekler
  yama(m, tur) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); let v = s.vertexShader.replace('#include <common>', '#include <common>\n' + ORTAK + (tur === 'zemin' ? 'attribute float yol; varying float vCan; varying float vYol;' : tur === 'hayvan' ? 'attribute vec4 aUz; attribute float aIs; attribute vec3 aYur; varying float vIs;' : tur === 'kelebek' ? 'attribute vec4 aUz;' : ''));
      const yer = 'vec2 kp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float hh = fract(sin(dot(kp, vec2(12.98, 78.23))) * 43758.54); float cc = smoothstep(.05 + .5 * hh, .4 + .5 * hh, can(kp));';
      v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + {
        zemin: 'vCan = can(position.xz); vYol = yol;',
        canli: yer + 'transformed.x += sin(uT * 1.7 + kp.x * .7 + kp.y) * .045 * position.y; transformed *= max(.0001, cc * (1. + .4 * sin(cc * 3.1416)));',
        kuru: yer + 'transformed *= max(.0001, 1. - cc);',
        hayvan: `vIs = aIs; { float a = aUz.x > 1.5 ? aYur.z : aUz.x > .5 ? sin(aYur.x) * aYur.y * aUz.y : 0.; if (aUz.x > 2.5) { float w = sin(aYur.x) * aYur.y; transformed.y += abs(position.x) * w; } else if (aUz.x > .5) { float c = cos(a), q = sin(a); vec2 d = position.yz - aUz.zw; transformed.yz = aUz.zw + vec2(d.x * c - d.y * q, d.x * q + d.y * c); } }`,
        kelebek: yer + 'transformed *= cc; if (aUz.x > 2.5) transformed.y += abs(position.x) * sin(uT * 17. + hh * 40.) * 1.1; { float a = uT * (.5 + hh * .5) + hh * 30., b = a + 1.57; transformed.xz = vec2(transformed.x * cos(b) + transformed.z * sin(b), -transformed.x * sin(b) + transformed.z * cos(b)); transformed += vec3(sin(a) * (.7 + hh), 1. + sin(uT * 2.3 + hh * 20.) * .3, cos(a) * (.6 + hh)); }',
      }[tur]); s.vertexShader = v;
      if (tur === 'zemin') { s.uniforms.uTaze = { value: new T.Color(this.bahar[0] || '#ffffff') }; s.uniforms.uOlu = { value: new T.Color(this.olu || '#9e94eb') }; s.uniforms.uTk = { value: this.bahar[0] ? .72 : 0 }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCan; varying float vYol; uniform vec3 uTaze, uOlu; uniform float uTk;').replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 r = diffuseColor.rgb; float g = dot(r, vec3(.3, .59, .11)), y = clamp(vYol, 0., 1.); vec3 olu = mix(mix(r, uOlu * (g * 1.05 + .04), .7) * .78, r * .92, y * .8), dir = mix(r, uTaze * (.45 + g * 1.75), uTk * (1. - y)); diffuseColor.rgb = mix(olu, dir, vCan); float kenar = smoothstep(.02, .3, vCan) * smoothstep(.75, .4, vCan) * (1. - y); diffuseColor.rgb += vec3(.10, .12, .02) * kenar; }`); }
      if (tur === 'hayvan') s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIs;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vIs * 1.6;'); };
    m.customProgramCacheKey = () => 'doga-' + tur; return m;
  }
  coklu(ad, list, mat, tur, golge = true) { if (!list.length) return null; const m = many(ad, list, mat); m.castShadow = golge; m.receiveShadow = false; if (golge) m.customDepthMaterial = (this.derin ||= {})[tur] ||= this.yama(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), tur); this.sc.s.add(m); return m; }
  zemin(mesh) { const p = mesh.geometry.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = clamp((25 - this.sc.near(p.getX(i) * U + 200, p.getZ(i) * U + 320)) / 6); mesh.geometry.setAttribute('yol', new T.BufferAttribute(a, 1)); this.yama(mesh.material, 'zemin'); }
  // Haritanın ağaçları: aynı yerde hem kuru hem yapraklı hâli durur, ışık hangisini büyütürse o görünür
  agaclar(bag) {
    const kuru = { b_kuruA: [], b_kuruB: [] }, yap2 = {}, cic = [], uzak = {}; let i = 0; const F = this.bahar[1];
    for (const n of ['tree_single_A', 'tree_single_B', 'tree_single_A_cut', 'tree_single_B_cut']) { for (const q of bag[n] || []) { const kes = n.endsWith('cut'), s = q[4]; i++;
        if (q[0] < -14 || q[0] > 14 || q[2] < -22) { (uzak[n] ||= []).push([q[0], q[1], q[2], q[3], s, '#6a5f7c']); continue; } // ufuktaki orman hep karanlık
        if (kes) (yap2[n + '|k'] ||= []).push(q); else kuru[i % 2 ? 'b_kuruA' : 'b_kuruB'].push([q[0], q[1], q[2], q[3], s * .95, '#ffffff']);
        if (i % 4 === 0) cic.push([q[0], q[1], q[2], q[3], s * .92, F[i / 4 % F.length | 0]]); else (yap2[kes ? 'tree_single_B|c' : n + '|c'] ||= []).push(kes ? [q[0], q[1], q[2], q[3], s, this.bahar[2]] : q); } delete bag[n]; }
    for (const n in uzak) { const m = many(n, uzak[n]); m.castShadow = false; this.sc.s.add(m); }
    this.bosluk(kuru, cic); for (const n in kuru) this.coklu(n, kuru[n], this.kuru, 'kuru'); for (const n in yap2) { const [a, t] = n.split('|'); this.coklu(a, yap2[n], t === 'c' ? this.dunya : this.dunyaKuru, t === 'c' ? 'canli' : 'kuru'); } this.coklu('b_cicekAgac', cic, this.canli, 'canli');
  }
  // Yolun ve kulelerin arasındaki boşluklar: küçük ve alçak bitkiler; hiçbiri yola ya da kule yerine taşmaz
  bosluk(kuru, cic) {
    const sc = this.sc, R = rng(sc.li * 91 + 17), F = this.bahar[1], dolu = [], uy = (x, y, m, ara) => sc.safe(x, y) > m && !(this.L.river && Math.abs(y - this.L.river) < 34) && dolu.every(q => Math.hypot(q[0] - x, q[1] - y) > ara), yer = (x, y, s, c) => [wx(x), sc.h(x, y) - .02, wz(y), R() * 6.3, s, c], nok = () => [-14 + R() * 428, 4 + R() * 622];
    const B = { cicek: [], lale: [], cim: [], mantar: [], cali: [], diken: [] };
    for (let i = 0, n = 0; i < 1500 && n < 26; i++) { const [x, y] = nok(), ic = x > 14 && x < 386; if (!uy(x, y, ic ? 41 : 30, 36) || sc.near(x, y - 24) < 31) continue; dolu.push([x, y]); n++; const s = (ic ? .74 : .95) + R() * .22; kuru[n % 2 ? 'b_kuruA' : 'b_kuruB'].push(yer(x, y, s, '#ffffff')); const q = yer(x, y, s, F[n % F.length]); cic.push(q); }
    for (let i = 0, n = 0; i < 700 && n < 30; i++) { const [x, y] = nok(); if (!uy(x, y, 36, 24)) continue; dolu.push([x, y]); n++; const s = .8 + R() * .5; B.cali.push(yer(x, y, s, ['#6fae4a', '#86c25a', '#5c9c50'][n % 3])); B.diken.push(yer(x, y, s * .42, '#e8d8f0')); }
    for (let i = 0, n = 0; i < 500 && n < 46; i++) { const [x, y] = nok(); if (!uy(x, y, 33, 9)) continue; n++; const c = F[n % F.length], lale = n % 3 === 0; for (let j = 0; j < 6; j++) { const a = R() * 6.3, d = R() * 15, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (sc.safe(u, v) > 28) B[lale ? 'lale' : 'cicek'].push(yer(u, v, .95 + R() * .5, c)); } }
    for (let i = 0, n = 0; i < 900 && n < 190; i++) { const [x, y] = nok(); if (uy(x, y, 27, 5)) { n++; B.cim.push(yer(x, y, .8 + R() * .7, ['#8fcf52', '#6fb84a', '#a8dc62'][n % 3])); } }
    for (let i = 0, n = 0; i < 400 && n < 16; i++) { const [x, y] = nok(); if (uy(x, y, 32, 14)) { n++; B.mantar.push(yer(x, y, .9 + R() * .5)); } }
    if (save.ayar.kalite === 'hafif') for (const n of ['cicek', 'lale', 'cim', 'cali']) B[n] = B[n].filter((_, i) => i % 2); // hafif görüntüde bitkiler yarıya iner
    for (const n of ['cicek', 'lale', 'cim', 'mantar']) this.coklu('b_' + n, B[n], this.canli, 'canli', false); this.coklu('b_cali', B.cali, this.canli, 'canli'); this.coklu('b_kuruB', B.diken, this.kuru, 'kuru', false); this.coklu('b_cim', B.cim.filter((_, i) => i % 3 === 0).map(q => [q[0], q[1], q[2], q[3], q[4], '#6a5a68']), this.kuru, 'kuru', false);
    V.geo.h_kelebek ||= yap(MODEL.kelebek()); const k = [...B.cicek, ...B.lale].filter((_, i) => i % 13 === 0).slice(0, 18); if (k.length) { const m = many('h_kelebek', k.map((q, i) => [q[0], q[1], q[2], 0, 1.25, ['#ffd23f', '#ff8ac0', '#8fd0ff', '#ffffff'][i % 4]]), this.yama(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#443322' }), 'kelebek')); m.castShadow = m.receiveShadow = false; sc.s.add(m); }
    this.hayvanlar(R, dolu);
  }
  hayvanlar(R, dolu) {
    const sc = this.sc, ev = [], kis = this.L.id === 'liman', deniz = ['burun', 'mercan', 'gemilik', 'gokkule', 'liman'].includes(this.L.id); // yuvalar
    for (let i = 0; i < 2500 && ev.length < 13; i++) { const x = 6 + R() * 388, y = 60 + R() * 540, m = i < 700 ? 42 : 31; if (sc.safe(x, y) < m || (i % 3 && !this.L.spots.some(q => Math.hypot(q[0] - x, q[1] - y) < 88)) || (this.L.river && Math.abs(y - this.L.river) < 44) || ev.some(q => Math.hypot(q[0] - x, q[1] - y) < (i < 1400 ? 74 : 52)) || dolu.some(q => Math.hypot(q[0] - x, q[1] - y) < 13)) continue; ev.push([x, y, sc.safe(x, y)]); }
    const H = this.hay = []; ev.sort((a, b) => b[2] - a[2]); const kur = (tur, dost, [x, y], renk, s) => H.push({ tur, dost, x, y, ex: x, ey: y, tx: x, ty: y, b: 0, s, renk, ph: R() * 6, amp: 0, bas: 0, don: R() * 6, bek: R() * 3, zip: 0, h: R() });
    ev.forEach((q, i) => { const gey = i < 2 && !deniz; kur(gey ? 'geyik' : 'tavsan', 1, q, gey ? (kis ? '#e8eef8' : '#ffffff') : kis ? '#ffffff' : ['#fff4e4', '#d8b48a', '#c8c4d0'][i % 3], gey ? .92 : 1.05); if (!gey && i % 2) kur('tavsan', 1, [q[0] + 13, q[1] + 7], kis ? '#f0f6ff' : '#f0d8b8', .8); if (i === 2) kur('ayi', 0, q, kis ? '#ffffff' : '#d8c8d8', .92); else if (i < 6) kur('kurt', 0, q, '#ffffff', .98); });
    if (kis) for (const a of H) if (a.tur === 'ayi') a.renk = '#fff';
    for (let i = 0; i < 5; i++) H.push({ tur: 'kus', dost: 1, kus: i, x: 0, y: 0, b: 0, s: .9, renk: '#ffffff', ph: i, amp: .9, bas: 0, don: 0, h: 0 }); this.kusT = -6;
    this.tur = {}; for (const a of H) (this.tur[a.tur] ||= []).push(a); this.im = {}; const z = new T.Object3D();
    for (const [n, l] of Object.entries(this.tur)) { V.geo['h_' + n] ||= yap(MODEL[n]()); const g = V.geo['h_' + n].clone(), yur = new T.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); yur.setUsage(T.DynamicDrawUsage); g.setAttribute('aYur', yur); const m = new T.InstancedMesh(g, this.hm ||= this.renkMat('hayvan'), l.length); l.forEach((a, i) => { m.setColorAt(i, new T.Color(a.renk)); m.setMatrixAt(i, z.matrix.makeScale(0, 0, 0)); }); m.castShadow = n !== 'kus'; m.frustumCulled = false; m.yur = yur; this.im[n] = m; sc.s.add(m); }
  }
  can(x, y) { let m = 0; for (const k of this.kay) if (k.r > 1) { const d = Math.hypot(k.x - x, k.y - y), q = clamp((d - k.r * .68) / (k.r * .32)); m = Math.max(m, 1 - q * q * (3 - 2 * q)); } return m; }
  oran() { const n = this.hay?.filter(a => !a.kus && a.dost) || []; return n.length ? n.reduce((t, a) => t + (this.can(a.ex, a.ey) > .5), 0) / n.length : 0; }
  dokun(x, y) { let e = null; for (const a of this.hay) if (!a.kus && a.b > .5) { const d = Math.hypot(a.x - x, a.y - y); if (d < 24 && (!e || d < e.d)) e = { a, d }; } if (!e) return null; const a = e.a, p = this.sc.put(a.x, a.y); if (a.dost) { a.zip = 1; a.bas = 0; this.sc.fx.burst(p.x, 1.1, p.z, 9, ['#ff8ac0', '#ffd23f', '#ffffff'], { v: 1.6, up: 3, size: .9, life: .8, grav: 5 }); } else { a.kac = 3; } return a; }
  tick(g, dt) {
    const sc = this.sc; this.t += dt; this.u.uT.value = this.t; const K = this.kay;
    K.forEach((k, i) => { const t = i && !k.hepsi ? g.towers[i - 1] : null; if (k.hepsi) k.h = this.zafer ? 1 : 0; else if (i) { k.h = t ? 1 : 0; if (t) k.R = Engine.canR(t); } else k.h = 1; if (g.over && !this.zafer) k.h = 0; // yenilince hayat çekilir
     
      k.k = this.ilk ? k.h : k.k + clamp(k.h - k.k, -dt * .9, dt * (k.hepsi ? .32 : .62)); const r = k.R * (1 - Math.pow(1 - k.k, 2.2)); if (i && !this.ilk && k.h > k.k && !k.hepsi && dt) for (let j = 0; j < 2; j++) { const a = Math.random() * 6.3, q = r * .8, x = k.x + Math.cos(a) * q, y = k.y + Math.sin(a) * q; if (sc.near(x, y) > 20) sc.fx.bit(wx(x), .3, wz(y), 0, 1.4 + Math.random(), 0, this.bahar[1][j % 3], .9, .9, 1.5); }
      k.r = r; this.u.uKay.value[i].set(wx(k.x), wz(k.y), r / U, 0); }); this.ilk = false; if (!this.hay) return;
    const o = this.o ||= new T.Object3D(); this.kusT += dt; if (this.kusT > 9) { this.kusT = this.oran() > .35 ? 0 : 5; this.kusY = 60 + Math.random() * 420; this.kusS = Math.random() < .5 ? 1 : -1; this.kusVar = this.kusT === 0; }
    for (const a of this.hay) {
      if (a.kus != null) { const i = a.kus, q = this.kusT * 95 - 60, s = Math.ceil(i / 2) * 22, yan = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 17; a.b = this.kusVar && this.kusT < 6.5 ? 1 : 0; a.x = 200 + this.kusS * (q - s - 230); a.y = this.kusY + yan + (q - s) * .18; a.don = this.kusS * 1.4; a.ph += dt * 9; a.amp = .55 + .35 * Math.sin(a.ph * .13); continue; }
      const c = this.can(a.ex, a.ey), var_ = a.kac > 0 ? 0 : a.dost ? c > .3 + a.h * .3 : c < .25; if (a.kac > 0) a.kac -= dt;
      let hiz = 0; if (!var_ && a.b > 0) { const s = a.x < 200 ? -1 : 1; a.kx ??= a.x + s * 70; a.ky ??= a.y - 26; a.tx = a.kx; a.ty = a.ky; hiz = a.tur === 'ayi' ? 75 : 105; a.b = Math.max(0, a.b - dt * 1.15); if (!a.b) { a.x = a.ex + s * 34; a.y = a.ey; } }
      else if (var_) { a.kx = a.ky = undefined; if (!a.b) { a.tx = a.ex; a.ty = a.ey; if (a.dost && dt) { const p = sc.put(a.x, a.y); sc.fx.burst(p.x, .5, p.z, 6, this.bahar[1], { v: 1.4, up: 2.4, size: .8, life: .7, grav: 5 }); } } a.b = Math.min(1, a.b + dt * 1.6);
        let kork = null; if (a.dost) for (const e of g.enemies) if (!e.spawn && Math.hypot(e.x - a.x, e.y - a.y) < 44) { kork = e; break; }
        a.bek -= dt; if (kork ? a.bek < 1.5 : a.bek < 0) { for (let j = 0; j < 8; j++) { const w = Math.random() * 6.3, d = 8 + Math.random() * (kork ? 34 : 24), x = a.ex + Math.cos(w) * d, y = a.ey + Math.sin(w) * d; if (sc.safe(x, y) < 27 || (kork && Math.hypot(kork.x - x, kork.y - y) < Math.hypot(kork.x - a.x, kork.y - a.y))) continue; a.tx = x; a.ty = y; break; } a.bek = 2.5 + Math.random() * 4.5; }
        hiz = a.tur === 'tavsan' ? 34 : a.tur === 'geyik' ? 17 : 19; if (kork) hiz *= 2; }
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), yur = d > 1.5 && hiz > 0; if (yur) { const q = Math.min(d, hiz * dt); a.x += dx / d * q; a.y += dy / d * q; let w = (Math.atan2(dx, dy) - a.don) % 6.2832; if (w > Math.PI) w -= 6.2832; if (w < -Math.PI) w += 6.2832; a.don += w * Math.min(1, dt * 7); }
      a.ph += dt * (yur ? (a.tur === 'tavsan' ? 11 : 4 + hiz * .11) : 2); a.amp += ((yur ? .62 : 0) - a.amp) * Math.min(1, dt * 8); a.zip = Math.max(0, a.zip - dt * 1.5);
      const ot = a.dost && !yur && a.bek > .8 && a.bek < 4.2; a.bas += ((ot ? (a.tur === 'geyik' ? 1.15 : .45) : a.dost ? 0 : Math.sin(this.t * .8 + a.h * 9) * .12) - a.bas) * Math.min(1, dt * 3);
    }
    for (const [n, l] of Object.entries(this.tur)) { const m = this.im[n]; l.forEach((a, i) => { const s = a.s * (a.b < 1 ? a.b * (1 + .3 * Math.sin(a.b * 3.14)) : 1), y = a.kus != null ? 6.4 + a.kus * .15 : sc.h(a.x, a.y) + (n === 'tavsan' ? Math.abs(Math.sin(a.ph * .5)) * .5 * a.amp : 0) + Math.sin(a.zip * Math.PI) * .9; o.position.set(wx(a.x), y, wz(a.y)); o.rotation.y = a.don + a.zip * 6.28 * (a.dost ? 1 : 0); o.scale.setScalar(Math.max(.0001, s)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.yur.setXYZ(i, a.ph, a.amp, a.bas); }); m.instanceMatrix.needsUpdate = m.yur.needsUpdate = true; }
  }
  dispose() { for (const m of [this.canli, this.kuru, this.dunya, this.dunyaKuru, this.hm, ...Object.values(this.derin || {})]) m?.dispose(); }
}
