# Anahtar CRM — EK v3.54 · 20 Aralık 2026

## İstek
Özgür (20 Aralık 2026), ACC HOMES paneli incelemesinden çıkan öneri listesinden (`ANAHTAR_CRM_OZELLIK_ONERILERI_ACC_v1_20Aralik2026.md`) şu maddeler:
1. Kartlarda eşleşme sayısı + "Eşleşme yok" süzgeci
2. 🎤 Sesle doldur
3. Otomatik taslak
16. Yetki bitiş tarihi uyarısı
18. Google yorumu — **yalnızca hatırlatma**

Kural (23 Eki 2026, değişmedi): sistem kendiliğinden görev açmaz. Bu sürümdeki uyarıların hiçbiri görev oluşturmaz.

## 1. Kartta eşleşme sayısı
- `demo/ortak.tsx` → `eslesmeSayilariHesapla(es, notlar)`: talep → kaç ayrı portföy, portföy → kaç ayrı talep. Sayılan: `uygunluk !== "UYGUN_DEGIL"` ve koparılmamış (`eslesmeNotlari[..].durum !== "REDDEDILDI"`). `useEslesmeSayilari()` sonucu modül belleğinde tutar (eşleşme listesi ve notlar aynıysa yeniden hesaplanmaz; yüzlerce kart aynı haritayı okur).
- `demo/hatirlatma.tsx` → `EslesmeSayiPill`: "🔗 3 uygun portföy" (yeşil) / "🔗 4 uygun talep" / "⚠ Eşleşme yok" (nötr). Yalnızca aktif kartlarda.
- `demo/app.tsx › Liste`: "🔗 Eşleşmesi olan" ve "⚠ Eşleşme yok (n)" süzgeç çipleri (`liste.<tip>.es`, ekran sökülse de korunur). "Süzgeci temizle" bunu da sıfırlar.

## 2. Sesle doldur
- `demo/ses.tsx` → `SesDugmesi`: Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), `lang = "tr-TR"`, `continuous`, `interimResults`. Kesinleşen her cümle `sesEkle` ile metnin sonuna eklenir; ara sonuç düğmenin yanında soluk yazılır. Destek yoksa düğme çizilmez. Hata kodları Türkçe mesaja çevrilir (izin yok, ses yok, mikrofon yok, ağ).
- Yerleri: Anahtar AI kutusu (Gönder'in yanında 🎤) ve portföy / talep formunun Açıklama etiketi. Açıklama 2.000 karakterde kesilir.
- Maliyet: yok (tarayıcının kendi tanıması; Gemini kotası harcanmaz). Chrome tanımayı Google sunucusunda yapar; iPhone Safari cihazda.

## 3. Otomatik taslak
- `demo/taslak.ts`: `localStorage` anahtarları `anahtar-crm-taslak:form:<TIP>:<id|yeni>` ve `anahtar-crm-taslak:metin:<ana|veri>`. 7 günden eskisi okunmaz ve silinir. `useOtoTaslak` 500 ms gecikmeyle yazar; ekrandan hızlı çıkılırsa bekleyen yazımı hemen yapar; `sil()` taslağı siler ve o ekranda yazımı durdurur.
- `demo/form.tsx › KayitFormu`: yalnızca elle açılan yeni / düzenleme formunda (AI kutusu ya da içe aktarmadan `taslak` / `adayId` ile gelen formda değil). Forma dokunulup değişince yazılır. Açılışta taslak varsa üstte "📝 Kaydedilmemiş taslağınız var (bugün 14:32) — Geri yükle / Sil". Düzenleme taslağı kaydın açılıştaki izini (`iz(veri)`, FNV-1a) taşır; kayıt o arada değiştiyse taslak önerilmez ve silinir. Kaydedince silinir.
- `demo/ai-kutusu.tsx`: metin değiştikçe saklanır, kutu boşalınca silinir; açılışta kutu boşsa saklanan metin gelir.

## 16. Yetki belgesi uyarısı
- `src/lib/domain/hatirlatma.ts`: `YETKI_UYARI_GUN = 15`, `YETKI_GECMIS_GUN = 30`. `yetkiKalanGun` yerel takvim günüyle sayar. `yetkiUyarilari(kayitlar, simdi, kapali)` aktif portföyleri en acil önce döndürür; kapatma anahtarı `<id>@<bitiş günü>` olduğundan yeni bitiş tarihi yazılınca uyarı yeniden çalışır.
- Ana Sayfa (Dikkat şeridinin altında): "▤ Yetki belgesi (n)" kartı, ilk 3 + "Tümü". Her satırda başlık (detaya gider), rozet ("Yetki 12 gün" / "Yetki 3 gün önce bitti"), tarih, "Tamam".
- Portföy kartında aynı rozet.
- Not: `src/lib/domain/gorev.ts › sanalGorevler` içindeki YETKI kuralı kullanılmıyor (görev açma kuralı gereği); dokunulmadı.

## 18. Google yorumu hatırlatması
- `yorumBekleyenler(islemler, simdi, kapali)`: işlem tarihi bugün ile 30 gün öncesi arasında, kapatılmamış; en yeni önce.
- `demo/islemler.tsx`: yeni işlem kaydedilince bildirim "İşlem eklendi — müşteriden Google yorumu istemeyi unutmayın ⭐". Form kapalıyken ekranın üstünde "⭐ Google yorumu" kartı: işlem başlığı, tarih, alıcı / kiracı tarafın adı ve telefonu (yoksa ilk taraf). "İstedim ✓" / "Gerek yok" o işlemi kapatır. Mesaj göndermez, bağlantı / şablon yok (istek: yalnızca hatırlatma).

## Saklama
Yetki "Tamam", yorum "İstedim / Gerek yok" ve taslaklar yalnızca o tarayıcıda (`anahtar-crm-yetki-tamam`, `anahtar-crm-yorum-hatirlatma`, `anahtar-crm-taslak:*`). Telefon ve bilgisayar ayrı hatırlar. Sunucu ve veritabanı değişmedi; migration yok.

## Testler
`tests/v354.test.ts` (18). `tests/v353.test.ts` sürüm denetimi "3.53+" yapıldı. Tam takım 648 test: 647 geçti, 0 hata (1 atlandı). Not: takım `demo/antalya-veri.json` (npm run demo) ve `src/canli/*.generated.ts` (npm run canli:build) üretilmeden çalışmaz.

## Test (arayüzden)
1. Portföyler: aktif kartlarda "🔗 n uygun talep" / "⚠ Eşleşme yok"; "⚠ Eşleşme yok" süzgeci yalnızca eşleşmesizleri bırakır.
2. Anahtar AI kutusu › 🎤 › mikrofon izni › konuşun: metin kutuya yazılır; yeniden basınca durur.
3. + Yeni portföy › birkaç alan › kaydetmeden sayfayı yenileyin › + Yeni portföy: "Kaydedilmemiş taslağınız var" › Geri yükle.
4. Bir portföyün yetki bitişini 10 gün sonraya alın: Ana Sayfa'da "▤ Yetki belgesi" kartı ve kartta "Yetki 10 gün". Tamam ile kalkar.
5. İşlemler › + Yeni işlem › Kaydet: hatırlatma bildirimi ve "⭐ Google yorumu" kartı. "İstedim ✓" ile kalkar.
