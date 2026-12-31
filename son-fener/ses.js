// Müzik ve sesler. Parçalar arac/muzik.py ile gerçek çalgı kayıtlarından üretildi (ses/ klasörü).
// Rüzgâr, buhar, ışın gibi hışırtılar burada üretilir; dosya yüklenemezse öteki sesler de yedekten çalar.
let ac, out, mG, eG, mode = 'harita', vm = .7, ve = .85, gizli = false; const last = {}, buf = {}, iste = {};
const PAY = .25, L = { harita: 73.84615, 'savas-sakin': 61.93548, 'savas-sert': 61.93548, boss: 41.73913 }; // döngü süreleri (sn)
const KATMAN = { harita: { harita: .9 }, savas: { 'savas-sakin': 1, 'savas-sert': 0 }, dalga: { 'savas-sakin': .8, 'savas-sert': .85 }, boss: { boss: .85 }, sus: {} };
const cal2 = {}; // çalan döngüler: ad -> {s, g}
export const ses = { get muzik() { return vm; }, set muzik(v) { vm = v; if (mG) mG.gain.setTargetAtTime(v * v, ac.currentTime, .05); if (ac) muzik(); }, get efekt() { return ve; }, set efekt(v) { ve = v; if (eG) eG.gain.setTargetAtTime(v * v * 1.1, ac.currentTime, .05); }, mod(m) { mode = m; if (ac) muzik(); }, get durum() { return { mode, calan: Object.keys(cal2), yuklu: Object.keys(buf).length, ac: ac?.state }; } };
async function yukle(ad) { return iste[ad] ||= (async () => { try { const r = await fetch(`ses/${ad}.mp3`); if (!r.ok) throw r.status; return buf[ad] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { return null; } })(); }
const at = ad => { delete buf[ad]; delete iste[ad]; };
function wake() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 5; out = ac.createGain(); out.connect(c).connect(ac.destination); mG = ac.createGain(); eG = ac.createGain(); mG.gain.value = vm * vm; eG.gain.value = ve * ve * 1.1; mG.connect(out); eG.connect(out); muzik(); Object.values(KAYIT).flat().forEach(k => yukle(k[0])); }
    if (ac.state !== 'running' && !gizli) ac.resume().catch(() => { });
  } catch { }
}
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
document.addEventListener('visibilitychange', () => { gizli = document.hidden; if (ac) (gizli ? ac.suspend() : ac.resume()).catch(() => { }); }); // arka planda ses susar
// Sahneye göre katmanlar yumuşakça açılır, kapanır. Savaşın iki katmanı aynı anda başlar, hep eş çalar
async function muzik() {
  const m = mode, K = vm > 0 ? KATMAN[m] : {}, ad = Object.keys(K), t = ac.currentTime;
  for (const k in cal2) if (!(k in K)) { const c = cal2[k]; delete cal2[k]; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, .45); c.s.stop(t + 2.5); if (k !== 'harita' && m !== 'harita' && m !== 'sus') continue; at(k); }
  await Promise.all(ad.map(yukle)); if (m !== mode || !(vm > 0)) return;
  const yeni = ad.filter(k => !cal2[k] && buf[k]), t0 = ac.currentTime + .08;
  for (const k of yeni) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + L[k]; g.gain.value = 0; s.connect(g).connect(mG); s.start(t0, PAY); cal2[k] = { s, g }; }
  for (const k of ad) if (cal2[k]) { const g = cal2[k].g.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(K[k], ac.currentTime, m === 'savas' ? 1.2 : m === 'harita' ? .8 : .35); }
}
// Oyun olayı -> [dosya, gürlük, hız]. Birden çok dosya varsa sırayla değişir, her çalışta ton biraz oynar
const uc = (a, v, h = 1) => [1, 2, 3].map(i => [a + i, v, h]);
const KAYIT = { okcu: uc('ok', .3), top: [['firlat', .5]], buz: [['buz', .3]], bolt: [['buyu', .4]], hitTop: uc('gulle', .75), slash: uc('vur', .34), crit: [['altin1', .3, 1.4]], agir: [['agir', .75]], sars: [['agir', 1, .7]], bite: [['vur1', .3, .75]], altin: uc('altin', .2), build: [['kur', .8]], up: [['gelistir', .7]], sell: [['sat', .7]], kart: [['kart', .8]], offer: [['secim', .7]], leak: [['can', .95]], wave: [['dalga', .9]], boss: [['boss-gelis', 1]], boom: [['patlama', 1]], isik: [['buz-buyuk', .8]], kirilma: [['buz', .5, .8]], kirik: [['kur', .6, 1.3]], dondur: [['buz-buyuk', .7, .85]], ogren: [['seviye', .9]], combo: [['altin3', .5, 1.2]], level: [['seviye', .7]], pop: [['gulle1', .5, 1.4]], tik: [['tik', .7]], hayir: [['hayir', .7]], win: [['zafer', 1]], lose: [['yenilgi', 1]], fener: [['patlama', .5, 1.2], ['kart', .9]], koy: [['koy', .9]], gece: [['gece', .8]], cagir: [['cagri', .75]], surac: [['sur', .7]], sur: [['vur2', .3, 1.5]], korpat: [['gulle2', .7, 1.3]], ad: [['koy', .8]], bonus: [['altin2', .5]], basari: [['seviye', .8, 1.12]] };
function tone(f, to, len, type = 'triangle', vol = .06, at = 0) { const o = ac.createOscillator(), v = ac.createGain(), t = Math.max(ac.currentTime, at || ac.currentTime); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(eG); o.start(t); o.stop(t + len + .02); }
let nb; function noise(len, vol, freq, type = 'lowpass', at = 0, to) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = Math.max(ac.currentTime, at || ac.currentTime); s.buffer = nb; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(v).connect(eG); s.start(t, Math.random() * .5); s.stop(t + len); }
const HAVA = { ruzgar: () => { noise(3.6, .16, 320, 'bandpass', 0, 900); noise(3, .06, 1400, 'bandpass', .4, 700); }, slash: () => noise(.08, .05, 4200, 'bandpass'), okcu: () => noise(.07, .03, 3200, 'bandpass', 0, 1500), meteor: () => noise(.6, .1, 400, 'bandpass', 0, 2600), boom: () => noise(.6, .22, 900, 'lowpass', 0, 60), kasirga: () => noise(.55, .2, 700, 'bandpass', 0, 3200), isin: () => noise(.12, .008, 5200, 'bandpass'), sicra: () => noise(.16, .07, 900, 'bandpass', 0, 2400), buhar: () => noise(.45, .1, 4200, 'highpass'), eri: () => noise(.3, .08, 3200, 'bandpass'), spawn: () => noise(.22, .04, 380), dondur: () => noise(.4, .08, 3800, 'highpass'), kirilma: () => noise(.15, .08, 5200, 'highpass'), fall: () => tone(200, 80, .4, 'sine', .08), sars: () => noise(.4, .2, 500, 'lowpass', 0, 60) };
const ARA = { okcu: 80, slash: 90, altin: 90, bite: 140, bolt: 90, buz: 110, isin: 120 }, sira = {}; let sesler = 0;
export function cal(k) {
  if (!ac || ac.state !== 'running' || !(ve > 0) || (!KAYIT[k] && !HAVA[k])) return; const n = performance.now(); if (n - (last[k] || 0) < (ARA[k] || 60)) return; last[k] = n; HAVA[k]?.();
  const l = KAYIT[k]; if (!l) return; const hepsi = k === 'fener', i = sira[k] = ((sira[k] ?? -1) + 1) % l.length;
  for (const [ad, vol, hiz = 1] of hepsi ? l : [l[i]]) {
    const b = buf[ad]; if (!b) { yukle(ad); if (!HAVA[k]) tone(520, 380, .08, 'triangle', .05); continue; } if (sesler > 20 && vol < .6) continue;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = hiz * (b.duration < 1.1 ? .93 + Math.random() * .14 : 1); g.gain.value = vol * (.88 + Math.random() * .24); s.connect(g).connect(eG); sesler++; s.onended = () => sesler--; s.start();
  }
  if (['win', 'lose', 'boss'].includes(k)) { const t = ac.currentTime; mG.gain.cancelScheduledValues(t); mG.gain.setTargetAtTime(vm * vm * .25, t, .1); mG.gain.setTargetAtTime(vm * vm, t + (k === 'boss' ? 1.8 : 4), .8); } // önemli anda müzik geri çekilir
}
// Düşman sesleri: her düşmanın gelişi (d-, büyüklerde b-) ve ölümü ayrı. [ad, gürlük, hız]
const GEL = { kemik: ['d-kemik', .45], tazi: ['d-tazi', .55], zirhli: ['d-zirhli', .6], hayalet: ['d-hayalet', .5], kalkan: ['d-kalkan', .6], sifaci: ['d-sifaci', .55], kazici: ['d-kazici', .6], bolunen: ['d-bolunen', .5], yavru: ['d-kemik', .25, 1.6], dev: ['d-dev', .85], kizak: ['d-kizak', .5], buzlu: ['d-buzlu', .55], golge: ['d-golge', .6], davulcu: ['d-davulcu', .75], kor: ['d-kor', .55], agitci: ['d-agitci', .7], kurt: ['d-kurt', .5], boss: ['b-boss', 1], kaptan: ['b-kaptan', 1], ayna: ['b-ayna', 1], karan: ['b-karan', 1], adsiz: ['b-adsiz', 1], yengec: ['d-kazici', .45, 1.5], korsan: ['d-tazi', .5, .8], mumya: ['d-bolunen', .5, .75], kristalit: ['d-buzlu', .5, 1.25], amiral: ['b-kaptan', 1, .84], gokce: ['b-ayna', 1, 1.22] };
const kemik = [['olum1', .42], ['olum2', .42], ['olum3', .42]], OL = { kemik, bolunen: [['olum1', .5, .75], ['o-ruh', .4]], yavru: kemik.map(([a, v]) => [a, v * .8, 1.5]), kor: kemik, tazi: [['o-tazi', .45]], kurt: [['altin2', .3, .8]], kizak: [['o-tazi', .45, 1.2]], kazici: [['o-tazi', .45, .8]], zirhli: [['o-demir', .5]], kalkan: [['o-demir', .5, .85]], buzlu: [['o-buz', .5]], hayalet: [['o-hayalet', .45]], sifaci: [['o-hayalet', .45, 1.2]], agitci: [['o-hayalet', .55, .75]], golge: [['o-ruh', .5]], davulcu: [['o-davul', .6]], dev: [['o-dev', .8]], yengec: [['o-demir', .4, 1.5]], korsan: [['altin2', .35], ['o-tazi', .35]], mumya: [['o-ruh', .45, .8]], kristalit: [['o-buz', .5, 1.3]] };
const sonSes = {}; let sonGel = 0;
export const hazirla = turler => { if (ac) for (const t of turler) for (const a of [GEL[t], ...(OL[t] || [])]) if (a) yukle(a[0]); }; // savaşta çıkacakların sesi önceden iner
export function gelis(t, tur = 0) { // tur 0: çıkış, 1: yürürken tekrar, 2: defterden dinleme
  const a = GEL[t]; if (!a || !ac || ac.state !== 'running' || !(ve > 0)) return; const n = performance.now(), buyuk = a[0][0] === 'b';
  if (tur < 2 && !buyuk && (n - (sonSes[t] || -1e9) < (tur ? 3200 : 7000) || n - sonGel < 380)) return; sonSes[t] = sonGel = n; // aynı ses üst üste binmez, sürü tek sesle duyulur
  ver(a, tur === 1 ? .55 : 1);
}
export function olum(t) { const l = OL[t], n = performance.now(); if (!ac || ac.state !== 'running' || !(ve > 0)) return; if (!l) return cal('boom'); if (n - (last['o' + t] || 0) < 90) return; last['o' + t] = n; ver(l[Math.floor(Math.random() * l.length)], 1); }
function ver([ad, vol, hiz = 1], k) {
  const b = buf[ad]; if (!b) { yukle(ad).then(q => { if (q && ad[0] !== 'o') ver([ad, vol, hiz], k); }); return; } if (sesler > 18 && vol < .7) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = hiz * (.95 + Math.random() * .1); g.gain.value = vol * k; s.connect(g).connect(eG); sesler++; s.onended = () => sesler--; s.start();
}
