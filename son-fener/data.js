// Son Fener: bütün denge sayıları, bölümler, kartlar ve hikâye metinleri burada.
// Oyunu ayarlamak için çoğu zaman yalnızca bu dosyayı değiştirmek yeter.
const DATA = {
  W: 400, H: 640,

  enemies: {
    kemik:   { name: 'Kemik er',         hp: 46,   speed: 36, gold: 6,   leak: 1,  armor: 0, dps: 7,  r: 9 },
    tazi:    { name: 'Mezar koşucusu',   hp: 32,   speed: 66, gold: 5,   leak: 1,  armor: 0, dps: 6,  r: 9 },
    zirhli:  { name: 'Demir iskelet',    hp: 135,  speed: 26, gold: 13,  leak: 2,  armor: 7, dps: 14, r: 11 },
    hayalet: { name: 'Hayalet büyücü',   hp: 52,   speed: 46, gold: 8,   leak: 1,  armor: 0, dps: 0,  r: 9, fly: true },
    dev:     { name: 'Mezar devi',       hp: 520,  speed: 21, gold: 40,  leak: 4,  armor: 4, dps: 24, r: 15 },
    boss:    { name: 'Kara Muhafız',     hp: 2600, speed: 16, gold: 120, leak: 20, armor: 5, dps: 40, r: 20 }
  },

  // levels: ilk iki rütbe. branches: Usta rütbesindeki iki yol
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

  // Rütbeler: ilk ikisi levels, üçüncüsü branches. Son ikisi seçilen yolu çarpanlarla büyütür
  ranks: [
    { name: 'Çırak', color: '#c57a3c' },
    { name: 'Kalfa', color: '#aebccf' },
    { name: 'Usta', color: '#f2ac1f' },
    { name: 'Şampiyon', color: '#8c55e6', cost: 1.35, dmg: 1.5, hp: 1.5, rate: 0.95, range: 1.05, area: 1.08 },
    { name: 'Efsane', color: '#e2402f', cost: 2.0, dmg: 2.3, hp: 2.4, rate: 0.88, range: 1.1, area: 1.16 }
  ],
  offerEvery: 2, // kaç dalgada bir güç kartı seçilir

  // Hatlar: kule doğru hatta daha güçlüdür. iyi: orada güçlenen kuleler
  zones: {
    on:   { name: 'Ön hat', job: 'Karşıla ve yavaşlat', info: 'Burada %40 daha dayanıklı', iyi: ['kisla', 'buz'], color: '#e8553f' },
    orta: { name: 'Orta hat', job: 'Kalabalığı ez', info: 'Burada +%30 hasar', iyi: ['top', 'okcu'], color: '#ffb52e' },
    arka: { name: 'Arka hat', job: 'Kalanı bitir', info: 'Burada +%30 hasar', iyi: ['buyu', 'okcu'], color: '#4da3ff' }
  },

  hero: { name: 'Toprak', hp: 150, dmg: 11, rate: 0.62, speed: 105, reach: 30, aggro: 125, regen: 4, revive: 11, xp: [10, 26, 50, 85, 130] },
  soldier: { respawn: 8, regen: 6, aggro: 82, speed: 58 },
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
      gold: 180, lives: 15, hpMul: 1.75, grow: 0.26,
      path: [[60,-40],[60,90],[340,90],[340,210],[60,210],[60,330],[340,330],[340,450],[200,450],[200,580]],
      spots: [[120,150,'on'],[200,150,'on'],[280,150,'on'],[120,270,'orta'],[200,270,'orta'],[280,270,'orta'],[150,390,'arka'],[250,390,'arka'],[130,510,'arka'],[270,510,'arka']],
      waves: [
        [['kemik',6,1.1,0]],
        [['kemik',11,0.8,0]],
        [['tazi',8,0.6,0],['kemik',8,0.8,3]],
        [['kemik',14,0.6,0],['zirhli',3,2.4,3]],
        [['dev',1,1,0],['kemik',10,0.7,3]],
        [['tazi',16,0.45,0],['kemik',8,0.4,6,0.3]],
        [['zirhli',7,1.6,0],['kemik',12,0.6,3]],
        [['kemik',20,0.45,0],['tazi',10,0.5,6]],
        [['zirhli',8,1.4,0],['tazi',12,0.5,4],['kemik',8,0.4,9,0.3]],
        [['dev',2,6,0],['zirhli',6,1.6,3],['kemik',16,0.5,6]]],
      intro: [['zuhre','Külköy’ün feneri söndüğünden beri mezarlar susmuyor, komutan. Ölüler her gece yola çıkıyor.'],
              ['toprak','Ben Toprak. Yolu ben tutarım, sen kuleleri kur. Bu feneri bu gece yakacağız.']],
      outro: [['zuhre','Bak! Işığı görenler geri dönüyor. Külköy yeniden köy oldu.'],
              ['toprak','İskeletlerin zırhında eski kalenin mührü var. Bu mührü tanıyorum…']] },
    { id: 'orman', name: 'Fısıltı Ormanı', ground: '#4f9a72', ground2: '#3f8564', road: '#c9a583', edge: '#8c6a52',
      gold: 200, lives: 15, hpMul: 2.3, grow: 0.25,
      path: [[200,-40],[200,70],[60,70],[60,190],[340,190],[340,310],[60,310],[60,430],[340,430],[340,540],[200,540],[200,590]],
      spots: [[125,130,'on'],[205,130,'on'],[285,130,'on'],[120,250,'orta'],[200,250,'orta'],[280,250,'orta'],[150,370,'orta'],[250,370,'orta'],[130,485,'arka'],[210,485,'arka'],[290,485,'arka']],
      waves: [
        [['kemik',9,0.8,0]],
        [['hayalet',6,1.0,0],['kemik',5,0.8,3]],
        [['tazi',12,0.5,0],['zirhli',2,2.5,3]],
        [['kemik',8,0.35,0,0.38],['zirhli',4,1.8,2]],
        [['hayalet',10,0.7,0],['tazi',8,0.5,5]],
        [['dev',1,1,0],['kemik',12,0.6,3],['hayalet',5,0.8,6]],
        [['tazi',20,0.4,0],['kemik',8,0.35,6,0.38]],
        [['zirhli',8,1.4,0],['hayalet',8,0.7,3]],
        [['kemik',22,0.4,0],['hayalet',12,0.6,4]],
        [['dev',2,5,0],['tazi',14,0.45,4]],
        [['zirhli',10,1.2,0],['hayalet',14,0.6,3],['kemik',10,0.3,8,0.45]],
        [['dev',3,5,0],['zirhli',7,1.4,3],['hayalet',10,0.6,6],['kemik',12,0.3,12,0.45]]],
      intro: [['toprak','Ağaçlar fısıldıyor. Hep aynı ismi söylüyorlar: Karan.'],
              ['zuhre','Karan… Senden önceki komutandı. Onu bu ormanda kaybettik. Göğe dikkat et, mancınık uçanlara yetişmez.']],
      outro: [['toprak','Ormanda bir kamp buldum. Karan’ın kılıcı orada, ama mezarı yok.'],
              ['zuhre','Demek ki ölmedi. Işık adına… Ona ne oldu?']] },
    { id: 'kopru', name: 'Kırık Köprü', ground: '#c79a62', ground2: '#b38652', road: '#ecd6a6', edge: '#96704a',
      gold: 250, lives: 15, hpMul: 2.1, grow: 0.28,
      river: 280, path: [[60,-40],[60,450],[200,450],[200,80],[340,80],[340,540],[200,540],[200,590]],
      spots: [[130,120,'on'],[130,200,'on'],[130,360,'on'],[270,140,'orta'],[270,215,'orta'],[270,350,'orta'],[270,425,'orta'],[130,510,'arka'],[270,485,'arka'],[298,594,'arka']],
      waves: [
        [['kemik',12,0.6,0],['tazi',5,0.5,4]],
        [['zirhli',5,1.6,0],['hayalet',6,0.8,2]],
        [['tazi',18,0.35,0]],
        [['hayalet',12,0.6,0],['kemik',10,0.3,4,0.42]],
        [['dev',1,1,0],['zirhli',6,1.4,3]],
        [['kemik',18,0.35,0],['hayalet',10,0.6,3],['zirhli',5,1.4,6]],
        [['tazi',24,0.3,0],['kemik',10,0.3,5,0.42]],
        [['zirhli',11,1.1,0],['hayalet',10,0.6,4]],
        [['dev',2,5,0],['kemik',20,0.4,2]],
        [['hayalet',20,0.45,0],['tazi',14,0.4,5]],
        [['zirhli',13,1.0,0],['kemik',14,0.3,6,0.42]],
        [['dev',3,5,0],['hayalet',12,0.6,4]],
        [['tazi',26,0.3,0],['zirhli',8,1.2,3],['kemik',12,0.3,8,0.42]],
        [['dev',3,4,0],['zirhli',9,1.2,3],['hayalet',14,0.5,6]],
        [['boss',1,1,0],['kemik',14,0.8,4],['zirhli',6,2,8],['dev',2,6,12],['kemik',10,0.3,18,0.4]]],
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
