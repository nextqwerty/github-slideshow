// Parçacık, ışıltı, şimşek ve halka efektleri. Hepsi havuzdan gelir, oyun sırasında yeni nesne yaratılmaz.
import * as T from './lib/three.js';
const N = 420, S = 110;
export class Efekt {
  constructor(scene) {
    const g = new T.TetrahedronGeometry(0.11, 1); this.bits = new T.InstancedMesh(g, new T.MeshBasicMaterial(), N); this.bits.frustumCulled = false; scene.add(this.bits);
    this.p = Array.from({ length: N }, () => ({ l: 0 })); this.i = 0; this.o = new T.Object3D(); this.c = new T.Color();
    const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) { this.bits.setMatrixAt(i, z); this.bits.setColorAt(i, this.c); }
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const k = cv.getContext('2d'), d = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, '#fff'); d.addColorStop(.25, 'rgba(255,255,255,.65)'); d.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = d; k.fillRect(0, 0, 64, 64);
    this.tex = new T.CanvasTexture(cv);
    this.sp = Array.from({ length: S }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: this.tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.visible = false; s.l = 0; scene.add(s); return s; }); this.si = 0;
    const rg = new T.RingGeometry(0.78, 1, 48).rotateX(-Math.PI / 2), dg = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    this.rings = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(i % 2 ? dg : rg, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.visible = false; m.l = 0; scene.add(m); return m; });
    const ag = new T.RingGeometry(0.5, 1, 22, 1, -1.25, 2.5).rotateX(-Math.PI / 2); this.arcs = Array.from({ length: 12 }, () => { const m = new T.Mesh(ag, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); m.visible = false; m.l = 0; scene.add(m); return m; }); this.ai = 0;
    const bg = new T.BoxGeometry(1, 1, 1).translate(0, 0, 0.5); this.beams = Array.from({ length: 36 }, () => { const m = new T.Mesh(bg, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.visible = false; m.l = 0; scene.add(m); return m; }); this.bi = 0;
  }
  bit(x, y, z, vx, vy, vz, col, size = 1, life = 0.6, grav = 9) { Object.assign(this.p[this.i], { x, y, z, vx, vy, vz, size, l: life, L: life, grav, r: Math.random() * 6 }); this.bits.setColorAt(this.i, this.c.set(col)); this.bits.instanceColor.needsUpdate = true; this.i = (this.i + 1) % N; }
  burst(x, y, z, n, cols, { v = 3, up = 3, size = 1, life = 0.6, grav = 9 } = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (0.3 + Math.random() * 0.8); this.bit(x, y, z, Math.cos(a) * q, up * (0.4 + Math.random() * 0.8), Math.sin(a) * q, cols[i % cols.length], size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.7), grav); } }
  glow(x, y, z, size, col, life = 0.3, grow = 1.5, vy = 0) { const s = this.sp[this.si]; this.si = (this.si + 1) % S; s.position.set(x, y, z); s.material.color.set(col); s.l = s.L = life; s.s0 = size; s.grow = grow; s.vy = vy; s.visible = true; s.scale.setScalar(size); return s; }
  ring(x, y, z, r, col, life = 0.4, disc = false) { const m = this.rings.find((q, i) => q.l <= 0 && (i % 2 === 1) === disc); if (!m) return; m.position.set(x, y, z); m.r = r; m.l = m.L = life; m.material.color.set(col); m.visible = true; m.scale.setScalar(0.01); }
  arc(x, y, z, dx, dz, r, col, life = 0.2) { const m = this.arcs[this.ai]; this.ai = (this.ai + 1) % this.arcs.length; m.position.set(x, y, z); m.a = Math.atan2(-dz, dx); m.r = r; m.l = m.L = life; m.dir = this.ai % 2 ? 1 : -1; m.material.color.set(col); m.visible = true; }
  beam(a, b, w, col, life = 0.16) { const m = this.beams[this.bi]; this.bi = (this.bi + 1) % this.beams.length; m.position.copy(a); m.lookAt(b); m.scale.set(w, w, a.distanceTo(b)); m.w = w; m.material.color.set(col); m.l = m.L = life; m.visible = true; }
  bolt(a, b, col, w = 0.09) { let p = a.clone(); const n = 5; for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(0.65)); this.beam(p, q, w * 2.4, col, 0.2); this.beam(p, q, w, '#ffffff', 0.14); p = q; } }
  tick(dt) {
    for (let i = 0; i < N; i++) { const p = this.p[i]; if (p.l <= 0) continue; p.l -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.05 && p.grav > 0) { p.y = 0.05; p.vy *= -0.4; p.vx *= 0.6; p.vz *= 0.6; }
      this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.r + p.l * 7, p.r + p.l * 5, 0); this.o.scale.setScalar(p.l > 0 ? p.size * Math.min(1, p.l / p.L * 2) : 0); this.o.updateMatrix(); this.bits.setMatrixAt(i, this.o.matrix); }
    this.bits.instanceMatrix.needsUpdate = true;
    for (const s of this.sp) if (s.l > 0) { s.l -= dt; const k = Math.max(0, s.l / s.L); s.material.opacity = k; s.position.y += s.vy * dt; s.scale.setScalar(s.s0 * (1 + (s.grow - 1) * (1 - k))); if (s.l <= 0) s.visible = false; }
    for (const m of this.rings) if (m.l > 0) { m.l -= dt; const k = Math.max(0, m.l / m.L); m.material.opacity = k * 0.75; m.scale.setScalar(m.r * (1 - k * k * k) + 0.05); if (m.l <= 0) m.visible = false; }
    for (const m of this.arcs) if (m.l > 0) { m.l -= dt; const k = Math.max(0, m.l / m.L); m.material.opacity = k; m.rotation.y = m.a + (k - 0.5) * 1.6 * m.dir; m.scale.setScalar(m.r * (1.15 - k * 0.3)); if (m.l <= 0) m.visible = false; }
    for (const m of this.beams) if (m.l > 0) { m.l -= dt; const k = Math.max(0, m.l / m.L); m.material.opacity = k; m.scale.x = m.scale.y = m.w * k; if (m.l <= 0) m.visible = false; }
  }
}
