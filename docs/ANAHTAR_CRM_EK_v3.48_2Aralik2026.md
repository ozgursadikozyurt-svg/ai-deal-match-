# Anahtar CRM — EK v3.48 · 2 Aralık 2026

## Ne değişti
Talep / portföy detayında **"Kim görür?"** düğmesi: **👥 Ofise açık** (varsayılan) ↔ **🔒 Yalnız ben**.
- Yeni kayıtlar her zaman ofise açık başlar (veritabanı varsayılanı değişmedi: Kayit.gorunurluk = OFIS).
- "Yalnız ben": ofisteki diğer danışmanlar kaydı ve eşleşmelerini görmez. Kaydı giren ve ofis yöneticisi görür. (Süzgeç: `src/lib/kiracilik.ts › gorunurlukSuzgeci`, değişmedi.)
- Sunucu koruması (`src/lib/services/durum.ts`): danışman / asistan, başkasının kaydının görünürlüğünü değiştiremez.
- Doğrulama: `gorunurluk` alanı `src/lib/validation/kayit.ts` içinde (OFIS | OZEL, isteğe bağlı).
- Kişiler (rehber) daha önce olduğu gibi varsayılan olarak yalnızca ekleyene özeldir; bu sürümde değişmedi.

## Test
1. Bir talep / portföy aç → "Kim görür?" satırı: "👥 Ofise açık". Düğmeye dokun → "🔒 Yalnız ben". Tekrar dokun → ofise açılır.
2. Canlıda: ikinci danışman hesabıyla "Yalnız ben" kayıt görünmemeli; yönetici hesabında görünmeli.
Otomatik: tests/v348.test.ts (3 test).

## Notlar
- Önceki v3.20 belgelerindeki "talepler özel" ifadesi gerçek davranışla uyumsuzdu; artık düğmeyle isteyen özel yapabilir, varsayılan ofise açık.
- Polaris'e bırakılanlar: PNL Excel benzeri tablo, tam ekran, sabit sütunlar, yazı boyutu, grafikler, "AI ile PNL yorumla", Kişiler'de "Bu hafta arayacağın 10 kişi / Karıştır", "Taşıma dosyasından geri yükle".
