// Kayıt, ayarlar, günlük görevler, başarılar ve telefon uygulaması köprüsü. Ekrana dokunmaz.
const D = DATA, KEY = 'son-fener-1', cap = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const fresh = () => ({ isik: 0, stars: D.levels.map(() => 0), up: {}, seen3d: {}, at: Date.now(), say: {}, gun: null, hediye: { n: 0, d: '' }, basari: {}, rekor: {}, son: '', mod: 1, nisan: {}, dost: {}, sir: {}, gunun: { d: '', puan: 0, odendi: 0, enIyi: 0 }, alev: 'kor', yenik: {}, ayar: {} });
const AYAR = { muzik: .7, efekt: .85, titre: true, sars: true, buyuk: false, kalite: 'oto' };
let ham = null; try { ham = localStorage.getItem(KEY); } catch { }
if (cap?.Preferences) try { const v = (await cap.Preferences.get({ key: KEY })).value; if (!ham && v) ham = v; } catch { } // iOS yer açmak için localStorage'ı silebilir, uygulamada ikinci kopya durur
function hazirla(o) {
  const s = { ...fresh(), ...o }; while (s.stars.length < D.levels.length) s.stars.push(0); // yeni bölge eklenince eski kayıt sürer
  s.ayar = { ...AYAR, ...(o?.ses === false ? { muzik: 0, efekt: 0 } : {}), ...s.ayar }; delete s.ses; s.ogrendi ??= s.stars.some(Boolean); if (!s.say.zafer && s.stars.some(Boolean)) s.say.zafer = s.stars.filter(Boolean).length; return s;
}
export let save; try { save = hazirla(JSON.parse(ham || '{}')); } catch { save = hazirla({}); }
export const store = () => { const v = JSON.stringify(save); try { localStorage.setItem(KEY, v); } catch { } cap?.Preferences?.set({ key: KEY, value: v }).catch(() => { }); };
export const sifirla = () => { const a = save.ayar; for (const k in save) delete save[k]; Object.assign(save, hazirla({}), { ayar: a }); store(); };
export const titre = n => { if (!save.ayar.titre) return; if (cap?.Haptics) cap.Haptics.impact({ style: n > 40 ? 'HEAVY' : n > 15 ? 'MEDIUM' : 'LIGHT' }).catch(() => { }); else try { navigator.vibrate?.(n); } catch { } };
export const uygulama = cap;

// Gün yerel saate göre değişir. O günün üç görevi tarihten çıkar
export const bugun = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function gun() {
  const d = bugun(); if (save.gun?.d !== d) save.gun = { d, p: {}, al: [] };
  let h = [...d].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7); const l = D.gorevler.filter(q => !['gece', 'tehlike', 'hayat', 'gunun'].includes(q.id) || save.stars.some(Boolean)), out = [];
  while (out.length < 3) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; out.push(l.splice(Math.floor(h / 4294967296 * l.length), 1)[0]); } return out;
}
export const nisanSay = () => Object.values(save.nisan).reduce((a, l) => a + l.length, 0);
const deger = q => ({ kesif: Object.keys(save.kesif || {}).length, yildiz: save.stars.reduce((a, b) => a + b, 0), dost: Object.keys(save.dost).length, nisan: nisanSay() })[q.say] ?? save.say[q.say] ?? 0;
export const ilerle = { gorev: q => Math.min(q.n, save.gun?.p[q.say] || 0), basari: q => Math.min(q.n, deger(q)) };
// Günün nöbeti: tarihten çıkar, aynı gün herkeste aynıdır
export function gununNobeti(d = bugun()) {
  let h = [...'nobet' + d].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 11); const cek = n => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return Math.floor(h / 4294967296 * n); }; for (let i = 0; i < 3; i++) cek(2);
  const G = D.gunun, li = cek(G.bolge), iyi = Object.keys(G.iyi), kotu = Object.keys(G.kotu).filter(k => !(k === 'gece' && D.levels[li].hep)), k1 = kotu.splice(cek(kotu.length), 1)[0], k2 = kotu[cek(kotu.length)];
  return { d, li, gun: [iyi[cek(iyi.length)], k1, k2], seed: cek(4e9), tohum: cek(999) };
}
export function gununBitti(d, puan) { // yalnız günün en iyisine kadar ödenmemiş ışık verilir
  if (save.gunun.d !== d) Object.assign(save.gunun, { d, puan: 0, odendi: 0 }); const G = save.gunun, yeni = puan > G.puan; G.puan = Math.max(G.puan, puan); const enIyi = puan > G.enIyi && G.enIyi > 0; G.enIyi = Math.max(G.enIyi, puan);
  const isik = Math.max(0, Math.round(G.puan / D.gunun.puanIsik) - G.odendi); G.odendi += isik; save.isik += isik; return { isik, yeni, enIyi };
}
// Sayaç artır; yeni biten görev ve başarıları döndürür
export function say(k, n = 1, enCok) {
  const once = [...biten()]; gun(); if (enCok) save.say[k] = Math.max(save.say[k] || 0, n); else { save.say[k] = (save.say[k] || 0) + n; save.gun.p[k] = (save.gun.p[k] || 0) + n; }
  return biten().filter(q => !once.includes(q));
}
export const biten = () => [...gun().filter(q => ilerle.gorev(q) >= q.n && !save.gun.al.includes(q.id)), ...D.basarilar.filter(q => !save.basari[q.id] && ilerle.basari(q) >= q.n)];
export const hediyeVar = () => { gun(); return save.hediye.d !== bugun(); };
export const alinacak = () => biten().length + (hediyeVar() ? 1 : 0);
export function al(tur, id) {
  if (tur === 'hediye') { if (!hediyeVar()) return 0; const o = D.gunluk[save.hediye.n % 7]; save.hediye = { n: save.hediye.n + 1, d: bugun() }; save.isik += o; store(); return o; }
  const q = biten().find(q => q.id === id && (tur === 'gorev') === D.gorevler.includes(q)); if (!q) return 0; if (tur === 'gorev') save.gun.al.push(id); else save.basari[id] = true; save.isik += q.odul; store(); return q.odul;
}
// Yedek kodu: başka cihaza elle taşımak için
export const yedek = () => 'SF1.' + btoa(unescape(encodeURIComponent(JSON.stringify(save))));
export function yedekYukle(k) {
  try { const m = /^SF1\.([A-Za-z0-9+/=]+)$/.exec(k.replace(/\s/g, '')), o = JSON.parse(decodeURIComponent(escape(atob(m[1])))), sayi = v => Number.isFinite(v) && v >= 0;
    if (!sayi(o.isik) || !Array.isArray(o.stars) || !o.stars.every(v => sayi(v) && v < 4)) return false;
    const t = {}; for (const k of Object.keys(fresh())) if (k in o && typeof o[k] === typeof fresh()[k]) t[k] = o[k]; t.stars = o.stars.slice(0, D.levels.length); t.up = Object.fromEntries(Object.entries(D.upgrades).map(([k, u]) => [k, Math.min(u.max, Math.max(0, Math.floor(+o.up?.[k] || 0)))]));
    for (const k of ['kesif', 'tanidik']) if (o[k] && typeof o[k] === 'object') t[k] = Object.fromEntries(Object.keys(o[k]).filter(i => i in (k === 'kesif' ? D.combos : D.enemies)).map(i => [i, true]));
    { const metin = (v, d) => typeof v === 'string' ? v : d, n = v => sayi(v) ? v : 0, G = o.gunun || {}; t.nisan = Object.fromEntries(D.levels.map(L => [L.id, Array.isArray(o.nisan?.[L.id]) ? [...new Set(o.nisan[L.id])].filter(k => k === 'hayat' || D.bolgeNisan[L.id].includes(k)) : []]).filter(q => q[1].length));
      t.dost = Object.fromEntries(D.levels.filter(L => o.dost?.[L.id]).map(L => [L.id, true])); t.sir = Object.fromEntries(Object.keys(D.sirlar).filter(k => o.sir?.[k]).map(k => [k, true])); t.yenik = {}; t.gunun = { d: /^\d{4}-\d\d-\d\d$/.test(G.d) ? G.d : '', puan: n(G.puan), odendi: n(G.odendi), enIyi: n(G.enIyi) }; t.alev = D.alevler.find(a => a.id === metin(o.alev, 'kor'))?.id || 'kor'; }
    t.gece = !!o.gece; t.ogrendi = !!o.ogrendi; t.gun = null; if (!(t.son in D.karar)) t.son = ''; t.ayar = save.ayar; const y = hazirla(t); for (const k in save) delete save[k]; Object.assign(save, y); store(); return true; } catch { return false; }
}
