# Anahtar CRM — EK v3.51 · 8 Aralık 2026

## 1. Hata: "Dosya yüklenemedi" (v3.50)
Kayıtlarda (8 Aralık 07:10–07:12) her yükleme denemesi aynı yolu izledi: `POST /api/kayit/PBW5ZP23/belgeler` → 502; içeride `POST /storage/v1/object/upload/sign/belge/…` → **400**.
Sebep: Supabase'de **`belge` kovası yoktu**. Kod, kova yokken gelen yanıtı ancak metninde "bucket" geçerse tanıyordu; Supabase farklı metin döndürdüğü için kova hiç açılmadı.
Düzeltme:
- Kova canlıda açıldı: `belge` · herkese kapalı · 21 MB (8 Aralık 2026).
- `src/lib/depolama/supabase.ts` → `kovaYokMu`: imzalamada 400 / 404 gelirse kova açmayı **bir kez** dener, sonra yeniden imzalar (metne bakmaz).

## 2. Yeni: "+ Bağlantı ekle" (Drive, Dropbox, WeTransfer…)
- Dosyalar sekmesinde dosyaların yanında bağlantı: Google Drive, Dropbox, OneDrive, WeTransfer, YouTube, iCloud, Yandex Disk, MEGA, sanal tur (Matterport / Kuula), harita, Canva — servis tanınır, simgesiyle gösterilir. Diğer siteler alan adıyla.
- Ad isteğe bağlı (verilmezse "Google Drive bağlantısı"). Tür (Tapu, Broşür…) addan / adresten tahmin edilir, değiştirilebilir.
- Satır: ada dokun → yeni sekmede açılır · Kopyala · Paylaş (telefon) · Sil (iki dokunuş). "Tümünü indir" zip'ine `Bağlantılar.txt`.
- Sınır: 20 bağlantı / portföy (dosyaların 20'sinden ayrı). Plan sınırı yok (depo kullanmaz).
- Güvenlik: yalnızca http / https; `javascript:` vb. reddedilir. Bağlantılar `rel="noopener noreferrer"` ile açılır.

### Teknik
Migration YOK. Aynı tablo `kayit_belge`: `icerikTuru = "text/x-baglanti"`, `depoYolu = adres`, `boyut = 0`. API: `POST /api/kayit/:id/belgeler { baglanti, ad?, kategori? }`. GET / durum bağlantıda `url` döner; silmede depoya gidilmez.
Dosyalar: `src/lib/domain/belge.ts` (baglantiDuzelt, baglantiServisi, baglantiKategori…), `src/app/api/kayit/[id]/belgeler/route.ts`, `src/lib/services/durum.ts`, `demo/belge.ts` (baglantiEkle), `demo/belgeler.tsx`, `demo/sayfa.html`.

## Testler
`tests/v351.test.ts` (4) + `tests/v351-db.test.ts` (1). Tam takım 616 test: 615 geçti, 0 hata.

## Test (arayüzden)
1. Portföy › Dosyalar › "+ Dosya ekle" › PDF → hata vermeden listede.
2. "+ Bağlantı ekle" › Drive klasör bağlantısı › Ekle → 🟢 "Google Drive bağlantısı"; adına dokun → Drive açılır.
3. Türünü "Tapu" yap, sayfayı yenile → kalır. Kopyala → panoda.
