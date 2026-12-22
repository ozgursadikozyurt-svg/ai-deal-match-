/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.53 — Anahtar AI özet notu → kaydın "Görüşmeler ve notlar"ı; örnek düğmeleri kalktı; hızlı açılış (paralel kayıt sayfaları)
 */
import { test as nodeTest } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import React from "react";
import { SURUM } from "../src/lib/surum";
import { ozetNotuOlustur, onemliCumleler, kunyeSatiri, ozetZatenVarMi, aciklamaOzeti, aciklamayaBirlestir } from "../src/lib/domain/ozet-notu";
import { AkilliKutu } from "../demo/ai-kutusu";
import { topluEkle } from "../demo/toplu-giris";
import { ornekVeriyiKur, bosBaglanti, bosGoogleBaglanti, DEMO_SAHIPLIK, type DepoDurumu } from "../demo/depo";
import { sahiplikNormalize } from "../src/lib/domain/sahiplik";
import { TTL_VARSAYILAN } from "../src/lib/domain/gecerlilik";
import { kaliciHepsiniSil } from "../demo/kalici";
import type { Ctx } from "../demo/ortak";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID } from "../src/lib/kiracilik";
import { ac } from "./yardimci-arayuz";
SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });

const ornek = ornekVeriyiKur();
const durum = (): DepoDurumu => ({ veriSurumu: "t", kayitlar: ornek.kayitlar, eslesmeNotlari: {}, testler: {}, geriBildirim: "", ayarlar: { ttl: TTL_VARSAYILAN, sahiplik: sahiplikNormalize(DEMO_SAHIPLIK) }, ogrenilen: [], adaylar: [], aktifIceAktarma: null, iceAktarmaGecmisi: [], kisiler: ornek.kisiler, islenmisMesajlar: [], dosyaIzleri: {}, baglantilar: { google: bosGoogleBaglanti(), notion: bosBaglanti() }, senkronGecmisi: [], cakismalar: [] } as any);
const test = (ad: string, f: () => unknown | Promise<unknown>) => nodeTest(ad, async () => { kaliciHepsiniSil(); await f(); });
const ctx = (d0: DepoDurumu) => { const c: any = { d: d0, kaydedilen: [] as any[], guncelle: (f: any) => { c.d = f(c.d); }, kayitKaydet: (k: any) => { c.kaydedilen.push(k); c.d = { ...c.d, kayitlar: [k, ...c.d.kayitlar] }; }, bildir: (m: string) => c.mesajlar.push(m), mesajlar: [] as string[], ornekHatalari: [], git: () => {}, geri: () => {}, geriVar: false, sample: null }; return c as Ctx & { kaydedilen: any[]; mesajlar: string[] }; };

const SOHBET = `[12.12.2026 10:15] Ali Yılmaz: Merhaba
[12.12.2026 10:16] Ali Yılmaz: Kepez Kuzeyyakada 450 m2 depo satılık, fiyat 8.500.000 TL pazarlık payı var.
[12.12.2026 10:17] Ali Yılmaz: Tapu kat irtifaklı, iskan bu ay çıkıyor. Tır girişi var, yükseklik 9 metre.
[12.12.2026 10:18] Ali Yılmaz: 0532 111 22 33`;

test("sürüm 3.53+", () => assert.ok(parseFloat(SURUM) >= 3.53));

test("özet notu: künye + önemli cümleler + notlar; selam ve yalnız telefon satırları atılır", () => {
  const o = ozetNotuOlustur({ metin: SOHBET, veri: { tip: "PORTFOY", islemTipi: "SATILIK", fiyat: 8_500_000, m2: 450, gondeAdi: "Ali Yılmaz", gondeTelefon: "05321112233" }, konum: "Kepez / Kuzeyyaka", notlar: ["krediye uygun"], uyarilar: ["oda sayısı yok"], kaynak: "Emlak grubu" });
  const s = o.split("\n");
  assert.equal(s[0], "✦ Anahtar AI · Emlak grubu");
  assert.equal(s[1], "8.500.000 TL · 450 m² · Kepez / Kuzeyyaka · Kişi: Ali Yılmaz 05321112233");
  assert.ok(s.includes("• Tapu kat irtifaklı, iskan bu ay çıkıyor."));
  assert.ok(s.includes("• Tır girişi var, yükseklik 9 metre."));
  assert.ok(!/Merhaba|\[12\.12/.test(o), "selam ve tarih öneki yok");
  assert.ok(s.includes("Not: krediye uygun")); assert.ok(s.includes("Kontrol: oda sayısı yok"));
  assert.equal(ozetNotuOlustur({ metin: "Ali bey fiyatı 80 bine düşürdü", veri: {} }), "✦ Anahtar AI\n• Ali bey fiyatı 80 bine düşürdü");
  assert.equal(kunyeSatiri({ tip: "TALEP", minM2: 800, maxM2: 1200, maxFiyat: 90_000 }), "en çok 90.000 TL · 800–1.200 m²");
  assert.equal(kunyeSatiri({ tip: "PORTFOY", islemTipi: "KIRALIK", fiyat: 75_000 }), "75.000 TL/ay");
  assert.ok(onemliCumleler("x\n".repeat(3) + "fiyat 1 milyon\n".repeat(4)).length === 1, "tekrar eden cümle bir kez");
  assert.ok(ozetZatenVarMi([{ metin: o + "  " }], o));
});

test("açıklama özeti: başlık / künye / kişi yok; eski açıklamaya eklenir, aynısı iki kez yazılmaz", () => {
  const o = aciklamaOzeti({ metin: SOHBET, notlar: ["krediye uygun"] });
  assert.equal(o, "• Kepez Kuzeyyakada 450 m2 depo satılık, fiyat 8.500.000 TL pazarlık payı var.\n• Tapu kat irtifaklı, iskan bu ay çıkıyor.\n• Tır girişi var, yükseklik 9 metre.\nNot: krediye uygun");
  assert.ok(!/Ali Yılmaz|0532|Anahtar AI/.test(o));
  const b = aciklamayaBirlestir("Cephe güney.", o)!;
  assert.ok(b.startsWith("Cephe güney.\n• Kepez")); assert.equal(aciklamayaBirlestir(b, o), b);
  assert.equal(aciklamayaBirlestir(null, ""), null);
  assert.ok(aciklamayaBirlestir("x".repeat(1990), o)!.length <= 2000);
});

test("Anahtar AI: örnek düğmeleri yok; kaydedince özet Açıklama'ya, kişi kişi kartına girer ve bağlanır; notlara bir şey yazılmaz", async () => {
  const c = ctx(durum());
  const kisiOnce = c.d.kisiler.length;
  const e = await ac(React.createElement(AkilliKutu, { baslangic: "Kepez Kuzeyyaka 450 m2 satılık depo, fiyat 8.500.000 TL pazarlık payı var. Tapu kat irtifaklı. Selim Kaya 0532 987 65 43" }), c);
  assert.equal(e.qa(".ai-oneri").length, 0); assert.ok(!/Örnek:/.test(e.metin()));
  await e.tikla(e.dugme("Gönder"));
  assert.match(e.metin(), /Açıklama'sına yazılır/);
  await e.tikla(e.dugme(/Portföyü kaydet|Talebi kaydet/));
  assert.equal(c.kaydedilen.length, 1);
  const k = c.kaydedilen[0];
  assert.ok(!k.notlar?.length, "Görüşmeler ve notlar boş");
  assert.match(k.veri.aciklama, /Tapu kat irtifaklı/); assert.ok(!/0532/.test(k.veri.aciklama));
  assert.equal(c.d.kisiler.length, kisiOnce + 1);
  const kisi = c.d.kisiler.find((x: any) => x.telefon === "+905329876543")!;
  assert.ok(kisi, "kişi kartı açıldı");
  assert.ok(k.veri.kisiler.some((b: any) => b.kisiId === kisi.id), "kişi kayda bağlı");
  await e.kapat();
});

test("formda İlk kaynak / Kampanya / İlan sahibi / Havuz kapalı 'Kaynak ayrıntıları' içinde; Kaynak açıkta", () => {
  const f = fs.readFileSync("demo/form.tsx", "utf8");
  const i = f.indexOf('<details className="alan genis kaynak-ayrinti"'), j = f.indexOf("</details>", i);
  assert.ok(i > 0 && !f.slice(i, i + 80).includes(" open"));
  const ic = f.slice(i, j);
  for (const s of ["<IlkKaynakAlani", 'id="f-sahip"', 'id="f-havuz"']) assert.ok(ic.includes(s), s);
  assert.ok(f.indexOf("<label>Kaynak</label>") < i, "Kaynak seçimi bölümün üstünde, açıkta");
});

test("hızlı açılış ayarı: 150'şerli sayfa, 4 paralel (sunucu en çok 200 verir)", () => {
  const canli = fs.readFileSync("demo/canli.tsx", "utf8"); // modül tarayıcı nesnelerine dokunduğu için içe aktarılmaz
  assert.match(canli, /export const KAYIT_PARCA = 150, KAYIT_ESZAMANLI = 4;/);
  assert.match(canli, /const kayitP = sessiz\(kayitlariGetir\(\)\)[\s\S]*let r = await api\("\/api\/durum\?parca=diger"\)/, "kayıtlar 'diğer' parçayla aynı anda istenir");
  assert.ok(fs.readFileSync("scripts/canli-arayuz.ts", "utf8").includes("minifyWhitespace: true"));
});

test("detayda Kimin · Görür · Kaynak tek satırda; portföyde 'Benim' seçilince kaynak 'Kendi portföyüm' olur; Kaynak değişince havuz da değişir", async () => {
  const { KayitSahiplikSatiri } = await import("../demo/sahiplik");
  const { kaynakOf } = await import("../src/lib/domain/kaynak");
  const p0 = ornek.kayitlar.find((k) => k.veri.tip === "PORTFOY")!;
  const p = { ...p0, veri: { ...p0.veri, isaret: undefined, havuz: "PARTNER", ilanSahibiTipi: "EMLAKCI", veriKanali: "WHATSAPP" } } as any;
  const c = ctx(durum());
  const e = await ac(React.createElement(KayitSahiplikSatiri, { k: p }), c);
  assert.ok(e.q(".kb-satir #sahiplik-sec") && e.q(".kb-satir #gorunurluk-dugme") && e.q(".kb-satir #kaynak-sec"));
  assert.equal(e.qa(".sahip-seg").length, 0, "eski büyük şeritler yok");
  const sec = async (id: string, deger: string) => { const s = e.q(id) as HTMLSelectElement; await e.act(async () => { s.value = deger; const pk = Object.keys(s).find((x) => x.startsWith("__reactProps$"))!; (s as any)[pk].onChange({ target: s }); }); };
  assert.equal((e.q("#kaynak-sec") as HTMLSelectElement).value, "EMLAK_GRUBU");
  await sec("#sahiplik-sec", "BENIM");
  const y = c.kaydedilen.at(-1);
  assert.equal(y.veri.isaret, "BENIM"); assert.equal(kaynakOf(y.veri), "KENDI"); assert.equal(y.veri.havuz, "KENDI_PORTFOY");
  await sec("#kaynak-sec", "SAHIBINDEN");
  assert.equal(c.kaydedilen.at(-1).veri.havuz, "DIS_ILAN");
  await e.kapat();
  assert.ok(!fs.readFileSync("demo/app.tsx", "utf8").includes("<SahiplikSecici k={k} />"));
});
