# Anahtar CRM — EK v3.52 · 11 Aralık 2026

## Sorun
WhatsApp içe aktarma › "Kontrol gerekenleri yapay zekâyla yeniden oku (102 mesaj)":
`Sağlayıcı 503 döndürdü: … "This model is currently experiencing high demand" … UNAVAILABLE`
Kayıtlar: 11 Aralık 13:25–13:27 arası 4 deneme, hepsi `POST /api/ai/json` → 502 (ilk pakette). Model: `gemini-3.5-flash-lite` (Ayarlar › Yapay zekâ).

**Sebep:** hata Google tarafında; model o anda aşırı yoğundu (geçici). Bizdeki eksik: yeniden deneme yoktu, tek bir paket 503 alınca tüm iş duruyordu.
**Yan hata:** iş yarıda kalınca işlenmemiş mesajların kural okuması listeden siliniyordu. Sonraki denemede o mesajlar artık "kontrol gerekli" sayılmadığı için bir daha gönderilmiyordu (veri kaybı).

## Düzeltmeler
1. **Sunucu** `src/lib/ai/saglayici.ts` → `aiJsonIsteDayanikli`: geçici hatada (503/500/502/504, zaman aşımı, 429) aynı modeli 2,5 sn sonra bir kez daha dener. Gemini'de ardından yedek modeller: `gemini-3.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.5-flash` (Google'da yoğunluk ve kota model başına). Hesapta olmayan yedek model (404) atlanır. 401/403, ayar ve JSON hataları denenmez. Toplam süre ≤110 sn. Kullanan rotalar: `/api/ai/json`, `/api/ai/yorumla` (≤60 sn), `/api/polaris/ai`. `/api/ai/dene` (bağlantı denemesi) bilerek ham bırakıldı.
2. **İçe aktarma** `demo/ice-aktarma.tsx`: her paket geçici hatada 15 sn, sonra 40 sn bekleyip yeniden denenir; beklerken ekranda geri sayım yazısı. Kural adayları artık paket paket değişir (toptan silinmez). İş durursa düğmeye yeniden basınca yalnızca kalan mesajlar gider.
3. Ayarlar ve veritabanı değişmedi, migration yok.

## Testler
`tests/v352.test.ts` (6). Tam takım 622 test: 621 geçti, 0 hata.

## Yayın durumu
Dal: `v3.52-ai-yeniden-dene` (main'e alınması onay bekliyor). Migration yok; main'e alınınca Cloudflare ve Supabase fonksiyonu kendiliğinden yayınlanır.

## Test (arayüzden)
İçe aktarma › "Kontrol gerekenleri yapay zekâyla yeniden oku": paketler ilerlemeli. Google yoğunsa "Yapay zekâ şu an yoğun — 15 sn sonra yeniden deneniyor (paket 3/11)" yazar. Yine durursa birkaç dakika sonra aynı düğmeye basın; sayı kalan mesajları gösterir.
