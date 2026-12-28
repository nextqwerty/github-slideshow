# Mısır patlat 3D

Tavuk yumurta bırakır, yumurta patlar, hayvanlar kaçar. Tarayıcıda, Android'de, iOS'ta ve Windows'ta çalışacak tek oyun kodu.

## Klasörler

| Yer | Ne var |
| --- | --- |
| `src/js/oyun.js` | Kurallar, tarlalar, kartlar, kayıt |
| `src/js/hayvanlar.js` | Hayvanların huyları ve hangi tarlada geldikleri |
| `src/js/ses.js` | Bütün sesler (hazır ses dosyası yok) |
| `src/js/sahne3b.js`, `cizim2b.js` | 3 boyutlu ve sade görüntü |
| `src/js/arayuz.js` | Dokunma, klavye, oyun kolu, menüler |
| `src/js/platform.js` | Telefon uygulamasına özel işler |
| `desktop/` | Windows penceresi |
| `tests/` | Otomatik testler |
| `docs/YOL_HARITASI.md` | Mağazalara çıkış planı ve sıradaki fikirler |

## Komutlar

Node.js 22 ya da üstü gerekir.

```
npm install
npm run build          # dist/ (tek sayfa) ve www/ (internetsiz uygulama)
npm test               # Playwright kurulu olmalı
npm run windows        # Windows sürümünü dene
npm run windows:paket  # kurulum dosyası üret (release/)
npm run android        # android/ projesini hazırlar, Android Studio gerekir
npm run ios            # ios/ projesini hazırlar, Mac ve Xcode gerekir
```

`dist/`, `www/`, `android/`, `ios/` ve `release/` üretilen klasörlerdir, depoya girmez. Android ya da iOS projesinde elle ayar yapılmaya başlandığında o klasör `.gitignore` dosyasından çıkarılmalı.
