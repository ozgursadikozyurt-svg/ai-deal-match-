# Anahtar CRM — EK v3.53 · 15 Aralık 2026

## İstekler
1. Anahtar AI kutusuna yazılan işlerde önemli kısımlar özet hâlinde portföyün notlar bölümüne aktarılsın.
2. Kutunun altındaki örnek düğmeleri (Soru sor, Portal ilan sayfası, WhatsApp sohbeti, Toplantı notu, Tek talep, Yeni kişi) kaldırılsın.
3. İlk ana sayfa yüklemesi neden yavaş, hızlandırılsın.

## 3. Açılış hızı — ölçüm ve sebep
15 Aralık 13:15 açılışının sunucu kayıtları: `kurulum` (0,4 sn) → `parca=diger` (1,3 sn) → kayıtlar `parca=kayit&atla=0,60,…,1920`: **33 istek, sırayla**, her biri ~0,2–0,7 sn + gidiş-dönüş. Açılış 10:15:00 → 10:15:15 (**~15 sn**). Ana sayfa tüm kayıtlar gelmeden açılmıyor.
60'lık parça, API'nin Cloudflare ücretsiz planında çalıştığı döneme göre ayarlanmıştı (v3.40). API artık Supabase fonksiyonunda; büyük parçayı rahat kaldırıyor.

Düzeltme:
- Sunucu (`src/lib/services/durum.ts`): ilk kayıt sayfası (`atla=0`) `toplam` sayısını da döndürür.
- Arayüz (`demo/canli.tsx`): `KAYIT_PARCA = 150`, `KAYIT_ESZAMANLI = 4`. İlk sayfadan toplam öğrenilir, kalan sayfalar 4'er paralel istenir; "diğer" parça, kayıtların ilk sayfası ve kişiler **aynı anda** başlar. Açılışta eklenen kayıt için son sayfa doluysa sırayla devam edilir; sayfa sınırında kayma olursa çift kayıt bir kez tutulur. Eski sunucu (toplam yoksa) sırayla okunur.
- Uygulama dosyası: `minifyWhitespace: true` → `uygulama.html` 2.675 KB → 2.141 KB (gzip 880 → 828 KB).
- Beklenen: ~1.960 kayıt için 13 sayfa / 4 paralel → açılış ~3 sn.

Yapılmayanlar (ileride): Türkiye mahalle listesi (364 KB, yalnızca Antalya dışı il seçilince gerekiyor) ve tam sürüm günlüğü (204 KB) hâlâ uygulama dosyasında. Ayrı dosyaya almak ~150 KB (gzip) daha kazandırır, ama konum çözümleyicinin eşzamansız olmasını gerektirir.

## 1. Anahtar AI → kaydın notlarına özet
- `src/lib/domain/ozet-notu.ts` → `ozetNotuOlustur`: kural tabanlı (yapay zekâ çağırmaz). Biçim:
  ```
  ✦ Anahtar AI · Emlak grubu
  8.500.000 TL · 450 m² · Kepez / Kuzeyyaka · Kişi: Ali Yılmaz 0532…
  • Tapu kat irtifaklı, iskan bu ay çıkıyor.
  • Tır girişi var, yükseklik 9 metre.
  Not: krediye uygun
  Kontrol: oda sayısı yok
  ```
  Önemli cümle: fiyat / pazarlık / ödeme / kira / tapu / iskân / ruhsat / tahliye / acil / randevu / teknik (yükseklik, tır, kVA…) / tutar / m² geçen cümleler (en fazla 5, tekrarsız). WhatsApp satır başı (tarih, ad), selam ve yalnız telefon satırları atılır. Kısa tek cümle (ör. "Ali bey fiyatı 80 bine düşürdü") olduğu gibi alınır. Yapay zekâ özet verdiyse eklenir. En fazla 2.000 karakter.
- `demo/ai-kutusu.tsx`: tek kayıt ("Portföyü / Talebi kaydet") ve toplu ekleme (`topluEkle(..., not)`) yeni kayda `notlar: [{ tur: "NOT", metin: özet }]` koyar → "Görüşmeler ve notlar"da görünür, sunucuya kayıtla birlikte gider (KayitNot).
- Metin zaten kayıtlı bir kayda aitse: **"Özeti notlara ekle"** (tek kartta ve çoklu listede "Zaten kayıtlı" satırlarda). Aynı özet ikinci kez yazılmaz.

## 2. Örnek düğmeleri
`ORNEKLER` ve "Örnek:" satırı kaldırıldı. (Veri girişi › Toplu'daki "Örnek toplantı notu" ve WhatsApp içe aktarmadaki örnek dosya düğmeleri yerinde.)

## Testler
`tests/v353.test.ts` (5) + `tests/v353-db.test.ts` (1). `tests/v39.test.ts` örnek düğmelerinin yokluğunu denetleyecek biçimde güncellendi. Tam takım 628 test: 627 geçti, 0 hata.

## Test (arayüzden)
1. Uygulamayı kapatıp açın → ana sayfa birkaç saniyede gelmeli.
2. Anahtar AI kutusuna bir ilan yapıştır › Gönder › Portföyü kaydet → kaydın "Görüşmeler ve notlar"ında "✦ Anahtar AI" notu.
3. Aynı metni yeniden yapıştır → "Özeti notlara ekle" → "zaten var".
4. Kutunun altında "Örnek:" düğmeleri yok.
