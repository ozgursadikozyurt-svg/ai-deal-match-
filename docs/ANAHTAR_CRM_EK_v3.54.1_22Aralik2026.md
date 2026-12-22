# Anahtar CRM — EK v3.54.1 · 22 Aralık 2026

## Sorun
Özgür (Android, ana ekrana eklenmiş uygulama): 🎤'ya basınca "mikrofon izni verin" uyarısı; Chrome ve site izinleri açılsa da çalışmadı.

## Sebep
`public/_headers` (v3.46'dan beri): `Permissions-Policy: geolocation=(), microphone=(), payment=()`. `microphone=()` mikrofonu sitenin tüm sayfalarında kapatır; tarayıcı izin sormadan `not-allowed` döner. v3.54'te sesle doldur eklenirken bu başlık gözden kaçtı (arama `public/` klasörünü kapsamıyordu). Masaüstünde de aynı hata vardı.

## Düzeltme
- `public/_headers`: `microphone=(self)` — yalnızca kendi kökenimiz; başka sitelerin çerçevesine kapalı kalır (X-Frame-Options: DENY zaten var).
- `demo/ses.tsx › sesHataMesaji(kod, ua)`: Android'de Chrome uygulama izni + site izni adımları; `service-not-allowed` için Google uygulamasının mikrofon izni; iPhone'da Safari ayarı. Kurulu uygulamada adres çubuğu olmadığından "kilit simgesi" yalnız masaüstünde söylenir.
- Sürüm 3.54.1 (yama); `tests/v350–v353` sürüm denetimleri `parseFloat(SURUM)` yapıldı (`Number("3.54.1")` NaN).

## Testler
`tests/v354.test.ts` +1 (başlık denetimi) ve hata mesajı denetimleri. Tam takım 649 test: 648 geçti, 0 hata (1 atlandı).

## Test (telefondan)
Uygulamayı tamamen kapatıp açın (gerekirse bir kez aşağı çekip yenileyin) › Anahtar AI › 🎤 › izin sorarsa "Uygulamayı kullanırken" › konuşun.
