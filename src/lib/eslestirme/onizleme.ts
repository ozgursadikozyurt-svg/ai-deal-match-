/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026 (v3.33'ten)
 * v3.36 — UYUM SEVİYESİ 1–5 (ekranda yüzde yerine) + gerekçe listesi (neden bu seviye). Ölçüm: 19 Eki 2026 canlı veri, 16.095 çift;
 *   "yanlış" işaretlenen 40 eşleşmenin 10'u 92–100 alıyordu. Düzeltmeler: döviz çevrimi, talepteki anlamsız değerler (0 kW, 5 kW,
 *   çatı / duvar tipi) şart sayılmaz, "ara kat" isteyene giriş / son kat tutmaz, fazla oda ve üst üste ödün en fazla Koşullu,
 *   bütçesi bilinmeyen ama başka her şeyi tutan eşleşme 63'te değil 79'da (4/5) kalır.
 * EŞLEŞTİRME MOTORU v3 (v3.11; v2 = v3.5) — veritabanı ve yapay zekâ gerektirmeyen saf fonksiyon.
 * Metin benzerliği değil, ticari gayrimenkulün katı kuralları (Killer Criteria):
 *  1. Talep DNA'sı (talep-dna.ts): öldürücü kriterler = talepte "şart" denenler + kullanım amacının doğası
 *     (üretim → elektrik + ruhsat, soğuk zincir → soğuk hava…) + alan / bütçe / bölge (esnek denmedikçe).
 *  2. Öldürücü kriter karşılanmıyorsa UYGUN_DEGIL (skor ≤ 40). Bilinmiyorsa ya da talepte öldürücü bilgi
 *     eksikse en fazla KOSULLU ("sunmadan önce sor").
 *  3. Esnek: alan ±%20 / bütçe +%20; değilse alan ±%10 / bütçe +%10.
 *  4. Skor = Anahtar Uyum Matrisi (mülk grubuna göre ağırlıklar; talepte istenmeyen bileşen ağırlığı dağıtılır).
 *     Sanayi: Bölge 15 · Alan 15 · Fiyat 15 · Tip 10 · Elektrik 10 · Kullanım 10 · Yapı 5 · Ruhsat 5 · Açık alan 5 · Araç 5 · Diğer 5
 *  5. Lokasyon (v3.11 — mahalle komşuluğu, src/lib/lokasyon/komsuluk.ts): istenen mahalle / alt bölge / ilçe 1,0 ·
 *     sınır komşusu mahalle 0,85 · sınırdan ≤ 1,5 km 0,65 · ≤ 3 km 0,40 (koşullu) · daha uzak = bölge dışı
 *     ("bölge esnek" denmişse ≤ 5 km 0,15) · il geneli 0,8. İlçe sınırı engel değildir: Meltem (Muratpaşa) ↔ Arapsuyu (Konyaaltı) komşudur.
 *     Sınır verisi olmayan yerde (başka il, mahallesi girilmemiş portföy) eski kural: aynı ilçe 0,75 · komşu ilçe 0,4.
 *  6. Oda (v3.29): istenen oda 1,0 · bir oda fazla 0,9 · iki+ oda fazla 0,8 (fiyat bütçe içindeyse sunulur) · eksik oda = sağlanmadı.
 *  7. Bütçe altı (v3.11): fiyat bütçenin çok altındaysa (< %60 → 0,8 · < %40 → 0,6) puan düşer; talepte alt sınır varsa o kullanılır.
 *  8. Bir bileşenin puanı 0,6'nın altındaysa eşleşme en fazla KOŞULLU olur (v3.10'da uzak mahalle "Sunulabilir" çıkıyordu).
 *  9. v3.27 — (a) benzer ama "otomatik" olmayan aile (Daire ↔ Ofis) talep o tipi seçmedikçe elenir; (b) fiyat bütçenin %30'unun
 *     altındaysa elenir (farklı segment); (c) kiralık depoda aylık birim kira akla yatkın değilse fiyat yıllık sayılır ve uyarılır;
 *     (d) güven göstergesi: kaç kriterin gerçekten ölçüldüğü — güveni düşük eşleşme "Sunulabilir" olamaz;
 *     (e) talep metni başka bir tipi söylüyorsa ("ARSA" yazıyor, tip Ofis) uyarı + en fazla Koşullu.
 * Sayılar MODEL'de (aşağıda) durur; seçim gerekçesi ve deney: scripts/deney/model-karsilastir.ts, ALTYAPI §28.
 * Havuz sırası (Yetkili → CRM → Partner → Web ilanı) havuz.ts'de.
 */
import { MULK_OZELLIK_META, SIRALAMA, type MulkOzellikAlani } from "../domain/teknik-alanlar";
import { enIyiTipBenzerligi, tipGecerli, MULK_TIPI_META } from "../domain/kategori";
import { tipCeliskisi } from "../domain/tip-celiskisi";
import { odaSayisiAyristir, odaListesi, odaFarkPuani, istenenKatlarOf, katUyumu, katYaz } from "../domain/teknik-alanlar";

/** v3.15 — iki taraf da takasa açıksa eşleşme puanına eklenen küçük bonus (ayrı kriter satırı; uygunluk kararını değiştirmez). */
export const TAKAS_BONUS = 3;

/** v3.17 — skorun tavana çıkabilmesi için karşılaştırılabilmiş olması gereken alan sayısı */
export const VERI_YETERLI = 6;
/** v3.17 — eksik her alan için skor tavanından düşülen puan */
export const EKSIK_VERI_CEZASI = 7;
/** v3.19 — ölçülemeyen çekirdek bileşenin (alan/oda/fiyat) puanı: 1'e değil, kararsız 0,4'e sayılır */
export const BILINMEYEN_PUAN = 0.4;
/**
 * v3.22 — fiyat karşılaştırılamayan eşleşmenin (talepte bütçe ya da portföyde fiyat yok) skor çarpanı.
 * Ölçüm (v3.21): bütçesiz ama bölge / oda / m² tutan konut talebi 84, depo talebi 85 alıyordu; aynı talep bütçeyle 100.
 * Fiyatı hiç bilinmeyen bir eşleşme, bütçesi doğrulanmış çoğu eşleşmenin önüne geçiyordu.
 * Çarpan 0,75: en iyi bütçesiz eşleşme ~63–69'da kalır ("Skor ≥ 70" süzgecinin ve portföy edinme eşiği 80'in altı);
 * düz tavan yerine çarpan, bütçesizler arasındaki sırayı korur (m²'si de eksik olan daha aşağıda kalır).
 */
export const FIYATSIZ_CARPAN = 0.75; // v3.36'dan beri kullanılmıyor (bkz. FIYATSIZ_CEZA)
/**
 * v3.36 — bütçe ya da fiyat bilinmiyorsa: çarpan yerine sabit ceza + tavan. Ölçüm (19 Eki 2026): "Döşemealtı–Serik 4.000 m² depo"
 * talebine (bütçe yazılmamış, "kurumsal firma") 4.000 m² · 400 kW depo 63 alıyordu; çarpan iyi eşleşmeyi "zayıf" gösteriyordu.
 * Şimdi en iyi bütçesiz eşleşme 79 (4/5 "Güçlü aday · bütçeyi sorun"): doğrulanmış (85+) olanların altında, ama 3/5'in üstünde.
 */
export const FIYATSIZ_CEZA = 8, FIYATSIZ_SKOR_TAVANI = 79;
/**
 * v3.37 — talepte bütçe YOKSA fiyat bileşeni nötrdür (ağırlığı diğer bileşenlere dağılır): ceza, tavan, "Eksik" uyarısı yok.
 * Özgür (21 Eki 2026): "talepteki bütçe m²'ye göre değişebilir, bu yüzden skoru ekstra düşürme." Depo / sanayi talebi çoğu zaman
 * "2.000–4.000 m²" der, bütçe seçilen m²'ye göre konuşulur. Portföyde FİYAT yoksa ceza (FIYATSIZ_CEZA + tavan 79) aynen kalır.
 */
export const butcesizTalep = (t: { maxFiyat?: number | null; minFiyat?: number | null }) => t.maxFiyat == null && t.minFiyat == null;
/**
 * v3.38 — v3.37'nin "bütçesiz talep nötr" kuralı YALNIZCA güvenilir talepte geçerli: ★ Benim talebi ya da talepte "Bütçe m²'ye göre"
 * işaretli (`butceSerbest`). Özgür (21 Eki 2026, canlı deneme): "içeri aktarılan tüm ilanlarda bütçe olmayanlar 5/5 oldu; bütçe
 * olmadığı için dairelerde çok fazla eşleşmeye giriyor, eşleşme ekranını dolduruyor." Ölçüm (21 Eki, 109 talep × 589 portföy):
 * bütçesiz 18 içeri aktarılmış talep 597 eşleşme üretiyordu (tek bir daire talebi 134).
 * İçeri aktarılmış bütçesiz talep: fiyat ölçülemez (0,4) + −8 ve en fazla 64 → 3/5 "Sorulacak" (eşleşme listesinde varsayılan
 * süzgeç ≥ 3/5; listenin üstünü bütçesi bilinen eşleşmelere bırakır).
 */
export const BUTCESIZ_ICERI_SKOR_TAVANI = 64;
/** v3.38 — motor girdisi: ★ Benim talebi (elle işaret ya da Ayarlar'daki ad / telefon) bütçesizse "Bütçe m²'ye göre" sayılır */
export const butceSerbestle = <V extends { tip?: string; butceSerbest?: boolean | null; isaret?: string | null }>(v: V, benim = false): V =>
  v.tip === "TALEP" && !v.butceSerbest && (benim || v.isaret === "BENIM") ? { ...v, butceSerbest: true } : v;
/** v3.36 — fazla oda en fazla Koşullu (≤ 84); iki ve üstü oda fazlaysa ≤ 74. Ölçüm: 2+1 talebine 3+1 kiralık üç eşleşme 92–98 "Sunulabilir" çıkıp "yanlış" işaretlendi. */
export const FAZLA_ODA_IKI_SKOR_TAVANI = 74;
/** v3.36 — üst üste ödün (fazla oda + bütçe üstü, m² sınır dışı + komşu mahalle…): ilkinden sonraki her ödün −6 ve en fazla 79 */
export const ODUN_CEZASI = 6, ODUN_SKOR_TAVANI = 79;
/**
 * v3.36 — dövizli fiyatı TL'ye çevirmek için yaklaşık kur (14 Eki 2026 piyasa: USD 49,4 · EUR 55,4). Eşleştirme kaba karşılaştırma
 * yapar (bütçe ±%10); kur birkaç puan oynasa da sonuç değişmez. Talep "3.000 USD" iken TL'lik kiralarla 3.000 TL gibi karşılaştırılıyordu.
 */
export const DOVIZ_TL: Record<string, number> = { TRY: 1, USD: 49.4, EUR: 55.4, GBP: 64 };
/** v3.36 — talepte bu değerin altındaki elektrik isteği anlamsızdır (ev aboneliği; yapay zekâ "5 kW" yazıyordu) — şart sayılmaz */
export const ELEKTRIK_ANLAMLI_EN_AZ = 10;
/** v3.36 — talepte "tercih" sayılan tanım alanları: şart denmedikçe uymaması yalnızca −3 (tavan yok), bilinmemesi cezasız */
export const TERCIH_ALANLARI: ReadonlySet<string> = new Set(["catiTipi", "duvarTipi", "cepheYonleri"]); // ısınma (doğalgaz) konutta gerçek istektir, tercih sayılmaz
/** v3.36 — bina yaşı üst sınırında küçük aşım ödün sayılır (en az 2 yıl ya da %15): "yaşı en fazla 16-17" talebine 18 yaşındaki daire sunulmuştu */
export const BINA_YASI_TOLERANS = (sinir: number) => Math.max(2, Math.round(sinir * 0.15));
export const TERCIH_CEZASI = 3;
/** v3.36 — uyum seviyesi (ekranda 1–5). Skor sıralama için içeride kalır. */
export type Seviye = 1 | 2 | 3 | 4 | 5;
export const SEVIYE_ETIKET: Record<Seviye, string> = { 5: "Sunulabilir", 4: "Güçlü aday", 3: "Sorulacak", 2: "Zayıf", 1: "Uymuyor" };
export const SEVIYE_ACIKLAMA: Record<Seviye, string> = {
  5: "Temel kriterlerin hepsi doğrulandı — sorulmadan sunulabilir",
  4: "Tek bir soru ya da küçük ödün var (komşu mahalle, bütçe / bir özellik bilinmiyor, fazla oda)",
  3: "Şart olan bir bilgi bilinmiyor ya da birkaç ödün var — sunmadan önce sorun",
  2: "İstenen bir özellik yok, kat tutmuyor ya da konum uzak",
  1: "Öldürücü kriter tutmuyor",
};
/** Skor eşikleri: 85+ → 5 (yalnızca Sunulabilir) · 70+ → 4 · 55+ → 3 · 41+ → 2 · altı 1 */
export const SEVIYE_ESIK = { 5: 85, 4: 70, 3: 55, 2: 41 } as const;
export function seviyeOf(skor: number, uygunluk: Uygunluk): Seviye {
  if (uygunluk === "UYGUN_DEGIL") return 1;
  if (uygunluk === "SUNULABILIR" && skor >= SEVIYE_ESIK[5]) return 5;
  return skor >= SEVIYE_ESIK[4] ? 4 : skor >= SEVIYE_ESIK[3] ? 3 : 2;
}
/** Seviyenin alt skoru (süzgeç: "en az 4/5" → skor ≥ 70) */
export const seviyeAltSkor = (n: number): number => (n >= 5 ? SEVIYE_ESIK[5] : n >= 4 ? SEVIYE_ESIK[4] : n >= 3 ? SEVIYE_ESIK[3] : n >= 2 ? SEVIYE_ESIK[2] : 0);
/** v3.22.1 — talepte "istemiyor" denince portföyde var olması uyumsuzluk sayılan evet/hayır alanları */
export const ISTENMEYEBILIR: ReadonlySet<string> = new Set(["siteIcinde", "havuz"]);
/**
 * v3.27 — aylık birim kiranın (TL/m²) akla yatkın üst sınırı; aşılırsa fiyat büyük olasılıkla YILLIK girilmiştir.
 * Ölçüm (13 Eki 2026, canlı 95 kiralık depo): medyan 129 TL/m², gerçek en yüksek ~250; "aylık" görünen 11 ilan 830–1.670 TL/m²
 * ve hepsinin 12'ye bölünmüş hâli medyana oturuyor (biri başlığında "YILLIK KİRA" yazıyor). Yalnızca sanayi grubu: konut ve
 * cadde dükkanında birim kira geniş aralıkta, eşik güvenilir değil.
 */
export const KIRA_BIRIM_UST: Partial<Record<"SANAYI" | "TICARI" | "KONUT" | "ARSA", number>> = { SANAYI: 600 };
/**
 * v3.28 — kirada m² başına aylık bu tutarın altı akla yatkın değildir (oda / birim fiyatı, eksik sıfır): fiyat "bilinmiyor" sayılır.
 * Ölçüm (14 Eki 2026): "1000 m² depo · 1.200 TL/ay" ilanı aslında oda başı eşya deposuydu (1,2 TL/m²); 150–200 bin bütçeli üç depo
 * talebine öneriliyordu ("yanlış" işaretlendi). Gerçek en düşük depo kirası ~17 TL/m² (açık alanlı).
 */
export const KIRA_BIRIM_ALT = 10;
/** v3.28 — "Koşullu" eşleşmenin skor tavanı: 85+ = sorulmadan sunulabilir (2+1 talebine 3+1 daire 91 alıyordu) */
export const KOSULLU_SKOR_TAVANI = 84;
/** v3.27 — güven: ölçülen kriter sayısı bunun altındaysa (≤) güven DÜŞÜK; bu ve üstüyse YÜKSEK olabilir */
export const GUVEN_DUSUK_EN_COK = 3, GUVEN_YUKSEK_EN_AZ = 6;
/**
 * v3.27 — talepte istenen ama portföyde bilgisi olmayan her özellik (ofis, rampa, elektrik…) için puandan düşülen, en çok
 * BILINMEYEN_ISTEK_TAVAN. Ölçüm (13 Eki 2026): 99 depo portföyünün 83'ü portaldan yalnızca başlıkla geliyor; "ofisli depo"
 * talebine ofisi doğrulanmış depo da, ofis bilgisi hiç olmayan depo da 90 alıyordu. Eleme yapılmaz (depo yine görünür),
 * yalnızca doğrulanmış olan öne geçer ve bilinmeyen istek "sunmadan önce sor" (Koşullu) yapar.
 */
export const BILINMEYEN_ISTEK_CEZASI = 4, BILINMEYEN_ISTEK_TAVAN = 12;
/** v3.27 — istenen bir özellik bilinmiyorsa skor bunu geçemez: doğrulanmış eşleşme (ör. ofisi kesin olan depo) her zaman üstte kalır */
export const BILINMEYEN_ISTEK_SKOR_TAVANI = 84; // v3.36: 85 → 84 (bilinmeyen istek zaten Koşullu)
/** v3.27 — istenen özellik portföyde açıkça YOK ise (ör. ofis yok): engel değilse bile bilinmeyenden daha aşağı sıralanır */
export const KARSILANMAYAN_ISTEK_CEZASI = 8, KARSILANMAYAN_ISTEK_TAVAN = 16;
export const KARSILANMAYAN_ISTEK_SKOR_TAVANI = 64; // v3.36: 70 → 64 (3/5 "Sorulacak"ın altı); v3.33: 80 → 70
/**
 * v3.33 — talepte ŞART olan bir kriter portföyde bilinmiyorsa (elektrik gücü yazılmamış depo, m²'si olmayan ilan) her biri için
 * düşülen puan ve skor tavanı. Ölçüm (19 Eki 2026, Özgür): "50 kW şart" talebine elektriği bilinmeyen depolar 83–84 alıyordu —
 * bilinmeyen şart, sıradan bir bilinmeyen gibi yalnızca −4 sayılıyordu; 105 depo portföyünün 22'sinde güç doğrulanmışken onlar öne
 * geçemiyordu. Elenmez (Koşullu, "Sorulacak"), ama doğrulanmış eşleşmelerin (85+) ve şartsız bilinmeyenlerin (≤ 84) altına iner.
 * Sıralama merdiveni: doğrulanmış 85–100 · şartsız bilinmeyen ≤ 84 · şartı bilinmeyen ≤ 74 · karşılanmayan istek ≤ 70 · kat uymuyor ≤ 60 · uygun değil ≤ 40.
 */
export const SART_BILINMEYEN_CEZASI = 15, SART_BILINMEYEN_SKOR_TAVANI = 69; // v3.36: 74 → 69 (3/5)
/**
 * v3.33 — istenen kat tutmuyorsa (talep "katta" / ara kat, portföy giriş · zemin · son kat): elenmez ama listenin sonuna iner.
 * Özgür (19 Eki 2026): "katta" diyen müşteriye giriş, zemin, son kat sunulmaz; yine de tercih değişebileceği için düşük puanla görünsün.
 */
export const KAT_UYMUYOR_SKOR_TAVANI = 54; // v3.36: 60 → 54 (2/5 "Zayıf")
/** v3.33 — portföyde elektrik gücü alanı boşsa ilan metninden okunur ("40 kVA", "60 kw"); kW = kVA = kwa (eşit sayılır) */
export function metindenGuc(k: Pick<OnizlemeKayit, "baslik" | "aciklama" | "hamMetin" | "ozet">): number | null {
  const m = [k.baslik, k.aciklama, k.hamMetin, k.ozet].filter(Boolean).join(" ").toLocaleLowerCase("tr").match(/(\d{1,5})\s*(?:k\.?v\.?a\b|kwa\b|kw\b|kilovat)/u);
  const n = m ? Number(m[1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}
const sayiMi = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null);
export type GuvenSeviye = "YUKSEK" | "ORTA" | "DUSUK";
export interface Guven { seviye: GuvenSeviye; olculen: number; toplam: number; aciklama: string }

/** v3.17 — iki kayıtta da boş olan ve skoru şüpheli kılan temel alanlar (kullanıcıya "tamamlayın" denir) */
export function eksikVeriUyarilari(t: OnizlemeKayit, p: OnizlemeKayit): string[] {
  const u: string[] = [];
  const talepAlan = t.minM2 == null && t.maxM2 == null, portfoyAlan = p.m2 == null;
  if (talepAlan || portfoyAlan) u.push(talepAlan && portfoyAlan ? "Talepte ve portföyde m² yazılı değil" : talepAlan ? "Talepte m² yazılı değil" : "Portföyde m² yazılı değil");
  // oda yalnızca konut grubunda aranır (depo, arsa, dükkan için anlamsız uyarı verilmez)
  if (matrisOf(t.mulkTipi) === "KONUT" && !t.odaSayisi && !p.odaSayisi) u.push("Talepte ve portföyde oda sayısı yazılı değil");
  // v3.37 — Benim / "Bütçe m²'ye göre" talepte bütçe yokluğu "eksik" sayılmaz; v3.38: içeri aktarılmış talepte yine uyarı
  if (t.maxFiyat == null && t.minFiyat == null && !t.butceSerbest) u.push("Talepte bütçe yazılı değil");
  if (p.fiyat == null) u.push("Portföyde fiyat yazılı değil");
  const mahalle = (x: OnizlemeKayit) => arananLok(x.lokasyonlar).some((l) => l.mahalleId != null || l.altBolgeId != null);
  if (!mahalle(t) && !mahalle(p)) u.push("Konum yalnızca ilçe düzeyinde (mahalle yazılı değil)");
  const oz = (x: OnizlemeKayit) => Object.keys(x.ozellik ?? {}).length;
  if (oz(t) + oz(p) === 0) u.push("Teknik özellik yazılı değil");
  return u;
}
import { MULK_TIPI_META as TIP_META } from "../domain/kategori";
import { talepDnasi, type TalepDna } from "./talep-dna";
import type { KomsulukIndeksi, MahalleYakinligi } from "../lokasyon/komsuluk";
import { arananLok, haricLok, haricteMi } from "../lokasyon/haric";

/** v3.11 — puanlama modeli. Değerler etiketli senaryo deneyinde seçildi (scripts/deney/model-karsilastir.ts). */
export interface ModelAyar {
  lok: {
    /** sınır komşusu mahalle (aynı ilçe) */ komsu: number;
    /** v3.28 — sınır komşusu ama başka ilçede (Güzeloba ↔ Altıntaş) */ komsuIlceDisi: number;
    /** sınırdan ≤ yakinM (aynı ilçe) */ yakin: number; yakinM: number;
    /** sınırdan ≤ ortaM (koşullu) */ orta: number; ortaM: number;
    /** sınırdan ≤ uzakM — yalnızca "bölge esnek" talepte sayılır */ uzak: number; uzakM: number;
    /** talep yalnızca ilçe demiş, portföy o ilçede */ ilce: number;
    /** v3.28 — talep hem ilçeyi hem o ilçeden mahalleleri saymış; portföy ilçede ama sayılan mahallelerde değil */ ilceGenel: number;
    /** v3.28 — talep yalnızca ilçe demiş; portföy o ilçeye sınır komşusu bir mahallede (başka ilçede) */ ilceKomsu: number;
    /** sınır verisi yokken: aynı ilçe / komşu ilçe */ ilceVerisiz: number; komsuIlce: number;
    /** alt bölgenin mahalleleri tanımlı değil, portföy aynı ilçede */ altBolgeTanimsiz: number;
    /** v3.29 — talep bir cadde / bulvar (TICARI_AKS) istiyor, portföy yalnızca o aksın geçtiği mahallede (aksı belirtmemiş) */ aksMahalle: number;
    ilGeneli: number;
  };
  oda: { fazla1: number; fazla2: number };
  /** fiyat / bütçe oranı esik'in altındaysa puan; null = bütçe altı cezası yok */
  fiyatAlt: { esik1: number; puan1: number; esik2: number; puan2: number; /** v3.27 — bunun altı elenir (farklı segment) */ taban?: number } | null;
  /** bir bileşenin puanı bunun altındaysa eşleşme en fazla KOŞULLU */
  kosulluAlti: number;
}
export const MODEL: ModelAyar = {
  // v3.28 — kullanıcı geri bildirimiyle yeniden ayarlandı (13–14 Eki 2026: 34 "yanlış / fiyat" ve 11 "sunuldu" eşleşmesi).
  // Sunulan 11 eşleşmenin 10'u aynı mahallede; "yanlış" denenlerin çoğu yakın mahalle (500 m–1,4 km) ya da başka ilçe.
  lok: { komsu: 0.75, komsuIlceDisi: 0.6, yakin: 0.45, yakinM: 1500, orta: 0.3, ortaM: 3000, uzak: 0.15, uzakM: 5000, ilce: 1, ilceGenel: 0.85, ilceKomsu: 0.5, ilceVerisiz: 0.75, komsuIlce: 0.4, altBolgeTanimsiz: 0.5, aksMahalle: 0.75, ilGeneli: 0.8 },
  // v3.29 — fazla oda bütçe içindeyse sunulur (Özgür, 14 Eki 2026: "aynı bütçedeyse fazla odanın kimseye zararı yok");
  // tam oda yine önde kalsın diye +1 0,9 · +2 ve üstü 0,8. Eksik oda sağlanmadı (konutta öldürücü).
  oda: { fazla1: 0.9, fazla2: 0.8 },
  fiyatAlt: { esik1: 0.6, puan1: 0.8, esik2: 0.4, puan2: 0.6, taban: 0.3 },
  kosulluAlti: 0.6,
};
export type LokasyonKademe = "AYNI_MAHALLE" | "ALT_BOLGE" | "AKS_MAHALLE" | "ILCE" | "ILCE_GENEL" | "KOMSU_MAHALLE" | "YAKIN" | "ORTA" | "UZAK" | "ILCE_VERISIZ" | "KOMSU_ILCE" | "IL_GENELI" | "BILINMIYOR" | "DISINDA";
/**
 * v3.28 — konum kademesine göre skor tavanı. Ağırlıklı ortalamada konum tek başına skoru yeterince düşürmüyordu: "yanlış" işaretlenen
 * yakın mahalle eşleşmeleri 86–88 alıyordu. Tavanla ekrandaki sayı "Koşullu" ile tutarlı olur: istenen yer 85–100, komşu ≤ 80, yakın ≤ 70.
 */
export const KONUM_SKOR_TAVANI: Partial<Record<LokasyonKademe, number>> = { KOMSU_MAHALLE: 80, AKS_MAHALLE: 80, YAKIN: 69, ILCE_VERISIZ: 75, KOMSU_ILCE: 64, ORTA: 60, UZAK: 50, BILINMIYOR: 69, DISINDA: 45 }; // v3.36: yakın / bilinmiyor 70 → 69, komşu ilçe 65 → 64 (3/5) // DISINDA: "bölge esnek" talepte 5 km ötesi uzaktan aşağıda
/** v3.28 — "Sunulabilir" yalnızca istenen yerin kendisinde: komşu / yakın mahalle en fazla "Koşullu" (müşteriye sorulur) */
export const TAM_KONUM: ReadonlySet<LokasyonKademe> = new Set(["AYNI_MAHALLE", "ALT_BOLGE", "ILCE", "ILCE_GENEL", "IL_GENELI"]);

export type Uygunluk = "SUNULABILIR" | "KOSULLU" | "UYGUN_DEGIL";
export type KriterSonuc = "SAGLANDI" | "SAGLANMADI" | "BILINMIYOR";

export interface OnizlemeLokasyon {
  ilId: number;
  ilceId?: number | null;
  mahalleId?: number | null;
  altBolgeId?: number | null;
  birincil?: boolean;
  /** v3.22 — talepte hariç tutulan bölge ("Hurma, Sarısu HARİÇ"): portföy burada ise eşleşme kesin engellenir */
  haric?: boolean;
}

export interface OnizlemeKayit {
  tip: "PORTFOY" | "TALEP";
  mulkTipi: string;
  alternatifMulkTipleri?: string[];
  islemTipi: string;
  alternatifIslemTipleri?: string[];
  fiyat?: number | null;
  minFiyat?: number | null;
  maxFiyat?: number | null;
  fiyatPeriyodu?: string;
  /** v3.38 — talepte bütçe yoksa puan düşürülmez (★ Benim talebi ya da "Bütçe m²'ye göre" işaretli). Yalnızca talepte anlamlı. */
  butceSerbest?: boolean | null;
  /** v3.36 — TRY (varsayılan), USD, EUR, GBP: karşılaştırmadan önce TL'ye çevrilir (bkz. DOVIZ_TL) */
  paraBirimi?: string | null;
  m2?: number | null;
  minM2?: number | null;
  maxM2?: number | null;
  m2ToleransYuzde?: number | null;
  odaSayisi?: string | null;
  krediyeUygun?: boolean | null;
  /** v3.15 — takasa açık (talep ve portföy) */
  takasaAcik?: boolean | null;
  aciliyet?: string | null;
  lokasyonlar: OnizlemeLokasyon[];
  ozellik?: Record<string, unknown> & { kritikKriterler?: string[]; esnekKriterler?: string[]; eksikBilgiler?: string[]; kullanimAmaclari?: string[] };
  /** v3.28 — aynı kişi denetimi: kayda bağlı kişiler ve gönderenin telefonu */
  kisiler?: { kisiId: string }[] | null; kisiId?: string | null; gondeTelefon?: string | null;
  /** v3.27 — tip çelişkisi denetimi için (yoksa denetim atlanır) */
  baslik?: string | null; aciklama?: string | null; hamMetin?: string | null; ozet?: string | null;
}

export interface LokasyonBaglami {
  /** "ilceA-ilceB" (iki yönlü eklenmiş) */
  komsuIlceler: Set<string>;
  /** altBolgeId → o alt bölgenin mahalle ID'leri */
  altBolgeMahalleleri: Map<number, Set<number>>;
  /** v3.11 — mahalle komşuluk / mesafe tablosu (yoksa eski ilçe kuralı işler) */
  komsuluk?: KomsulukIndeksi;
  /** v3.11 — açıklama metni için mahalle adı ("Komşu mahalle · Fener'e sınır") */
  mahalleAdi?: (mahalleId: number) => string | undefined;
  /**
   * v3.29 — cadde / bulvar alt bölgeleri (tip TICARI_AKS: Barınaklar Bulvarı, Işıklar Caddesi) → adını arayan ifade (bkz. aksIfadesi).
   * Aks bir şerittir, geçtiği mahallenin tamamı değil: portföy aksı konumunda ya da ilan metninde belirtmişse tam uyum, yalnızca o
   * mahalledeyse Koşullu (aksa yakınlığı sorulur). Ölçüm (14 Eki 2026): "Fener, Barınaklar Bulvarı" talebine üç Güzeloba dairesi
   * "yanlış" işaretlenmişti; bulvar Güzeloba'dan geçtiği için mahalle eşlemesiyle üçü de 100 puan "Sunulabilir" olacaktı.
   */
  aksAltBolgeler?: Map<number, RegExp>;
}

export interface KriterSatiri {
  anahtar: string;
  etiket: string;
  talep: string;
  portfoy: string;
  sonuc: KriterSonuc;
  kritik: boolean;
  /** v3.5 — 0–1 kısmi puan (tolerans içinde ama sınır dışı → 0,75) */
  puan?: number;
  /** v3.5 — matris bileşeni (ELEKTRIK, YAPI…) */
  bilesen?: string;
  /** v3.36 — tercih (şart değil): uymaması yalnızca küçük eksi, "karşılanmayan istek" tavanı uygulanmaz */
  tercih?: boolean;
}

export interface MatrisBileseni { kod: string; etiket: string; agirlik: number; puan: number | null }

export interface OnizlemeSonucu {
  uygunluk: Uygunluk;
  skor: number; // 0–100
  /** v3.3 — mülk tipi uyumu: 1 aynı tip, 0.9 aynı aile, 0.4–0.6 benzer aile */
  tipUyumu: { oran: number; aciklama: string; talepTipi: string };
  /** Eski gösterge (+20 aynı mahalle · +10 alt bölge · 0 · −15 komşu ilçe); null = bölge dışı. Skoru lokasyonOrani belirler. */
  lokasyonPuani: number | null;
  /** v3.11 — konum uyumu 0–1 (matristeki "Bölge" bileşeninin puanı) */
  lokasyonOrani: number;
  /** v3.11 — konum kademesi (ekranda etiket ve filtre için) */
  lokasyonKademe: LokasyonKademe;
  /** v3.11 — istenen bölgeye sınırdan sınıra mesafe (m); komşuysa 0, bilinmiyorsa null */
  lokasyonMesafeM: number | null;
  lokasyonAciklama: string;
  kriterler: KriterSatiri[];
  kritikEngeller: string[];
  bilinmeyenKritikler: string[];
  /** v3.5 — Anahtar Uyum Matrisi dökümü (puan null = talepte istenmedi, ağırlığı dağıtıldı) */
  matris: { ad: string; bilesenler: MatrisBileseni[] };
  /** v3.5 — talepte eksik öldürücü bilgiler (müşteriye sorulacak) */
  talepEksikleri: string[];
  /** v3.17 — "Genel özellikler eksik, tamamlayın": skorun güvenilir olması için doldurulması gereken alanlar */
  veriEksikleri: string[];
  /** v3.27 — "Kontrol edin": fiyat yıllık girilmiş olabilir, talep metni başka tip diyor… */
  uyarilar: string[];
  /** v3.27 — kaç kriter gerçekten ölçülebildi */
  guven: Guven;
  dna: TalepDna;
  /** v3.36 — uyum seviyesi 1–5 (ekranda yüzde yerine gösterilir) */
  seviye: Seviye;
  /** v3.36 — seviyeyi düşüren nedenler, etkisine göre sıralı ("Bütçe yazılmamış", "Elektrik şart ama portföyde yok"…) */
  gerekceler: string[];
}

// ───────── Anahtar Uyum Matrisi ─────────
type MatrisAdi = "SANAYI" | "TICARI" | "KONUT" | "ARSA";
export const MATRISLER: Record<MatrisAdi, { ad: string; b: [string, string, number][] }> = {
  SANAYI: { ad: "Sanayi / depo", b: [["BOLGE", "Bölge", 15], ["ALAN", "Alan", 15], ["FIYAT", "Fiyat", 15], ["TIP", "Mülk tipi", 10], ["ELEKTRIK", "Elektrik", 10], ["KULLANIM", "Kullanım", 10], ["YAPI", "Yapı / yükseklik", 5], ["RUHSAT", "Ruhsat / iskan", 5], ["ACIK_ALAN", "Açık alan", 5], ["ARAC", "Araç erişimi", 5], ["DIGER", "Diğer", 5]] },
  TICARI: { ad: "Ticari", b: [["BOLGE", "Bölge", 20], ["ALAN", "Alan", 15], ["FIYAT", "Fiyat", 15], ["TIP", "Mülk tipi", 10], ["CEPHE", "Cephe / trafik", 15], ["RUHSAT", "Ruhsat / iskan", 5], ["OTOPARK", "Otopark", 5], ["KULLANIM", "Kullanım", 5], ["DIGER", "Diğer", 10]] },
  KONUT: { ad: "Konut", b: [["BOLGE", "Bölge", 20], ["FIYAT", "Fiyat", 20], ["ALAN", "Alan", 10], ["TIP", "Mülk tipi", 10], ["ODA", "Oda sayısı", 15], ["KONUT", "Konut özellikleri", 15], ["DIGER", "Diğer", 10]] },
  ARSA: { ad: "Arsa", b: [["BOLGE", "Bölge", 25], ["FIYAT", "Fiyat", 25], ["ALAN", "Alan", 20], ["IMAR", "İmar", 20], ["TIP", "Mülk tipi", 10]] },
};
/** v3.29 — cadde / bulvar adının ilk sözcüğü ("Barınaklar Bulvarı" → barınaklar), Türkçe harf sınırıyla; ilan metninde aranır */
export const aksIfadesi = (ad: string): RegExp => {
  const k = ad.toLocaleLowerCase("tr").split(/\s+/)[0].replace(/[ıi]/g, "[ıi]").replace(/[şs]/g, "[şs]").replace(/[çc]/g, "[çc]").replace(/[ğg]/g, "[ğg]").replace(/[öo]/g, "[öo]").replace(/[üu]/g, "[üu]");
  return new RegExp(`(?<![\\p{L}])${k}`, "u");
};
/** v3.29 — tek bir evet/hayır alanına karşılık gelen kriterler: "şart" işaretlenince alan "istiyor" sayılır */
const KRITIK_EVET_ALANI: Record<string, string> = { ASANSOR: "asansor", HAVUZ: "havuz" };
/** Kriter → matris bileşeni (matriste yoksa DIGER) */
const BILESEN: Record<string, string> = {
  ALAN: "ALAN", KAPALI_ALAN: "ALAN", ARSA_ALANI: "ALAN", FIYAT: "FIYAT", MULK_TIPI: "TIP",
  ELEKTRIK: "ELEKTRIK", TRAFO: "ELEKTRIK", SANAYI_ELEKTRIGI: "ELEKTRIK",
  KULLANIM_AMACI: "KULLANIM", GIDAYA_UYGUNLUK: "KULLANIM", SOGUK_HAVA: "KULLANIM",
  YUKSEKLIK: "YAPI", CATI_DUVAR: "YAPI", KAPI: "YAPI", VINC: "YAPI", BINA_YASI: "YAPI",
  RUHSAT: "RUHSAT", ISKAN: "RUHSAT", IMAR: "IMAR", ACIK_ALAN: "ACIK_ALAN", ARAC_ERISIMI: "ARAC", RAMPA: "ARAC",
  CEPHE_VITRIN: "CEPHE", YAYA_TRAFIGI: "CEPHE", ARAC_TRAFIGI: "CEPHE", ZEMIN_KAT_GIRIS: "CEPHE", OTOPARK: "OTOPARK",
  ODA_SAYISI: "ODA", BANYO: "KONUT", ISINMA: "KONUT", ESYA: "KONUT", SITE_GUVENLIK: "KONUT", BALKON_BAHCE: "KONUT", CEPHE_YON: "KONUT", MANZARA: "KONUT", KREDI: "KONUT", KAT: "KONUT",
  ASANSOR: "KONUT", HAVUZ: "KONUT", // v3.29 — ticari matriste KONUT bileşeni yok, DIGER sayılır
};
export function matrisOf(mulkTipi: string): MatrisAdi {
  const g = TIP_META[mulkTipi as keyof typeof TIP_META]?.grup;
  return g === "ENDUSTRIYEL" ? "SANAYI" : g === "KONUT" || g === "DEVRE_MULK" ? "KONUT" : g === "ARSA" ? "ARSA" : "TICARI";
}

const fmt = (v: unknown): string => {
  if (v == null) return "—";
  if (typeof v === "boolean") return v ? "Var" : "Yok";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "number") return v.toLocaleString("tr-TR");
  return String(v);
};

/**
 * Talep ile portföyün temel uyumu (tip ve işlem). false ise hiç karşılaştırılmaz.
 * v3.3: tip uyumu src/lib/domain/kategori.ts'deki aile/benzerlik tablosundan gelir
 * (Depo ↔ Fabrika/İmalathane benzer, Dükkan ↔ Restoran benzer, Daire ↔ Depo asla).
 */
/**
 * v3.28 — talep ile portföy aynı kişiye mi ait? (kayda bağlı kişi ya da gönderenin telefonu)
 * Bir emlakçının kendi talebini kendi portföyüyle eşleştirmek fırsat değildir; o eşleşmeyi kendisi zaten yapar.
 * Ölçüm (14 Eki 2026): 63 çift (çoğu "Ayşegül emlak" ve "Nilgün Özçelebi"); biri birinci sırada 92 puandı ve "yanlış" işaretlendi.
 */
export function ayniKisi(t: Pick<OnizlemeKayit, "kisiler" | "kisiId" | "gondeTelefon">, p: Pick<OnizlemeKayit, "kisiler" | "kisiId" | "gondeTelefon">): boolean {
  const kimler = (k: typeof t) => new Set([k.kisiId, ...(k.kisiler ?? []).map((x) => x.kisiId)].filter((x): x is string => !!x));
  const a = kimler(t);
  for (const x of kimler(p)) if (a.has(x)) return true;
  const tel = (v?: string | null) => { const d = (v ?? "").replace(/\D/g, ""); return d.length >= 10 ? d.slice(-10) : null; };
  const ta = tel(t.gondeTelefon), pa = tel(p.gondeTelefon);
  return !!ta && ta === pa;
}

export function temelUyum(t: OnizlemeKayit, p: OnizlemeKayit): boolean {
  const islemler = new Set([t.islemTipi, ...(t.alternatifIslemTipleri ?? [])]);
  const tip = enIyiTipBenzerligi([t.mulkTipi, ...(t.alternatifMulkTipleri ?? [])] as any, p.mulkTipi as any);
  return tipGecerli(tip) && islemler.has(p.islemTipi) && !ayniKisi(t, p);
}

interface LokSonuc { puan: number | null; oran: number; kademe: LokasyonKademe; mesafeM: number | null; aciklama: string; /** portföyün mahallesi bilinmiyor → sunmadan önce sor */ belirsiz?: boolean; /** v3.22 — portföy talebin hariç tuttuğu yerde */ haric?: boolean }
const kmYaz = (m: number) => (m < 950 ? `${Math.max(100, Math.round(m / 100) * 100)} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`);

/**
 * v3.11 — konum uyumu. Talebin her bölgesi için portföyün (birincil) konumuna bakılır, en iyisi alınır.
 * Sıra: tam istenen yer → mahalle komşuluğu / mesafesi (sınır verisi varsa) → eski ilçe kuralı (veri yoksa).
 */
function lokasyonPuani(t0: OnizlemeKayit, p: OnizlemeKayit, b: LokasyonBaglami, A: ModelAyar, esnek: boolean): LokSonuc {
  const L = A.lok;
  const pl = p.lokasyonlar.find((l) => l.birincil) ?? p.lokasyonlar[0];
  if (!pl) return { puan: 0, oran: L.ilGeneli, kademe: "BILINMIYOR", mesafeM: null, aciklama: "Portföyün konumu girilmemiş" };
  // v3.22 — hariç tutulan bölge: "Hurma, Sarısu HARİÇ" → Hurma'daki portföy "bölge esnek" denmiş olsa da elenir
  const h = haricteMi(pl, haricLok(t0.lokasyonlar), b.altBolgeMahalleleri);
  if (h) {
    const ad = (h.mahalleId && b.mahalleAdi?.(h.mahalleId)) || null;
    return { puan: null, oran: 0, kademe: "DISINDA", mesafeM: null, aciklama: `Talepte hariç tutulan bölge${ad ? ` · ${ad}` : ""}`, haric: true };
  }
  const t = { ...t0, lokasyonlar: arananLok(t0.lokasyonlar) };
  if (!t.lokasyonlar.length) return { puan: 0, oran: L.ilGeneli, kademe: "IL_GENELI", mesafeM: null, aciklama: "Talepte bölge sınırı yok (il geneli)" };
  // v3.10 — Türkiye geneli: talep başka bir ilde arıyorsa o ilin dışındaki portföy "bölge dışı"dır
  const tIller = new Set(t.lokasyonlar.map((l) => l.ilId).filter(Boolean));
  if (tIller.size && pl.ilId && !tIller.has(pl.ilId)) return { puan: null, oran: 0, kademe: "DISINDA", mesafeM: null, aciklama: "Talep edilen ilin dışında" };
  if (t.lokasyonlar.every((l) => !l.ilceId && !l.altBolgeId)) return { puan: 0, oran: L.ilGeneli, kademe: "IL_GENELI", mesafeM: null, aciklama: "Talepte bölge sınırı yok (il geneli)" };

  let enIyi: LokSonuc = { puan: null, oran: 0, kademe: "DISINDA", mesafeM: null, aciklama: "Talep edilen bölgelerin dışında" };
  const dene = (s: LokSonuc) => { if (s.oran > enIyi.oran || (s.oran === enIyi.oran && enIyi.puan == null && s.puan != null)) enIyi = s; };
  const K = b.komsuluk;
  const ad = (id?: number | null) => (id && b.mahalleAdi?.(id)) || null;
  const pVeri = !!(K && pl.mahalleId && K.veriVar(pl.mahalleId));
  const disari = (y: MahalleYakinligi, neye: string, neden: string) => {
    if (enIyi.puan == null && (enIyi.mesafeM == null || y.mesafeM < enIyi.mesafeM)) enIyi = { ...enIyi, mesafeM: y.mesafeM, aciklama: `Bölge dışı · ${neden}${neye}${kmYaz(y.mesafeM)}` };
  };
  /**
   * Mesafe kademesi: komşu → yakın → orta → (esnekse) uzak → bölge dışı.
   * v3.28 — ilçe sınırı artık önemli: başka ilçedeki komşu mahalle daha düşük; başka ilçede komşu olmayan mahalle bölge dışı
   * (Güzeloba talebine Altıntaş, Meltem talebine Kepez Dokuma "yanlış" işaretlendi). Talep yalnızca ilçe demişse başka ilçeden
   * yalnızca o ilçeye sınır komşusu mahalle sayılır ("Konyaaltı" talebine Muratpaşa Yıldız 1,3 km "yanlış" işaretlendi).
   */
  const kademele = (y: MahalleYakinligi | null, hedef: string | null, ayniIlce: boolean, ilceSeviyesi = false) => {
    if (!y) return;
    const neye = hedef ? `${hedef} sınırına ` : "sınıra ";
    if (ilceSeviyesi) {
      if (y.komsu) dene({ puan: 0, oran: L.ilceKomsu, kademe: "KOMSU_MAHALLE", mesafeM: 0, aciklama: "İstenen ilçeye sınır komşusu (başka ilçe)" });
      else if (esnek && y.mesafeM <= L.uzakM) dene({ puan: 0, oran: L.uzak, kademe: "UZAK", mesafeM: y.mesafeM, aciklama: `Başka ilçe · ${neye}${kmYaz(y.mesafeM)}` });
      else disari(y, neye, "başka ilçe · ");
      return;
    }
    if (y.komsu) dene({ puan: 0, oran: ayniIlce ? L.komsu : L.komsuIlceDisi, kademe: "KOMSU_MAHALLE", mesafeM: 0, aciklama: (hedef ? `Komşu mahalle · ${hedef} ile sınır` : "Komşu mahalle") + (ayniIlce ? "" : " (başka ilçe)") });
    else if (!ayniIlce) {
      if (esnek && y.mesafeM <= L.uzakM) dene({ puan: 0, oran: L.uzak, kademe: "UZAK", mesafeM: y.mesafeM, aciklama: `Başka ilçe · ${neye}${kmYaz(y.mesafeM)}` });
      else disari(y, neye, "başka ilçe · ");
    }
    else if (y.mesafeM <= L.yakinM) dene({ puan: 0, oran: L.yakin, kademe: "YAKIN", mesafeM: y.mesafeM, aciklama: `Yakın mahalle · ${neye}${kmYaz(y.mesafeM)}` });
    else if (y.mesafeM <= L.ortaM) dene({ puan: 0, oran: L.orta, kademe: "ORTA", mesafeM: y.mesafeM, aciklama: `Biraz uzak · ${neye}${kmYaz(y.mesafeM)}` });
    else if (y.mesafeM <= L.uzakM) {
      // Uzak: yalnızca "bölge esnek" denmişse sayılır; değilse bölge dışıdır (mesafe yine de açıklamaya yazılır)
      if (esnek) dene({ puan: 0, oran: L.uzak, kademe: "UZAK", mesafeM: y.mesafeM, aciklama: `Uzak · ${neye}${kmYaz(y.mesafeM)}` });
      else disari(y, neye, "");
    }
  };
  // v3.28 — talep hem "Muratpaşa"yı hem Muratpaşa'dan mahalleleri saymışsa ilçe geneli eşleşme mahalle eşleşmesinin altında kalır
  const detayIlceleri = new Set(t.lokasyonlar.filter((l) => (l.mahalleId || l.altBolgeId) && l.ilceId).map((l) => l.ilceId!));
  for (const tl of t.lokasyonlar) {
    // 1) Tam istenen yer
    if (tl.mahalleId && pl.mahalleId === tl.mahalleId) { dene({ puan: 20, oran: 1, kademe: "AYNI_MAHALLE", mesafeM: 0, aciklama: "Aynı mahalle (+20)" }); continue; }
    const set = tl.altBolgeId ? b.altBolgeMahalleleri.get(tl.altBolgeId) : undefined;
    if (tl.altBolgeId && pl.altBolgeId && pl.altBolgeId === tl.altBolgeId) { dene({ puan: 10, oran: 1, kademe: "ALT_BOLGE", mesafeM: 0, aciklama: "Aynı alt bölge (+10)" }); continue; }
    if (tl.altBolgeId && pl.mahalleId && set?.has(pl.mahalleId)) {
      // v3.29 — cadde / bulvar: yalnızca geçtiği mahallede olmak aksın üzerinde olmak demek değildir (ilan metni aksı anıyorsa tam uyum)
      const aks = b.aksAltBolgeler?.get(tl.altBolgeId);
      if (aks && aks.test([p.baslik, p.hamMetin, p.aciklama, p.ozet].filter(Boolean).join(" ").toLocaleLowerCase("tr"))) { dene({ puan: 10, oran: 1, kademe: "ALT_BOLGE", mesafeM: 0, aciklama: "Aynı alt bölge · ilan metninde geçiyor (+10)" }); continue; }
      if (aks) dene({ puan: 0, oran: L.aksMahalle, kademe: "AKS_MAHALLE", mesafeM: null, aciklama: `Bulvar / caddenin geçtiği mahalle${ad(pl.mahalleId) ? ` · ${ad(pl.mahalleId)}` : ""} — aksa yakınlığını sorun` });
      else { dene({ puan: 10, oran: 1, kademe: "ALT_BOLGE", mesafeM: 0, aciklama: "Aynı alt bölge (+10)" }); continue; }
    }
    if (!tl.mahalleId && !tl.altBolgeId && tl.ilceId && pl.ilceId === tl.ilceId) {
      if (detayIlceleri.has(tl.ilceId)) dene({ puan: 0, oran: L.ilceGenel, kademe: "ILCE_GENEL", mesafeM: 0, aciklama: "Aynı ilçe · sayılan mahallelerin dışında" });
      else dene({ puan: 0, oran: L.ilce, kademe: "ILCE", mesafeM: 0, aciklama: "Aynı ilçe (0)" });
      continue;
    }
    // 2) Mahalle komşuluğu / mesafesi (sınır verisi olan yerde)
    let olculdu = false;
    if (K && pVeri) {
      if (tl.mahalleId && K.veriVar(tl.mahalleId)) { olculdu = true; kademele(K.mahalle(tl.mahalleId, pl.mahalleId!), ad(tl.mahalleId), tl.ilceId == null || pl.ilceId == null || tl.ilceId === pl.ilceId); }
      else if (tl.altBolgeId && set?.size) {
        const olc = [...set].filter((m) => K.veriVar(m));
        if (olc.length) {
          olculdu = true;
          let y: MahalleYakinligi | null = null, hedef: number | null = null;
          for (const m of olc) { const x = K.mahalle(m, pl.mahalleId!); if (x && (!y || (x.komsu && !y.komsu) || (x.komsu === y.komsu && x.mesafeM < y.mesafeM))) { y = x; hedef = m; } }
          // alt bölge ilçe sınırını aşabilir (Havalimanı çevresi): hedef mahallenin ilçesine bakılır
          const hIlce = hedef != null ? K.ilceOf?.(hedef) ?? tl.ilceId : tl.ilceId;
          kademele(y, ad(hedef), hIlce == null || pl.ilceId == null || hIlce === pl.ilceId);
        }
      } else if (!tl.mahalleId && !tl.altBolgeId && tl.ilceId) { olculdu = true; kademele(K.ilceye(pl.mahalleId!, tl.ilceId), null, false, true); }
    }
    if (olculdu) continue;
    // 3) Sınır verisi yok (başka il, mahallesi girilmemiş portföy, mahalleleri tanımsız alt bölge) → ilçe kuralı
    if (tl.ilceId && pl.ilceId === tl.ilceId) {
      if (tl.altBolgeId) dene({ puan: 0, oran: L.altBolgeTanimsiz, kademe: "ILCE_VERISIZ", mesafeM: null, aciklama: "Aynı ilçe · alt bölgeye uzaklığı bilinmiyor" });
      else dene({ puan: 0, oran: L.ilceVerisiz, kademe: "ILCE_VERISIZ", mesafeM: null, aciklama: pl.mahalleId ? "Aynı ilçe, farklı mahalle (0)" : "Aynı ilçe · portföyün mahallesi girilmemiş", belirsiz: !pl.mahalleId && !!(tl.mahalleId || tl.altBolgeId) });
    } else if (tl.ilceId && pl.ilceId && b.komsuIlceler.has(`${tl.ilceId}-${pl.ilceId}`)) dene({ puan: -15, oran: L.komsuIlce, kademe: "KOMSU_ILCE", mesafeM: null, aciklama: "Komşu ilçe (−15)" });
  }
  return enIyi;
}

/** v3.22.1 — satış işlemleri: fiyat her zaman toplam bedeldir (kayıttaki periyot yanlış girilmiş olsa da) */
export const SATIS_ISLEMLERI: ReadonlySet<string> = new Set(["SATILIK", "DEVREN_SATILIK", "KAT_KARSILIGI", "TAKAS"]);
/** Kaydın fiyat periyodu, işlem tipine göre düzeltilmiş hâli */
export function etkinPeriyot(k: { islemTipi: string; fiyatPeriyodu?: string | null }, islem = k.islemTipi): string {
  if (SATIS_ISLEMLERI.has(islem)) return "TOPLAM";
  // v3.27 — kirada "toplam" anlamsızdır: aylık sayılır (kirada fiyat her zaman aylık saklanır)
  if (/KIRALIK/.test(islem) && !/GUNLUK/.test(islem) && (k.fiyatPeriyodu == null || k.fiyatPeriyodu === "TOPLAM")) return "AYLIK";
  return k.fiyatPeriyodu ?? (/KIRALIK/.test(islem) ? "AYLIK" : "TOPLAM");
}
/**
 * v3.27 — kiralık portföyde "aylık" yazan fiyat birim olarak akla yatkın değilse (bkz. KIRA_BIRIM_UST) aylık birim kira (TL/m²);
 * değilse null. İçe aktarmada yıllık kira aylık sütununa düşüyordu.
 */
export function kiraPeriyotSuphesi(k: { islemTipi: string; mulkTipi: string; fiyat?: number | null; m2?: number | null; fiyatPeriyodu?: string | null }): number | null {
  if (!/KIRALIK/.test(k.islemTipi) || /GUNLUK/.test(k.islemTipi) || etkinPeriyot(k) !== "AYLIK" || !k.fiyat || !k.m2 || k.m2 <= 0) return null;
  const ust = KIRA_BIRIM_UST[matrisOf(k.mulkTipi)];
  const birim = k.fiyat / k.m2;
  return ust != null && birim > ust ? Math.round(birim) : null;
}
/** Portföy fiyatını talebin periyoduna çevirir (aylık ↔ yıllık); çevrilemiyorsa farkli = true */
function periyotlar(t: OnizlemeKayit, p: OnizlemeKayit): { tPer: string; pPer: string; carpan: number; farkli: boolean } {
  const tPer = etkinPeriyot(t, p.islemTipi), pPer = kiraPeriyotSuphesi(p) != null ? "YILLIK" : etkinPeriyot(p);
  if (tPer === pPer) return { tPer, pPer, carpan: 1, farkli: false };
  if (tPer === "AYLIK" && pPer === "YILLIK") return { tPer, pPer, carpan: 1 / 12, farkli: false };
  if (tPer === "YILLIK" && pPer === "AYLIK") return { tPer, pPer, carpan: 12, farkli: false };
  return { tPer, pPer, carpan: 1, farkli: true };
}

function karsilastir(alan: MulkOzellikAlani, tv: unknown, pv: unknown): KriterSonuc {
  const meta = MULK_OZELLIK_META[alan];
  if (pv == null) return "BILINMIYOR";
  switch (meta.karsilastirma) {
    case "min": return (pv as number) >= (tv as number) ? "SAGLANDI" : "SAGLANMADI";
    case "max": return (pv as number) <= (tv as number) ? "SAGLANDI" : "SAGLANMADI";
    case "bool":
      if (alan === "otoparkDurumu") return tv === "YOK" || pv !== "YOK" ? "SAGLANDI" : "SAGLANMADI";
      return tv === true ? (pv === true ? "SAGLANDI" : "SAGLANMADI") : "SAGLANDI";
    case "sirali": {
      const s = SIRALAMA[alan as keyof typeof SIRALAMA] as readonly string[];
      return s.indexOf(pv as string) >= s.indexOf(tv as string) ? "SAGLANDI" : "SAGLANMADI";
    }
    case "esit": return pv === tv ? "SAGLANDI" : "SAGLANMADI";
    case "kume": {
      const a = tv as string[], bb = pv as string[];
      if (!a?.length) return "SAGLANDI";
      if (!bb?.length) return "BILINMIYOR";
      return a.some((x) => bb.includes(x)) ? "SAGLANDI" : "SAGLANMADI";
    }
    default: return "SAGLANDI";
  }
}

/** v3.36 — fiyatları TL'ye çevirir (iki taraf aynı para birimindeyse dokunmaz) */
function dovizCevir(t: OnizlemeKayit, p: OnizlemeKayit): { t: OnizlemeKayit; p: OnizlemeKayit; not: string | null } {
  const tp = t.paraBirimi || "TRY", pp = p.paraBirimi || "TRY";
  if (tp === pp) return { t, p, not: null };
  const kt = DOVIZ_TL[tp] ?? 1, kp = DOVIZ_TL[pp] ?? 1;
  const c = (v: number | null | undefined, k: number) => (v == null ? v : Math.round(v * k));
  const yaz = (x: string) => (x === "TRY" ? "TL" : x);
  return {
    t: { ...t, maxFiyat: c(t.maxFiyat, kt), minFiyat: c(t.minFiyat, kt), paraBirimi: "TRY" },
    p: { ...p, fiyat: c(p.fiyat, kp), paraBirimi: "TRY" },
    not: `Para birimi farklı (talep ${yaz(tp)}, portföy ${yaz(pp)}) — yaklaşık kurla TL'ye çevrilerek karşılaştırıldı`,
  };
}

export function eslesmeOnizle(t0: OnizlemeKayit, p0: OnizlemeKayit, b: LokasyonBaglami, ayar: ModelAyar = MODEL): OnizlemeSonucu {
  const A = ayar;
  const dv = dovizCevir(t0, p0);
  const t = dv.t, p = dv.p;
  const dna = talepDnasi(t as any);
  const kritik = new Set(dna.kritik.map((k) => k.kriter));
  const esnek = new Set(t.ozellik?.esnekKriterler ?? []);
  const satirlar: KriterSatiri[] = [];

  // Mülk tipi
  const tu = enIyiTipBenzerligi([t.mulkTipi, ...(t.alternatifMulkTipleri ?? [])] as any, p.mulkTipi as any);
  const tipUyumu = { oran: tu.oran, aciklama: tu.aciklama, talepTipi: tu.tip };
  const tipIzinli = tipGecerli(tu);
  const uyarilar: string[] = [];
  if (dv.not) uyarilar.push(dv.not);
  const supheliBirim = kiraPeriyotSuphesi(p);
  if (supheliBirim != null) uyarilar.push(`Portföy fiyatı yıllık girilmiş olabilir (aylık sayılırsa ${supheliBirim.toLocaleString("tr-TR")} TL/m²) — 12'ye bölünerek karşılaştırıldı`);
  const celiski = tipCeliskisi(t);
  if (celiski) uyarilar.push(`Talep metni "${celiski.kelime}" diyor ama tip ${MULK_TIPI_META[t.mulkTipi as keyof typeof MULK_TIPI_META]?.etiket ?? t.mulkTipi} — talebin tipini kontrol edin`);
  if (tu.oran < 1) satirlar.push({ anahtar: "mulkTipi", etiket: "Mülk tipi", talep: String(MULK_TIPI_META[tu.tip as keyof typeof MULK_TIPI_META]?.etiket ?? tu.tip), portfoy: String(MULK_TIPI_META[p.mulkTipi as keyof typeof MULK_TIPI_META]?.etiket ?? p.mulkTipi), sonuc: tu.oran >= 0.9 ? "SAGLANDI" : "BILINMIYOR", kritik: kritik.has("MULK_TIPI"), bilesen: "TIP_SATIR" });
  // Oda sayısı (konut / ofis). v3.11: "2+1" isteyen müşteriye 3+1 tam uyum değildir —
  // istenen oda 1,0 · bir oda fazla kısmi puan (sunulabilir) · iki+ oda fazla ya da eksik = sağlanmadı.
  // v3.19 — çoklu oda: talep "2+1, 3+1" isteyebilir; portföy en yakın seçeneğe göre değerlendirilir (en iyi puan).
  const toL = odaListesi(t.odaSayisi), po = odaSayisiAyristir(p.odaSayisi);
  let odaFazlasi = 0;
  if (toL.length) {
    let en: { fark: number; puan: number } | null = null;
    if (po) for (const to of toL) { const fark = po.oda - to.oda; const puan = odaFarkPuani(fark, A.oda.fazla1, A.oda.fazla2); if (!en || puan > en.puan) en = { fark, puan }; }
    const fark = en?.fark ?? null;
    // v3.29 — fazla oda (kaç fazla olursa olsun) sağlandı; yalnızca eksik oda sağlanmadı. Bütçe kontrolü aşağıda (odaFazlasi).
    const sonuc: KriterSonuc = fark == null ? "BILINMIYOR" : fark >= 0 ? "SAGLANDI" : "SAGLANMADI";
    if (fark != null && fark > 0) odaFazlasi = fark;
    const puan = en ? en.puan : 0.5;
    const not = fark == null || fark === 0 ? "" : fark > 0 ? ` (${fark} oda fazla)` : ` (${-fark} oda eksik)`;
    satirlar.push({ anahtar: "odaSayisi", etiket: "Oda sayısı", talep: toL.map((x) => x.etiket).join(" / "), portfoy: (p.odaSayisi ?? "—") + not, sonuc, kritik: kritik.has("ODA_SAYISI"), puan, bilesen: "ODA" });
  }
  if (t.krediyeUygun) satirlar.push({ anahtar: "krediyeUygun", etiket: "Krediye uygun", talep: "İstiyor", portfoy: p.krediyeUygun == null ? "—" : p.krediyeUygun ? "Var" : "Yok", sonuc: p.krediyeUygun == null ? "BILINMIYOR" : p.krediyeUygun ? "SAGLANDI" : "SAGLANMADI", kritik: kritik.has("KREDI"), bilesen: "KONUT" });
  // v3.15 — çoklu kat: talep birden çok kata uygun olabilir ("Giriş", "3. kat", "Ara kat"…); biri tutarsa karşılanmış sayılır.
  // Eski tek değerli talep katı (bulunduguKat) da okunur.
  const istenenKat = istenenKatlarOf(t.ozellik);
  if (istenenKat.length) {
    const pk = typeof p.ozellik?.bulunduguKat === "number" ? p.ozellik.bulunduguKat : null;
    const ks = typeof p.ozellik?.katSayisi === "number" ? p.ozellik.katSayisi : null;
    const katSonuc = katUyumu(istenenKat, pk, ks);
    // v3.19 — portföy "ara kat" yazmasa da bulunduğu kat ve bina kat sayısından hesaplanır; sonuç kartta açıklanır
    const goreli = istenenKat.includes("ARA") || istenenKat.includes("SON");
    const hesap = pk == null ? "" : ks != null ? ` (${pk}/${ks}${goreli ? pk >= 1 && pk < ks ? " · ara kat" : pk === ks ? " · son kat" : pk <= 0 ? " · giriş/zemin" : "" : ""})` : goreli ? " (bina kat sayısı yok)" : "";
    satirlar.push({ anahtar: "istenenKatlar", etiket: "Kat", talep: katYaz(istenenKat), portfoy: pk == null ? "—" : katYaz([String(pk)]) + hesap, sonuc: katSonuc, kritik: kritik.has("KAT"), puan: katSonuc === "SAGLANDI" ? 1 : katSonuc === "SAGLANMADI" ? 0.2 : 0.5, bilesen: BILESEN.KAT ?? "DIGER" });
  }
  // v3.15 — takas: iki taraf da açıksa küçük bonus (aşağıda skora eklenir); matris bileşenlerine girmez
  const takasUyumu = t.takasaAcik === true && p.takasaAcik === true;
  if (takasUyumu) satirlar.push({ anahtar: "takasaAcik", etiket: "Takasa açık", talep: "Evet", portfoy: "Evet", sonuc: "SAGLANDI", kritik: false, puan: 1, bilesen: "TIP_SATIR" });
  // Alan (m²) — tolerans DNA'dan: esnek ±%20, değilse ±%10
  const tol = 1 + dna.m2Tolerans / 100;
  if (t.minM2 != null || t.maxM2 != null) {
    const pm2 = p.m2 ?? (p.ozellik?.kapaliAlanM2 as number | undefined) ?? (p.ozellik?.arsaAlanM2 as number | undefined) ?? null;
    const siki = pm2 != null && (t.minM2 == null || pm2 >= t.minM2) && (t.maxM2 == null || pm2 <= t.maxM2);
    const tolerans = pm2 != null && (t.minM2 == null || pm2 >= t.minM2 * (2 - tol)) && (t.maxM2 == null || pm2 <= t.maxM2 * tol); // ±%: 1000 m² → 800 / 900
    const sonuc: KriterSonuc = pm2 == null ? "BILINMIYOR" : tolerans ? "SAGLANDI" : "SAGLANMADI";
    satirlar.push({ anahtar: "m2", etiket: `Alan (±%${dna.m2Tolerans})`, talep: `${fmt(t.minM2)} – ${fmt(t.maxM2)} m²`, portfoy: pm2 == null ? "—" : `${fmt(pm2)} m²`, sonuc, kritik: kritik.has("ALAN"), puan: pm2 == null ? 0.5 : siki ? 1 : tolerans ? 0.75 : 0, bilesen: "ALAN" });
  }
  // Fiyat — esnek bütçe +%20, değilse +%10
  if (t.maxFiyat != null) {
    // v3.22.1 — fiyat periyodu işlem tipine göre okunur: satışta (satılık, devren satılık, kat karşılığı, takas) her iki taraf
    // TOPLAM'dır. Formda yeni kayıt "Aylık" ile açılıyordu; satılığa çevrilen talep "Aylık 12.000.000" kalıyor, 11.750.000'lik
    // satılık daire "fiyat bilinmiyor" çıkıyordu. Kirada aylık ↔ yıllık 12 ile çevrilir.
    const per = periyotlar(t, p);
    const pf = p.fiyat != null ? p.fiyat * per.carpan : null;
    const periyotFarkli = per.farkli;
    // v3.28 — kirada m² başına akla yatkın olmayan düşük fiyat (oda / birim fiyatı): karşılaştırılamaz
    const birimKira = pf != null && /KIRALIK/.test(p.islemTipi) && !/GUNLUK/.test(p.islemTipi) && p.m2 && p.m2 > 0 && per.tPer === "AYLIK" ? pf / p.m2 : null;
    const birimDusuk = birimKira != null && birimKira < KIRA_BIRIM_ALT;
    if (birimDusuk) uyarilar.push(`Fiyat m² başına çok düşük (${birimKira!.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} TL/m²) — oda / birim fiyatı olabilir; toplam kirayı sorun`);
    const ust = t.maxFiyat * (1 + dna.fiyatTolerans / 100);
    const sonuc: KriterSonuc = pf == null || periyotFarkli || birimDusuk ? "BILINMIYOR" : pf <= ust ? "SAGLANDI" : "SAGLANMADI";
    // v3.11 — bütçe altı: fiyat bütçenin çok altındaysa mülk büyük olasılıkla müşterinin aradığı segmentte değildir.
    // Engel değildir (sonuç "sağlandı" kalır), yalnızca puanı düşürür. Talepte alt sınır (minFiyat) varsa o esas alınır.
    let altPuan = 1, altNot = "", segmentDisi = false;
    if (sonuc === "SAGLANDI" && pf! <= t.maxFiyat) {
      if (t.minFiyat != null && t.minFiyat > 0) {
        if (pf! < t.minFiyat) { altPuan = pf! >= t.minFiyat * 0.85 ? 0.8 : 0.5; altNot = " · alt sınırın altında"; }
      } else if (A.fiyatAlt && t.maxFiyat > 0) {
        const r = pf! / t.maxFiyat;
        // v3.27 — 35 milyonluk talebe 3,5 milyonluk daire: SATIŞTA bütçenin %30'unun altı başka segmenttir, elenir (esnek bütçe de
        // kurtarmaz). Kirada uygulanmaz: 200 bin bütçeli depo talebine 500 m² / 50 bin depo meşru adaydır (ölçüm 13 Eki 2026).
        if (A.fiyatAlt.taban != null && r < A.fiyatAlt.taban && SATIS_ISLEMLERI.has(p.islemTipi)) { segmentDisi = true; altPuan = 0; altNot = ` · bütçenin yalnızca %${Math.round(r * 100)}'i (farklı segment)`; }
        else if (r < A.fiyatAlt.esik2) { altPuan = A.fiyatAlt.puan2; altNot = ` · bütçenin %${Math.round(r * 100)}'i`; }
        else if (r < A.fiyatAlt.esik1) { altPuan = A.fiyatAlt.puan1; altNot = ` · bütçenin %${Math.round(r * 100)}'i`; }
      }
    }
    satirlar.push({ anahtar: "fiyat", etiket: `Fiyat (≤ bütçe +%${dna.fiyatTolerans})`, talep: (t.minFiyat != null && t.minFiyat > 0 ? `${fmt(t.minFiyat)} – ` : "≤ ") + fmt(t.maxFiyat), portfoy: pf == null ? "—" : fmt(p.fiyat) + (periyotFarkli ? ` (${p.fiyatPeriyodu})` : per.carpan !== 1 ? ` (${per.pPer === "YILLIK" ? "yıllık" : "aylık"} · ${fmt(Math.round(pf))} ${per.tPer === "YILLIK" ? "yıllık" : "aylık"})` : "") + altNot, sonuc: segmentDisi ? "SAGLANMADI" : sonuc, kritik: kritik.has("FIYAT") || segmentDisi, puan: sonuc === "BILINMIYOR" ? 0.5 : pf! <= t.maxFiyat ? altPuan : sonuc === "SAGLANDI" ? 0.75 : 0, bilesen: "FIYAT" });
  }
  // Teknik alanlar: talepte dolu olan her karşılaştırılabilir alan
  // v3.29 — tek alanlı evet/hayır şartı (asansör, havuz) "şart" işaretlenmiş ama alanı boş bırakılmışsa "istiyor" sayılır
  const tOzellik: Record<string, unknown> = { ...(t.ozellik ?? {}) };
  for (const [kr, alan] of Object.entries(KRITIK_EVET_ALANI)) if (kritik.has(kr) && tOzellik[alan] == null) tOzellik[alan] = true;
  // v3.36 — talepteki anlamsız sayısal istekler yok sayılır: "en az 0 kW", "en az 0 m² açık alan" (yapay zekâ boş yerine 0 yazıyordu)
  // ve şart denmemiş ev düzeyi elektrik (< 10 kW: "otel mobilya deposu" talebine "5 kW" yazılmıştı; her depo bunu karşılar)
  for (const [alan, v] of Object.entries(tOzellik)) {
    const meta = MULK_OZELLIK_META[alan as MulkOzellikAlani];
    if (meta?.karsilastirma === "min" && typeof v === "number" && v <= 0) delete tOzellik[alan];
  }
  for (const a of ["elektrikGucuKw", "elektrikGucuKva"]) {
    const v = sayiMi(tOzellik[a]);
    if (v != null && v < ELEKTRIK_ANLAMLI_EN_AZ && !kritik.has("ELEKTRIK")) delete tOzellik[a];
  }
  // v3.33 — elektrik gücü: kW, kVA ("kwa") ve (trafo kelimesi geçmeden okunmuş) trafo kVA'sı aynı ölçü sayılır, tek satırda karşılaştırılır
  const pOzellik: Record<string, unknown> = { ...(p.ozellik ?? {}) };
  let gucMetinden = false;
  const tGuc = sayiMi(tOzellik.elektrikGucuKw) ?? sayiMi(tOzellik.elektrikGucuKva) ?? (kritik.has("TRAFO") ? null : sayiMi(tOzellik.trafoGucuKva));
  if (tGuc != null) {
    tOzellik.elektrikGucuKw = tGuc;
    if (!kritik.has("TRAFO")) delete tOzellik.trafoGucuKva;
    if (sayiMi(pOzellik.elektrikGucuKw) == null) {
      const pg = sayiMi(pOzellik.elektrikGucuKva) ?? sayiMi(pOzellik.trafoGucuKva) ?? metindenGuc(p);
      if (pg != null) { gucMetinden = sayiMi(pOzellik.elektrikGucuKva) == null && sayiMi(pOzellik.trafoGucuKva) == null; pOzellik.elektrikGucuKw = pg; }
    }
  }
  for (const [alan, tv] of Object.entries(tOzellik)) {
    const meta = MULK_OZELLIK_META[alan as MulkOzellikAlani];
    if (!meta || meta.karsilastirma === "bilgi" || tv == null || (Array.isArray(tv) && !tv.length)) continue;
    if (meta.karsilastirma === "bool" && tv === false) {
      // v3.22.1 — "Site içi olmayan", "havuz istemiyor": portföyde varsa yumuşak uyumsuzluk (Koşullu; engel değil).
      // Diğer evet/hayır alanlarında "istemiyor" hâlâ kısıt sayılmaz.
      if (ISTENMEYEBILIR.has(alan) && pOzellik[alan] === true) satirlar.push({ anahtar: alan, etiket: meta.etiket, talep: "İstemiyor", portfoy: "Var", sonuc: "SAGLANMADI", kritik: false, puan: 0.3, bilesen: "KONUT" });
      continue;
    }
    // v3.27 — depo / sanayide kapalı alan girilmemişse ilanın m²'si kapalı alan sayılır (portal ilanlarında ayrı alan yok)
    const kapaliYedek = alan === "kapaliAlanM2" && pOzellik[alan] == null && p.m2 != null && matrisOf(p.mulkTipi) === "SANAYI";
    // v3.28 — talepteki kapalı alan, talebin alt m² sınırıyla aynıysa (yapay zekâ aynı bilgiyi iki kez yazıyor) ve portföyde ayrı
    // kapalı alan yoksa satır açılmaz: "Alan (±%10) uygun · Kapalı alan uymuyor" çelişkisi (900 m²'lik depo, 1000 m² talep) giderildi.
    if (kapaliYedek && t.minM2 != null && Math.abs(Number(tv) - t.minM2) <= t.minM2 * 0.05) continue;
    const pv = kapaliYedek ? p.m2 : pOzellik[alan];
    const kr = "kriter" in meta ? (meta.kriter as string | undefined) : undefined;
    // v3.28 — alan türü "en az" karşılaştırmaları (kapalı / açık / arsa alanı) talebin alan toleransıyla yapılır (tutarlılık)
    const alanTuru = meta.karsilastirma === "min" && /AlanM2$/.test(alan);
    let sonuc = karsilastir(alan as MulkOzellikAlani, tv, pv), puan: number | undefined;
    if (alanTuru && pv != null && sonuc === "SAGLANMADI" && Number(pv) >= Number(tv) * (1 - dna.m2Tolerans / 100)) { sonuc = "SAGLANDI"; puan = 0.75; }
    const yasAsimi = alan === "binaYasi" && !(kr && kritik.has(kr)) && sonuc === "SAGLANMADI" && pv != null && Number(pv) <= Number(tv) + BINA_YASI_TOLERANS(Number(tv));
    if (yasAsimi) { sonuc = "SAGLANDI"; puan = 0.75; }
    // v3.36 — tercih alanı (çatı, duvar, ısınma, cephe yönü) şart denmedikçe: bilinmemesi sayılmaz, uymaması küçük eksi (aşağıda)
    const tercih = TERCIH_ALANLARI.has(alan) && !(kr && kritik.has(kr));
    if (tercih && sonuc === "BILINMIYOR") continue;
    if (tercih && sonuc === "SAGLANMADI") puan = 0.5;
    satirlar.push({
      anahtar: alan, etiket: meta.etiket + ("birim" in meta && meta.birim ? ` (${meta.birim})` : "") + (alanTuru ? ` (±%${dna.m2Tolerans})` : ""),
      talep: meta.karsilastirma === "min" ? `≥ ${fmt(tv)}` : meta.karsilastirma === "max" ? `≤ ${fmt(tv)}` : meta.karsilastirma === "sirali" ? `en az ${fmt(tv)}` : fmt(tv),
      portfoy: fmt(pv) + (kapaliYedek ? " (ilan m²'si)" : alan === "elektrikGucuKw" && gucMetinden ? " (ilan metninden)" : yasAsimi ? ` (${Number(pv) - Number(tv)} yıl fazla)` : ""), sonuc, ...(puan != null ? { puan } : {}),
      kritik: !!kr && kritik.has(kr), bilesen: kr ? BILESEN[kr] ?? "DIGER" : "DIGER", ...(tercih ? { tercih: true } : {}),
    });
  }

  const lokKritik = !esnek.has("LOKASYON");
  const lok = lokasyonPuani(t, p, b, A, !lokKritik);
  const kritikEngeller = satirlar.filter((s) => s.kritik && s.sonuc === "SAGLANMADI").map((s) => s.etiket);
  if (!tipIzinli) kritikEngeller.push("Mülk tipi uymuyor");
  if (ayniKisi(t, p)) kritikEngeller.push("Aynı kişinin kendi talebi ve portföyü");
  if (lok.haric) kritikEngeller.push("Hariç tutulan bölge");
  else if (lok.puan == null && lokKritik) kritikEngeller.push("Lokasyon");
  const bilinmeyenKritikler = satirlar.filter((s) => s.kritik && s.sonuc === "BILINMIYOR").map((s) => s.etiket);
  const talepEksikleri = dna.eksik.filter((e) => e.oldurucu && e.kriter !== "LOKASYON").map((e) => e.etiket);

  // Anahtar Uyum Matrisi
  const mAdi = matrisOf(t.mulkTipi), M = MATRISLER[mAdi];
  const kodlar = new Set(M.b.map((x) => x[0]));
  const puanOf = (s: KriterSatiri) => s.puan ?? (s.sonuc === "SAGLANDI" ? 1 : s.sonuc === "SAGLANMADI" ? 0 : 0.5);
  const bilesenler: MatrisBileseni[] = M.b.map(([kod, etiket, agirlik]) => {
    if (kod === "BOLGE") return { kod, etiket, agirlik, puan: lok.oran };
    if (kod === "TIP") return { kod, etiket, agirlik, puan: tipUyumu.oran };
    const ss = satirlar.filter((s) => s.bilesen && s.bilesen !== "TIP_SATIR" && (kodlar.has(s.bilesen) ? s.bilesen : "DIGER") === kod);
    return { kod, etiket, agirlik, puan: ss.length ? ss.reduce((a, s) => a + puanOf(s), 0) / ss.length : null };
  });
  // v3.19 — ölçülemeyen ÇEKİRDEK bileşen (alan, oda, fiyat) artık "yok sayılıp ağırlığı dağıtılmaz":
  // bilinmeyen bilgi lehe sayılmaz. Ağırlığı korunur, puanı BILINMEYEN_PUAN alınır → skor doğal olarak düşer.
  const CEKIRDEK = new Set(["ALAN", "ODA", "FIYAT"]);
  // v3.28 — konutta talep m² vermemiş ama oda vermişse ölçü odadır: Alan "istenmedi" (ekranda kırmızı %40 görünüyordu)
  const konutOdaliAlansiz = mAdi === "KONUT" && t.minM2 == null && t.maxM2 == null && odaListesi(t.odaSayisi).length > 0;
  // v3.37 — talepte bütçe yoksa (fiyat satırı da yok) Fiyat bileşeni ölçülmez sayılır: ağırlığı dağıtılır, 0,4 cezası uygulanmaz
  const butcesiz = t.maxFiyat == null; // yalnızca alt sınır yazılmışsa da karşılaştırılacak üst bütçe yoktur
  // v3.38 — nötr yalnızca Benim talebi ya da "Bütçe m²'ye göre" işaretli talepte (butceSerbest; çağıran belirler)
  const butceMuaf = butcesiz && !!t.butceSerbest;
  const eksikCekirdek = bilesenler.filter((x) => x.puan == null && CEKIRDEK.has(x.kod) && !(x.kod === "ALAN" && konutOdaliAlansiz) && !(x.kod === "FIYAT" && butceMuaf));
  for (const x of eksikCekirdek) (x as { puan: number | null }).puan = BILINMEYEN_PUAN;
  const sayilan = bilesenler.filter((x) => x.puan != null);
  const toplamW = sayilan.reduce((a, x) => a + x.agirlik, 0);
  let skor = Math.round((100 * sayilan.reduce((a, x) => a + x.agirlik * (x.puan as number), 0)) / Math.max(1, toplamW));
  if (takasUyumu) skor += TAKAS_BONUS; // v3.15

  const veriEksikleri = eksikVeriUyarilari(t, p);
  // Yalnızca ilçe + fiyat gibi çok az alan karşılaştırıldıysa skor yine de kesin görünmesin (eski v3.17 tavanı, çifte sayım olmadan)
  const olculen = bilesenler.filter((x) => x.puan != null && !eksikCekirdek.includes(x)).length;
  if (veriEksikleri.length && olculen < 3) skor = Math.min(skor, 100 - EKSIK_VERI_CEZASI * (3 - olculen) * 2);
  const fiyatSatiri = satirlar.find((s) => s.anahtar === "fiyat");
  const fiyatKarsilastirilamadi = eksikCekirdek.some((x) => x.kod === "FIYAT");
  // v3.29 — fazla oda ancak fiyat bütçe içinde doğrulanmışsa sorulmadan sunulur; değilse Koşullu + not
  if (odaFazlasi > 0 && fiyatSatiri?.sonuc !== "SAGLANDI") uyarilar.push(`${odaFazlasi} oda fazla — bütçe içinde olduğu doğrulanamadı; sunmadan önce sorun`);
  // v3.22 — bütçe / fiyat bilinmiyorsa (v3.36: sabit ceza + tavan, bkz. FIYATSIZ_CEZA)
  // v3.37 — bütçesiz talepte yalnızca portföyün fiyatı da yoksa "fiyat bilinmiyor" (portföyde fiyat olmaması gerçek eksik)
  const fiyatBilinmiyor = fiyatKarsilastirilamadi || fiyatSatiri?.sonuc === "BILINMIYOR" || (butceMuaf && p.fiyat == null);
  // v3.22.1 — çekirdek bilgi (oda, m², fiyat) portföyde yoksa "Sunulabilir" denmez: sunmadan önce sorulur
  const cekirdekBilinmiyor = satirlar.some((x) => (x.anahtar === "odaSayisi" || x.anahtar === "m2" || x.anahtar === "fiyat") && x.sonuc === "BILINMIYOR");
  const cekirdekKosullu = fiyatKarsilastirilamadi || eksikCekirdek.length >= 2 || cekirdekBilinmiyor || (butceMuaf && p.fiyat == null); // v3.37

  // v3.36 — gerekçeler: skoru / seviyeyi düşüren her kural buraya bir satır yazar (ekranda "Neden 3/5?")
  const gerekceler: string[] = [];
  const tavan = (n: number, neden: string) => { if (skor > n) skor = n; gerekceler.push(neden); };
  const fiyatSatiriTalepBos = t.maxFiyat == null;
  if (talepEksikleri.length) { skor -= 5 * talepEksikleri.length; gerekceler.push(`Talepte eksik bilgi: ${talepEksikleri.join(", ")}`); } // talepte öldürücü bilgi eksikse skor "kesin" görünmesin
  // v3.27 — istenen ama portföyde bilinmeyen özellik (çekirdek alan / fiyat / oda ve tip hariç; onların kendi kuralı var)
  // kullanım amacı müşterinin niyetidir, portföyde doğrulanacak bir özellik değil (portföylerde neredeyse hiç dolu değil)
  const ISTEK_DISI = ["odaSayisi", "m2", "fiyat", "mulkTipi", "kullanimAmaclari"];
  // v3.33 — şart olanlar ayrı ve daha ağır sayılır (bkz. SART_BILINMEYEN_CEZASI); fiyatın kendi kuralı var
  const sartBilinmeyenler = satirlar.filter((x) => x.kritik && x.sonuc === "BILINMIYOR" && x.anahtar !== "fiyat" && x.anahtar !== "kullanimAmaclari" && x.anahtar !== "mulkTipi");
  if (sartBilinmeyenler.length) { skor -= SART_BILINMEYEN_CEZASI * sartBilinmeyenler.length; tavan(SART_BILINMEYEN_SKOR_TAVANI, `Şart ama portföyde yazmıyor: ${sartBilinmeyenler.map((x) => x.etiket).join(", ")}`); }
  const bilinmeyenIstekler = satirlar.filter((x) => x.sonuc === "BILINMIYOR" && !x.kritik && !ISTEK_DISI.includes(x.anahtar)).map((x) => x.etiket);
  if (bilinmeyenIstekler.length) { skor -= Math.min(BILINMEYEN_ISTEK_TAVAN, BILINMEYEN_ISTEK_CEZASI * bilinmeyenIstekler.length); tavan(BILINMEYEN_ISTEK_SKOR_TAVANI, `Müşterinin istediği ama portföyde yazılı olmayan: ${bilinmeyenIstekler.join(", ")}`); }
  const karsilanmayanIstekler = satirlar.filter((x) => x.sonuc === "SAGLANMADI" && !x.kritik && !x.tercih && !ISTEK_DISI.includes(x.anahtar) && x.anahtar !== "istenenKatlar");
  // v3.28 — istenen özelliğin OLMADIĞI biliniyorsa: "bilinmiyor" (≤ 84) her zaman önünde kalır
  if (karsilanmayanIstekler.length) { skor -= Math.min(KARSILANMAYAN_ISTEK_TAVAN, KARSILANMAYAN_ISTEK_CEZASI * karsilanmayanIstekler.length); tavan(KARSILANMAYAN_ISTEK_SKOR_TAVANI, `İstenen yok: ${karsilanmayanIstekler.map((x) => `${x.etiket} (${x.portfoy})`).join(", ")}`); }
  const tercihUymayan = satirlar.filter((x) => x.tercih && x.sonuc === "SAGLANMADI");
  if (tercihUymayan.length) { skor -= TERCIH_CEZASI * tercihUymayan.length; gerekceler.push(`Tercih farklı: ${tercihUymayan.map((x) => `${x.etiket} ${x.portfoy}`).join(", ")}`); }
  const katSatiri = satirlar.find((x) => x.anahtar === "istenenKatlar");
  if (katSatiri?.sonuc === "SAGLANMADI") tavan(KAT_UYMUYOR_SKOR_TAVANI, `Kat uymuyor: istenen ${katSatiri.talep}, portföy ${katSatiri.portfoy}`); // v3.33
  else if (katSatiri?.sonuc === "BILINMIYOR") gerekceler.push("Portföyün katı bilinmiyor");
  if (fiyatBilinmiyor) { skor -= FIYATSIZ_CEZA; tavan(FIYATSIZ_SKOR_TAVANI, p.fiyat == null ? "Portföyde fiyat yok — fiyatı sorun" : fiyatSatiriTalepBos ? "Talepte bütçe yazılmamış — bütçeyi sorun" : "Fiyat karşılaştırılamadı (periyot / birim) — sorun"); }
  if (butcesiz && !butceMuaf) tavan(BUTCESIZ_ICERI_SKOR_TAVANI, "Bütçesiz talep (içeri aktarılmış) — en fazla 3/5; kendi talebinizse \"Bütçe m²'ye göre\" işaretleyin"); // v3.38
  else if (butceMuaf && !fiyatBilinmiyor) gerekceler.push("Talepte bütçe yok — puanı düşürmez; fiyatı müşteriyle m²'ye göre konuşun");
  // v3.36 — fazla oda en fazla Koşullu (aşağıda uygunluk); iki+ oda fazlaysa ayrıca tavan
  if (odaFazlasi >= 2) tavan(FAZLA_ODA_IKI_SKOR_TAVANI, `${odaFazlasi} oda fazla`);
  else if (odaFazlasi === 1) gerekceler.push("1 oda fazla — müşteriye sorun");
  // v3.36 — üst üste ödün: her biri tek başına küçük, birlikte müşterinin istediğinden uzaklaşır
  const odunler: string[] = [];
  if (odaFazlasi > 0) odunler.push("fazla oda");
  if (fiyatSatiri?.sonuc === "SAGLANDI" && fiyatSatiri.puan === 0.75) { odunler.push("bütçe üstü"); gerekceler.push("Fiyat bütçenin biraz üstünde (pazarlık payı içinde)"); }
  const m2Satiri = satirlar.find((x) => x.anahtar === "m2");
  if (m2Satiri?.sonuc === "SAGLANDI" && m2Satiri.puan === 0.75) { odunler.push("m² sınırda"); gerekceler.push("m² istenen aralığın biraz dışında (tolerans içinde)"); }
  const yasSatiri = satirlar.find((x) => x.anahtar === "binaYasi");
  if (yasSatiri?.sonuc === "SAGLANDI" && yasSatiri.puan === 0.75) { odunler.push("bina yaşı"); gerekceler.push(`Bina yaşı sınırın biraz üstünde: ${yasSatiri.portfoy}`); }
  if (lok.kademe === "KOMSU_MAHALLE" || lok.kademe === "AKS_MAHALLE") odunler.push("komşu konum");
  if (odunler.length >= 2) { skor -= ODUN_CEZASI * (odunler.length - 1); tavan(ODUN_SKOR_TAVANI, `Birden çok ödün: ${odunler.join(" + ")}`); }
  // v3.28 — konum tavanı (başka ilçedeki komşu mahalle komşudan 8 puan aşağıda)
  const konumTavani = KONUM_SKOR_TAVANI[lok.kademe];
  if (konumTavani != null) tavan(konumTavani - (lok.kademe === "KOMSU_MAHALLE" && lok.oran < A.lok.komsu ? 8 : 0), lok.aciklama);
  if (tipUyumu.oran < 0.9) gerekceler.push(`Benzer tip: ${tipUyumu.aciklama}`);
  skor = Math.max(0, Math.min(100, skor));

  // v3.27 — güven: talepte istenen kriterlerden kaçı portföyde gerçekten ölçülebildi (bölge ve tip dahil)
  const lokOlculdu = lok.kademe !== "BILINMIYOR" && lok.kademe !== "IL_GENELI";
  // v3.37 — bütçesiz talep "az kriterli" sayılmasın: portföyün fiyatı varsa bütçe m²'ye göre konuşulacak bir kriter gibi sayılır
  // (yoksa "Kepez 2.000 m² depo" gibi tipik bir talep yalnızca bütçe yazılmadığı için güven DÜŞÜK → Koşullu oluyordu)
  const butceNotr = butceMuaf && p.fiyat != null ? 1 : 0;
  const olculenKriter = (lokOlculdu ? 1 : 0) + 1 + satirlar.filter((s) => s.sonuc !== "BILINMIYOR").length + butceNotr;
  const toplamKriter = 2 + satirlar.length + butceNotr;
  const bilinmeyenSayi = toplamKriter - olculenKriter;
  const guvenSeviye: GuvenSeviye = olculenKriter <= GUVEN_DUSUK_EN_COK || cekirdekKosullu || !!celiski ? "DUSUK"
    : olculenKriter >= GUVEN_YUKSEK_EN_AZ && bilinmeyenSayi <= 1 ? "YUKSEK" : "ORTA";
  const guven: Guven = { seviye: guvenSeviye, olculen: olculenKriter, toplam: toplamKriter,
    aciklama: `${toplamKriter} kriterden ${olculenKriter}'i ölçüldü` + (celiski ? " · talep tipi şüpheli" : cekirdekKosullu ? " · m² / fiyat / oda eksik" : olculenKriter <= GUVEN_DUSUK_EN_COK ? " · talepte az kriter var" : "") };
  if (guvenSeviye === "DUSUK" && !fiyatBilinmiyor) gerekceler.push(`Az bilgiyle ölçüldü (${guven.aciklama})`);
  for (const u of uyarilar) if (u !== dv.not && !gerekceler.includes(u)) gerekceler.push(u);
  const kosulluUyari = uyarilar.filter((u) => u !== dv.not); // döviz çevrimi tek başına "sorulacak" yapmaz

  const uygunluk: Uygunluk = kritikEngeller.length ? "UYGUN_DEGIL"
    : guvenSeviye === "DUSUK" || kosulluUyari.length || bilinmeyenKritikler.length || bilinmeyenIstekler.length || talepEksikleri.length || cekirdekKosullu || tipUyumu.oran < 0.9 || satirlar.some((s) => s.sonuc === "SAGLANMADI" && !s.tercih)
      || odaFazlasi > 0 || odunler.length >= 2 // v3.36
      // v3.11 — zayıf bileşen: konum "biraz uzak / bilinmiyor" ya da bir satırın puanı eşiğin altında → sunmadan önce sor
      // v3.28 — komşu / yakın mahalle ve konumu bilinmeyen portföy en fazla Koşullu (TAM_KONUM)
      || lok.belirsiz || !TAM_KONUM.has(lok.kademe) || satirlar.some((s) => s.sonuc === "SAGLANDI" && !s.tercih && s.puan != null && s.puan < A.kosulluAlti) ? "KOSULLU" : "SUNULABILIR";
  if (uygunluk === "UYGUN_DEGIL") gerekceler.unshift(...kritikEngeller.map((x) => `Uymuyor: ${x}`));
  // v3.28 — "Koşullu" en fazla 84: ekranda 85 ve üstü yalnızca sorulmadan sunulabilecek eşleşmelerde görünür
  const sonSkor = uygunluk === "UYGUN_DEGIL" ? Math.min(skor, 40) : uygunluk === "KOSULLU" ? Math.min(skor, KOSULLU_SKOR_TAVANI) : skor;
  return {
    uygunluk, tipUyumu, skor: sonSkor, lokasyonPuani: lok.puan, lokasyonOrani: lok.oran, lokasyonKademe: lok.kademe, lokasyonMesafeM: lok.mesafeM, lokasyonAciklama: lok.aciklama,
    kriterler: satirlar, kritikEngeller, bilinmeyenKritikler, matris: { ad: M.ad, bilesenler }, talepEksikleri, veriEksikleri, uyarilar, guven, dna,
    seviye: seviyeOf(sonSkor, uygunluk), gerekceler: [...new Set(gerekceler)],
  };
}