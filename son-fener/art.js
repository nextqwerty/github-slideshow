// Bütün çizimler. Işık sol üstten gelir; her nesnenin yerde düz bir gölgesi vardır.
const Art = (() => {
  const TAU = Math.PI * 2;
  const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const ell = (c, x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  const poly = (c, p, f) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const line = (c, x1, y1, x2, y2, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const shadow = (c, x, y, w) => ell(c, x + w * 0.25, y, w, w * 0.38, 'rgba(18,30,48,.3)');
  const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;

  const glowImg = {};
  function glow(c, x, y, r, col, a = 1) {
    let g = glowImg[col];
    if (!g) {
      g = glowImg[col] = document.createElement('canvas'); g.width = g.height = 128;
      const k = g.getContext('2d'), d = k.createRadialGradient(64, 64, 0, 64, 64, 64);
      d.addColorStop(0, `rgba(${col},.85)`); d.addColorStop(0.35, `rgba(${col},.32)`); d.addColorStop(1, `rgba(${col},0)`);
      k.fillStyle = d; k.fillRect(0, 0, 128, 128);
    }
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.restore();
  }

  let fogImg;
  function fog(c, x, y, a, b, alpha) {
    if (!fogImg) { fogImg = document.createElement('canvas'); fogImg.width = fogImg.height = 128; const k = fogImg.getContext('2d'), d = k.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(38,36,66,1)'); d.addColorStop(.5, 'rgba(38,36,66,.6)'); d.addColorStop(1, 'rgba(38,36,66,0)'); k.fillStyle = d; k.fillRect(0, 0, 128, 128); }
    c.save(); c.globalAlpha *= alpha; c.drawImage(fogImg, x - a, y - b, a * 2, b * 2); c.restore();
  }
  function tree(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s);
    shadow(c, 0, 0, 13); rr(c, -2.5, -10, 5, 11, 1, '#5a3b35');
    circ(c, 0, -21, 13, col); circ(c, -8, -14, 9, col); circ(c, 8, -14, 9, col);
    c.globalAlpha = 0.22; circ(c, -5, -25, 7.5, '#fff3c4'); circ(c, -10, -16, 4.5, '#fff3c4');
    c.globalAlpha = 0.2; ell(c, 5, -9, 11, 4, '#10203c'); c.restore();
  }
  function pine(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 0, 0, 11); rr(c, -2, -7, 4, 8, 1, '#4d3535');
    for (const [yy, w] of [[-5, 13], [-15, 10.5], [-25, 7.5]]) {
      poly(c, [[-w, yy], [0, yy - 18], [w, yy]], col);
      c.globalAlpha = 0.2; poly(c, [[-w, yy], [0, yy - 18], [-1, yy]], '#e9ffd8'); c.globalAlpha = 1;
    }
    c.restore();
  }
  function rock(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 0, 0, 10);
    poly(c, [[-10, 1], [-8, -8], [-1, -12], [7, -8], [10, 1]], '#7d7a86'); poly(c, [[-10, 1], [-8, -8], [-1, -12], [-2, -3]], '#aaa5a8'); c.restore();
  }
  function house(c, x, y, s, lit, roof = '#c7483b') {
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 2, 1, 17);
    c.fillStyle = lit ? '#f3dfbd' : '#59646b'; c.fillRect(-13, -15, 26, 16);
    c.fillStyle = 'rgba(40,30,60,.18)'; c.fillRect(3, -15, 10, 16);
    poly(c, [[-17, -14], [-9, -29], [9, -29], [17, -14]], lit ? roof : '#3b4650'); poly(c, [[-17, -14], [-9, -29], [-2, -29], [-6, -14]], lit ? 'rgba(255,225,180,.28)' : 'rgba(255,255,255,.05)');
    rr(c, -3, -9, 6, 10, [3, 3, 0, 0], lit ? '#6b3d33' : '#2b343c');
    for (const wx of [-10, 6]) rr(c, wx, -10, 5, 5, 1, lit ? '#ffd35e' : '#27303a');
    c.restore();
  }
  function person(c, x, y, col, t) {
    const b = Math.abs(Math.sin(t * 5)) * 1.5; ell(c, x + 1, y, 4, 1.6, 'rgba(18,30,48,.3)');
    rr(c, x - 3, y - 9 - b, 6, 9, 3, col); circ(c, x, y - 11 - b, 2.8, '#eab48d');
  }
  function lighthouse(c, x, y, s, lit, t = 0) { // Fener
    c.save(); c.translate(x, y); c.scale(s, s);
    shadow(c, 4, 2, 25); ell(c, 0, 1, 24, 9, '#6d6878'); ell(c, 0, -3, 22, 8, '#928b94');
    poly(c, [[-14, -3], [-9, -54], [9, -54], [14, -3]], '#efe3d0');
    poly(c, [[-12.9, -15], [-11.8, -27], [11.8, -27], [12.9, -15]], '#d4513f'); poly(c, [[-10.7, -38], [-9.7, -47], [9.7, -47], [10.7, -38]], '#d4513f');
    poly(c, [[4, -3], [3, -54], [9, -54], [14, -3]], 'rgba(50,30,70,.22)');
    rr(c, -4, -13, 8, 11, [4, 4, 0, 0], '#4b2f38'); rr(c, -13, -58, 26, 5, 2, '#4b3b49');
    rr(c, -8, -73, 16, 15, 2, lit ? '#fff0b0' : '#3b4555');
    if (lit) { const f = 1 + Math.sin(t * 9) * 0.1; c.fillStyle = '#ff9238'; c.beginPath(); c.moveTo(0, -73 - 0 * f); c.quadraticCurveTo(7 * f, -63, 0, -59); c.quadraticCurveTo(-7 * f, -63, 0, -73); c.fill(); }
    line(c, -8, -73, -8, -58, 1.6, '#4b3b49'); line(c, 8, -73, 8, -58, 1.6, '#4b3b49');
    poly(c, [[-12, -72], [0, -86], [12, -72]], '#a53a35'); poly(c, [[-12, -72], [0, -86], [-2, -72]], '#dc6a51'); circ(c, 0, -87, 2, '#ffd87a');
    c.restore();
    if (lit) glow(c, x, y - 65 * s, (72 + Math.sin(t * 3) * 4) * s, '255,190,90', lit === true ? 0.9 : lit);
  }

  function pad(c, x, y, t, on) {
    ell(c, x + 2, y + 3, 19, 11, 'rgba(18,30,48,.3)'); ell(c, x, y, 18, 10.5, '#77707c'); ell(c, x, y - 2.5, 18, 10.5, '#aaa09f'); ell(c, x, y - 2.5, 12.5, 7, '#8b838a');
    const a = 0.55 + Math.sin(t * 3 + x) * 0.25;
    c.save(); c.globalAlpha = on ? 1 : a; line(c, x - 4.5, y - 2.5, x + 4.5, y - 2.5, 2.4, '#fff0be'); line(c, x, y - 5.8, x, y + 0.8, 2.4, '#fff0be'); c.restore();
  }
  function tower(c, x, y, t, time) {
    const l = t.lvl, h = 20 + l * 4, k = t.fire > 0 ? 2 : 0, ca = Math.cos(t.ang), sa = Math.sin(t.ang) * 0.6;
    shadow(c, x + 3, y + 1, 19); ell(c, x, y, 18, 10, '#77707c'); ell(c, x, y - 2.5, 17, 9.5, '#a59b9d');
    const wall = { okcu: '#b98455', top: '#6f7482', buz: '#79b7c9', buyu: '#85588f' }[t.type], top = y - h;
    poly(c, [[x - 12, y - 2], [x - 9.5, top], [x + 9.5, top], [x + 12, y - 2]], wall);
    poly(c, [[x - 12, y - 2], [x - 9.5, top], [x - 4, top], [x - 5, y - 1]], 'rgba(255,240,210,.3)');
    poly(c, [[x + 4, y - 1], [x + 3, top], [x + 9.5, top], [x + 12, y - 2]], 'rgba(30,20,60,.25)');
    if (t.type === 'okcu') {
      ell(c, x, top, 13, 6, '#8a5b3c'); ell(c, x, top - 2, 12, 5, '#d8a56c');
      circ(c, x, top - 8, 4.6, t.branch === 1 ? '#c7483b' : '#33745a'); circ(c, x + ca * 2, top - 7, 2.7, '#eab48d');
      c.save(); c.translate(x + ca * 7, top - 5 + sa * 7); c.rotate(t.ang); c.strokeStyle = '#573322'; c.lineWidth = 2.2; c.beginPath(); c.arc(-3, 0, l === 2 ? 9 : 7, -1.2, 1.2); c.stroke(); line(c, -6 - k, 0, 5 - k, 0, 1.4, '#fff3d2'); c.restore();
    } else if (t.type === 'top') {
      ell(c, x, top, 13, 6.5, '#494e5e'); const w = 10 + l * 1.5;
      line(c, x - ca * 3, top - 5 - sa * 3, x + ca * (15 - k * 2), top - 5 + sa * (15 - k * 2), w, '#333849'); line(c, x, top - 7, x + ca * (13 - k * 2), top - 7 + sa * 13, 2.5, '#7c8396');
      circ(c, x + ca * (16 - k * 2), top - 5 + sa * (16 - k * 2), w / 2 - 1.5, t.branch === 1 ? '#ff7a35' : '#171b28');
    } else if (t.type === 'buz') {
      const b = Math.sin(time * 2 + x) * 1.5; ell(c, x, top, 11, 5, '#4a8ba6');
      for (const [dx, s] of l ? [[-7, .55], [7, .55], [0, 1]] : [[0, 1]]) { const q = top - 3 + (dx ? 0 : b), H = 21 * s + l * 2, W = 7 * s;
        poly(c, [[x + dx - W, q - H * .45], [x + dx, q - H], [x + dx + W, q - H * .45], [x + dx, q]], '#a7ecf5'); poly(c, [[x + dx - W, q - H * .45], [x + dx, q - H], [x + dx, q]], '#e9ffff'); }
      glow(c, x, top - 12, 24 + l * 4, '120,225,255', 0.55);
    } else {
      const b = Math.sin(time * 2.4 + x) * 2; poly(c, [[x - 13, top + 2], [x - 8, top - 6], [x + 8, top - 6], [x + 13, top + 2]], '#4f3157');
      line(c, x - 8, top - 5, x - 9, top - 15, 2.5, '#e2b65b'); line(c, x + 8, top - 5, x + 9, top - 15, 2.5, '#e2b65b');
      const o = t.branch === 1 ? '#ffd35e' : '#ff8fb1'; circ(c, x, top - 16 + b, 6 + l * 0.8, o); circ(c, x - 2, top - 18 + b, 2.2, '#fff');
      glow(c, x, top - 16 + b, 25 + l * 5 + k * 5, t.branch === 1 ? '255,205,90' : '255,120,165', 0.7);
    }
    for (let i = 0; i <= l; i++) circ(c, x - l * 3.5 + i * 7, y + 4, 2.2, l === 2 ? '#ffcf55' : '#fff0be');
  }

  function enemy(c, e, time) {
    const S = DATA.enemies[e.type], r = S.r, frozen = e.stun > 0, w = frozen ? 0 : Math.sin(time * (e.type === 'kosucu' ? 16 : 8) + e.id);
    const x = e.x + e.off * 0.5, y = e.y + e.off * 0.6;
    shadow(c, x, y + 2, r * 0.95);
    c.save(); c.translate(x, y); c.scale(e.face < 0 ? -1 : 1, 1);
    const body = e.hit > 0 ? '#fff' : null, eye = (px, py, s = 1.8) => circ(c, px, py, s, '#ffe36b');
    if (e.type === 'golge') {
      c.fillStyle = body || '#3a2d56'; c.beginPath(); c.moveTo(-9, 1); c.quadraticCurveTo(-11, -20 + w, 1, -23 + w); c.quadraticCurveTo(11, -18 + w, 9, 1);
      c.lineTo(5, -2 + w); c.lineTo(1, 2); c.lineTo(-4, -2 - w); c.closePath(); c.fill();
      ell(c, 3, -13 + w, 5.5, 5, body || '#1b1530'); eye(2, -13 + w); eye(6, -13 + w); line(c, -7, -8, -12, -4 + w * 2, 3, body || '#3a2d56');
    } else if (e.type === 'kosucu') {
      for (const lx of [-7, -3, 4, 7]) line(c, lx, -6, lx + w * (lx % 2 ? 4 : -4), 1, 2.6, body || '#33203a');
      ell(c, 0, -8, 11, 5, body || '#54305a'); poly(c, [[7, -10], [9, -18], [13, -13], [18, -9], [10, -6]], body || '#54305a'); line(c, -10, -9, -17, -14 + w, 2.6, body || '#54305a'); eye(12, -11.5, 1.5);
    } else if (e.type === 'zirhli') {
      line(c, -5, -5, -5 + w * 2, 1, 5, '#262b3a'); line(c, 5, -5, 5 - w * 2, 1, 5, '#262b3a');
      rr(c, -12, -24, 24, 21, 8, body || '#59657a'); rr(c, -12, -24, 9, 21, 7, body || '#8794a5'); poly(c, [[-12, -20], [-18, -26], [-9, -25]], '#c9c2b3'); poly(c, [[12, -20], [18, -26], [9, -25]], '#c9c2b3');
      rr(c, 0, -19, 11, 5, 2, '#1c2130'); eye(4, -16.5); eye(8.5, -16.5); circ(c, 1, -9, 3, '#c7483b');
    } else if (e.type === 'yarasa') {
      c.translate(0, -16 + w * 2); const f = frozen ? 0 : Math.sin(time * 18 + e.id) * 8;
      for (const s of [-1, 1]) poly(c, [[0, 0], [s * 9, -8 - f], [s * 20, -3 - f], [s * 14, 1 - f * .4], [s * 10, 4], [s * 5, 3]], body || '#6b3346');
      ell(c, 0, 0, 6, 7, body || '#43243b'); poly(c, [[-5, -4], [-5, -11], [-1, -6]], '#43243b'); poly(c, [[5, -4], [5, -11], [1, -6]], '#43243b'); eye(-1, -2, 1.5); eye(3, -2, 1.5);
    } else {
      const b = w * 1.2; poly(c, [[-22, 2], [-26, -30 + b], [-8, -46 + b], [14, -42 + b], [22, 2]], body || '#5c2136');
      line(c, -8, -10, -8 + w * 3, 2, 10, '#22202f'); line(c, 9, -10, 9 - w * 3, 2, 10, '#22202f');
      rr(c, -18, -44 + b, 36, 36, 11, body || '#343447'); rr(c, -18, -44 + b, 12, 36, 10, body || '#565a70'); circ(c, 4, -24 + b, 6, '#d4513f'); circ(c, 4, -24 + b, 3, '#ffd35e');
      rr(c, -9, -59 + b, 22, 20, 8, body || '#43465a'); poly(c, [[-8, -53 + b], [-20, -68 + b], [-3, -59 + b]], '#d9cbb0'); poly(c, [[11, -53 + b], [23, -68 + b], [6, -59 + b]], '#d9cbb0');
      rr(c, 0, -53 + b, 13, 6, 2, '#14141f'); eye(4, -50 + b, 2.2); eye(10, -50 + b, 2.2);
      line(c, 20, -28 + b, 27, -56 + b + w * 3, 5, '#6b4a3b'); poly(c, [[20, -58 + b], [38, -70 + b], [40, -52 + b], [27, -48 + b]], '#9ba3b0');
    }
    c.restore();
    const top = y - (e.type === 'boss' ? 76 : e.type === 'yarasa' ? 32 : 30), bw = e.type === 'boss' ? 54 : 22;
    if (frozen) { c.save(); c.globalAlpha = 0.5; ell(c, x, y - r, r * 1.3, r * 1.6, '#bdf3ff'); c.restore(); } else if (e.slowT > 0) glow(c, x, y - r, r * 2, '110,210,255', 0.6);
    if (e.burnT > 0) glow(c, x, y - r, r * 2.4, '255,120,40', 0.8);
    if (e.hp < e.max) { rr(c, x - bw / 2 - 1, top - 1, bw + 2, 5, 2, '#1d1a2c'); rr(c, x - bw / 2, top, Math.max(1, bw * e.hp / e.max), 3, 1.5, '#ff6a4d'); }
  }

  function hero(c, H, time) {
    if (H.dead) return;
    const w = H.moving ? Math.sin(time * 13) : 0, b = H.moving ? Math.abs(w) * 2 : Math.sin(time * 2.5) * 0.7, { x, y } = H;
    ell(c, x, y + 1, 16, 7.5, 'rgba(255,224,130,.28)'); shadow(c, x, y + 2, 11);
    c.save(); c.translate(x, y); c.scale(H.face < 0 ? -1 : 1, 1);
    poly(c, [[-4, -21 - b], [-14 - w * 2, -1], [-3, -2], [3, -20 - b]], '#d4513f');
    line(c, -3, -6, -3 + w * 4, 1, 4.4, '#3a4356'); line(c, 4, -6, 4 - w * 4, 1, 4.4, '#3a4356');
    rr(c, -7, -21 - b, 14, 16, 5, '#e9e2d0'); rr(c, 1, -21 - b, 6, 16, 4, '#bdb7b4'); rr(c, -7, -10 - b, 14, 3, 1, '#a8692e');
    circ(c, 1, -26 - b, 6.6, '#eab48d'); c.fillStyle = '#5b3023'; c.beginPath(); c.arc(0, -27.5 - b, 7.2, Math.PI * 0.9, TAU * 0.98); c.fill(); circ(c, 4, -25.5 - b, 1, '#2b1d2c');
    const a = H.swing > 0 ? 1.4 - H.swing * 11 : -0.7; c.translate(7, -14 - b); c.rotate(a);
    line(c, 0, 0, 20, 0, 3.6, '#fff8e4'); line(c, 0, 1, 19, 1, 1.2, '#a8b8c4'); line(c, 3, -4, 3, 4, 2.6, '#e2a83f');
    c.restore();
    circ(c, x - 9 * H.face, y - 14 - b, 3, '#ffe9a0'); glow(c, x - 9 * H.face, y - 14 - b, 34, '255,200,100', 0.6);
    if (H.hp < H.max) { rr(c, x - 14, y - 43, 28, 5, 2, '#1d1a2c'); rr(c, x - 13, y - 42, 26 * H.hp / H.max, 3, 1.5, '#8fe07c'); }
  }

  // Bölüm zemini bir kez çizilir. v: {s, ox, oy, w, h} dünya -> ekran dönüşümü
  function ground(li, v, dpr) {
    const L = DATA.levels[li], cv = document.createElement('canvas'); cv.width = v.w * dpr; cv.height = v.h * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr); c.translate(v.ox, v.oy); c.scale(v.s, v.s);
    const x0 = -v.ox / v.s - 30, x1 = (v.w - v.ox) / v.s + 30, y0 = -v.oy / v.s - 30, y1 = (v.h - v.oy) / v.s + 50, R = rng(li * 99 + 7);
    c.fillStyle = L.ground; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < 46; i++) ell(c, x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 28 + R() * 60, 14 + R() * 26, i % 3 ? L.ground2 + '66' : '#fff2b010');
    const pts = Engine.path(li).pts, stroke = (w, s, dy = 0) => { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0].x, y0 - 40); pts.forEach(p => c.lineTo(p.x, p.y + dy)); c.stroke(); };
    if (L.id === 'kopru') { // uçurumun üstünden geçen köprü
      const g = c.createLinearGradient(0, 178, 0, 255); g.addColorStop(0, '#264d5e'); g.addColorStop(1, '#3c8391');
      c.fillStyle = '#7c5a40'; c.fillRect(x0, 366, x1 - x0, 8); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 374); 
      for (let x = x0; x <= x1; x += 24) c.lineTo(x, 374 + Math.sin(x * .05) * 4); for (let x = x1; x >= x0; x -= 24) c.lineTo(x, 424 + Math.sin(x * .04) * 5); c.fill();
      c.globalAlpha = .35; for (let i = 0; i < 14; i++) { const x = x0 + R() * (x1 - x0), y = 384 + R() * 30; line(c, x, y, x + 18, y, 1.5, '#c9f2ec'); } c.globalAlpha = 1;
    }
    stroke(40, 'rgba(30,30,50,.22)', 4); stroke(38, L.ground2); stroke(32, L.road); stroke(20, 'rgba(255,245,215,.16)', -2);
    if (L.id === 'kopru') for (let y = 366; y < 432; y += 7) for (const p of [pts.find((q, i) => i > 90 && q.y > y - 3 && q.y < y + 9 && q.x < 140)]) if (p) line(c, p.x - 20, y, p.x + 20, y, 5, y % 2 ? '#8a5c3d' : '#a87450');
    if (L.id === 'kopru') for (const [x, y] of L.spots) if (y > 360 && y < 440) { ell(c, x, y + 7, 31, 18, '#7c5a40'); ell(c, x, y + 2, 31, 18, L.ground); } // kule adacıkları
    const nearPath = (x, y) => Math.min(...pts.map(p => Math.hypot(p.x - x, p.y - y))), free = (x, y, m) => nearPath(x, y) > m && L.spots.every(s => Math.hypot(s[0] - x, s[1] - y) > 32) && !(L.id === 'kopru' && y > 360 && y < 440);
    for (let i = 0; i < 90; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (free(x, y, 22)) { line(c, x, y, x - 2, y - 5, 1.4, L.tree + 'aa'); line(c, x, y, x + 2, y - 6, 1.4, L.tree + 'aa'); if (i % 5 === 0 && L.id !== 'kopru') circ(c, x + 2, y - 7, 1.9, i % 2 ? '#ffe28a' : '#ffb7a0'); } }
    for (let i = 0; i < 60; i++) { const p = pts[Math.floor(R() * pts.length)]; ell(c, p.x + R() * 22 - 11, p.y + R() * 18 - 9, 2 + R() * 2, 1.4, 'rgba(90,60,50,.22)'); }
    const deco = [];
    for (let i = 0; i < 520 && deco.length < 34 * (x1 - x0) * (y1 - y0) / 290000; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), far = x < 0 || x > 400; if (free(x, y, 38) && deco.every(d => Math.hypot(d[0] - x, d[1] - y) > (far ? 22 : 27)) && Math.hypot(x - 205, y - 560) > 62) deco.push([x, y, R(), 0.75 + R() * 0.5]); }
    deco.sort((a, b) => a[1] - b[1]).forEach(([x, y, k, s]) => L.id === 'orman' ? (k < .85 ? pine : rock)(c, x, y, s * 1.15, L.tree) : L.id === 'kopru' ? (k < .5 ? rock : tree)(c, x, y, s * .9, L.tree) : k < .16 ? rock(c, x, y, s) : tree(c, x, y, s, L.tree));
    return cv;
  }

  // Fetih haritası: ışığı yanan bölgeler renkli, diğerleri karanlık
  function map(c, v, save, time) {
    const x0 = -v.ox / v.s - 10, x1 = (v.w - v.ox) / v.s + 10, y0 = -v.oy / v.s - 10, y1 = (v.h - v.oy) / v.s + 10, won = i => (save.stars[i] || 0) > 0;
    const sea = c.createLinearGradient(0, y0, 0, y1); sea.addColorStop(0, '#1d3b4b'); sea.addColorStop(1, '#2f7f85'); c.fillStyle = sea; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = 'rgba(190,240,230,.13)'; c.lineWidth = 2;
    for (let y = y0 + 20; y < y1; y += 34) { c.beginPath(); for (let x = x0; x < x1 + 20; x += 12) c.lineTo(x, y + Math.sin(x * .07 + y + time * .6) * 3); c.stroke(); }
    const isle = (dy, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(70, 590 + dy); c.bezierCurveTo(-10, 560 + dy, 20, 440 + dy, 40, 390 + dy); c.bezierCurveTo(-10, 300 + dy, 20, 200 + dy, 60, 150 + dy); c.bezierCurveTo(50, 20 + dy, 230, 0 + dy, 270, 70 + dy); c.bezierCurveTo(390, 80 + dy, 400, 200 + dy, 350, 270 + dy); c.bezierCurveTo(410, 360 + dy, 390, 480 + dy, 300, 500 + dy); c.bezierCurveTo(270, 600 + dy, 150, 620 + dy, 70, 590 + dy); c.fill(); };
    isle(16, 'rgba(10,30,45,.35)'); isle(9, '#6b5148'); isle(0, '#415a5c');
    const all = [...DATA.levels, ...DATA.soon];
    DATA.levels.forEach((L, i) => { if (won(i)) { const [x, y] = L.map; ell(c, x, y, 82, 60, L.ground2); ell(c, x - 3, y - 4, 72, 51, L.ground); } });
    c.setLineDash([3, 9]); all.forEach((L, i) => { const n = all[i + 1]; if (!n) return; const [a, b] = [L.map, n.map], m = (a[0] + b[0]) / 2 + (i % 2 ? -30 : 30); c.strokeStyle = won(i) ? '#ffe0a0' : '#7d9090'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); }); c.setLineDash([]);
    const items = [];
    DATA.levels.forEach((L, i) => {
      const [x, y] = L.map, n = save.stars[i] || 0, col = n ? L.tree : '#2c4348', f = L.id === 'orman' ? pine : L.id === 'kopru' ? rock : tree;
      [[-58, 8], [-46, -26], [-30, 34], [54, -20], [62, 14], [34, 38], [8, -44]].forEach(([dx, dy], k) => items.push([y + dy, () => { c.globalAlpha = n ? 1 : .75; f(c, x + dx, y + dy, .72, col); c.globalAlpha = 1; }]));
      [[-34, 6], [34, 8], [-14, 34], [30, -14], [-34, -14], [12, 40]].slice(0, n ? n * 2 : 2).forEach(([dx, dy], k) => items.push([y + dy, () => house(c, x + dx, y + dy, .66, n > 0, ['#c7483b', '#d98032', '#3f7f8c'][k % 3])]));
      for (let k = 0; k < n * 2; k++) { const a = time * .25 + k * 2.1, px = x + Math.sin(a) * (18 + k * 6), py = y + 18 + Math.cos(a * 1.3 + k) * 10; items.push([py, () => person(c, px, py, ['#d4513f', '#3f7f8c', '#e2a83f'][k % 3], time + k)]); }
      items.push([y + 1, () => lighthouse(c, x, y, .72, n > 0, time)]);
    });
    DATA.soon.forEach((L, i) => items.push([L.map[1], () => { c.globalAlpha = .55; (i ? rock : pine)(c, L.map[0] - 34, L.map[1] + 8, 1, '#243a42'); rock(c, L.map[0] + 30, L.map[1] + 4, 1.2); lighthouse(c, L.map[0], L.map[1], .62, false); c.globalAlpha = 1; }]));
    items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
    all.forEach((L, i) => { if (won(i)) return; const o = i > 0 && !won(i - 1) ? .62 : .3; for (let k = 0; k < 5; k++) fog(c, L.map[0] + Math.sin(time * .25 + k * 1.9) * 40, L.map[1] - 18 + Math.cos(time * .2 + k * 2.3) * 24, 70, 32, o * 1.1); });
  }
  return { fog, ground, map, tower, enemy, hero, pad, lighthouse, glow, circ, ell, line, poly, shadow, rr, person, house };
})();
