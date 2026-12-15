/**
 * Anahtar CRM v3.53 · 15 Aralık 2026
 * v3.53 — Anahtar AI özet notu → kaydın "Görüşmeler ve notlar"ı; örnek düğmeleri kalktı; hızlı açılış (paralel kayıt sayfaları)
 */
import { test as nodeTest } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import React from "react";
import { SURUM } from "../src/lib/surum";
import { ozetNotuOlustur, onemliCumleler, kunyeSatiri, ozetZatenVarMi } from "../src/lib/domain/ozet-notu";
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

test("sürüm 3.53", () => assert.equal(SURUM, "3.53"));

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

test("Anahtar AI: örnek düğmeleri yok; kaydedilen portföyün notlarında özet var", async () => {
  const c = ctx(durum());
  const e = await ac(React.createElement(AkilliKutu, { baslangic: "Kepez Kuzeyyaka 450 m2 satılık depo, fiyat 8.500.000 TL pazarlık payı var. Tapu kat irtifaklı. Ali Yılmaz 0532 111 22 33" }), c);
  assert.equal(e.qa(".ai-oneri").length, 0); assert.ok(!/Örnek:/.test(e.metin()));
  await e.tikla(e.dugme("Gönder"));
  assert.match(e.metin(), /özet olarak kaydın "Görüşmeler ve notlar"/);
  await e.tikla(e.dugme(/Portföyü kaydet|Talebi kaydet/));
  assert.equal(c.kaydedilen.length, 1);
  const n = c.kaydedilen[0].notlar;
  assert.equal(n.length, 1); assert.equal(n[0].tur, "NOT");
  assert.match(n[0].metin, /^✦ Anahtar AI/); assert.match(n[0].metin, /Tapu kat irtifaklı/);
  await e.kapat();
});

test("toplu ekleme özet notunu kayda koyar; demo/app ana kutuda örnek düğmesi kodu kalmadı", () => {
  const r = topluEkle(durum(), [{ veri: { tip: "PORTFOY", islemTipi: "SATILIK", mulkTipi: "DEPO", lokasyonlar: [] } as any, not: { id: "n1", tarih: "2026-12-15T10:00:00Z", tur: "NOT", metin: "✦ Anahtar AI\n• özet" } }]);
  assert.equal(r.d.kayitlar[0].notlar?.[0].metin, "✦ Anahtar AI\n• özet");
  assert.ok(!fs.readFileSync("demo/ai-kutusu.tsx", "utf8").includes("ai-ornek-et\">Örnek:"));
});

test("hızlı açılış ayarı: 150'şerli sayfa, 4 paralel (sunucu en çok 200 verir)", () => {
  const canli = fs.readFileSync("demo/canli.tsx", "utf8"); // modül tarayıcı nesnelerine dokunduğu için içe aktarılmaz
  assert.match(canli, /export const KAYIT_PARCA = 150, KAYIT_ESZAMANLI = 4;/);
  assert.match(canli, /const kayitP = sessiz\(kayitlariGetir\(\)\)[\s\S]*let r = await api\("\/api\/durum\?parca=diger"\)/, "kayıtlar 'diğer' parçayla aynı anda istenir");
  assert.ok(fs.readFileSync("scripts/canli-arayuz.ts", "utf8").includes("minifyWhitespace: true"));
});
