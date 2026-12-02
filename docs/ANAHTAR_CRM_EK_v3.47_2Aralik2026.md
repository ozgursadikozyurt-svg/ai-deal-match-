# Anahtar CRM — EK v3.47 · 2 Aralık 2026

## Ne değişti (4 madde)
1. **İşlemler → "Excel indir"** (CSV yerine gerçek .xlsx). Üç sayfa: *İşlemler {yıl}* (15 sütun, canlı SUM toplam satırı, başlık sabit, filtre açık, tahsil edilmemişler "Bekliyor"), *Aylık P&L {yıl}* (12 ay; adet, satış, kiralama, bana kalan, kümülatif), *Özet* (tahsil edilen / bekleyen / hedef / hedefe kalan; yalnızca bekleyen veya hedef varsa). Ek paket yok: `src/lib/xlsx-yaz.ts`, `src/lib/islem-excel.ts`.
2. **Ana Sayfa Dikkat şeridi ✕**: kapatılınca hatırlanır (tarayıcıda). Yalnızca *süresi dolan* veya *eşitleme çakışması* SAYISI artarsa geri gelir. Yalnızca "5 gün kaldı" uyarısı geri getirmez. Sayılar düşerse eşik de düşer.
3. **Kişiler → Rol → Emlakçı** seçilince **Uzmanlık** çipleri (+ "Uzmanlığı girilmemiş"). Başka bir rol de seçiliyse o roldeki kişiler süzülmez.
4. **Eşleşme kartı**: "müşteri istiyor / önerilen mülk" etiketleri kalktı; kıyas şeridi yalnızca sapmaları (bütçe aşımı, alan, oda uyumsuzluğu) gösterir. Tutan kriterler yazılmaz. Ayrıntı sayfasındaki tam kriter tablosu aynen duruyor.

## Test (arayüzden)
- İşlemler › Excel indir → Excel'de aç: 3 sayfa, toplamlar formül.
- Ana Sayfa › şeritte ✕ → yenile: kapalı kalır.
- Kişiler › Rol › Emlakçı › Uzmanlık çipi seç.
- Eşleşmeler: kartlarda etiket ve "bütçe içinde" yazısı yok.

## Notlar
- Ayarlar'daki talep / portföy / kişi dışa aktarmaları hâlâ CSV.
- Polaris'e ait istekler (PNL tablosu, grafikler, AI yorumu, "Bu hafta arayacağın 10 kişi") bu sürümde YOK.
- Testler: tests/v347.test.ts (12 test).
