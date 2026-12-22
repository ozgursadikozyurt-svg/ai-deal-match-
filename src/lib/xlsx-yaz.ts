/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Gerçek Excel (.xlsx) dosyası üretici — dış kütüphane yok (yalnızca fflate, zaten pakette).
 *
 * Neden: Özgür (2 Ara 2026) İşlemler ve P&L'in CSV değil Excel olarak dışa aktarılmasını istedi. CSV'de Türkçe harf,
 * ondalık ayracı ve sütun biçimi Excel'in bölgesel ayarına göre bozulabiliyor; .xlsx'te sayı gerçekten sayı, tarih gerçekten
 * tarih, başlık satırı sabit ve filtreli, toplam satırı canlı formül (SUM) olarak gelir.
 *
 * Tarayıcıda çalışır (Blob ile indirme demo/islemler.tsx'te); Node'da test edilir (tests/v347.test.ts).
 */
import { zipSync, strToU8 } from "fflate";

export type Bicim = "metin" | "tl" | "tam" | "tarih" | "yuzde";
export type Hucre = string | number | null | undefined | { formul: string; deger: number };
export interface SutunTanimi { baslik: string; genislik?: number; bicim?: Bicim }
export interface Sayfa {
  ad: string;
  sutunlar: SutunTanimi[];
  /** Tarih hücresi "YYYY-MM-DD" metni olarak verilir; "tarih" biçimli sütunda sayıya (Excel gün numarası) çevrilir. */
  satirlar: Hucre[][];
  /** Son satır kalın yazılır (TOPLAM satırı) */
  toplamSatiriVar?: boolean;
  /** Sayfanın en üstüne, tablodan önce konacak not (tek satır); varsa başlık satırı 3. satırdan başlar */
  not?: string;
}

// Stil dizinleri (styles.xml › cellXfs sırası)
const S = { varsayilan: 0, baslik: 1, tl: 2, tarih: 3, tam: 4, yuzde: 5, kalinMetin: 6, kalinTl: 7, kalinTam: 8, not: 9, metinSar: 10 } as const;

const xmlKac = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A, B, … Z, AA … */
export const sutunHarfi = (i: number): string => { let n = i + 1, s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

/** "2026-10-03" → Excel gün numarası (1900 sistemi; 1899-12-30 sıfır noktası) */
export const excelTarihi = (g: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(g); if (!m) return null;
  return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 864e5);
};

/** Sayfa adı: Excel 31 karakter sınırı, \ / ? * [ ] : yasak */
export const sayfaAdi = (ad: string) => ad.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31) || "Sayfa";

const STIL_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0\\ &quot;₺&quot;"/><numFmt numFmtId="165" formatCode="dd\\.mm\\.yyyy"/><numFmt numFmtId="166" formatCode="0.0%"/></numFmts>
<fonts count="4">
<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><i/><sz val="10"/><color rgb="FF5B6B7B"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF16324F"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFEEF2F6"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color rgb="FFD0D7DE"/></bottom><diagonal/></border>
<border><left/><right/><top style="double"><color rgb="FF16324F"/></top><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left"/></xf>
<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="164" fontId="2" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="3" fontId="2" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const stil = (b: Bicim | undefined, kalin: boolean, metinSar: boolean): number => {
  if (kalin) return b === "tl" ? S.kalinTl : b === "tam" ? S.kalinTam : S.kalinMetin;
  return b === "tl" ? S.tl : b === "tam" ? S.tam : b === "tarih" ? S.tarih : b === "yuzde" ? S.yuzde : metinSar ? S.metinSar : S.varsayilan;
};

function sayfaXml(sf: Sayfa): string {
  const ustSatir = sf.not ? 2 : 0; // not satırı + boş satır
  const bas = ustSatir + 1; // başlık satırı numarası
  const sonSutun = sutunHarfi(sf.sutunlar.length - 1);
  const satirXml: string[] = [];
  if (sf.not) satirXml.push(`<row r="1"><c r="A1" s="${S.not}" t="inlineStr"><is><t xml:space="preserve">${xmlKac(sf.not)}</t></is></c></row>`);
  satirXml.push(`<row r="${bas}" ht="32" customHeight="1">${sf.sutunlar.map((s, i) => `<c r="${sutunHarfi(i)}${bas}" s="${S.baslik}" t="inlineStr"><is><t xml:space="preserve">${xmlKac(s.baslik)}</t></is></c>`).join("")}</row>`);
  sf.satirlar.forEach((satir, ri) => {
    const r = bas + 1 + ri;
    const sonSatirToplam = !!sf.toplamSatiriVar && ri === sf.satirlar.length - 1;
    const hucreler = sf.sutunlar.map((sut, ci) => {
      const v = satir[ci]; const ref = `${sutunHarfi(ci)}${r}`;
      if (v == null || v === "") return sonSatirToplam ? `<c r="${ref}" s="${stil(sut.bicim, true, false)}"/>` : "";
      if (typeof v === "object") return `<c r="${ref}" s="${stil(sut.bicim, sonSatirToplam, false)}"><f>${xmlKac(v.formul)}</f><v>${v.deger}</v></c>`;
      if (typeof v === "number") return Number.isFinite(v) ? `<c r="${ref}" s="${stil(sut.bicim, sonSatirToplam, false)}"><v>${v}</v></c>` : "";
      if (sut.bicim === "tarih") { const n = excelTarihi(v); if (n != null) return `<c r="${ref}" s="${S.tarih}"><v>${n}</v></c>`; }
      return `<c r="${ref}" s="${sonSatirToplam ? S.kalinMetin : (v.length > 40 || v.includes("\n")) ? S.metinSar : S.varsayilan}" t="inlineStr"><is><t xml:space="preserve">${xmlKac(v)}</t></is></c>`;
    }).join("");
    satirXml.push(`<row r="${r}">${hucreler}</row>`);
  });
  const sonSatirNo = bas + sf.satirlar.length;
  const cols = sf.sutunlar.map((s, i) => `<col min="${i + 1}" max="${i + 1}" width="${s.genislik ?? 14}" customWidth="1"/>`).join("");
  // Toplam satırı süzgeç aralığına girmesin (sıralayınca altta kalsın)
  const suzgecSon = sf.toplamSatiriVar ? sonSatirNo - 1 : sonSatirNo;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="1"><pane ySplit="${bas}" topLeftCell="A${bas + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${satirXml.join("")}</sheetData>${suzgecSon > bas ? `<autoFilter ref="A${bas}:${sonSutun}${suzgecSon}"/>` : ""}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`;
}

/** Çalışma kitabını .xlsx baytları olarak döndürür */
export function xlsxUret(sayfalar: Sayfa[]): Uint8Array {
  if (!sayfalar.length) throw new Error("En az bir sayfa gerekli");
  const adlar = sayfalar.map((s) => sayfaAdi(s.ad));
  const dosyalar: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sayfalar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`),
    "_rels/.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    "xl/workbook.xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${adlar.map((a, i) => `<sheet name="${xmlKac(a)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sayfalar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sayfalar.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
    "xl/styles.xml": strToU8(STIL_XML),
  };
  sayfalar.forEach((s, i) => { dosyalar[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(sayfaXml(s)); });
  return zipSync(dosyalar, { level: 6 });
}

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Tarayıcıda dosya olarak indirir */
export function xlsxIndir(dosyaAdi: string, sayfalar: Sayfa[]): void {
  const bayt = xlsxUret(sayfalar);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bayt as BlobPart], { type: XLSX_MIME }));
  a.download = dosyaAdi.endsWith(".xlsx") ? dosyaAdi : dosyaAdi + ".xlsx";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
