# Yol haritası

## Tasarım kuralları

1. **Her hayvanın tek bir huyu olur.** Pac-Man'in hayaletleri aynı kuralla yürür, yalnızca hedefleri farklıdır; kişilikleri buradan gelir ([Pac-Man Dossier](https://www.gamedeveloper.com/design/the-pac-man-dossier)).
2. **Tehlike önce haber verir.** Tilki "!" der, baykuş ve tavşan ineceği kareyi, köstebek çıkacağı yeri gösterir.
3. **Oyuncunun kazandığı elinden alınmaz.** Kartlar can gidince kaybolmaz, tavuklar ve altınlar oyun bitse de kalır.
4. **Reklam ve gerçek para yok.** Bu değişecekse önce burada konuşulmalı.

## Hayvanlar

| Tarla | Yeni gelen | Huyu |
| --- | --- | --- |
| 1 | Karga | Balyanın üstünden uçar |
| 2 | Fare | Yumurtanın yolunu sezer, kaçar |
| 3 | Tilki | Uyarır, sonra düz fırlar |
| 6 | Kirpi | Top olur, iki yumurta ister |
| 8 | Köstebek | Toprağa girer, başka yerden çıkar |
| 11 | Tavşan | Kayanın üstünden zıplar |
| 16 | Baykuş | İşaretlediği kareye süzülür |
| 18 | Kokarca | Bulutu yavaşlatır |

## Uygulamaya giden yol

**1. Telefonda dene (şimdi).** Zorluk, ses düzeyi ve akıcılık gerçek telefonda ayarlanmalı.

**2. Android.** Android Studio ile derle, 3-4 telefonda dene. 13 Kasım 2023'ten sonra açılan kişisel geliştirici hesaplarında, yayından önce en az 12 kişiyle aralıksız 14 günlük kapalı test isteniyor ([Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)). Test ekibini erkenden toplamak gerekir.

**3. Windows.** `npm run windows:paket` kurulum dosyası üretir. İmzasız dosyada Windows uyarı gösterir; imza ya da mağaza (Microsoft Store, itch.io, Steam) kararı gerekir.

**4. iOS.** Mac, Xcode ve ücretli Apple geliştirici hesabı gerekir. Apple, web sayfası gibi duran uygulamaları 4.2 kuralıyla geri çevirebiliyor ([örnek](https://developer.apple.com/forums/thread/704430)). Bu yüzden oyun internetsiz çalışıyor ve titreşimi, geri tuşunu, kayıt yedeğini telefonun kendi özellikleriyle yapıyor. Bu, onayı garanti etmez. Game Center eklemek şansı artırabilir.

Mağaza öncesi gerekenler: son ad ve uygulama kimliği (`com.misirpatlat.oyun` geçici, yayından sonra değişmez), gizlilik metni, ekran görüntüleri, yaş derecelendirmesi.

## Durum

| Parça | Durum |
| --- | --- |
| Tarayıcı | Çalışıyor, testli |
| Masaüstü penceresi | Linux'ta internetsiz açılıp denendi, Windows'ta denenmedi |
| Android ve iOS projesi | Oluşturuluyor, derlenmedi |

## Sıradaki fikirler

1. **Kurtarma tarlaları:** kafesteki civcivleri patlatmadan kurtar.
2. **Günün tarlası:** herkese aynı tarla, günde bir kez. Kaçırana ceza yok.
3. **Hayvan defteri:** tanıdığın hayvanlar, kaç kez kovduğun, küçük görevler.
4. **İki kişilik oyun:** Windows'ta klavye ve oyun koluyla aynı ekranda başlamak en kolayı.
5. **Müzik:** bölüme göre değişen kısa ezgiler, ayrı kapatma düğmesiyle.
