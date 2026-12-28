# Son Fener

Dikey telefon ekranı için 3D fantastik kule savunma oyunu. Derleme gerekmez; bir web sunucusundan `index.html` açılır (`npx serve son-fener`).

- `data.js`: bölümler, dalgalar, kuleler, güç kartları, hikâye metinleri ve bütün denge sayıları
- `engine.js`: oyun kuralları (ekrandan bağımsız)
- `varlik.js`, `sahne.js`, `efekt.js`, `harita.js`: model yükleme, savaş sahnesi, efektler, fetih haritası
- `ses.js`: sentezlenen ses ve müzik
- `main.js`: ekranlar, kamera, dokunma, kayıt
- `test/denge.js`: farklı oyuncu tiplerini canlandırıp dengeyi ölçer (`node test/denge.js`)
- `test/hareket.js`: kahramanın ve askerlerin boş durmadığını denetler
- `test/kurallar.js`: özel düşman, birleşim, kapı, etki, kahraman gücü ve gece kurallarını denetler
- `arac/`: modelleri küçülten ve `lib/three.js` paketini üreten betikler

## Kullanılan hazır parçalar

- 3D modeller ve animasyonlar: KayKit Adventurers, Skeletons ve Medieval Hexagon, Kay Lousberg (www.kaylousberg.com), CC0
- Çizim kütüphanesi: Three.js 0.170, MIT
