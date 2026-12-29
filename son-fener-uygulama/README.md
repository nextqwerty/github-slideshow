# Son Fener uygulaması (Android, iPhone, Windows)

Oyunun kendisi `../son-fener` klasöründedir. Bu klasör onu uygulamaya sarar, oyunu değiştirince uygulama da kendiliğinden yenilenir.

## Uygulamayı almak
GitHub'da **Actions > Son Fener uygulama > en üstteki çalışma > Artifacts**:
- **Android-deneme-APK**: telefona indirip kurulur, hemen denenir. İmzası sabittir (`android/app/deneme.keystore`), yeni sürüm eskisinin üstüne kurulur ve ilerleme silinmez. Mağaza sürümünden ayrı bir uygulama sayılır.
- **Windows**: zip'i aç, `Son Fener.exe`'ye çift tıkla. İmzasız olduğu için Windows ilk açılışta uyarır: Ek bilgi > Yine de çalıştır.
- **Android-magaza-AAB**: Google Play'e yüklenen dosya (önce imza gerekir, aşağıda).

## Mağazaya çıkış
| | Hesap | Dikkat |
|---|---|---|
| Google Play | 25 $ bir kez | Yeni kişisel hesapta 12 kişiyle 14 gün kapalı deneme şart |
| App Store | yılda 99 $ | Mac'te Xcode 26 ya da imzalı bulut derlemesi gerekir |
| Microsoft Store | bireysel hesap ücretsiz | MSIX paketini mağaza imzalar |
| Steam | oyun başına 100 $ | Yakında sayfası en az iki hafta yayında kalmalı |

İlk yayından önce `com.sonfener.oyun` kimliğine karar ver: yayından sonra değişmez.

**Android imzası:** `keytool -genkeypair -v -keystore sonfener.jks -alias sonfener -keyalg RSA -keysize 4096 -validity 10000` ile anahtar üret ve güvenli bir yerde yedekle, depoya koyma. GitHub'da Settings > Secrets > Actions altına `SONFENER_ANAHTAR_B64` (`base64 -w0 sonfener.jks`), `SONFENER_ANAHTAR_SIFRE`, `SONFENER_ANAHTAR_AD` ekle. Sonraki derlemenin AAB'si imzalı çıkar.

**iPhone:** `npm run telefon`, sonra `npx cap open ios`. Xcode'da Signing bölümünden kendi takımını seç, Product > Archive.

## Klasör
- `hazirla.mjs` oyunu `www/` içine kopyalar, yazı tipini yanına koyar. `npm run telefon` bunu Android ve iPhone'a da aktarır.
- `electron/`, `paketle.mjs` Windows penceresi ve paketi. `dene.mjs` programın gerçekten açıldığını denetler.
- `kaynak/` simge. `simgeler.py` onu bütün boyutlara dağıtır.
- `magaza/` mağaza metinleri, gizlilik metni, ekran görüntüleri.

Node 24 gerekir. Yeni sürümde `versionCode` (android/app/build.gradle) ve `CURRENT_PROJECT_VERSION` (Xcode) birer artar.
