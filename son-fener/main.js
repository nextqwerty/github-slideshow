// Ekranlar, dokunma, ses, kayıt ve oyun döngüsü.
{
  const $ = id => document.getElementById(id), D = DATA, E = Engine;
  const cv = $('cv'), ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ico = (id, cls = '') => `<svg class="${cls}"><use href="#${id}"/></svg>`;
  const stars = n => `<span class="yildiz" role="img" aria-label="${n} yıldız">${[0, 1, 2].map(i => ico('yildiz', i < n ? 'v' : '')).join('')}</span>`;

  // Kayıt
  const KEY = 'son-fener-1', fresh = { isik: 0, stars: [0, 0, 0], up: {}, seen: {}, at: Date.now(), ses: true };
  let save = { ...fresh };
  try { save = { ...fresh, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

  // Ses: küçük sentez, dosya gerekmez
  let ac, last = {};
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => { }); } catch { } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  function beep(f, to, len, type = 'triangle', vol = 0.06, delay = 0) {
    if (!ac || ac.state !== 'running' || !save.ses) return;
    const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  function sfx(k) {
    const n = performance.now(); if (n - (last[k] || 0) < 70) return; last[k] = n;
    ({ okcu: () => beep(700, 320, .06, 'triangle', .025), top: () => beep(150, 45, .2, 'square', .05), buz: () => beep(1200, 800, .1, 'sine', .03), bolt: () => beep(900, 180, .13, 'sawtooth', .025),
      die: () => beep(260, 520, .09, 'triangle', .05), build: () => { beep(330, 330, .08); beep(500, 500, .14, 'triangle', .06, .08); }, leak: () => beep(220, 80, .35, 'sawtooth', .07), wave: () => { beep(196, 196, .25, 'sawtooth', .04); beep(294, 294, .4, 'sawtooth', .04, .2); },
      meteor: () => beep(110, 30, .55, 'square', .1), isik: () => beep(400, 1300, .5, 'sine', .07), slash: () => beep(520, 260, .05, 'square', .02), win: () => [392, 494, 587, 784].forEach((f, i) => beep(f, f, .35, 'triangle', .08, i * .14)), lose: () => [330, 262, 196].forEach((f, i) => beep(f, f, .4, 'triangle', .08, i * .2)) }[k] || (() => { }))();
  }

  // Durum
  let screen = 'harita', g = null, sel = null, aim = false, paused = false, speed = 1, bg = null, talk = null, picked = 0, time = 0, shake = 0, fx = [], dark = 0, v, dpr, modal = false, ended = false, moved = false;

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1); const w = innerWidth, h = innerHeight; if (!w || !h) return;
    cv.width = w * dpr; cv.height = h * dpr;
    const top = 52, bot = screen === 'harita' ? 150 : 82, s = Math.min(w / 400, (h - top - bot) / (screen === 'harita' ? 620 : 625));
    v = { w, h, s, ox: (w - 400 * s) / 2, oy: top + (h - top - bot - 620 * s) / 2 + (screen === 'harita' ? 8 : 0) };
    bg = g && screen === 'savas' ? Art.ground(g.li, v, dpr) : null;
    if (screen === 'harita') places();
  }
  const show = s => { screen = s; $('harita').hidden = s !== 'harita'; $('savas').hidden = s !== 'savas'; resize(); };

  // Harita ekranı
  const open = i => i === 0 || save.stars[i - 1] > 0;
  const income = () => { const h = Math.min(8, Math.max(0, (Date.now() - save.at) / 36e5)); return Math.floor(h * 2 * save.stars.reduce((a, b) => a + b, 0)); };
  function places() {
    const pos = ([x, y]) => `left:${v.ox + x * v.s}px;top:${v.oy + (y + 12) * v.s}px`;
    $('yerler').innerHTML = D.levels.map((L, i) => `<button style="${pos(L.map)}" data-i="${i}" class="${i === picked ? 'sec' : ''} ${open(i) ? '' : 'kilit'}">${L.name}${save.stars[i] ? stars(save.stars[i]) : ''}</button>`).join('') +
      D.soon.map(L => `<button style="${pos(L.map)}" class="kilit" disabled>${L.name}<small>Yakında</small></button>`).join('');
    $('isikSay').textContent = save.isik;
    const L = D.levels[picked], n = save.stars[picked], inc = income();
    $('bolge').innerHTML = `<div><h2>${L.name}</h2><p>${!open(picked) ? 'Önce bir önceki bölgenin fenerini yak.' : n ? `Fener yanıyor, köye halk yerleşti.${n < 3 ? ' Daha çok yıldızla köy büyür.' : ''}` : `Fener sönük. ${L.waves.length} dalgayı durdur, halk geri dönsün.`}</p></div>
      <div class="satir">${inc > 0 ? `<button class="yan" id="topla">Köylerden topla +${inc}</button>` : ''}<button class="yan" id="gelis">Güçlendir</button><button class="ana" id="basla" ${open(picked) ? '' : 'disabled'}>${n ? 'Yeniden savun' : 'Feneri yak'}</button></div>`;
  }
  $('yerler').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { picked = +b.dataset.i; places(); } };
  $('bolge').onclick = e => {
    const id = e.target.closest('button')?.id;
    if (id === 'basla') start(picked);
    if (id === 'gelis') upgrades();
    if (id === 'topla') { save.isik += income(); save.at = Date.now(); store(); sfx('build'); places(); }
  };
  function goMap() { g = null; sel = null; closeBox(); const n = D.levels.findIndex((L, i) => !save.stars[i]); picked = n < 0 ? D.levels.length - 1 : n; show('harita'); }

  // Pencereler
  const box = (html, cls = '') => { modal = true; $('perde').hidden = false; $('kutu').className = cls; $('kutu').innerHTML = html; $('kutu').querySelector('button')?.focus({ preventScroll: true }); };
  const closeBox = () => { modal = false; $('perde').hidden = true; };
  function upgrades() {
    box(`<div class="bas"><h2>Güçlendir</h2><span class="para">${ico('isik')}<b>${save.isik}</b></span></div><div>` + Object.entries(D.upgrades).map(([k, u]) => {
      const l = save.up[k] || 0, c = D.upgradeCost(l);
      return `<div class="gel"><div><b>${u.name}</b><small>${u.info}</small><span class="nokta">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'v' : ''}"></i>`).join('')}</span></div>
        <button class="ana" data-up="${k}" ${l >= u.max || save.isik < c ? 'disabled' : ''}>${l >= u.max ? 'Tamam' : ico('isik') + c}</button></div>`;
    }).join('') + `</div><button class="yan" data-a="kapat">Haritaya dön</button>`);
  }
  $('kutu').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.up) { const k = b.dataset.up, l = save.up[k] || 0, c = D.upgradeCost(l); if (save.isik >= c && l < D.upgrades[k].max) { save.isik -= c; save.up[k] = l + 1; store(); sfx('build'); upgrades(); $('isikSay').textContent = save.isik; } }
    const a = b.dataset.a;
    if (a === 'kapat') { closeBox(); if (screen === 'harita') places(); }
    if (a === 'devam') { closeBox(); paused = false; }
    if (a === 'harita') goMap();
    if (a === 'tekrar') start(g.li);
    if (a === 'ses') { save.ses = !save.ses; store(); pause(); }
  };
  function pause() { if (!g || g.over || talk) return; paused = true; box(`<h2>Duraklatıldı</h2><button class="ana" data-a="devam">Devam et</button><button class="yan" data-a="ses">Ses: ${save.ses ? 'açık' : 'kapalı'}</button><button class="yan" data-a="tekrar">Bölüme baştan başla</button><button class="yan" data-a="harita">Haritaya dön</button>`); }

  // Konuşmalar
  function say(lines, then) { talk = { lines, i: 0, then }; $('konusma').hidden = false; line(); }
  function line() {
    const [who, text] = talk.lines[talk.i]; $('kim').textContent = D.people[who]; $('soz').textContent = text;
    const c = $('yuz').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 176, 176);
    if (who === 'toprak') { c.setTransform(5, 0, 0, 5, 84, 208); Art.hero(c, { x: 0, y: 0, face: 1, swing: 0, hp: 1, max: 1 }, 0); }
    else if (who === 'muhafiz') { c.setTransform(2.5, 0, 0, 2.5, 78, 186); Art.enemy(c, { type: 'boss', x: 0, y: 0, off: 0, face: 1, id: 0, hp: 1, max: 1, stun: 0, slowT: 0, burnT: 0, hit: 0 }, 0); }
    else { c.setTransform(2, 0, 0, 2, 0, 0); Art.poly(c, [[8, 92], [22, 50], [66, 50], [80, 92]], '#c7483b'); Art.circ(c, 44, 38, 27, '#e9e4e0'); Art.circ(c, 44, 12, 11, '#e9e4e0'); Art.circ(c, 44, 43, 19, '#e3aa86'); Art.ell(c, 44, 27, 17, 7, '#e9e4e0');
      for (const x of [37, 51]) { Art.circ(c, x, 43, 5.5, '#fff6dd'); Art.circ(c, x, 43, 2, '#2b1d2c'); } Art.line(c, 39, 54, 49, 54, 2, '#9a4f42'); Art.rr(c, 68, 56, 14, 20, 3, '#ffe08a'); Art.poly(c, [[66, 56], [75, 47], [84, 56]], '#6b3d33'); Art.glow(c, 75, 65, 30, '255,190,90', .9); }
    $('konusma').focus({ preventScroll: true });
  }
  $('konusma').onclick = () => { if (!talk) return; if (++talk.i < talk.lines.length) return line(); const t = talk.then; talk = null; $('konusma').hidden = true; t && t(); };

  // Savaş
  function start(li) {
    g = E.create(li, save.up); sel = null; aim = false; paused = false; ended = false; moved = false; fx = []; dark = .42; closeBox(); show('savas'); panel(); hud(true);
    if (!save.seen[li]) say(D.levels[li].intro, () => { save.seen[li] = true; store(); });
  }
  function finish() {
    ended = true; sel = null; aim = false; panel(); const li = g.li, L = D.levels[li], win = g.over === 'win', old = save.stars[li];
    const first = win && !old, got = win ? (first ? 40 : 12) + 10 * Math.max(0, g.stars - old) : Math.max(0, g.wave - 1) * 3;
    if (win) { if (!save.stars.some(Boolean)) save.at = Date.now(); else { save.isik += income(); save.at = Date.now(); } save.stars[li] = Math.max(old, g.stars); }
    save.isik += got; store(); sfx(win ? 'win' : 'lose');
    const res = () => box(win ? `${stars(g.stars)}<h2>${L.name} aydınlandı</h2><p>${first ? 'Halk köye yerleşmeye başladı. Köyler sen yokken de ışık toplar.' : 'Fener hâlâ yanıyor.'}</p><p class="odul">${ico('isik')}+${got} ışık</p><button class="ana" data-a="harita">Haritayı gör</button>`
      : `<h2>Fener söndü</h2><p>${g.wave}. dalgada düştün. Topladığın ışıkla güçlenip yeniden dene.</p><p class="odul">${ico('isik')}+${got} ışık</p><button class="ana" data-a="tekrar">Tekrar dene</button><button class="yan" data-a="harita">Haritaya dön</button>`, 'son');
    setTimeout(() => { if (g && ended) first ? say(L.outro, res) : res(); }, 1300);
  }
  const txt = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
  function hud(force) {
    const n = D.levels[g.li].waves.length;
    txt('canSay', '' + g.lives); txt('altinSay', '' + g.gold); txt('dalga', g.wave ? `Dalga ${g.wave}/${n}` : D.levels[g.li].name);
    for (const k of ['meteor', 'isik']) { const b = $('y' + k); b.style.setProperty('--d', Math.ceil(g.cd[k] / D.skills[k].cd * 100) + '%'); b.disabled = g.cd[k] > 0; }
    $('ymeteor').classList.toggle('sec', aim);
    const c = $('cagir'), can = E.canCall(g) && (g.wave > 0 || g.towers.some(Boolean));
    const h = !g.wave ? (g.towers.some(Boolean) ? 'Dalgayı başlat' : 'Önce bir kule kur') : g.next != null ? `Şimdi çağır<small>+${Math.ceil(g.next)} altın</small>` : g.wave === n ? 'Son dalga' : 'Düşman geliyor';
    if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h; } c.disabled = !can;
    txt('ipucu', aim ? 'Meteorun düşeceği yere dokun' : g.over || talk || sel != null ? '' : g.li === 0 && !save.stars[0] ? (!g.towers.some(Boolean) ? 'Artı işaretli taşlardan birine dokun' : g.wave && !moved ? 'Yola dokun, Toprak oraya gidip düşmanı durdursun' : '') : '');
    if (sel != null) document.querySelectorAll('#kule [data-c]').forEach(b => b.classList.toggle('pahali', +b.dataset.c > g.gold));
  }
  function panel() {
    const k = $('kule'); k.hidden = sel == null; $('komut').hidden = sel != null; if (sel == null) return;
    const t = g.towers[sel], fiyat = c => `<span class="f">${ico('altin')}${c}</span>`;
    if (!t) k.innerHTML = `<div class="bas"><b>Hangi kule?</b><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></div><div class="kartlar">${Object.entries(D.towers).map(([id, T]) => `<button class="kart" data-k="kur" data-t="${id}" data-c="${T.levels[0].cost}"><canvas width="116" height="116" data-p="${id}"></canvas><b>${T.name}</b><small>${T.info}</small>${fiyat(T.levels[0].cost)}</button>`).join('')}</div>`;
    else {
      const o = E.options(t), s = E.spec(t), ad = t.branch != null ? s.name : `${D.towers[t.type].name}, seviye ${t.lvl + 1}`;
      k.innerHTML = `<div class="bas"><span><b>${ad}</b><small>Hasar ${Math.round(s.dmg * g.dmgMul)}, menzil ${s.range}</small></span><span style="display:flex;gap:8px"><button class="yan" data-k="sat">Sat +${E.refund(t)}</button><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></span></div>
        ${o.length ? `<div class="kartlar ${o.length > 1 ? 'az' : 'bir'}">${o.map((x, n) => `<button class="kart" data-k="yuk" data-n="${n}" data-c="${x.cost}"><b>${x.name}</b><small>${x.info}</small>${fiyat(x.cost)}</button>`).join('')}</div>` : '<p>Bu kule en güçlü hâlinde.</p>'}`;
    }
    k.querySelectorAll('[data-p]').forEach(c => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 58, 96); Art.tower(x, 0, 0, { type: c.dataset.p, lvl: 0, branch: null, ang: -.6, fire: 0 }, 0); });
    hud();
  }
  $('kule').onclick = e => {
    const b = e.target.closest('[data-k]'); if (!b || sel == null) return; const k = b.dataset.k; let ok = true;
    if (k === 'kur') ok = E.build(g, sel, b.dataset.t); if (k === 'yuk') ok = E.upgrade(g, sel, +b.dataset.n); if (k === 'sat') E.sell(g, sel);
    if (!ok) return beep(160, 120, .12, 'square', .04);
    sel = null; panel();
  };
  $('cagir').onclick = () => E.callWave(g);
  $('ymeteor').onclick = () => { aim = !aim; };
  $('yisik').onclick = () => E.isik(g);
  $('hiz').onclick = () => { speed = speed === 1 ? 2 : 1; $('hiz').textContent = speed + '×'; };
  $('durdur').onclick = pause;
  addEventListener('keydown', e => { if (e.key === 'Escape' && screen === 'savas') { if (aim) aim = false; else if (sel != null) { sel = null; panel(); } else if (!modal) pause(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'savas' && !modal) pause(); });
  cv.addEventListener('pointerdown', e => {
    if (screen !== 'savas' || !g || g.over || talk || modal) return;
    const x = (e.clientX - v.ox) / v.s, y = (e.clientY - v.oy) / v.s;
    if (aim) { aim = false; E.meteor(g, x, y); return; }
    let best = null; D.levels[g.li].spots.forEach(([a, b], i) => { const d = Math.min(Math.hypot(a - x, b - y), Math.hypot(a - x, b - 20 - y)); if (d < 25 && (!best || d < best.d)) best = { i, d }; });
    if (best) { sel = best.i; panel(); return; }
    if (sel != null) { sel = null; panel(); return; }
    if (E.moveHero(g, x, y)) { if (g.wave) moved = true; fx.push({ k: 'git', x: g.hero.tx, y: g.hero.ty, t: 0, l: .5 }); }
  });
  addEventListener('resize', () => { resize(); });

  // Efektler
  function events() {
    for (const e of g.ev) {
      if (e.k === 'shoot') sfx(e.type);
      else sfx(e.k);
      if (e.k === 'die') { fx.push({ k: 'yazi', x: e.x, y: e.y - 20, s: '+' + e.n, t: 0, l: .8 }); for (let i = 0; i < (e.type === 'boss' ? 26 : 6); i++) fx.push({ k: 'toz', x: e.x, y: e.y - 10, a: Math.random() * 7, v: 20 + Math.random() * 45, t: 0, l: .55 }); if (e.type === 'boss') shake = 10; }
      if (e.k === 'hit' && (e.type === 'top' || e.type === 'buz')) fx.push({ k: 'halka', x: e.x, y: e.y, r: e.r, c: e.type === 'buz' ? '150,235,255' : '255,165,75', t: 0, l: .32 });
      if (e.k === 'bolt') fx.push({ ...e, t: 0, l: .2 });
      if (e.k === 'meteor') { fx.push({ k: 'halka', x: e.x, y: e.y, r: e.r * 1.1, c: '255,120,50', t: 0, l: .6, big: true }); for (let i = 0; i < 18; i++) fx.push({ k: 'toz', x: e.x, y: e.y, a: Math.random() * 7, v: 60 + Math.random() * 70, c: '#ffb053', t: 0, l: .6 }); shake = 8; }
      if (e.k === 'isik') { const p = D.levels[g.li].path.at(-1); fx.push({ k: 'halka', x: p[0], y: p[1] - 60, r: 620, c: '255,230,150', t: 0, l: .9, big: true }); }
      if (e.k === 'leak') shake = 6;
      if (e.k === 'boss') fx.push({ k: 'duyuru', s: 'Kara Muhafız geldi', t: 0, l: 2.4 });
      if (e.k === 'wave') fx.push({ k: 'duyuru', s: `Dalga ${e.n}`, t: 0, l: 1.5 });
      if (e.k === 'fall') fx.push({ k: 'yazi', x: e.x, y: e.y - 30, s: 'Toprak düştü, dönecek', t: 0, l: 1.8 });
      if (e.k === 'bonus') fx.push({ k: 'yazi', x: 200, y: 560, s: `+${e.n} altın`, t: 0, l: 1.2 });
    }
    g.ev.length = 0;
  }
  function label(s, x, y, size, col) { ctx.font = `800 ${size}px "Alegreya Sans",sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#143640'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function drawFx(dt) {
    for (const f of fx) {
      f.t += dt; const p = Math.min(1, f.t / f.l), a = 1 - p; ctx.save(); ctx.globalAlpha = a;
      if (f.k === 'yazi') { ctx.globalAlpha = Math.min(1, a * 2); label(f.s, f.x, f.y - p * 18, 14, '#ffd98a'); }
      if (f.k === 'toz') Art.circ(ctx, f.x + Math.cos(f.a) * f.v * p, f.y + Math.sin(f.a) * f.v * p * .7 - p * 12, 4.5 * a + .5, f.c || '#4a3a66');
      if (f.k === 'halka') { const r = f.r * (.35 + .65 * p); ctx.fillStyle = `rgba(${f.c},${f.big ? .3 : .38})`; ctx.strokeStyle = `rgb(${f.c})`; ctx.lineWidth = f.big ? 5 : 2.5; ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * .72, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      if (f.k === 'git') { ctx.strokeStyle = '#fff0be'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(f.x, f.y, 5 + 10 * a, 3 + 6 * a, 0, 0, 7); ctx.stroke(); }
      if (f.k === 'bolt') for (const [w, c] of [[f.beam ? 9 : 5, f.beam ? '#ffc84d' : '#ff86ad'], [2, '#fff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); f.pts.forEach(([x, y], i) => { if (!i) return ctx.moveTo(x, y); const [q, r] = f.pts[i - 1]; if (!f.beam) for (const m of [.33, .66]) ctx.lineTo(q + (x - q) * m + Math.sin(i * 9 + m * 20) * 7, r + (y - r) * m + Math.cos(i * 7 + m * 30) * 7); ctx.lineTo(x, y); }); ctx.stroke(); }
      if (f.k === 'duyuru') { ctx.globalAlpha = Math.min(1, a * 3, p * 8); ctx.font = '700 40px "Grenze Gotisch",serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = '#143640'; ctx.strokeText(f.s, 200, 210); ctx.fillStyle = '#fff1d2'; ctx.fillText(f.s, 200, 210); }
      ctx.restore();
    }
    fx = fx.filter(f => f.t < f.l);
  }

  function drawBattle(dt) {
    const L = D.levels[g.li], end = L.path.at(-1);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
    shake = Math.max(0, shake - dt * 22); const sx = calm ? 0 : Math.sin(time * 70) * shake * .5;
    ctx.setTransform(dpr * v.s, 0, 0, dpr * v.s, (v.ox + sx) * dpr, v.oy * dpr);
    // Dalgalar geçtikçe karanlık çekilir
    const goal = g.over === 'win' ? 0 : g.over ? .6 : .36 - .2 * Math.max(0, g.wave - 1) / L.waves.length; dark += (goal - dark) * Math.min(1, dt * 1.5);
    ctx.fillStyle = `rgba(24,32,84,${dark})`; ctx.fillRect(-v.ox / v.s - 20, -v.oy / v.s - 20, v.w / v.s + 40, v.h / v.s + 40);
    if (g.over !== 'win') for (let i = 0; i < 6; i++) Art.fog(ctx, L.path[0][0] + Math.sin(time * .5 + i * 1.7) * 55, -22 + Math.cos(time * .4 + i) * 12, 95, 38, .55);
    if (sel != null) { const [x, y] = L.spots[sel], t = g.towers[sel], r = t ? E.spec(t).range : 95; ctx.fillStyle = 'rgba(255,240,190,.13)'; ctx.strokeStyle = '#fff0be'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); }
    const list = L.spots.map(([x, y], i) => [y, () => { const t = g.towers[i]; t ? Art.tower(ctx, x, y, t, time) : Art.pad(ctx, x, y, time, sel === i); }]);
    g.enemies.forEach(e => list.push([D.enemies[e.type].fly ? 999 : e.y + e.off * .6, () => Art.enemy(ctx, e, time)]));
    list.push([g.hero.y, () => Art.hero(ctx, g.hero, time)], [end[1], () => Art.lighthouse(ctx, end[0], end[1] + 6, .95, g.over === 'win' ? true : g.over ? false : .4, time)]);
    if (g.over === 'win') [[-52, 14], [50, 18], [-88, -12], [92, -8]].forEach(([x, y], i) => list.push([end[1] + y, () => Art.person(ctx, end[0] + x + Math.sin(time + i) * 8, end[1] + y, ['#d4513f', '#3f7f8c', '#e2a83f', '#efe3d0'][i], time + i)]));
    list.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
    for (const s of g.shots) {
      if (s.type === 'okcu') Art.line(ctx, s.x - Math.cos(s.ang) * 9, s.y - Math.sin(s.ang) * 9, s.x, s.y, 2.2, '#fff3d2');
      else { Art.circ(ctx, s.x, s.y, s.type === 'top' ? 5 : 4, s.type === 'top' ? '#20242f' : '#d8fbff'); Art.glow(ctx, s.x, s.y, 16, s.type === 'top' ? '255,150,70' : '120,225,255', .8); }
    }
    drawFx(dt);
  }

  let prev = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; time += dt; if (!v) return;
    if (screen === 'harita') { ctx.setTransform(dpr * v.s, 0, 0, dpr * v.s, v.ox * dpr, v.oy * dpr); Art.map(ctx, v, save, calm ? 0 : time); return; }
    if (!g || !bg) return;
    if (!paused && !talk && !modal && !g.over) for (let i = 0; i < speed * 2; i++) E.step(g, dt / 2);
    events(); hud(); drawBattle(dt); if (g.over && !ended) finish();
  }

  // Yeni sürüm yüklenince savaş kaldığı yerden sürer
  function boot(s) {
    if (s?.g && !s.g.over) { g = s.g; dark = .3; show('savas'); panel(); pause(); }
    else { show('harita'); goMap(); if (!save.stars.some(Boolean) && !save.seen.giris) say([['fenerci', 'Bir zamanlar bu adada her gece beş fener yanardı. Şimdi hepsi sönük.'], ['fenerci', 'Karanlıkla birlikte gölgeler geldi, halk kaçtı. Geriye bir sen kaldın, komutan. İlk fenerden başlayalım.']], () => { save.seen.giris = true; store(); }); }
    requestAnimationFrame(frame);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ g }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
