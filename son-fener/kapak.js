// Açılış kapağı: gece, deniz, son fener ve iki kahraman. Aynı sahne hem canlı çizilir hem de yüklenirken görünen resimleri üretir (arac/kapak.js).
import * as T from './lib/three.js';
import { prop, many, Kisi } from './varlik.js';
import { alevDoku } from './sahne.js';
const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
const doku = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const yuvar = duraklar => doku(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); duraklar.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const ATES = [[-7.7, 4.3], [7.6, 4.6], [-5, 6.3], [5.1, 6.6], [-8, 7.6], [7.9, 8.2], [-5.4, 9.3], [5.6, 9.6], [-13, 4.4], [13.4, 4.8], [-18.5, 5.4], [18.8, 5]]; // iki yandaki dağlarda on iki ateş; ilk sekizi dar telefonda da görünür
const DAG = [[-6.6, 9.5, 8.5], [6.8, 10, 8.5], [-11.5, 5.5, 8], [12, 6, 8], [-18, 6, 9], [18.4, 5.6, 9], [-26, 7, 10], [26, 7.5, 10]]; // x, yükseklik, genişlik

export class Kapak {
  constructor(yanan = 0) {
    const s = this.s = new T.Scene(), r = rng(7); s.fog = new T.Fog('#2b2f6b', 30, 90); this.t = 0; this.isik = 1; this.at = 0;
    this.cam = new T.PerspectiveCamera(30, 1, .1, 200); this.cam.position.set(0, 2.9, 25.5); this.cam.lookAt(0, 3.7, 0);
    // gök: aşağısı ılık, yukarısı lacivert
    const gok = new T.Mesh(new T.PlaneGeometry(130, 90), new T.MeshBasicMaterial({ fog: false, depthWrite: false, map: doku(1024, 1024, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); [[0, '#070a26'], [.3, '#10133f'], [.5, '#27245f'], [.62, '#4d3478'], [.72, '#8a4a62'], [1, '#8a4a62']].forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) { const y = r() * h * .58, a = (1 - y / h / .62) * (.3 + r() * .7); x.fillStyle = `rgba(255,244,214,${a})`; const q = r() < .07 ? 2.1 : .9; x.beginPath(); x.arc(r() * w, y, q, 0, 7); x.fill(); }
    }) })); this.gok = gok; gok.position.set(0, 23, -70); gok.renderOrder = -5; s.add(gok);
    const isin = (o, boy, renk, a) => { const k = new T.Sprite(new T.SpriteMaterial({ map: this.pus ||= yuvar([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), color: renk, opacity: a, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); k.scale.setScalar(boy); o.add(k); return k; };
    // deniz
    const deniz = this.deniz = new T.Mesh(new T.PlaneGeometry(150, 80), new T.MeshBasicMaterial({ map: doku(512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#8a4a6c'], [.16, '#40306c'], [.5, '#1b1e50'], [1, '#0a0c2a']].forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const y = Math.pow(r(), 1.6) * h; x.fillStyle = `rgba(255,205,170,${.05 + r() * .2 * (1 - y / h)})`; x.fillRect(r() * w, y, 2 + r() * 9, 1 + y / h * 2); } }) }));
    deniz.rotation.x = -Math.PI / 2; deniz.position.set(0, -2.6, -29); s.add(deniz);
    // ufuktaki adalar ve ateşleri
    const koyu = new T.MeshBasicMaterial({ color: '#2c2358' }), koyu2 = new T.MeshBasicMaterial({ color: '#3b2b63' }); this.ates = [];
    DAG.forEach(([x, y, w], i) => { const m = prop(['mountain_A', 'mountain_B', 'mountain_C'][i % 3], i < 2 ? koyu : koyu2), b = m.geometry; b.computeBoundingBox(); const q = b.boundingBox; m.castShadow = m.receiveShadow = false; m.scale.set(w / (q.max.x - q.min.x), (y + 2.7) / q.max.y, 1.6); m.position.set(x, -2.7, i < 2 ? -46 : -50); s.add(m); });
    ATES.forEach(([x, y]) => { const q = new T.Group(); q.position.set(x, y, -43); isin(q, 2.7, '#ff8a2a', .9); isin(q, .8, '#fff2c0', 1); q.visible = false; s.add(q); this.ates.push(q); });
    this.yanan = yanan;
    // bulutlar
    this.bulut = []; for (const [x, y, z, b, h] of [[-13, 7.5, -36, 4.6, .16], [12, 10.5, -40, 5.6, -.12], [-7, 14.5, -44, 4, .1], [17, 4.6, -38, 3.6, .14], [-22, 11, -40, 5, .1]]) { const m = prop('cloud_big', new T.MeshBasicMaterial({ color: '#3d3372', transparent: true, opacity: .55, fog: false })); m.castShadow = m.receiveShadow = false; m.scale.set(b, b * .7, b); m.position.set(x, y, z); m.userData.h = h; s.add(m); this.bulut.push(m); }
    // kayalık
    const kaya = new T.CylinderGeometry(4.5, 6.3, 5, 11, 4), P = kaya.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 2.4) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + Math.sin(a * 5 + y * 3) * .1 + Math.sin(a * 9 - y * 2) * .06; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } }
    const kg = kaya.toNonIndexed(); kg.computeVertexNormals(); const K = new T.Mesh(kg, new T.MeshLambertMaterial({ color: '#6d6590' })); K.position.set(0, -2.5, 0); K.receiveShadow = true; s.add(K);
    const cim = new T.Mesh(new T.CylinderGeometry(4.55, 4.75, .34, 11), new T.MeshLambertMaterial({ color: '#7da052', flatShading: true })); cim.position.y = -.1; cim.receiveShadow = true; s.add(cim);
    s.add(many('rock_single_A', [[-3.9, 0, 1.5, .4, 2.6], [3.7, 0, 1.9, 2, 2.2], [-4.6, -1.5, 3, 1, 3], [4.7, -1.6, 2.8, 3, 3.2]]), many('rock_single_C', [[-2.9, 0, -1.6, 1, 2.4], [2.9, 0, -.6, 2, 2.1]]));
    s.add(many('tree_single_A', [[-3.4, 0, -1.2, 0, 2.3, '#8fc4b8'], [-4.1, 0, 0, 1, 1.7, '#8fc4b8'], [3.4, 0, -1.6, 2, 2.1, '#8fc4b8'], [4.05, 0, -.2, 2, 1.6, '#8fc4b8']]));
    // fener
    const f = this.f = new T.Group(), kule = prop('building_tower_base_blue'); kule.scale.setScalar(3.1); f.add(kule); const kutu = new T.Box3().setFromObject(kule), H = this.H = kutu.max.y; f.position.set(0, 0, -1.7); s.add(f);
    this.alev = [[-.5, .1, 1.5], [.55, .1, 1.5], [.02, .45, 2.5], [0, .5, 1.6]].map(([x, z, b], i) => { const a = new T.Sprite(new T.SpriteMaterial({ map: alevDoku(), transparent: true, depthWrite: false, fog: false })); a.center.set(.5, .08); a.position.set(x, H - .5, z); a.userData.b = b; a.userData.i = i; f.add(a); return a; });
    const hg = new T.Group(); hg.position.set(0, H + .5, -1.4); f.add(hg); this.hale = [isin(hg, 15, '#c85a1a', .75), isin(hg, 7, '#e89a3a', .8)]; const onh = new T.Group(); onh.position.set(0, H + .35, 1.7); f.add(onh); this.oz = isin(onh, 2.6, '#ffd070', .8);
    // ışık huzmeleri: iki yana döner
    const huzme = doku(256, 64, (x, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i += 2) { const k = Math.abs(j - h / 2) / (h / 2), u = i / w, en = .12 + u * .88, a = Math.max(0, 1 - k / en) * Math.pow(1 - u, 1.3); x.fillStyle = `rgba(255,206,110,${a * .85})`; x.fillRect(i, j, 2, 1); } });
    this.huz = [0, 1].map(() => { const g = new T.PlaneGeometry(26, 7); g.translate(13, 0, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: huzme, transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending })); m.position.set(0, H + .55, -1); f.add(m); return m; });
    // kahramanlar
    const t = this.toprak = new Kisi('sovalye', 1.12, true); t.play('2H_Melee_Idle'); t.o.position.set(-1.45, .05, 2.1); t.o.rotation.y = .22; s.add(t.o);
    const z = this.zuhre = new Kisi('buyucu', 1.05, true); z.play('Idle'); z.o.position.set(1.5, .05, 1.75); z.o.rotation.y = -.25; s.add(z.o);
    // öndeki ölüler: sırtları dönük, ışığa bakıyorlar
    const on = this.olu = [['kemik', -2.15, -2.35, 8.2, 1.2, Math.PI - .35], ['zirhli', 2.3, -2.55, 8.0, 1.25, Math.PI + .4], ['tazi', -.75, -3.1, 9.2, 1.1, Math.PI - .15], ['kemik', .95, -3.25, 9.4, 1.1, Math.PI + .2], ['hayalet', -4.3, -2.4, 7, 1.25, Math.PI - .6], ['kemik', 4.5, -2.5, 6.8, 1.25, Math.PI + .6], ['kemik', -6.6, -2.7, 6, 1.25, Math.PI - .8], ['zirhli', 6.9, -2.7, 5.8, 1.3, Math.PI + .8], ['kemik', -9, -2.8, 5, 1.25, Math.PI - .9], ['tazi', 9.3, -2.8, 5, 1.2, Math.PI + .9]].map(([n, x, y, zz, b, d], i) => { const k = new Kisi(n, b, true); k.play('Idle_Combat'); k.mix.update(i * .37); k.o.position.set(x, y, zz); k.o.rotation.y = d; k.mat.color.set('#7a76c0'); s.add(k.o); return k; });
    on.forEach(k => k.mesh.castShadow = false);
    // ışıklar
    this.gokIsik = new T.HemisphereLight('#8ea2ff', '#3a2a5a', 1.3); s.add(this.gokIsik);
    this.ay = new T.DirectionalLight('#b9c6ff', 1.1); this.ay.position.set(-6, 8, 9); s.add(this.ay);
    this.ates0 = new T.PointLight('#ff9d42', 0, 30, 1.4); this.ates0.position.set(0, H + 1, .8); s.add(this.ates0);
    this.on = new T.DirectionalLight('#ffb870', 0); this.on.position.set(1.5, 9, 7); this.on.target.position.set(0, 0, 0); this.on.castShadow = true; const c = this.on.shadow; c.mapSize.set(1024, 1024); Object.assign(c.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 26 }); c.bias = -.002; s.add(this.on, this.on.target);
    this.tick(0);
  }
  // Resimle birebir aynı kadraj: kare görüntünün ortası ekrana doldurulur
  boyut(W, H) { const k = Math.max(W, H); this.cam.aspect = 1; this.cam.setViewOffset(k, k, (k - W) / 2, (k - H) * .62, W, H); this.cam.updateProjectionMatrix(); }
  ekran(W, H) { const v = new T.Vector3(0, this.H + .4, -1.5).project(this.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
  tick(dt, sakin) {
    const t = this.t += dt, I = this.isik, p = 1 + (sakin ? 0 : Math.sin(t * 9) * .04 + Math.sin(t * 14.3) * .03), parla = 1 + this.at * 1.6;
    for (const k of [this.toprak, this.zuhre, ...this.olu]) k.mix.update(dt);
    for (const a of this.alev) { const { b, i } = a.userData, q = sakin ? 1 : 1 + Math.sin(t * (7 + i * 1.7) + i * 2) * .09; a.scale.set(b * I * (2 - q) * parla, b * 1.3 * I * q * parla, 1); a.visible = I > .02; a.material.rotation = sakin ? 0 : Math.sin(t * 5 + i) * .06; }
    this.oz.material.opacity = .8 * I * p; this.hale[0].material.opacity = .62 * I * p; this.hale[1].material.opacity = .85 * I * p; this.hale.forEach((h, i) => h.scale.setScalar([15, 7][i] * parla));
    this.huz.forEach((h, i) => { const a = Math.sin(t * .22 + .5) * .3 + .22; h.rotation.z = i ? Math.PI - a * .8 : a; h.material.opacity = .62 * I * p; });
    this.ates0.intensity = 70 * I * p * parla; this.on.intensity = 3 * I; this.gokIsik.intensity = .75 + I * .5; this.gok.material.color.setScalar(.5 + I * .5); this.deniz.material.color.setScalar(.5 + I * .5); this.ay.intensity = .8 + I * .3;
    this.bulut.forEach(b => { b.position.x += b.userData.h * dt * 2; if (Math.abs(b.position.x) > 34) b.position.x *= -.98; });
    this.ates.forEach((q, i) => { const acik = i < this.yanan && t > .5 + i * .28; q.visible = acik; if (acik) q.scale.setScalar(Math.min(1, (t - .5 - i * .28) * 2.2) * (sakin ? 1 : 1 + Math.sin(t * 6 + i * 3) * .1)); });
  }
  dispose() { this.s.traverse(o => { if (o.isMesh || o.isSprite) { const m = [].concat(o.material); m.forEach(x => { if (x.map && x.map !== alevDoku() && x.map.isCanvasTexture) x.map.dispose(); if (x.type === 'MeshBasicMaterial') x.dispose(); }); } if (o.isLight) o.dispose?.(); }); }
}
