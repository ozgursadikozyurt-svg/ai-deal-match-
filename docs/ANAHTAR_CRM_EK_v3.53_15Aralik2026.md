# Anahtar CRM — EK v3.53 · 15 Aralık 2026

## İstekler
1. Anahtar AI kutusuna yazılan işlerde önemli kısımlar özet hâlinde aktarılsın → Açıklama'ya ("Görüşmeler ve notlar"a değil); kişi adı / telefonu kişi kartına girip kayda bağlansın.
1b. Formdaki Kaynak / İlk kaynak / Kampanya / İlan sahibi / Havuz ne işe yarıyor, gizlenebilir mi?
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

## 1. Anahtar AI → kaydın Açıklama'sına özet + kişi kartı
(İlk taslakta özet "Görüşmeler ve notlar"a gidiyordu; Özgür'ün isteğiyle Açıklama'ya taşındı.)
- `src/lib/domain/ozet-notu.ts` → `aciklamaOzeti`: kural tabanlı (yapay zekâ çağırmaz). Yalnızca ilanın kendi bilgileri:
  ```
  • Kepez Kuzeyyakada 450 m2 depo satılık, fiyat 8.500.000 TL pazarlık payı var.
  • Tapu kat irtifaklı, iskan bu ay çıkıyor.
  • Tır girişi var, yükseklik 9 metre.
  Not: krediye uygun
  ```
  Önemli cümle: fiyat / pazarlık / ödeme / kira / tapu / iskân / ruhsat / tahliye / acil / randevu / teknik (yükseklik, tır, kVA…) / tutar / m² geçen cümleler (en fazla 5, tekrarsız). WhatsApp satır başı, selam, yalnız telefon satırları atılır. Kısa tek cümle olduğu gibi alınır. Yapay zekâ özeti varsa başa eklenir. Başlık, künye (fiyat / m² / konum zaten kendi alanlarında) ve kişi bilgisi YOK.
- `aciklamayaBirlestir`: varsa eski açıklamanın altına eklenir; aynı özet zaten varsa dokunulmaz; en fazla 2.000 karakter (formdaki sınır).
- `demo/ai-kutusu.tsx`: tek kayıt ve toplu eklemede `veri.aciklama` doldurulur; "Görüşmeler ve notlar"a bir şey yazılmaz.
- Kişi: metindeki ad / telefon kişi kartına girer (`kisiEkle`; telefon kayıtlıysa mevcut kişi kullanılır, rol eklenir) ve kayda kişi olarak bağlanır (tek kayıtta ve toplu eklemede; bu davranış önceden de vardı, test eklendi). Kart altında hangi kişinin bağlanacağı yazar.
- Metin zaten kayıtlı bir kayda aitse **"Açıklamaya ekle"** (tek kartta ve çoklu listede): özeti o kaydın açıklamasına ekler, kişi bağlı değilse kişi kartına girip bağlar.

## 1b. Formda "Kaynak ayrıntıları" (kapalı)
İlk kaynak, Kampanya / liste, İlan sahibi ve Havuz alanları kapalı `<details id="kaynak-ayrinti">` içine alındı; başlıkta seçili değerler yazar. "Kaynak" seçimi (Emlak grubu / Sahibinden / Portal / Kendi portföyüm) açıkta kalır: ilan sahibi + havuz + kanal onunla birlikte ayarlanır (`src/lib/domain/kaynak.ts`). Veri silinmedi; eşleştirme (havuz katmanı), yetki belgesi bölümü (yalnız Kendi portföyüm) ve ilk kaynak raporları aynen çalışır.

## 1c. Detayda Kimin · Görür · Kaynak tek satırda
Özgür: "Kimin?" ve "Kim görür?" düğmeleri ekranda çok yer kaplıyor; Kaynak ile Kimin tek çatıda mı toplanmalı?
Karar: ikisi farklı bilgi (Kaynak = ilan nereden geldi; Kimin = kayıt benim mi, ofisimin mi, başkasının mı), ama detayda **tek satırda** durur ve çelişmez:
- `demo/sahiplik.tsx` → `KayitSahiplikSatiri`: üç küçük çip — **Kimin** (açılır: Otomatik / ★ Benim / ◆ Ofisim / Başkası; otomatikse küçük "telefondan tanındı"), **Görür** (tek dokunuş: 👥 Ofise açık ↔ 🔒 Yalnız ben; açıklama üstüne gelince), **Kaynak** (açılır: Emlak grubu / Sahibinden / Portal / Kendi portföyüm → `kaynakUygula`, havuz + ilan sahibi + kanal birlikte).
- Portföyde Kimin "Benim / Ofisim" seçilince Kaynak "Kendi portföyüm" olur (havuz KENDI_PORTFOY). Ters yön otomatik değil (portal ilanı kendi ilanınız da olabilir).
- Formda Kaynak açıkta, İlk kaynak / Kampanya / İlan sahibi / Havuz kapalı "Kaynak ayrıntıları"nda (1b).
- `tests/v322.test.ts` açılır seçiciye göre güncellendi; `tests/v348.test.ts` değişmeden geçiyor.

## 2. Örnek düğmeleri
`ORNEKLER` ve "Örnek:" satırı kaldırıldı. (Veri girişi › Toplu'daki "Örnek toplantı notu" ve WhatsApp içe aktarmadaki örnek dosya düğmeleri yerinde.)

## Testler
`tests/v353.test.ts` (7) + `tests/v353-db.test.ts` (1). `tests/v39.test.ts` örnek düğmelerinin yokluğunu denetleyecek biçimde güncellendi. Tam takım 630 test: 629 geçti, 0 hata.

## Test (arayüzden)
1. Uygulamayı kapatıp açın → ana sayfa birkaç saniyede gelmeli.
2. Anahtar AI kutusuna adı / telefonu olan bir ilan yapıştır › Gönder › Portföyü kaydet → Açıklama'da ilanın önemli cümleleri, Kişiler'de o kişi; "Görüşmeler ve notlar" boş.
3. Aynı metni yeniden yapıştır → "Açıklamaya ekle" → "zaten var".
3b. Bir portföyü düzenle → Kaynak açıkta, altında kapalı "Kaynak ayrıntıları".
3c. Portföy detayı → başlık altında tek satır Kimin · Görür · Kaynak; Emlak grubu kaynaklı portföyde Kimin = ★ Benim → Kaynak "Kendi portföyüm".
4. Kutunun altında "Örnek:" düğmeleri yok.
