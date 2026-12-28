// Son Fener: bütün denge sayıları, bölümler, kartlar ve hikâye metinleri burada.
// Oyunu ayarlamak için çoğu zaman yalnızca bu dosyayı değiştirmek yeter.
const DATA = {
  W: 400, H: 640,

  enemies: {
    kemik:   { name: 'Kemik er',         hp: 46,   speed: 36, gold: 6,   leak: 1,  armor: 0, dps: 7,  r: 9 },
    tazi:    { name: 'Mezar koşucusu',   hp: 32,   speed: 66, gold: 5,   leak: 1,  armor: 0, dps: 6,  r: 9 },
    zirhli:  { name: 'Demir iskelet',    hp: 135,  speed: 26, gold: 13,  leak: 2,  armor: 7, dps: 14, r: 11 },
    hayalet: { name: 'Hayalet büyücü',   hp: 52,   speed: 46, gold: 8,   leak: 1,  armor: 0, dps: 0,  r: 9, fly: true },
    boss:    { name: 'Kara Muhafız',     hp: 2600, speed: 16, gold: 120, leak: 20, armor: 5, dps: 40, r: 20 }
  },

  // levels: ilk iki seviye. branches: üçüncü seviyedeki iki yol
  towers: {
    okcu: { name: 'Okçu', info: 'Hızlı, tek hedef', levels: [
        { cost: 60, dmg: 9,  rate: 0.55, range: 94 },
        { cost: 55, dmg: 15, rate: 0.5,  range: 102 }],
      branches: [
        { name: 'Keskin nişancı', info: 'Çok uzun menzil, ağır ok', cost: 120, dmg: 62, rate: 1.05, range: 158 },
        { name: 'Seri atıcı', info: 'Ok yağmuru', cost: 120, dmg: 16, rate: 0.2, range: 106 }] },
    kisla: { name: 'Kışla', info: 'Askerler yolu keser', levels: [
        { cost: 70, dmg: 7,  rate: 0.8, range: 70, n: 2, hp: 75 },
        { cost: 60, dmg: 11, rate: 0.8, range: 70, n: 2, hp: 120 }],
      branches: [
        { name: 'Kalkan duvarı', info: 'Üç dayanıklı asker', cost: 120, dmg: 13, rate: 0.8, range: 70, n: 3, hp: 230 },
        { name: 'Akıncılar', info: 'Üç sert vuran asker', cost: 120, dmg: 30, rate: 0.75, range: 70, n: 3, hp: 130 }] },
    top: { name: 'Mancınık', info: 'Alan hasarı, uçana vuramaz', ground: true, levels: [
        { cost: 95, dmg: 25, rate: 1.7, range: 100, splash: 42 },
        { cost: 85, dmg: 41, rate: 1.6, range: 106, splash: 46 }],
      branches: [
        { name: 'Deprem', info: 'Dev çarpma alanı', cost: 160, dmg: 72, rate: 1.7, range: 114, splash: 74 },
        { name: 'Alev', info: 'Düşmanı yakmaya devam eder', cost: 160, dmg: 42, rate: 1.3, range: 114, splash: 50, burn: 22 }] },
    buz: { name: 'Buz', info: 'Düşmanı yavaşlatır', levels: [
        { cost: 75, dmg: 5,  rate: 1.0, range: 88, slow: 0.45, splash: 28 },
        { cost: 65, dmg: 9,  rate: 0.9, range: 96, slow: 0.55, splash: 34 }],
      branches: [
        { name: 'Kış kalbi', info: 'Geniş alanda derin soğuk', cost: 125, dmg: 14, rate: 0.8, range: 110, slow: 0.68, splash: 62 },
        { name: 'Buz kıran', info: 'Her vuruşta kısa süre dondurur', cost: 125, dmg: 30, rate: 1.6, range: 102, slow: 0.5, splash: 28, stun: 0.7 }] },
    buyu: { name: 'Büyücü', info: 'Zırhı deler', pierce: true, levels: [
        { cost: 105, dmg: 30, rate: 1.3, range: 98 },
        { cost: 90,  dmg: 50, rate: 1.2, range: 104 }],
      branches: [
        { name: 'Zincir yıldırım', info: 'Üç düşmana birden sıçrar', cost: 170, dmg: 58, rate: 1.15, range: 114, chain: 2 },
        { name: 'Güneş ışını', info: 'Tek hedefe yıkıcı darbe', cost: 170, dmg: 155, rate: 1.7, range: 124 }] }
  },

  hero: { name: 'Toprak', hp: 165, dmg: 12, rate: 0.62, speed: 110, reach: 36, regen: 7, revive: 11, xp: [10, 26, 50, 85, 130] },
  soldier: { respawn: 9, regen: 5 },
  skills: {
    kasirga: { name: 'Kasırga', cd: 16, mul: 3.6, radius: 62 },
    meteor:  { name: 'Meteor', cd: 30, dmg: 130, radius: 60, fall: 0.55 },
    isik:    { name: 'Dondur', cd: 42, stun: 3 }
  },

  // Dalga temizlenince üç kart sunulur. need: kart ancak bu kuleler varsa çıkar.
  cards: {
    ok1:     { name: 'Çelik uçlar',      info: 'Okçular +%30 hasar verir', need: ['okcu'], icon: 'okcu', max: 3 },
    top1:    { name: 'Ağır gülle',       info: 'Mancınıklar +%30 hasar verir', need: ['top'], icon: 'top', max: 3 },
    buyu1:   { name: 'Eski rünler',      info: 'Büyücüler +%30 hasar verir', need: ['buyu'], icon: 'buyu', max: 3 },
    asker1:  { name: 'Talimli birlik',   info: 'Askerler +%50 can ve hasar kazanır', need: ['kisla'], icon: 'kisla', max: 3 },
    kahr1:   { name: 'Toprak’ın öfkesi', info: 'Toprak +%40 hasar verir', icon: 'hero', max: 3 },
    menzil:  { name: 'Kartal gözü',      info: 'Bütün kulelerin menzili +%12', icon: 'okcu', max: 2 },
    altin:   { name: 'Gömülü hazine',    info: 'Hemen 90 altın al', icon: 'altin', max: 9 },
    can:     { name: 'Fener yağı',       info: 'Fener 4 can kazanır', icon: 'can', max: 9 },
    kritik:  { name: 'Zayıf nokta',      info: 'Kritik vuruş şansı +%12', icon: 'yildiz', max: 3 },
    cift:    { name: 'Çifte atış',       info: 'Okçular ikinci bir düşmana da ok atar', need: ['okcu'], icon: 'okcu', max: 1, epic: true },
    alevok:  { name: 'Alevli oklar',     info: 'Oklar düşmanı tutuşturur', need: ['okcu'], icon: 'okcu', max: 1, epic: true },
    kiril:   { name: 'Kırılgan buz',     info: 'Yavaşlayan düşman her şeyden +%35 hasar alır', need: ['buz'], icon: 'buz', max: 2, epic: true },
    patla:   { name: 'Zincirleme patlama', info: 'Ölen düşman patlayıp çevresine hasar verir', icon: 'meteor', max: 2, epic: true },
    yanki:   { name: 'Yankı büyüsü',     info: 'Büyücüler %35 ihtimalle iki kez vurur', need: ['buyu'], icon: 'buyu', max: 2, epic: true },
    yagmur:  { name: 'Meteor yağmuru',   info: 'Meteor üç parça hâlinde düşer', icon: 'meteor', max: 1, epic: true },
    vampir:  { name: 'Can emen kılıç',   info: 'Toprak her vuruşta can kazanır', icon: 'hero', max: 1, epic: true },
    zaman:   { name: 'Zaman kumu',       info: 'Yetenekler %30 daha çabuk dolar', icon: 'isik', max: 2, epic: true },
    ganimet: { name: 'Ganimetçi',        info: 'Öldürdüklerin +%30 altın verir', icon: 'altin', max: 2, epic: true }
  },

  upgrades: {
    celik:  { name: 'Keskin çelik',     info: 'Kule hasarı +%6',            max: 5 },
    hazine: { name: 'Dolu hazine',      info: 'Başlangıç altını +15',       max: 5 },
    talim:  { name: 'Kahraman talimi',  info: 'Toprak: can ve hasar +%12',  max: 5 },
    sur:    { name: 'Kalın surlar',     info: 'Fener canı +2',              max: 5 }
  },
  upgradeCost: lvl => 20 + lvl * 20,

  // Dalga: [düşman, adet, aralık(sn), gecikme(sn), yolun neresinden çıkar (0-1, boşsa baştan)]
  levels: [
    { id: 'kulkoy', name: 'Külköy', ground: '#7fae4e', ground2: '#6b9a45', road: '#dcb57f', edge: '#a98455',
      gold: 180, lives: 15, hpMul: 1.12,
      path: [[90,-40],[92,80],[290,140],[312,245],[110,305],[88,415],[285,470],[205,580]],
      spots: [[180,55],[205,175],[364,182],[205,232],[190,345],[36,366],[190,400],[330,415]],
      waves: [
        [['kemik',6,1.2,0]],
        [['kemik',9,0.9,0]],
        [['tazi',7,0.7,0],['kemik',5,1.0,3]],
        [['kemik',10,0.7,0],['zirhli',2,3,3]],
        [['tazi',9,0.55,0],['zirhli',4,2.0,2],['kemik',6,0.5,7,0.3]]],
      intro: [['zuhre','Külköy’ün feneri söndüğünden beri mezarlar susmuyor, komutan. Ölüler her gece yola çıkıyor.'],
              ['toprak','Ben Toprak. Yolu ben tutarım, sen kuleleri kur. Bu feneri bu gece yakacağız.']],
      outro: [['zuhre','Bak! Işığı görenler geri dönüyor. Külköy yeniden köy oldu.'],
              ['toprak','İskeletlerin zırhında eski kalenin mührü var. Bu mührü tanıyorum…']] },
    { id: 'orman', name: 'Fısıltı Ormanı', ground: '#4f9a72', ground2: '#3f8564', road: '#c9a583', edge: '#8c6a52',
      gold: 200, lives: 15, hpMul: 1.6,
      path: [[310,-40],[305,70],[100,110],[70,215],[250,250],[330,340],[180,390],[75,460],[205,580]],
      spots: [[215,40],[205,140],[30,138],[150,185],[255,195],[215,320],[370,265],[93,376],[250,435],[165,480]],
      waves: [
        [['kemik',9,0.8,0]],
        [['hayalet',6,1.0,0],['kemik',5,0.8,3]],
        [['tazi',12,0.5,0],['zirhli',2,2.5,3]],
        [['kemik',8,0.35,0,0.38],['zirhli',4,1.8,2]],
        [['hayalet',10,0.7,0],['tazi',8,0.5,5]],
        [['zirhli',7,1.4,0],['hayalet',8,0.7,3],['kemik',9,0.3,8,0.45]]],
      intro: [['toprak','Ağaçlar fısıldıyor. Hep aynı ismi söylüyorlar: Karan.'],
              ['zuhre','Karan… Senden önceki komutandı. Onu bu ormanda kaybettik. Göğe dikkat et, mancınık uçanlara yetişmez.']],
      outro: [['toprak','Ormanda bir kamp buldum. Karan’ın kılıcı orada, ama mezarı yok.'],
              ['zuhre','Demek ki ölmedi. Işık adına… Ona ne oldu?']] },
    { id: 'kopru', name: 'Kırık Köprü', ground: '#c79a62', ground2: '#b38652', road: '#ecd6a6', edge: '#96704a',
      gold: 250, lives: 15, hpMul: 1.7,
      path: [[200,-40],[195,60],[60,120],[75,220],[320,215],[335,325],[95,340],[85,445],[310,455],[215,580]],
      spots: [[120,45],[140,155],[235,140],[195,170],[30,265],[195,270],[275,270],[200,395],[260,400],[126,392],[150,500]],
      waves: [
        [['kemik',12,0.6,0],['tazi',5,0.5,4]],
        [['zirhli',5,1.6,0],['hayalet',6,0.8,2]],
        [['tazi',18,0.35,0]],
        [['hayalet',12,0.6,0],['kemik',10,0.3,4,0.42]],
        [['zirhli',9,1.2,0],['tazi',10,0.4,5]],
        [['kemik',18,0.35,0],['hayalet',10,0.6,3],['zirhli',5,1.4,6]],
        [['boss',1,1,0],['kemik',10,0.9,4],['zirhli',4,2.2,8],['kemik',8,0.3,14,0.4]]],
      intro: [['zuhre','Köprünün ötesinde bir muhafız bekliyor. Şimdiye kadar kimse geçemedi.'],
              ['toprak','O zaman ilk biz geçeriz. Son dalgaya altın sakla, komutan.']],
      outro: [['muhafiz','Karanlığı ben getirmedim… Karan, feneri kendi elleriyle söndürdü. Sizi korumak için.'],
              ['toprak','Korumak mı? Neyden?'],
              ['zuhre','Köprünün ötesinde bir ışık yandı. Ama o ışık bizim değil…']] }
  ],
  soon: ['Donmuş Liman', 'Karan’ın Kalesi'],
  people: { zuhre: 'Zühre, son fenerci', toprak: 'Toprak', muhafiz: 'Kara Muhafız' },
  open: [['zuhre', 'Bir zamanlar bu adada her gece beş fener yanardı. Şimdi hepsi sönük.'],
         ['zuhre', 'Işık gidince ölüler uyandı, halk kaçtı. Geriye sen kaldın, komutan. İlk fenerden başlayalım.']]
};
if (typeof module !== 'undefined') module.exports = DATA;
