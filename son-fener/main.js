// Ekranlar, kamera, dokunma, kayıt ve oyun döngüsü.
import * as T from './lib/three.js';
import { load, Kisi, prop } from './varlik.js';
import { Savas, wx, wz, alevDoku } from './sahne.js';
import { Harita } from './harita.js';
import { hayvanModel } from './doga.js';
import { Kapak } from './kapak.js';
import { ses, cal, gelis, olum, hazirla as sesHazirla } from './ses.js';
import { save, store, sifirla, titre, say as sayac, gun, ilerle, biten, hediyeVar, alinacak, al, yedek, yedekYukle, uygulama, nisanSay, gununNobeti, gununBitti } from './kayit.js';
const $ = id => document.getElementById(id), D = DATA, E = Engine, az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ico = (id, cls = '') => `<svg class="${cls}"><use href="#s-${id}"/></svg>`;
const stars = n => `<span class="yildiz" role="img" aria-label="${n} yıldız">${[0, 1, 2].map(i => ico('yildiz', i < n ? 'v' : '')).join('')}</span>`;

// Ayarları uygula
function ayarla() { const A = save.ayar; ses.muzik = A.muzik; ses.efekt = A.efekt; document.body.classList.toggle('buyuk', A.buyuk); if (typeof R !== 'undefined') { quality = A.kalite === 'hafif' ? Math.min(1, devicePixelRatio || 1) : Math.min(2, devicePixelRatio || 1); golge(); resize(); } }
const golge = () => { for (const x of [sc, map]) x?.s?.traverse(o => { if (o.isDirectionalLight) o.castShadow = save.ayar.kalite !== 'hafif'; }); };
ses.muzik = save.ayar.muzik; ses.efekt = save.ayar.efekt; document.body.classList.toggle('buyuk', save.ayar.buyuk);

if (uygulama) document.documentElement.classList.add('uyg');

// Çizici ve kamera
const cv = $('cv'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), top2 = $('ustcv').getContext('2d'), cam = new T.PerspectiveCamera(34, 1, .5, 140);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; let quality = Math.min(save.ayar.kalite === 'hafif' ? 1 : 2, devicePixelRatio || 1), W = 1, Hh = 1;
const view = { p: new T.Vector3(0, 30, 20), t: new T.Vector3(), P: new T.Vector3(0, 30, 20), G: new T.Vector3(), v: 4 };
const go = (p, t, v = 4, now) => { view.P.copy(p); view.G.copy(t); view.v = v; if (now) { view.p.copy(p); view.t.copy(t); } };
function fit(pts, elev, top, bot, pad = 6) { // noktaların hepsi boşluğa sığacak kamera
  const e = elev * Math.PI / 180, t = new T.Vector3(), p = new T.Vector3(), q = new T.Vector3(); let d = 40; const c = cam.clone();
  for (let i = 0; i < 26; i++) {
    p.set(t.x, t.y + Math.sin(e) * d, t.z + Math.cos(e) * d); c.position.copy(p); c.lookAt(t); c.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const a of pts) { q.copy(a).project(c); const x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * Hh; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = Math.max((x1 - x0) / (W - pad * 2), (y1 - y0) / (Hh - top - bot)), px = 2 * d * Math.tan(cam.fov * Math.PI / 360) / Hh; t.z += ((y0 + y1) / 2 - (top + (Hh - top - bot) / 2)) * px / Math.sin(e); t.x += ((x0 + x1) / 2 - W / 2) * px; d *= 1 + (k - 1) * .8;
  } return [p.clone(), t.clone()];
}

// Durum
let kapak = null, screen = 'yukle', g = null, sc = null, map = null, sel = null, aim = false, paused = false, speed = 1, talk = null, picked = 0, modal = false, ended = false, moved = false, acc = 0, coins = [], thumbs = {}, spun = false, altBoy = 210;
function resize() {
  W = innerWidth; Hh = innerHeight; if (!W || !Hh) return; R.setPixelRatio(quality); R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix();
  const c = $('ustcv'), k = Math.min(2, devicePixelRatio || 1); c.width = W * k; c.height = Hh * k; top2.setTransform(k, 0, 0, k, 0, 0); kapak?.boyut(W, Hh); frameCam(true);
}
function frameCam(now) {
  if (screen === 'savas' && sc) {
    const L = D.levels[g.li], v = [new T.Vector3(0, 0, -14.8), new T.Vector3(0, 0, 14.8)]; for (const p of E.path(g.li).pts) if (p.y > 0) v.push(new T.Vector3(wx(p.x) - 1, 0, wz(p.y)), new T.Vector3(wx(p.x) + 1, 0, wz(p.y))); for (const [x, y] of L.spots) v.push(new T.Vector3(wx(x) - 1.3, 0, wz(y) + 1.2), new T.Vector3(wx(x) + 1.3, 0, wz(y) + 1.2)); // en alttaki yer de kartların üstünde kalır
    { const e = L.path.at(-1); for (const x of [-46, 50]) v.push(new T.Vector3(wx(e[0] + (e[0] > 300 ? -x : x)), 0, wz(e[1] + 20))); } // fener ve Zühre de sığar
    const u = document.querySelector('.ust').getBoundingClientRect().bottom, p0 = E.at(g.li, E.path(g.li).start); // girişte çıkan düşmanın başı üst kutuların altında kalmasın
    v.push(new T.Vector3(wx(p0.x), 2.7, wz(p0.y))); { const e = L.path.at(-1)[0]; sc.zuhre.o.position.x = wx(e + (e > 300 && !sc.cine ? -44 : 44)); } sc.play = fit(v, 57, Math.max(58, u + 4), 126 + (parseFloat(getComputedStyle($('komut')).paddingBottom) || 14) - 14, 2); if (sc.cine) { const f = sc.fener.position, asp = Math.min(1, W / Hh), d = Math.max(10, 5.9 / (2 * Math.tan(cam.fov * Math.PI / 360) * asp)); sc.cam = [new T.Vector3(f.x + 1.5, 3.4 + d * .12, f.z + d), new T.Vector3(f.x, 2.4 - d * .13, f.z)]; } else sc.cam = sc.play; go(...sc.cam, 3, now);
  }
  if (screen === 'harita' && map) { const v = []; for (const y of map.yer) for (const x of [-2.3, 2.3]) v.push(new T.Vector3(y.p[0] + x, 0, y.p[1] + 1.9), new T.Vector3(y.p[0] + x, 1, y.p[1] - 2.4)); map.cam = fit(v, 52, 124, ($('harita').hidden ? altBoy : altBoy = $('bolge').offsetHeight) + 60, 4); const F = map.fresh; if (F) { const y = map.yer[F.i].p, d = Math.max(15, 7 / Math.min(1, W / Hh)); go(new T.Vector3(y[0] + 1, d * .62, y[1] + d * .78), new T.Vector3(y[0], 0, y[1] + .8), 2.4, now); } else go(...map.cam, 2.2, now); }
}
const show = s => { screen = s; $('harita').hidden = s !== 'harita'; $('savas').hidden = s !== 'savas'; };
const project = (v, o = {}) => { const q = v.clone().project(cam); o.x = (q.x + 1) / 2 * W; o.y = (1 - q.y) / 2 * Hh; return o; };

// Harita ekranı
const open = i => i === 0 || save.stars[i - 1] > 0;
const income = () => Math.floor(Math.min(8, Math.max(0, (Date.now() - save.at) / 36e5)) * 2 * save.stars.reduce((a, b) => a + b, 0));
function places() {
  $('perdeler').innerHTML = D.perdeler.map((p, k) => `<button data-perde="${k}" class="${k === map.perde ? 'sec' : ''}" ${open(k * 4) ? '' : 'disabled'} aria-pressed="${k === map.perde}" aria-label="${p.no}${open(k * 4) ? ': ' + p.name : ''}">${k === map.perde ? p.name : k + 1}</button>`).join('');
  $('yerler').innerHTML = D.levels.map((L, i) => Math.floor(i / 4) !== map.perde ? '' : `<button data-i="${i}" class="${i === picked ? 'sec' : ''} ${open(i) ? '' : 'kilit'}">${L.name}${save.stars[i] ? stars(save.stars[i]) : ''}</button>`).join('');
  $('isikSay').textContent = save.isik; $('gorevSay').textContent = alinacak() || ''; const L = D.levels[picked], n = save.stars[picked], inc = income(), m = save.mod === 3 && !n ? 1 : save.mod, rek = Math.floor(+save.rekor[L.id]) || 0;
  const bilgi = !open(picked) ? 'Önce bir önceki bölgenin fenerini yak.' : m === 3 ? `Dalgalar hiç bitmez, dayanabildiğin kadar dayan.${rek ? ` Rekorun: ${rek} dalga.` : ''}` : n ? `${L.waves.length} dalga. ${D.modes[m].info}.` : `${L.waves.length} dalga. ${Object.keys(D.yer).filter(k => L[k]).map(k => D.yer[k]).join('. ') || 'Dalgaları durdur, halk geri dönsün'}.`;
  const nb = save.stars.some(Boolean) ? gununNobeti() : null, nl = save.nisan[L.id] || [];
  $('bolge').innerHTML = `${nb ? `<button id="gunBtn" class="gunun">${ico('ay')}<span><b>Günün nöbeti</b><small>${D.levels[nb.li].name}, ${ad3(nb.gun[1])}</small></span><em>${save.gunun.d === nb.d ? `${save.gunun.puan} puan` : 'Yeni'}</em></button>` : ''}<div class="basik"><div><h2>${L.name}</h2><p>${bilgi}</p></div>${n ? `<button id="nisanBtn" class="madalya" aria-label="Bölge nişanları ${nl.length}/3">${nisanlari(L).map(k => ico('nisan', nl.includes(k) ? 'v' : '')).join('')}</button>` : ''}</div>${save.stars.some(Boolean) && open(picked) ? `<div class="modlar" role="group" aria-label="Zorluk">${[...D.modes.map(q => q.name), 'Sonsuz'].map((q, i) => `<button data-mod="${i}" aria-pressed="${i === m}" class="${i === m ? 'sec' : ''}" ${i === 3 && !n ? 'disabled' : ''}>${q}</button>`).join('')}</div>` : ''}
    <div class="satir">${inc > 0 ? `<button class="yan" id="topla">Topla +${inc}</button>` : ''}<button class="yan" id="gelis">Güçlendir</button><button class="ana" id="basla" ${open(picked) ? '' : 'disabled'}>${m === 3 ? 'Nöbete başla' : n ? 'Tekrar oyna' : 'Savaşa gir'}</button></div>`;
}
$('perdeler').onclick = e => { const b = e.target.closest('[data-perde]'); if (!b || +b.dataset.perde === map.perde) return; cal('tik'); adaya(+b.dataset.perde); };
$('yerler').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { picked = +b.dataset.i; cal('tik'); places(); } };
$('bolge').onclick = e => { const b = e.target.closest('button'), id = b?.id; if (b?.dataset.mod) { save.mod = +b.dataset.mod; store(); cal('tik'); places(); } if (id === 'basla') { cal('up'); start(picked); } if (id === 'gelis') { cal('tik'); upgrades(); } if (id === 'gunBtn') { cal('tik'); gununKutu(); } if (id === 'nisanBtn') { cal('tik'); nisanKutu(D.levels[picked], 'kapat'); } if (id === 'topla') { save.isik += income(); save.at = Date.now(); store(); cal('altin'); places(); } };
const adaya = (perde, won) => { // seçilen perdenin adası kurulur
  map?.dispose(); const n = save.stars.findIndex(x => !x), ilk = n < 0 ? D.levels.length - 1 : n; picked = Math.floor(ilk / 4) === perde ? ilk : perde * 4 + 3; map = new Harita(save, won, perde); golge(); places(); frameCam(true);
  map.on = k => { if (k !== 'bitti') return cal(k); frameCam(); $('harita').hidden = false; places(); frameCam(); if (won % 4 === 3 && D.perdeler[perde + 1] && !save.seen3d['p' + (perde + 1)]) perdeAc(perde + 1); };
};
function perdeAc(k) { save.seen3d['p' + k] = true; store(); cal('wave'); const P = D.perdeler[k]; box(`<p>${P.no}</p><h2>${P.name}</h2><p>${P.info}</p><button class="ana" data-gec="${k}">Yola çık</button>`); }
function goMap(won) {
  if (g && !g.over) store(); closeBox(); g = null; sakla(); sel = null; coins = []; araSus(); sc?.dispose(); sc = null; const n = save.stars.findIndex(x => !x); show('harita'); adaya(Math.floor((won ?? (n < 0 ? D.levels.length - 1 : n)) / 4), won); ses.mod('harita'); if (won != null) $('harita').hidden = true; else { const k = map.perde; if (k && !save.stars[k * 4] && !save.seen3d['p' + k]) perdeAc(k); } // güncellemeden önce bitirenler de yeni perdeyi görür
 
}

// Rütbe armaları: menüde ve kulelerin dibinde aynı resim kullanılır
const arma = D.ranks.map(({ color }, n) => {
  const st = 'fill="none" stroke="#fff6dc" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"', chev = y => `<path d="M14 ${y + 7}L24 ${y}L34 ${y + 7}" ${st}/>`;
  const yildiz = (y, k) => `<path transform="translate(24 ${y}) scale(${k})" d="M0-10L2.9-3.6L9.8-2.9L4.6 1.7L6.2 8.4L0 4.8L-6.2 8.4L-4.6 1.7L-9.8-2.9L-2.9-3.6Z" fill="#ffe27a" stroke="#371f18" stroke-width="2" stroke-linejoin="round"/>`;
  const ic = [chev(21), chev(15) + chev(26), chev(11) + chev(20) + chev(29), yildiz(19, 1.05) + chev(31), yildiz(27, 1.35)][n];
  const kanat = n > 2 ? '<path d="M9 16L0 12L2 22L-1 24L4 31L3 34L10 38ZM39 16L48 12L46 22L49 24L44 31L45 34L38 38Z" fill="#ffd34d" stroke="#371f18" stroke-width="2.5" stroke-linejoin="round"/>' : '', tac = n === 4 ? '<path d="M13 9L11-3L18 3L24-6L30 3L37-3L35 9Z" fill="#ffd34d" stroke="#371f18" stroke-width="2.5" stroke-linejoin="round"/>' : '';
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="112" height="120" viewBox="-4 -8 56 60">${kanat}<path d="M8 8Q24 2 40 8V28Q38 41 24 49Q10 41 8 28Z" fill="${color}" stroke="#371f18" stroke-width="3.5" stroke-linejoin="round"/><path d="M11.500 10.500Q24 5.500 36.500 10.500V18Q24 13 11.500 18Z" fill="#fff" opacity=".28"/>${ic}${tac}</svg>`);
}), armaImg = arma.map(u => { const i = new Image(); i.src = u; return i; });
const rutbe = (n, c = '') => `<img class="arma ${c}" src="${arma[n]}" alt="${D.ranks[n].name}">`;
// Kule sayıları: [ad, gösterim, çubuk değeri]. Çubuk aynı kulenin Efsane hâline göre dolar
function stats(type, s, k = 1) {
  const a = []; if (s.n) a.push(['Asker', s.n, s.n], ['Can', Math.round(s.hp * k), s.hp], ['Hasar', s.dmg, s.dmg]);
  else a.push(['Hasar', Math.round(s.dmg * k), s.dmg], ['Hız', (1 / s.rate).toFixed(1), 1 / s.rate], ['Menzil', Math.round(s.range), s.range]);
  if (s.ramp) { a[0] = ['Hasar', Math.round(s.dmg * k * 4) + '/sn', s.dmg]; a[1] = ['Güçlenme', s.ramp + ' kat', s.ramp]; }
  if (s.slow) a[1] = ['Yavaşlık', '%' + Math.round(s.slow * 100), s.slow]; if (s.splash) a[2] = ['Alan', Math.round(s.splash), s.splash]; return a;
}
const maxi = {}; const ust = type => maxi[type] ||= [0, 1].map(b => stats(type, E.specAt(type, 4, b))).reduce((a, b) => a.map((x, i) => [x[0], 0, Math.max(x[2], b[i][2])]));
const cubuk = (type, now, next) => `<span class="say">${now.map((a, i) => { const m = ust(type)[i][2], n = next?.[i], x = Math.min(100, a[2] / m * 100), y = n ? Math.min(100, n[2] / m * 100) : x, ar = n && n[1] !== a[1]; return `<span><i>${a[0]}</i><u><s style="width:${Math.max(x, y)}%"></s><s class="v" style="width:${Math.min(x, y)}%"></s></u><em>${a[1]}${ar ? ` <b class="${y < x ? 'az' : ''}">› ${n[1]}</b>` : ''}</em></span>`; }).join('')}</span>`;
const resim = (t, l = t.lvl, b = t.branch) => thumbs[t.type + l + (l > 1 ? b : '')];

// Pencereler
const box = (html, cls = '') => { modal = true; $('perde').hidden = false; const k = $('kutu'); k.className = cls; k.style.animation = 'none'; k.offsetWidth; k.style.animation = ''; k.innerHTML = html; };
const closeBox = () => { modal = false; $('perde').hidden = true; };
function upgrades() {
  box(`<div class="bas"><h2>Güçlendir</h2><span class="para">${ico('isik')}<b>${save.isik}</b></span></div><div>` + Object.entries(D.upgrades).map(([k, u]) => { const l = save.up[k] || 0, c = D.upgradeCost(l); return `<div class="gel"><div><b>${u.name}</b><small>${u.info}</small><span class="nokta">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'v' : ''}"></i>`).join('')}</span></div><button class="ana" data-up="${k}" ${l >= u.max || save.isik < c ? 'disabled' : ''}>${l >= u.max ? 'Tamam' : ico('isik') + c}</button></div>`; }).join('') + `</div><button class="yan" data-a="defter">Defter: kuleler ve düşmanlar</button><button class="yan" data-a="kapat">Haritaya dön</button>`);
}
// Defter: kule birleşimleri ve karşılaşılan düşmanlar
function defter() { box(`<h2>Defter</h2><button class="yan" data-a="birlesim">Kule birleşimleri ${bulunan()}</button><button class="yan" data-a="dusman">Düşmanlar</button><button class="yan" data-a="adlar">Adlar ${save.stars.filter(Boolean).length}/${D.levels.length}</button><button class="yan" data-a="dostlar">Dostlar ${Object.keys(save.dost).length}/${D.levels.length}</button><button class="yan" data-a="sirlar">Deniz sırları ${Object.keys(save.sir).length}/${Object.keys(D.sirlar).length}</button><button class="yan" data-a="alevler">Nişanlar ve fener alevi ${nisanSay()}/${D.levels.length * 3}</button><button class="ana" data-a="geri">Geri</button>`); }
// Zühre'nin defteri: her kurtarılan bölge bir ad ve bir hatıra bırakır
const ad = L => `<b>${L.hatira[0]}</b><small>${L.hatira[1]}</small>`;
function adlar() { box(`<h2>Zühre’nin defteri</h2><div class="adlar">${D.levels.map((L, i) => save.stars[i] ? `<div>${ad(L)}</div>` : `<div class="yok"><b>Silinmiş ad</b><small>${open(i) ? L.name + ' aydınlanınca okunacak' : 'Henüz ulaşılmadı'}</small></div>`).join('')}</div>${save.son && !g ? '<button class="yan" data-a="oteki">Öteki sonu oku</button>' : ''}<button class="ana" data-a="defter">Geri</button>`); }
function karar(then) { // son: iki yol da geçerli
  kararSonu = then; const K = D.karar; box(`<h2>${K.soru[0]}</h2><p>${K.soru[1]}</p><div class="cift">${['oku', 'kal'].map(k => `<button class="yan" data-son="${k}"><b>${K[k].name}</b><br><small>${K[k].info}</small></button>`).join('')}</div>`);
}
let kararSonu; function bitis(k) { save.son = k; store(); closeBox(); cal('fener'); say(D.karar[k].son, kararSonu); }
function dusman() { const l = Object.entries(D.enemies).filter(([t, q]) => !q.guc && t !== 'yavru' && save.say.oldu || save.tanidik?.[t]); box(`<h2>Düşmanlar</h2><p>${l.length ? 'Sesini duymak için dokun.' : 'Henüz kimseyle karşılaşmadın.'}</p><div class="tanit">${l.map(([t, q]) => `<div><button class="dinle" data-dinle="${t}"><img src="${thumbs['d_' + t]}" alt=""><span><b>${q.name}</b><small>${q.guc || 'Özel gücü yok.'}</small>${q.care ? `<small class="care">${q.care}</small>` : ''}</span></button></div>`).join('')}</div><button class="ana" data-a="defter">Geri</button>`); }
// Dostlar: tamamı canlanan her bölge bir hayvan dost bırakır
function dostlar() { box(`<h2>Dostlar</h2><p>Bir bölgenin tamamını canlandırıp kazanınca oranın dostu çıkagelir.</p><div class="tanit">${D.levels.map((L, i) => { const q = D.dostlar[L.id], v = save.dost[L.id]; return `<div class="${v ? '' : 'yok'}"><img src="${thumbs['h_' + L.id]}" alt=""><span><b>${v ? q[2] : 'Henüz gelmedi'}</b><small>${v ? `${L.name}. ${q[3]}` : open(i) ? L.name : 'Uzak bir bölge'}</small></span></div>`; }).join('')}</div><button class="ana" data-a="defter">Geri</button>`); }
// Bölge nişanları: aynı bölgeyi başka türlü oynamak için üç ayrı hedef
const nisanlari = L => ['hayat', ...D.bolgeNisan[L.id]];
const nisanSatir = (L, durum) => `<div class="nisanlar">${nisanlari(L).map(k => { const v = (save.nisan[L.id] || []).includes(k); return `<div class="${v ? 'v' : ''}">${ico('nisan')}<span><b>${D.nisanlar[k].name}</b><small>${D.nisanlar[k].info}</small></span><em>${v ? 'Alındı' : durum ? durum(k) : `${ico('isik')}${D.nisanOdul}`}</em></div>`; }).join('')}</div>`;
function nisanKutu(L, geri) { box(`<h2>${L.name} nişanları</h2><p>Hepsini aynı savaşta almak zorunda değilsin.</p>${nisanSatir(L)}<button class="ana" data-a="${geri}">Tamam</button>`); }
function alevler() { const n = nisanSay(), s = D.alevler.find(a => a.n > n); box(`<h2>Fener alevi</h2><p>${n} nişanın var.${s ? ` ${s.name} için ${s.n - n} nişan daha topla.` : ' Bütün alevler senin.'}</p><div class="alevler">${D.alevler.map(a => { const v = n >= a.n; return `<button data-alev="${a.id}" ${v ? '' : 'disabled'} aria-pressed="${save.alev === a.id}" class="${save.alev === a.id ? 'sec' : ''}"><i style="--a:${a.renk[0]};--b:${a.renk[1]};--c:${a.renk[2]}"></i><b>${a.name}</b><small>${save.alev === a.id ? 'Yanıyor' : v ? 'Yak' : a.n + ' nişan'}</small></button>`; }).join('')}</div><p>Nişanlar haritada bölge adının yanında durur.</p><button class="ana" data-a="defter">Geri</button>`); }
// Günün nöbeti
const degis = id => D.gunun.iyi[id] || D.gunun.kotu[id], ad3 = id => degis(id).name;
const degisler = l => `<div class="nisanlar">${l.map(id => { const q = degis(id), iyi = id in D.gunun.iyi; return `<div class="${iyi ? 'v' : 'kotu'}">${ico(q.icon)}<span><b>${q.name}</b><small>${q.info}</small></span><em>${iyi ? 'İyi' : 'Zor'}</em></div>`; }).join('')}</div>`;
function gununKutu() { const G = gununNobeti(), v = save.gunun.d === G.d; box(`<h2>Günün nöbeti</h2><p><b>${D.levels[G.li].name}</b>, ${D.gunun.dalga} dalga. Bütün kuleler açık, güçlendirmeler herkeste aynı. Yarın yenisi gelir.</p>${degisler(G.gun)}<p>${v ? `Bugünkü puanın ${save.gunun.puan}. ` : ''}${save.gunun.enIyi ? `En iyi puanın ${save.gunun.enIyi}.` : 'Puanın kadar ışık kazanırsın.'}</p><button class="ana" data-a="nobet">${v ? 'Puanını geç' : 'Nöbete başla'}</button><button class="yan" data-a="kapat">Haritaya dön</button>`); }
function nobetBasla() { const G = gununNobeti(); g = E.create(G.li, D.gunun.up, G.seed, { zor: 1, sonsuz: true, gun: G.gun }); g.tohum = G.tohum; g.gunD = G.d; enter(); sc.cine = true; frameCam(true); sc.cine = false; frameCam(); banner('Günün nöbeti'); }
const nobetSoz = () => `Son Fener, günün nöbeti ${g.gunD.split('-').reverse().slice(0, 2).join('.')}: ${E.puan(g)} puan, ${g.cleared}/${D.gunun.dalga} dalga. ${D.levels[g.li].name}. Geçebilir misin?`;
function gununSonu() {
  ended = true; sel = null; aim = false; panel(); const win = g.over === 'win', p = E.puan(g), eski = save.gunun.d === g.gunD ? save.gunun.puan : 0, o = gununBitti(g.gunD, p); if (win || g.cleared >= 5) basari(say2('gunun')); if (win) sc.victory(); store(); cal(win || o.enIyi ? 'win' : 'lose'); ses.mod('sus');
  setTimeout(() => sc && ended && box(`<h2>${p} puan</h2><p>${o.enIyi ? 'Şimdiye kadarki en iyi puanın!' : eski && !o.yeni ? `Bugünkü en iyin ${eski}. ${eski - p} puan kaldı.` : win ? 'On iki dalganın hepsini durdurdun.' : `${g.cleared} dalga dayandın.`}</p><div class="puan">${[['Dalga', g.cleared * 100], ...(win ? [['Kalan can', 300 + g.lives * 15]] : []), ['Düşman', g.kills * 2], ['Canlanma', Math.round(E.hayat(g) * 200)], ['Kombo', g.best * 5]].map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join('')}</div>${o.isik ? `<p class="odul">${ico('isik')}+${o.isik} ışık</p>` : ''}<button class="ana" data-a="tekrar">Puanını geç</button><button class="yan" data-a="paylas">Sonucu kopyala</button><button class="yan" data-a="harita">Haritaya dön</button><p class="not" role="status"></p>`, 'son'), 1500);
}
// Yenilince üç dalga geriye dönme hakkı: her savaşta bir kez, en çok bir yıldız
let gecmis = []; const anla = () => { gecmis.push(JSON.stringify({ ...g, ev: [] })); if (gecmis.length > 3) gecmis.shift(); };
function geriDon() { const v = g.verildi || 0; g = JSON.parse(gecmis[0]); Object.assign(g, { geri: true, verildi: v, lives: Math.max(g.lives, Math.ceil(g.maxLives / 2)) }); g.towers.forEach((t, i) => t?.men && E.muster(g, i)); enter(); sc.cine = false; frameCam(true); banner(`${g.cleared}. dalgadan devam`); secim(); }
// Canlanma göstergesine dokununca
function hayatKutu() { const h = Math.floor(E.hayat(g) * 100), s = D.hayat.odul[g.hy]; paused = true; box(`<h2>Canlanma %${h}</h2><p>Kuleler çevresine hayat verir, rütbe arttıkça daha uzağa. ${s ? `%${s[0] * 100} olunca ${s[1]} altın gelir.` : h >= 100 ? 'Bölge canlandı!' : ''} Gece kurtlar yalnız canlanmamış yerlerden iner.</p>${g.gun ? degisler(g.gun) : g.sonsuz ? '' : nisanSatir(D.levels[g.li], k => g.geri ? 'Olmaz' : ['hayat', 'acele', 'cesur', 'omuz', 'efsane'].includes(k) ? (E.nisan(g, k) ? 'Tamam' : 'Sürüyor') : E.nisan(g, k) ? 'Sürüyor' : 'Kaçtı')}<button class="ana" data-a="devam">Tamam</button>`); }
// Günlük hediye, görevler ve başarılar
let sekme = 0;
function gorevler() {
  const v = hediyeVar(), n = save.hediye.n % 7, bt = biten(), satir = (tur, q, p, tamam) => `<div class="gorev ${tamam ? 'tamam' : ''}"><span><b>${q.name}</b>${q.info ? `<small>${q.info}</small>` : ''}<u><s style="width:${p / q.n * 100}%"></s></u></span>${tamam ? '<em>Alındı</em>' : bt.includes(q) ? `<button class="ana" data-al="${tur}" data-id="${q.id}">${ico('isik')}${q.odul}</button>` : `<em>${p}/${q.n}<small>${ico('isik')}${q.odul}</small></em>`}</div>`;
  box(`<div class="bas"><h2>Görevler</h2><span class="para">${ico('isik')}<b>${save.isik}</b></span></div><div class="modlar iki"><button data-sekme="0" aria-pressed="${!sekme}" class="${sekme ? '' : 'sec'}">Bugün</button><button data-sekme="1" aria-pressed="${!!sekme}" class="${sekme ? 'sec' : ''}">Başarılar ${D.basarilar.filter(q => save.basari[q.id]).length}/${D.basarilar.length}</button></div>`
    + (sekme ? `<div class="gorevler">${[...D.basarilar].sort((a, b) => bt.includes(b) - bt.includes(a) || !!save.basari[a.id] - !!save.basari[b.id]).map(q => satir('basari', q, ilerle.basari(q), save.basari[q.id])).join('')}</div>`
      : `<ol class="hediye">${D.gunluk.map((o, i) => `<li class="${i < n || (!v && n === 0 && save.hediye.n) ? 'gec' : i === n && v ? 'sim' : ''}"><small>${i + 1}. gün</small>${ico('isik')}<b>${o}</b></li>`).join('')}</ol><button class="ana" data-al="hediye" ${v ? '' : 'disabled'}>${v ? `Günün hediyesini al: ${D.gunluk[n]} ışık` : 'Yarın yeni hediye var'}</button><div class="gorevler">${gun().map(q => satir('gorev', q, ilerle.gorev(q), save.gun.al.includes(q.id))).join('')}</div>`) + `<button class="yan" data-a="kapat">Haritaya dön</button>`, 'uzun');
}
function ayarlar() {
  const A = save.ayar, ac = (k, ad, not) => `<button class="ayar" role="switch" aria-checked="${A[k]}" data-ac="${k}"><span><b>${ad}</b><small>${not}</small></span><i></i></button>`;
  box(`<h2>Ayarlar</h2><div class="ayarlar"><label class="ayar"><b>Müzik</b><input type="range" id="a-muzik" min="0" max="1" step=".05" value="${A.muzik}"></label><label class="ayar"><b>Sesler</b><input type="range" id="a-efekt" min="0" max="1" step=".05" value="${A.efekt}"></label>${ac('titre', 'Titreşim', 'Önemli anlarda telefon titrer')}${ac('sars', 'Ekran sarsıntısı', 'Büyük vuruşlarda ekran sallanır')}${ac('buyuk', 'Büyük yazı', 'Pencereler ve ipuçları büyür')}
    <div class="ayar"><b>Görüntü</b><div class="modlar">${[['hafif', 'Hafif'], ['oto', 'Otomatik'], ['yuksek', 'Yüksek']].map(([k, n]) => `<button data-kalite="${k}" aria-pressed="${A.kalite === k}" class="${A.kalite === k ? 'sec' : ''}">${n}</button>`).join('')}</div></div></div>
    ${g ? '' : `<div class="cift"><button class="yan" data-a="yedek">Yedekle</button><button class="yan" data-a="ogret">Öğreticiyi aç</button><button class="yan" data-a="emek">Emeği geçenler</button><button class="yan" data-a="sil">Sıfırla</button></div>`}<button class="ana" data-a="geri">Tamam</button>`);
}
function yedekle(not = '') { box(`<h2>Yedekle</h2><p>Bu kodu sakla. Başka bir cihazda buraya yapıştırınca ilerlemen gelir.</p><textarea id="yedekKod" rows="4" aria-label="Yedek kodu" spellcheck="false">${yedek()}</textarea><p class="not" role="status">${not}</p><button class="ana" data-a="kopya">Kodu kopyala</button><button class="yan" data-a="yukle">Yapıştırdığım kodu yükle</button><button class="yan" data-a="ayarlar">Geri</button>`); }
function emek() { box(`<h2>Emeği geçenler</h2><div class="metin"><p><b>3D karakterler ve binalar:</b> Kay Lousberg, KayKit (CC0)</p><p><b>Çalgı kayıtları:</b> Versilian Studios, VSCO 2 Community Edition (CC0). Müzikler bu oyun için yazıldı.</p><p><b>3D motoru:</b> three.js (MIT)</p><p><b>Yazı tipi:</b> Baloo 2, Ek Type (OFL)</p><p><b>Gizlilik:</b> Oyun hesap istemez, kişisel bilgi toplamaz, reklam göstermez. İlerlemen yalnız bu cihazda durur.</p></div><button class="ana" data-a="ayarlar">Geri</button>`); }
$('kutu').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.up) { const k = b.dataset.up, l = save.up[k] || 0, c = D.upgradeCost(l); if (save.isik >= c && l < D.upgrades[k].max) { save.isik -= c; save.up[k] = l + 1; store(); cal('up'); upgrades(); $('isikSay').textContent = save.isik; } }
  if (b.dataset.kart) { E.pick(g, +b.dataset.kart); closeBox(); strip(); secim(); }
  if (b.dataset.ogren) { E.learn(g, +b.dataset.ogren); closeBox(); strip(); secim(); }
  if (b.dataset.kapi) { E.choose(g, +b.dataset.kapi); closeBox(); }
  if (b.dataset.sekme) { sekme = +b.dataset.sekme; cal('tik'); gorevler(); }
  if (b.dataset.al) { const n = al(b.dataset.al, b.dataset.id); if (n) { cal('kart'); titre(20); gorevler(); $('isikSay').textContent = save.isik; } }
  if (b.dataset.alev) { save.alev = b.dataset.alev; store(); cal('fener'); alevler(); if (map) { const p = map.perde, i = picked; adaya(p); picked = i; places(); } }
  if (b.dataset.ac) { const k = b.dataset.ac; save.ayar[k] = !save.ayar[k]; store(); cal('tik'); ayarla(); b.setAttribute('aria-checked', save.ayar[k]); if (k === 'titre') titre(40); }
  if (b.dataset.kalite) { save.ayar.kalite = b.dataset.kalite; store(); cal('tik'); ayarla(); ayarlar(); }
  if (b.dataset.gec) { closeBox(); cal('tik'); adaya(+b.dataset.gec); } if (b.dataset.dinle) gelis(b.dataset.dinle, 2); if (b.dataset.son) bitis(b.dataset.son);
  const a = b.dataset.a; if (a) cal('tik');
  if (a === 'kapat') { closeBox(); places(); } if (a === 'devam') { closeBox(); paused = false; secim(); } if (a === 'birlesim') kitap(); if (a === 'geri') g ? pause() : geri(); if (a === 'harita') goMap(b.dataset.w ? +b.dataset.w : undefined); if (a === 'tekrar') g.gun ? nobetBasla() : start(g.li); if (a === 'nobet') nobetBasla(); if (a === 'geridon') geriDon(); if (a === 'kolay') { g.zor--; save.mod = g.zor; store(); start(g.li); }
  if (a === 'dostlar') dostlar(); if (a === 'alevler') alevler(); if (a === 'paylas') { const n = $('kutu').querySelector('.not'), t = nobetSoz(), ok = () => { n.textContent = 'Kopyalandı. Mesaja yapıştırıp gönderebilirsin.'; }, yok = () => { n.textContent = t; }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(ok, yok) : yok(); }
  if (a === 'ayarlar') ayarlar(); if (a === 'defter') defter(); if (a === 'dusman') dusman(); if (a === 'adlar') adlar(); if (a === 'sirlar') sirlar(); if (a === 'oteki') { closeBox(); $('harita').hidden = true; say(D.karar[save.son === 'oku' ? 'kal' : 'oku'].son, () => { $('harita').hidden = false; adlar(); }); } if (a === 'emek') emek(); if (a === 'yedek') yedekle();
  if (a === 'kopya') { const t = $('yedekKod'); t.value = yedek(); t.select(); const ok = v => { const n = $('kutu').querySelector('.not'); if (n) n.textContent = v ? 'Kopyalandı.' : 'Kod seçildi, elle kopyala.'; }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(t.value).then(() => ok(true), () => ok(false)) : ok(false); }
  if (a === 'yukle') { if (yedekYukle($('yedekKod').value)) { ayarla(); goMap(); box('<h2>İlerlemen geldi</h2><button class="ana" data-a="kapat">Tamam</button>'); } else $('kutu').querySelector('.not').textContent = 'Bu kod okunamadı. Tamamını yapıştırdığından emin ol.'; }
  if (a === 'sil') box('<h2>Her şey silinsin mi?</h2><p>Yıldızların, ışığın ve köylerin silinir. Geri alınamaz.</p><button class="yan" data-a="silevet">Evet, sıfırla</button><button class="ana" data-a="ayarlar">Vazgeç</button>');
  if (a === 'silevet') { sifirla(); goMap(); } if (a === 'ogret') { save.ogrendi = false; store(); picked = 0; save.mod = 1; closeBox(); start(0); }
  if (a === 'nobetbit') { closeBox(); paused = false; g.over = 'lose'; }
};
$('kutu').addEventListener('input', e => { const k = { 'a-muzik': 'muzik', 'a-efekt': 'efekt' }[e.target.id]; if (!k) return; save.ayar[k] = ses[k] = +e.target.value; if (k === 'efekt') cal('altin'); store(); });
const geri = () => { closeBox(); places(); };
$('ayarBtn').onclick = () => { cal('tik'); ayarlar(); }; $('gorevBtn').onclick = () => { cal('tik'); sekme = 0; gorevler(); };
const SK = 'son-fener-savas', sakla = () => { try { if (g && !g.over && g.wave && screen === 'savas') localStorage.setItem(SK, JSON.stringify({ ...g, ev: [] })); else localStorage.removeItem(SK); } catch {} };
function pause() { if (!g || g.over || talk) return; paused = true; sakla(); box(`<h2>Duraklatıldı</h2>${g.gun ? `<p>Günün nöbeti: ${g.gun.map(ad3).join(', ')}</p>` : ''}<button class="ana" data-a="devam">Devam et</button><button class="yan" data-a="defter">Defter: kuleler ve düşmanlar</button><button class="yan" data-a="ayarlar">Ayarlar</button><button class="yan" data-a="tekrar">Baştan başla</button>${g.sonsuz && !g.gun && g.cleared ? '<button class="yan" data-a="nobetbit">Nöbeti bitir, ödülü al</button>' : ''}<button class="yan" data-a="harita">Haritaya dön</button>`); }
const face = i => thumbs[i] ? `<img src="${thumbs[i]}" alt="">` : ico(i === 'isik' ? 'buz' : i);
function offer() { sel = null; aim = false; panel(); cal('offer'); box(`<h2>Bir güç seç</h2><div class="guc">${g.offer.map((id, i) => { const c = D.cards[id]; return `<button data-kart="${i}" class="${c.epic ? 'epic' : ''}"><span class="r">${face(c.icon)}</span><b>${c.name}</b><span>${c.info}</span>${c.epic ? '<em>Efsanevi</em>' : ''}</button>`; }).join('')}</div>`, 'secim'); }
// Yol seçimi, birleşim defteri ve düşman tanıtımı
const secim = () => !g || g.over ? 0 : g.hsel?.length ? seviye() : g.offer ? offer() : g?.gate ? kapi() : 0;
function seviye() { // Toprak seviye atladı: iki güçten biri
  sel = null; aim = false; panel(); cal('level'); const P = D.hero.pairs[g.hsel[0]];
  box(`<h2>Toprak güçlendi!</h2><p>Seviye ${g.hero.lvl}. Nasıl bir savaşçı olsun?</p><div class="guc iki">${P.map((id, i) => { const c = D.powers[id]; return `<button data-ogren="${i}" class="epic"><span class="r"><img src="${thumbs['p_' + id]}" alt=""></span><b>${c.name}</b><span>${c.info}</span></button>`; }).join('')}</div>`, 'secim');
}
function kapi() {
  sel = null; aim = false; panel(); cal('wave'); box(`<h2>Yolunu seç</h2><div class="kapilar">${g.gate.map((id, i) => { const c = D.gates[id]; return `<button data-kapi="${i}" class="${c.danger ? 'tehlike' : ''}"><em>${c.danger ? 'Tehlikeli' : 'Güvenli'}</em><span class="r">${c.danger ? `<img src="${thumbs['d_' + c.yuz]}" alt="">` : ico(c.icon)}</span><b>${c.name}</b><span>${c.risk}</span><strong>${c.danger ? 'Kazanırsan' : ''} ${ico(c.icon)}${c.prize}</strong></button>`; }).join('')}</div>`, 'secim');
}
const bulunan = () => `${Object.keys(D.combos).filter(k => save.kesif?.[k]).length}/${Object.keys(D.combos).length}`;
function kitap() { box(`<h2>Kule birleşimleri</h2><p>Farklı iki kuleyi yan yana kur, birbirlerine güç versinler.</p><div class="kitap">${Object.entries(D.combos).map(([id, c]) => { const [a, b] = id.split('+'), v = save.kesif?.[id]; return `<div class="${v ? 'v' : ''}"><img src="${thumbs[a]}" alt="${D.towers[a].name}"><img src="${thumbs[b]}" alt="${D.towers[b].name}"><span><b>${v ? c.name : 'Keşfedilmedi'}</b><small>${v ? c.info : `${D.towers[a].name} ve ${D.towers[b].name}`}</small></span></div>`; }).join('')}</div><button class="ana" data-a="defter">Geri</button>`); }
function tanit(types, baslik, not = '') { box(`<h2>${baslik}</h2>${not ? `<p class="gecenot">${ico('ay')}<span>${not}</span></p>` : ''}<div class="tanit">${types.map(t => { const q = D.enemies[t]; return `<div><img src="${thumbs['d_' + t]}" alt=""><span><b>${q.name}</b><small>${q.guc || 'Özel gücü yok.'}</small>${q.care ? `<small class="care">${q.care}</small>` : ''}</span></div>`; }).join('')}</div><button class="ana" data-a="devam">Tamam</button>`); }
let gk = ''; function gelecek() { // sıradaki dalganın düşmanları
  const el = $('gelecek'), V = E.canCall(g) && sel == null ? E.wave(g) : null, m = g.mod && D.gates[g.mod.id], gece = V && E.night(g, g.wave), key = V ? g.wave + (g.mod?.id || '') + (V.list.find(l => l[0] === 'kurt')?.[1] || '') : m?.win ? 'm' + g.mod.id : ''; if (key === gk) return; gk = key; el.hidden = !key; if (!key) return;
  const sum = {}; for (const [t, n] of V?.list || []) sum[t] = (sum[t] || 0) + n;
  el.classList.toggle('sik', Object.keys(sum).length > 3); el.innerHTML = (V ? `${m?.win ? '' : `<small class="${gece ? 'gece' : ''}">${gece ? ico('ay') : 'Gelecek<br>dalga'}</small>`}<span>${Object.entries(sum).map(([t, n]) => `<i><img src="${thumbs['d_' + t]}" alt="${D.enemies[t].name}"><b>${n}</b></i>`).join('')}</span>` : '') ; if (m?.win) el.insertAdjacentHTML('afterbegin', `<em>${m.name}: ${m.prize}</em>`);
}
$('gelecek').onclick = () => { const V = g && E.canCall(g) && E.wave(g); if (!V) return; cal('tik'); paused = true; tanit([...new Set(V.list.map(l => l[0]))], E.night(g, g.wave) ? 'Gece dalgası' : 'Gelecek dalga', E.night(g, g.wave) ? GECE : ''); };
const GECE = 'Karanlıkta düşmanlar hızlanır ama daha çok altın verir. Işığın dışındaki kule yakını görür. Toprak’ın meşalesi, Büyücü, Alev ve Işık kuleleri çevreyi aydınlatır.';
const acik = id => g?.gun || D.towers[id].need == null || save.stars[D.towers[id].need] > 0; // kule kazanılmış mı
function strip() { const l = (g.hero.guc || []).map(id => `<span class="epic"><img src="${thumbs['p_' + id]}" alt="${D.powers[id].name}"></span>`).concat(Object.entries(g.cards).filter(([id]) => id !== 'altin' && id !== 'can').map(([id, n]) => `<span class="${D.cards[id].epic ? 'epic' : ''}">${face(D.cards[id].icon)}${n > 1 ? `<b>${n}</b>` : ''}</span>`)); $('kartSerit').innerHTML = (l.length > 4 ? [...l.slice(0, 3), `<span class="cok">+${l.length - 3}</span>`] : l).join(''); }

// Konuşmalar
let araBit = 0, araSira = null; // savaş sürerken gelen tek satırlık söz: oyunu durdurmaz
const araSus = () => { araSira = null; araBit = 0; $('ara').hidden = true; };
function araKare(now) { const e = $('ara'); if (araSira && !modal && !talk && !$('ipucu').textContent) { const [who, s] = araSira; araSira = null; e.innerHTML = `<img src="${thumbs[D.yuz[who]]}" alt=""><span><b>${D.people[who]}</b>${s}</span>`; e.hidden = false; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; araBit = now + 3200 + s.length * 55; } else if (!e.hidden && now > araBit) e.hidden = true; }
function say(lines, then) { talk = { lines, i: 0, then }; $('konusma').hidden = false; $('komut').hidden = true; line(); $('konusma').focus({ preventScroll: true }); }
function line() { const [who, s] = talk.lines[talk.i]; $('kim').textContent = D.people[who]; $('soz').textContent = s; $('yuz').src = thumbs[D.yuz[who]]; if (sc) { const c = who === 'zuhre' ? sc.zuhre : who === 'toprak' ? sc.hero : null; if (c) { c.play(who === 'zuhre' ? 'Spellcast_Raise' : '2H_Melee_Attack_Chop', { once: true, speed: 1.2, again: true }); c.busy = 1.4; } } }
$('konusma').onclick = () => { if (!talk) return; cal('tik'); if (++talk.i < talk.lines.length) return line(); const t = talk.then; talk = null; $('konusma').hidden = true; $('komut').hidden = false; t && t(); };

// Savaş
function start(li) {
  const eski = g, md = eski && eski.li === li ? [eski.zor, eski.sonsuz] : save.stars[li] || save.stars.some(Boolean) ? [save.mod === 3 ? 1 : save.mod, save.mod === 3 && save.stars[li] > 0] : [1, false];
  g = E.create(li, save.up, (Math.random() * 4e9) | 0, { zor: md[0] ?? 1, sonsuz: md[1] }); g.tohum = Math.floor(Math.random() * 999); enter(); if (!save.seen3d[li]) { sc.cine = true; $('savas').hidden = true; frameCam(true); say(D.levels[li].intro, () => { save.seen3d[li] = true; store(); sc.cine = false; $('savas').hidden = false; frameCam(); banner(D.levels[li].name); }); } else { sc.cine = true; frameCam(true); sc.cine = false; frameCam(); banner(D.levels[li].name); }
}
function enter() { araSus(); gecmis = []; g.iz ||= {}; g.hy ??= D.hayat.odul.length; sesHazirla([...new Set([...D.levels[g.li].waves.flat().map(q => q[0]), 'kemik', 'yavru', 'kurt', ...(g.sonsuz ? Object.keys(D.enemies) : [])])]); map?.dispose(); map = null; sc?.dispose(); sel = null; aim = false; paused = false; ended = false; moved = spun = atti = false; el(null); acc = 0; coins = []; closeBox(); gk = '-'; temiz = g.cleared; sc = new Savas(g.li, .28); golge(); sc.dayTo = .28; show('savas'); panel(); strip(); hud(); ses.mod('savas'); frameCam(true); }
const banner = (s, cls = '') => { $('duyuru').innerHTML = `<b class="${cls}"></b>`; $('duyuru').firstChild.textContent = s; };
function finish() { sakla(); araSus(); el(null); if (g.gun) return gununSonu(); if (g.sonsuz) return nobetSonu();
  ended = true; sel = null; aim = false; panel(); const li = g.li, L = D.levels[li], win = g.over === 'win', old = save.stars[li], first = win && !old, kat = D.modes[g.zor ?? 1].odul, got = Math.round((win ? (first ? 40 : 12) + 10 * Math.max(0, g.stars - old) : g.cleared * 4) * kat) - (win ? 0 : g.verildi || 0), al2 = save.nisan[L.id] || [], yeni = win && !g.geri ? nisanlari(L).filter(k => !al2.includes(k) && E.nisan(g, k)) : [], dost = yeni.includes('hayat') && !save.dost[L.id] ? D.dostlar[L.id] : null;
  if (yeni.length) { save.nisan[L.id] = [...al2, ...yeni]; save.isik += yeni.length * D.nisanOdul; } if (dost) save.dost[L.id] = true; if (win) delete save.yenik[L.id]; else { save.yenik[L.id] = (save.yenik[L.id] || 0) + 1; g.verildi = got + (g.verildi || 0); }
  if (win) { save.isik += save.stars.some(Boolean) ? income() : 0; save.at = Date.now(); save.stars[li] = Math.max(old, g.stars); sc.victory(); basari(say2('zafer')); if (g.lives >= g.maxLives && !Object.keys(g.kacan || {}).length) basari(say2('kusursuz')); if (g.zor === 2) basari(say2('zorZafer')); titre(60); if (yeni.length) basari(biten().filter(q => !bildi.has(q.id) && ['dost', 'nisan'].includes(q.id) && bildi.add(q.id))); } save.isik += got; store(); cal(win ? 'win' : 'lose'); ses.mod('sus');
  const tum = E.total(g), kalan = tum - g.cleared, bs = g.enemies.find(e => D.enemies[e.type].boss);
  const res = () => box(win ? `${stars(g.stars)}<h2>${L.name} aydınlandı!</h2>${g.geri ? '<p>Geri dönerek kazandın, bir yıldız sayıldı.</p>' : g.stars < 3 ? `<p>Üç yıldız için fener canının en az ${Math.ceil(g.maxLives * .85)}’i kalmalı. Sende ${g.lives} kaldı.</p>` : `<p>${g.kills} düşman, en uzun kombo ${g.best}</p>`}${yeni.length ? `<div class="yeniler">${yeni.map(k => `<span>${ico('nisan')}${D.nisanlar[k].name}</span>`).join('')}</div>` : ''}${dost ? `<div class="dost"><img src="${thumbs['h_' + L.id]}" alt=""><span><b>${dost[2]} geldi!</b>${dost[3]}</span></div>` : ''}${first ? `<div class="hatira"><small>Deftere bir ad yazıldı</small>${`<b>${L.hatira[0]}</b><span>${L.hatira[1]}</span>`}</div>` : ozet()}<p class="odul">${ico('isik')}+${got + yeni.length * D.nisanOdul} ışık</p><button class="ana" data-a="harita" ${first ? `data-w="${li}"` : ''}>${first ? 'Köyü kur' : 'Haritaya dön'}</button>`
    : `<h2>${kalan <= 2 ? 'Az kalmıştı!' : 'Fener söndü'}</h2><div class="yakin"><u><s style="width:${g.cleared / tum * 100}%"></s></u><b>${bs ? `${D.enemies[bs.type].name} %${Math.max(1, Math.ceil(bs.hp / bs.max * 100))} canla kaldı` : kalan === 1 ? 'Yalnız son dalga kalmıştı' : `${tum} dalganın ${g.cleared} tanesini durdurdun`}</b></div><p>${ogut().trim()}</p>${ozet()}<p class="odul">${ico('isik')}+${got} ışık</p>${gecmis.length && !g.geri && g.cleared > 3 ? `<button class="ana" data-a="geridon">${JSON.parse(gecmis[0]).cleared}. dalgaya geri dön<small>Bir kez, en çok bir yıldız</small></button><button class="yan" data-a="tekrar">Baştan dene</button>` : '<button class="ana" data-a="tekrar">Tekrar dene</button>'}${save.yenik[L.id] >= 2 && g.zor > 0 ? `<button class="yan" data-a="kolay">${D.modes[g.zor - 1].name} zorlukta dene</button>` : ''}<button class="yan" data-a="harita">Haritaya dön ve güçlen</button>`, 'son');
  setTimeout(() => { if (!sc || !ended) return; if (win) { const e = L.path.at(-1), H = g.hero; Object.assign(H, { x: e[0] - 42, y: e[1] + 18, dead: 0, hp: H.max, dx: 0, dy: 1, moving: false, spin: 0 }); $('savas').hidden = true; sc.cine = true; if (first && L.bekci) sc.guard(); frameCam(); } setTimeout(() => { if (sc && ended) first ? say(L.outro, L.id === 'burun' ? () => karar(res) : res) : res(); }, win ? 1500 : 300); }, 1300);
}
// Savaş özeti: hasarı en çok kim verdi, kim kaçtı
function ozet() { const l = Object.entries(g.stat || {}).sort((a, b) => b[1] - a[1]).slice(0, 4), t = Object.values(g.stat || {}).reduce((a, b) => a + b, 0); return l.length ? `<div class="ozet">${l.map(([k, v]) => `<span><img src="${thumbs[k]}" alt=""><i>${k === 'hero' ? D.hero.name : D.towers[k].name}</i><u><s style="width:${v / l[0][1] * 100}%"></s></u><em>%${Math.round(v / t * 100)}</em></span>`).join('')}</div>` : ''; }
function ogut() { const k = Object.entries(g.kacan || {}).sort((a, b) => b[1] * D.enemies[b[0]].leak - a[1] * D.enemies[a[0]].leak)[0]?.[0]; return k ? ` En çok zararı ${D.enemies[k].name} verdi. ${D.ogut[k]}` : ''; }
function nobetSonu() {
  ended = true; sel = null; aim = false; panel(); const L = D.levels[g.li], n = g.cleared, eski = +save.rekor[L.id] || 0, yeni = n > eski, got = Math.round((n * 4 + (yeni ? (n - eski) * 2 : 0)) * D.modes[g.zor ?? 1].odul); if (yeni) save.rekor[L.id] = n; save.isik += got; basari(say2('enSonsuz', n, true)); store(); cal(yeni ? 'win' : 'lose'); ses.mod('sus');
  setTimeout(() => sc && ended && box(`<h2>${yeni ? 'Yeni rekor!' : 'Nöbet bitti'}</h2><p>${L.name} nöbetinde ${n} dalga dayandın.${yeni ? '' : ` Rekorun ${eski}.`}</p>${ozet()}<p class="odul">${ico('isik')}+${got} ışık</p><button class="ana" data-a="tekrar">Bir nöbet daha</button><button class="yan" data-a="harita">Haritaya dön</button>`, 'son'), 1500);
}
const say2 = (k, n, m) => sayac(k, n, m), bildi = new Set(D.basarilar.filter(q => save.basari[q.id]).map(q => q.id));
let bk = []; function basari(l) { if (l?.length) { bk.push(...l); if (bk.length === l.length) bildir(); } } // yeni biten görev ve başarı bildirimi
function bildir() { const q = bk[0], e = $('bildirim'); if (!q) return; e.innerHTML = `<b>${ico('kupa')}<span><small>${D.gorevler.includes(q) ? 'Görev tamam' : 'Başarı'}</small>${q.name}</span></b>`; cal('basari'); titre(20); setTimeout(() => { e.innerHTML = ''; bk.shift(); bildir(); }, 2800); }
const txt = (id, s) => { const e = $(id); if (e.textContent !== s) { e.textContent = s; return true; } };
const zip = id => { const e = $(id); e.classList.remove('zip'); e.offsetWidth; e.classList.add('zip'); };
let shown = 0, hayK = -1;
function hud() { $('savas').classList.toggle('firtina', !!g.kumf);
  const n = E.total(g), fly = coins.reduce((a, c) => a + c.n, 0); shown = Math.max(0, g.gold - fly); txt('canSay', '' + g.lives); txt('altinSay', '' + shown); txt('dalgaSay', g.sonsuz && !g.gun ? '' + g.wave : `${g.wave}/${n}`); { const h = E.hayat(g), k = Math.floor(h * 100); if (k !== hayK) { if (k > hayK && hayK >= 0) zip('canlan'); hayK = k; $('canlan').style.setProperty('--h', h); $('canlan').classList.toggle('tam', h >= 1); $('dalgaBtn').setAttribute('aria-label', `Canlanma yüzde ${k}. Ayrıntılar`); } } gelecek();
  for (const k of ['kasirga', 'meteor', 'isik']) { const b = $('y' + k), full = D.skills[k].cd * Math.pow(.7, g.cards.zaman || 0), off = g.cd[k] > 0 || (k === 'kasirga' && g.hero.dead > 0); b.style.setProperty('--d', Math.ceil(g.cd[k] / full * 100) + '%'); b.disabled = off; b.classList.toggle('hazir', !off && g.enemies.length > 3); }
  $('ymeteor').classList.toggle('sec', aim); const c = $('cagir'), any = g.towers.some(Boolean), can = E.canCall(g) && (g.wave > 0 || any);
  const h = !g.wave ? (any ? 'Dalgayı başlat' : 'Önce kule kur') : can ? `Şimdi çağır<small>+${g.wave > g.cleared ? 25 : Math.ceil(g.next || 0)} altın</small>` : g.wave === n ? 'Son dalga!' : 'Geliyorlar'; if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h; } c.disabled = !can;
  txt('ipucu', aim ? 'Meteorun düşeceği yere dokun' : g.over || talk || modal || sc.cine ? '' : ogret(any));
  $('savas').classList.toggle('secili', sel != null); $('savas').classList.toggle('ipuclu', !!$('ipucu').textContent);
  if (sel != null) document.querySelectorAll('#kule [data-c]').forEach(b => b.classList.toggle('pahali', +b.dataset.c > g.gold));
}
// Öğretici: ilk savaşta parmak, sıradaki işi gösterir. Oyunu durdurmaz, oyuncu isterse aldırmaz
const el = (x, y) => { const e = $('parmak'); if (x == null) { e.hidden = true; return; } e.hidden = false; e.style.transform = `translate(${x}px,${y}px)`; };
const elDom = q => { const b = document.querySelector(q)?.getBoundingClientRect(); b?.width ? el(b.left + b.width / 2, b.top + b.height / 2) : el(null); };
function ogret(any) {
  if (g.li === 0 && !g.sonsuz && !save.ogrendi && g.cleared > 2) { save.ogrendi = true; store(); }
  if (g.li !== 0 || save.ogrendi || g.sonsuz) { el(null); return ''; } const T = g.towers, kur = T.filter(Boolean).length, yer = i => { const q = project(sc.pads[i].position); el(q.x, q.y); };
  if (kur < 2 && !g.wave) { const tip = kur ? 'okcu' : 'kisla', i = kur ? [4, 3, 5].find(i => !T[i]) : [1, 0, 2].find(i => !T[i]); if (T.some(t => t?.type === tip) || g.gold < 60) return dalgaya(); if (sel == null || T[sel]) { if (i == null) return dalgaya(); yer(i); return kur ? 'Şimdi arkasına bir Okçu kur' : 'Parlayan taşa dokun, ilk kuleni kur'; } elDom(`#kule [data-t=${tip}]`); return ''; }
  if (!g.wave) return dalgaya(); if (sel != null) { const b = g.gold >= (E.options(T[sel] || { lvl: 9, type: 'okcu' })[0]?.cost ?? 1e9) && !T.some(t => t?.lvl); b ? elDom('#kule [data-k=yuk]') : el(null); return ''; }
  if (g.wave && g.wave < 3 && !moved && g.enemies.length > 2) { el(null); return 'Toprak kendisi saldırır. Dokunduğun yeri nöbet noktası yapar'; }
  if (!spun && g.hero.n > 1 && !g.cd.kasirga) { elDom('#ykasirga'); return 'Toprak’ın etrafı sarıldı, Kasırga’ya bas!'; }
  if (!T.some(t => t?.lvl)) { const i = T.findIndex(t => t && E.options(t)[0]?.cost <= g.gold); if (i >= 0) { yer(i); return 'Altının yetiyor. Kuleye dokun, rütbesini yükselt'; } }
  else if (!atti && g.enemies.length > 5 && !g.cd.meteor) { elDom('#ymeteor'); return 'Kalabalık geliyor! Meteora bas, sonra düşmana dokun'; }
  el(null); return '';
}
const dalgaya = () => { if (sel != null) { el(null); return ''; } elDom('#cagir'); return 'Hazırsın. Dalgayı başlat'; };
let atti = false, temiz = 0;
function panel() {
  const k = $('kule'); k.hidden = sel == null; $('komut').hidden = sel != null || !!talk; if (sel == null) { sc?.choose(null); if (sc?.play && !sc.cine) go(...sc.play, 5); return; }
  const t = g.towers[sel], Z = E.zone(g, sel), fiyat = c => `<span class="f">${ico('altin')}${c}</span>`; sc.choose(sel, t ? E.range(g, t) : 95);
  if (!t) k.innerHTML = `<div class="bas"><span><b>${Z.name}: <i style="font-style:normal;color:#ffd976">${Z.job}</i></b><small>${Z.iyi.map(q => D.towers[q].name).join(' ve ')}: ${Z.info.toLowerCase()}</small></span><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></div><div class="kartlar ${acik('fener') ? 'alti' : ''}">${Object.entries(D.towers).filter(([id]) => acik(id)).map(([id, q]) => `<button class="kart ${Z.iyi.includes(id) ? 'iyi' : ''}" data-k="kur" data-t="${id}" data-c="${q.levels[0].cost}"><span class="cer r0"><img src="${thumbs[id]}" alt=""></span><b>${q.name}</b>${fiyat(q.levels[0].cost)}${E.would(g, sel, id).map(k => `<u class="bag" style="--b:${D.combos[k].color}">${save.kesif?.[k] ? 'Birleşir' : 'Birleşir?'}</u>`).join('')}</button>`).join('')}</div>${Object.keys(D.towers).filter(acik).flatMap(id => E.would(g, sel, id).filter(k => save.kesif?.[k]).map(k => `<p class="bagli alt2" style="--b:${D.combos[k].color}">${D.towers[id].name}: <b>${D.combos[k].name}</b> ${D.combos[k].info}</p>`)).join('')}`;
  else {
    const o = E.options(t), s = E.spec(t), pw = t.men ? (E.good(g, sel, t.type) ? 1.4 : 1) * (1 + .5 * (g.cards.asker1 || 0)) : g.dmgMul * E.power(g, sel), now = stats(t.type, s, pw), rk = D.ranks[t.lvl];
    const yol = `<ol class="yol">${D.ranks.map((r, n) => `<li class="${n < t.lvl ? 'gec' : n === t.lvl ? 'sim' : ''}">${rutbe(n)}<span>${r.name}</span></li>`).join('')}</ol>`;
    k.innerHTML = `<div class="bas kim"><span class="cer r${t.lvl}"><img src="${resim(t)}" alt="">${rutbe(t.lvl)}</span><span class="ad"><b>${t.branch != null ? s.name : D.towers[t.type].name}</b><small>${rk.name} rütbesi${E.good(g, sel, t.type) ? ` <i class="rozet">${Z.name} gücü</i>` : ''}${E.dark(g) && !t.men && !E.lit(g, sel) ? ' <i class="rozet kor">Karanlıkta</i>' : ''}</small></span><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></div>${[...new Set(g.links.filter(l => l[0] === sel || l[1] === sel).map(l => l[2]))].map(k => `<p class="bagli" style="--b:${D.combos[k].color}"><b>${D.combos[k].name}</b> ${D.combos[k].info}</p>`).join('')}${yol}`
      + (o.length === 1 ? `<button class="kart buyut" data-k="yuk" data-n="0" data-c="${o[0].cost}"><span class="cer r${o[0].lvl}"><img src="${resim(t, o[0].lvl, o[0].branch)}" alt="">${rutbe(o[0].lvl)}</span><span class="orta"><b>${D.ranks[o[0].lvl].name} yap</b>${cubuk(t.type, now, stats(t.type, o[0], pw))}</span>${fiyat(o[0].cost)}</button>`
      : o.length ? `<p class="sec2">Usta yolunu seç</p><div class="kartlar az">${o.map((x, n) => `<button class="kart yol2" data-k="yuk" data-n="${n}" data-c="${x.cost}"><span class="cer r2"><img src="${resim(t, 2, n)}" alt="">${rutbe(2)}</span><span class="ad2"><b>${x.name}</b><small>${x.info}</small></span>${cubuk(t.type, now, stats(t.type, x, pw))}${fiyat(x.cost)}</button>`).join('')}</div>`
      : `<div class="kart buyut tam"><span class="orta"><b>En yüksek rütbe!</b>${cubuk(t.type, now)}</span></div>`) + `<button class="satis" data-k="sat">Kuleyi sat, +${E.refund(t, g)} altın</button>`;
  }
  const c = cam.clone(), d = new T.Vector3(), alt = Hh - k.offsetHeight - 50, y = z => { c.position.copy(sc.play[0]); c.position.z += z; c.lookAt(sc.play[1].x, sc.play[1].y, sc.play[1].z + z); c.updateMatrixWorld(); return (1 - sc.pads[sel].position.clone().project(c).y) / 2 * Hh; };
  for (let z = 0; z < 24 && y(z) > alt; z += .5) d.z = z + .5; go(sc.play[0].clone().add(d), sc.play[1].clone().add(d), d.z ? 7 : 5); // seçilen kule menünün üstünde kalır hud();
}
$('kule').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b || sel == null) return; const k = b.dataset.k; let ok = true;
  if (k === 'sat' && !(b.dataset.emin && performance.now() - b.dataset.emin > 350)) { if (!b.dataset.emin) { const eski = b.textContent; b.dataset.emin = performance.now(); b.classList.add('emin'); b.textContent = 'Emin misin? Satmak için yine dokun'; cal('tik'); setTimeout(() => { if (b.isConnected) { delete b.dataset.emin; b.classList.remove('emin'); b.textContent = eski; } }, 3000); } return; } // satış iki dokunuş ister
  if (k !== 'kapat') titre(10); if (k === 'kur') ok = E.build(g, sel, b.dataset.t); if (k === 'yuk') ok = E.upgrade(g, sel, +b.dataset.n); if (k === 'sat') E.sell(g, sel); if (!ok) { cal('hayir'); return zip('altinKutu'); } if (k !== 'yuk') sel = null; panel(); if (k === 'yuk') { const c = $('kule').querySelector('.kim .cer'); c.classList.add('parla'); }
};
$('cagir').onclick = () => E.callWave(g); $('ymeteor').onclick = () => { aim = !aim; cal('tik'); }; $('yisik').onclick = () => { if (E.isik(g)) titre(20); }; $('ykasirga').onclick = () => { if (E.kasirga(g)) { spun = true; titre(20); basari(sayac('kasirga')); } };
$('dalgaBtn').onclick = () => { if (g && !g.over && !talk && !modal) { cal('tik'); hayatKutu(); } };
$('hiz').onclick = () => { speed = speed % 3 + 1; $('hiz').textContent = speed + '×'; cal('tik'); }; $('durdur').onclick = pause;
// Geri tuşu (telefon) ve Esc aynı işi yapar. false: kapatacak bir şey yok
function geriTusu() {
  if (talk) { $('konusma').onclick(); return true; } if (modal) { const b = [...$('kutu').querySelectorAll('[data-a]')].filter(b => ['devam', 'geri', 'kapat', 'defter', 'ayarlar', 'harita'].includes(b.dataset.a) && !(g && !g.over && g.wave && b.dataset.a === 'kapat')), k = b.find(b => b.dataset.a === 'devam' || b.dataset.a === 'geri' || b.dataset.a === 'kapat') || b.at(-1); k?.click(); return true; }
  if (screen === 'savas') { if (aim) aim = false; else if (sel != null) { sel = null; panel(); } else pause(); return true; } return false;
}
uygulama?.App?.addListener('backButton', () => { if (!geriTusu()) uygulama.App.exitApp(); });
addEventListener('keydown', e => { // Windows için klavye
  if (e.target.matches?.('input,textarea')) return; if (e.key === 'Escape') { geriTusu(); return; } if (screen !== 'savas' || modal || talk || e.repeat || e.ctrlKey || e.metaKey) return;
  const id = { q: 'ykasirga', w: 'ymeteor', e: 'yisik', ' ': 'cagir', f: 'hiz' }[e.key.toLowerCase()]; if (id && !(e.key === ' ' && document.activeElement?.matches('button'))) { e.preventDefault(); if (!$(id).disabled && !$('komut').hidden) $(id).click(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'savas') { if (modal) sakla(); else pause(); } });
// Sahaya basan parmak kalkarken altında yeni açılan düğmeye değmiş sayılmasın
let basilan = null; addEventListener('pointerdown', e => { basilan = e.target; }, true);
addEventListener('click', e => { if (e.detail && basilan === cv && e.target !== cv) { e.stopPropagation(); e.preventDefault(); } }, true);
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
function sirlar() { box(`<h2>Deniz sırları</h2><p>Haritada denizdekilere dokun. İlk bulduğun her sır ${D.sirIsik} ışık verir.</p><div class="adlar">${Object.entries(D.sirlar).map(([k, [ad, not]]) => save.sir[k] ? `<div><b>${ad}</b><small>${not}</small></div>` : '<div class="yok"><b>Bulunmadı</b><small>Denizlerde bir yerde</small></div>').join('')}</div><button class="ana" data-a="defter">Geri</button>`); }
cv.addEventListener('pointerdown', e => {
  if (screen === 'harita' && map && !modal && !talk && !map.fresh) { // denizdekiler dokununca karşılık verir
    const k = map.deniz.dokun(p => project(p), e.clientX, e.clientY); if (!k) return; const S = D.sirlar[k]; titre(12); cal(k === 'samandira' || k === 'minifener' ? 'fener' : k === 'balikci' ? 'altin' : 'tik'); if (!S) return;
    if (!save.sir[k]) { save.sir[k] = true; save.isik += D.sirIsik; basari(sayac('sir')); store(); $('isikSay').textContent = save.isik; cal('altin'); banner(`${S[0]} bulundu! +${D.sirIsik} ışık`, 'sir'); } else banner(S[1], 'sir'); return;
  }
  if (screen !== 'savas' || !g || g.over || talk || modal || sc.cine) return;
  ray.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / Hh * 2), cam); if (!ray.ray.intersectPlane(plane, hitP)) return; const x = hitP.x * 20 + 200, y = hitP.z * 20 + 320;
  if (aim) { aim = false; if (E.meteor(g, x, y)) { atti = true; basari(sayac('meteor')); } return; }
  let best = null; sc.pads.forEach((p, i) => { const a = project(p.position), b = project(p.position.clone().setY(g.towers[i] ? 2 : .3)), d = Math.min(Math.hypot(a.x - e.clientX, a.y - e.clientY), Math.hypot(b.x - e.clientX, b.y - e.clientY)); if (d < 27 && (!best || d < best.d)) best = { i, d }; });
  if (best) { sel = best.i; cal('tik'); panel(); return; } if (sel != null) { sel = null; panel(); return; }
  { const h = sc.doga.dokun(x, y); if (h) { cal(h.dost ? 'altin' : 'agir'); titre(15); } } // hayvana dokununca zıplar, kurt kaçar
  if (E.moveHero(g, x, y)) { if (g.wave) moved = true; sc.target(g.hero.tx, g.hero.ty); }
});
addEventListener('resize', resize);

// Olaylar: ses, yazı, para
let sesT = 200;
function events() {
  for (const e of g.ev) {
    sc.event(e, g);
    if (e.k === 'shoot') cal(e.type); else if (e.k === 'hit') { if (e.type === 'top') cal('hitTop'); } else if (e.k === 'dmg') { if (e.crit) cal('crit'); } else if (e.k === 'build') cal(e.up ? 'up' : 'build'); else if (e.k === 'card') cal('kart'); else if (e.k === 'slash') cal(e.big ? 'agir' : 'slash'); else if (e.k !== 'offer') cal(e.k);
    if (e.k === 'spawn' || e.k === 'boss') gelis(e.type); if (e.k === 'die') olum(e.type); if (e.k === 'cagir') gelis('agitci', 1); if (e.k === 'ruzgar') banner('Rüzgâr esiyor!'); if ((e.k === 'gelgit' || e.k === 'kumf') && e.v) { banner(e.k === 'gelgit' ? 'Su yükseliyor!' : 'Kum fırtınası!'); cal('ruzgar'); } if (e.k === 'lavat') cal('meteor'); if (e.k === 'lavdus') cal('boom'); if (e.k === 'cal') cal('leak');
    if (e.k === 'wave' && !g.sonsuz && !save.stars[g.li]) araSira = D.levels[g.li].ara?.[e.n - 1] || araSira;
    if (e.k === 'die') { basari(sayac('oldu')); if (D.enemies[e.type].boss) basari(sayac('boss')); } if (e.k === 'build' && e.up) { basari(sayac('terfi')); if (g.towers[e.i]?.lvl === 4) basari(sayac('efsane')); }
    if (e.k === 'die') { const p = project(sc.put(e.x, e.y)); if (coins.length < 24) coins.push({ x: p.x, y: p.y - 12, x0: p.x, y0: p.y - 12, t: -.12, n: e.n, a: Math.random() * 60 - 30 }); }
    if (e.k === 'leak') { const r = $('kirmizi'); r.classList.remove('vur'); r.offsetWidth; r.classList.add('vur'); zip('canKutu'); titre(60); }
    if (e.k === 'wave') { sakla(); banner(e.last ? 'Son dalga!' : 'Dalga ' + e.n, e.last ? 'kan' : ''); ses.mod('dalga'); } if (e.k === 'boss') { banner(D.enemies[e.type].name, 'kan'); ses.mod('boss'); }
    if (e.k === 'yol' && D.gates[e.id].danger) basari(sayac('tehlike')); if (e.k === 'combo') { basari(sayac('kombo')); basari(sayac('enKombo', e.n, true)); $('kombo').innerHTML = `<b>${e.n} kombo! +${e.n}</b>`; }
    if (e.k === 'guc') setTimeout(() => { if (!modal) secim(); }, 450); if (e.k === 'ogren') banner(D.powers[e.id].name);
    if (e.k === 'offer') { ses.mod('savas'); setTimeout(() => { if (!modal) secim(); }, 650); }
    if (e.k === 'hayat') { cal('koy'); if (e.tam) { banner('Bölge canlandı!'); basari(sayac('hayat')); titre(40); } $('kombo').innerHTML = `<b class="uzun">${e.tam ? 'Artık kurt inmez' : 'Doğa uyanıyor'}. +${e.n} altın</b>`; } if (e.k === 'die' && e.type === 'kurt') basari(sayac('kurt'));
    if (e.k === 'odul') banner(e.s); if (e.k === 'yol') banner(D.gates[e.id].name, D.gates[e.id].danger ? 'kan' : '');
    if (e.k === 'birles') { const c = D.combos[e.id], yeni = !save.kesif?.[e.id]; (save.kesif ||= {})[e.id] = true; store(); basari(sayac('birles')); cal('level'); banner(c.name); $('kombo').innerHTML = `<b class="uzun">${yeni ? 'Yeni birleşim! ' : ''}${c.info}</b>`; }
    if (e.k === 'wave') { const gc = E.dark(g), ilk = gc && !save.gece; if (gc) { banner(e.last ? 'Son gece!' : 'Gece çöktü'); cal('gece'); } if (ilk) { save.gece = true; store(); } const y = [...new Set(g.queue.map(q => q.type))].filter(t => D.enemies[t].guc && !save.tanidik?.[t]); if (ilk && !y.length) tanit([], 'Gece çöktü', GECE); if (y.length) { y.forEach(t => (save.tanidik ||= {})[t] = true); store(); titre(40); tanit(y, y.length > 1 ? 'Yeni düşmanlar!' : 'Yeni düşman!', ilk ? GECE : ''); } }
  } g.ev.length = 0;
  if ((sesT -= 1) < 0) { sesT = 170; const l = g.enemies.filter(e => !e.spawn && !e.tun), o = l.find(e => ['davulcu', 'agitci', 'dev', 'golge'].includes(e.type)) || l[Math.floor(Math.random() * l.length)]; if (o && !paused && !modal && !D.enemies[o.type].boss) gelis(o.type, 1); } // yürüyen düşman ara ara duyulur
  if (g.cleared > temiz) { for (; temiz < g.cleared; temiz++) { basari(sayac('dalga')); if (E.night(g, temiz)) basari(sayac('gece')); } if (!g.over && !g.sonsuz) anla(); store(); if (!g.over && ses.durum.mode !== 'savas' && g.wave === g.cleared) ses.mod('savas'); }
}
const CO = '#371f18';
function overlay(dt) {
  const c = top2; c.clearRect(0, 0, W, Hh); if (screen !== 'savas' || !g || !sc || sc.cine) return; const v = new T.Vector3(), q = {};
  const bar = (p, up, w, k, col) => { v.copy(p); v.y += up; project(v, q); c.fillStyle = CO; c.beginPath(); c.roundRect(q.x - w / 2 - 2, q.y - 2, w + 4, 8, 4); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(q.x - w / 2, q.y, Math.max(2, w * k), 4, 2); c.fill(); };
  for (const e of g.enemies) if (e.hp < e.max && !e.spawn && !e.tun && !(e.dig > 0)) { const m = sc.en.get(e.id); if (m?.p) bar(m.p, D.enemies[e.type].boss ? 5.2 : e.type === 'dev' ? 4 : 2.35, D.enemies[e.type].boss ? 66 : e.type === 'dev' ? 44 : 24, e.hp / e.max, e.burnT > 0 ? '#ffa02e' : e.stun > 0 || e.slowT > 0 ? '#6fd6ff' : '#ff5b4d'); }
  if (!g.wave) { // savaş başlamadan hat adları
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const [id, Z] of Object.entries(D.zones)) { const l = D.levels[g.li].spots.filter(p => p[2] === id), xs = l.map(p => p[0]), top = l.filter(p => p[1] === Math.min(...l.map(p => p[1]))), x = top.reduce((a, p) => a + p[0], 0) / top.length; v.set(wx(x), 0, wz(top[0][1]) - 1.55); project(v, q); c.font = '800 16px "Baloo 2",sans-serif'; c.lineWidth = 5; c.strokeStyle = CO; c.strokeText(Z.name, q.x, q.y); c.fillStyle = Z.color; c.fillText(Z.name, q.x, q.y); } }
  g.towers.forEach((t, i) => { if (!t) return; v.copy(sc.pads[i].position); v.z += 1.2; project(v, q); const z = 25 + t.lvl * 2.5, im = armaImg[t.lvl]; if (im.complete) c.drawImage(im, q.x - z / 2, q.y - z / 2, z, z * 1.07);
    if (sel == null && E.options(t).some(o => o.cost <= g.gold)) { const x = q.x + z * .62, y = q.y - 1 + Math.sin(performance.now() / 220 + i) * 1.6; c.fillStyle = CO; c.beginPath(); c.arc(x, y, 8.5, 0, 7); c.fill(); c.fillStyle = '#6fd24c'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 3, y + 1); c.lineTo(x, y - 2.5); c.lineTo(x + 3, y + 1); c.stroke(); } });
  const H = g.hero; if (!H.dead && H.hp < H.max) bar(sc.hero.o.position, 2.7, 36, H.hp / H.max, '#7fe05a'); for (const t of g.towers) if (t?.men) for (const m of t.men) if (!m.dead && m.hp < m.max) bar(sc.put(m.x, m.y), 2.05, 18, m.hp / m.max, '#7fe05a');
  c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = CO; for (const n of sc.nums) { n.t += dt; const k = n.t / n.l; v.copy(n.p); v.y += k * 1.3; project(v, q); c.globalAlpha = Math.min(1, (1 - k) * 3); c.font = `800 ${n.z * (k < .15 ? 1 + (.15 - k) * 5 : 1)}px "Baloo 2",sans-serif`; c.lineWidth = 4; c.strokeText(n.s, q.x, q.y); c.fillStyle = n.c; c.fillText(n.s, q.x, q.y); } c.globalAlpha = 1; sc.nums = sc.nums.filter(n => n.t < n.l);
  if (coins.length) { const r = $('altinKutu').getBoundingClientRect(), tx = r.left + 22, ty = r.top + 22; coins = coins.filter(o => { o.t += dt * 1.7; const k = Math.max(0, o.t), e = k * k * (3 - 2 * k), x = o.x0 + (tx - o.x0) * e + Math.sin(e * Math.PI) * o.a, y = o.y0 + (ty - o.y0) * e - (o.t < 0 ? (o.t + .12) * 90 : 11 * (1 - k)); c.fillStyle = '#a8640f'; c.beginPath(); c.arc(x, y + 1, 7.5, 0, 7); c.fill(); c.fillStyle = '#ffc52e'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 2.6, 0, 7); c.fill(); if (k >= 1) { zip('altinKutu'); cal('altin'); return false; } return true; }); }
}
function labels() { for (const b of $('yerler').children) { const y = map.yer[b.dataset.i % 4].p, q = project(new T.Vector3(y[0], 0, y[1] + 1.35)); b.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,0)`; } }

window.sonFener = { R, ses, save, ekran: (x, y) => { const q = project(new T.Vector3(wx(x), 0, wz(y))); return [q.x, q.y]; }, get g() { return g; }, get sc() { return sc; } }; // hata ayıklama
let prev = 0, slowN = 0, fr = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min(.1, (now - prev) / 1000 || 0), dt = Math.min(.05, raw); prev = now;
  if (++fr > 90 && raw < .1) { slowN += raw > .03 ? 1 : -1; if (save.ayar.kalite === 'yuksek') slowN = 0; slowN = Math.max(0, slowN); if (slowN > 70 && quality > 1) { quality = Math.max(1, quality - .5); slowN = 0; fr = 0; R.setPixelRatio(quality); R.setSize(W, Hh, false); } }
  if (screen === 'harita' && map) { map.tick(dt); labels(); }
  if (screen === 'savas') araKare(now);
  if (screen === 'savas' && g && sc) {
    let k = 1; if (sc.slowT > 0) { sc.slowT -= dt; k = sc.slow; } if (sc.stop > 0) { sc.stop -= dt; k = .05; } const run = !paused && !talk && !modal;
    if (run && !g.over) { acc += dt * k * speed; while (acc >= 1 / 60) { E.step(g, 1 / 60); acc -= 1 / 60; } }
    if (!g.over) sc.dayTo = E.dark(g) ? -1 : g.wave < E.total(g) && g.wave <= g.cleared && E.night(g, g.wave) ? -.1 : .62; events(); sc.sync(g, paused ? 0 : dt * k * (g.over || !run ? 1 : speed)); hud(); if (g.over && !ended) finish();
  }
  const s = 1 - Math.exp(-dt * view.v), far = view.p.distanceTo(view.t), F = (screen === 'harita' ? map : sc)?.s.fog; if (F) { F.near = far + 8; F.far = far + 46; } cam.far = far + 90; cam.updateProjectionMatrix(); view.p.lerp(view.P, s); view.t.lerp(view.G, s); cam.position.copy(view.p); cam.lookAt(view.t);
  if (sc && sc.shake > 0 && !az && save.ayar.sars) { const a = sc.shake * sc.shake * .35; cam.position.x += Math.sin(now * .09) * a; cam.position.y += Math.cos(now * .11) * a; } cam.updateMatrixWorld();
  if (screen === 'kapak' && kapak) { kapak.tick(raw, az); R.render(kapak.s, kapak.cam); return; }
  const S = screen === 'harita' ? map?.s : sc?.s; if (S) R.render(S, cam); overlay(dt);
}

function portraits() { // kart ve kule resimleri 3D modellerden çekilir
  const c = new T.PerspectiveCamera(26, 1, .1, 60), k = document.createElement('canvas'); k.width = k.height = 160; R.setPixelRatio(1); R.setSize(160, 160, false); const x = k.getContext('2d');
  const shot = (o, y, d) => { const s = new T.Scene(); s.background = new T.Color('#86c4e0'); s.add(new T.HemisphereLight('#fff', '#a08a70', 2.2)); const l = new T.DirectionalLight('#ffe6b8', 2.8); l.position.set(-3, 5, 5); s.add(l, o); c.position.set(-d * .3, y + d * .42, d); c.lookAt(0, y, 0); R.render(s, c); x.drawImage(R.domElement, 0, 0, 160, 160); return k.toDataURL('image/png'); };
  const hepsi = Object.keys(D.towers).flatMap(t => [[t, 0, null], [t, 1, null], ...[2, 3, 4].flatMap(l => [[t, l, 0], [t, l, 1]])]);
  for (const [type, lvl, branch] of hepsi) { const f = { tw: [], pads: [{ plus: {}, position: new T.Vector3() }], s: new T.Scene(), fx: { tex: glowTex }, orb: Savas.prototype.orb }; Savas.prototype.tower.call(f, 0, { type, lvl, branch }); const w = f.tw[0]; w.o.scale.set(1, 1, 1); w.men.forEach(m => { m.mix.update(.3); m.o.rotation.y = -.3; }); const u = shot(w.o, type === 'kisla' ? .75 + lvl * .05 : 1.6 + lvl * .17, type === 'kisla' ? 5.6 + lvl * .3 : 7.2 + lvl * .4); thumbs[type + lvl + (lvl > 1 ? branch : '')] = u; if (!lvl) thumbs[type] = u; }
  for (const t of Object.keys(D.enemies)) { const f = { free: {}, s: new T.Scene(), fx: { tex: glowTex }, orb: Savas.prototype.orb }, k = Savas.prototype.enemy.call(f, { type: t }); k.play(D.enemies[t].fly ? 'Spellcasting' : 'Idle_Combat'); k.mix.update(.3); k.o.rotation.y = -.25; const b = { boss: 2, kaptan: 2, ayna: 1.7, karan: 1.9, adsiz: 2.3, amiral: 2, gokce: 1.8, dev: 1.55, bolunen: 1.2, yavru: .7 }[t] || .95; thumbs['d_' + t] = t === 'yengec' ? shot(k.o, .4, 3) : shot(k.o, 1.05 * b, 5 * b); }
  for (const L of D.levels) { const [tur, renk] = D.dostlar[L.id], m = hayvanModel(tur, renk), [y, d] = { tavsan: [.5, 2.6], geyik: [1.15, 5.4], kurt: [.72, 4], ayi: [.95, 5.6], kus: [0, 2.3], kelebek: [0, 1.25] }[tur]; m.rotation.y = tur === 'kelebek' ? .3 : .55; if (tur === 'kus' || tur === 'kelebek') m.rotation.x = tur === 'kus' ? .25 : .9; thumbs['h_' + L.id] = shot(m, y, d); m.material.dispose(); }
  const h = new Savas0(); thumbs.hero = shot(h, 1.35, 4.6); { const z = new Kisi('buyucu', .84); z.play('Idle'); z.mix.update(.2); z.o.rotation.y = -.2; thumbs.zuhre = shot(z.o, 1.5, 4.4); }
  for (const [id, [col, clip]] of Object.entries({ alev: ['#ff6a1a', '2H_Melee_Attack_Chop'], durus: ['#4aa8ff', '2H_Melee_Idle'], sarsinti: ['#e0a040', '2H_Melee_Attack_Slice'], cellat: ['#ff2a3a', '2H_Melee_Attack_Chop'], firtina: ['#ff8a1a', '2H_Melee_Attack_Spin'], sancak: ['#ffd23f', 'Cheer'] })) {
    const o = new T.Group(), k = new Kisi('sovalye', .8, true), q = { fx: { tex: glowTex } }; k.play(clip); k.mix.update(.35); k.mat.emissive.set(col).multiplyScalar(.22); o.add(k.o);
    const b = Savas.prototype.orb.call(q, o, 1.2, col, 3); b.position.z = -1; if (id === 'alev' || id === 'firtina') for (let i = 0; i < (id === 'alev' ? 4 : 7); i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: alevDoku(), depthWrite: false, transparent: true })); s.center.set(.5, .06); s.scale.set(.62, .9, 1); if (id === 'alev') s.position.set(.62 + i * .1, 1 + i * .32, -.2 + i * .12); else s.position.set(Math.cos(i * .9) * 1.05, .1, Math.sin(i * .9) * .8); o.add(s); }
    if (id === 'sancak') { const f = prop('flag_yellow'); f.scale.setScalar(8); f.position.set(-.8, 0, -.3); o.add(f); } if (id === 'durus' || id === 'sarsinti') { const r = new T.Mesh(new T.TorusGeometry(1.05, .09, 6, 40), new T.MeshBasicMaterial({ color: col })); if (id === 'durus') r.position.set(0, 1.15, .1); else { r.rotation.x = Math.PI / 2; r.position.y = .1; } o.add(r); }
    thumbs['p_' + id] = shot(o, 1.2, 5);
  }
}

let glowTex; function Savas0() { const k = new Kisi('sovalye', .8); k.play('2H_Melee_Idle'); k.mix.update(.2); return k.o; }

function boot(s) {
  if (s?.g?.v === 5) { basla(s); $('yukle').remove(); return; } // sayfa savaşın ortasında yenilendi: kapak araya girmez
  let ara = null; try { ara = JSON.parse(localStorage.getItem(SK)); } catch { } const savas = ara?.v === 5 && !ara.over, n = save.stars.filter(Boolean).length, N = D.levels.length;
  kapak = new Kapak(n); screen = 'kapak'; resize(); requestAnimationFrame(frame);
  soz(savas ? `${D.levels[ara.li].name} seni bekliyor.<br>Savaş kaldığı yerde.` : n >= N ? 'Yirmi ateşin hepsi yanıyor.<br>Denizin iki yakası bu gece uyuyor.' : n ? `Ufukta ${n} ateş yanıyor.<br>${N - n} ocak hâlâ karanlık.` : SOZ);
  $('yukleYazi').textContent = n || savas ? 'Devam et' : 'Başla'; $('girBtn').disabled = false; $('yukle').classList.add('hazir');
  $('yukle').addEventListener('click', () => { // tek dokunuş: alev parlar, oyun açılır, müzik başlar
    const y = $('yukle'), t0 = performance.now(); y.classList.add('gidiyor'); titre(30);
    const art = t => { if (!kapak) return; kapak.at = Math.min(1, (t - t0) / 380); requestAnimationFrame(art); }; if (!az) requestAnimationFrame(art);
    setTimeout(() => { basla(null); kapak.dispose(); kapak = null; y.classList.add('bitti'); setTimeout(() => y.remove(), 520); }, az ? 0 : 430);
  }, { once: true });
}
function basla(s) {
  if (!s?.g) try { s = { g: JSON.parse(localStorage.getItem(SK)) }; } catch {}
  if (s?.g?.v === 5 && !s.g.over) { g = s.g; g.towers.forEach((t, i) => t?.men && E.muster(g, i)); enter(); pause(); } else { goMap(); if (!save.stars.some(Boolean) && !save.seen3d.giris) { $('harita').hidden = true; say(D.open, () => { save.seen3d.giris = true; store(); $('harita').hidden = false; }); } }
  golge(); resize(); if (!kapak) requestAnimationFrame(frame);
}

// Açılış ekranı: fener yüklendikçe yanar, dokunulan yerden kıvılcım çıkar, uzun sürerse ipuçları döner
const SOZ = $('soz').innerHTML, soz = h => { clearInterval(ipT); $('soz').innerHTML = h; }; let ipN = 0;
const ipT = setInterval(() => { $('soz').textContent = D.ipucu[ipN++ % D.ipucu.length]; }, 4200);
{ const y = $('yukle'), k = $('kivilcim'), x = k.getContext('2d'), P = []; let son = 0, bek = 0, yan = 0; y.yan = v => { yan = v; };
  const at = (px, py, n, hiz) => { for (let i = 0; i < n && P.length < 160; i++) { const a = Math.random() * 6.28, v = hiz * (.3 + Math.random()); P.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, o: 1 + Math.random() * 1.8, r: 1 + Math.random() * 2.2, f: Math.random() * 6 }); } };
  y.addEventListener('pointerdown', e => az || at(e.clientX, e.clientY, 22, 110));
  const kare = t => { if (!y.isConnected) return; requestAnimationFrame(kare); const dt = Math.min(.05, (t - son) / 1000), w = innerWidth, h = innerHeight, m = Math.max(w, h), q = Math.min(2, devicePixelRatio || 1); son = t; if (k.width !== Math.round(w * q) || k.height !== Math.round(h * q)) { k.width = Math.round(w * q); k.height = Math.round(h * q); }
    if ((bek += dt * 16 * yan) > 1) { bek = 0; at(w / 2 + (Math.random() - .5) * m * .09, m * .425 - (m - h) * .62, 1, 26); }
    x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.o) { P.splice(i, 1); continue; } p.vx += Math.sin(t / 400 + p.f) * 30 * dt; p.vy -= 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = 1 - p.t / p.o; x.fillStyle = `rgba(255,${120 + u * 110 | 0},${60 * u | 0},${u})`; x.beginPath(); x.arc(p.x, p.y, p.r * (.4 + u * .6), 0, 7); x.fill(); } };
  if (!az) requestAnimationFrame(kare); }
try {
  await load(p => { $('yukleBar').style.transform = `scaleX(${Math.max(.03, p)})`; $('yanik').style.opacity = p * p; $('yukle').yan(p * p); });
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); glowTex = new T.CanvasTexture(c);
  const p0 = performance.now(); portraits(); window.sonFener.resimMs = performance.now() - p0; W = innerWidth; Hh = innerHeight; cam.aspect = W / Hh; cam.updateProjectionMatrix();
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ g })); hot?.ready ? hot.ready(boot) : boot(hot?.data);
} catch (e) { console.error(e); $('yukleYazi').textContent = 'Oyun yüklenemedi. Sayfayı yenileyip tekrar dene.'; }
