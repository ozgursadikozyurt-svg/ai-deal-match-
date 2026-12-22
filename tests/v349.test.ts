/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026 Anahtar CRM v3.49 — rol çipi sayıları, toplu rol ekleme, Notion YATIRIMCI++ eşlemesi */
import { test as nodeTest } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { SURUM_GECMISI } from "../src/lib/surum";
import { NOTION_ROL } from "../src/lib/notion/eslestirme";
import { ETIKET_ROL, etiketRolleri } from "../src/lib/google/kisiler";
import { Kisiler } from "../demo/kisiler";
import { REHBER } from "../demo/kisi-parca";
import { ornekVeriyiKur, bosBaglanti, bosGoogleBaglanti, DEMO_SAHIPLIK, BUGUN, type DepoDurumu, type Kayit } from "../demo/depo";
import { sahiplikNormalize } from "../src/lib/domain/sahiplik";
import { TTL_VARSAYILAN } from "../src/lib/domain/gecerlilik";
import { kaliciHepsiniSil } from "../demo/kalici";
import { ac } from "./yardimci-arayuz";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID } from "../src/lib/kiracilik";

SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });
const ornek = ornekVeriyiKur();
const test = (ad: string, f: () => unknown | Promise<unknown>) => nodeTest(ad, async () => { kaliciHepsiniSil(); REHBER.sonraki = null; REHBER.toplam = null; REHBER.yukluyor = null; REHBER.hata = null; await f(); });
const durum = (kayitlar: Kayit[], ek: Partial<DepoDurumu> = {}): DepoDurumu => ({ veriSurumu: "t", kayitlar, eslesmeNotlari: {}, testler: {}, geriBildirim: "", ayarlar: { ttl: TTL_VARSAYILAN, sahiplik: sahiplikNormalize(DEMO_SAHIPLIK) }, ogrenilen: [], adaylar: [], aktifIceAktarma: null, iceAktarmaGecmisi: [], kisiler: [], islenmisMesajlar: [], dosyaIzleri: {}, baglantilar: { google: bosGoogleBaglanti(), notion: bosBaglanti() }, senkronGecmisi: [], cakismalar: [], gorevler: [], ilgilenenler: [], ...ek });
const mesajlar: string[] = [];
const ctx = (d0: DepoDurumu) => { const c: any = { d: d0, guncelle: (f: any) => { c.d = f(c.d); }, kayitKaydet: () => {}, bildir: (m: string) => mesajlar.push(m), ornekHatalari: [], git: () => {}, geri: () => {}, geriVar: false, sample: null }; return c; };
const kisi = (id: string, ad: string, roller: string[]) => ({ id, adSoyad: ad, telefon: "+90 555 000 00 0" + id.slice(-1), sirket: null, roller, uzmanlikAileleri: [], referans: null, notlar: null, whatsappGruplari: [], olusturma: BUGUN.toISOString(), sonIletisim: null, kaynak: "MANUEL" }) as any;

test("sürüm 3.49 kayıtlı", () => { assert.ok(SURUM_GECMISI.some((x) => x.surum === "3.49")); });

test("Notion: YATIRIMCI++ artık Yatırımcı ++ (YATIRIMCI_VIP); Google etiketlerinde ayrım zaten doğru", () => {
  assert.deepEqual(NOTION_ROL["YATIRIMCI++"].roller, ["YATIRIMCI_VIP"]);
  assert.deepEqual(NOTION_ROL["YATIRIMCI"].roller, ["YATIRIMCI"]);
  assert.deepEqual(etiketRolleri(["Yatırımcı ++"]), ["YATIRIMCI_VIP"]);
  assert.deepEqual(etiketRolleri(["Yatırımcılar"]), ["YATIRIMCI"]);
  assert.ok(ETIKET_ROL.length > 5);
});

test("Rol çipleri: rehber tam yüklenmemişken 'Sayılar yüklü N / M kişiye göre' uyarısı ve 'Hepsini yükle' çıkar", async () => {
  REHBER.sonraki = 250; REHBER.toplam = 7800;
  const kisiler = [kisi("Y1", "Ayşe Yatırımcı", ["YATIRIMCI"]), kisi("A1", "Ali Alıcı", ["ALICI"])];
  const e = await ac(React.createElement(Kisiler), ctx(durum(ornek.kayitlar, { kisiler })));
  await e.tikla(e.dugme("Filtrele"));
  const uyari = e.q("#rol-sayi-uyari");
  assert.ok(uyari, "uyarı satırı var");
  assert.match(uyari!.textContent!, /yüklü 2 \/ 7\.800 kişiye/);
  assert.ok(uyari!.querySelector("button"), "Hepsini yükle bağlantısı var");
  await e.kapat();
  REHBER.sonraki = null; REHBER.toplam = null;
  const e2 = await ac(React.createElement(Kisiler), ctx(durum(ornek.kayitlar, { kisiler })));
  await e2.tikla(e2.dugme("Filtrele"));
  assert.equal(e2.q("#rol-sayi-uyari"), null, "rehber tamken uyarı yok");
  await e2.kapat();
});

test("Toplu rol: seçilen kişilere 'Yatırımcı ++' eklenir, 'Rolü kaldır' ile geri alınır", async () => {
  mesajlar.length = 0;
  const kisiler = [kisi("Y1", "Ayşe Yatırımcı", ["YATIRIMCI"]), kisi("Y2", "Veli Yatırımcı", ["YATIRIMCI"])];
  const c = ctx(durum(ornek.kayitlar, { kisiler }));
  const e = await ac(React.createElement(Kisiler), c);
  assert.equal(e.q("#toplu-rol"), null, "seçim modu açılmadan panel yok");
  await e.tikla(e.dugme("Seç"));
  await e.tikla(e.q(".kisi-hepsi input"));
  await e.tikla(e.q("#toplu-rol-ac"));
  const cip = e.qa("#toplu-rol .cip").find((b) => b.getAttribute("data-rol") === "YATIRIMCI_VIP");
  assert.ok(cip, "Yatırımcı ++ çipi var");
  await e.tikla(cip);
  assert.deepEqual(c.d.kisiler.map((k: any) => k.roller), [["YATIRIMCI", "YATIRIMCI_VIP"], ["YATIRIMCI", "YATIRIMCI_VIP"]]);
  assert.match(mesajlar.at(-1)!, /2 kişide "Yatırımcı \+\+" rolü eklendi/);
  await e.tikla(e.q("#toplu-rol-kaldir"));
  await e.tikla(e.qa("#toplu-rol .cip").find((b) => b.getAttribute("data-rol") === "YATIRIMCI_VIP"));
  assert.deepEqual(c.d.kisiler.map((k: any) => k.roller), [["YATIRIMCI"], ["YATIRIMCI"]]);
  assert.match(mesajlar.at(-1)!, /kaldırıldı/);
  await e.kapat();
});
