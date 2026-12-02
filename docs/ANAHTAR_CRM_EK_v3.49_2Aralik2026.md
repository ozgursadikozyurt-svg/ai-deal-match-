# Anahtar CRM — EK v3.49 · 2 Aralık 2026

## Sorun
Kişiler › Filtrele › Rol çiplerinde "Yatırımcı 32" görünüyordu; Polaris'te daha fazlaydı. Sebep **silinmiş kişi değil**, eksik yükleme:
- v3.41'den beri açılışta yalnızca bir talebe / portföye bağlı kişiler yüklenir (`ilgili=1`, 250'lik parçalar — Cloudflare ücretsiz plan işlemci sınırı). Rehberin kalanı "Devam et" / "Hepsini yükle" ile gelir (`demo/kisi-parca.ts`).
- Rol çipi sayıları `d.kisiler` üzerinden, yani **yalnızca yüklü kişilerden** hesaplanıyordu (`demo/kisiler.tsx`). Arama kutusu için rehberin tamamını yükleyen kural vardı; rol süzgeci için yoktu.

## Düzeltmeler
1. **Rol / uzmanlık süzgeci kullanılınca rehberin tamamı kendiliğinden yüklenir** (aramada olduğu gibi).
2. Rol çiplerinin altında, rehber tam değilken: "Sayılar **yüklü N / M kişiye** göre" + "Hepsini yükle" bağlantısı (`#rol-sayi-uyari`).
3. **Kişiler › Seç › "Rol ekle / kaldır"**: seçilen kişilere topluca rol eklenir; "Rolü kaldır" kutusu işaretliyken aynı çipler rolü kaldırır. Diğer roller korunur. (`#toplu-rol`)
4. **Notion eşlemesi düzeltildi:** `"YATIRIMCI++"` → `YATIRIMCI_VIP` (Yatırımcı ++). Önce düz `YATIRIMCI`'ye düşüyordu; Notion'dan aktarılan kişilerde ++ ayrımı bu yüzden kaybolmuştu. Google etiketlerinde ayrım zaten doğruydu (`yatırımcı ++ | vip → YATIRIMCI_VIP`).

## Yatırımcı rolleri — kaynak farkı
| Kaynak | "Yatırımcı" | "Yatırımcı ++" |
|---|---|---|
| Google rehber etiketi | `YATIRIMCI` | `YATIRIMCI_VIP` ✔ |
| Notion içe aktarma (v3.48'e kadar) | `YATIRIMCI` | `YATIRIMCI` ✗ (düzeltildi) |
| Elle / toplu giriş | seçilen rol | seçilen rol |

Google eşitlemesi rolleri **yalnızca ekler**, hiç silmez — elle konan ++ işareti eşitlemede kaybolmaz.

## Test (arayüzden)
1. Kişiler › Filtrele › Rol › Yatırımcı → rehber tam değilse yüklenmeye başlar, sayı artar; uyarı satırı yüklenme bitince kaybolur.
2. Kişiler › Seç › listedekileri seç › "Rol ekle / kaldır" › "Yatırımcı ++" → "N kişide Yatırımcı ++ rolü eklendi".
3. Aynı panelde "Rolü kaldır" işaretleyip çipe bas → rol geri alınır.

Otomatik: tests/v349.test.ts (4 test).

## Açık iş
Polaris'teki yatırımcı listesini baz alıp Anahtar'daki kişilere ++ işlemek için canlı veritabanı erişimi (Supabase bağlantısının yeniden girişi) gerekiyor; bağlantı açılınca telefon eşleştirmesiyle toplu işlenebilir.
