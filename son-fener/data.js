// Son Fener: bütün denge sayıları, bölümler ve hikâye metinleri burada.
// Oyunu ayarlamak için çoğu zaman yalnızca bu dosyayı değiştirmek yeter.
const DATA = {
  W: 400, H: 640,

  enemies: {
    golge:  { name: 'Gölge',         hp: 42,   speed: 36, gold: 6,   leak: 1,  armor: 0, dps: 6,  r: 10 },
    kosucu: { name: 'Gece Tazısı',   hp: 30,   speed: 68, gold: 5,   leak: 1,  armor: 0, dps: 5,  r: 9 },
    zirhli: { name: 'Demir Kabuk',   hp: 125,  speed: 26, gold: 13,  leak: 2,  armor: 7, dps: 12, r: 13 },
    yarasa: { name: 'Kül Yarasası',  hp: 48,   speed: 50, gold: 8,   leak: 1,  armor: 0, dps: 0,  r: 9, fly: true },
    boss:   { name: 'Kara Muhafız',  hp: 1950, speed: 17, gold: 120, leak: 20, armor: 5, dps: 34, r: 24 }
  },

  // levels[0..1] sıradan geliştirme, branches üçüncü seviyedeki iki yol
  towers: {
    okcu: { name: 'Okçu', info: 'Hızlı, tek hedef', levels: [
        { cost: 60, dmg: 9,  rate: 0.55, range: 92 },
        { cost: 55, dmg: 15, rate: 0.5,  range: 100 }],
      branches: [
        { name: 'Keskin Nişancı', info: 'Çok uzun menzil, ağır ok', cost: 120, dmg: 62, rate: 1.05, range: 155 },
        { name: 'Seri Atıcı', info: 'Ok yağmuru', cost: 120, dmg: 16, rate: 0.2, range: 105 }] },
    top: { name: 'Top', info: 'Alan hasarı, uçana vuramaz', ground: true, levels: [
        { cost: 95, dmg: 24, rate: 1.7, range: 98,  splash: 40 },
        { cost: 85, dmg: 40, rate: 1.6, range: 104, splash: 44 }],
      branches: [
        { name: 'Deprem Topu', info: 'Dev patlama alanı', cost: 160, dmg: 72, rate: 1.7, range: 112, splash: 72 },
        { name: 'Alev Topu', info: 'Düşmanı yakmaya devam eder', cost: 160, dmg: 42, rate: 1.3, range: 112, splash: 48, burn: 22 }] },
    buz: { name: 'Buz', info: 'Düşmanı yavaşlatır', levels: [
        { cost: 75, dmg: 5,  rate: 1.0, range: 86, slow: 0.45, splash: 26 },
        { cost: 65, dmg: 9,  rate: 0.9, range: 94, slow: 0.55, splash: 32 }],
      branches: [
        { name: 'Kış Kalbi', info: 'Geniş alanda derin soğuk', cost: 125, dmg: 14, rate: 0.8, range: 108, slow: 0.68, splash: 60 },
        { name: 'Buz Kıran', info: 'Her vuruşta kısa süre dondurur', cost: 125, dmg: 30, rate: 1.6, range: 100, slow: 0.5, splash: 26, stun: 0.7 }] },
    buyu: { name: 'Büyü', info: 'Zırhı deler', pierce: true, levels: [
        { cost: 105, dmg: 30, rate: 1.3, range: 96 },
        { cost: 90,  dmg: 50, rate: 1.2, range: 102 }],
      branches: [
        { name: 'Zincir Yıldırım', info: 'Üç düşmana birden sıçrar', cost: 170, dmg: 58, rate: 1.15, range: 112, chain: 2 },
        { name: 'Güneş Işını', info: 'Tek hedefe yıkıcı darbe', cost: 170, dmg: 155, rate: 1.7, range: 122 }] }
  },

  hero: { name: 'Toprak', hp: 170, dmg: 15, rate: 0.6, speed: 105, reach: 34, regen: 7, revive: 12 },
  skills: {
    meteor: { name: 'Meteor', cd: 32, dmg: 130, radius: 58 },
    isik:   { name: 'Fener ışığı', cd: 45, stun: 3 }
  },

  upgrades: {
    celik:  { name: 'Keskin çelik',     info: 'Kule hasarı +%6',            max: 5 },
    hazine: { name: 'Dolu hazine',      info: 'Başlangıç altını +15',       max: 5 },
    talim:  { name: 'Kahraman talimi',  info: 'Toprak: can ve hasar +%12',  max: 5 },
    sur:    { name: 'Kalın surlar',     info: 'Fener canı +2',              max: 5 }
  },
  upgradeCost: lvl => 20 + lvl * 20,

  // Dalga: [düşman, adet, aralık(sn), gecikme(sn)]
  levels: [
    { id: 'kulkoy', name: 'Külköy', ground: '#6f9a55', ground2: '#5d8749', road: '#d9b27c', tree: '#2f6b4c', map: [128, 505],
      gold: 170, lives: 15, hpMul: 1,
      path: [[90,-40],[92,80],[290,140],[312,245],[110,305],[88,415],[285,470],[205,580]],
      spots: [[180,55],[205,175],[364,182],[205,232],[190,345],[36,366],[190,400],[330,415]],
      waves: [
        [['golge',6,1.3,0]],
        [['golge',9,1.0,0]],
        [['kosucu',7,0.8,0],['golge',5,1.1,4]],
        [['golge',10,0.8,0],['zirhli',2,3,3]],
        [['kosucu',9,0.6,0],['zirhli',4,2.2,2],['golge',8,0.8,6]]],
      intro: [['fenerci','Külköy’ün feneri söndüğünden beri güneş buraya uğramadı, komutan.'],
              ['toprak','Ben Toprak. Yolu ben tutarım, sen kuleleri kur. Bu feneri bu gece yakacağız.']],
      outro: [['fenerci','Bak! Işığı görenler geri dönüyor. Külköy yeniden köy oldu.'],
              ['toprak','Gölgelerin zırhında eski kalenin mührü var. Bu mührü tanıyorum…']] },
    { id: 'orman', name: 'Fısıltı Ormanı', ground: '#4c8577', ground2: '#3d7467', road: '#c9a98a', tree: '#1d5a56', map: [285, 385],
      gold: 190, lives: 15, hpMul: 1.25,
      path: [[310,-40],[305,70],[100,110],[70,215],[250,250],[330,340],[180,390],[75,460],[205,580]],
      spots: [[215,40],[205,140],[30,138],[150,185],[255,195],[215,320],[370,265],[93,376],[250,435],[165,480]],
      waves: [
        [['golge',9,0.9,0]],
        [['yarasa',6,1.1,0],['golge',5,1,3]],
        [['kosucu',12,0.55,0],['zirhli',2,2.5,3]],
        [['yarasa',9,0.8,0],['zirhli',4,2,2]],
        [['golge',16,0.55,0],['kosucu',8,0.6,5]],
        [['zirhli',7,1.6,0],['yarasa',9,0.8,3],['kosucu',8,0.5,8]]],
      intro: [['toprak','Ağaçlar fısıldıyor. Hep aynı ismi söylüyorlar: Karan.'],
              ['fenerci','Karan… Senden önceki komutandı. Onu bu ormanda kaybettik. Göğe dikkat et, toplar uçanlara yetişmez.']],
      outro: [['toprak','Ormanda bir kamp buldum. Karan’ın kılıcı orada, ama mezarı yok.'],
              ['fenerci','Demek ki ölmedi. Işık adına… Ona ne oldu?']] },
    { id: 'kopru', name: 'Kırık Köprü', ground: '#b08a62', ground2: '#9d7853', road: '#e3cba0', tree: '#6d5a3a', map: [120, 265],
      gold: 220, lives: 15, hpMul: 1.55,
      path: [[200,-40],[195,60],[60,120],[75,220],[320,215],[335,325],[95,340],[85,445],[310,455],[215,580]],
      spots: [[120,45],[140,155],[235,140],[195,170],[30,265],[195,270],[275,270],[200,395],[260,400],[126,392],[150,500]],
      waves: [
        [['golge',12,0.7,0],['kosucu',5,0.6,4]],
        [['zirhli',5,1.8,0],['yarasa',6,0.9,2]],
        [['kosucu',18,0.4,0]],
        [['yarasa',14,0.6,0],['golge',10,0.7,3]],
        [['zirhli',9,1.3,0],['kosucu',10,0.5,5]],
        [['golge',20,0.4,0],['yarasa',10,0.7,3],['zirhli',5,1.5,6]],
        [['boss',1,1,0],['golge',14,1.1,4],['zirhli',4,2.5,8]]],
      intro: [['fenerci','Köprünün ötesinde bir muhafız bekliyor. Şimdiye kadar kimse geçemedi.'],
              ['toprak','O zaman ilk biz geçeriz. Son dalgaya altın sakla, komutan.']],
      outro: [['muhafiz','Karanlığı ben getirmedim… Karan, feneri kendi elleriyle söndürdü. Sizi korumak için.'],
              ['toprak','Korumak mı? Neyden?'],
              ['fenerci','Köprünün ötesinde bir ışık yandı. Ama o ışık bizim değil…']] }
  ],
  soon: [{ name: 'Donmuş Liman', map: [290, 165] }, { name: 'Karan’ın Kalesi', map: [165, 70] }],
  people: { fenerci: 'Zühre, son fenerci', toprak: 'Toprak', muhafiz: 'Kara Muhafız' }
};
if (typeof module !== 'undefined') module.exports = DATA;
