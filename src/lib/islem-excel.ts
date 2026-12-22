/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * İşlemler ekranının Excel (.xlsx) çıktısı: iki sayfa.
 *   1. "İşlemler {yıl}" — ekrandaki (arama / tür / ay süzgecine göre) liste, altında canlı SUM toplamları.
 *   2. "Aylık P&L {yıl}" — 12 ayın "bana kalan" toplamı (tahsilat ayına göre, Polaris P&L ile aynı kural), adetler, kümülatif.
 * Sayfa 2 süzgeçten etkilenmez: yılın tamamını gösterir.
 */
import { ISLEM_TURU_ETIKET, TARAF_ROLU_ETIKET, aylikBanaKalan, type IslemTuru, type TarafRolu } from "./domain/islem";
import { type Sayfa, type Hucre, sutunHarfi } from "./xlsx-yaz";

export interface ExcelIslem {
  tarih: string; tahsilatTarihi: string | null; tur: IslemTuru; baslik: string;
  bedel: number | null; paylasilan: number | null; ofisPayi: number | null; banaKalan: number | null;
  aciklama: string | null; reklam: boolean;
  paylasilanAd?: string | null; paylasilanTelefon?: string | null; referansAd?: string | null;
  taraflar?: { ad?: string; rol: TarafRolu }[];
}

export const AY_ADLARI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const ayNo = (x: ExcelIslem) => Number((x.tahsilatTarihi ?? x.tarih).slice(5, 7));
const topla = (l: ExcelIslem[], k: "banaKalan" | "bedel" | "paylasilan" | "ofisPayi") => l.reduce((a, x) => a + (Number(x[k]) || 0), 0);

export function islemSayfalari(gorunen: ExcelIslem[], yilinTumu: ExcelIslem[], yil: number, hedef?: number | null): Sayfa[] {
  // ── Sayfa 1: işlem listesi ──
  const n = gorunen.length;
  const satirlar1: Hucre[][] = gorunen.map((x) => [
    x.tarih, x.tahsilatTarihi ?? "Bekliyor", AY_ADLARI[ayNo(x) - 1] ?? "", ISLEM_TURU_ETIKET[x.tur], x.baslik,
    x.banaKalan, x.bedel, x.paylasilan, x.ofisPayi,
    x.paylasilanAd ?? "", x.paylasilanTelefon ?? "", x.referansAd ?? "",
    (x.taraflar ?? []).map((t) => `${t.ad ?? "?"} (${TARAF_ROLU_ETIKET[t.rol]})`).join("; "), x.aciklama ?? "", x.reklam ? "Evet" : "",
  ]);
  // başlık satırı 1, veri satırları 2..n+1 → SUM aralığı (v3.47: not yok)
  const sum = (ci: number, deger: number): Hucre => ({ formul: `SUM(${sutunHarfi(ci)}2:${sutunHarfi(ci)}${n + 1})`, deger });
  const toplamSatiri: Hucre[] = ["TOPLAM", null, null, `${n} işlem`, null, sum(5, topla(gorunen, "banaKalan")), sum(6, topla(gorunen, "bedel")), sum(7, topla(gorunen, "paylasilan")), sum(8, topla(gorunen, "ofisPayi")), null, null, null, null, null, null];
  const sayfa1: Sayfa = {
    ad: `İşlemler ${yil}`,
    sutunlar: [
      { baslik: "Tarih", genislik: 12, bicim: "tarih" }, { baslik: "Tahsilat tarihi", genislik: 14, bicim: "tarih" }, { baslik: "Ay (tahsilat)", genislik: 11 }, { baslik: "Tür", genislik: 10 },
      { baslik: "Liste (işlem)", genislik: 54 },
      { baslik: "Bana kalan", genislik: 15, bicim: "tl" }, { baslik: "Fiyat", genislik: 16, bicim: "tl" }, { baslik: "Paylaşımlı", genislik: 14, bicim: "tl" }, { baslik: "Ofise", genislik: 14, bicim: "tl" },
      { baslik: "Paylaşılan kişi", genislik: 22 }, { baslik: "Telefonu", genislik: 16 }, { baslik: "Referans", genislik: 20 }, { baslik: "Taraflar", genislik: 38 }, { baslik: "Açıklama", genislik: 40 }, { baslik: "Reklamdan gelen", genislik: 11 },
    ],
    satirlar: n ? [...satirlar1, toplamSatiri] : satirlar1,
    toplamSatiriVar: n > 0,
  };

  // ── Sayfa 2: aylık P&L ──
  const aylik = aylikBanaKalan(yilinTumu, yil);
  const adet = (ay: number, tur?: IslemTuru) => yilinTumu.filter((x) => ayNo(x) === ay && (!tur || x.tur === tur)).length;
  let kum = 0;
  const satirlar2: Hucre[][] = aylik.aylar.map((v, i) => {
    kum += v;
    return [AY_ADLARI[i], adet(i + 1), adet(i + 1, "SATIS"), adet(i + 1, "KIRALAMA"), v, { formul: `SUM(E2:E${i + 2})`, deger: kum }];
  });
  const sum2 = (ci: number, deger: number): Hucre => ({ formul: `SUM(${sutunHarfi(ci)}2:${sutunHarfi(ci)}13)`, deger });
  satirlar2.push([`TOPLAM ${yil}`, sum2(1, yilinTumu.length), sum2(2, yilinTumu.filter((x) => x.tur === "SATIS").length), sum2(3, yilinTumu.filter((x) => x.tur === "KIRALAMA").length), sum2(4, aylik.toplam), null]);
  const sayfa2: Sayfa = {
    ad: `Aylık P&L ${yil}`,
    sutunlar: [{ baslik: "Ay", genislik: 16 }, { baslik: "İşlem adedi", genislik: 12, bicim: "tam" }, { baslik: "Satış", genislik: 10, bicim: "tam" }, { baslik: "Kiralama", genislik: 10, bicim: "tam" }, { baslik: "Bana kalan (tahsilat ayına göre)", genislik: 24, bicim: "tl" }, { baslik: "Kümülatif", genislik: 16, bicim: "tl" }],
    satirlar: satirlar2,
    toplamSatiriVar: true,
  };
  return [sayfa1, sayfa2, ...(aylik.bekleyen || hedef ? [ozetSayfasi(yil, aylik.toplam, aylik.bekleyen, hedef ?? null)] : [])];
}

function ozetSayfasi(yil: number, toplam: number, bekleyen: number, hedef: number | null): Sayfa {
  const satirlar: Hucre[][] = [["Yılın bana kalan toplamı (tahsil edilen)", toplam], ["Bekleyen (tahsil edilmemiş) bana kalan", bekleyen]];
  if (hedef) { satirlar.push([`Yıl hedefi ${yil}`, hedef], ["Hedefe kalan", Math.max(0, hedef - toplam)]); }
  return { ad: "Özet", sutunlar: [{ baslik: "Kalem", genislik: 44 }, { baslik: "Tutar", genislik: 18, bicim: "tl" }], satirlar };
}
