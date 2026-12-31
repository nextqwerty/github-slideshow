// Modelleri yükler ve telefonda hızlı çizilecek hâle getirir.
import * as T from './lib/three.js';
export const V = { geo: {}, mat: {}, chr: {}, anim: {} };

const float = (a, n) => { const o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) o[i * n + k] = a.getComponent(i, k); return new T.BufferAttribute(o, n); };
function plain(mesh, M) { // sıkıştırılmış geometriyi düz sayılara açar, M ile taşır
  const s = mesh.geometry, g = new T.BufferGeometry();
  g.setAttribute('position', float(s.attributes.position, 3)); g.setAttribute('normal', float(s.attributes.normal, 3)); g.setAttribute('uv', float(s.attributes.uv, 2));
  g.setIndex(s.index ? Array.from(s.index.array) : Array.from({ length: s.attributes.position.count }, (_, i) => i)); g.applyMatrix4(M); return g;
}

// Bir karakterin bütün parçalarını (gövde, şapka, silah) tek modele kaynatır
function weld(gltf, mat, glow, extra) {
  const root = gltf.scene, skins = [], rigid = []; root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isSkinnedMesh) skins.push(o); else if (o.isMesh) rigid.push(o); });
  const sk = skins[0].skeleton, idx = n => sk.bones.findIndex(b => b.name === n), parts = { body: [], eye: [] };
  for (const m of skins) {
    const g = plain(m, new T.Matrix4()), map = m.skeleton.bones.map(b => idx(b.name)), a = m.geometry.attributes.skinIndex, J = new Uint16Array(a.count * 4);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < 4; k++) J[i * 4 + k] = Math.max(0, map[a.getComponent(i, k)]);
    g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', float(m.geometry.attributes.skinWeight, 4));
    (/Eyes/.test(m.name) ? parts.eye : parts.body).push(g);
  }
  const pin = (mesh, bone, local) => {
    const j = idx(bone); if (j < 0) return; const g = plain(mesh, sk.boneInverses[j].clone().invert().multiply(local)), n = g.attributes.position.count;
    const J = new Uint16Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { J[i * 4] = j; W[i * 4] = 1; }
    g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); parts.body.push(g);
  };
  for (const m of rigid) { m.updateMatrix(); pin(m, m.parent.name, m.matrix); }
  for (const [mesh, bone] of extra || []) pin(mesh, bone, mesh.matrixWorld);
  const list = [T.mergeGeometries(parts.body)]; if (parts.eye.length) list.push(T.mergeGeometries(parts.eye));
  const g = T.mergeGeometries(list, true), mesh = new T.SkinnedMesh(g, parts.eye.length ? [mat, glow] : mat), keep = skins[0].parent;
  [...skins, ...rigid].forEach(m => m.removeFromParent()); mesh.name = 'govde'; keep.add(mesh); mesh.bind(sk, new T.Matrix4());
  mesh.castShadow = true; mesh.frustumCulled = false; return root;
}

export async function load(progress) {
  const names = ['dunya', 'silah', 'sovalye', 'okcu', 'buyucu', 'asker', 'kemik', 'tazi', 'zirhli', 'hayalet', 'anim_insan', 'anim_iskelet'], tex = ['dunya', 'sovalye', 'okcu', 'buyucu', 'asker', 'iskelet'];
  let done = 0; const tick = p => { done++; progress(done / (names.length + tex.length)); return p; };
  const L = new T.GLTFLoader(), TL = new T.TextureLoader(), g = {}, t = {};
  await Promise.all([...names.map(async n => { g[n] = tick(await L.loadAsync(`model/${n}.glb`)); }), ...tex.map(async n => { const x = t[n] = tick(await TL.loadAsync(`model/${n}.png`)); x.flipY = false; x.colorSpace = T.SRGBColorSpace; })]);
  for (const n of tex) V.mat[n] = new T.MeshLambertMaterial({ map: t[n] });
  V.mat.goz = new T.MeshBasicMaterial({ color: '#7dffb0' });
  g.dunya.scene.updateMatrixWorld(true);
  for (const k of [...g.dunya.scene.children]) {
    const inv = k.matrixWorld.clone().invert(), l = []; k.traverse(o => { if (o.isMesh) l.push(plain(o, inv.clone().multiply(o.matrixWorld))); });
    if (l.length) V.geo[k.name] = l.length > 1 ? T.mergeGeometries(l) : l[0];
  }
  g.silah.scene.updateMatrixWorld(true); const arm = (n, bone) => { const o = []; g.silah.scene.getObjectByName('S_' + n).traverse(m => { if (m.isMesh) o.push([m, bone]); }); return o; };
  for (const n of ['sovalye', 'okcu', 'buyucu', 'asker']) V.chr[n] = weld(g[n], V.mat[n]);
  const ex = { kemik: arm('Skeleton_Blade', 'handslotr'), zirhli: [...arm('Skeleton_Axe', 'handslotr'), ...arm('Skeleton_Shield_Large_A', 'handslotl')], hayalet: arm('Skeleton_Staff', 'handslotr'), tazi: arm('Skeleton_Blade', 'handslotr') };
  for (const n of ['kemik', 'tazi', 'zirhli', 'hayalet']) V.chr[n] = weld(g[n], V.mat.iskelet, V.mat.goz, ex[n]);
  for (const a of ['insan', 'iskelet']) for (const c of g['anim_' + a].animations) V.anim[a + ':' + c.name] = c;
}

export const prop = (name, mat = V.mat.dunya) => { const m = new T.Mesh(V.geo[name], mat); m.castShadow = m.receiveShadow = true; return m; };

// Aynı modelden yüzlercesi tek çizimde. list: [x,y,z,dönüş,boy,renk?]
export function many(name, list, mat = V.mat.dunya) {
  const m = new T.InstancedMesh(V.geo[name], mat, list.length), o = new T.Object3D(), c = new T.Color();
  list.forEach(([x, y, z, r, s, col], i) => { o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (col) m.setColorAt(i, c.set(col)); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}

// Animasyonlu karakter
const ES = { Idle_Combat: '2H_Melee_Idle', Running_C: 'Running_A', Walking_D_Skeletons: 'Walking_A', Spawn_Ground_Skeletons: 'Lie_StandUp', Hit_A: 'Idle', Taunt: 'Cheer', Death_B: 'Death_A', Death_C_Skeletons: 'Death_A', Spellcasting: 'Spellcast_Raise' }; // insan bedenli düşmanların hareketleri
export class Kisi {
  constructor(name, scale, own) {
    this.name = name; this.fam = V.chr[name].getObjectByName('govde').material.length ? 'iskelet:' : 'insan:';
    this.o = new T.Group(); const s = T.cloneSkinned(V.chr[name]); s.scale.setScalar(scale); this.o.add(s); this.body = s; this.mesh = s.getObjectByName('govde');
    if (own) { const m = this.mesh.material; this.mesh.material = Array.isArray(m) ? m.map(x => x.clone()) : m.clone(); }
    this.mix = new T.AnimationMixer(s); this.act = {}; this.cur = null;
  }
  get mat() { const m = this.mesh.material; return Array.isArray(m) ? m[0] : m; }
  play(n, { once = false, speed = 1, fade = 0.15, again = false } = {}) {
    const a = this.act[n] || (this.act[n] = this.mix.clipAction(V.anim[this.fam + n] || V.anim[this.fam + ES[n]])); a.timeScale = speed;
    if (this.cur === a && !again) return a;
    a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat); a.clampWhenFinished = once; a.play();
    if (this.cur && this.cur !== a) { fade ? this.cur.crossFadeTo(a, fade, false) : this.cur.stop(); } this.cur = a; return a;
  }
  // Hazır animasyonun üstüne eklenen can: sekme, eğilme, hamle ve darbe sarsıntısı
  live(dt, step = 0, lean = 0) {
    this.ph = (this.ph || Math.random() * 6) + dt * step * 9; this.rec = Math.max(0, (this.rec || 0) - dt * 4.5); this.lun = Math.max(0, (this.lun || 0) - dt * 4); this.ln = (this.ln || 0) + (lean - (this.ln || 0)) * Math.min(1, dt * 9);
    const b = this.body, s = this.s0 ||= b.scale.x, l = Math.sin((1 - this.lun) * Math.PI) * (this.lun > 0 ? 1 : 0), q = Math.sin(this.ph), h = step ? Math.abs(q) * .13 * Math.min(1.4, step) : 0;
    b.position.set(0, h, l * .5 - this.rec * .28); b.rotation.set(this.ln + l * .28 - this.rec * .5, 0, step ? q * .085 : 0); const k = this.rec * .16 + (step ? (1 - Math.abs(q)) * .05 : 0); b.scale.set(s * (1 + k), s * (1 - k), s * (1 + k));
  }
  face(dx, dz, dt = 1) { if (!dx && !dz) return; const w = Math.atan2(dx, dz); let d = (w - this.o.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.o.rotation.y += d * Math.min(1, dt * 12); }
}
