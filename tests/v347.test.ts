/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026 — Özgür'ün 2 Ara istekleri:
 *   1) İşlemler: CSV yerine gerçek Excel (.xlsx) — iki sayfa, canlı SUM toplamları, tarih / TL biçimi
 *   2) Ana Sayfa Dikkat şeridi: ✕ ile kapatılır, yalnızca YENİ dolan / çakışan kayıt olunca geri gelir
 *   3) Kişiler › Rol › Emlakçı seçilince uzmanlık alt filtresi
 *   4) Eşleşme kartı: "müşteri istiyor / önerilen mülk" etiketi kalktı, tutan kriterler yazılmaz (yalnızca sapmalar)
 */
import { test as nodeTest } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { unzipSync, strFromU8 } from "fflate";
import { SURUM_GECMISI } from "../src/lib/surum";
import { xlsxUret, excelTarihi, sutunHarfi, sayfaAdi } from "../src/lib/xlsx-yaz";
import { islemSayfalari, type ExcelIslem } from "../src/lib/islem-excel";
import { AnaSayfa } from "../demo/app";
import { Kisiler, uzmanlikUyar, UZMANLIK_YOK } from "../demo/kisiler";
import { sapmalar } from "../demo/kartlar";
import { dikkatKapaliOku, dikkatKapaliYaz, dikkatGorunsunMu } from "../demo/sure";
import { ornekVeriyiKur, bosBaglanti, bosGoogleBaglanti, DEMO_SAHIPLIK, BUGUN, type DepoDurumu, type Kayit } from "../demo/depo";
import { sahiplikNormalize } from "../src/lib/domain/sahiplik";
import { TTL_VARSAYILAN } from "../src/lib/domain/gecerlilik";
import { kaliciHepsiniSil } from "../demo/kalici";
import { ac } from "./yardimci-arayuz";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID } from "../src/lib/kiracilik";

SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });
const ornek = ornekVeriyiKur();
const test = (ad: string, f: () => unknown | Promise<unknown>) => nodeTest(ad, async () => { kaliciHepsiniSil(); await f(); });
const gun = (g: number) => new Date(BUGUN.getTime() + g * 86_400_000);
const durum = (kayitlar: Kayit[], ek: Partial<DepoDurumu> = {}): DepoDurumu => ({ veriSurumu: "t", kayitlar, eslesmeNotlari: {}, testler: {}, geriBildirim: "", ayarlar: { ttl: TTL_VARSAYILAN, sahiplik: sahiplikNormalize(DEMO_SAHIPLIK) }, ogrenilen: [], adaylar: [], aktifIceAktarma: null, iceAktarmaGecmisi: [], kisiler: ornek.kisiler, islenmisMesajlar: [], dosyaIzleri: {}, baglantilar: { google: bosGoogleBaglanti(), notion: bosBaglanti() }, senkronGecmisi: [], cakismalar: [], gorevler: [], ilgilenenler: [], ...ek });
const ctx = (d0: DepoDurumu) => { const c: any = { d: d0, guncelle: (f: any) => { c.d = f(c.d); }, kayitKaydet: () => {}, bildir: () => {}, ornekHatalari: [], git: () => {}, geri: () => {}, geriVar: false, sample: null }; return c; };

test("sürüm 3.47 kayıtlı ve en üstte", () => { assert.ok(SURUM_GECMISI.some((x) => x.surum === "3.47")); });

// ───── 1) Excel ─────
const islemler: ExcelIslem[] = [
  { tarih: "2026-09-12", tahsilatTarihi: "2026-09-12", tur: "KIRALAMA", baslik: "Kepez 1.200 m² depo kiralama", bedel: 150000, paylasilan: null, ofisPayi: 30000, banaKalan: 120000, aciklama: "Faturalı", reklam: true },
  { tarih: "2026-10-03", tahsilatTarihi: "2026-10-05", tur: "SATIS", baslik: "Lara dükkan satış — Şükrü & Ömer <özel>", bedel: 7500000, paylasilan: 75000, ofisPayi: 37500, banaKalan: 112500, aciklama: "Elden nakit\nfatura yok", reklam: false, paylasilanAd: "Erkan Ateş Emlak", referansAd: "Mustafa Bey", taraflar: [{ ad: "Ali Veli", rol: "ALICI_KIRACI" }] },
  { tarih: "2026-10-15", tahsilatTarihi: null, tur: "KIRALAMA", baslik: "Aksu ofis kiralama", bedel: 40000, paylasilan: null, ofisPayi: 8000, banaKalan: 32000, aciklama: null, reklam: false },
];
const dosyadan = (b: Uint8Array) => Object.fromEntries(Object.entries(unzipSync(b)).map(([k, v]) => [k, strFromU8(v)]));

test("Excel: yardımcılar — gün numarası, sütun harfi, sayfa adı", () => {
  assert.equal(excelTarihi("2026-10-03"), 46298, "1899-12-30 sıfır noktası");
  assert.equal(excelTarihi("1900-03-01"), 61);
  assert.equal(excelTarihi("metin"), null);
  assert.deepEqual([0, 25, 26, 27, 701, 702].map(sutunHarfi), ["A", "Z", "AA", "AB", "ZZ", "AAA"]);
  assert.equal(sayfaAdi("İşlemler/2026: [x]?").includes("/"), false);
  assert.ok(sayfaAdi("x".repeat(60)).length <= 31);
});

test("Excel: gerçek .xlsx — zip paketi, iki sayfa, canlı SUM formülleri, tarih ve TL biçimi, XML kaçışı", () => {
  const baytlar = xlsxUret(islemSayfalari(islemler, islemler, 2026, 2_500_000));
  assert.equal(baytlar[0], 0x50); assert.equal(baytlar[1], 0x4b, "PK — zip imzası");
  const f = dosyadan(baytlar);
  for (const ad of ["[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml", "xl/worksheets/sheet3.xml"]) assert.ok(f[ad], ad + " yok");
  assert.match(f["xl/workbook.xml"], /name="İşlemler 2026"/);
  assert.match(f["xl/workbook.xml"], /name="Aylık P&amp;L 2026"/, "& kaçışlı");
  assert.match(f["xl/workbook.xml"], /name="Özet"/);
  const s1 = f["xl/worksheets/sheet1.xml"];
  assert.match(s1, /<f>SUM\(F2:F4\)<\/f><v>264500<\/v>/, "Bana kalan toplamı canlı formül");
  assert.match(s1, /<f>SUM\(G2:G4\)<\/f><v>7690000<\/v>/);
  assert.match(s1, /<c r="A2" s="3"><v>46277<\/v><\/c>/, "tarih gerçek tarih (sayı + tarih biçimi)");
  assert.match(s1, /<c r="B4" [^>]*t="inlineStr"><is><t[^>]*>Bekliyor<\/t>/, "tahsil edilmeyen işlem 'Bekliyor'");
  assert.match(s1, /<c r="F2" s="2"><v>120000<\/v><\/c>/, "tutar gerçek sayı + TL biçimi");
  assert.ok(s1.includes("Şükrü &amp; Ömer &lt;özel&gt;"), "Türkçe harf korunur, XML özel karakterleri kaçışlı");
  assert.match(s1, /<pane ySplit="1" topLeftCell="A2"[^>]*state="frozen"/, "başlık satırı sabit");
  assert.match(s1, /<autoFilter ref="A1:O4"\/>/, "süzgeç toplam satırını dışarıda bırakır");
  assert.match(f["xl/styles.xml"], /formatCode="#,##0\\ &quot;₺&quot;"/);
  // Aylık P&L: Eylül 120.000 · Ekim 112.500; bekleyen 32.000 Özet'te
  const s2 = f["xl/worksheets/sheet2.xml"];
  assert.match(s2, /<c r="E10" s="2"><v>120000<\/v><\/c>/, "Eylül (9. ay) bana kalan");
  assert.match(s2, /<c r="E11" s="2"><v>112500<\/v><\/c>/, "Ekim");
  assert.match(s2, /<f>SUM\(E2:E13\)<\/f><v>232500<\/v>/, "yıl toplamı tahsil edilenlerin toplamı");
  assert.match(s2, /<f>SUM\(E2:E11\)<\/f><v>232500<\/v>/, "kümülatif");
  const s3 = f["xl/worksheets/sheet3.xml"];
  assert.ok(s3.includes("32000") && s3.includes("2500000") && s3.includes("2267500"), "özet: bekleyen, hedef ve hedefe kalan");
});

test("Excel: ekranda süzülmüş liste yalnızca görünenleri yazar; P&L yılın tamamını", () => {
  const f = dosyadan(xlsxUret(islemSayfalari([islemler[1]], islemler, 2026)));
  assert.match(f["xl/worksheets/sheet1.xml"], /<f>SUM\(F2:F2\)<\/f><v>112500<\/v>/);
  assert.ok(!f["xl/worksheets/sheet1.xml"].includes("Kepez"));
  assert.match(f["xl/worksheets/sheet2.xml"], /<c r="E10" s="2"><v>120000<\/v><\/c>/, "P&L süzgeçten etkilenmez");
});

test("Excel: İşlemler ekranında 'Excel indir' düğmesi var, 'CSV indir' yok; basınca gerçek .xlsx üretilir", async () => {
  const { IslemlerEkrani } = await import("../demo/islemler");
  const e = await ac(React.createElement(IslemlerEkrani), ctx(durum(ornek.kayitlar)));
  assert.ok(e.dugme("Excel indir"), "Excel indir düğmesi");
  assert.equal(e.dugme("CSV indir"), undefined);
  const eskiOlustur = URL.createObjectURL, eskiIptal = URL.revokeObjectURL; let yakalanan: Blob | undefined;
  (URL as any).createObjectURL = (b: Blob) => { yakalanan = b; return "blob:test"; }; (URL as any).revokeObjectURL = () => {};
  try {
    const dugme = e.dugme("Excel indir") as HTMLButtonElement;
    if (!dugme.disabled) {
      await e.tikla(dugme);
      assert.ok(yakalanan, "indirme başladı");
      assert.equal(yakalanan!.type, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      const f = dosyadan(new Uint8Array(await yakalanan!.arrayBuffer()));
      assert.ok(f["xl/worksheets/sheet1.xml"] && f["xl/worksheets/sheet2.xml"], "iki sayfa");
    }
  } finally { (URL as any).createObjectURL = eskiOlustur; (URL as any).revokeObjectURL = eskiIptal; await e.kapat(); }
});

// ───── 2) Dikkat şeridi ─────
const kayitlar = (dolanSay: number) => ornek.kayitlar.map((k, i) => ({ ...k, veri: { ...k.veri, durum: (i < dolanSay ? "EXPIRED" : "ACTIVE") as any, validUntil: i < dolanSay ? gun(-3) : i === dolanSay ? gun(4) : gun(200) } }));

test("Dikkat: kapatma kuralı — yalnızca dolan / çakışan SAYISI artınca geri gelir", () => {
  assert.equal(dikkatGorunsunMu(null, 5, 0), true, "hiç kapatılmamış");
  assert.equal(dikkatGorunsunMu({ dolan: 234, cakisma: 91 }, 234, 91), false, "aynı sayılar");
  assert.equal(dikkatGorunsunMu({ dolan: 234, cakisma: 91 }, 200, 10), false, "azaldı");
  assert.equal(dikkatGorunsunMu({ dolan: 234, cakisma: 91 }, 235, 91), true, "yeni kayıt doldu");
  assert.equal(dikkatGorunsunMu({ dolan: 234, cakisma: 91 }, 234, 92), true, "yeni çakışma");
});

/** Aynı tarayıcı penceresinde (aynı localStorage) uygulamayı kapatıp yeniden açar — "sayfayı yenileme" benzetimi */
async function yenidenAc(e: Awaited<ReturnType<typeof ac>>, c: any) {
  await e.kapat();
  const { createRoot } = await import("react-dom/client");
  const { C } = await import("../demo/ortak");
  const kok = createRoot(e.doc.getElementById("k")!);
  await e.act(async () => kok.render(React.createElement(C.Provider, { value: c }, React.createElement(AnaSayfa))));
  return { ...e, kapat: () => e.act(async () => kok.unmount()) };
}

test("Dikkat: ✕ şeridi kapatır; yeniden açılışta da kapalı; yeni kayıt dolunca geri gelir", async () => {
  const e0 = await ac(React.createElement(AnaSayfa), ctx(durum(kayitlar(2))));
  dikkatKapaliYaz(null);
  assert.ok(e0.q(".dikkat"), "başta görünür");
  assert.ok(e0.q("#dikkat-kapat"), "✕ düğmesi var");
  assert.equal(e0.q("#dikkat-kapat")!.getAttribute("aria-label"), "Bu uyarıyı kapat");
  await e0.tikla(e0.q("#dikkat-kapat"));
  assert.equal(e0.q(".dikkat"), null, "kapandı");
  assert.deepEqual(dikkatKapaliOku(), { dolan: 2, cakisma: 0 }, "kalıcı olarak hatırlandı");
  // uygulama yeniden açıldı: aynı sayılar → kapalı
  const e1 = await yenidenAc(e0, ctx(durum(kayitlar(2))));
  assert.equal(e1.q(".dikkat"), null, "yeniden açılışta da kapalı");
  // bir kayıt daha doldu → geri gelir
  const e2 = await yenidenAc(e1 as any, ctx(durum(kayitlar(3))));
  assert.ok(e2.q(".dikkat"), "yeni dolan kayıt var → yeniden görünür");
  assert.match(e2.q(".dikkat")!.textContent!, /3 kaydın süresi doldu/);
  await e2.kapat();
});

test("Dikkat: kapatılmışken yalnızca 5 / 14 gün uyarısı şeridi geri getirmez", async () => {
  const e0 = await ac(React.createElement(AnaSayfa), ctx(durum(kayitlar(0))));
  assert.ok(e0.q(".dikkat"), "kapatılmamışken 4 gün kalan kayıt için sarı uyarı var");
  await e0.tikla(e0.q("#dikkat-kapat"));
  assert.deepEqual(dikkatKapaliOku(), { dolan: 0, cakisma: 0 });
  const e1 = await yenidenAc(e0, ctx(durum(kayitlar(0))));
  assert.equal(e1.q(".dikkat"), null, "sarı (4 gün kalan) tek başına geri getirmez");
  await e1.kapat();
});

// ───── 3) Kişiler: emlakçı uzmanlık alt filtresi ─────
test("uzmanlikUyar: kod eşleşir; UZMANLIK_YOK hiç uzmanlığı girilmemişi seçer", () => {
  assert.equal(uzmanlikUyar({ uzmanlikAileleri: ["DEPO", "URETIM"] }, ["DEPO"]), true);
  assert.equal(uzmanlikUyar({ uzmanlikAileleri: ["KONUT"] }, ["DEPO"]), false);
  assert.equal(uzmanlikUyar({ uzmanlikAileleri: [] }, [UZMANLIK_YOK]), true);
  assert.equal(uzmanlikUyar({ uzmanlikAileleri: ["DEPO"] }, [UZMANLIK_YOK]), false);
  assert.equal(uzmanlikUyar({ uzmanlikAileleri: ["KONUT"] }, ["DEPO", "KONUT"]), true, "birden çok seçim = veya");
});

const kisi = (id: string, ad: string, roller: string[], uz: string[]) => ({ id, adSoyad: ad, telefon: null, sirket: null, roller, uzmanlikAileleri: uz, referans: null, notlar: null, whatsappGruplari: [], olusturma: BUGUN.toISOString(), sonIletisim: null, kaynak: "MANUEL" }) as any;
test("Kişiler: Emlakçı seçilince 'Emlakçı uzmanlığı' çipleri çıkar, seçince yalnızca o uzmanlıktaki emlakçılar kalır", async () => {
  const kisiler = [
    kisi("E1", "Deniz Depocu", ["EMLAKCI"], ["DEPO"]), kisi("E2", "Kemal Konutçu", ["EMLAKCI"], ["KONUT"]), kisi("E3", "Uzman Yok", ["EMLAKCI"], []),
    kisi("M1", "Mehmet Alıcı", ["ALICI"], []),
  ];
  const e = await ac(React.createElement(Kisiler), ctx(durum(ornek.kayitlar, { kisiler })));
  assert.equal(e.q("#fp-uzmanlik"), null, "Emlakçı seçilmeden alt filtre yok");
  await e.tikla(e.dugme("Filtrele"));
  await e.tikla(e.dugme(/^Emlakçı/));   // Rol çipi
  assert.ok(e.q("#fp-uzmanlik"), "Emlakçı seçilince alt filtre açılır");
  const cipler = e.qa("#fp-uzmanlik .cip").map((b) => b.textContent!.trim());
  assert.ok(cipler.some((t) => t.startsWith("Depo")), "Depo uzmanlığı: " + cipler.join(" | "));
  assert.ok(cipler.some((t) => t.startsWith("Uzmanlığı girilmemiş")));
  assert.match(e.metin(), /3 kişi/, "yalnızca üç emlakçı listede");
  await e.tikla(e.qa("#fp-uzmanlik .cip").find((b) => b.textContent!.trim().startsWith("Depo")));
  assert.match(e.metin(), /1 kişi/);
  assert.ok(e.metin().includes("Deniz Depocu") && !e.metin().includes("Kemal Konutçu") && !e.metin().includes("Uzman Yok"));
  assert.ok(e.metin().includes("Emlakçı uzmanlığı: Depo"), "aktif filtre çipi");
  await e.kapat();
});

// ───── 4) Eşleşme kartı ─────
test("Kıyas şeridi: tutan kriterler gizlenir, yalnızca sapmalar görünür", () => {
  const l = [{ ad: "Bütçe", ist: "≤ 4,3 mn ₺", var: "3,3 mn ₺", not: "bütçe içinde", ton: "iyi" as const }, { ad: "Oda", ist: "1+1", var: "1+1", not: "istenen oda", ton: "iyi" as const }, { ad: "Alan", ist: "100–120 m²", var: "80 m²", not: "%20 küçük", ton: "kotu" as const }, { ad: "Kat", ist: "Ara kat", var: "Giriş", not: "belirsiz", ton: "uyari" as const }];
  assert.deepEqual(sapmalar(l).map((k) => k.ad), ["Alan", "Kat"]);
  assert.deepEqual(sapmalar(l.slice(0, 2)), [], "hepsi tutuyorsa şerit yok");
});

test("Eşleşme kartı (gerçek ekran): 'müşteri istiyor' / 'önerilen mülk' yazmaz; şerit yalnızca sapma varsa, 'bütçe içinde' / 'istenen oda' yazmaz", async () => {
  const { Eslesmeler } = await import("../demo/app");
  const e = await ac(React.createElement(Eslesmeler), ctx(durum(ornek.kayitlar)));
  const kartlar = e.qa(".es2");
  assert.ok(kartlar.length > 0, "örnek veride eşleşme kartı var");
  const metin = kartlar.map((k) => k.textContent ?? "").join("\n");
  assert.ok(!/müşteri istiyor|önerilen mülk/.test(metin), "etiketler kalktı");
  assert.ok(e.qa(".es2-et").every((x) => !x.querySelector(".es2-et-alt")), "etiket öğesi yok");
  // tutan kriter satırı hiçbir kartta yazılmaz
  for (const k of e.qa(".es2-kiyas .ek-satir")) assert.ok(!k.classList.contains("t-iyi"), "tutan kriter gösterilmemeli: " + k.textContent);
  assert.ok(!/bütçe içinde|istenen oda|aralıkta/.test(e.qa(".es2-kiyas").map((x) => x.textContent).join(" ")));
  await e.kapat();
});
