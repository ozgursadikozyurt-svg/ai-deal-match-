# Anahtar CRM — EK v3.50 · 7 Aralık 2026

## İstek
Portföylerde fotoğraf bölümüne ikinci bir sekme: **Dosyalar** (PDF, broşür, tapu, evrak…).

## Ne yapıldı
- Portföy detayındaki Fotoğraflar bölümü iki sekmeli: **Fotoğraflar | Dosyalar** (sekmede adet rozeti). Son seçilen sekme oturum boyunca hatırlanır.
- Dosyalar: PDF, Word, Excel, PowerPoint, görsel (HEIC dahil), DWG, ZIP, TXT. Dosya küçültülmez. **20 MB / dosya, 20 dosya / portföy.** Çoklu seçim, bilgisayarda sürükle-bırak.
- Tür (kategori): Tapu · Broşür / sunum · Plan / proje · Ruhsat / iskân · Sözleşme / yetki · Ekspertiz / rapor · Diğer evrak. Dosya adından tahmin edilir, satırdaki listeden değiştirilir. Liste türe göre sıralı.
- Ada dokun → PDF / görsel yeni sekmede açılır (diğerleri iner). İndir, Paylaş (telefon), Tümünü indir (.zip, adlar "Tapu - …" ön ekli). Sil iki dokunuş ("Emin misiniz?", 4 sn).
- Dosyalar portföy föyüne eklenmez. Plan kuralı fotoğrafla aynı (`belgePlanDenetle`).

## Teknik
| Parça | Dosya |
|---|---|
| Kurallar (tür, boyut, kategori, yol) | `src/lib/domain/belge.ts` |
| Depo: özel `belge` kovası (ilk yüklemede kendiliğinden açılır, 21 MB sınır) | `src/lib/depolama/supabase.ts` (`belgeYuklemeBaglantisi`, `belgeBaglantilar`, `belgeSil`) |
| API | `src/app/api/kayit/[id]/belgeler/route.ts` — GET / POST (künye + tek kullanımlık yükleme bağlantısı) / PATCH (kategori, ad) / DELETE |
| Tablo | `kayit_belge` — migration `20261207100000_v350_portfoy_belgeleri`; `OFIS_MODELLERI`'ne eklendi (ofis süzgeci) |
| Durum köprüsü | `src/lib/services/durum.ts` → kayıtlarda `belgeler` |
| Arayüz | `demo/belgeler.tsx`, `demo/belge.ts`, `demo/fotograflar.tsx` (sekmeler), CSS `demo/sayfa.html` |

Dosya baytları sunucudan geçmez (tarayıcı → Supabase, imzalı yükleme bağlantısı). Görüntüleme 1 saatlik imzalı bağlantıyla. Ortam değişkeni (isteğe bağlı): `BELGE_KOVA` (varsayılan `belge`).

## Testler
`tests/v350.test.ts` (5) + `tests/v350-db.test.ts` (1). Tam takım: **603 / 603 geçti** (`scripts/test-db.sh`). `tests/v310.test.ts` başlık metni yeni düzene göre güncellendi ("2/8 fotoğraf").

## YAYIN SIRASI — ÖNEMLİ
Yeni API `durum` sorgusu `kayit_belge` tablosunu okur. **Tablo canlı veritabanında açılmadan main'e gönderilirse uygulama açılmaz.**
1. Önce migration canlı veritabanına uygulanır (`kayit_belge` + `_anahtarcrm_migrasyon` satırı).
2. Sonra `v3.50-dosyalar` dalı main'e alınır → Cloudflare + Supabase fonksiyonu yayınlanır.

## Test (arayüzden)
1. Portföy aç → "Fotoğraflar | Dosyalar" → Dosyalar → "+ Dosya ekle" ile PDF + görsel.
2. "tapu" adlı PDF → tür Tapu. Türü değiştir, sayfayı yenile → kalır.
3. Ada dokun → PDF açılır. İndir / Paylaş / Tümünü indir (.zip).
4. Sil → "Emin misiniz?" → sil.
5. 20 MB üstü ya da .exe → neden eklenemediği yazar.

## Yayın durumu (7 Aralık 2026, 16:20)
- ✔ Migration canlı veritabanına uygulandı (`kayit_belge` var, `_anahtarcrm_migrasyon` satırı yazıldı).
- ✔ main'e alındı (commit `1d584d3`); Supabase fonksiyonu yüklendi, "Ayakta mı?" 401 ✔, uçtan uca anahtarcrm.com → Cloudflare → Supabase → veritabanı `{"ok":true,"vt":true}` ✔.
- `belge` depolama kovası ilk dosya yüklendiğinde kendiliğinden açılır.
