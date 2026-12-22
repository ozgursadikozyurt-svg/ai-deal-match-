# Anahtar CRM — Sürüm günlüğü

> v3.9 itibarıyla uygulamanın adı Anahtar CRM (önceki adlar: Anakey, Anahtar.ai).

> Bu dosya `src/lib/surum.ts`'ten otomatik üretilir (`npm run demo`). Elle düzenlemeyin.
> Dağıtılan dosyaların adı `ad_v<sürüm>_<gün><Ay><yıl>` biçimindedir (örn. `schema_v3.2_30Eylul2026.prisma`).

## v3.54.1 · 22 Aralık 2026 — Düzeltme: 🎤 Sesle doldur mikrofon izni

- 🎤 düğmesine basınca "mikrofon izni verin" uyarısı çıkıyor, izin verilse de çalışmıyordu. Sebep: sitenin güvenlik başlığı (Permissions-Policy) mikrofonu tüm sayfalarda kapatıyordu. Mikrofon artık yalnızca Anahtar CRM'in kendi sayfalarına açık; başka sitelerin içine gömülü hâlde yine kapalı.
- Uyarı mesajları cihaza göre: Android'de Chrome ve site izni adımları, konuşma tanıma hizmeti kapalıysa Google uygulamasının mikrofon izni; iPhone'da Safari ayarı.

**Demo'da test edilecekler**

- [ ] Telefonda uygulamayı tamamen kapatıp açın (gerekirse bir kez yenileyin) › Anahtar AI kutusu › 🎤 › izin isterse "Uygulamayı kullanırken" › konuşun: metin kutuya yazılmalı.

## v3.54 · 20 Aralık 2026 — Kartlarda eşleşme sayısı · 🎤 Sesle doldur · Otomatik taslak · Yetki belgesi uyarısı · Google yorumu hatırlatması

- Talep ve portföy kartlarında kaç uygun eşleşme olduğu yazar: "🔗 3 uygun portföy" / "🔗 4 uygun talep"; hiç yoksa "⚠ Eşleşme yok". Sayılan: Sunulabilir + Koşullu eşleşmeler (koparılanlar ve "Uygun değil" olanlar sayılmaz). Eşleşmeler ekranına girmeden fırsat görünür.
- Talepler ve Portföyler listesinde iki yeni süzgeç: "🔗 Eşleşmesi olan" ve "⚠ Eşleşme yok (sayı)". Eşleşmesi olmayan talepler için portföy aramak, eşleşmesi olmayan portföyler için talep bulmak tek dokunuş.
- 🎤 Sesle doldur: Anahtar AI kutusunda ve portföy / talep formunun Açıklama alanında mikrofon düğmesi. Konuştuğunuz Türkçe metin yazının sonuna eklenir. Tarayıcının kendi konuşma tanıması kullanılır (ücretsiz, yapay zekâ kotası harcamaz). Chrome, Edge, Android ve iPhone Safari'de çalışır; desteklemeyen tarayıcıda düğme görünmez. İlk kullanımda tarayıcı mikrofon izni ister.
- Otomatik taslak: elle açılan yeni portföy / talep formu ve düzenleme formu bu cihazda kendiliğinden saklanır. Sayfa yenilense, telefon uygulamayı kapatsa da form yeniden açılınca üstte "📝 Kaydedilmemiş taslağınız var — Geri yükle / Sil" çıkar. Kaydedince taslak silinir; 7 günden eski taslak gösterilmez. Kayıt o arada başka yerden değiştiyse eski düzenleme taslağı önerilmez.
- Anahtar AI kutusuna yazılan metin de saklanır: sayfa yenilenince kutuda geri gelir; kutu boşaltılınca silinir.
- Yetki belgesi uyarısı: yetki bitiş tarihi 15 gün içinde olan (ya da 30 güne kadar önce bitmiş) aktif portföyler Ana Sayfa'da "▤ Yetki belgesi" kartında listelenir; portföy kartında da "Yetki 12 gün" / "Yetki 3 gün önce bitti" rozeti çıkar. Görev açmaz. "Tamam" o tarih için uyarıyı kapatır; yeni bitiş tarihi girilince uyarı kendiliğinden kalkar.
- Google yorumu hatırlatması (yalnızca hatırlatma): yeni işlem kaydedilince "müşteriden Google yorumu istemeyi unutmayın" uyarısı çıkar; İşlemler ekranının üstünde son 30 günün işlemleri müşteri adı ve telefonuyla "⭐ Google yorumu" kartında durur. "İstedim ✓" ya da "Gerek yok" deyince o işlem listeden düşer. Görev açmaz, mesaj göndermez.
- Yetki uyarısı, yorum hatırlatması ve taslaklar yalnızca bu tarayıcıda tutulur (sunucuya gitmez); "Tamam" / "İstedim" seçimi telefon ve bilgisayarda ayrı ayrı hatırlanır. Veritabanı değişikliği yok.

**Demo'da test edilecekler**

- [ ] Portföyler listesini açın: aktif kartlarda "🔗 n uygun talep" ya da "⚠ Eşleşme yok" görünmeli. Üstteki "⚠ Eşleşme yok" süzgecine basın: yalnızca eşleşmesi olmayanlar kalmalı.
- [ ] Ana sayfadaki Anahtar AI kutusunda 🎤 düğmesine basın, mikrofona izin verin, "Lara'da üç artı bir satılık daire sekiz milyona kadar" deyin: metin kutuya yazılmalı. Yeniden basınca dinleme durur.
- [ ] Yeni portföy formunu açın, birkaç alan doldurun, kaydetmeden sayfayı yenileyin. Yeniden + Yeni portföy: üstte "📝 Kaydedilmemiş taslağınız var" › Geri yükle: yazdıklarınız gelmeli.
- [ ] Bir portföyü düzenleyin › Yetki belgesi › Bitiş tarihini 10 gün sonrası yapıp kaydedin: Ana Sayfa'da "▤ Yetki belgesi" kartında ve portföy kartında "Yetki 10 gün" görünmeli. Tamam'a basınca kart kalkmalı.
- [ ] İşlemler › + Yeni işlem › kaydedin: "Google yorumu istemeyi unutmayın" uyarısı çıkmalı ve ekranın üstündeki "⭐ Google yorumu" kartında işlem görünmeli. "İstedim ✓" ile kalkmalı.

## v3.53 · 15 Aralık 2026 — Hızlı açılış (~15 sn → ~3 sn) · Anahtar AI özeti Açıklama'ya, kişi kartına · Kimin / Görür / Kaynak tek satırda

- Açılış hızı: kayıtlar 60'arlı ve sırayla (yaklaşık 1.960 kayıt için 33 istek, ~13 sn) değil, 150'şerli ve 4'er paralel gelir; ayarlar, kayıtlar ve kişiler aynı anda istenir. Uygulama dosyası da küçüldü (2,7 MB → 2,1 MB).
- Anahtar AI kutusundan kaydedilen portföy / talebin AÇIKLAMA alanına (kartta kısaca, detayda tamamı) metnin önemli kısımları yazılır: fiyat / pazarlık, tapu / iskân, ödeme, tır girişi, yükseklik gibi cümleler ve jargon notları (krediye uygun, takasa açık…). "Görüşmeler ve notlar"a bir şey yazılmaz. Yapay zekâ çağırmaz.
- Metindeki kişi adı / telefonu kişi kartına girer (telefon kayıtlıysa mevcut kişi kullanılır) ve kayda kişi olarak bağlanır.
- Metin zaten kayıtlı bir kayda aitse "Açıklamaya ekle": özeti o kaydın açıklamasına ekler (aynısı varsa eklemez) ve kişiyi bağlı değilse bağlar.
- Portföy / talep formunda İlk kaynak, Kampanya / liste, İlan sahibi ve Havuz alanları kapalı "Kaynak ayrıntıları" bölümüne alındı (başlıkta seçili değerler görünür; veri korunur). "Kaynak" seçimi açıkta kalır, ilan sahibi ve havuzu zaten o ayarlar.
- Kutunun altındaki örnek düğmeleri (Soru sor, Portal ilan sayfası, WhatsApp sohbeti, Toplantı notu, Tek talep, Yeni kişi) kaldırıldı.
- Kayıt detayında "Kimin?" (Otomatik · Benim · Ofisim · Başkası) ve "Kim görür?" (Ofise açık / Yalnız ben) büyük şeritleri kalktı; yerine tek satırda üç küçük seçici: Kimin · Görür · Kaynak. Neden (telefondan tanındı vb.) küçük yazıyla ya da üstüne gelince görünür.
- Kaynak ile Kimin artık çelişmez: portföyde "★ Benim" ya da "◆ Ofisim" seçilince Kaynak kendiliğinden "Kendi portföyüm" (havuz: Kendi portföyüm) olur. Kaynak detaydan da değiştirilebilir (Emlak grubu → havuz Partner ağı, Sahibinden → Web ilanı…).

**Demo'da test edilecekler**

- [ ] Uygulamayı kapatıp açın: ana sayfa eskisinden çok daha hızlı gelmeli.
- [ ] Anahtar AI kutusuna adı ve telefonu olan bir ilan yapıştırın › Gönder › Portföyü kaydet › kaydın Açıklama'sında ilanın önemli cümleleri, Kişiler bölümünde o kişi görünmeli; "Görüşmeler ve notlar" boş kalmalı.
- [ ] Aynı metni yeniden yapıştırın › "Açıklamaya ekle": "zaten var" uyarısı çıkmalı (aynı özet iki kez yazılmaz).
- [ ] Bir portföyü düzenleyin: Kaynak seçimi açıkta, altında kapalı "Kaynak ayrıntıları" bölümü olmalı.
- [ ] Bir portföyün detayında başlığın altında tek satır: Kimin · Görür · Kaynak. Kaynağı "Emlak grubu" olan bir portföyde Kimin'i "★ Benim" yapın: Kaynak "Kendi portföyüm"e dönmeli.

## v3.52 · 11 Aralık 2026 — Yapay zekâ "503 / yoğunluk" hatasında yeniden dener ve yedek modele geçer; içe aktarmada yarım kalan iş kaybolmaz

- Sorun: "Kontrol gerekenleri yapay zekâyla yeniden oku" Google'ın "This model is currently experiencing high demand" (503) yanıtında hemen duruyordu. Hata bizde değil, Google'ın gemini-3.5-flash-lite modeli o anda aşırı yoğundu; ama kod hiç yeniden denemiyordu.
- Sunucu artık geçici hatada (503, 500, 502, 504, zaman aşımı, 429 dakika sınırı) aynı modeli 2,5 sn sonra bir kez daha dener; yine olmazsa sırayla yedek Gemini modellerine geçer: gemini-3.5-flash → gemini-2.5-flash-lite → gemini-2.5-flash (Google'da yoğunluk ve kota model başınadır). Hesapta olmayan yedek model atlanır. Ayarlar değişmez. Aynı koruma Polaris yapay zekâsında ve tek ilan yorumlamada da var.
- İçe aktarmada her paket (10 mesaj) için ayrıca 15 sn ve 40 sn bekleyip yeniden dener; beklerken ekranda "Yapay zekâ şu an yoğun — 15 sn sonra yeniden deneniyor (paket 3/11)" yazar.
- Düzeltme: yapay zekâ yarıda kalınca işlenmemiş mesajların kural okuması listeden düşüyor, sonraki denemede o mesajlar bir daha gönderilmiyordu. Artık kural adayı yalnızca o paketin yapay zekâ sonucu gelince değişir; düğmeye yeniden basınca yalnızca kalan mesajlar gider.

**Demo'da test edilecekler**

- [ ] WhatsApp içe aktarma › "Kontrol gerekenleri yapay zekâyla yeniden oku": 102 mesaj 11 paket halinde işlenmeli. Google yoğunsa ekranda bekleme yazısı görünür, iş kendiliğinden sürer.
- [ ] Yine de durursa: "Kontrol gerekli" listesindeki işlenmemiş mesajlar yerinde durmalı; birkaç dakika sonra düğmeye yeniden basın, işlenmiş paketler tekrar gönderilmez (sayaç kalan mesaj sayısını gösterir).

## v3.51 · 8 Aralık 2026 — Dosyalar sekmesi düzeldi + Drive / Dropbox / WeTransfer bağlantısı ekleme

- Düzeltme: canlıda dosya yüklemek "Depo 400" hatası veriyordu. Sebep: Supabase'de "belge" kovası açılmamıştı; kod, Supabase'in "kova yok" yanıtını tanımadığı için kendiliğinden açamadı. Kova açıldı; kod artık 400 / 404'te kovayı açmayı dener.
- Dosyalar sekmesinde "+ Bağlantı ekle": Google Drive, Dropbox, OneDrive, WeTransfer, YouTube, iCloud, Yandex Disk, sanal tur (Matterport / Kuula), harita, Canva bağlantıları. Servis kendiliğinden tanınır ve simgesiyle gösterilir; ad isteğe bağlı (verilmezse "Google Drive bağlantısı").
- Bağlantılar dosyalarla aynı listede, aynı tür seçimiyle (Tapu, Broşür, Plan…) durur. Ada dokununca yeni sekmede açılır; Kopyala ve (telefonda) Paylaş var. Portföy başına 20 bağlantı; dosyaların 20 sınırından ayrı sayılır.
- "Tümünü indir" zip'ine bağlantılar "Bağlantılar.txt" olarak eklenir.

**Demo'da test edilecekler**

- [ ] Bir portföy › Dosyalar › "+ Dosya ekle" ile bir PDF yükleyin: artık hata vermeden listede görünmeli.
- [ ] "+ Bağlantı ekle" › bir Google Drive klasör bağlantısı yapıştırın › Ekle: listede yeşil simgeyle "Google Drive bağlantısı" olarak görünmeli; adına dokununca Drive açılmalı.
- [ ] Bağlantının türünü "Tapu" yapın, sayfayı yenileyin: durmalı. Kopyala ile bağlantı panoya alınmalı.

## v3.50 · 7 Aralık 2026 — Portföylerde "Dosyalar" sekmesi: PDF, broşür, tapu, ruhsat, plan, sözleşme yükleme

- Portföy detayındaki Fotoğraflar bölümü iki sekmeli oldu: "Fotoğraflar" ve "Dosyalar". Sekme başlığında kaç fotoğraf / dosya olduğu görünür.
- Dosyalar sekmesine PDF, Word, Excel, PowerPoint, görsel, DWG ve ZIP eklenir (çoklu seçim; bilgisayarda sürükle-bırak). Dosya küçültülmez, olduğu gibi saklanır. Dosya başına 20 MB, portföy başına en fazla 20 dosya.
- Her dosyanın türü seçilir: Tapu · Broşür / sunum · Plan / proje · Ruhsat / iskân · Sözleşme / yetki · Ekspertiz / rapor · Diğer evrak. Dosya adından tahmin edilir ("tapu.pdf" → Tapu), listeden değiştirilebilir. Liste türe göre sıralanır.
- Dosya adına dokununca PDF ve görseller yeni sekmede açılır; ayrıca İndir, Paylaş (telefonda WhatsApp / e-posta) ve "Tümünü indir" (.zip). Silme iki dokunuşla ("Emin misiniz?") — tapu gibi evrak yanlışlıkla silinmesin.
- Canlıda dosyalar Supabase'de fotoğraflardan ayrı, herkese kapalı "belge" kovasında durur (ilk yüklemede kendiliğinden açılır); yalnızca 1 saat geçerli imzalı bağlantıyla açılır. Dosya sunucudan geçmez, tarayıcıdan doğrudan depoya gider (ücretsiz plan işlemci sınırına takılmaz). Veritabanında yeni tablo: kayit_belge.
- Dosyalar müşteriye gönderilen portföy föyüne eklenmez. Plan kuralı fotoğrafla aynı: fotoğrafı açık olan planda dosya da açık.

**Demo'da test edilecekler**

- [ ] Bir portföyü açın → Fotoğraflar bölümünün üstünde "Fotoğraflar | Dosyalar" sekmeleri var. Dosyalar'a geçin, "+ Dosya ekle" ile bir PDF ve bir görsel seçin: ikisi de listede, boyut ve tarihle görünmeli.
- [ ] Adında "tapu" geçen bir PDF ekleyin: türü kendiliğinden "Tapu" olmalı. Türü listeden "Ruhsat / iskân" yapın, sayfayı yenileyin: değişiklik durmalı.
- [ ] Dosya adına dokunun: PDF yeni sekmede açılmalı. İndir ve (telefonda) Paylaş'ı deneyin; iki dosya varken "Tümünü indir" tek .zip vermeli.
- [ ] Sil'e bir kez basın → "Emin misiniz?" olur; ikinci dokunuşta silinir. 4 saniye beklerseniz geri "Sil"e döner.
- [ ] 20 MB'tan büyük bir dosya ya da .exe gibi desteklenmeyen bir dosya deneyin: neden eklenemediği yazmalı.

## v3.49 · 2 Aralık 2026 — Rol çipi sayıları yanıltmıyor (rehberin tamamı yüklenir) · seçilen kişilere toplu rol ekleme · Notion "YATIRIMCI++" artık Yatırımcı ++

- Kişiler › Filtrele › Rol: bir rol (ör. Yatırımcı) seçilince rehberin tamamı kendiliğinden yüklenir. Önce yalnızca talebe / portföye bağlı kişiler yüklü olduğu için çip sayıları eksik görünüyordu (ör. 7.800 kişilik rehberde "Yatırımcı 32"); kişi silinmiş değildi, yalnızca yüklenmemişti.
- Rol çiplerinin altında, rehber tam yüklenmemişken "Sayılar yüklü N / M kişiye göre" uyarısı ve "Hepsini yükle" bağlantısı çıkar.
- Kişiler › Seç › "Rol ekle / kaldır": seçilen kişilere topluca rol eklenir ya da kaldırılır (varolan roller korunur). "Rolü kaldır" kutusu işaretlenince aynı çipler rolü kaldırır.
- Notion içe aktarmasında "YATIRIMCI++" etiketi artık YATIRIMCI_VIP (Yatırımcı ++) rolüne düşer; önce düz Yatırımcı olarak aktarılıyordu, bu yüzden ++ ayrımı kayboluyordu. Google etiketlerinde ("Yatırımcı ++", "VIP") ayrım zaten doğruydu.

**Demo'da test edilecekler**

- [ ] Kişiler › Filtrele › Rol › Yatırımcı: rehber tam değilse kendiliğinden yüklenmeye başlar, sayı artar. Çiplerin altındaki "Sayılar yüklü N / M kişiye göre" satırı yüklenme bitince kaybolur.
- [ ] Kişiler › Seç › listedekileri seç › "Rol ekle / kaldır" › "Yatırımcı ++" çipi: "N kişide Yatırımcı ++ rolü eklendi" bildirimi çıkmalı, kartlarda rozet görünmeli.
- [ ] Aynı panelde "Rolü kaldır" kutusunu işaretleyip çipe basın: rol geri alınmalı.

## v3.48 · 2 Aralık 2026 — Kayıt detayında "Kim görür?" düğmesi: Ofise açık (varsayılan) · Yalnız ben

- Talep / portföy detayında küçük bir düğme: "👥 Ofise açık" (varsayılan) ↔ "🔒 Yalnız ben". Yalnız ben seçilince kayıtı ofisteki diğer danışmanlar (ve onların eşleşmeleri) görmez; kaydı giren ve ofis yöneticisi görmeye devam eder.
- Yeni kayıtlar her zaman "Ofise açık" başlar (veritabanı varsayılanı değişmedi). Kişiler daha önce olduğu gibi yalnızca ekleyene özel kalır.
- Sunucu koruması: bir danışman başkasının kaydının görünürlüğünü değiştiremez (kaydı sahibinden gizleyemez); yönetici ve kaydı giren değiştirebilir.

**Demo'da test edilecekler**

- [ ] Bir talebi / portföyü açın → "Kim görür?" satırında "👥 Ofise açık" yazar. Düğmeye dokunun → "🔒 Yalnız ben", altta açıklama değişir. Tekrar dokunun → ofise açılır.
- [ ] Canlıda: ikinci bir danışman hesabıyla girin; "Yalnız ben" yaptığınız kayıt onun listesinde ve eşleşmelerinde görünmemeli; ofis yöneticisi hesabında görünmeli.

## v3.47 · 2 Aralık 2026 — İşlemler Excel (.xlsx) olarak indirilir; Ana Sayfa uyarı şeridi kapatılabilir; Kişiler'de emlakçı uzmanlık filtresi; eşleşme kartı sadeleşti

- İşlemler › "Excel indir": CSV yerine gerçek Excel (.xlsx). Sayfa 1 "İşlemler {yıl}" — ekrandaki liste (arama / tür / ay süzgecine göre), tarihler gerçek tarih, tutarlar gerçek sayı (₺ biçimli), başlık satırı sabit ve süzgeçli, altında canlı SUM toplamı (Bana kalan, Fiyat, Paylaşımlı, Ofise). Sayfa 2 "Aylık P&L {yıl}" — 12 ayın "bana kalan" toplamı (tahsilat ayına göre, Polaris P&L ile aynı kural), işlem / satış / kiralama adedi, kümülatif. Sayfa 3 "Özet" — tahsil edilen, bekleyen, yıl hedefi ve hedefe kalan. Dış kütüphane yok (yalnızca pakette olan fflate); src/lib/xlsx-yaz.ts.
- Ana Sayfa Dikkat şeridi ("234 kaydın süresi doldu · 31 kayıt 5 gün içinde… · 91 eşitleme çakışması") sağ üstte ✕ ile kapatılır. Kapatma kalıcıdır (tarayıcı hatırlar): her açılışta yeniden çıkmaz. Yalnızca YENİ bir şey olunca geri gelir — süresi dolan kayıt sayısı kapatıldığı andakinden artarsa ya da eşitleme çakışması artarsa. Sarı / gri (5 ve 14 gün) sayıları tek başına şeridi geri getirmez. Süre uzatılıp sayı azalırsa eşik de aşağı iner.
- Kişiler › Filtrele › Rol: "Emlakçı" seçilince altında "Emlakçı uzmanlığı" çipleri (Depo / Fabrika / Konut… ve sayıları, ayrıca "Uzmanlığı girilmemiş") çıkar. Birden çok uzmanlık seçilebilir (veya). Yalnızca emlakçıları daraltır: emlakçı + alıcı birlikte seçiliyse alıcılar elenmez. Seçim aktif filtre çipinde görünür, Temizle ile kalkar.
- Eşleşme kartı: Talep / Portföy başlıklarındaki "müşteri istiyor" ve "önerilen mülk" yazıları kaldırıldı (başlıklar zaten Talep ve Portföy diyor).
- Eşleşme kartı kıyas şeridi: tutan kriterler artık yazılmaz ("Bütçe ≤ 4,3 mn ₺ → 3,3 mn ₺ bütçe içinde", "Oda 1+1 → 1+1 istenen oda" gibi). Yalnızca TUTMAYAN ya da doğrulanamayan kriter "istenen → olan" olarak görünür; hepsi tutuyorsa şerit hiç çıkmaz. Eşleşme detayındaki kriter dökümü tümünü göstermeye devam eder.

**Demo'da test edilecekler**

- [ ] Ayarlar › İşlemler › "Excel indir": islemler-2026.xlsx inmeli; Excel'de açınca iki-üç sayfa (İşlemler, Aylık P&L, Özet), tarihler tarih, tutarlar sayı, altta TOPLAM satırı olmalı. Bir ay seçip tekrar indirin: İşlemler sayfası yalnızca o ayı, Aylık P&L yılın tamamını göstermeli.
- [ ] Ana Sayfa: Dikkat şeridinin sağ üstündeki ✕'e basın → şerit kapanmalı; sayfayı yenileyin → kapalı kalmalı. (Yeni bir kaydın süresi dolunca ya da çakışma artınca yeniden çıkar.)
- [ ] Kişiler › Filtrele › Rol: Emlakçı'ya basın → altında "Emlakçı uzmanlığı" çipleri çıkmalı; "Depo" seçince yalnızca depo uzmanı emlakçılar kalmalı. "Uzmanlığı girilmemiş" ile eksik olanları bulun.
- [ ] Eşleşmeler: kartlarda "müşteri istiyor" / "önerilen mülk" yazmamalı; bütçe ve oda tutan kartta kıyas şeridi hiç görünmemeli, bütçeyi aşan kartta yalnızca "Bütçe … %12 üstünde" satırı çıkmalı.

## v3.46 · 28 Ekim 2026 — Güvenlik denetimi: yapay zekâ anahtarı sızıntısı ve ofisler arası yazma açığı kapatıldı; plan sınırları sunucuda uygulanıyor

- KRİTİK — yapay zekâ anahtarı: "Bağlantıyı dene" (/api/ai/dene) gövdeden gelen adresi kabul ediyordu; giriş yapmış herhangi bir kullanıcı kendi sunucusunun adresini yazıp platformun AI_API_KEY anahtarını ele geçirebilirdi. Anahtar artık yalnızca bilinen sağlayıcılara (Gemini, Groq, Cerebras, Mistral, OpenRouter, OpenAI) gider; ek adres gerekirse Cloudflare değişkeni AI_IZINLI_ALANLAR.
- YÜKSEK — ofisler arası yazma: kimliği bilinen BAŞKA ofisin kişisi ve eşleşme notu, kaydetme yolundaki "upsert" ile değiştirilebiliyordu (kiracılık süzgeci upsert'in yalnızca oluşturma kısmına ofis yazıyordu). Artık upsert'in arama kısmına da ofis süzgeci eklenir; başka ofisin satırı değişmez (tests/v346-db, düzeltme olmadan kırmızı).
- PLAN SINIRLARI SUNUCUDA: günlük yapay zekâ hakkı (Ücretsiz 25 · Pro 500 · Pro+ 2.000; TR gece yarısı yenilenir), plana göre fotoğraf (Ücretsiz kapalı) ve Google Kişiler bağlantısı (Ücretsiz kapalı) artık sunucuda denetleniyor. Eskiden yalnızca Yönetim ekranında yazıyordu. Sınırsız ofis (Özyurtlar) etkilenmez.
- Yetki: /api/ayarlar ile ofis ayarını yalnızca ofis yöneticisi değiştirir (danışman / asistan değiştirebiliyordu). Tüm ofislerin ortak konum sözlüğüne (takma ad, alt bölge) yalnızca platform yöneticisi yazar.
- Statik sayfalara güvenlik başlıkları (public/_headers): başka sitede gizli çerçeveye gömülme engeli, tür karıştırma engeli, HTTPS zorunluluğu.
- Boş liste: kayıtlar süzgeç yüzünden gizliyse "Bu filtrede kayıt yok — 15 talep süzgeç yüzünden gizli" ve tek dokunuşla "Süzgeci temizle". Hiç kayıt yoksa "+ Yeni talep" ve "Veri Girişi'nden toplu ekle". Eşleşmelerde de "Süzgeçleri temizle".
- Formda tamamen boş kayıt (konum, fiyat / bütçe, m², kişi, açıklama hiçbiri yok) kaydedilmez — boş kayıt her şeyle eşleşip listeyi kirletiyordu. İçe aktarma kuralları değişmedi.
- Kayıt detayında "Ana kategori: Isyeri" yerine "İş Yeri (Ticari / Endüstriyel)".
- Pro+ planı ekranda "portföy başına 15 fotoğraf" yazıyordu ama sistem sınırı 8'di; ekran artık 8 yazıyor (15'e çıkarmak depolama kararı — ücretsiz katman 1 GB).

**Demo'da test edilecekler**

- [ ] Ana Sayfa › "Ofisin talepleri (0)" kutusuna dokunun: boş listede "Süzgeci temizle, tümünü göster" çıkmalı; basınca tüm talepler gelmeli.
- [ ] Talepler › + Yeni talep › hiçbir şey doldurmadan Kaydet: "Kayıt boş görünüyor" uyarısı çıkmalı, kayıt açılmamalı.
- [ ] Bir talebi açın: Ana kategori "İş Yeri (Ticari / Endüstriyel)" yazmalı.
- [ ] Canlıda Ayarlar › Yapay zekâ › Bağlantıyı dene: Gemini ile "tamam" dönmeli (izin listesindeki adres).

## v3.45 · 27 Ekim 2026 — Sohbetten gelen kayıt Emlak grubu olarak işaretlenir; kendi mesajım telefon ve adımdan tanınır

- Sohbet metninden (WhatsApp grubu) içeri alınan TALEP de PORTFÖY de artık "Emlak grubu" kaynağıyla gelir. Eskiden yalnızca sohbet DOSYASINDAN gelen portföye bu kural uygulanıyordu; yapıştırılan metin ve talepler "Kendi portföyüm" görünüyordu — eşleştirmede yanlış havuza düşüyorlardı.
- Mesaj sizden geldiyse kayıt "Kendi portföyüm" olur. Artık yalnızca dışa aktarmanın "Siz / You / Ben" yazarına bakılmıyor: Ayarlar › paylaşım imzasındaki TELEFON ve TAM AD da tanınıyor (numara biçimi farketmez: 0530…, +90 530…, 90530… aynı sayılır).
- Yalnızca ilk ad eşleşmesi yetmez ("Özgür" yazan başka biri siz sayılmaz); tam ad gerekir.
- Grupta paylaşılan "sahibinden" ilanı yine Emlak grubu olur ama ilan sahibinin MALİK olduğu bilgisi korunur — portföy edinme fırsatı listelerinde görünmeye devam eder.
- Portal ilanlarına (sahibinden.com bağlantısı, portal kanalı) dokunulmaz; onlar web ilanı olarak kalır.
- Kural tek dosyada toplandı (src/lib/domain/sohbet-kaynagi.ts): yapıştırılan metin, sohbet dosyası ve yapay zekâ okuması artık aynı sonucu veriyor. İçe aktarma ekranında kaynağı elle değiştirmek her zaman mümkün.
- ARAYÜZ TAZELEMESİ — tüm ekranlar: kartlar çerçeve yerine yumuşak yükseklikle ayrılıyor, köşeler daha geniş, düğmeler basınca gerçekten basılıyor, alanlar odakta belirgin bir halka gösteriyor (klavyeyle gezinenler için), telefonda hiçbir düğme 40 pikselden küçük değil ve "hareketi azalt" ayarı olanlarda geçişler kapanıyor.
- İşlemler ekranı yeniden düzenlendi: altı renkli kutu yerine tek bir rakam şeridi — yılın net rakamı büyük ve öne çıkan tek öğe, yanındakiler sakin. Renk artık yalnızca bir şey ifade ettiğinde kullanılıyor (hedef açığı pirinç rengi).
- İşlemler tablosu koyu bantlardan kurtuldu: başlık sakin bir satır, TOTAL defter mantığıyla çift çizgiyle ayrılmış. Aylık grafik yılın 12 ayını birden gösteriyor (boş aylar soluk iz olarak yerini koruyor), halka grafiği marka renklerine geçti.

**Demo'da test edilecekler**

- [ ] Veri Girişi'ne bir grup sohbeti yapıştırın: gelen talep ve portföylerin kaynağı "Emlak grubu" görünmeli.
- [ ] Kendi yazdığınız bir mesajı içeren sohbet dosyası aktarın: o satırda "Mesaj sizden: Kendi portföyüm olarak işaretlendi" notu çıkmalı.
- [ ] Ayarlar › paylaşım imzasındaki telefonu kontrol edin — kendi mesajlarınız bu numaradan tanınıyor.

## v3.44.1 · 27 Ekim 2026 — İşlemlerde iki düzeltme: kişi eklerken yabancı anahtar hatası, bozuk aylık gelir grafiği

- HATA: işleme taraf / paylaşılan kişi / referans eklenince "Foreign key constraint violated: islem_kisi_kisiId_fkey" hatası alınıyor ve işlem hiç kaydedilmiyordu. Sebep: rehbere yeni eklenen kişi arayüzde hemen görünür ama sunucuya birkaç saniye sonra yazılır; o aradaki kişi seçilince veritabanında henüz yoktur.
- Çözüm: kişi bağları yazılmadan önce sunucuda doğrulanıyor. Bağ kurulamazsa işlem yine kaydediliyor, kişi adıyla saklanıyor ve ekranda "… rehberde henüz sunucuya yazılmamış, adıyla kaydedildi" uyarısı çıkıyor. Kişi eşitlendikten sonra işlem açılıp yeniden seçilince bağ kurulur. Hiçbir bilgi kaybolmuyor.
- Taraf artık rehberde olmayan bir ad ile de eklenebiliyor (Polaris'te olduğu gibi yalnızca rehber şartı kalktı); kişi sonradan silinirse taraf satırı adıyla duruyor, yalnızca bağ boşalıyor.
- HATA: "Aylara göre gelir" grafiği bozuk çiziliyordu (çubukların üstünde yeşil kapsüller, kayık aylar). Sebep: grafikte kullanılan ".cubuk", ".deger" ve ".ad" sınıf adları uygulamadaki ilerleme çubuğu ve kart bileşenleriyle çakışıyordu. Grafiğin sınıfları "gc-" ön ekiyle ayrıldı.
- "Kimden iş geldi?" tablosundaki sayı sütunları artık sağa dayalı.

**Demo'da test edilecekler**

- [ ] İşlemler › bir işlemi açın, Taraflar'a rehberden kişi ekleyip kaydedin: hata çıkmamalı, taraf satırda görünmeli.
- [ ] Rehbere yeni bir kişi ekleyip hemen bir işleme taraf olarak ekleyin: işlem kaydedilmeli; bağlanamadıysa turuncu uyarı çıkmalı ve ad yine görünmeli.
- [ ] "Aylara göre gelir" grafiğine bakın: çubuklar aşağıdan yukarı, ay adları altta, seçili ay koyu mavi olmalı.

## v3.44 · 27 Ekim 2026 — İşlemler ekranı Polaris düzeninde yeniden kuruldu: renkli özet kutuları, tablo + grafikler, ayrıntılı işlem detayı (paylaşılan kişi, referans, taraflar)

- İşlem detayı artık Polaris'teki kadar ayrıntılı: TÜR (Satış / Kiralama / Diğer), Paylaşım yapılan kişi ve telefonu, Referans (işi kim getirdi?) ve rehberden TARAFLAR — Alıcı / kiracı, Satıcı / kiraya veren, Referans, Paylaşılan danışman, Diğer. Paylaşılan kişi ve referans rehberden seçilebilir ya da serbest yazılabilir; rehberden seçilince telefon kendiliğinden gelir.
- İşlemler ekranı Polaris'teki "İş planı · işlemler" düzeninde: altı renkli özet kutusu (Toplam "Bana Kalan", Aylık ortalama, Yıl hedefine kalan, Satış · n işlem, Kiralama · n işlem, Reklamdan gelen), arama + Hepsi / Satış / Kiralama / Diğer cipleri ve ay seçimi.
- Geniş ekranda renkli tablo (Tarih, Ay, Tür, Liste, Bana Kalan, Fiyat, Paylaşımlı, Paylaşılan kişi, Ofise, Referans, Taraflar, Açıklama, Reklam) ve altında koyu TOTAL satırı; telefonda aynı veriler renk şeritli kart listesi olarak. Satıra dokununca düzenleme formu açılır.
- Açıklama notundan renkli etiketler otomatik çıkıyor (Faturalı / Faturasız, Nakit / elden, Ofisle paylaşıldı / paylaşılmadı). Notun kendisine dokunulmuyor; etiketler yazarken formda da görünüyor.
- İki grafik: "Aylara göre gelir" çubuk grafiği (çubuğa dokun → o ayı seç) ve "Gelirin paylaşımı" halka grafiği (bana kalan / paylaşım / ofise, yüzdeleriyle). Bağımlılıksız SVG; karanlık temada da doğru görünür.
- "Kimden iş geldi?" tablosu: işlemlere eklenen referans ve taraflardan kişi bazlı iş sayısı ve bana kalan toplamı; kişi adına dokununca rehber kartı açılır.
- Yıllık hedef artık ayar: Ayarlar'daki yilHedefi (varsayılan 2.500.000 TL) "Yıl hedefine kalan" kutusunu besler. Süzülen listenin CSV'si indirilebilir.
- Polaris'in okuduğu uçta (/api/polaris/anahtar/islemler) paylaşılan kişi, referans ve taraflar da gönderiliyor; iki uygulamanın "Kimden iş geldi?" ve sütun görünümleri aynı veriyi gösteriyor. Tutar alanları, P&L kuralı (ay = tahsilat ayı) ve geçmiş rakamlar değişmedi.

**Demo'da test edilecekler**

- [ ] Ayarlar › İşlemler: "+ Yeni işlem" deyin; formda Tür, Paylaşım yapılan kişi + Telefonu, Referans ve Taraflar alanları görünmeli. Bir taraf ekleyip rolünü seçin, kaydedin.
- [ ] Açıklamaya "Elden nakit alındı, fatura kesilmedi" yazın: form altında Faturasız ve Nakit / elden etiketleri çıkmalı; kayıttan sonra tabloda da görünmeli.
- [ ] Üstteki altı özet kutusunun rakamlarını kontrol edin; "Aylara göre gelir" grafiğinde bir çubuğa dokunun — liste, TOTAL satırı ve halka grafiği o aya düşmeli, "Bütün yılı göster" ile geri dönmeli.
- [ ] Telefonda açın: tablo yerine renk şeritli kartlar çıkmalı, sayfa yana kaymamalı.
- [ ] "Kimden iş geldi?" tablosunda eklediğiniz referans / taraf kişisi görünmeli; adına dokununca rehber kartı açılmalı.

## v3.43 · 25 Ekim 2026 — İzleme ekranına ayrıntılı arama + filtre; sade "Sırala" düğmesi; eşleşme kartında kıyas şeridi; tüm ekranlarda mobil sağlamlaştırma

- İzleme ekranı artık diğer listeler gibi: üstte arama kutusu, "Filtrele" paneli (mülk türü, işlem, konum, fiyat, alan, oda, kişi, kaynak…) ve "Sırala". Sekme sayıları (Talepler / Portföyler / Eşleşmeler) filtreye göre güncellenir; başlıkta "3 / 12 kayıt" yazar.
- İzlemede filtre taleplere ve portföylere doğrudan, eşleşmelere Eşleşmeler ekranındaki kuralla uygulanır (mülk türü ve işlem portföye bakar, arama iki tarafı birden tarar). Kural tek yerde toplandı, iki ekran aynı kodu kullanıyor.
- Sıralama düğmesi artık seçili sıralamanın uzun adını yazmıyor ("↓ Uyum (en iyi önce)" dar ekranda filtre çubuğunu taşırıyor ve kırpılıyordu). Düğme sade "↓ Sırala"; seçili seçenek menünün başında yazılı ve listede ✓ işaretli, varsayılandan farklıysa düğme vurgulanıyor. "Uyum (en iyi önce)" eşleşme sıralamasının ilk ve varsayılan seçeneği.
- Eşleşme kartında KIYAS ŞERİDİ: belirleyici ölçütler "istenen → olan" biçiminde yan yana, farkıyla birlikte — Bütçe (bütçe içinde / %12 üstünde), Alan (aralıkta / %20 küçük), Oda, Kat. Eskiden bu karşılaştırmayı kullanıcı iki bloğa bakıp kafadan yapıyordu.
- Eşleşme kartı içerik: talep tarafında aciliyet ve kalan süre ("5 gün kaldı", 3 günden azsa kırmızı); taraf etiketlerinde "müşteri istiyor" / "önerilen mülk"; "Not var" rozeti yerine notun kendisi ve son hareketin tazeliği ("3 gün önce").
- Mobil: sayfa hiçbir ekranda yana kaymıyor (overflow-x:clip — kaydırma kutusu yaratmadığından yapışkan toplu işlem çubuğu çalışmaya devam eder), uzun metinler (bağlantı, e-posta, ilan no, mahalle listesi) kutuyu taşırmıyor, kapat / anahtar / çip silme düğmeleri parmakla tutulacak boyutta, 360 px telefonlar için ayrı sıkışık düzen.

**Demo'da test edilecekler**

- [ ] İzleme: üstte arama ve "Filtrele" görünmeli; bir kelime yazın, listedeki kayıtlar ve sekme sayıları azalmalı, başlıkta "n / toplam kayıt" çıkmalı.
- [ ] Eşleşmeler: filtre çubuğundaki düğme "↓ Sırala" yazmalı; basınca menüde en üstte "Uyum (en iyi önce)" ✓ işaretli olmalı.
- [ ] Eşleşme kartı: Talep ve Portföy bloklarının altında Bütçe / Alan satırları çıkmalı; bütçeyi aşan bir portföyde "%… üstünde" kırmızı yazmalı.
- [ ] Telefonda Ana Sayfa, Talepler, Portföyler, Eşleşmeler, İzleme, Kişiler, Veri Girişi, Görevler ve Ayarlar'ı gezin: hiçbirinde sayfa sağa sola kaymamalı.

## v3.42 · 23 Ekim 2026 — Ücretsiz plan mimarisi: sunucu kodu Supabase'e taşındı, Cloudflare yalnızca aracı (503 / işlemci sınırı kalıcı çözüm)

- Neden: Cloudflare ücretsiz planı istek başına 10 ms işlemci verir. Ölçüm: Prisma ile en boş istek bile 12–28 ms, sıradan istekler 20–100 ms → sayfalama ne yapılırsa yapılsın 503. Bu yüzden v3.40 / v3.41 yetmedi.
- Yeni yapı: tarayıcı yine anahtarcrm.com'a gider; Cloudflare isteği (~1 ms) Supabase Edge Function "api"ye iletir; asıl iş orada çalışır (istek başına 2 sn sınır, ücretsiz). Adres, giriş, Google bağlantısı, gelen kutusu adresi değişmez.
- Gizli değerler (AI, Google, CRON…) Cloudflare'de kalır; aracı onları her istekte iletir, fonksiyon yalnızca Supabase service_role anahtarıyla gelen istekte bunlara güvenir.
- Zamanlayıcı (gece işleri, yedek, Google eşitlemesi) ve alan adına gelen e-postalar da fonksiyona iletilir.
- Güvenlik ağı: fonksiyon henüz yayında değilse ya da açılamazsa Cloudflare isteği eskisi gibi kendisi işler — uygulama hiç kapanmaz.
- Yayın: GitHub Actions (.github/workflows/supabase-fonksiyon.yml) main'e her gönderimde fonksiyonu paketleyip Supabase'e yükler. Bir kez SUPABASE_ACCESS_TOKEN eklenmesi gerekir.

**Demo'da test edilecekler**

- [ ] Sayfayı yenileyin: uygulama açılmalı, 503 gelmemeli; Talepler / Portföyler / Rehber açılmalı.
- [ ] Bir talebi düzenleyip kaydedin, sayfayı yenileyin: değişiklik durmalı.
- [ ] Supabase › Edge Functions › api › Invocations: istekler orada görünmeli (fonksiyon çalışıyor demektir).

## v3.41 · 23 Ekim 2026 — Rehber parça parça: açılışta yalnızca talep / portföye bağlı kişiler, kalanı "Devam et" ile (503 / CPU sınırına karşı)

- Uygulama açılışında artık ~7.800 kişinin hepsi indirilmez: yalnızca bir talebe / portföye bağlı kişiler gelir (ilgili=1). Kayıtlar (talep + portföy) eskisi gibi tam yüklenir; eşleşme hesabı etkilenmez.
- Rehber ekranında "Rehberde N / TOPLAM kişi yüklü" çubuğu: "Devam et" 250'lik 4 parça (1.000 kişi) çeker, "Hepsini yükle" kalanı bitirir. Hata olursa "Yeniden dene".
- Rehberde arama yazınca kalan kişiler kendiliğinden yüklenir; Gelen kutusu, Toplu içe aktarma ve talep / portföy formu da açılınca rehberin kalanını arka planda tamamlar (var olan kişi yeni kişi sanılıp tekrar eklenmesin).
- Sunucu: GET /api/durum?parca=kisi&ilgili=1 ve parca=diger yanıtında kisiToplam. Kişi sayfası 250 satır (istek başına işlemci süresi düşük).

**Demo'da test edilecekler**

- [ ] Sayfayı yenileyin: önceye göre belirgin hızlı açılmalı, 503 gelmemeli.
- [ ] Rehber: üstte/altta "Rehberde … / … kişi yüklü" ve "Devam et" görünmeli; Devam et sayıyı artırmalı; "Hepsini yükle" 7.985'e tamamlamalı.
- [ ] Rehberde bilmediğiniz bir kişinin adını aratın: bulunmalı (arama kalanı kendiliğinden yükler).
- [ ] Bir talebin / portföyün kişi adları (mülk sahibi vb.) eskisi gibi görünmeli.

## v3.40 · 23 Ekim 2026 — Sade Görevler (kendiliğinden görev yok, sorulur); az verili eşleşme yok; mülk tipine göre kritik bilgi; hızlı sayfa geçişi; Cloudflare CPU aşımına karşı parçalı açılış

- Görevler / Bugün: sistem artık kendiliğinden görev ÜRETMEZ. Kalkan kurallar: %90+ "sıcak eşleşme — sunumu gönder", 30 gündür temas, talep süresi doluyor, yetki belgesi bitiyor ve takip durumu (Bildirildi / Gösterim / Pazarlık…) değişince her gün yeniden doğan "izlenimi sor / geri dönüş al" görevleri (tekrarlayan görevlerin nedeni buydu). Eski otomatik görevler açılışta temizlenir, yinelenenler tekleşir.
- Görev yalnızca iki yoldan doğar: (1) siz "+ Görev" ile eklersiniz, (2) eşleşme takip durumunu değiştirince (Bildirildi · Görüşüldü · Gösterim · Pazarlık · Koparıldı) ya da eşleşmeye not yazınca "Bunu göreve alalım mı?" diye sorulur: not görev metni olarak gelir, tarihi seçersiniz ya da "Gerek yok" dersiniz. Fiyat düşünce önceden ilgilenenleri aramak (FIYAT) kalır.
- Görevler ekranı sadeleşti: tür süzgeci, açıklama metni ve "Bu hafta" ayrımı kalktı; Geciken · Bugün · Sonra ve kapalı Tamamlananlar.
- Eşleşmeler: "+N az verili" düğmesi ve az verili eşleşmeler kalktı — talepte ya da portföyde ölçülebilen bilgi çok azsa (güven düşük) eşleşme hiç oluşturulmaz.
- Talep detayı: "Eşleşmeler (N)" listesi önce uygunluk, sonra uyum (seviye → skor) sırasıyla; havuz katmanı yalnızca eşitlikte.
- Kritik bilgi mülk tipine göre: kiralık dairede artık depo soruları (yükseklik, TIR / kamyon, elektrik, m²) çıkmaz — neden: forma önceden girilmiş ya da yapay zekânın eklediği depo "kullanım amacı" konut talebine de uygulanıyordu. Konut: bölge, bütçe, oda, kat, eşya (kiralıkta), asansör, bina yaşı, site / güvenlik, otopark, ısınma, balkon / bahçe, krediye uygunluk (satılıkta). Ofis, dükkan, hizmet, arsa ve bina için de kendi listeleri var; depo / üretim aynen kalır. Müşterinin açıkça "şart" dediği kriter her zaman korunur.
- "Neden 4/5" ve "Eksik" satırları düz Türkçe: "Bilinmiyor (sorun): Bina yaşı" → "Müşterinin istediği ama portföyde yazılı olmayan: Bina yaşı"; "m² bilgisi yok (talep)" → "Talepte m² yazılı değil"; "Eksik:" → "Eksik bilgi:".
- Yeni talep formunda "İlan sahibi" alanı kalktı (talepte anlamsızdı; kaynak seçimi zaten ayarlıyor). Ayarlar'dan "Yapay zekâ" bölümü kaldırıldı (anahtar sunucuda; varsayılan sağlayıcı değişmedi).
- HIZ: Talepler / Portföyler / Eşleşmeler / Ana Sayfa her açılışta tüm talep × portföy eşleşmesini baştan hesaplıyordu, bir not kaydetmek de hepsini yeniden hesaplatıyordu. Artık sonuç ekranlar arasında ortak önbellekte; bir kayıt değişince yalnızca o kaydın çiftleri yeniden hesaplanır.
- Cloudflare "CPU süresi sınırı" (günde 100+): açılışta tüm kayıt + ~7.800 kişi + eşleşme tek istekte çekiliyordu (ücretsiz planda istek başına 10 ms). Açılış artık küçük parçalarla: GET /api/durum?parca=diger | kayit&atla= | kisi&atla= (60 kayıt / 1.000 kişi sayfaları, geçici hatada 3 deneme). Parametresiz GET eskisi gibi çalışır. Görev listesi küçüldüğü için her görev değişiminde yazılan ayar da küçüldü.

**Demo'da test edilecekler**

- [ ] Ana Sayfa › Bugün: eskiden tekrar eden görevler gitmiş olmalı; yalnızca elle eklediğiniz ve onayladığınız görevler kalmalı.
- [ ] Bir eşleşmeyi açın, takip durumunu "Gösterim" yapın: "Bunu göreve alalım mı?" sorulmalı; 3 gün seçince Görevler'e düşmeli, "Gerek yok" deyince hiçbir şey eklenmemeli.
- [ ] Yeni talep › Kiralık Daire: "Olmazsa olmazlar" altında TIR / yükseklik / elektrik sorusu çıkmamalı; oda, kat, eşya gibi konut soruları çıkmalı. Depo talebinde eskisi gibi kalmalı.
- [ ] Yeni talep ekranında "İlan sahibi" alanı olmamalı; Ayarlar'da "Yapay zekâ" bölümü olmamalı.
- [ ] Eşleşmeler: "+N az verili" düğmesi olmamalı. Bir talebin detayında "Eşleşmeler (N)" en yüksek uyumdan aşağı sıralı olmalı.
- [ ] Talepler → Eşleşmeler → Portföyler arasında geçin: ilk açılıştan sonraki geçişler belirgin hızlı olmalı; bir kayda not ekleyince gecikme olmamalı.

## v3.39 · 21 Ekim 2026 — Telefon: sabit ekran (yakınlaştırma ve yana kayma yok), alt menü sığar; uyum süzgeci sürüklenen çubuk

- Alt menünün sığmaması: asıl neden Eşleşmeler başlık satırıydı — "437 eşleşme · +54 az verili · Talep başına en iyi 10 · ⋯" tek satıra sığmayıp sayfayı ekrandan genişletiyordu; telefon da sayfayı küçültüp yana kaydırıyordu, alt menü kenardan taşıyordu. Başlık artık alt satıra iniyor; ayrıca hiçbir ekran telefon genişliğini aşamıyor (360 px'te 9 ana ekran denendi).
- Sabit ekran: telefonda iki parmakla / çift dokunarak yakınlaştırma ve sayfanın yana kayması kapalı; yalnızca yukarı-aşağı kaydırma (yatay çip satırları kendi içinde kaymaya devam eder). Yazı alanları 16 px olduğu için iPhone'da odaklanınca da büyümez.
- Uyum süzgeci: telefonda seviye düğmeleri gizleniyordu (şerit yalnızca "Tümü · sayı · ✕" gösteriyordu). Artık sürüklenen çubuk: Tümü · 2 · 3 · 4 · 5; bırakınca liste süzülür. Geniş ekranda çubuğun yanında hazır düğmeler de durur.

**Demo'da test edilecekler**

- [ ] Telefonda Eşleşmeler'i açın, "Talep başına en iyi 10" çipini kaldırın: sayfa yana kaymamalı, alt menünün beş düğmesi de tam görünmeli.
- [ ] İki parmakla yakınlaştırmayı deneyin: ekran büyümemeli; yatay çip satırları (Uygun / Sunulabilir…) yine parmakla kaymalı.
- [ ] Eşleşmeler › Uyum: çubuğu sürükleyin; 4'e bırakınca "≥ 4/5" yazmalı ve liste azalmalı; en sola (Tümü) çekince süzgeç kalkmalı.

## v3.38 · 21 Ekim 2026 — Bütçesiz talep yalnızca Benim / işaretliyse muaf; Eşleşmeler uyuma göre, ≥ 3/5 ve talep başına en iyi 10; pasife alınma tarihi

- Bütçesiz talep (v3.37 düzeltmesi): puan yalnızca ★ Benim talebinde ya da talep formunda "Bütçe m²'ye göre — puanı düşürme" işaretliyse düşmez. İçeri aktarılan (WhatsApp, Revy, dosya) bütçesiz talep en fazla 3/5 "Sorulacak" alır ve kartta yine "Eksik: talepte bütçe yok" yazar. Canlı ölçüm (21 Eki): 18 içeri aktarılmış bütçesiz talep 597 eşleşme üretiyordu, bir daire talebi tek başına 134.
- Eşleşmeler sırası: önce uygunluk, sonra uyum (seviye → puan); fırsat kademesi yalnızca eşitlikte. Varsayılan sıralama "Uyum (en iyi önce)" — "Fırsat önceliği" sıralama menüsünde duruyor.
- Eşleşmeler varsayılan süzgeçleri: "Uyum ≥ 3/5" (2/5 Zayıf gizli) ve "Talep başına en iyi 10" (bir talebe düşen eşleşmelerin en iyi 10'u listede, gerisi talebin detayında). İkisi de çip olarak görünür, × ile kalkar; başlıktaki "+N" düğmesi tümünü açar. Canlı veride liste 2.481'den ~700'e iner.
- Pasife alınma tarihi: kayıt pasife alınınca, arşivlenince, süresi dolunca ya da yeniden aktif olunca tarih yazılır (sunucu yazar). Detayda ve kişi kartında "Pasif · 3 aydır". Talepler / Portföyler › Sırala › "Pasife alınma (en eski önce)". Kişiler › "Tekrar aranacak sahipler" artık portföyü en uzun süredir pasif olan sahibi en üstte getirir; kartta "(1 pasif/arşiv, 4 aydır)".
- Mevcut pasif / arşiv kayıtlarda tarih tutulmuyordu: kurulumda son güncelleme zamanı (süresi dolmuşta geçerlilik bitişi) yaklaşık tarih olarak yazılır.
- Veritabanı: kayit.durumTarihi, kayit.butceSerbest (yalnızca ekleme). Yayından sonra "Kurulumu tamamla" düğmesine basılmalı.

**Demo'da test edilecekler**

- [ ] Eşleşmeler'i açın: üstte "Uyum ≥ 3/5" ve "Talep başına en iyi 10" çipleri; liste en yüksek seviyeden aşağı sıralı olmalı. Başlıktaki "+N" ile tümü açılmalı.
- [ ] WhatsApp'tan gelmiş bütçesiz bir daire talebinin eşleşmeleri en fazla 3/5 olmalı. Aynı talebi açıp Düzenle › Bütçe altında "Bütçe m²'ye göre — puanı düşürme"yi işaretleyip kaydedin: uygun olanlar 4/5 – 5/5'e çıkmalı.
- [ ] ★ Benim işaretli bütçesiz bir depo talebinin eşleşmeleri düşmemeli.
- [ ] Bir portföyü Pasife alın: detayda "Pasif · bugünden beri" yazmalı. Portföyler › Filtrele › Durum: Pasif, Sırala › "Pasife alınma (en eski önce)".
- [ ] Kişiler › "Tekrar aranacak sahipler": kartta "(… pasif/arşiv, N aydır)"; en eski pasif en üstte.

## v3.37 · 21 Ekim 2026 — Bütçesiz talep puanı düşürmez; kaydedilmemiş değişiklik uyarısı; Mülk sahipleri süzgeci; Pasife al / Arşivle / Kopar üstte; ilan no her yerde

- Eşleştirme: talepte bütçe yazılmamışsa fiyat bileşeni nötr — ceza, 79 tavanı ve kartta "Eksik: talepte bütçe yok" yok (bütçe çoğu zaman seçilen m²'ye göre konuşulur). Gerekçede bilgi notu: "Talepte bütçe yok — puanı düşürmez". Portföyde fiyat yoksa eski kural aynen: −8 ve en fazla 79 (4/5), "Portföyde fiyat yok — fiyatı sorun". Örnek: "Kepez 2.000–4.000 m² depo" (bütçesiz) talebine 3.000 m² / 250 bin TL depo artık 5/5.
- Kaydedilmemiş değişiklik: talep / portföy formu, kişi düzenleme ve yeni kişi, İşlemler formu, randevu, görüşme notu ve eşleşme operasyon notu yazılmışken başka menüye, "← Geri"ye ya da telefonun geri tuşuna basılırsa "Değişiklikler kaydedilmedi" penceresi: Kaydet ve devam et · Kaydetmeden çık · Vazgeç (ekranda kal). Sekme kapanırken tarayıcı da uyarır. Değişiklik yoksa sorulmaz.
- Kişiler › Filtrele › Mülk sahipleri: Tüm sahipler · Aktif portföyü olanlar · Pasif / arşiv portföyü olanlar (tekrar ara) · Portföyü kayıtlı olmayan sahipler; ayrıca sahip olduğu mülk tipi (Depo, Fabrika…). Kişi kartında tek satır özet: "Depo / Lojistik · 2 portföy (1 pasif/arşiv) · 3 sunum". Tek dokunuş: "Tekrar aranacak sahipler" (en uzun süredir aranmayan önce).
- Sahip kim sayılır: portföye "Mülk sahibi" olarak bağlı kişi ya da rolü Kiraya veren / Satıcı olan kişi. Mülk tipi bağlı portföylerden kendiliğinden gelir; portföyü kayıtlı olmayan tanıdık sahip için kişi kartında rol + "Sahip olduğu mülk tipleri" seçilir. Ayrı bir grup / etiket tutmak gerekmez.
- Kayıt detayı: Pasife al / Arşivle (ya da Tekrar aktifleştir) üst satırda, Düzenle'nin yanında (alttaki tekrar kaldırıldı). Eşleşme detayı: "Eşleşmeyi kopar" en üstte; pencerede ayrı "Açıklama" alanı (eşleşme notuna eklenir).
- İlan no (sahibinden vb.): portföy formunda alan — numara ya da ilan bağlantısı yapıştırılır, numara kendiliğinden ayrılır. Detayda fiyatın hemen yanında, dokununca ilan açılır (sahibinden.com/<no>), numara kopyalanır. Portföy listesi kartında, eşleşme kartlarında ve eşleşme detayında "İlan 1346793126" çipi. Talep / portföy aramasında ilan numarası da aranır.
- Veritabanı değişikliği yok (ilan no alanı v3.7'den beri vardı); yayından sonra "Kurulumu tamamla" gerekmez.

**Demo'da test edilecekler**

- [ ] Bir depo talebinin bütçesini silip kaydedin: eşleşmelerinde "Eksik: talepte bütçe yok" yazmamalı; fiyatı olan uygun depolar 4/5'e düşmemeli.
- [ ] Bir portföyü Düzenle'ye girin, başlığı değiştirin ve soldaki menüden Kişiler'e basın: "Değişiklikler kaydedilmedi" penceresi çıkmalı. Vazgeç → formda kalmalı; Kaydet ve devam et → kaydedip Kişiler'e geçmeli.
- [ ] Kişiler › "Tekrar aranacak sahipler": pasif / arşiv portföyü olan sahipler gelmeli; kartta "… portföy (1 pasif/arşiv)" satırı. Filtrele › Mülk sahipleri › Depo / Lojistik ile yalnızca depo sahipleri kalmalı.
- [ ] P1 (Hacıaliler 4000 m² depo): kartta "İlan 1346793126", detayda Fiyat'ın yanında İlan no; dokununca sahibinden açılmalı. Düzenle'de İlan no alanına bir sahibinden bağlantısı yapıştırın: yalnızca numara kalmalı.
- [ ] Bir kaydın detayında Pasife al / Arşivle üstte olmalı; bir eşleşmeyi açın: "Eşleşmeyi kopar" en üstte, pencerede Açıklama alanı.

## v3.36 · 19 Ekim 2026 — Eşleştirme uyumu 1–5 seviye + gerekçe; yanlış okunan talepler düzeltildi; Geri tuşu; dosyanın tamamını yapay zekâyla yorumla; toplu kaynak değişimi

- Eşleşme puanı yüzde yerine 1–5 uyum seviyesi: 5 Sunulabilir · 4 Güçlü aday · 3 Sorulacak · 2 Zayıf · 1 Uymuyor. Kartta "Neden 3/5?" satırı, eşleşme detayında gerekçe listesi. Süzgeç: "Uyum ≥ 4/5".
- Neden: 19 Ekim canlı verisinde "yanlış" işaretlenen 40 eşleşmenin 10'u 92–100 alıyordu; %84, %74, %60 gibi sayılar aslında kademe tavanlarıydı ve yanıltıcıydı.
- Talep okuma düzeltmeleri: "giriş ve en üst kat düşünülmüyor" artık giriş kat istemek sayılmıyor; "Güney cephe" Güney Mahallesi (Alanya) sanılmıyor; "Fabrikalar mah" mülk tipini Fabrika yapmıyor; "80 mt² ve üstü", "5 yaşa kadar", "yaşı en fazla 16-17", kiralıkta "boş daire" (eşyasız) okunuyor; "2+1 katta" 1. kat sanılmıyor; "yeni bina" sıfır değil ≤ 5 yaş.
- Puanlama: dövizli bütçe / fiyat TL'ye çevrilerek karşılaştırılır (3.000 USD talep TL kiralarla 3.000 TL gibi karşılaştırılıyordu); talepte 0 kW / 5 kW gibi anlamsız elektrik isteği ve şart denmemiş çatı / duvar / ısınma / cephe tercihi eşleşmeyi düşürmez; "ara kat" isteyene son kat tutmaz; fazla oda ve üst üste ödün (fazla oda + bütçe üstü) en fazla 4/5; bütçesi yazılmamış ama her şeyi tutan eşleşme 63'te değil 79'da (4/5).
- Canlı veri düzeltmesi (Kurulumu tamamla ile): 25 kayıtta (22 talep, 3 portföy) yanlış okunmuş 31 alan (kat, bina yaşı, eşya, m², Güney cephe konumu, Fabrika tipi) düzeltildi; her değişiklik kayıt geçmişine (audit) yazıldı.
- Geri tuşu: telefonun / tarayıcının geri tuşu artık uygulama içinde bir önceki ekrana döner. Formdaki düğme "← Geri": kaydetmeden formun açıldığı ekrana döner; Kaydet sonrası Geri formu yeniden açmaz.
- Dosya yükle (Excel): "✦ Yapay zekâ ile yorumla" dosyanın TÜM satırlarını 8'erli paketlerle yorumlar (eskiden yalnızca eksik görünenleri, satır başına bir istekle); satır altlarındaki "Yapay zekâya yorumlat" düğmeleri kaldırıldı.
- Kaynak: WhatsApp sohbetinden / gelen kutusundan gelen portföy "sahibinden" yazsa da Partner (emlak grubu) olur — Kendi portföyüm yalnızca elle girişte ve kendi mesajınızda. WhatsApp içe aktarma, gelen kutusu ve Portföyler › "Toplu düzelt"te seçilenlerin kaynağı tek seferde değiştirilir.
- Kaydetme: sunucu yoğunken (503 / Cloudflare işlemci sınırı) "Sunucu yoğun — yeniden deneniyor, değişiklikleriniz bekliyor" yazar ve sessizce yeniden dener; kayıtlar 4'erli gider; hatalar sunucuda "kayitGunlugu"na yazılır (neden hata verdiği sonradan okunabilsin).
- Ana Sayfa: ★ Benim ve ofisim / Bugün bölümü Anahtar AI kutusunun altında.

**Demo'da test edilecekler**

- [ ] Eşleşmeler: kartlarda yüzde yerine 1–5 seviye ve "Neden 4/5?" satırı görünmeli; bir kartı açın, "Neden …/5?" kutusunda gerekçeler yazmalı.
- [ ] Eşleşmeler › Uyum › 4/5: yalnızca 4 ve 5 seviyeli eşleşmeler kalmalı.
- [ ] Bir portföyü Düzenle'ye girip telefonun geri tuşuna (ya da "← Geri"ye) basın: detaya dönmeli; oradan bir kez daha Geri listeye götürmeli.
- [ ] Veri girişi › Dosya: bir Excel yükleyip "✦ Yapay zekâ ile yorumla"ya basın; tüm satırlar yorumlanmalı, satır altlarında ayrı düğme olmamalı.
- [ ] Portföyler › Toplu düzelt: birkaç portföy seçip "Seçilenlerin kaynağı › Emlak grubu" deyin; kartlardaki kaynak değişmeli.

## v3.35 · 19 Ekim 2026 — Yetki belgesi (belge no, taşınmaz ID, bitiş), randevu kaydı ve İşlemler ekranı; Polaris işlemleri Anahtar'a taşındı

- Portföy formu: açılıp kapanan "Yetki belgesi" bölümü — yetkili portföy, yetki belge no, taşınmaz ID, bitiş tarihi. Detayda Yetki satırında görünür.
- Randevu ayrı kayıt: talep ya da portföy detayında "Randevular" kartı — tarih/saat, gösterim ya da görüşme, karşı taraf (eşleşmelerden), not. Sonuç sonradan girilir: Gerçekleşti / Gelmedi / İptal. Asistan da açabilir; kimin açtığı kayda geçer. Silme yok, yanlışsa İptal.
- İşlemler ekranı (Ayarlar › İşlemler, yalnızca ofis yöneticisi): kapanan satış / kiralama, bedel, ofis payı, paylaşılan, bana kalan, açıklama, reklamdan mı, isteğe bağlı talep ve portföy bağı. "Bana kalan" tahsilat ayına yazılır; tahsil edilmeyen işlem "bekleyen"de durur. Yıl seçimi ve aylara göre bana kalan tablosu.
- Polaris'teki işlemler (2024, 2025 arşivi ve 2026) Anahtar'a aktarıldı; geçmişte tahsilat tarihi = işlem tarihi alındı, böylece aylık toplamlar Polaris P&L ile birebir aynı. Polaris şimdilik değişmedi; bir sonraki adımda İşlemler ve P&L satır 3 Anahtar'dan okuyacak.
- Yeni tablolar: randevu, islem; kayit'a yetkiBelgeNo ve tasinmazNo (yalnızca ekleme, RLS açık). Yayından sonra "Kurulumu tamamla" düğmesine basılmalı.

**Demo'da test edilecekler**

- [ ] Bir portföyü Düzenle › "Yetki belgesi" bölümünü açın: belge no, taşınmaz ID ve bitiş girin, kaydedin; detayda Yetki satırında görünmeli.
- [ ] Bir talebin detayında "Randevular" › + Randevu: yarın 11:00 gösterim ekleyin, sonra "Gerçekleşti" deyin.
- [ ] Ayarlar › İşlemler: 2026'yı seçin; aylara göre bana kalan Polaris P&L satır 3 ile aynı olmalı. + Yeni işlem ile "tahsil edildi" işaretini kaldırıp bir işlem ekleyin: "Bekleyen"de görünmeli.
- [ ] Rol olarak görüntüle › Asistan: Ayarlar'da İşlemler görünmemeli; randevu ekleyebilmeli.

## v3.34 · 19 Ekim 2026 — Reklam kampanyaları: kampanya listesi, elle aylık harcama, kayıt sayısı ve kayıt başına maliyet

- Yönetim › Reklam kampanyaları (yalnızca ofis yöneticisi): Meta / Google / diğer kanal, kampanya adı ve isteğe bağlı bütçe ile kampanya açılır. Kampanya adı sonradan değişmez; bitince "Kapat" denir (geçmiş kayıt ve harcama kalır).
- Aylık harcama: Meta ve Google panelinden bakıp ay ay elle girilir (aynı aya yeniden girmek üzerine yazar, boş bırakmak satırı siler). Kampanya satırında kayıt sayısı, toplam harcama ve kayıt başına maliyet görünür.
- Kayıt formunda "Kampanya / liste" alanı açık kampanyaları önerir; kayıt kampanyaya ilk kaynak detayındaki ad ile bağlanır (ilk kaynak kilidi aynen geçerli). Reklam dışı kaynaklarda serbest metin kalır.
- Eski kayıtlarda yazılı reklam kampanya adları migration ile otomatik kampanya olarak açıldı (bütçe ve harcama sonradan girilir).
- Asistan kampanya adlarını seçebilir; bütçe ve harcamayı göremez, kampanya ekleyemez ya da değiştiremez (yeni yetki: kampanya.yonet).
- Yeni tablolar: kampanya, kampanya_harcama (yalnızca ekleme; RLS açık). Yayından sonra "Kurulumu tamamla" düğmesine basılmalı.

**Demo'da test edilecekler**

- [ ] Yönetim › Reklam kampanyaları: yeni kampanya ekleyin, "Aylık harcama" ile bu ayın tutarını girin; satırda harcama ve kayıt başı maliyet güncellenmeli.
- [ ] Yönetim › "rol olarak görüntüle" › Asistan: kampanya bölümü görünmemeli. Bir talep açıp İlk kaynak = Meta seçin: "Kampanya / liste" önerileri kampanya adlarını göstermeli.

## v3.33 · 19 Ekim 2026 — Eşleştirme puanı: şartı bilinmeyen (ör. elektrik) alta iner, kat tutmuyorsa liste sonu; kW = kVA = kwa; mülk türü süzgeci portföye uygulanır

- Talepte ŞART olan bir kriter portföyde bilinmiyorsa (elektrik gücü yazılmamış depo, m²'si olmayan ilan) her biri −15 puan ve en fazla 74. Örnek: "50 kW şart" talebine elektriği bilinmeyen 1.100 m² depo 83 → 72; elektriği 60 kW olan aynı depo 93 (Sunulabilir) ile en üstte. Eleme yok: "Sorulacak" etiketiyle listede kalır.
- Sıralama merdiveni: doğrulanmış 85–100 · şartsız bilinmeyen ≤ 84 · şartı bilinmeyen ≤ 74 · karşılanmayan istek ≤ 70 (eskiden 80) · kat tutmuyor ≤ 60 · uygun değil ≤ 40.
- Kat: "katta" / ara kat isteyen talebe giriş, zemin ya da son kat en fazla 60 (eskiden 80). Elenmez, listenin sonuna iner.
- Elektrik: kW, kVA, "kwa" eşit sayılır (eskiden kVA × 0,8). Portföyde güç alanı boşsa ilan başlığından / metninden okunur ("60 KVA" → "60 (ilan metninden)"); trafo kVA'sı da güç sayılır.
- Bina yaşı: "sıfırdan 7-8 yaşına kadar" artık ≤ 8 okunuyor (eskiden "sıfır" görülüp ≤ 0). "en fazla 10 yaş", "10 yaş altı" da üst sınır.
- Eşleşmeler › Filtrele › Mülk türü ve İşlem artık önerilen PORTFÖYÜN tipine uygulanır: "Daire / Dükkan" seçiliyken "Depo/Mağaza" talebine önerilen depolar görünüyordu (talebin alternatif tipi Dükkan olduğu için).
- Veri düzeltmesi (canlı): Kepez Dokuma dairesi 3+1 → 2+1; "sıfırdan 7-8 yaşına kadar" talebinde bina yaşı 0 → 8.
- Veritabanı şeması değişmedi.

**Demo'da test edilecekler**

- [ ] Eşleşmeler: elektrik "Sorulacak" olan depo eşleşmeleri 70'ler bandında, elektriği bilinen depolar üstte olmalı.
- [ ] Filtrele › Mülk türü: yalnızca Daire seçin → listede depo görünmemeli.
- [ ] Kepez 3+1 talebinde giriş / son kattaki daireler listenin sonunda (≤ 60).

## v3.32 · 18 Ekim 2026 — Asistan rolü; kaydın ilk kaynağı kilitli (reklam ve asistan performansı ölçülebilsin); ilk yanıt süresi

- Yeni rol: Asistan. Yardım ettiği danışmanın (ör. Özgür) talep, portföy ve kişileriyle çalışır: kayıt açar, günceller, not ve görev girer, eşleştirir. Açtığı kayıt ve kişiler yardım ettiği kişiye ait olur.
- Asistan kayıt ve kişi silemez, dışa aktaramaz, ofis ayarlarını (süreler, yapay zekâ, imza, roller, Benim ve ofisim) ve ilk kaynağı değiştiremez. Sunucu da reddeder; ekranda düğmeler gizli ya da kilitli.
- Yönetim › Kullanıcılar: rol listesinde Asistan; asistanın yanında "Yardım ettiği" seçimi. Asistan daveti kabul edilince daveti üreten kişiye yardım eder.
- İlk kaynak: kaydın işletmeye ilk geldiği kanal (Meta reklamı, Google reklamı, sahibinden ilan sahibini aradık, eski müşteri, referans, emlak grubu, portal…) ve kampanya / liste adı. Formda Kaynak'ın altında.
- İlk kaynak kayıt açılırken yazılır ve kilitlenir; boş kalmışsa bir kez doldurulabilir. Doluysa yalnızca ofis yöneticisi düzeltir ve her düzeltme eski değeriyle kayda geçer. Danışman ve asistan değiştiremez.
- İlk yanıt: kayda ilk arama / WhatsApp / görüşme / gösterim notu düştüğü an. Detay › Kaynak'ta ilk kaynak ve ilk yanıt süresi (ör. 12 dk) görünür.
- Eski kayıtların ilk kaynağı mevcut bilgilerden dolduruldu (müşteri kaynağı, kanal, havuz); tahmin edilemeyenler boş kaldı ve bir kez seçilebilir. Eski kayıtların ilk yanıtı en erken temas notunun tarihi.
- Arayüzden eklenmiş, sahibi boş kalmış özel kişiler ofis yöneticisine bağlandı (asistan, yardım ettiği kişinin rehberini görebilsin).
- Veritabanı değişikliği var: yayından sonra "Kurulumu tamamla" gerekir.

**Demo'da test edilecekler**

- [ ] Ayarlar › Yönetim › Demo: rol olarak görüntüle › Asistan. Kişiler'de birkaç kişi seçin: "Toplu sil" düğmesi çıkmamalı. Ayarlar'da ayarlar kilitli, Dışa aktar kapalı olmalı.
- [ ] Asistan rolündeyken reklamla gelen örnek talebi açıp Düzenle deyin: İlk kaynak 🔒 "Meta reklamı" olarak kilitli görünmeli; detayda İlk yanıt "12 dk".
- [ ] Asistan rolünde Yeni talep açın, İlk kaynak'ta "Sahibinden ilan sahibini aradık" seçin, kaydedin. Tekrar düzenleyin: alan kilitli olmalı.
- [ ] Platform yöneticisi rolüne dönün, aynı talebi düzenleyin: İlk kaynak değiştirilebilir olmalı ("düzeltme kayda geçer").
- [ ] Talebe Arama notu ekleyin: detayda İlk yanıt süresi görünmeli.
- [ ] Yönetim › Kullanıcılar: "Ofis asistanı" Asistan rolünde, yanında "Yardım ettiği: Özgür Özyurt".

## v3.31 · 15 Ekim 2026 — WhatsApp sohbeti artık .html ve .json dosyasıyla da içeri alınıyor; Kişiler'de birkaç harfle arama (sırasız kelimeler, Türkçe harf duyarsız, notlar ve telefon)

- WhatsApp HTML dışa aktarımı (tarayıcı eklentisinin "Sohbet Dışa Aktarımı" sayfası) okunuyor: yazar, mesaj, fotoğraf açıklaması, zaman, konum. Grup adı dosyanın içindeki başlıktan alınır. Medyalı / silinen mesajlar ön filtrede ayıklanır, yazarı yazılmayan art arda mesajlar önceki yazara bağlanır, alıntılanan eski mesaj yanıtın metnine karışmaz.
- WhatsApp JSON dışa aktarımı okunuyor: mesaj dizisi ya da { messages: [...] }; gövde / gönderen / zaman alanları farklı adlarla da tanınır (body, text, author, sender, timestamp, date…), "905…@c.us" numaraya çevrilir, kendi mesajlarınız "Ben" olarak görünür.
- .html ve .json; Veri girişi › Dosya yükle › WhatsApp, Gelen kutusu (yükleme ve e-posta eki), .zip içi ve Gmail köprüsünde kabul edilir. Biçim dosya adından değil içerikten tanınır.
- Örnek: 846 mesajlık "EMLAKÇILAR GRUBU ANTALYA" HTML dosyasından 817 mesaj okundu; 420 medya, 20 silinen, 75 kısa / emlak dışı, 71 tekrar ayıklandı, 231 ilan / talep adayı yapay zekâya gider.
- Kişiler araması: birkaç harf yeter ve kelimeler ayrı ayrı aranır ("meh dep" → notunda "depo" geçen Mehmet). Türkçe harf duyarsız ("ozgur" = "Özgür", "kirdar" = "Kırdar").
- Telefon: boşluk, tire, +90 ve baştaki 0 fark etmez ("0532 41", "532 41", "+90 532 41" aynı). Yalnız rakam yazılıp telefonda yoksa notlardaki sayıya bakılır ("2000" → "2000 m² depo").
- Aranan alanlar: ad, şirket, telefonlar, e-posta, referans, kişi notu, WhatsApp grupları, roller ve talep / portföy görüşme notları ("kiminle" bu kişi seçilmişse).
- Eşleşme kişi notunda ya da görüşme notundaysa kartta 📝 ile o cümleden kısa bir alıntı görünür.
- Kayıt formundaki kişi seçici de aynı aramayı kullanır.
- Veritabanı değişikliği yok.

**Demo'da test edilecekler**

- [ ] Veri girişi › Dosya yükle › WhatsApp sohbet dosyası › Dosya seç: EMLAKÇILAR GRUBU ANTALYA .html dosyasını seçin. Grup adı dosyadaki başlık olmalı; ön filtre tablosunda yaklaşık 817 mesaj / 231 aday.
- [ ] Aynı dosyayı Gelen kutusuna bırakın: WhatsApp kaynaklı adaylar listelenmeli, "Yapay zekâyla oku" düğmesi çıkmalı.
- [ ] Kişiler › Ara kutusuna bir kişinin adından 2–3 harf ve notundan bir kelime yazın (ör. "meh dep"): kişi listede, kartta 📝 alıntı.
- [ ] Telefonun son 4–5 hanesini boşluklu yazın: kişi bulunmalı. "ozgur" yazın: "Özgür" bulunmalı.

## v3.30 · 14 Ekim 2026 — Ana Sayfa'da Dikkat şeridi: süresi dolan ve yaklaşan kayıtlar en üstte, tek dokunuşla +30 ve Geri al; Benim ve ofisim tek satır; Acil talepler kısaldı

- Dikkat şeridi: selamlamanın hemen altında. Kırmızı = süresi dolan (eşleşmeden düşmüş), sarı = 5 gün içinde, gri = 14 gün içinde bitecek kayıt sayısı. Uyarı yoksa görünmez. Eskiden en alttaki özet gözden kaçıyordu.
- "Dolanlara +30 gün" düğmesi şeridin içinde: süresi dolan kayıtlar tek dokunuşla eşleşmeye geri döner; yanlışlıkla basılırsa "Geri al" eski tarih ve durumu geri yükler. "Gözden geçir" Süresi yaklaşanlar ekranını açar.
- Eşitleme çakışması uyarısı da şeride taşındı (ayrı sarı kutu kalktı).
- ★ Benim ve ofisim: telefonda dört kutu tek satır (eskiden 2×2) — Bugün panosu ekranın üst yarısına çıktı.
- Acil talepler: ilk 3 görünür, başlıkta sayı ve "Tümü" düğmesi.
- Geliştirme fikir raporu: docs/ANAHTAR_CRM_FIKIR_RAPORU_v3.30_14Ekim2026.md (araştırma ve öncelik sırası).
- Veritabanı değişikliği yok.

**Demo'da test edilecekler**

- [ ] Ana Sayfa: en üstte sarı/kırmızı Dikkat şeridi; sayılar Süresi yaklaşanlar ekranıyla aynı olmalı.
- [ ] Süresi dolan kayıt varken "Dolanlara +30 gün" → şerit kırmızıdan sarıya döner; "Geri al" → eski hâl.
- [ ] Telefonda Benim ve ofisim kutuları tek satırda.
- [ ] Acil talepler: 3 kart ve "Tümü".

## v3.29 · 14 Ekim 2026 — Fazla oda bütçe içindeyse sunulur; 'asansör şart' / 'havuz şart' olmazsa olmaz; Barınaklar Bulvarı bağlandı; veritabanı bağlantısı Hyperdrive havuzundan

- Oda: fazla oda artık elemez — fiyat bütçe içindeyse sunulur ('3+1 talebe 5+1, aynı bütçedeyse fazla odanın zararı yok'). Tam oda yine önde (bir fazla 0,9 · iki ve üstü 0,8 puan). Fiyatı bilinmiyorsa ya da talepte bütçe yoksa Koşullu: 'N oda fazla — bütçe içinde olduğu doğrulanamadı'. Eksik oda hâlâ elenir.
- 'Asansör şart', 'havuz olmazsa olmaz', 'mutlaka asansörlü': talepte olmazsa olmaz işaretlenir (yeni kriterler: Asansör, Havuz). Asansörü olmadığı bilinen portföy elenir, bilinmeyen Koşullu. Talep formundaki 'şart / esnek / sorulacak' düğmelerine de eklendi. Yalnızca 'asansörlü' yazan talepte şart sayılmaz.
- Barınaklar Bulvarı alt bölgesi Çağlayan ve Güzeloba'yı kapsıyor. Cadde / bulvar (Barınaklar, Işıklar) bir şerittir: portföy bulvarı kendisi belirtmişse tam uyum, yalnızca geçtiği mahallede ise Koşullu ve en fazla 80 ('bulvara yakınlığını sorun'). 'Fener, Barınaklar' talebine 'yanlış' dediğiniz üç Güzeloba dairesi bu yüzden 100 puan almıyor.
- Veritabanı bağlantısı: Cloudflare Hyperdrive (bağlantı havuzu, önbellek kapalı) — her istekte yeniden bağlantı kurulmaz. Hyperdrive hata verirse uygulama 10 dakika eski doğrudan bağlantıyla devam eder.
- Vercel: uygulama 3 Ekim'den (v3.14) beri Cloudflare'de; depoya bağlı eski Vercel projeleri her gönderimde derlemeye çalışıp başarısız oluyor ve e-posta atıyordu. Depoda Vercel otomatik yayını kapatıldı.

**Demo'da test edilecekler**

- [ ] 3+1 talebi açın: aynı mahallede bütçe içindeki 4+1 / 5+1 'Sunulabilir', ama tam 3+1'in altında.
- [ ] Talep formunda 'Asansör' düğmesini 'şart' yapın: asansörü 'Yok' olan portföy listeden düşer, bilinmeyen 'Koşullu' olur.
- [ ] Hızlı girişe 'Fener 2+1 asansör şart, satılık, 5 milyon' yazın: talepte Asansör 'şart' işaretli gelir.
- [ ] 'Fener, Barınaklar Bulvarı' talebinde Güzeloba dairesi 'Koşullu' ve 80 ya da altı; açıklamada 'bulvara yakınlığını sorun'.
- [ ] Birkaç kaydı arka arkaya kaydedin: kayıt eskisinden belirgin hızlı olmalı; 'Bağlantı koptu' çıkmamalı.

## v3.28 · 14 Ekim 2026 — Eşleştirme sizin kararlarınızla yeniden ayarlandı: ilçe sınırı, konum tavanı, konutta oda şartı, aynı kişi, birim kira; 'Bağlantı koptu' kaydetme hatası giderildi

- Ölçüm: koparıp 'yanlış' dediğiniz 34 ve müşteriye sunduğunuz 11 eşleşme motordan yeniden geçirildi. Sunulan 11'in 10'u aynı mahallede; 'yanlış'ların çoğu yakın mahalle ya da başka ilçe. Sonuç: 'yanlış'lardan Sunulabilir görünen 19 → 6, elenen 5 → 13; sunduklarınızın listedeki ortalama sırası 2,1 → 1,3.
- Konum: 'Sunulabilir' yalnızca istenen mahallede / alt bölgede / ilçede. Komşu mahalle en fazla 80 puan ve Koşullu; 1,5 km'ye kadar yakın mahalle en fazla 70; başka ilçedeki komşu mahalle 72. Başka ilçede komşu olmayan mahalle (Güzeloba talebine Altıntaş, Meltem talebine Kepez Dokuma) artık bölge dışı — 'bölge esnek' denirse gelir.
- Yalnızca ilçe isteyen talep ('Konyaaltı'): başka ilçeden yalnızca o ilçeye sınır komşusu mahalle (Koşullu). Talep hem ilçeyi hem o ilçeden mahalle saymışsa, sayılan mahalle ilçenin geri kalanından önde.
- Konutta oda sayısı olmazsa olmaz: 2+1 isteyene 1+1 ya da 4+1 gelmez; bir oda fazlası Koşullu. 'Oda esnek' denirse eski davranış.
- Aynı kişinin talebi ile portföyü eşleşmez (bir emlakçının kendi talebi ve kendi ilanı): 63 çift; biri 92 puanla birinci sıradaydı.
- Kirada m² başına 10 TL'nin altındaki fiyat (oda / birim fiyatı: '1000 m² depo · 1.200 TL') karşılaştırılmaz, 'toplam kirayı sorun' uyarısı çıkar.
- Kapalı alan: talebin alt m²'siyle aynıysa ayrı satır açılmaz ('Alan uygun · Kapalı alan uymuyor' çelişkisi); ayrı kapalı alan talebin alan toleransıyla karşılaştırılır.
- Puan: 'Koşullu' en fazla 84 — 85 ve üstü yalnızca sorulmadan sunulabilecek eşleşmede. Konutta talep m² vermemişse Alan 'istenmedi' (kırmızı %40 görünmüyordu).
- Bütçe aralığı: '6.500-7 milyon', '6 ila 7.500.000', '40-45 bin' alt sınırı da okunur; '15 mil' 15 milyon. Mevcut 7 talebin boş alt bütçesi kendi metninden dolduruldu.
- Antalya OSB alt bölgesi OSB 1–3. Kısım mahallelerine bağlandı (boştu).
- Kaydetme: 'Kaydedilemedi: Connection terminated unexpectedly' — kayıtlar 100'lük yerine 10'luk, kişiler 100'lük parçalarla gider (tek istek 30–40 sn sürüyor, Cloudflare'de kesiliyordu); sunucu bağlantı kopmasında kaydı bir kez kendisi yeniden dener; veritabanında olmayan konum (Antalya dışı ilçe) işlemi bozmadan anlaşılır mesajla reddedilir; arayüz 'Bağlantı koptu — yeniden deneniyor' yazar ve 3 sn'de yeniden dener.

**Demo'da test edilecekler**

- [ ] Bir Fener talebi açın: Çağlayan'daki portföy 'Koşullu' ve en fazla 80; Güzeloba en fazla 70; Altıntaş (Aksu) listede yok.
- [ ] 2+1 talebinin eşleşmelerinde 1+1 ve 4+1 yok; 3+1 'Koşullu' ve 84 ya da altı.
- [ ] Eşleşmeler ekranında 85 üstü puanların hepsi 'Sunulabilir'.
- [ ] Depo eşleşmesi detayında 'Alan (±%10) uygun · Kapalı alan uymuyor' çelişkisi görünmüyor.
- [ ] Birkaç kayıt düzenleyip arka arkaya kaydedin: 'Kaydedilemedi: Connection terminated' çıkmamalı; çıkarsa 'Bağlantı koptu — yeniden deneniyor' ve birkaç saniyede 'Kaydedildi'.
- [ ] TCPZ2H24 (Şirinyalı/Fener 2+1, 6,5–7 milyon) talebinin bütçesinde alt sınır görünüyor.

## v3.27 · 13 Ekim 2026 — Eşleştirme kalitesi: ofise daire önerilmez, segment dışı fiyat elenir, yıllık girilmiş depo kiraları yakalanır, güven göstergesi, mükerrer ilan tek satır

- Mülk tipi: Daire ↔ Ofis (ve Bina/Müstakil ↔ Otel) artık kendiliğinden eşleşmez; yalnızca talepte o tip alternatif olarak seçildiyse. Depo ↔ Üretim, Dükkan ↔ Restoran, Ofis ↔ Hizmet aynen sürer. Ölçüm: 50–55 m² ofis talebine 151 daire çıkıyor, gerçek ofisler 25. sıraya düşüyordu.
- Satışta bütçenin %30'unun altındaki fiyat elenir (35 milyonluk talebe 3,5 milyonluk daire). Kirada uygulanmaz: büyük bütçeli depo talebine küçük / ucuz depo meşru adaydır.
- Yıllık kira: kiralık depoda aylık birim kira 600 TL/m²'yi aşıyorsa fiyat yıllık sayılır (12'ye bölünür) ve kartta 'Kontrol' uyarısı çıkar. Canlı veride 11 ilan (çoğu aynı içe aktarmadan) yıllık kirayı aylık olarak taşıyordu; 31 iyi eşleşme gizleniyordu (ör. Yenigöl 1000 m², ayda 83–108 bin).
- İçe aktarma: başlık / açıklama / fiyatta 'yıllık kira', 'kirası yıllık', 'TL/yıl', 'yıllık peşin' geçen kiralık ilan YILLIK kaydedilir (portal tablosu, portal sayfası, WhatsApp mesajı). Birim kirası şüpheli olan satıra kontrol notu düşer.
- Güven göstergesi: her eşleşmede kaç kriterin gerçekten ölçüldüğü (ör. '5 kriterden 3'ü ölçüldü'). Güveni düşük eşleşme 'Sunulabilir' olamaz; kartta 'Az veri' rozeti.
- Eşleşmeler ekranı: az verili eşleşmeler varsayılan olarak gizli — başlıkta '+N az verili' ile tek dokunuşla açılır.
- Tip çelişkisi: talep metni başka tipi söylüyorsa ('—SATILIK ARSA—' yazıyor, tip Büro/Ofis) kayıt detayında ve eşleşme kartında 'Kontrol' uyarısı; eşleşme en fazla Koşullu.
- Mükerrer ilan: aynı ilan (tip, işlem, m², fiyat, oda, mahalle birebir) iki kez girildiyse eşleşme listesinde tek satır ve '+1 aynı ilan' rozeti. Kayıtlar silinmez.
- Kira her zaman AYLIK saklanır: yıllık girilen kira (form, tablo, WhatsApp, API) 12'ye bölünür, ödeme şekli 'Yıllık peşin' işaretlenir, yıllık tutar işlem notuna yazılır ('Kira yıllık isteniyor: 1.300.000 TL/yıl (aylık ≈ 108.333 TL)'). Talep bütçesi de aynı. Kirada 'Toplam' periyot aylık sayılır.
- Talepte istenen ama portföyde bilgisi olmayan özellik (ofis, rampa, elektrik…): eleme yok, ama her biri −4 puan (en çok −12), skor 85'i geçemez ve eşleşme 'sunmadan önce sor' (Koşullu) olur. Özelliği açıkça YOK olan portföy −8 (en çok −16). Böylece ofisi doğrulanmış depo üstte, bilgisi olmayan hemen altında, ofisi olmayan daha aşağıda. Kullanım amacı (müşterinin niyeti) sayılmaz.
- Depo / sanayide kapalı alan girilmemişse ilanın m²'si kapalı alan sayılır ('ilan m²'si' notuyla).
- Var / Yok hızlı cevap: eşleşme kartında ve detayında, bilinmeyen evet/hayır özellik (ofis, rampa, TIR girişi…) için mevcut 'Sorulacak' çipinin içinde iki küçük düğme. Mal sahibini arayınca tek dokunuşla portföye yazılır; o portföy tüm taleplerde doğru sıraya oturur.

**Demo'da test edilecekler**

- [ ] Eşleşmeler: başlıkta '+N az verili' düğmesi; dokununca liste büyür, 'Az verilileri gizle' ile geri döner.
- [ ] Bir ofis talebi açın (ör. Şirinyalı 50–55 m²): eşleşmelerde daire yok, yalnızca ofis / plaza.
- [ ] Kiralık depo talebi (bütçe 150 bin, Yenigöl): 'Yıllık kira' uyarılı Yenigöl 1000 m² depolar listede.
- [ ] Yıllık kirası aylık görünen bir depo portföyünün detayı: üstte 'Kontrol: … yıllık girilmiş olabilir'.
- [ ] 'SATILIK ARSA' yazan ama Ofis kayıtlı talep: detayda tip uyarısı; Düzenle'den Arsa yapınca arsa portföyleri eşleşir.
- [ ] Aynı ilanı iki kaynaktan girilmiş bir portföy: eşleşme kartında '+1 aynı ilan'.
- [ ] Kiralık portföy formunda periyodu 'Yıllık' seçip 1.200.000 girin, kaydedin: kartta aylık 100.000 TL, detayda 'Kira yıllık isteniyor' notu.
- [ ] 'Yenigöl, 1000–1500 m², ofisli depo' talebi: ofisi doğrulanmış depolar üstte (Sunulabilir), ofis bilgisi olmayanlar 85 ve altı (Koşullu, 'Sorulacak: Ofis').
- [ ] Bir depo eşleşmesinde 'Yükleme rampası? Var · Yok' çipinde Var'a basın: bildirim çıkar, puan güncellenir, çip kaybolur.

## v3.26 · 12 Ekim 2026 — ★ Benim kayıtlar süresiz; Süresi yaklaşanlar ayrı ekran (Toplu +30); kartta tek +30; Gelen kutusunda 7/15/30 gün; kart yanında paylaşım seçimi; Açıklama alanı; Görevler ekranı; açık kayıt (Pro altyapısı)

- ★ Benim kayıtlar süresiz: siz pasife alana ya da arşivleyene kadar açık kalır. Süre rozeti görünmez, süresi dolmuş Benim kayıtlar yeniden açılır; sunucunun gece "süresi dolanları pasife al" işi bunlara dokunmaz.
- Süresi yaklaşanlar: Ana Sayfa'daki uzun liste kalktı, yerine tek satır özet ("Süresi yaklaşanlar (N) · Listeyi aç · Toplu +30"). Ayrı ekranda 5 / 14 / 30 gün ve talep / portföy süzgeci, en üstte "Tümüne +30 gün"; kartların solundaki + ile seçip yalnızca seçilenlere de uzatılabilir.
- Kartlarda süre: süresi 5 gün ve altı kalan (ya da dolmuş) kayıtların kartında "+30 gün" düğmesi. Detay ve formdaki +60 / +90 gün düğmeleri kalktı; yalnızca +30 (ve tarih seç).
- Gelen kutusu: Son 7 gün · Son 15 gün · Son 30 gün · Tümü süzgeci (ilan tarihi; yoksa dosyanın geliş tarihi), yanında kayıt sayısı.
- Paylaşım: "Paylaş"a basınca her kartın solunda + düğmesi çıkar; tek tek seçilir, seçilenler vurgulanır. Tümünü seç / kaldır, kişi bilgisi seçeneği, Kopyala ve WhatsApp aynen kaldı; hazır metin "Metni gör" altında.
- Açıklama: talep ve portföy formunda Başlık'ın altında Açıklama alanı (2.000 harf). Kartta iki satır görünür, dokununca açılır / kapanır; detayda tamamı. Veritabanına yeni sütun eklendi.
- Kartta kişi tekrarı kalktı: kaynak etiketinde yazan kişi (ör. "Emlakçı · Ayşegül emlak", "Mülk sahibi · +90 530…") alt satırda bir daha yazılmaz.
- Görevler ekranı: menünün en sonunda. Bugün panosunun tamamı (15 sınırı yok): Geciken · Bugün · Bu hafta · Sonra · Tamamlananlar; Ara / Sunum / Yer göster / Belge süzgeci; + Görev.
- Pro sürüm altyapısı: açık kayıt. Cloudflare'de ACIK_KAYIT=1 yapılınca giriş ekranı "Giriş ya da ücretsiz deneme" olur; hesabı olmayan e-posta bağlantıya dokununca "Ofisinizi açın" formunu görür → kendi ofisi, ofis yöneticisi rolü, 14 gün Pro deneme. Değişken verilmedikçe kayıt kapalı (bugünkü gibi yalnızca davet).
- Veritabanı değişikliği VAR: "Kurulumu tamamla" bir kez basılmalı (kayit tablosuna aciklama sütunu).

**Demo'da test edilecekler**

- [ ] Canlıda açılışta "İlk kurulum" çıkarsa "Kurulumu tamamla"ya basın (açıklama sütunu).
- [ ] Ana Sayfa: en altta "Süresi yaklaşanlar (N)" tek satır; dokunun → ekranda "Tümüne +30 gün"; 5 / 14 / 30 gün çiplerini deneyin.
- [ ] Portföyler: süresi 5 gün ve altı kalan kartta +30 gün; bir ★ Benim kaydı açın → Geçerlilik "Süresiz".
- [ ] Portföyler › Paylaş: kartların solundaki + ile iki kayıt seçin → "Metni kopyala (2)".
- [ ] Yeni portföy: Başlık altına Açıklama yazın → listede kartta iki satır, dokununca açılır; detayda tamamı.
- [ ] Veri Girişi › Gelen kutusu: Son 7 / 15 / 30 gün süzgeci.
- [ ] Menü › Görevler (en sonda): Geciken / Bugün / Bu hafta grupları ve tür süzgeci.

## v3.25 · 11 Ekim 2026 — Bugün panosu (Ana Sayfa'da Benim ve ofisim kartında), İlgilenenler / gösterilenler alanı ve daha derli toplu formlar

- Ana Sayfa: "48 aktif talep, 298 portföy ve 127 sunulabilir eşleşme seni bekliyor" cümlesi kalktı. Yerine ★ Benim ve ofisim kartının içinde Bugün panosu var: geciken (kırmızı) · bugün · bu hafta, ilerleme çubuğu, ilk 5 görev açık, gerisi "Kalan N görevi göster"; günlük liste en çok 15 görev, fazlası sıraya girer.
- Her görevde üç düğme: Ulaşılamadı (yarına atar) · Görüşüldü (not + Yarın / 3 gün / 1 hafta / 1 ay / tarih; talep süresi görevinde +30/60/90 gün uzatma) · İlgilenmiyor (neden sorar; eşleşme görevinde eşleşmeyi koparır, talep süresinde talebi pasife alır). Ara / WhatsApp ve Google Takvim'e ekle düğmesi satırda.
- Görevleri sistem üretir: Bildirildi → 2 gün sonra yanıt al; Gösterim → ertesi gün izlenimi sor + 2 gün sonra geri dönüş al; Pazarlık → teklif takibi; Kapandı → kapora ve evrak; talep süresi 7 gün kala "hâlâ arıyor mu?"; portföyde 30 gün temas yoksa "mal sahibini ara, fiyatı teyit et"; yetki belgesi 10 gün içinde bitiyorsa uyarı; yeni sıcak eşleşme; fiyat düşünce daha önce ilgilenenler için "tekrar ara". Yalnızca ★ Benim / ◆ Ofisim kayıtları için.
- Eşleşme detayında Görüşüldü ya da Koparıldı seçilince "Bir sonraki iletişim ne zaman?" sorulur; seçilen gün panoya görev olarak düşer. + Görev ile elle görev eklenir.
- İlgilenenler (N): talep / portföy detayında varsayılan kapalı bölüm. Rehberden kişi + durum (İlgilendi · Sunuldu · Gösterildi · Teklif verdi · Anlaştı · Vazgeçti) + not. Kişi kartında "Gösterilen portföyler". Durum değişince pano görevi üretir. Eşleşme Takip düğmeleri de bu listeyi besler.
- Formlar: Teknik özelliklerde banyo, kat, bina yaşı gibi küçük sayılar dar kutu + − / + düğmesi oldu; alan ızgarası telefonda 2 sütun; etiketler ve kutular daha ince.
- Veritabanı değişikliği yok (Kurulumu tamamla gerekmez): görevler ve ilgilenenler ofis ayarları içinde saklanır. JSON yedeğe eklendi.

**Demo'da test edilecekler**

- [ ] Ana Sayfa: üstteki "seni bekliyor" cümlesi olmamalı; ★ Benim ve ofisim kartında Bugün panosu görünmeli (demo: 1 geciken + bugünkü görevler).
- [ ] Bir görevde Ulaşılamadı'ya basın → yarına gider; Görüşüldü → not yazıp 1 hafta seçin → görev tamam, yeni görev 1 hafta sonrasına; "İlgilenmiyor" → neden seçin → görev kapanır.
- [ ] Eşleşmeler › bir eşleşme › Takip: Görüşüldü → "Bir sonraki iletişim ne zaman?" çıkar; 3 gün seçin → panoda "Bu hafta" altında görünür. Gösterim'e basın → "Geri dönüş al" 2 gün sonraya düşer.
- [ ] Bir portföy detayı › İlgilenenler (0) kapalı gelir; açıp kişi ekleyin, başlıkta sayı artar; Kişiler › o kişi › Gösterilen portföyler.
- [ ] Talep ya da portföy formu › Teknik özellikler: Banyo sayısı / Bulunduğu kat kutuları dar, − ve + ile artıp azalıyor; telefonda iki sütun.

## v3.24 · 10 Ekim 2026 — Gelen Kutusu Veri Girişi'nin altında ve tarih gruplaması kalktı; yapıştırılan metinde de Gözden geçir süzgeçleri; her girişte Kaynak seçimi; başlıklar tek satırda; eşleşmede kişiye tek dokunuşla ulaşma; fotoğraf yüklemede 503 düzeltmesi

- Gelen Kutusu artık Veri Girişi'nin dördüncü sekmesi (Yapıştır · Dosya yükle · Gelen kutusu · Elle gir). Ayrı menü öğesi kalktı; onay bekleyen sayısı Veri Girişi'nin yanında rozetle görünür, Ana Sayfa kartı aynı yere götürür.
- Gelen Kutusu'nda tarihe göre gruplama kaldırıldı ("Dün · 1 kayıt / 8 Ekim · 3 kayıt…" gibi çok satır oluşturuyordu). Tek düz liste: Hazır olanlar en üstte, sonra fiyatı değişen, kontrol gerekli ve eksik olanlar; ilan tarihi her kartta yazar. Toplu çubukta "Hazırların tümünü ekle" eklendi; 60'ar 60'ar gösterilir.
- Veri Girişi › Yapıştır (ve Ana Sayfa'daki akıllı kutu): birden çok kayıt çıkınca WhatsApp dosyasındaki "Gözden geçir ve onayla" adımı burada da var — Hepsi · Hazır · Kontrol gerekli · Şemaya uymayan · Eklenen / atlanan; Hepsi · Portföyler · Talepler; Satılık + kiralık · Satılık · Kiralık; "Hazır olanların tümünü ekle · Tümünü seç · Seçilenleri ekle · Seçilenleri atla". Liste hazır olanlarla başlar. Eklediğiniz kayıtlar listeden kaybolmaz, "Eklenen / atlanan"a geçer; kalanlarla devam edersiniz.
- Kaynak seçimi: Emlak grubu · Sahibinden · Portal · Kendi portföyüm. Yapay zekâ / kurallar tahmin eder, siz her yerde değiştirebilirsiniz — tek kayıt kartında dört düğme, çoklu listede her satırda ve "Hepsi: …" ile tümüne, WhatsApp içe aktarma ve Gelen Kutusu kartlarında, kayıt formunda. Seçim kaydın İlan sahibi / Havuz / Geldiği kanal alanlarına birlikte yazılır; eşleşmelerdeki havuz sırası (Yetkili · CRM · Partner · Web ilanı) seçimle uyumludur.
- Üst satır: "← Geri" artık ayrı satır kaplamıyor, ekran başlığıyla aynı satırda (ör. ← Geri · Talepler · + Yeni talep; ← Geri · Eşleşmeler · 751 eşleşme · ⋯). Kayıt formunda iki geri düğmesi vardı (← Geri ← Vazgeç); yalnızca ← Vazgeç kaldı, başlıkla aynı satırda.
- Eşleşme detayı: talep ve portföy kartlarında kişiler ad, telefon ve Ara / WhatsApp düğmeleriyle; WhatsApp mesajı kayda göre hazır gelir. Talep kartının altında orijinal metin kısaca (3 satır; "Tamamını göster").
- Fotoğraf yükleme 503 hatası: fotoğraf artık sunucudan geçmeden doğrudan depoya (Supabase Storage) gider; sunucu yalnızca künyeyi yazıp tek kullanımlık yükleme bağlantısı verir. 1,5 MB'lık dosyanın Worker'da işlenmesi Cloudflare ücretsiz planın 10 ms işlemci sınırını aşıp 503 veriyordu. Doğrudan yükleme olmazsa eski yol kullanılır ve geçici 503 bir kez kendiliğinden yinelenir.
- Gmail köprüsü (v3.23 yamaları): işlenen posta AnahtarCRM etiketiyle gelen kutusundan kalkar; Drive'daki "AnahtarCRM Gelen" klasörüne bırakılan dosyalar da alınır; aynı konulu yeni posta eski konuşmaya eklense de işlenir (posta başına izleme).
- Veritabanı değişikliği yok (Kurulumu tamamla gerekmez).

**Demo'da test edilecekler**

- [ ] Menü › Veri Girişi › Gelen kutusu sekmesi: tarih başlıkları olmadan tek liste; en üstte Hazır kayıtlar; bir kartta Kaynak menüsünden "Kendi portföyüm" seçip Ekle → kayıt Kendi portföyüm olarak eklenmeli.
- [ ] Veri Girişi › Yapıştır › Örnek: WhatsApp sohbeti → Gönder: "Gözden geçir ve onayla" süzgeçleri görünmeli; Kiralık'a basın, "Hazır olanların tümünü ekle" → eklenenler "Eklenen / atlanan"a geçmeli, kalanlar listede kalmalı.
- [ ] Talepler'e gidip bir talebi açın: "← Geri" düğmesi "Düzenle" ile aynı satırda olmalı; Eşleşmeler'de ← Geri · Eşleşmeler · N eşleşme · ⋯ tek satırda.
- [ ] Bir eşleşmeyi açın: talep ve portföy kartlarında kişinin yanında Ara ve WhatsApp düğmeleri, talep kartının altında orijinal metin.
- [ ] Canlıda: bir portföye 3–4 fotoğraf ekleyin — 503 hatası çıkmamalı.

## v3.23 · 10 Ekim 2026 — Gelen kutusu (onay bekleyenler): Revy dökümü ve WhatsApp sohbetleri e-postayla ya da yüklemeyle tek havuza düşer; tarihe göre gruplu, kaynak süzgeçli, toplu ekle / atla, Tümünü temizle

- Yeni ekran: Gelen Kutusu (menüde; bekleyen sayısı rozetle, Ana Sayfa'da kartla görünür). Revy'den "Excel'e Aktar" ile aldığınız döküm ve WhatsApp'tan "Sohbeti dışa aktar" ile aldığınız .zip / .txt dosyaları burada ONAY BEKLER; onaylamadığınız hiçbir kayıt havuza girmez. Dosyayı e-postayla gönderir ya da ekrana bırakırsınız.
- Yığılmaya karşı: kayıtlar ilan / mesaj tarihine göre gruplanır (Bugün · Dün · gün gün, 14 günden eskiler ay ay); ilk iki grup açık, diğerleri kapalı gelir. Gruplama "Geliş günü" ya da "Kaynak" olarak değiştirilebilir. Süzgeçler: kaynak (Revy / portal · WhatsApp · Excel listesi), portal ya da grup adı, tür (Ticari · Konut · Arsa), işlem (Satılık · Kiralık · Devren), durum (Hazır · Kontrol gerekli · Fiyatı değişti) ve arama.
- Toplu işlem: Tümünü seç / Hazırları seç → Seçilenleri ekle ya da atla; her tarih grubunda "Hazırları ekle" ve "Grubu atla"; süzgeçle birlikte çalışır (ör. Konut → tümünü seç → atla). "Tümünü temizle" bekleyenlerin hepsini atlar ve dosyaları siler; havuza eklediklerinize dokunmaz.
- Mükerrer denetimi: havuzda zaten olan ilan, aynı ilanın başka portaldaki / başka gruptaki kopyası ve önceki dökümde de bulunan ilan gösterilmez (sayıları özet satırında; "Mükerrerleri göster" ile görülür). Atladığınız kayıt hatırlanır: Revy'den her gün döküm alsanız da aynı ilan bir daha sorulmaz ("Atla"dan hemen sonra "Geri al"; topluca "Atlananları geri getir").
- Fiyatı değişti: havuzdaki bir portal ilanı yeni dökümde farklı fiyatla gelirse ayrı durumda görünür (eski → yeni); "Fiyatı güncelle" kaydın fiyatını değiştirir ve değişikliği kaydın notlarına yazar.
- E-postayla gönderme: Gelen Kutusu › "E-posta kurulumu". Alan adı gerektirmeyen ücretsiz yol Gmail köprüsüdür: bir kez kurulan küçük Gmail ayarı, kendi adresinizin +anahtar takma adına (ornek+anahtar@gmail.com) gönderdiğiniz postaların eklerini 10 dakikada bir Anahtar CRM'e taşır. Kod, ofisinizin gizli anahtarıyla birlikte ekranda hazır gelir ("Kodu kopyala"). Alan adı Cloudflare'e bağlanınca her ofisin kendi adresi olur ve posta anında düşer (kod buna hazır: Worker e-posta işleyicisi).
- Sunucu dosyayı açmaz, yalnızca saklar (Supabase Storage, ayrı özel "gelen" kovası; ilk kullanımda kendiliğinden oluşur). Zip açma, Excel okuma, e-posta eklerini çıkarma ve mükerrer denetimi tarayıcıda yapılır — Cloudflare ücretsiz planın 10 ms işlemci sınırına takılmamak için. 45 günden eski dosyalar kendiliğinden silinir; bekleyeni kalmayan dosya kutudan kaldırılır.
- Revy dökümü okuması düzeltildi (gerçek 1.000 satırlık dökümle sınandı; 17 satır hatalı, 79 satır türsüz çıkıyordu → 0 hatalı): (1) "otoparklı" ya da "müstakil tapu" geçen ilanlar şemadan dönüyordu — WhatsApp mesajlarında da; (2) Arsa kategorisinde "Mülk türü" sütunu imardır: "Arsa / Villa", "Arsa / Konut" artık arsa (eskiden villa / daire oluyor, konut talepleriyle eşleşiyordu) ve imar durumu yazılır; (3) portal kategori adları birebir karşılanır (Spor Tesisi, Pazar Yeri, Apartman Dairesi, Düğün Salonu…); (4) türü yazılmamış ticari ilanda başlıktaki işletme adı okunur (kuaför, butik, market, oto yıkama…).
- Devren: Revy'nin "Devren mi" sütunu çoğu devren ilanda "Hayır" yazıyor; artık başlıktaki "devren / devir" de sayılır. "Devren kiralık" ilanında yazan tutar çoğunlukla devir bedelidir (36 m² butik, 580.000 TL): büyük tutar Devren Satılık (toplam) olur ve "aylık kira sorulmalı" notu düşülür; küçük tutar aylık kira kalır; belirsizse Kontrol gerekli.
- Veri kalitesi uyarıları (Kontrol gerekli): aylık kira 1.000.000 TL ve üstü ya da m² başına 5.000 TL ve üstü (devir bedeli / satış fiyatı olabilir), kira 5.000 TL altı ve satış 100.000 TL altı (eksik sıfır). Telefonda toplu işlem çubuğu artık üst başlığın arkasında kalmıyor.
- Veritabanı: migration 20261010100000_v323_gelen_kutusu — yalnızca ekleme (gelen_dosya, gelen_atlanan tabloları; ofis.gelenKod). Yayından sonra "Kurulumu tamamla" düğmesi çıkar, bir kez basılır.

**Demo'da test edilecekler**

- [ ] Menü › Gelen Kutusu: üç örnek dosyadan gelen kayıtlar tarih gruplarında (Bugün, Dün, …, ay ay) görünmeli; üstte "onay bekliyor / hazır / kontrol gerekli / fiyatı değişti" sayıları olmalı.
- [ ] "Ticari" ve "Kiralık" süzgeçlerine basın; sonra "Tümünü seç" → "Seçilenleri ekle". Kayıtlar Portföyler'e düşmeli, Gelen Kutusu'ndaki sayı azalmalı.
- [ ] Bir kartta "Atla" deyin, çıkan şeritten "Geri al" ile geri getirin. Bir tarih grubunda "Grubu atla" deyin.
- [ ] "Fiyatı değişti" sayısına dokunun: Pınarlı arsası 36.000.000 → 31.500.000 görünmeli; "Fiyatı güncelle" deyip "Havuzdaki kaydı aç" ile notu görün.
- [ ] "DEVREN KİRALIK FAAL KUAFÖR SALONU" kartı Devren Satılık ve 950.000 TL (toplam) görünmeli; "Bahçelievler'de kiralık dükkan" (2.500 TL) Kontrol gerekli olmalı.
- [ ] "Mükerrerleri göster": Eski Sanayi ofisinin Emlakjet kopyası "sahibinden.com kaynağında da var" diye listelenmeli.
- [ ] Kendi dosyanızla: Revy'den aldığınız Excel'i ve bir WhatsApp .zip dökümünü "Dosya ekle" ile yükleyin. 1.000 satırlık döküm birkaç saniyede listelenmeli.
- [ ] "Tümünü temizle…" → "Evet": kutu boşalmalı; Portföyler'e eklediğiniz kayıtlar yerinde durmalı. (Demo: Dosyalar › "Örnek dosyaları yeniden yükle".)
- [ ] "E-posta kurulumu": dört adım ve "Kodu kopyala" düğmesi görünmeli.

## v3.22.2 · 10 Ekim 2026 — Cloudflare ücretsiz plan: sunucu hataları (503) ve Kişiler ekranı donması giderildi; Google Kişiler eşitlemesi günde bir kez ya da elle

- Kişiler ekranı donması (7.800 kişi): liste artık 60'ar kişilik parçalarla çizilir (listenin sonuna yaklaşınca sıradaki parça kendiliğinden açılır; "Daha fazla göster" düğmesi de var). Eskiden 7.800 kartın hepsi birden çiziliyor ve her kart için tüm kayıtlar baştan taranıyordu (≈2,5 milyon karşılaştırma, her çizimde iki kez). Talep / portföy sayıları artık tek geçişte bir tabloya alınır; süzme ve sıralama yalnızca girdi değişince çalışır; arama yazarken kutu anında yanıt verir. Ada göre sıralama ortak bir Türkçe karşılaştırıcı kullanır (sonuç aynı, çok daha hızlı).
- Kayıt kuyruğu (her ekran geçişinde 7.800 kişi + tüm kayıt JSON'a çevriliyordu) artık yalnızca yeni / değişen nesneleri yeniden hesaplar.
- Google Kişiler eşitlemesi: uygulama açılınca ve 5 dakikada bir otomatik eşitleme KALDIRILDI. Sunucu zamanlayıcısı 15 dakikada bir yerine GÜNDE BİR (her sabah 08:00). Hemen istersen Kişiler › "Google ile eşitle" ya da Bağlantılar › "Şimdi eşitle". Uygulama açılınca yalnızca bağlantı durumu okunur.
- Eşitleme Google'ın "son eşitlemeden beri değişenler" anahtarını (syncToken) kullanır: rehber baştan taranmaz. Değişiklik yoksa tur yalnızca 2 dış istek yapar (anahtar yenile + artımlı çekim) ve veritabanındaki 7.800 kişiyi hiç okumaz; kişiler / etiketler yalnızca Google'dan değişen kişi geldiğinde yüklenir. Gönderilecek kişi yoksa ek sorgu yapılmaz.
- Eşitlemeden sonra arayüz tüm kişileri yeniden indirmez: yalnızca son yenilemeden sonra eklenen / değişen kişiler gelir (GET /api/durum?yalniz=kisiler&sonra=…). Kaydedilmemiş yerel düzenleme ve silme yine korunur.
- Kişi okumaları yalnızca arayüzün kullandığı sütunları çeker (Google anlık görüntüsü, etag, Notion alanları taşınmaz): 7.800 kişide ~3 MB gereksiz ayrıştırma biter. Cloudflare panelindeki "Exceeded CPU Time Limits" (270 hata) bu yüzdendi.
- Veritabanı değişikliği yok; "Kurulumu tamamla" gerekmez. Zamanlayıcı değişikliği (wrangler.jsonc) yayınla birlikte Cloudflare'e kendiliğinden uygulanır.

**Demo'da test edilecekler**

- [ ] Kişiler menüsüne girin: liste anında açılmalı, donma olmamalı; en altta "Daha fazla göster" ya da kaydırınca yeni kişiler gelmeli. Arama kutusuna yazarken takılma olmamalı.
- [ ] Uygulamayı kapatıp açın: Network'te yalnızca durum okuması olmalı; "senkron/calistir" isteği gitmemeli.
- [ ] Kişiler › "Google ile eşitle": değişiklik yoksa "Google eşit — değişiklik yok" çıkmalı ve birkaç saniyede bitmeli.
- [ ] Telefonda bir kişiyi Google'a kaydedip "Google ile eşitle" deyin: yalnızca o kişi gelmeli.

## v3.22.1 · 9 Ekim 2026 — Eşleşme denetimi düzeltmeleri: satış talebinde fiyat "bilinmiyor" hatası, tireli HARİÇ, "site içi olmayan", 7.5 M bütçe; Benim = Öncelikli fırsat; fotoğraf ve kaydetme güvenliği

- Fiyat "bilinmiyor" hatası: formda yeni kayıt "Aylık" periyotla açılıyordu; satılığa çevrilen talepte "Aylık 12.000.000" kalıyor, 11.750.000'lik satılık daire "? Bilinmiyor" ve ~60 puan çıkıyordu. Artık satışta (satılık, devren satılık, kat karşılığı, takas) fiyat her zaman toplam sayılır; formda işlem değişince periyot da değişir (satış → Toplam, kira → Aylık); kirada aylık ↔ yıllık 12 ile çevrilir. Aynı talep artık 100 puan, Sunulabilir.
- Canlı veritabanındaki 46 talep × 281 portföy (3.683 çift) motorla tek tek denetlendi; bulunanlar düzeltildi: (1) "( Hurma-Sarısu-Liman hariç)" tireli yazımda hariç hiç görülmüyordu → üçü de hariç, Konyaaltı aranır; (2) "Site içi olmayan" "site içinde istiyor" diye okunuyordu → istemiyor (site içi portföy Koşullu olur); (3) "Bütçe - 7.5 M", "max 7 m" okunmuyordu → 7,5 / 7 milyon; (4) "2.000-3.000 M2" alan aralığı bütçe sanılıyordu; (5) oda ya da m² bilgisi portföyde olmayan 10 eşleşme "Sunulabilir" görünüyordu → Koşullu (sunmadan önce sor).
- Eski kayıtlar açılışta kendiliğinden onarılır ve sunucuya yazılır: "hariç" yazan eski talepler (örn. Konyaaltı (Hurma, Sarısu, Liman hariç) talebinde Hurma'daki 92 puanlı eşleşmeler artık elenir), "site içi olmayan", mesajında yazdığı hâlde bütçesi boş kalmış talepler, satışta yanlış "Aylık" periyot. Yalnızca kaydın kendi mesajında kanıt varsa değişir.
- ★ Benim olan portföy ya da talep (WhatsApp grubundan "emlakçı / web ilanı" olarak gelse de) artık Öncelikli fırsat: komisyon bende kalır. ◆ Ofisim olan taraf aracısız sayılır. Tahmini komisyon da buna göre hesaplanır.
- Fotoğraf eklenemiyordu (bazen): portföy o anda sunucuya kaydedilmemişse yükleme 404 ile düşüyor, ekranda yalnızca "dosya açılamadı" yazıyordu. Artık yüklemeden önce kayıt gönderilir, gerekirse bir kez daha denenir; olmazsa gerçek neden yazılır. Ayrıntılı fotoğraf 1,5 MB'ı aşarsa kalite kendiliğinden düşürülür.
- Kaydetme güvenliği: sunucunun bir kez reddettiği kayıt (örn. yayın ile "Kurulumu tamamla" arasındaki dakikalarda) içeriği değişmedikçe bir daha gönderilmiyordu — sayfa yenilenince kayboluyordu. Artık 1 dakika sonra kendiliğinden yeniden denenir (5 kereye kadar; fotoğraf eklerken hemen). Sunucuya hiç ulaşmamış YENİ kayıt ve kişiler tarayıcıda yedeklenir, sayfa yenilense de geri gelip gönderilir.
- Veritabanı değişikliği yok; "Kurulumu tamamla" gerekmez.

**Demo'da test edilecekler**

- [ ] Yeni talep (formdan): işlemi Satılık seçin — Fiyat periyodu kendiliğinden Toplam olur. ≤ 12.000.000 bütçeli 3+1 talep, 11.750.000'lik 3+1 portföyle Kriter dökümünde Fiyat "✓ Uygun" görünmeli.
- [ ] Konyaaltı (Hurma, Sarısu, Liman hariç) talebini açın: başlık ve konumlar hariçli olmalı; Hurma / Liman portföyleri Uygun değil'e düşmüş olmalı.
- [ ] ★ Benim işaretli bir portföyün eşleşmeleri Eşleşmeler'de "Öncelikli fırsat" rozetiyle görünmeli (Fırsat › Öncelikli süzgecinde).
- [ ] Bir portföye fotoğraf ekleyin; eklenemezse çıkan mesaj nedenini söylemeli.

## v3.22 · 9 Ekim 2026 — Benim / Ofisim işareti ve süzgeci; "HARİÇ" bölge eşleştirmede; bütçesiz talebin puanı düzeltildi; portföy kartında küçük fotoğraf; skor süzgeci yatay şerit

- Benim / Ofisim: kendi talep ve portföyleriniz ★ Benim, ofis arkadaşlarınızınki ◆ Ofisim rozetiyle görünür. Tanıma kendiliğinden: gönderen telefonu ya da kayda bağlı kişinin telefonu sizin telefonunuzsa (portföy paylaşım imzasındaki telefon zaten sayılır), adınız ya da ofis / firma adı geçiyorsa. Ayarlar › en üstte "Benim ve ofisim": başka telefonlarınızı, ofis arkadaşlarınızın telefonlarını ve firma adını ekleyin — telefon yazın ya da kişi adını yazıp Kişiler'den seçin (ad + telefon birlikte gelir). Her kaydın sayfasında "Kimin?" seçicisiyle elle de işaretlenir (Benim · Ofisim · Başkası · Otomatik).
- Hızlı ulaşım: Ana Sayfa'da "★ Benim ve ofisim" kutusu (Talebim · Portföyüm · Ofisin talepleri · Ofisin portföyleri, sayılarıyla; dokununca liste o süzgeçle açılır). Talepler ve Portföyler'de tek satır çip: Tümü · ★ Benim · ◆ Ofisim · Diğer. Eşleşmeler'de "Kimin" seçicisi: Benim · Ofisim · Portföyüm (alıcı / kiracı arıyorum) · Talebim (mülk arıyorum).
- "HARİÇ" artık doğru anlaşılıyor: "Hurma, Sarısu HARİÇ" yazan talep Konyaaltı'nın geri kalanını arar, Hurma ve Sarısu'daki portföyler kesin elenir ("bölge esnek" denmiş olsa da). Eskiden hariç yerler konumdan çıkınca talep "il geneli"ne düşüyor, hatta metindeki yer adları yeniden okunup Hurma ARANAN bölge yapılıyordu (ekran görüntüsündeki 92 puanlı Hurma eşleşmesi). Talep başlığı "Konyaaltı (Hurma, Sarısu hariç) …" olur; hariç konum çipi üstü çizili görünür. "Kepez hariç", "… dışında", "… olmasın" da aynı kural. Formda her talep konumunda "hariç tut / dahil et" düğmesi var; "bölge listesini yapıştır" alanına "Hurma, Sarısu hariç" yazmak da çalışır.
- Bütçesiz talebin puanı: talepte bütçe (ya da portföyde fiyat) yokken bölge, oda ve m² tutunca puan 84–87'ye çıkıyordu — aynı talep bütçeyle 100 alıyordu, yani fiyatı hiç bilinmeyen eşleşme, bütçesi doğrulanmış çoğu eşleşmenin önüne geçiyordu. Artık fiyat karşılaştırılamayan eşleşmenin puanı 0,75 ile çarpılır: en iyisi 63–69'da kalır ("Skor ≥ 70" süzgecinin ve portföy edinme eşiği 80'in altında), Koşullu görünür, kartta "Eksik: talepte bütçe yok" yazar. Çarpan sırayı korur: m²'si de eksik olan daha aşağıda.
- Portföy kartında küçük fotoğraf: yüklü fotoğraf varsa kartın solunda tek küçük kapak görseli (birden çoksa köşesinde adet). Talepler / Portföyler listesinde, eşleşme kartının portföy tarafında ve eşleşme ayrıntısında. Kart ekrana girince yüklenir (uzun listede yüzlerce fotoğraf birden inmez).
- Skor süzgeci yeniden tasarlandı: sağ kenardaki dikey çekmece telefonda kartların ve süzgeç çiplerinin üstüne biniyordu. Artık seçici satırında dar bir "Skor" düğmesi var (İşlem · Fırsat · Kimin · Skor); dokununca aynı satırın üstünde sağa doğru yatay bir şerit açılır: kaydırıcı, geniş ekranda 50 · 60 · 70 · 80 · 90 hazır eşikleri, kalan eşleşme sayısı ve ✕. Listeyi örtmez, satır yüksekliği değişmez. Toplu işlemler (⋯) başlık satırına taşındı.
- Veritabanı: migration 20261009100000_v322_sahiplik_haric — yalnızca ekleme (kayit.isaret, kayit_lokasyon.haric); mevcut veriye dokunmaz. Yayından sonra "Kurulumu tamamla" düğmesi çıkar, bir kez basılır. Örnek veri yenilendi (yeni: T14 HARİÇ talebi, T15 bütçesiz talep, P14 benim portföyüm, P15 ofis portföyü).

**Demo'da test edilecekler**

- [ ] Ayarlar › "Benim ve ofisim": kaç kaydın sizin / ofisinizin olduğu yazar. Bir kişi adı yazıp önerilerden seçin; o kişinin kayıtları ◆ Ofisim olsun.
- [ ] Portföyler: üstteki "★ Benim" çipine basın — yalnızca sizinkiler (örnekte P14 Liman 3+1). "◆ Ofisim" sizinkiler + ofisinkiler (P15 Fener dükkan). Bir karta girip "Kimin?"den "Başkası" seçin, rozet kalksın; "Otomatik"e dönün.
- [ ] Ana Sayfa: "★ Benim ve ofisim" kutusundan Portföyüm'e dokunun, liste Benim süzgeciyle açılsın.
- [ ] Veri Girişi: "Hurma, Sarısu HARİÇ 3+1 satılık daire arıyorum 8 milyon" yapıştırın: başlık "Konyaaltı (Hurma, Sarısu hariç)", konumlarda Hurma ve Sarısu üstü çizili. Kaydedin; Hurma'daki portföy (P11) Uygun değil'e düşsün, Liman'daki (P14) gelsin. Örnek T14 talebinde de görebilirsiniz.
- [ ] Bütçesiz örnek T15 talebinin eşleşmeleri 70'in altında ve Koşullu olmalı; kartta "Eksik: talepte bütçe yok".
- [ ] Bir portföye fotoğraf ekleyin: Portföyler listesinde ve eşleşme kartında solda küçük kapak görünsün.
- [ ] Eşleşmeler (telefonda): "Skor" düğmesine dokunun, şerit satırın üstünde yatay açılsın, kartları örtmesin; kaydırın, sayı değişsin; ✕ ile kapatın. "Kimin" › Portföyüm deneyin.

## v3.21.2 · 8 Ekim 2026 — Eşleşmeler: kompakt süzgeçler ve yandan açılan skor çubuğu; filtre ve kaydırma konumu karta girip dönünce korunur; Konumlar, Bağlantılar, Yönetim Ayarlar içinde

- Eşleşmeler ekranında "tahmini komisyon ≈ …" toplam rakamı kaldırıldı (toplam tuhaf duruyordu). Komisyon her kartta rozetin yanında ve "Tahmini komisyon" sıralamasında duruyor.
- Filtre ve konum artık kaybolmuyor: bir eşleşme kartına (ya da talep / portföy / kişi kartına) girip "← Geri" deyince liste aynı süzgeçlerle, aynı sıralamayla ve ayrıldığınız kaydırma konumunda açılır — uzun listelerde kaldığınız yerden devam edersiniz. Eşleşmeler, Talepler, Portföyler, Kişiler ve İzleme ekranlarında geçerli. Süzgeçler "Temizle"ye ya da uygulamayı yenilemeye kadar durur; Talepler ve Portföyler birbirinin süzgecini görmez.
- Eşleşmeler ekranında süzgeçler çok daha az yer kaplıyor: İşlem (Tümü / Satılık / Kiralık / Devren) ve Fırsat önceliği (Öncelikli / Normal / Düşük) iki küçük açılır seçici olarak tek satırda; büyük "Fırsat önceliği" kartı ve ayrı işlem çip satırı kalktı. "Seç" ve "Listedekilerin tümünü kopar" ⋯ menüsüne alındı. Uygunluk çipleri (Uygun / Sunulabilir / Koşullu…) tek tıkla geçilsin diye tek satırlık ince çipler olarak yerinde duruyor.
- Skor süzgeci doğrudan ekranda: sağ kenarda ince bir "Skor" tutamağı durur; dokunun ya da sola kaydırın, dikey skor çubuğu açılır (parmakla yukarı-aşağı, 5'er puan; Sıfırla düğmesi; altında kaç eşleşme kaldığı). Dışına dokunarak ya da sağa kaydırarak gizlenir. Süzgeç açıkken tutamak renkli olur ve "Skor ≥ 70" yazar. Seçili skor, fırsat ve takip süzgeçleri aktif çip satırında da görünür; "Temizle" hepsini sıfırlar.
- Konumlar, Bağlantılar ve Yönetim ana menüden kalktı; Ayarlar'ın en üstündeki "Yönetim ve bağlantılar" bölümünde. Ayarlar menüde vurgulu kalır; eşitleme çakışması rozeti Ayarlar'da görünür. Google izin ekranından dönüş, Ana Sayfa daveti gibi mevcut yönlendirmeler aynen çalışır.
- Veritabanı ve sunucu değişikliği yok; yalnızca arayüz. "Kurulumu tamamla" gerekmez.

**Demo'da test edilecekler**

- [ ] Eşleşmeler: üstte "tahmini komisyon ≈ …" toplamı olmamalı; kartlardaki komisyon rozeti durmalı.
- [ ] Eşleşmeler: Filtrele'den Satılık seçin, "Sunulabilir"e basın, skor çubuğuyla ≥ 70 yapın, listede aşağı inip bir kartı açın, "← Geri": aynı süzgeçler ve aynı satırda olmalısınız.
- [ ] Eşleşmeler: sağ kenardaki "Skor" tutamağına dokunun (ya da sola kaydırın): çubuk açılır; parmağınızı yukarı-aşağı sürükleyin, kart sayısı değişsin; dışına dokunun, kapansın.
- [ ] Eşleşmeler: "İşlem" ve "Fırsat önceliği" seçicilerini deneyin; ⋯ menüsünden "Seç" ve toplu kopar çalışsın.
- [ ] Talepler / Portföyler / Kişiler / İzleme: süzgeç ya da arama yapıp bir karta girin, "← Geri": süzgeç ve konum korunmalı.
- [ ] Menü: Konumlar, Bağlantılar, Yönetim ana menüde yok; Ayarlar › en üstte "Yönetim ve bağlantılar" bölümünden açılıyor ve "← Geri" Ayarlar'a döndürüyor.

## v3.21.1 · 8 Ekim 2026 — Büyük Google rehberleri (binlerce kişi) için ilk içe aktarma düzeltmesi; Google yayını için gizlilik ve koşullar sayfaları

- Binlerce kişilik rehberde ilk eşitleme "Sunucu 503 / Connection terminated unexpectedly" ile duruyordu: tek istekte çok iş yapılıyordu. Artık rehber 100'erli sayfalarla, her istekte en çok 2 sayfa olmak üzere kısa turlarda alınır; ilerleme her sayfadan sonra saklanır.
- Bir tur geçici olarak hata verirse (503, kopan bağlantı) eşitleme durmaz; birkaç saniye sonra kaldığı yerden 3 kez yeniden dener.
- Herkese açık /gizlilik.html ve /kosullar.html sayfaları eklendi (Google'da uygulamayı yayınlamak ve doğrulama başvurusu için gerekli).

## v3.21 · 8 Ekim 2026 — Google ile bağlan: çift yönlü Google Kişiler eşitlemesi (canlıda çalışır), Notion bağlantısı gizlendi

- "Google ile bağlan" tek düğme: Bağlantılar ya da Kişiler ekranında düğmeye basın, Google'ın kendi izin ekranında hesabınızı seçip "İzin ver" deyin. Uygulamaya dönünce rehberiniz kendiliğinden içe aktarılır (ilerleme ekranda görünür). Anahtar kopyalama, ayar girme yok. Bu özellik canlıda ilk kez çalışıyor (önceki sürümlerde yalnızca demoda benzetimdi).
- Çift yönlü eşitleme — kurallar: Google'a (telefonunuza) kaydettiğiniz kişi Anahtar CRM'e düşer · Anahtar CRM'de elle eklediğiniz kişi Google rehberinize eklenir · bir tarafta ad, telefon, e-posta ya da şirketi düzeltirseniz diğer tarafta da düzelir · iki tarafta aynı alan farklı değiştiyse "çakışma" olarak size sorulur.
- Anahtar CRM'den silinen kişi Google'dan SİLİNMEZ. Kişi Google rehberinizde durur; bir sonraki eşitlemede Anahtar'a geri de gelmez. Fikir değiştirirseniz Bağlantılar › "Silinenleri yeniden getir". Uygulamada Google'dan kişi silen hiçbir kod yoktur (otomatik testle denetleniyor).
- Google'dan silinen kişi de Anahtar CRM'de kalır (talep / portföy bağı kopmasın); yalnızca Google bağı kopar, kartına not düşülür.
- Rehberiniz kirlenmez: Excel / CSV / WhatsApp ile TOPLU içe aktardığınız kişiler kendiliğinden Google'a gitmez. İstediklerinizi Kişiler › Seç › "Google'a gönder" ile ya da kişi kartındaki "Google'a gönder" düğmesiyle gönderirsiniz. Anahtar'daki notlar Google'a yazılmaz; Anahtar'da boşalttığınız bir alan Google'da silinmez; Google'daki kişinin diğer telefonları ve unvanı korunur.
- Bağlandığınız anda iki tarafta zaten farklı olan bilgiler toplu hâlde Google'a yazılmaz; yalnızca bağlandıktan SONRA Anahtar'da yaptığınız düzeltmeler gider. Gönderilmeyi bekleyen kişilerde "Google'a gönderilecek" rozeti görünür.
- Otomatik eşitleme: sunucu 15 dakikada bir, uygulama açıkken 5 dakikada bir eşitler; Kişiler ekranındaki "Google ile eşitle" beklemeden çalıştırır. Büyük rehberler 200'er kişilik sayfalarla, kaldığı yerden sürerek içe aktarılır (7.000 kişilik rehberde de zaman aşımı olmaz).
- Çok ofisli: her ofis kendi Google hesabını bağlar, ofisler birbirinin rehberini görmez. Bağlantıyı ofis yöneticisi kurar; içe aktarılan kişilerin sahibi bağlantıyı kuran kullanıcıdır.
- Güvenlik: Google şifreniz uygulamaya verilmez; kalıcı erişim anahtarı veritabanında şifreli durur; izin ekranından dönüş ofise imzalıdır (başka ofis adına bağlanılamaz). "Bağlantıyı kaldır" Google hesabınızdaki izni de geri alır; kişileriniz iki tarafta da kalır.
- Notion bağlantısı gizlendi: Bağlantılar ekranındaki Notion kartı, ana sayfadaki Notion daveti, durum göstergesindeki Notion ve otomatik Notion eşitlemesi kapalı. Kod ve veriler yerinde; tek satırla geri açılır (src/lib/ozellikler.ts).
- Platform kurulumu (yalnızca siz, bir kez): Google Cloud'da OAuth istemcisi açıp Cloudflare'e GOOGLE_CLIENT_ID ve GOOGLE_CLIENT_SECRET girilir — adım adım: docs/GOOGLE_BAGLANTI_KURULUMU_v3.21_8Ekim2026.md. Bu yapılana kadar canlıda düğme "henüz açılmamış" der; uygulamanın geri kalanı etkilenmez.
- Veritabanı: migration 20261008100000_v321_google_cift_yonlu — yalnızca ekleme (kisi.googleBekliyor sütunu, senkron_haric tablosu); mevcut veriye dokunmaz. Yayından sonra "Kurulumu tamamla" düğmesi çıkar, bir kez basılır.

**Demo'da test edilecekler**

- [ ] Menü › Bağlantılar: Notion kartı ve ana sayfada Notion daveti görünmemeli. "Google ile bağlan" → "İzin ver ve içe aktar": örnek rehber Kişiler'e geldi mi?
- [ ] Kişiler › + Yeni kişi (telefonlu) ekleyin: kartında "Google'a gönderilecek" rozeti çıkmalı. Bağlantılar › "Şimdi eşitle": alttaki "Google rehberi (benzetim)" kutusunda "Google'a eklendi" satırı görünmeli.
- [ ] Google'dan gelen bir kişinin adını ya da telefonunu düzeltin → "Şimdi eşitle": "Google'da güncellendi" satırı çıkmalı.
- [ ] Kişiler › Seç › Google rozetli bir kişiyi silin: uyarıda "Google rehberinizden silinmez" yazmalı. Bağlantılar'da "1 kişi Anahtar'dan silindi: Google rehberinizde duruyor" görünmeli; "Şimdi eşitle" deyince kişi geri GELMEMELİ. Sonra "Silinenleri yeniden getir" ile geri alın.
- [ ] "📱 Telefonda Google'a kişi kaydet (benzetim)" → "Şimdi eşitle": yeni kişi Kişiler'de göründü mü?
- [ ] "Çift yönlü" kutusunun işaretini kaldırın, yeni bir kişi ekleyip eşitleyin: Google'a hiçbir şey gitmemeli.

## v3.20 · 8 Ekim 2026 — Çok ofisli altyapı: ofisler, kullanıcılar, roller, davetle katılma ve Yönetim ekranı

- Uygulama artık birden çok emlak ofisini barındırabilir. Her talep, portföy, kişi, eşleşme, ayar ve fotoğraf bir ofise aittir; bir ofis başka ofisin verisini hiçbir ekrandan göremez, değiştiremez, silemez (sunucuda zorunlu, otomatik testlerle kanıtlı).
- Mevcut veriniz kaybolmaz: göçte "Özyurtlar Gayrimenkul" ofisi açılır, bugüne kadarki tüm kayıtlar ona bağlanır; siz platform yöneticisi olursunuz ve ofisiniz sınırsızdır.
- Üç rol: Platform yöneticisi (tüm ofisler, plan, deneme, askıya alma) · Ofis yöneticisi (kendi ofisinin kullanıcıları, ayarları, tüm kayıtları) · Danışman (kendi kayıtları + ofisin ortak portföyü). Yetkiler tek dosyada: src/lib/guvenlik/yetki.ts.
- Görünürlük: portföyler varsayılan olarak ofis ortak havuzunda; talepler ve kişiler kaydı girene özel, ofis yöneticisi hepsini görür.
- Giriş izni artık veritabanında: IZINLI_EPOSTALAR yalnızca acil durum anahtarı olarak kalır. Hesabı olmayan e-posta "Davet isteyin" mesajı görür.
- Davetle katılma: Yönetim ekranında üretilen bağlantı (14 gün geçerli, tek kullanımlık, isteğe bağlı e-postaya kilitli) açılınca kişi e-postasını doğrular ve doğrudan o ofise girer.
- Yönetim ekranı (menü › Yönetim): kullanıcılar (rol değiştir, kapat/aç), davet bağlantısı üret / iptal et, WhatsApp'ta gönder; platform yöneticisi için Ofisler: yeni ofis, 30 gün Pro deneme, Pro / Ücretsiz, askıya al.
- Üç plan tanımlandı — Ücretsiz: fotoğraf kapalı, 1 kullanıcı, günde 25 yapay zekâ yorumu, senkron ve föy kapalı · Pro: portföy başına 8 fotoğraf, 25 kullanıcı, günde 500 yorum, senkron ve föy · Pro+: Pro'nun hepsi + ofisler arası ortak havuz hakkı (portföy / talebi ortak havuza koyup başka ofislerinkilerle eşleşme; özelliğin kendisi sonraki sürümde). Platform yöneticisi her ofisin planını Yönetim ekranından seçer. Sınırların uygulamada zorlanması v3.22'de.
- Kurulum düzeltmesi: yeni sürüm yayınlandığında veritabanı henüz güncellenmemişken de "Kurulumu tamamla" çalışır (yalnızca IZINLI_EPOSTALAR listesindeki yönetici için).
- Ayarlar (geçerlilik süreleri, yapay zekâ, imza, roller) ofis başına ayrı; aynı telefon ya da ilan iki ayrı ofiste tutulabilir.
- Veritabanı: migration 20261007100000_v320_cok_ofis (ofis, kullanici, davet tabloları; ofisId sütunları; ofis içi benzersizlik). Canlıya almadan önce Supabase'de "Allow new users to sign up" açık olmalı (davetli yeni kişiler için); asıl kapı uygulamanın kullanıcı tablosudur.

**Demo'da test edilecekler**

- [ ] Menü › Yönetim: "Rol olarak görüntüle" ile Platform yöneticisi, Ofis yöneticisi ve Danışman görünümlerini karşılaştırın; danışman yönetim bölümlerini görmemeli.
- [ ] Ofisler › yeni ofis açın (ör. "Lara Emlak"), "30 gün Pro deneme" verin, sonra "Askıya al" deyin.
- [ ] Davet bağlantısı üretin: bağlantı ve "WhatsApp'ta gönder" düğmesi çıkmalı; Davetler listesinde görünmeli, İptal ile kapanmalı.
- [ ] Kullanıcılar listesinde asistanın rolünü Ofis yöneticisi yapın, sonra hesabını Kapat deyin.

## v3.19 · 7 Ekim 2026 — Eşleşme puanı eksik veriyi cezalandırıyor, fırsat önceliği (sahibinden ↔ müşteri), anahtar / İzleme, toplu kopar, çoklu oda, Veri Girişi'nde yapay zekâ

- Puanlama düzeltildi: m², oda sayısı ya da fiyat/bütçe karşılaştırılamıyorsa o bileşen artık "yok sayılıp" ağırlığı diğerlerine dağıtılmıyor; kararsız (0,4) puan alıyor. Eskiden yalnızca konum + tip eşleşince 86–91 puan "Sunulabilir" çıkıyordu. Fiyat karşılaştırılamıyorsa ya da iki çekirdek bilgi eksikse en fazla "Koşullu". Kartta "Eksik: …" olarak görünür; oda uyarısı yalnızca konutta çıkar.
- Fırsat önceliği: mülk sahibi / sahibinden portföy ↔ doğrudan müşteri talebi "Öncelikli"; bir taraf emlakçı "Normal"; emlakçı ↔ emlakçı "Düşük" (ikinci plan). Her kartta rozet + tahmini komisyon, Eşleşmeler ekranında fırsat kartı, kademe filtresi ve varsayılan sıralama (uygunluk → fırsat → skor). Komisyon varsayımı: satılıkta her taraftan %2, kiralıkta 1 aylık kira; emlakçı payı yarıya sayılır.
- Eşleşme kartı sadeleşti: Satılık/Kiralık ve mülk tipi bir kez, "4· Web ilanı" gibi numaralı katman etiketi kaldırıldı (kimin ilanı olduğu zaten rolde yazıyor).
- Anahtar (favori) ve İzleme ekranı: talep, portföy ve eşleşme kartlarında anahtar simgesi; işaretlenenler yeni İzleme ekranında toplanır. Veritabanı değişikliği gerekmez (arayüz ayarında saklanır).
- Toplu kopar: Eşleşmeler ekranında "Listedekilerin tümünü kopar", "Seç" modu ile seçilenleri kopar, Koparılan görünümünde "Tümünü geri al". Tek nedenle, tek kayıtta yazılır.
- Ara kat: portföy "ara kat" yazmasa da bulunduğu kat ve bina kat sayısından hesaplanır (1 ≤ kat < kat sayısı); karşılıyorsa kartta "4/9 · ara kat" görünür, karşılamıyorsa puan düşer.
- Taleplerde oda sayısı çoklu seçim ("2+1, 3+1"): form, filtre, puanlama (en iyi seçenek) ve metinden okuma ("2+1 veya 3+1"). Şema değişmedi.
- Mükerrer kontrolü sağlamlaştı: fiyat ±%3, m² ±%5 bandında aynı sayılır (eskiden bin TL yuvarlaması), aynı telefon farklı yazılmış adla da yakalanır, "Zaten var" nedeni okunur (tekrarNedeni).
- Veri Girişi: dosya yüklenince en üstte tek "✦ Yapay zekâ ile yorumla" düğmesi. Tablolarda eksik satırları hücrelerinden tamamlayıp listeyi günceller, kişi listesi / vCard'da rol önerir. Satır düğmesindeki "yorumlanacak metin yok" hatası giderildi (satırın hücreleri başlıklarıyla okunuyor). Yapay zekâ kapalıysa bedava kurallar çalışır.
- Kişiler: onay kutuları yalnızca "Seç" modunda; üstte tek ince araç satırı; ad ve telefona tam genişlik.

**Demo'da test edilecekler**

- [ ] Eşleşmeler → Fırsat önceliği kartından "Öncelikli"yi seçin; sahibinden portföy + müşteri talebi eşleşmeleri öne gelir.
- [ ] Bir kartta anahtar simgesine basın → İzleme ekranında görünür.
- [ ] Eşleşmeler → Seç → birkaç kart → Seçilenleri kopar; Koparılan görünümünden geri alın.
- [ ] Veri Girişi → Dosya yükle → örnek dosya → en üstteki "Yapay zekâ ile yorumla".

## v3.18 · 6 Ekim 2026 — Jargon sözlüğü genişledi, portal bağlantısından okuma, .md sohbet dosyası, dosya ekranında satır işlemleri

- Jargon sözlüğüne 20 yeni kural: eşyalı / eşyasız, güvenlikli site, jeneratör, balkon, teras, doğalgaz-kombi / yerden ısıtma / merkezi, bahçeli, imarlı, tarla vasıflı, cephe yönü (güney / kuzey / doğu / batı) ve nota düşenler (sorunsuz, hisseli, yatırımlık-getiri, teslim-inşaat aşaması, toplu taşımaya yakın, okula yakın, manzaralı).
- Portal bağlantısından okuma: grupta çoğu ilan yalnızca bağlantı olarak paylaşılıyor. Sahibinden / Emlakjet / Hepsiemlak adresindeki mülk tipi, satılık-kiralık ve oda sayısı artık okunuyor.
- WhatsApp gürültü temizliği: "güvenlik kodu değişti", [Görsel], [Video], [Sesli mesaj], silinen mesaj ve alıntı satırları ayrıştırmadan önce metinden çıkarılıyor.
- Ölçüm (gerçek grup dökümü, 1.376 emlak mesajı): yapay zekâsız tam çözülen mesaj oranı %51'den %60'a çıktı.
- WhatsApp sohbet dosyası artık .md biçiminde de yüklenebilir (tarih başlıklı Markdown dışa aktarımı); .txt, .md ve .zip birlikte kabul ediliyor.
- Dosya içe aktarma: satır başına Düzenle · Ekle · Atla düğmeleri ve "Yapay zekâya yorumlat" (tablo sütunlarından çıkmayan bilgiyi serbest metinden tamamlar; sonuç doğrudan kaydedilmez, forma taşınır).
- Dosya içe aktarmada Satılık + kiralık / Satılık / Kiralık / Devren hızlı filtresi; atlanan satırlar listeden düşer, tek tuşla geri getirilir.
- Cloudflare: wrangler.jsonc içine keep_vars eklendi — panelden elle girilen değişkenler artık her yayında silinmiyor.

**Demo'da test edilecekler**

- [ ] Yalnızca bir sahibinden bağlantısı yapıştırın: mülk tipi, satılık / kiralık ve oda sayısı kendiliğinden dolmalı.
- [ ] WhatsApp'tan .md olarak aldığınız bir dışa aktarımı Veri girişi › Dosya yükle ile açın: mesajlar ve tarihler doğru okunmalı.
- [ ] Excel / CSV ilan listesi yükleyin: üstte Satılık / Kiralık filtresini, satırlarda Düzenle · Ekle · Atla ve ✦ Yapay zekâya yorumlat düğmelerini deneyin.
- [ ] "Eşyalı, güvenlikli site, doğalgaz kombi, güney cepheli" içeren bir ilan yapıştırın: bu alanların işaretlendiğini görün.

## v3.17 · 6 Ekim 2026 — Emlak jargon sözlüğü, eksik veri cezası, Google Contacts CSV içe aktarma (paketli)

- Emlak jargon sözlüğü (docs/emlak_jargon.md + src/lib/ai/jargon.ts): kurallar yapay zekâdan önce çalışır, böylece yapay zekâ çağrısı ve kota harcaması azalır.
- Fiyat okuma: '17 MTL' = 17.000.000 · satılıkta '15.5 TL' = 15.500.000 · '13500 000' = 13.500.000 · kirada '25 bin' = 25.000. Telefon numaraları fiyat sanılmaz.
- Kat jargonu: '8/9' (9 katlının 8'i), '12/6', '3. kat', '5 katlı', 'katta' / 'arakat' (ara kat), 'yüksek giriş' / 'zemin' (giriş katı), 'son kat', 'bodrum'. Talepte çoklu kat alanına, portföyde bulunduğu kat alanına yazılır.
- Teknik jargon: SIFIR = bina yaşı 0, '15 yıllık' = 15, '0.70 emsal', krediye uygun, takaslı, iskanlı, ebeveyn banyolu, kapalı otopark, havuzlu, asansörlü, site içinde, deniz manzaralı, dubleks, tek tapu tek imza.
- Alan karşılığı olmayan jargon (yabancıya satışa uygun, Eminevim, kapalı portföy, paylaşıma açık, kentsel dönüşüm, GES'e uygun, marjinal rapor, amerikan mutfak…) kaydın notuna yazılır — bilgi kaybolmaz.
- Eşleştirme: eksik veri cezası. Yalnızca ilçe ve fiyata bakılarak yüksek skor çıkmaz; kartta 'Genel özellikler eksik, tamamlayın' uyarısı ve hangi alanların eksik olduğu görünür.
- Google Contacts / Outlook CSV'si artık kişi listesi olarak tanınır: ad, telefon, ikinci telefon, e-posta, şirket, unvan, not ve etiketten rol ayrıştırılır (önceden yalnızca ad ve telefon alınıyordu).
- Büyük kişi dosyaları 500'erli paketler halinde yazılır (7.000 kişilik dosyada sunucu zaman aşımına düşüyordu); ilerleme ekranda görünür. Eksik ya da hatalı numaralar satır numarasıyla uyarı listesinde toplanır, kişi yine de eklenir.
- Aynı numaradaki kişi ikinci kez açılmaz: var olan kişinin boş alanları (e-posta, şirket, not) doldurulur, rolleri birleştirilir.
- Kişiler listesinde hızlı düzenlemeye 'Açıklama / notlar' alanı eklendi.

**Demo'da test edilecekler**

- [ ] Yapıştır kutusuna 'Lara 8/9 katta 2+1 SIFIR bina full krediye uygun takaslı 15.5 TL' yazın: kat 8/9, bina yaşı 0, krediye uygun ve takas işaretli, fiyat 15.500.000 çıkmalı.
- [ ] 'Vatandaşlığa uygun kapalı portföy' içeren bir ilan yapıştırın: bu ifadeler kaydın notuna düşmeli.
- [ ] Google Contacts'tan dışa aktardığınız CSV'yi Veri girişi › Dosya yükle ile açın: e-posta, şirket, not ve etiketlerin göründüğünü, büyük dosyada paket ilerlemesinin aktığını kontrol edin.
- [ ] Yalnızca ilçe ve fiyatı olan bir talep–portföy çiftine bakın: eşleşme kartında 'Genel özellikler eksik, tamamlayın' uyarısı çıkmalı ve skor %90'a ulaşmamalı.

## v3.16 · 6 Ekim 2026 — Her ekranda Geri, kişi rolüne göre filtre, derli toplu Kişiler filtresi, kaynak ve geri sayım düzeltmeleri

- Her ekranda '← Geri': bir önceki ekrana döner (hangi yoldan geldiyseniz oraya). Ekranlara özel geri düğmeleri kaldırıldı.
- Kişiler: dağınık filtre çipleri tek bir 'Filtrele' menüsünde toplandı (Rol · Kaynak · Kayıt ve telefon); seçilenler arama satırının altında çip olarak görünür, tek tuşla temizlenir.
- Kişi rolüne göre filtre artık Talepler, Portföyler ve Eşleşmeler ekranlarında da var (kayda bağlı kişinin rolü: Alıcı, Yatırımcı, Emlakçı…).
- Eşleşmeler: ana ekranda Tümü / Satılık / Kiralık / Devren hızlı filtresi. 'Filtre neye uygulansın' seçimi kaldırıldı — filtre artık talep ve portföy tarafına birlikte uygulanır. Detaylı filtredeki 'Kişi' bölümü kaldırıldı (rol filtresi yeterli).
- Ayarlar › Kişi rolleri kompaktlaştı: kapalı açılır bölüm, kaydırılabilir rol listesi.
- Kaynak otomasyonu: WhatsApp ve benzeri kaynaklardan gelen portföylerde artık 'Kendi portföyüm' otomatik seçilmez. Emlakçı grubundan gelen kayıt 'İlan sahibi: Emlakçı' + 'Partner portföyü' olur, kişi de 'Emlakçı' rolüyle açılır; sahibinden olduğu yazılıysa dokunulmaz. 'Kendi portföyüm' yalnızca elle girişte ya da malik olduğu belliyse seçilir.
- Geri sayım (TTL): içe aktarılan portföylerde süre ilanın yayın tarihinden değil, kaydın sisteme girdiği günden başlar. Eski ilan uyarısı durur.
- İçe aktarma gözden geçirme: Hazır adaylar zaten üstte; yanına Satılık / Kiralık hızlı filtresi eklendi (talep/portföy ve durum filtreleriyle birlikte).
- Talepler ve Portföyler ekranında 'Listeyi paylaş': seçtiğiniz (ya da tüm) kayıtlar hazır metne dönüşür, kopyalanır veya WhatsApp'a verilir. Kişi adı ve telefonu isteğe bağlı, varsayılan olarak çıkmaz.
- Formda 'Teknik özellikler' bölümü Lokasyon'un hemen altına alındı. Kayıt detayında 'Portallarda ara' bölümü katlanır ve kapalı başlar.
- Cloudflare: wrangler.jsonc içine keep_vars eklendi — panelden elle girilen değişkenler (DATABASE_URL, SUPABASE_*, IZINLI_EPOSTALAR, AI_API_KEY) artık her yayında silinmiyor.
- Belgeler: README'ye 'Veritabanı değişiklikleri nasıl uygulanır?' bölümü eklendi (şema → migration → Supabase akışı, otomatik olan ve olmayan adımlar).

**Demo'da test edilecekler**

- [ ] Herhangi bir kayda girip '← Geri' deyin: geldiğiniz listeye dönmeli. Kişi → kayıt → eşleşme gibi uzun bir yolda da adım adım geri gitmeli.
- [ ] Kişiler › Filtrele: rol, kaynak, kayıt ve telefon filtrelerinin tek menüde olduğunu görün; seçince üstte çip çıkmalı.
- [ ] Eşleşmeler: Satılık / Kiralık düğmeleriyle süzün; Filtrele › Kişi rolü ile 'Yatırımcı' seçip sonucu görün.
- [ ] WhatsApp sohbet dosyası aktarın: gelen portföyde 'İlan sahibi: Emlakçı' ve 'Partner portföyü' görünmeli, 'Kendi portföyüm' olmamalı.
- [ ] Excel/CSV ile eski tarihli bir ilan aktarın: geri sayım bugünden başlamalı (ilan tarihinden değil).
- [ ] Talepler › 'Listeyi paylaş': metni kopyalayın; kişi bilgisi kutusunu işaretleyince ad ve telefon eklenmeli.

## v3.15 · 5 Ekim 2026 — Çoklu kat, takasa açık, dinamik kişi rolleri, Kişiler'de toplu işlemler; 3 arayüz hatası düzeltildi

- Düzeltme: sağ üstteki 'Kaydedildi ✓' göstergesi artık ekranda takılı kalmaz; kayıttan sonra 3 saniye görünüp kaybolur (açılışta hiç görünmez). 'Kaydediliyor…' ve hata mesajları çözülene kadar kalır.
- Düzeltme: Veri girişi / içe aktarma ekranından bir kaydı (Excel-CSV satırı ya da yapay zekâ kutusu sonucu) forma açıp 'Vazgeç' ya da 'Kaydet' deyince genel listeye değil, geldiğiniz ekrana dönülür; yüklü dosya, ayrıştırılmış satırlar ve seçimler yerinde kalır (menüden girişte sıfırlanır).
- Düzeltme: Eşleşme kartlarında mülk tipinin yanında işlem tipi rozeti (Satılık / Kiralık / Devren) gösterilir.
- Çoklu kat: talepte istenen kat tek seçim yerine çoklu seçim (Bodrum, Giriş/Zemin, 1–10. kat, Ara kat, Son kat). Eşleştirme: seçeneklerden biri portföyün katına uyuyorsa karşılanır; ara/son kat binanın kat sayısına göre hesaplanır. Eski tek değerli talep katı da okunur. Liste filtresinde de çoklu kat var.
- Takasa açık: portföy ve talep formlarında Evet / Hayır; detayda gösterilir; liste filtresinde 'Takas'; eşleştirmede iki taraf da takasa açıksa puana +3 bonus (uygunluk kararını değiştirmez).
- Kişi rolleri: 11 rolün tamamı (Alıcı … İş ortağı) tüm filtre ve seçicilerde. Ayarlar › Kişi rolleri: koda dokunmadan yeni rol ekle, yeniden adlandır, kullanılmayan özel rolü kaldır.
- Kişiler: her kişinin yanında onay kutusu + onaylı 'Toplu sil'; listeden hızlı düzenleme (ad, telefon, şirket, e-posta, roller); arama e-posta, referans ve rol adını da tarar; yeni filtreler: rolü yok, talebi / portföyü / kaydı olmayanlar, telefonu olan / olmayan.
- Veritabanı: migration 20261005090000_v315_kat_takas_roller — mulk_ozellik.istenenKatlar (metin dizisi; eski talep katları taşınır), kayit.takasaAcik, kisi.roller enum dizisinden metin dizisine (mevcut roller aynen korunur). Özel rol tanımları Ayar tablosunda 'roller' anahtarıyla durur.

**Demo'da test edilecekler**

- [ ] Canlıda bir portföy kaydedin: sağ üstte 'Kaydedildi ✓' çıkıp ~3 saniye sonra kaybolmalı; sayfayı yenileyince açılışta görünmemeli.
- [ ] Veri girişi › Dosya yükle: bir Excel/CSV yükleyin, 'Formda düzelt ve kaydet' › 'Vazgeç': aynı ekranda yüklü satırlar durmalı. Aynısını Yapıştır sekmesinde 'Düzenle' ile deneyin.
- [ ] Bir talepte Giriş + 3. kat + Ara kat seçip kaydedin; 3. katta bir portföyle eşleşmede 'Kat' satırı ✓ olmalı.
- [ ] Aynı talebi ve bir portföyü 'Takasa açık: Evet' yapın: eşleşme detayında 'Takasa açık' satırı ve +3 puan görünmeli. Listede Filtre › Takas çalışmalı.
- [ ] Ayarlar › Kişi rolleri: 'Banka personeli' ekleyin; Kişiler filtresinde ve kişi formunda görünmeli.
- [ ] Kişiler: iki kişiyi onaylayıp 'Toplu sil': sayıları gösteren onay çıkmalı; ✎ Düzenle ile ad / rol değiştirin.

## v3.14 · 3 Ekim 2026 — CANLI SÜRÜM: Cloudflare + Supabase üzerinde çalışır; giriş, sunucuda kayıt, fotoğraf ve yapay zekâ canlı; uygulama adı anahtarcrm

- Canlı uygulama: aynı ekranlar, veri artık Supabase'de (Frankfurt). Açılışta e-posta ile giriş (şifresiz, tek kullanımlık bağlantı); yalnızca izin listesindeki e-postalar girebilir.
- Her değişiklik kısa bir bekleyişten sonra kendiliğinden sunucuya yazılır; sağ üstte 'Kaydedildi ✓' göstergesi. Bağlantı koparsa değişiklikler bellekte durur, yeniden denenir; sekme kapatılırken kaydedilmemiş iş varsa uyarılır.
- Fotoğraflar Supabase Storage'daki özel kovada (1 saat geçerli imzalı bağlantı); yapay zekâ çağrıları sunucu üzerinden (anahtar tarayıcıya inmez), sağlayıcı Ayarlar › Yapay zekâ'dan seçilir.
- Ayarlar › Hesap ve veri: çıkış, yapay zekâ anahtarı durumu, demodan alınan 'Tam yedek (JSON)' dosyasını canlıya yükleme (tekrar yüklemek zarar vermez).
- Canlıda demo parçaları gizli: örnek veri / sıfırla / Notion-Google benzetimi. 'Bugün' artık gerçek tarih (demoda sabit 30 Eylül 2026'ydı).
- Güvenlik: tüm tablolarda satır düzeyi güvenlik (RLS) açık; veritabanına herkese açık anahtarla erişilemez. Haftalık otomatik yedek Supabase Storage'daki özel 'yedekler' kovasına gider (son 12).
- Veritabanı: yeni migration 20261003100000_v314_rls_tum_tablolar (yalnızca RLS). Uygulama adı: anahtarcrm (Cloudflare Worker, paket, migration kayıt tablosu).

**Demo'da test edilecekler**

- [ ] Canlı adresi açın: giriş ekranı gelmeli; e-postanıza gelen bağlantıya dokununca uygulama açılmalı.
- [ ] Yeni portföy ekleyin, sağ üstte 'Kaydedildi ✓' görünmesini bekleyin, sayfayı yenileyin: kayıt durmalı.
- [ ] Ayarlar › Hesap ve veri: demodan indirdiğiniz yedeği yükleyin; talep ve portföy sayıları gelmeli.
- [ ] Bir portföye fotoğraf ekleyin, sayfayı yenileyin: fotoğraf durmalı; 'Portföy paylaş' föyünde görünmeli.
- [ ] Ayarlar › Yapay zekâ › 'Bağlantıyı dene': 'Yanıt geldi' çıkmalı (Cloudflare'de AI_API_KEY tanımlıysa).

## v3.13 · 3 Ekim 2026 — Portföy paylaş düğmesi en üstte; konum bölümü yukarıda; telefonda arama kutusu tam genişlik

- Portföy sayfası: 'Portföy paylaş' ve 'Düzenle' düğmeleri en üst satıra, '← Portföyler'in sağına alındı (üst sağ boştu). Paylaş penceresi aynı: PDF, görsel (JPG) ve kopyalanabilir metin; altında imzanız (varsayılan Özgür Özyurt · 0530 936 54 27, Ayarlar › Paylaşım imzası'ndan değişir).
- Fotoğraf ekleme (portföy başına 8) ve portföy paylaşımı v3.10'daki gibi yerinde; bu sürümde yeniden denenip doğrulandı.
- Portföy ve talep sayfasında Lokasyon bölümü özet kartının hemen altına alındı (önceden kişiler ve notlardan sonraydı).
- Telefonda liste üstü: arama kutusu kendi satırında tam genişlikte; Acil, Filtrele ve sıralama düğmeleri altındaki satırda.

**Demo'da test edilecekler**

- [ ] Bir portföyü açın: en üst sağda 'Portföy paylaş' düğmesine basın, PDF ve Görsel (JPG) indirin.
- [ ] Aynı sayfada 'Fotoğraflar' bölümünden 3–4 fotoğraf ekleyin, sonra yeniden paylaşın: föyde fotoğraflar görünmeli.
- [ ] Telefonda Portföyler listesinde arama kutusuna yazın: kutu tam genişlikte olmalı.

## v3.12 · 2 Ekim 2026 — Telefonda klavye ve dosya seçme düzeltmeleri; WhatsApp içe aktarma artık kurallarla anında okuyor, 'Hazır' önde sıralıyor; metin ayrıştırma hataları düzeltildi

- Telefonda klavye: bir yazı alanına dokununca alt menü çubuğu ve sabit 'Kaydet' düğmesi kaçar, alan klavyenin üstünde görünecek yere kaydırılır. Önceden bu iki çubuk yazdığınız yeri ve konum önerilerini örtüyordu.
- Veri girişi › Dosya yükle › WhatsApp: sürükle-bırak alanına ek olarak 'Dosya seç (.txt / .zip)' düğmesi eklendi (telefonda alana basınca dosya seçici açılmıyordu). Excel / CSV tarafındaki düğmede de dosya türü kısıtı kaldırıldı (bazı telefonlarda dosyalar gri görünüyordu).
- İçe aktarma: dosya yüklenince adaylar artık yapay zekâ beklemeden kurallarla hemen okunur ve 'Gözden geçir' listesine düşer (önceden yalnızca ön filtre tablosu görünüyordu). Liste 'Hepsi' sekmesiyle açılır: önce Hazır olanlar (güveni yüksek olan üstte), sonra Kontrol gerekli, sonra hatalılar. Yapay zekâ isteğe bağlıdır ve yalnızca 'Kontrol gerekli' mesajlarını yeniden okur.
- İçe aktarma: bir kaydı 'Düzenle ve ekle' ile açıp 'Vazgeç' ya da 'Kaydet' deyince listeye dönülür (önceden Veri girişi'nin ilk sekmesine düşüp tüm liste kayboluyormuş gibi görünüyordu); sekme ve filtre korunur. Veri girişi menüsüne yarım kalan bir içe aktarma varken girince de oraya düşer.
- Ayrıştırma düzeltmeleri (bildirdiğiniz örnekler): 'Satılık' yazan ilan talep sanılmıyor ('tadilata ihtiyacı var', 'tapu yapmamız LAZIM', '10 kata kadar', 'kutlu olsun' artık talep işareti sayılmaz). '5.450.000. ₺' fiyatı okunuyor. 'Yeniköy Mahallesinde Atatürk Caddesi' → Döşemealtı / Yeniköy (cadde adı mahalle sanılmıyordu). 'mahallesinde / mahallesinden' gibi ekler tanınıyor. Numaralı ilan listesinde başlık satırı ile ayrıntı satırı iki kayıt sayılıyordu; artık tek ilan. 80.000 dolar artık 'kiralık' tahmin edilmiyor.
- Yapay zekâ yorumu metindeki açık 'satılık / kiralık' ifadesiyle çelişirse kural kazanır ve kayıt 'Kontrol gerekli' olur; yapay zekânın boş bıraktığı fiyat ve alan kuraldan tamamlanır.

**Demo'da test edilecekler**

- [ ] Telefonda Veri girişi › Dosya yükle › WhatsApp › 'Dosya seç' düğmesine basın; .txt ya da .zip dosyasını seçin.
- [ ] Yüklenince aşağıda kayıtların hemen listelendiğini ve Hazır olanların üstte olduğunu görün.
- [ ] Bir kayıtta 'Düzenle ve ekle' › 'Vazgeç' deyin: liste yerinde durmalı.
- [ ] Yeni talep formunda Teknik özelliklere girip bir sayı yazın: alt menü kaybolmalı, alan klavyenin üstünde görünmeli.

## v3.11 · 2 Ekim 2026 — Mahalle komşuluğu ve yeni eşleştirme modeli: komşu ve yakın mahalleler eşleşir, uzak mahalle elenir; oda ve bütçe puanı düzeltildi

- Mahalle haritası: Antalya'nın 19 ilçesindeki 914 mahallenin sınırları uygulamaya işlendi. Her mahallenin sınır komşuları ve 5 km içindeki diğer mahallelere uzaklığı (sınırdan sınıra) hazır tabloda durur; veritabanı eklentisi ya da harita servisi gerekmez.
- Konum puanı artık mahalle yakınlığına bakıyor: istenen mahalle / alt bölge / ilçe tam puan · sınır komşusu mahalle %85 · sınıra 1,5 km'ye kadar %65 · 3 km'ye kadar %40 ve 'Koşullu' (sormadan sunulmaz) · daha uzak 'bölge dışı' (elenir). Önceden aynı ilçedeki her mahalle aynı puanı alıyordu.
- Düzeltilen hata (bildirdiğiniz örnek): Fener / Çağlayan'da 2+1 arayan talep, 3,9 km uzaktaki Doğuyaka 3+1 ile 92 puan 'Sunulabilir' çıkıyordu. Artık 'Uygun değil · Bölge dışı · Fener sınırına 3,9 km'.
- İlçe sınırı engel değil: Meltem (Muratpaşa) ile Arapsuyu (Konyaaltı) komşudur ve eşleşir. Önceden komşu ilçe, aynı ilçenin en uzak mahallesinden daha düşük puan alıyordu.
- Yalnızca ilçe yazan talep ('Muratpaşa'): ilçenin içindeki portföy artık tam puan alır (önceden %75). 'Lara' gibi alt bölge isteyen talebe Lara'ya sınır mahalleler de sunulur (önceden 'bölge dışı' sayılıp eleniyordu).
- 'Bölge esnek' talep: 5 km'ye kadar uzak mahalleler elenmez, 'Koşullu' olarak en altta gösterilir.
- Portföyün mahallesi girilmemişse (yalnızca ilçe) ve müşteri mahalle istiyorsa eşleşme 'Koşullu' olur: önce mahalleyi öğrenin.
- Oda sayısı: '2+1' isteyen müşteriye 3+1 artık tam puan almaz. İstenen oda tam puan · bir oda fazla kısmi puan (sunulur, altta) · iki ve daha fazla oda fazla ya da oda eksik 'Koşullu'. Müşteri oda sayısına 'şart' dediyse fazlası da elenir.
- Bütçenin çok altındaki ilan: fiyat bütçenin %60'ının altındaysa puan biraz, %40'ının altındaysa daha çok düşer (elenmez). Talepte alt sınır varsa (7–10 milyon) o kullanılır; alt sınırın çok altındaki ilan 'Koşullu' olur.
- Aynı adlı mahalleler: 'Fener, Çağlayan' yazınca Çağlayan artık Manavgat'taki değil Muratpaşa'daki mahalle olarak okunur (yanındaki mahallenin ilçesine bakılır). İpucu yoksa merkez ilçeler (Muratpaşa, Konyaaltı, Kepez, Aksu, Döşemealtı) varsayılır. Daha önce bu şekilde yanlış kaydedilmiş talepleriniz açılışta kendiliğinden düzeltilir.
- Eşleşme kartlarında ve ayrıntıda konum nedeni açık yazılır: 'Komşu mahalle · Fener ile sınır', 'Yakın mahalle · Fener sınırına 1,2 km', 'Bölge dışı · Fener sınırına 3,9 km'.
- Model seçimi deneyle yapıldı: 40 talep–portföy senaryosu ve 30 sıralama beklentisi üzerinde 11 varyasyon denendi. v3.10 modeli %49, seçilen model %100 tuttu (senaryolar ve etiketler scripts/deney/model-karsilastir.ts dosyasında; gerçek eşleşmelerinizle genişletilecek).
- Veritabanı değişikliği yok, migration yok. Yeni dosyalar: src/lib/lokasyon/komsuluk.ts, antalya-komsuluk.json, scripts/build_komsuluk.py, scripts/deney/.

**Demo'da test edilecekler**

- [ ] Yeni talep: Daire · Satılık · 2+1 · bütçe 10.000.000 · konum 'Fener, Çağlayan'. Yeni portföyler: aynı tipte 2+1 daireler — Fener, Güzeloluk, Yeşilbahçe, Zerdalilik, Doğuyaka (9.000.000). Eşleşmeler'de sıra Fener > Güzeloluk (komşu) > Yeşilbahçe (yakın) > Zerdalilik (koşullu) mi, Doğuyaka 'Uygun değil' mi?
- [ ] Aynı talebe Fener'de 3+1 ve 4+1 portföy ekleyin: 3+1 sunulabilir ama 2+1'in altında, 4+1 koşullu mu?
- [ ] Talep: kiralık dükkan, Meltem. Portföy: Konyaaltı / Arapsuyu'nda kiralık dükkan. 'Komşu mahalle · Meltem ile sınır' yazıp eşleşiyor mu?
- [ ] Talep konumu yalnızca 'Lara': Güzeloba (Lara içi) ve Güzeloluk (Lara'ya sınır) portföylerinin ikisi de çıkıyor mu?
- [ ] Bir talepte 'Eşleştirme tercihleri'nden bölgeyi esnek yapın: uzak mahalledeki portföyler 'Koşullu' olarak listenin altında beliriyor mu?
- [ ] Anahtar AI kutusuna 'Fener, Çağlayan 2+1 satılık daire arıyorum 10 milyon' yazın: Çağlayan 'Muratpaşa / Çağlayan' olarak mı geldi?
- [ ] Kendi bildiğiniz mahallelerle deneyin; 'komşu' ya da 'yakın' çıkmaması gereken (ya da çıkması gereken) bir çift görürseniz not edin, tabloyu düzeltirim.

## v3.10 · 2 Ekim 2026 — Türkiye geneli konum, portföy fotoğrafları ve “Portföy paylaş” föyü, yapay zekâ ayarları, güven yüzdesi, telefon ve fiyat girişleri

- Portföy paylaş: portföy sayfasındaki düğme, portföyü sizin ilanınız gibi gösteren şık bir föy hazırlar — PDF (her telefonda ve bilgisayarda açılır), görsel (JPG) ve WhatsApp metni. Altında imzanız yer alır (varsayılan: Özgür Özyurt · 0530 936 54 27; Ayarlar'dan ya da paylaşırken değiştirilir). Mülk sahibinin adı ve telefonu föye girmez.
- Portföy fotoğrafları: her portföye en fazla 8 fotoğraf. Telefonda otomatik küçültülür (uzun kenar 1600 px, ≈ 300 KB), kapak seçilir, tek tek ya da toplu (zip) indirilir, telefonun paylaş menüsünden gönderilir; föye de girer. Canlı kurulumda dosyalar Supabase Storage'da (özel kova) durur, veritabanında yalnızca yolu tutulur.
- Türkiye'nin tamamı: 81 il, 973 ilçe ve ≈ 73 bin mahalle/köy tanınır. İl yazmadan girilen konum çalışma ilinde (Antalya) aranır; “İzmir Bornova'da dükkan”, “Bodrum'da villa, Yalıkavak olabilir” gibi ifadeler o ilde çözülür. İstanbul, Ankara, İzmir, Bursa, Muğla gibi şehirler için başlangıç semt listesi (Maslak, Alsancak, Kızılay, Alaçatı…) eklendi. Çalışma ili Ayarlar'dan değiştirilir.
- Eşleştirme il sınırını bilir: başka ilde arayan talep, Antalya portföyleriyle eşleşmez.
- Yapay zekâ ayarları (Ayarlar › Yapay zekâ): sağlayıcı ve model ekrandan seçilir — Google Gemini (önerilen, ücretsiz katman), Groq, Cerebras, Mistral, OpenRouter, OpenAI ya da herhangi bir OpenAI uyumlu servis. Kod değişmeden geçiş yapılır; API anahtarı ekrana yazılmaz, sunucuda saklanır.
- Güven yüzdesi: her okumaya puan verilir (mülk tipi 20 · talep/portföy 10 · satılık/kiralık 15 · fiyat 20 · konum 20 · alan ya da oda 15). Eşiğin (varsayılan %70) altında kalınca kırmızı “Bu okumadan emin değilim” kutusu neyin okunamadığını söyler ve “Yapay zekâ yorumlasın” düğmesini öne çıkarır. Eşik ve otomatik yorumlama Ayarlar'da.
- Para simgeleri: ₺, $, €, £ ile yazılan ve “3.250.000.-TL”, “8.5M TL” biçimindeki fiyatlar artık kurallarla okunuyor.
- Telefon standardı: numara nasıl yazılırsa yazılsın +90 5XX XXX XX XX biçimine girer; eksikse alanın altında kaç hane kaldığı yazar. Talep / portföy formunda telefon alanı artık görünür ve düzeltilebilir (önceden hata verip düzeltilemiyordu).
- Fiyat, bütçe ve m² alanlarında yazarken üç hanede bir nokta konur (8.500.000).
- Talepte birden çok mülk tipi: “Daire” ve “Dükkan” birlikte seçilebilir; biri ana tip olur, eşleştirme hepsine bakar.
- Anahtar AI kutusu mobilde: metin kutusu tam genişlikte ve kaydırılabilir, büyüt/küçült ve temizle düğmeleri, daha küçük “Gönder”. “Yapay zekâya okut” yerine “Yapay zekâ yorumlasın”.
- Liste ekranlarının üstündeki arama, Acil, Filtrele, sıralama ve “+ Yeni” düğmeleri mobilde küçültüldü.
- Veritabanı: yeni tablo kayit_foto (migration v3.10). Yeni ortam değişkenleri: AI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, FOTO_KOVA.

**Demo'da test edilecekler**

- [ ] Portföyler → bir portföy → “+ Fotoğraf ekle”: telefondan 3–4 fotoğraf seçin; küçük görseller geliyor mu, kapak değişiyor mu, “Tümünü indir” ve “Paylaş” çalışıyor mu?
- [ ] Aynı portföyde “Portföy paylaş”: önizlemede imzanız (Özgür Özyurt · 0530 936 54 27) var mı, mülk sahibinin bilgisi yok mu? “PDF indir” dosyası telefonda açılıyor mu, WhatsApp'tan gönderilebiliyor mu?
- [ ] Ana sayfa → Anahtar AI: “İzmir Bornova'da kiralık dükkan arıyorum 150 m2 bütçe ₺60.000” yazın — konum “Bornova · İzmir”, bütçe 60.000 TL geliyor mu?
- [ ] “Bodrum'da satılık villa, Yalıkavak olabilir” ve “Müşterim İstanbul'dan geliyor, Lara'da 3+1 arıyor” — ilki Muğla'ya, ikincisi yalnızca Lara'ya mı gidiyor?
- [ ] Anahtar AI'ya “iyi bir yer lazım” yazın: kırmızı “Bu okumadan emin değilim” kutusu ve okunamayanlar listesi çıkıyor mu? “Yapay zekâ yorumlasın” ile tamamlanıyor mu?
- [ ] Telefonda Anahtar AI kutusuna uzun bir mesaj yapıştırın: metni kaydırıp okuyabiliyor, ▾ ile büyütebiliyor musunuz?
- [ ] Yeni talep → mülk tipinde hem Daire hem Dükkan seçin, bütçeye 8500000 yazın (8.500.000 oluyor mu?), telefonu eksik yazıp kaydedin: uyarı alanın altında çıkıyor ve düzeltilebiliyor mu?
- [ ] Konum alanına “born”, “izmir kazım”, “maslak” yazın: diğer illerin ilçe, mahalle ve semtleri öneriliyor mu?
- [ ] Ayarlar → Yapay zekâ: sağlayıcıyı değiştirin (model ve adres kendiliğinden doluyor mu?), güven eşiğini %85 yapıp kaydedin; aynı metinde uyarı daha kolay çıkıyor mu?
- [ ] Ayarlar → Portföy paylaşım imzası: unvan / firma ekleyin; yeni föyde görünüyor mu?
- [ ] Talepler / Portföyler listesinde üstteki arama ve düğmeler telefonda rahat mı?

## v3.9 · 2 Ekim 2026 — Anahtar CRM adı ve logosu, metni önce anlayan akıllı giriş, yeni eşleşme kartları, sade tercih kartı

- Uygulamanın adı Anahtar CRM. Yeni logo: anahtarın halkasında yapay zekâ kıvılcımı.
- Akıllı giriş (Anahtar AI kutusu ve Veri girişi › Yapıştır aynı beyin): yapıştırılan metnin önce ne olduğu anlaşılır — portal ilan sayfası, WhatsApp sohbet dökümü, toplu liste, tek talep / ilan, yalnızca bağlantı, telefon / kişi ya da soru — sonra ona göre ayrıştırılır. Portal sayfasındaki 'Kategori / Türü / m²' satırları artık ayrı kayıt olmaz; çok satırlı WhatsApp mesajı tek kayıttır.
- Yorum açıklaması: her sonuçta 'bunu şöyle anladım' cümlesi; çelişkiler uyarı olur (ilanda 176 m², açıklamada 135 m²), ödeme şekli / depozito / takas gibi ayrıntılar nota yazılır, 'Kepez Varsak hariç' denilen yerler konumlara eklenmez, '2 ayrı talep' her bölge için ayrı kayıt olur, yalnızca ilan bağlantısı gelirse tür / oda / bölge bağlantı adresinden okunur.
- Yapay zekâ isteğe bağlı: önce ücretsiz kural tabanlı okuma çalışır; sonuçtan emin değilse ya da siz isterseniz 'Yapay zekâya okut' ile metin yapay zekâya yorumlatılır (1 istek).
- Veri girişi sadeleşti: Yapıştır · Dosya yükle · Elle gir. 'Toplu mesaj / toplantı notu', 'Tek mesaj yapıştır' ve yapıştırılan WhatsApp metni tek kutuda birleşti; WhatsApp .txt/.zip dosyaları 'Dosya yükle' altında.
- Eşleşme kartları yeniden tasarlandı: üstte puan ve durum, ortada Talep ↔ Portföy iki satır (başlık, tutar, kimden, bölge), altta neden şeridi. Mobilde düğmeler ve filtreler parmağa göre büyütüldü.
- 'Talep DNA' kartı 'Eşleştirme tercihleri' oldu: formüller ve 'varsayılan' etiketleri yok; olmazsa olmazlar, üç açık/kapalı esneklik seçeneği ve müşteriye sorulacak eksik bilgiler var. Uyum dökümünde ağırlık sayıları gizlendi.
- Sadeleştirme: ana sayfadaki test kartı Sürüm notları penceresine taşındı (test listesi ve not alanı orada); Eşleşmeler ve Konumlar'daki açıklama kutuları, dışa aktarma açıklaması ve Ayarlar'daki 'Gemini yanıt şeması' kaldırıldı (şema kodda duruyor); süre açıklaması kısaldı. Kalan bilgi kutuları × ile kapatılabiliyor.
- Kaynak birliği: v3.9 değişiklikleri tam kaynak paketine işlendi (yeni: src/lib/ai/yorumlayici.ts, POST /api/ai/yorumla, demo/kartlar.tsx); veritabanı değişikliği yok, migration yok.
- Hata düzeltmeleri: 'Barınaklar' kafe/bar sanılıyordu; '<görsel dahil edilmedi>' mesajları gürültü sayılmıyordu; virgülle yazılan mahalleler (Fener, Şirinyalı) tek ifade diye birleşiyordu; iki ilçede de bulunan mahalle adları (Çağlayan, Bahçelievler) yer listesinde atlanıyordu.

**Demo'da test edilecekler**

- [ ] Ana sayfa → Anahtar AI → 'Portal ilan sayfası' örneği: tek portföy mü, 176 / 135 m² uyarısı ve notlar geliyor mu?
- [ ] 'WhatsApp sohbeti' örneği: mesajlar doğru sayıda kayda dönüşüyor mu, '2 ayrı talep' iki kayıt mı, 'Kepez Varsak hariç' konumlardan çıktı mı?
- [ ] Kendi grubunuzdan kopyaladığınız sohbeti ve bir portal ilanını yapıştırın; 'Yapay zekâya okut' ile sonucu karşılaştırın.
- [ ] Bir telefon numarası yazın: kişi olarak ekleniyor mu?
- [ ] Eşleşmeler ekranını telefonda açın: kartlar tek bakışta okunuyor mu?
- [ ] Bir talebe girin → 'Eşleştirme tercihleri': esneklik anahtarlarını açıp kapatın, eşleşme sayısı değişiyor mu?

## v3.8 · 1 Ekim 2026 — Taleplerde 'zaten var', eşleşmeyi kopar, kartlarda 'kim' etiketi, verileri dışa aktarma, canlıya alma rehberi

- Toplu girişte 'Zaten var' artık talepler için de çalışıyor: aynı kişi + mülk tipi + işlem + oda + bütçe + m² + konum daha önce kayıtlıysa (dosyadan, toplantı notundan ya da elle) satır eklenmez. Portföyde ilan no / bağlantı yoksa aynı kural uygulanır. Kişi, telefon ya da metin yoksa 'zaten var' denmez (yanlışlıkla atlamaktansa kaçırmak tercih).
- Eşleşmeyi kopar: eşleşme kartında ✕, eşleşme detayında ve talep içi çekmecede 'Eşleşmeyi kopar'. Neden seçilir (yanlış eşleşme, sunuldu-beğenmedi, sahip istemedi, başka mülkle anlaşıldı, fiyat tutmadı, diğer) + not. Koparılan eşleşme ana ekranda, Eşleşmeler listesinde, kişi kartında ve çekmecede bir daha çıkmaz; Eşleşmeler → 'Koparılanlar'dan ya da çekmecede 'Koparılanları göster'den geri alınır.
- Kartlarda 'kim' etiketi: talep, portföy ve eşleşme kartlarında kimden geldiği — Emlakçı (adı ve ofisi), Doğrudan müşteri, Mülk sahibi, Web ilanı · sahibinden / emlak ofisi, Yetkili portföy, Müteahhit, Firma; bilinmiyorsa 'Kimden? belirsiz' (uyarı rengi).
- Verilerimi dışa aktar (Ayarlar): talepler, portföyler, kişiler, eşleşme takibi, görüşme notları CSV olarak (Excel'de doğrudan açılır) ve tam yedek JSON. Canlıda aynısı /api/disa-aktar'dan; ayrıca Supabase'den tam veritabanı yedeği alınabilir (rehber).
- Canlıya alma rehberi (CANLIYA_ALMA_REHBERI_v3.8): hangi hesaplar, hangi sırayla, ne kadar ücret, verilerin nerede durduğu, yedek ve başka CRM'e taşıma.
- Veritabanı: migration v3.8 (match.kopmaNedeni, match.koparilma). Yeni API'ler: POST/DELETE /api/eslesme/kopar, GET /api/disa-aktar.

**Demo'da test edilecekler**

- [ ] Veri girişi → Dosya → 'ofis_talepler_2026.xlsx'i ekleyin, sonra aynı dosyayı tekrar yükleyin: talepler 'Zaten var' geliyor mu?
- [ ] Veri girişi → Toplu mesaj: aynı toplantı notunu ikinci kez yapıştırın — eklenenler 'Zaten var' mı?
- [ ] Eşleşmeler'de bir kartın sağ üstündeki ✕ ile eşleşmeyi koparın (neden seçin): ana ekrandan ve listeden kalktı mı? 'Koparılanlar' sekmesinden geri alın.
- [ ] Bir talebin içinde 'Uygun portföyleri incele' çekmecesinde bir satırı koparın; 'Koparılanları göster' ile görünüyor mu?
- [ ] Talep, portföy ve eşleşme kartlarında 'Emlakçı · ad (ofis)', 'Doğrudan müşteri', 'Mülk sahibi', 'Web ilanı' etiketleri doğru mu? 'Kimden? belirsiz' çıkanları kişi bağlayarak düzeltin.
- [ ] Ayarlar → Verilerimi dışa aktar: Talepler (CSV) dosyasını indirip Excel'de açın; sütunlar okunaklı mı?
- [ ] CANLIYA_ALMA_REHBERI'nin 1. bölümündeki hesapları açmaya başlayabilirsiniz (GitHub, Supabase, Vercel).

## v3.7 · 1 Ekim 2026 — Toplu veri girişi (Excel/CSV/vCard, toplantı notu), görüşme notları, ara/WhatsApp, sıralama, Anakey adı ve logosu

- Toplu dosya girişi (Veri girişi → Dosya): Excel (.xlsx), CSV, TXT ve vCard (.vcf). Başlık satırı nerede olursa olsun bulunur (tablo E sütunundan başlasa da), sütunlar eş anlamlılarla eşlenir ve ekranda değiştirilebilir; her sekme ayrı okunur.
- Dosya türü seçilir: portal ilan listesi (→ Web ilanı havuzu), meslektaşın portföyü (→ Partner), kendi portföyüm (→ CRM), talep listesi (→ Talepler). İlanlar 'Sahibinden / Emlak ofisi / Banka-firma' diye ayrı süzülür; ofis ilanında danışman kişi kartı olur, bireysel sahibin adı kişi kartı yapılmaz (KVKK).
- Dosyadan gelen ilanlara geçerlilik: ilan tarihinden itibaren 90 gün (Ayarlar → 'Dosyadan gelen ilan'). Süresi geçmiş ilan pasif gelir; aynı ilan no / bağlantı ikinci kez eklenmez ('Zaten var'). İlk fiyat > fiyat ise 'Fiyat düştü' notu düşer.
- Yapay zekâ kullanılmaz (0 kredi): sütunlar yapılandırılmış veri; serbest metin (Nitelik, Açıklama) kural tabanlı ayrıştırıcıdan geçer. Gerçek portal dosyasında 1000 ilanın 956'sı doğrudan 'Hazır', 44'ü 'Kontrol gerekli'. Bozuk bütçe ('20.000.0000 TL') şüpheli işaretlenir; 'Antalya geneli' il düzeyi, 'Lara geneli' Lara, '2000 m2 ye kadar' en fazla 2000 m².
- Toplu mesaj / toplantı notu: tek mesajdaki birden çok talep ayrı kayıtlara bölünür. 'Ad Soyad –' ile başlayan satırdan kişi; yalnız ad yazan satır altındakilerin kişisi; fiyat yazan devam satırı önceki maddeye eklenir; '2+1 3,5 milyon / 1+1 3 milyon' iki talep olur, konum ilkinden gelir. AI kutusuna çok maddeli metin yapıştırınca 'Toplu girişte ayrı ayrı aç' önerisi çıkar.
- Her önizlemede 'Tümünü seç', 'Hazır olanları seç', 'Seçilenleri ekle'; kontrol gereken satır 'Formda düzelt ve kaydet' ile tamamlanır. Kişiler tek seferde eklenir: aynı müşterinin satırları tek kişiye bağlanır.
- Görüşmeler ve notlar: her talep ve portföyde görüşme / arama / WhatsApp / gösterim / not akışı; kiminle görüşüldüğü seçilirse kişinin 'son iletişim' tarihi güncellenir. Kişi kartında kişinin tüm kayıtlarındaki notlar bir arada.
- Kişi kartında Ara ve WhatsApp düğmeleri (kart, kişi listesi, talep/portföy içindeki kişiler). WhatsApp mesajı 'Merhaba Ad, [kayıt] ilgili yazıyorum' diye hazır açılır; telefonda WhatsApp Business kuruluysa onunla açılır.
- Sıralama düğmesi: Talepler, Portföyler, Eşleşmeler, eşleşme çekmecesi, Kişiler ve toplu giriş önizlemesi. Fiyat/bütçe, m², kayda giriş, kalan süre, ilan tarihi, aciliyet, skor, ad; büyükten küçüğe ya da tersi. Boş değerler hep sonda.
- Google Kişiler: telefonda Google'a kaydedilen kişi en geç 5 dakikada Kişiler'e gelir (Google varsayılan aralığı 5 dk, zamanlayıcı her 5 dk). Kişiler ekranında 'Google'dan çek' beklemeden çeker. Demo: Bağlantılar → 'Telefonda Google'a kişi kaydet (benzetim)'.
- Çakışmalarda 'Tümünü seç' ve seçilenler için toplu 'uygulamadaki kalsın / kaynaktakini al'.
- Ad: Anakey (Ana(htar) + key, 'ana anahtar'). Yeni logo: lacivert anahtarın halkasında pirinç yapay zekâ kıvılcımı, dişlerin ucunda devre düğümleri. Uygulama ikonu ve sekme simgesi de yenilendi.
- Veritabanı: migration v3.7 (kayit_not tablosu, NotTuru, kayit.portalIlanNo indeksi). Yeni API'ler: /api/ingest/tablo (önizleme), /api/ingest/toplu-ekle, /api/ingest/toplu-mesaj, /api/kayit/:id/notlar; /api/senkron/cakismalar toplu seçim alır.

**Demo'da test edilecekler**

- [ ] Veri girişi → Dosya → kendi 'ilan_portalından_scraping…xlsx' dosyanızı seçin: 'Sahibinden / Emlak ofisi' sayıları doğru mu? 'Kontrol gerekli' nedenleri mantıklı mı? Birkaç ilanı ekleyip Eşleşmeler'e bakın.
- [ ] Aynı dosyayı ikinci kez yükleyin: eklediğiniz ilanlar 'Zaten var' olarak geliyor mu?
- [ ] Veri girişi → Dosya → 'ofis_talepler_2026.xlsx': 4 haftanın talepleri ve kişileri doğru mu? Aynı müşteri tek kişi olarak mı açıldı?
- [ ] Veri girişi → Toplu mesaj → 'Örnek toplantı notu' (ya da kendi notunuz): her madde ayrı kayıt, kişiler doğru mu?
- [ ] Bir talebe girin → 'Görüşmeler ve notlar'a bir görüşme yazın, kişiyi seçin; sonra kişi kartında görünüyor mu?
- [ ] Kişi kartında Ara ve WhatsApp düğmelerini telefonda deneyin: WhatsApp Business açılıyor mu?
- [ ] Talepler / Portföyler / Eşleşmeler / Kişiler: 'Sırala' ile fiyata, kalan süreye göre büyükten küçüğe ve tersine dizin.
- [ ] Bağlantılar → Google bağlıyken 'Telefonda Google'a kişi kaydet (benzetim)' → Kişiler → 'Google'dan çek': yeni kişi geldi mi? Çakışmalarda 'Tümünü seç' çalışıyor mu?
- [ ] Yeni Anakey logosu ve adı nasıl?

## v3.6 · 1 Ekim 2026 — Ekosistem senkronu (Notion + Google Kişiler), yeni ad ve logo önerisi (Keylot), yeni arayüz

- Notion senkronu: 💯 CRM Listesi (talepler), Mülkler ve Satış Tüneli (portföyler) ve Müşteri-Yatırımcılar-Kişiler tabloları gerçek alan adlarıyla eşlendi. Gelen her kayıt aynı doğrulamadan ve konum çözücüden geçip eşleştirmeye girer; kişi kartında 'aradığı mülk' yazan ama talebi olmayan kişiden talep türetilir; Notion'da talebe bağlanmış portföyler eşleşme takibine 'Bildirildi' olarak düşer.
- İki yönlü ama çakışmasız: Notion'dan Anahtar'a tüm alanlar; Anahtar'dan Notion'a yalnızca uygulamanın kendi 5 alanı (Eşleşme Skoru, Eşleşme Sayısı, En İyi Eşleşme, Uygulama Linki, Son Senkron) — sizin Notion alanlarınıza hiç yazılmaz. Değer değişmediyse istek atılmaz (Notion 3 istek/sn sınırı).
- Google Kişiler senkronu (OAuth, salt okunur): telefonu olan kişiler gelir, WhatsApp'tan yazan numara adıyla tanınır; etiketler role döner (Emlakçılar → Emlakçı…); aynı numara varsa yeni kişi açılmaz, birleşir; artımlı senkron (yalnızca değişenler); Google'da silinen kişi Anahtar'da silinmez, bağı kopar.
- Üç yönlü birleştirme: son senkrondaki değer saklanır; yalnızca dışarıda değişen alınır, Anahtar'da yaptığınız düzeltme ezilmez, iki tarafta farklı değişen alan 'çakışma' olarak Bağlantılar'da size sorulur.
- İlk bağlamada mükerrer önleme: elle girdiğiniz kayıt Notion'da da varsa (aynı tip, mülk, işlem, alan/fiyat %3 içinde, ortak ilçe) ikinci kopya açılmaz, ikisi bağlanır.
- Zamanlayıcı: Supabase pg_cron her 15 dakikada /api/senkron/calistir'ı çağırır (prisma/sql/senkron_cron.sql). İş kaldığı yeri saklar, süre dolarsa sonraki turda devam eder; kilit ile iki iş aynı anda çalışmaz.
- Yeni ekran: Bağlantılar — bağla, ilk içe aktarma raporu (yeni / bağlanan / kontrol gerekli / yeni eşleşmeler / Notion'a geri yazılanlar), alan eşleme raporu, çakışma seçimi, senkron geçmişi, kurulum adımları. Kişilerde Google / Notion / WhatsApp kaynak rozeti.
- Ad ve logo önerisi: Keylot (key = anahtar, lot = mülk/parsel). Logo: iki yarım halkadan (talep + portföy) oluşan anahtar, ortada konum noktası, dişler yükselen skor. Ad tek yerden değişir (src/lib/marka.ts); kod ve veritabanı adları 'anahtar' kalır.
- Arayüz: masaüstünde koyu sol menü, telefonda 5 sekmeli alt çubuk + menü; yeni renk ve yazı sistemi (mürekkep, pirinç, deniz; Bricolage Grotesque + Figtree), karşılama satırı, ana sayfada bağlantı daveti ve çakışma uyarısı, her ekranda senkron durumu göstergesi.
- Veritabanı: migration v3.6 (entegrasyon, senkron_calisma, senkron_cakisma tabloları; kişi ve kayıtta senkron fotoğrafları). Yeni API'ler: /api/entegrasyon, /api/entegrasyon/google/baglan · geri-donus · kopar, /api/entegrasyon/notion/baglan, /api/entegrasyon/ayarlar, /api/senkron/calistir · gecmis · cakismalar.

**Demo'da test edilecekler**

- [ ] Ana sayfa: telefonda alt çubuk, bilgisayarda sol menü çıkıyor mu? Yeni ad/logo (Keylot) ve renkler nasıl? Beğenmediğiniz yeri not edin.
- [ ] Bağlantılar → 'Alan eşlemesini gör': Notion tablolarınızın alanları doğru eşlenmiş mi (✓ / –)?
- [ ] Bağlantılar → 'Notion'u bağla' → izin ver: raporda kaç yeni kayıt, kaç 'mevcut kayda bağlanan', kaç yeni eşleşme var? 'Kontrol gerekli' listesindeki nedenler mantıklı mı?
- [ ] Aynı ekranda 'Şimdi senkronize et' (çakışma örneği işaretli): Hacıaliler fiyatı için çakışma kartı çıkıyor mu? Bir kez 'Bu kalsın', bir kez 'Bunu al' deneyin (Ayarlar → sıfırla ile baştan alabilirsiniz).
- [ ] Notion raporunda 'Notion'a geri yazılan' tablosu: skor ve en iyi eşleşme sizin için anlamlı mı?
- [ ] Google hesabını bağla → Kişiler: Google rozetli kişiler geldi mi, aynı numaralı kişi tekrar açılmadı mı, 'Emlakçılar' etiketi Emlakçı rolüne döndü mü? Sonra 'Değişiklikleri çek': 'Annem' silindi ama kişi duruyor mu?
- [ ] Bağlantılar en alttaki 'Canlıya geçince — kurulum' adımları anlaşılır mı?

## v3.5 · 30 Eylül 2026 — AI arama kutusu, eşleştirme motoru v2 (öldürücü kriterler), sade filtreler

- Ana sayfanın en üstünde AI Arama ve Sohbet Kutusu: soru sorun ('Kepez'de 1000 m² üstü kiralık depo var mı?') ya da portal ilanı / WhatsApp metni yapıştırın. Soru havuzda aranır; metin Konum, Fiyat, Alan, Oda, Kaynak, Şirket ve Özet olarak ayrıştırılır, yanında 'Kaydedince X kayıtla eşleşecek' önizlemesi ve Kaydet düğmesi.
- Kredi tasarrufu: önce kural tabanlı hızlı ayrıştırıcı çalışır (fiyat, m², oda, telefon, portal, ilan no, şirket, kW, yükseklik, TIR, rampa… ve metindeki konumlar). Yeterliyse yapay zekâ hiç çağrılmaz; sorular da yapay zekâsız filtreye çevrilir. Aynı metin ikinci kez gelirse yeniden çağrılmaz.
- Portföy edinme fırsatı: yapıştırılan web ilanı 2 veya daha fazla aktif talebe %80+ uyuyorsa 🔥 uyarısı (AI kutusunda ve web ilanı portföy detayında).
- Eşleştirme motoru v2 — Talep DNA'sı: aciliyet, esnek kriterler (alan ±%20, bütçe +%20), öldürücü kriterler (müşterinin 'şart' dedikleri + kullanım amacının gerektirdikleri: üretim → elektrik ve ruhsat, soğuk zincir → soğuk hava, lojistik → TIR…). Öldürücü kriter karşılanmazsa 'Uygun değil'.
- Eksik bilgi tespiti: 'Doğru eşleştirme için 2 kritik bilgi eksik: Minimum elektrik (kW), Ruhsat' uyarısı talep detayında, talep formunda ve AI kutusunda; müşteriye gönderilecek hazır soru mesajı (kopyala / WhatsApp'ta sor). Eksik öldürücü bilgi varken eşleşme en fazla 'Koşullu' olur.
- Skor artık Anahtar Uyum Matrisi: mülk grubuna göre ağırlıklar (sanayi: bölge 15, alan 15, fiyat 15, tip 10, elektrik 10, kullanım 10, yapı 5, ruhsat 5, açık alan 5, araç 5, diğer 5; ticari, konut ve arsa için ayrı tablolar). Eşleşme ayrıntısında bileşen çubukları.
- Havuz akışı: 1 Yetkili portföy → 2 CRM portföyü → 3 Partner (emlakçı) → 4 Web ilanı → 5 hiçbiri yoksa portallarda ara + gruplara talep mesajı. Talep içi çekmece bu sırayla gruplanır. Portföy formuna 'Yetkili portföy' ve yetki bitiş tarihi eklendi.
- Filtreler sadeleşti: ekranda tek satır (arama · Acil · Filtrele rozeti) ve tek satır kayan aktif çipler; ayrıntılar alttan açılan sayfada bölüm bölüm, altta 'N sonucu göster'. Eşleşmeler ekranındaki skor ve takip filtreleri de bu sayfaya taşındı.
- Veritabanı: migration v3.5 (kayit.yetkili, kayit.yetkiBitis).

**Demo'da test edilecekler**

- [ ] Ana sayfa → AI kutusunda 'Örnek Sahibinden ilanı' çipine basın: ayrıştırılan bilgiler, 'Kaydedince X kayıtla eşleşecek' kartı ve 🔥 portföy edinme fırsatı çıkıyor mu? Rozet 'Kural tabanlı · 0 AI isteği' mi?
- [ ] AI kutusuna 'Kepez'de 1000 m² üstü kiralık depo var mı?' yazıp Enter'a basın; 'Listede filtre olarak aç' ile Portföyler'e geçin.
- [ ] 'Örnek WhatsApp talebi' çipi: 'kritik bilgi eksik' uyarısı ve soru mesajı geliyor mu? 'Talebi kaydet' deyin.
- [ ] Kendi gerçek bir ilanınızı / mesajınızı yapıştırın; eksik kalan alanlarda yapay zekâ devreye giriyor mu?
- [ ] Talepler → Kazan üretim tesisi (T1) → Talep DNA kartı ve alttaki çekmecede havuz grupları (Yetkili → CRM → Partner → Web).
- [ ] Eşleşmeler → bir eşleşmeye girin → Anahtar Uyum Matrisi çubukları.
- [ ] Portföyler / Talepler → 'Filtrele': sayfa alttan açılıyor mu, ekranda artık tek satır mı kalıyor?

## v3.4 · 30 Eylül 2026 — Kişiler, çoklu filtre, talep içi portföy çekmecesi, tekrar yükleme koruması

- Hata düzeltmesi: WhatsApp ayrıştırmada 'Yapay zekâ yanıt veremedi: n.json is not a function'. Sebep: yapay zekâ bağlantısı ekran durumuna yanlış kaydediliyordu; düzeltildi ve yedek yol eklendi.
- Hata düzeltmesi: portföy formunda oda sayısı bir kez seçilince değişmiyordu; artık tıklanabilir seçenekler (1+0 … 6+1) ve 'diğer' kutusu var.
- Tekrar yükleme koruması: aynı dosya ikinci kez yüklenince uyarı; daha önce yapay zekâya gönderilmiş ya da havuzda zaten kayıtlı mesajlar tekrar gönderilmez (kredi boşa harcanmaz). Göndermeden önce 'N mesaj → K istek' tahmini.
- Çoklu seçimli filtre paneli (Talepler, Portföyler, Eşleşmeler, çekmece): mülk türü, işlem, konum (ilçe / mahalle / bölge), fiyat, alan, oda, durum, kişi, kaynak; mülk türü seçilince o türe özel filtreler (yükseklik, araç erişimi, ısınma, cephe…). Aktif filtreler çip olarak görünür, tek dokunuşla kaldırılır.
- Talep içinden çıkmadan uygun portföyleri inceleme: detayın altındaki 'Uygun portföyleri incele' çekmecesi; filtre talepten hazır gelir, her satırda eşleşme puanı, kriter dökümü ve 'Eşleştir' kutucuğu. Portföyde aynısı talepler için.
- Satılık / kiralık / devren etiketleri ayrı renkte (turuncu / mavi-yeşil / mor).
- Kişiler: Notion kişi tablosuna göre kişi kartı (roller, uzmanlık, referans, notlar, WhatsApp grupları, bağlı talep/portföy/eşleşmeler). Talep ve portföyde birden fazla kişi, her biri bir rolle; yazdıkça arama, yoksa '+' ile anında ekleme. İçe aktarılan mesajın göndereni telefonla eşleşir ya da kişi olarak eklenir.
- Geçerlilik süresi satılık ve kiralık için ayrı: portföy satılık 90 / kiralık 45, talep satılık 60 / kiralık 30 gün; acil talep üst sınırı 30.
- Portallarda ara: talepten Sahibinden, Emlakjet ve Hepsiemlak için hazır arama bağlantıları (otomatik veri çekme yok).
- Veritabanı: migration v3.4 (kayıt ↔ kişi bağları, kişi alanları, işlenmiş mesaj kaydı, TTL yeni biçim). Yeni API'ler: /api/kisiler, /api/kisiler/:id, /api/kayit/:id/kisiler, /api/ingest/islenmis.

**Demo'da test edilecekler**

- [ ] Veri Girişi → örnek dosyaları yükleyin, ayrıştırın, ekleyin; sonra AYNI dosyaları tekrar yükleyin: uyarı çıkıyor ve mesajlar 'Daha önce işlenmiş' sayılıyor mu?
- [ ] Kendi grubunuzdan gerçek bir dosya ile 'Ayrıştır' deneyin (önceki 'n.json' hatası düzeldi mi?).
- [ ] Talepler → bir talebe girin → alttaki 'Uygun portföyleri incele' çekmecesini açın; filtreyi değiştirin, bir portföyü 'Eşleştir' ile işaretleyin.
- [ ] Portföyler → Filtreler: birden fazla mülk türü ve ilçe seçin; 'Depo / Lojistik' seçince çıkan özel filtreleri deneyin.
- [ ] Yeni portföy → Kişiler bölümünde bir isim yazın, listede yoksa '+ yeni kişi' ile ekleyin; Kişiler sekmesinde kişi kartını açın.
- [ ] Portföy formunda oda sayısını seçip başka bir değerle değiştirin.
- [ ] Ayarlar → satılık / kiralık geçerlilik sürelerini kontrol edin.
- [ ] Bir talepte 'Portallarda ara' bağlantılarını açın; doğru sayfaya gidiyor mu?

## v3.3 · 30 Eylül 2026 — Tüm mülk tipleri, WhatsApp toplu içe aktarma, konum öğrenme

- Konut desteği: banyo, ısınma, eşya, site, güvenlik, balkon/teras/bahçe, dubleks, cephe yönü, deniz manzarası, krediye uygunluk; oda sayısı (3+1) eşleştirmede karşılaştırılır. Yapay zekâ talimatına konut kuralları eklendi.
- Teknik alanlar mülk tipine göre: her alanın hangi gruplarda anlamlı olduğu tek tek tanımlandı (Yalı formunda trafo, sanayi elektriği artık çıkmaz). Formda önce en çok kullanılan alanlar, gerisi 'Tüm alanlar' altında.
- Evet/hayır özellikleri tek satır çiplere dönüştü (dokun: ✓ var → ✕ yok → boş). Elektrik tek alan, kW/kVA seçmeli.
- Mülk tipi seçimi sadeleşti: önce 14 aileden biri (Daire, Villa, Depo/Lojistik, Fabrika/İmalathane…), ayrıntı isteğe bağlı. Talepte birden fazla tip seçilebilir.
- Benzer tip eşleştirmesi: Depo ↔ Fabrika/İmalathane, Dükkan ↔ Restoran, Ofis ↔ Hizmet gibi aileler 'benzer tip' olarak (koşullu) önerilir; tablo kodda, yapay zekânın yorumunda değil.
- Form bölümleri açılır-kapanır: Temel ve Lokasyon açık, diğerleri kapalı ve özet satırı gösterir.
- Konum yazarken öneri listesi: ilçe, mahalle, alt bölge ve referans noktalar harf harf önerilir, tıklayınca eklenir.
- Konum öğrenme: tanınmayan ifadeler birikir, birlikte geçtiği konum sayılır, güçlü öneri çıkar; onaylayınca sözlüğe girer. Yapay zekâya sorma seçeneği. Örnek: 'Cender Otel' → Gençlik (Işıklar).
- WhatsApp toplu içe aktarma: birden çok .txt / .zip sohbet dosyası, ön filtre (gürültü, eski mesaj, gruplar arası kopya), 10'arlı paketlerle yapay zekâ, sonra Hazır / Kontrol gerekli / Şemaya uymayan ayrımı ve toplu onay.
- Kaynak bilgisi: WhatsApp grubu, mesaj tarihi-saati, gönderen, dosya adı kayda yazılır ve detayda gösterilir.
- Geçerlilik süresi düzenlenebilir: kayıtta +30/+60/+90 gün veya tarih seçme; varsayılan süreler Ayarlar'dan değiştirilebilir.
- Eşleşmeler ekranına arama ve filtreler: portföy tipi, ilçe, en az skor, takip durumu, sadece acil.
- Veritabanı: yeni migration (konut kolonları, mesaj tarihi / dosya, konum öğrenme adayları, ayarlar tablosu). Yeni API'ler: /api/ayarlar, /api/kayit/:id/sure, /api/lokasyon/ogrenme, /api/ingest/whatsapp.

**Demo'da test edilecekler**

- [ ] Veri Girişi → 'Örnek iki grup dosyasıyla dene' → ön filtre tablosunu inceleyin → 'Hazır örnek sonuçlarla devam et' (ya da gerçek yapay zekâ) → 'Hazır olanların tümünü ekle'.
- [ ] Kendi WhatsApp grubunuzdan dışa aktardığınız bir .txt veya .zip dosyasını yükleyin; gürültü ve tekrar ayıklaması doğru mu?
- [ ] Konumlar → 'Yeni Sanayi' önerisini onaylayın; ardından bir formda 'Yeni Sanayi' yazınca tanınıyor mu?
- [ ] Yeni portföy → 'Daire / Rezidans' seçin: alanlar konuta uygun mu, 'Tüm alanlar' altında gereksiz alan var mı?
- [ ] Yeni talep → 'Fabrika / İmalathane' seçin, 'Bunlar da olur'dan Depo ekleyin; eşleşmelerde benzer tipler çıkıyor mu?
- [ ] Lokasyon kutusuna 'hur', 'ışık', 'cend' yazın; öneriler doğru mu?
- [ ] Bir kaydın geçerliliğini +30 gün uzatın; Ayarlar'dan varsayılan süreleri değiştirin.
- [ ] Eşleşmeler → arama kutusu ve filtreler beklediğiniz gibi daraltıyor mu?

## v3.2 · 30 Eylül 2026 — Birleşik demo uygulaması + sürümleme düzeni

- Tek tıkla açılan demo uygulama: Ana Sayfa, Talepler, Portföyler, Eşleşmeler, Veri Girişi, Kişiler, Test Araçları.
- Demo, gerçek uygulamanın kodunu çalıştırır: konum çözücü, kayıt doğrulama (Zod), teknik alan listesi, Gemini çıktı şeması.
- Örnek veri: Notion CRM'deki ticari kayıtlardan türetilmiş 10 portföy ve 8 talep. Değişiklikler tarayıcıda saklanır, 'Örnek veriyi sıfırla' ile baştan başlanır.
- Kayıt formu şemadan otomatik üretilir: mülk tipine göre ilgili teknik alanlar (endüstriyel: yükseklik, rampa, trafo; ticari: cephe, vitrin, trafik).
- Eşleştirme önizlemesi: kriter dökümü (✓ / ✗ / ?), kritik engeller, Sunulabilir / Koşullu / Uygun değil etiketi, lokasyon puanı (+20 / +10 / 0 / −15). AŞAMA 3'te kesinleşecek.
- WhatsApp mesajı yapıştır → yapay zekâ ile ayrıştır → şema denetimi → konum çözümü → havuza ekle.
- Sürüm düzeni: dağıtılan dosyalar 'ad_v3.2_30Eylul2026' biçiminde; kod dosyalarının başında sürüm satırı; değişiklik günlüğü SURUMLER.md.

**Demo'da test edilecekler**

- [ ] Talepler → 'Kazan üretim tesisi' talebini açın; eksik bilgiler ve kritik kriterler doğru mu?
- [ ] Eşleşmeler → Kundu 8000 m² depo ile TIR'lı lojistik talebinin kriter dökümüne bakın; puan mantıklı mı?
- [ ] Veri Girişi → Manuel Portföy: 'Depo / Antrepo' seçin, teknik alanlar ekranda doğru gruplanıyor mu?
- [ ] Veri Girişi → WhatsApp: gruptan gerçek bir mesaj yapıştırıp ayrıştırın; alanlar doğru dolduruluyor mu?
- [ ] Test Araçları → Konum çözücüye kendi yazdığınız bölge ifadelerini girin; yanlış çözülen var mı?
- [ ] Bir kaydı düzenleyip kaydedin, sayfayı yenileyin; değişiklik duruyor mu?

## v3.1 · 30 Eylül 2026 — AŞAMA 2 — Genişletilmiş veri modeli ve Türkiye lokasyon altyapısı

- 6 ana kategori, 61 mülk tipi; 8 işlem tipi (Devren Satılık/Kiralık, Kat Karşılığı, Günlük/Sezonluk dahil).
- MulkOzellik tablosu: 100'ü aşkın standart teknik sütun (alan, yükseklik, kapı, araç erişimi, rampa, vinç, trafo, sanayi elektriği, yangın, iskan, ruhsat, soğuk hava, otopark, trafik, cephe/vitrin).
- İlan sahibi: Malik, Emlakçı, Müteahhit, Firma, Partner, Portal. Veri kanalı ayrı alan.
- Türkiye geneli 81 il, 973 ilçe, 73.305 mahalle/köy; Antalya alt bölgeleri, komşu ilçeler, yazım farkları sözlüğü.
- Gemini çıktısı enum kısıtlı şemaya bağlandı; lokasyon ID'si yapay zekâ tarafından üretilmez.
