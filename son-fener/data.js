// Son Fener: bütün denge sayıları, bölümler, kartlar ve hikâye metinleri burada.
// Oyunu ayarlamak için çoğu zaman yalnızca bu dosyayı değiştirmek yeter.
const DATA = {
  W: 400, H: 640,

  enemies: {
    kemik:   { name: 'Kemik er',         hp: 46,   speed: 36, gold: 6,   leak: 1,  armor: 0, dps: 7,  r: 9 },
    tazi:    { name: 'Mezar koşucusu',   hp: 32,   speed: 66, gold: 5,   leak: 1,  armor: 0, dps: 6,  r: 9 },
    zirhli:  { name: 'Demir iskelet',    hp: 135,  speed: 26, gold: 13,  leak: 2,  armor: 7, dps: 14, r: 11 },
    hayalet: { name: 'Hayalet büyücü',   hp: 52,   speed: 46, gold: 8,   leak: 1,  armor: 0, dps: 0,  r: 9, fly: true, guc: 'Uçar. Askerler ve mancınık ona yetişemez.', care: 'Okçu ve büyücü kur.' },
    kalkan:  { name: 'Kalkanlı',         hp: 78,   speed: 31, gold: 10,  leak: 1,  armor: 2, dps: 10, r: 11, guc: 'Okların beşte dördü kalkanından seker.', care: 'Mancınık, büyücü ya da askerlerle vur.' },
    sifaci:  { name: 'Şifacı',           hp: 88,   speed: 33, gold: 16,  leak: 1,  armor: 0, dps: 5,  r: 9,  guc: 'Yanındaki düşmanları iyileştirir.', care: 'Önce onu indir. Meteor tam ona göre.' },
    kazici:  { name: 'Kazıcı',           hp: 70,   speed: 40, gold: 11,  leak: 1,  armor: 0, dps: 9,  r: 9,  guc: 'Askerleri görünce toprağa dalıp altlarından geçer.', care: 'Mancınık toprağın altını da vurur. Arka hattı boş bırakma.' },
    bolunen: { name: 'Bölünen',          hp: 120,  speed: 28, gold: 8,   leak: 2,  armor: 0, dps: 11, r: 12, guc: 'Ölünce iki hızlı yavruya bölünür.', care: 'Alan hasarı veren kuleler yavruları birlikte ezer.' },
    yavru:   { name: 'Yavru',            hp: 40,   speed: 58, gold: 3,   leak: 1,  armor: 0, dps: 5,  r: 7 },
    dev:     { name: 'Mezar devi',       hp: 520,  speed: 21, gold: 40,  leak: 4,  armor: 4, dps: 24, r: 15, yar: [6, 2, 40], guc: 'Çok dayanıklı. Bir süre tutulursa yeri sarsıp askerleri yarar.', care: 'Buzla yavaşlat, bütün kulelerin üstüne yüklensin.' },
    kizak:   { name: 'Kızakçı',          hp: 60,   speed: 46, gold: 8,   leak: 1,  armor: 0, dps: 8,  r: 9,  kay: 2.6, guc: 'Buzlu yolda hızla kayar, soğuk onu yavaşlatmaz.', care: 'Buzun bittiği yerde kışlayla karşıla.' },
    buzlu:   { name: 'Buz zırhlı',       hp: 150,  speed: 25, gold: 15,  leak: 2,  armor: 3, dps: 14, r: 11, ice: true, guc: 'Buz zırhı hasarın yarısından fazlasını keser.', care: 'Ateş zırhını eritir. Alevli ok, Alev kulesi ya da Meteor kullan.' },
    kaptan:  { name: 'Donmuş Kaptan',    hp: 3300, speed: 16, gold: 150, leak: 20, armor: 5, dps: 42, r: 20, boss: true, yar: [5, 3.5, 90], dondur: [8, 3.5, 150], guc: 'Yakınındaki iki kuleyi buza hapseder.', care: 'Kuleleri yola yay, hepsi birden donmasın.' },
    boss:    { name: 'Kara Muhafız',     hp: 2600, speed: 16, gold: 120, leak: 20, armor: 5, dps: 40, r: 20, boss: true, yar: [5, 3.5, 90], guc: 'Askerler onu uzun süre tutamaz, yeri sarsıp yürür.', care: 'Her hatta güçlü kule bulunsun, Buz ve Meteoru ona sakla.' }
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
        { name: 'Güneş ışını', info: 'Tek hedefe yıkıcı darbe', cost: 170, dmg: 155, rate: 1.7, range: 124 }] },
    fener: { name: 'Işık', info: 'Işını aynı düşmanda güçlenir', pierce: true, need: 2, levels: [
        { cost: 110, dmg: 3.4, rate: 0.25, range: 92, ramp: 3 },
        { cost: 95,  dmg: 6, rate: 0.25, range: 98, ramp: 3 }],
      branches: [
        { name: 'Gün doğumu', info: 'Yanındaki kuleler %20 güçlenir', cost: 165, dmg: 9.5, rate: 0.25, range: 108, ramp: 3 },
        { name: 'Ak alev', info: 'Işın çok güçlenir ve yakar', cost: 165, dmg: 8.5, rate: 0.25, range: 104, ramp: 5, burn: 18 }] }
  },

  // Rütbeler: ilk ikisi levels, üçüncüsü branches. Son ikisi seçilen yolu çarpanlarla büyütür
  ranks: [
    { name: 'Çırak', color: '#c57a3c' },
    { name: 'Kalfa', color: '#aebccf' },
    { name: 'Usta', color: '#f2ac1f' },
    { name: 'Şampiyon', color: '#8c55e6', cost: 1.35, dmg: 1.5, hp: 1.5, rate: 0.95, range: 1.05, area: 1.08 },
    { name: 'Efsane', color: '#e2402f', cost: 2.0, dmg: 2.3, hp: 2.4, rate: 0.88, range: 1.1, area: 1.16 }
  ],
  modes: [ // zorluk: düşman canı, fazladan fener canı, ışık ödülü çarpanı
    { name: 'Kolay', info: 'Hikâyeyi rahat rahat oyna', hp: 0.72, lives: 5, odul: 0.8 },
    { name: 'Normal', info: 'Dengeli savaş', hp: 1, lives: 0, odul: 1 },
    { name: 'Zor', info: 'Düşmanlar daha dayanıklı, ödül bir buçuk kat', hp: 1.3, lives: 0, odul: 1.5 }],
  // Sonsuz nöbet. pool: [düşman, ilk dalga, ağırlık]
  endless: { gold: 170, grow: 1.07, pool: [['kemik', 0, 0.8], ['tazi', 1, 0.7], ['kalkan', 2, 1.3], ['kizak', 1, 0.8], ['hayalet', 3, 1], ['kazici', 4, 1], ['bolunen', 5, 1.5], ['zirhli', 6, 1.6], ['sifaci', 7, 2.2], ['dev', 8, 6]] },

  // Günlük görevler ve başarılar. say: kayıttaki sayaç
  gorevler: [
    { id: 'avci', name: '80 düşman yen', say: 'oldu', n: 80, odul: 12 }, { id: 'usta', name: '12 kule terfi ettir', say: 'terfi', n: 12, odul: 12 }, { id: 'dalga', name: '10 dalga temizle', say: 'dalga', n: 10, odul: 12 },
    { id: 'meteor', name: 'Meteoru 6 kez kullan', say: 'meteor', n: 6, odul: 10 }, { id: 'kasirga', name: 'Kasırgayı 10 kez kullan', say: 'kasirga', n: 10, odul: 10 }, { id: 'kombo', name: '6 kez kombo yap', say: 'kombo', n: 6, odul: 12 },
    { id: 'birles', name: '5 kule birleşimi kur', say: 'birles', n: 5, odul: 12 }, { id: 'gece', name: '2 gece dalgasını atlat', say: 'gece', n: 2, odul: 14 }, { id: 'tehlike', name: 'Bir tehlikeli kapıdan geç', say: 'tehlike', n: 1, odul: 14 }],
  gunluk: [10, 12, 15, 18, 22, 28, 60], // yedi günlük hediye. Ara verilse de kaldığı yerden sürer
  basarilar: [
    { id: 'ilk', name: 'İlk ışık', info: 'Bir fener yak', say: 'zafer', n: 1, odul: 15 }, { id: 'avci1', name: 'Mezar bekçisi', info: '500 düşman yen', say: 'oldu', n: 500, odul: 25 }, { id: 'avci2', name: 'Ordu yenen', info: '5000 düşman yen', say: 'oldu', n: 5000, odul: 100 },
    { id: 'boss', name: 'Dev deviren', info: 'Bir muhafızı ya da kaptanı yen', say: 'boss', n: 1, odul: 40 }, { id: 'efsane', name: 'Efsane usta', info: 'Bir kuleyi Efsane yap', say: 'efsane', n: 1, odul: 25 }, { id: 'kombo', name: 'Fırtına gibi', info: '20 kombo yap', say: 'enKombo', n: 20, odul: 25 },
    { id: 'kitap', name: 'Mühendis', info: '10 kule birleşimi keşfet', say: 'kesif', n: 10, odul: 40 }, { id: 'kusursuz', name: 'Kusursuz nöbet', info: 'Hiç can kaybetmeden bir bölge kazan', say: 'kusursuz', n: 1, odul: 30 }, { id: 'zor', name: 'Çelik irade', info: 'Bir bölgeyi Zor’da kazan', say: 'zorZafer', n: 1, odul: 40 },
    { id: 'yildiz', name: 'Yıldız haritası', info: '12 yıldız topla', say: 'yildiz', n: 12, odul: 60 }, { id: 'sonsuz1', name: 'Uzun gece', info: 'Sonsuz nöbette 10 dalga dayan', say: 'enSonsuz', n: 10, odul: 30 }, { id: 'sonsuz2', name: 'Sabahı gören', info: 'Sonsuz nöbette 25 dalga dayan', say: 'enSonsuz', n: 25, odul: 100 }],
  // Yenilince, en çok kaçan düşmana göre öğüt
  ogut: { kemik: 'Kemik erler kalabalık gelir. Mancınık onları toplu ezer.', tazi: 'Mezar koşucuları çok hızlı. Ön hatta kışla ve Buz kur.', zirhli: 'Demir iskeletin zırhını Büyücü deler.', hayalet: 'Hayaletlere yalnız Okçu, Büyücü, Buz ve Işık vurur. Arka hatta Okçu bulundur.', kalkan: 'Kalkanlıya ok işlemez. Mancınık, Büyücü ya da asker kullan.', sifaci: 'Şifacıyı Meteorla indir, yoksa ötekiler iyileşir.', kazici: 'Kazıcı askerlerin altından geçer. Arka hattı güçlendir.', bolunen: 'Bölünenin yavrularını Mancınık birlikte ezer.', yavru: 'Yavruları alan hasarı veren kuleler ezer.', dev: 'Mezar devini Buzla yavaşlat, kulelerini en az Usta yap.', kizak: 'Kızakçıları buzun bittiği yerde kışlayla karşıla.', buzlu: 'Buz zırhı ateşle erir. Alevli ok, Alev kulesi ya da Meteor kullan.', boss: 'Muhafıza Dondur ve Meteoru sakla, bir kuleni Efsane yap.', kaptan: 'Kaptan iki kuleyi dondurur. Güçlü kulelerini yola yay.' },

  offerEvery: 2, // kaç dalgada bir güç kartı seçilir

  // Hatlar: kule doğru hatta daha güçlüdür. iyi: orada güçlenen kuleler
  zones: {
    on:   { name: 'Ön hat', job: 'Karşıla ve yavaşlat', info: 'Burada %40 daha dayanıklı', iyi: ['kisla', 'buz'], color: '#e8553f' },
    orta: { name: 'Orta hat', job: 'Kalabalığı ez', info: 'Burada +%30 hasar', iyi: ['top', 'okcu'], color: '#ffb52e' },
    arka: { name: 'Arka hat', job: 'Kalanı bitir', info: 'Burada +%30 hasar', iyi: ['buyu', 'okcu', 'fener'], color: '#4da3ff' }
  },

  hero: { name: 'Toprak', hp: 150, dmg: 11, rate: 0.62, speed: 105, reach: 30, aggro: 125, regen: 4, revive: 11, xp: [10, 26, 50, 85, 130],
    pairs: [['alev', 'durus'], ['sarsinti', 'cellat'], ['firtina', 'sancak']] }, // 2, 4 ve 6. seviyede ikisinden biri
  powers: {
    alev:     { name: 'Ateşli kılıç',   info: 'Vurduğu düşman tutuşur', icon: 'meteor' },
    durus:    { name: 'Kalkan duruşu',  info: 'Canı %60 artar, dört düşmanı birden tutar', icon: 'kisla' },
    sarsinti: { name: 'Yer sarsan',     info: 'Her üçüncü vuruş geniş alanı sersemletir', icon: 'top' },
    cellat:   { name: 'Son darbe',      info: 'Yaralı düşmana iki kattan fazla vurur', icon: 'yildiz' },
    firtina:  { name: 'Ateş kasırgası', info: 'Kasırga yakar ve iki kat çabuk dolar', icon: 'kasirga' },
    sancak:   { name: 'Sancaktar',      info: 'Yakınındaki kule ve askerler %25 güçlenir', icon: 'can' }
  },
  nightEvery: 3, // her üçüncü dalga gece gelir
  light: { fener: 175, kule: 130, hero: 85, buyu: 60, alev: 60, kor: 0.72 }, // aydınlatma yarıçapları, kor: karanlıktaki kulenin menzili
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

  // Birleşimler: birbirine yakın iki farklı kule. Anahtar iki kulenin alfabetik adı
  linkDist: 105,
  combos: {
    'buyu+buz':   { name: 'Kristal yıldırım', info: 'Büyü bir düşmana daha sıçrar', color: '#a9b8ff' },
    'buyu+kisla': { name: 'Kutsal çelik', info: 'Düşen askerler iki kat hızlı döner', color: '#ffe28a' },
    'buyu+okcu':  { name: 'Büyülü ok', info: 'Oklar zırhı ve kalkanı deler', color: '#ff7bd8' },
    'buyu+top':   { name: 'Yıldız güllesi', info: 'Her dördüncü gülle iki kat vurur', color: '#c98bff' },
    'buz+kisla':  { name: 'Donduran kılıç', info: 'Askerler vurdukça düşmanı yavaşlatır', color: '#8fd8ff' },
    'buz+okcu':   { name: 'Kırağı oku', info: 'Oklar düşmanı yavaşlatır', color: '#7fe3ff' },
    'buz+top':    { name: 'Buz patlaması', info: 'Gülle yavaşlamış düşmana %60 fazla vurur', color: '#58cfff' },
    'kisla+okcu': { name: 'Omuz omuza', info: 'Okçu %25 daha hızlı atar', color: '#9be86a' },
    'kisla+top':  { name: 'Barut fıçısı', info: 'Düşen asker patlar, çevresini yakar', color: '#ff9a3a' },
    'buyu+fener': { name: 'Gün büyüsü', info: 'Büyücü %25 daha hızlı vurur', color: '#ffc6f0' },
    'buz+fener':  { name: 'Buz prizması', info: 'Işın ikinci bir düşmana da bölünür', color: '#c4f4ff' },
    'fener+kisla': { name: 'Işıklı zırh', info: 'Askerler dört kat hızlı iyileşir', color: '#fff0a0' },
    'fener+okcu': { name: 'Işık oku', info: 'Oklar %25 fazla vurur', color: '#fff3c0' },
    'fener+top':  { name: 'Güneş güllesi', info: 'Gülle düşmanı tutuşturur', color: '#ffb84a' },
    'okcu+top':   { name: 'Ateş oku', info: 'Oklar düşmanı tutuşturur', color: '#ff7a2a' }
  },

  // Yol seçimi: gateEvery dalgada bir iki kapı çıkar. Etki sıradaki dalgaya işler
  gateEvery: 4,
  gates: {
    patika:   { name: 'Sakin patika', risk: 'Sıradaki dalga %25 zayıf', prize: 'Hemen 40 altın', hp: 0.75, gold: 40, icon: 'altin' },
    pinar:    { name: 'Şifalı pınar', risk: 'Sıradaki dalga değişmez', prize: 'Hemen 3 fener canı', lives: 3, icon: 'can' },
    pazar:    { name: 'Gezgin pazar', risk: 'Sıradaki dalga değişmez', prize: 'Hemen 70 altın', gold: 70, icon: 'altin' },
    mezarlik: { name: 'Uğursuz mezarlık', risk: 'Düşmanlar yarı yarıya kalabalık', prize: 'Efsanevi kart', danger: true, count: 1.5, win: 'epic', icon: 'yildiz', yuz: 'kemik' },
    ay:       { name: 'Kanlı ay', risk: 'Düşmanlar %45 dayanıklı', prize: 'Bir kule bedava terfi eder', danger: true, hp: 1.45, win: 'terfi', icon: 'yildiz', yuz: 'zirhli' },
    firtina:  { name: 'Kara fırtına', risk: 'Düşmanlar %35 hızlı', prize: '220 altın', danger: true, speed: 1.35, win: 'altin', n: 220, icon: 'altin', yuz: 'tazi' },
    inler:    { name: 'Dev inleri', risk: 'Üç mezar devi daha gelir', prize: 'Efsanevi kart', danger: true, extra: ['dev', 3, 4, 2], win: 'epic', icon: 'yildiz', yuz: 'dev' }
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
      gold: 180, lives: 15, hpMul: 1.95, grow: 0.47,
      path: [[60,-40],[60,90],[340,90],[340,210],[60,210],[60,330],[340,330],[340,450],[200,450],[200,580]],
      spots: [[120,150,'on'],[200,150,'on'],[280,150,'on'],[120,270,'orta'],[200,270,'orta'],[280,270,'orta'],[150,390,'arka'],[250,390,'arka'],[130,510,'arka'],[270,510,'arka']],
      waves: [
        [['kemik',6,1.1,0]],
        [['kemik',11,0.8,0]],
        [['tazi',8,0.6,0],['kemik',8,0.8,3]],
        [['kalkan',5,1.5,0],['kemik',10,0.6,2]],
        [['dev',1,1,0],['kemik',10,0.7,3]],
        [['bolunen',6,1.6,0],['tazi',10,0.5,4]],
        [['zirhli',5,1.6,0],['kalkan',7,1.0,3]],
        [['kemik',18,0.45,0],['bolunen',5,1.4,5]],
        [['zirhli',7,1.4,0],['tazi',12,0.5,4],['kemik',8,0.4,9,0.3]],
        [['dev',2,6,0],['kalkan',8,1.0,3],['bolunen',6,1.2,7]]],
      intro: [['zuhre','Külköy’ün feneri söndüğünden beri mezarlar susmuyor, komutan. Ölüler her gece yola çıkıyor.'],
              ['toprak','Ben Toprak. Yolu ben tutarım, sen kuleleri kur. Bu feneri bu gece yakacağız.']],
      outro: [['zuhre','Bak! Işığı görenler geri dönüyor. Külköy yeniden köy oldu.'],
              ['toprak','İskeletlerin zırhında eski kalenin mührü var. Bu mührü tanıyorum…']] },
    { id: 'orman', name: 'Fısıltı Ormanı', ground: '#4f9a72', ground2: '#3f8564', road: '#c9a583', edge: '#8c6a52',
      gold: 200, lives: 15, hpMul: 2.35, grow: 0.36,
      path: [[200,-40],[200,70],[60,70],[60,190],[340,190],[340,310],[60,310],[60,430],[340,430],[340,540],[200,540],[200,590]],
      spots: [[125,130,'on'],[205,130,'on'],[285,130,'on'],[120,250,'orta'],[200,250,'orta'],[280,250,'orta'],[150,370,'orta'],[250,370,'orta'],[130,485,'arka'],[210,485,'arka'],[290,485,'arka']],
      waves: [
        [['kemik',9,0.8,0]],
        [['hayalet',6,1.0,0],['kemik',5,0.8,3]],
        [['kemik',12,0.6,0],['sifaci',2,3,3]],
        [['kemik',8,0.35,0,0.38],['zirhli',4,1.8,2]],
        [['kazici',8,0.9,0],['tazi',8,0.5,5]],
        [['dev',1,1,0],['sifaci',2,2,2],['hayalet',6,0.8,5]],
        [['bolunen',8,1.1,0],['kalkan',7,0.9,4]],
        [['zirhli',8,1.4,0],['sifaci',3,2.5,3]],
        [['kazici',14,0.6,0],['hayalet',12,0.6,4]],
        [['dev',2,5,0],['kalkan',10,0.8,3]],
        [['zirhli',8,1.2,0],['hayalet',12,0.6,3],['sifaci',3,2,5]],
        [['dev',2,5,0],['bolunen',8,1.0,3],['sifaci',4,2,5],['kazici',10,0.5,9]]],
      intro: [['toprak','Ağaçlar fısıldıyor. Hep aynı ismi söylüyorlar: Karan.'],
              ['zuhre','Karan… Senden önceki komutandı. Onu bu ormanda kaybettik. Göğe dikkat et, mancınık uçanlara yetişmez.']],
      outro: [['toprak','Ormanda bir kamp buldum. Karan’ın kılıcı orada, ama mezarı yok.'],
              ['zuhre','Demek ki ölmedi. Işık adına… Ona ne oldu?']] },
    { id: 'kopru', name: 'Kırık Köprü', ground: '#c79a62', ground2: '#b38652', road: '#ecd6a6', edge: '#96704a',
      gold: 250, lives: 15, hpMul: 2.1, grow: 0.41,
      river: 280, path: [[60,-40],[60,450],[200,450],[200,80],[340,80],[340,540],[200,540],[200,590]],
      spots: [[130,120,'on'],[130,200,'on'],[130,360,'on'],[270,140,'orta'],[270,215,'orta'],[270,350,'orta'],[270,425,'orta'],[130,510,'arka'],[270,485,'arka'],[298,594,'arka']],
      waves: [
        [['kemik',12,0.6,0],['tazi',5,0.5,4]],
        [['kalkan',6,1.2,0],['hayalet',6,0.8,2]],
        [['tazi',18,0.35,0]],
        [['kazici',10,0.7,0],['kemik',10,0.3,4,0.42]],
        [['dev',1,1,0],['sifaci',3,2,2],['zirhli',4,1.4,4]],
        [['bolunen',9,0.9,0],['hayalet',10,0.6,3]],
        [['tazi',24,0.3,0],['kemik',10,0.3,5,0.42]],
        [['kalkan',12,0.8,0],['sifaci',4,2,3]],
        [['dev',2,5,0],['kazici',12,0.6,2]],
        [['hayalet',18,0.45,0],['bolunen',8,1.0,4]],
        [['zirhli',12,1.0,0],['sifaci',4,2,4],['kemik',14,0.3,6,0.42]],
        [['dev',3,5,0],['kalkan',12,0.7,4]],
        [['kazici',18,0.45,0],['tazi',16,0.4,4],['hayalet',10,0.6,8]],
        [['dev',3,4,0],['bolunen',10,0.9,3],['sifaci',5,2,6]],
        [['boss',1,1,0],['kalkan',10,0.9,4],['sifaci',3,3,8],['dev',2,6,12],['kemik',10,0.3,18,0.4]]],
      intro: [['zuhre','Köprünün ötesinde bir muhafız bekliyor. Şimdiye kadar kimse geçemedi.'],
              ['toprak','O zaman ilk biz geçeriz. Son dalgaya altın sakla, komutan.']],
      outro: [['muhafiz','Karanlığı ben getirmedim… Karan, feneri kendi elleriyle söndürdü. Sizi korumak için.'],
              ['toprak','Korumak mı? Neyden?'],
              ['zuhre','Köprünün ötesinde bir ışık yandı. Ama o ışık bizim değil…']] },
    { id: 'liman', name: 'Donmuş Liman', ground: '#aac6d8', ground2: '#93b3c9', road: '#d5dfe8', edge: '#6f8aa3',
      gold: 270, lives: 15, hpMul: 1.88, grow: 0.34, ice: [[430, 625], [1040, 1235]],
      path: [[340,-40],[340,90],[60,90],[60,330],[200,330],[200,200],[340,200],[340,450],[60,450],[60,550],[200,550],[200,590]],
      spots: [[270,145,'on'],[200,145,'on'],[130,145,'on'],[130,210,'orta'],[130,270,'orta'],[270,265,'orta'],[270,330,'orta'],[270,390,'orta'],[130,390,'arka'],[200,390,'arka'],[130,500,'arka'],[265,515,'arka']],
      waves: [
        [['kizak',10,0.8,0]],
        [['kizak',10,0.6,0],['kalkan',5,1.2,3]],
        [['buzlu',5,1.6,0],['kemik',10,0.5,3]],
        [['hayalet',10,0.7,0],['kizak',10,0.5,4]],
        [['dev',1,1,0],['buzlu',5,1.4,3],['sifaci',2,2,5]],
        [['kazici',12,0.6,0],['bolunen',7,1.1,3]],
        [['kizak',24,0.32,0],['hayalet',6,0.8,5]],
        [['buzlu',9,1.1,0],['sifaci',4,2,3]],
        [['kalkan',12,0.8,0],['kizak',14,0.4,6]],
        [['dev',3,5,0],['kazici',12,0.6,3]],
        [['buzlu',12,0.9,0],['hayalet',12,0.6,4]],
        [['bolunen',12,0.8,0],['kizak',20,0.35,6],['sifaci',4,2,4]],
        [['dev',3,4,0],['buzlu',8,1.0,4]],
        [['kizak',30,0.28,0],['zirhli',10,1.0,3],['hayalet',10,0.6,8]],
        [['kaptan',1,1,0],['buzlu',8,1.2,4],['kizak',16,0.4,10],['sifaci',3,3,14],['dev',2,6,18]]],
      intro: [['zuhre','Köprünün ötesindeki ışık limandan geliyor. Ama soğuk bir ışık bu, dokunduğunu donduruyor.'],
              ['toprak','Köprüde eski bir mercek buldum, ondan Işık kulesi yaptık. Işını aynı düşmanda tuttukça güçleniyor. Yolun buzuna da dikkat, orada hızla kayıyorlar.']],
      outro: [['kaptan','Karan bize yalvardı: Işığı söndürün, onu uyandırıyorsunuz, dedi. Dinlemedik…'],
              ['toprak','Kimi uyandırıyoruz?'],
              ['zuhre','Kalenin altında uyuyan şeyi. Karan kaçmadı, Toprak. Yıllardır tek başına onun kapısını tutuyor.']] }
  ],
  soon: ['Karan’ın Kalesi'],
  people: { zuhre: 'Zühre, son fenerci', toprak: 'Toprak', muhafiz: 'Kara Muhafız', kaptan: 'Donmuş Kaptan' },
  open: [['zuhre', 'Bir zamanlar bu adada her gece beş fener yanardı. Şimdi hepsi sönük.'],
         ['zuhre', 'Işık gidince ölüler uyandı, halk kaçtı. Geriye sen kaldın, komutan. İlk fenerden başlayalım.']]
};
if (typeof module !== 'undefined') module.exports = DATA;
