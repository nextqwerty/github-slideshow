# Son Fener

Dikey telefon ekranı için 3D fantastik kule savunma oyunu. Derleme gerekmez; bir web sunucusundan `index.html` açılır (`npx serve son-fener`).

- `data.js`: bölümler, dalgalar, kuleler, güç kartları, hikâye metinleri ve bütün denge sayıları
- `engine.js`: oyun kuralları (ekrandan bağımsız)
- `varlik.js`, `sahne.js`, `efekt.js`, `harita.js`: model yükleme, savaş sahnesi, efektler, fetih haritası
- `kapak.js`: açılış ekranının canlı sahnesi. `kapak/`: yüklenirken görünen iki resmi; sahne değişince `node arac/kapak.js` ile yeniden üretilir
- `diyar.js`: palmiye, piramit, batık, yanardağ gibi bölgeye özgü modeller; su ve haritadaki canlı deniz
- `doga.js`: kule kuruldukça canlanan doğa: ağaçlar, çiçekler, hayvanlar. Çizim buradadır; canlanma payı, ödül ve kurtların kuralı `engine.js` içindedir
- `ses.js`: müzik katmanları ve sesler. `ses/`: kayıtlar
- `kayit.js`: kayıt, ayarlar, günlük görevler, başarılar, yedek kodu
- `arac/muzik.py`: bestelerin kendisi. Gerçek çalgı kayıtlarından `ses/` dosyalarını üretir
- `main.js`: ekranlar, kamera, dokunma, kayıt
- `test/karsi.mjs`: gelgit, kum fırtınası, mantar tozu, yanardağ, ışıklı zemin, yeni düşmanlar ve deniz sırlarının kaydını denetler
- `test/hayat.mjs`: canlanma, kurtlar, nişanlar ve günün nöbetini denetler. Yapılacaklar listesi `YOL-HARITASI.md` dosyasında
- `test/yeni.mjs`: zorluk, sonsuz nöbet, kayıt, görev ve yedek kurallarını denetler. `test/sonsuz.js`: sonsuz nöbette dayanma süresini ölçer
- `test/denge.js`: farklı oyuncu tiplerini canlandırıp dengeyi ölçer (`node test/denge.js`)
- `test/hareket.js`: kahramanın ve askerlerin boş durmadığını denetler
- `test/bolgeler.js`: çamur, tünel, kor, rüzgâr ve yeni düşmanların kurallarını, hikâye metinlerinin tamlığını denetler
- `test/kurallar.js`: özel düşman, birleşim, kapı, etki, kahraman gücü ve gece kurallarını denetler
- `arac/`: modelleri küçülten ve `lib/three.js` paketini üreten betikler

## Kullanılan hazır parçalar

- Çalgı kayıtları: VSCO 2 Community Edition, Versilian Studios (github.com/sgossner/VSCO-2-CE), CC0. Besteler bu oyun için yazıldı
- 3D modeller ve animasyonlar: KayKit Adventurers, Skeletons ve Medieval Hexagon, Kay Lousberg (www.kaylousberg.com), CC0
- Çizim kütüphanesi: Three.js 0.170, MIT

Telefon ve bilgisayar uygulaması: `../son-fener-uygulama`

Logo harfleri Almendra Bold yazı tipinden çizildi (SIL Open Font License).
