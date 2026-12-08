/**
 * Anahtar CRM v3.51 · 8 Aralık 2026
 * v3.50 — portföy "Dosyalar" sekmesi: kurallar (tür, boyut, adet, kategori tahmini) ve arayüz (sekme, liste, kategori, iki dokunuşla silme, ekleme)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { SURUM, SURUM_GECMISI } from "../src/lib/surum";
import { BELGE_SINIR, belgeAdi, belgeDenetle, belgeTuru, belgeYolu, kategoriTahmin, boyutYaz, type BelgeMeta } from "../src/lib/domain/belge";
import { Fotograflar } from "../demo/fotograflar";
import { belgeEkle, belgeOku } from "../demo/belge";
import { ornekVeriyiKur, type Kayit } from "../demo/depo";
import { ac } from "./yardimci-arayuz";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID } from "../src/lib/kiracilik";

SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });
const portfoy = ornekVeriyiKur().kayitlar.find((k) => k.veri.tip === "PORTFOY")!;
const belge = (id: string, ad: string, kategori: BelgeMeta["kategori"], tur = "application/pdf"): BelgeMeta => ({ id, ad, tur, boyut: 250_000, kategori, tarih: "2026-12-07T09:00:00.000Z" });
const ctx = () => { const c: any = { kaydedilen: [] as Kayit[], mesajlar: [] as string[] }; c.kayitKaydet = (k: Kayit) => c.kaydedilen.push(k); c.bildir = (m: string) => c.mesajlar.push(m); c.d = { kayitlar: [] }; return c; };

test("sürüm 3.50 güncel ve günlükte", () => {
  assert.ok(["3.50", "3.51"].includes(SURUM));
  assert.ok(SURUM_GECMISI.some((s) => s.surum === "3.50"));
  assert.match(SURUM_GECMISI.find((s) => s.surum === "3.50")!.baslik, /Dosyalar/);
});

test("kurallar: tür uzantıdan çözülür, boyut / adet / tür sınırı, kategori tahmini, depo yolu", () => {
  assert.equal(belgeTuru("Tapu.PDF", ""), "application/pdf", "tarayıcı türü boşsa uzantıdan");
  assert.equal(belgeTuru("plan.dwg", "application/octet-stream"), "application/acad");
  assert.equal(belgeTuru("virus.exe", "application/x-msdownload"), null);
  assert.equal(belgeDenetle({ ad: "a.pdf", tur: "application/pdf", boyut: 5_000_000 }, 0), null);
  assert.match(belgeDenetle({ ad: "b.pdf", tur: "application/pdf", boyut: 25 * 1048576 }, 0)!, /çok büyük .*20 MB/);
  assert.match(belgeDenetle({ ad: "c.exe", tur: null, boyut: 1000 }, 0)!, /PDF, Word, Excel/);
  assert.match(belgeDenetle({ ad: "d.pdf", tur: "application/pdf", boyut: 1000 }, BELGE_SINIR)!, /en fazla 20/);
  assert.equal(kategoriTahmin("TAPU_kepez 1234 ada.pdf"), "TAPU");
  assert.equal(kategoriTahmin("Proje-Broşürü.pdf"), "BROSUR");
  assert.equal(kategoriTahmin("İskân belgesi.jpg"), "RUHSAT");
  assert.equal(kategoriTahmin("kat_plani.pdf"), "PLAN");
  assert.equal(kategoriTahmin("vaziyet.dwg"), "PLAN");
  assert.equal(kategoriTahmin("Yetki Sözleşmesi.docx"), "SOZLESME");
  assert.equal(kategoriTahmin("Ekspertiz raporu.pdf"), "EKSPERTIZ");
  assert.equal(kategoriTahmin("IMG_2041.jpg"), "DIGER");
  assert.equal(belgeYolu("ofis1", "k1", "b1", "Tapu.PDF", "application/pdf"), "ofis1/k1/b1.pdf");
  assert.equal(belgeYolu("ofis1", "k1", "b1", "adsiz", "application/pdf"), "ofis1/k1/b1.pdf");
  assert.equal(belgeAdi("../../etc/passwd: tapu?.pdf"), ".. .. etc passwd tapu .pdf".replace(/\s+/g, " "));
  assert.ok(belgeAdi("x".repeat(300) + ".pdf").endsWith(".pdf") && belgeAdi("x".repeat(300) + ".pdf").length <= 120);
  assert.equal(boyutYaz(3_355_443), "3,2 MB"); assert.equal(boyutYaz(860_000), "840 KB");
});

test("arayüz: Fotoğraflar | Dosyalar sekmeleri; Dosyalar türe göre sıralı, sayılar sekmede", async () => {
  const k = { ...portfoy, fotolar: [{ id: "f1", ad: "a", en: 1600, boy: 1200, boyut: 300000 }], belgeler: [belge("b1", "Kat planı.pdf", "PLAN"), belge("b2", "Tapu.pdf", "TAPU"), belge("b3", "Broşür.pdf", "BROSUR")] };
  const e = await ac(React.createElement(Fotograflar, { k }), ctx());
  assert.ok(e.q("#sekme-foto")!.classList.contains("on"), "varsayılan sekme Fotoğraflar");
  assert.ok(e.dugme("+ Fotoğraf ekle"));
  assert.equal(e.q("#sekme-dosya")!.textContent, "Dosyalar3");
  await e.tikla(e.q("#sekme-dosya"));
  assert.equal(e.dugme("+ Fotoğraf ekle"), undefined);
  assert.ok(e.dugme("+ Dosya ekle"));
  assert.deepEqual(e.qa(".belge-ad").map((x) => x.textContent), ["Tapu.pdf", "Broşür.pdf", "Kat planı.pdf"], "Tapu → Broşür → Plan");
  assert.equal((e.qa(".belge-satir select")[0] as HTMLSelectElement).value, "TAPU");
  assert.ok(e.q("#belge-girdi")!.getAttribute("accept")!.includes(".pdf"));
  assert.ok(e.dugme("Tümünü indir"));
  assert.match(e.metin(), /föyüne eklenmez|föye eklenmez/);
  await e.kapat();
});

test("arayüz: Sil iki dokunuş ister (ilki 'Emin misiniz?'); ikincisinde kayıttan düşer", async () => {
  const c = ctx();
  const k = { ...portfoy, belgeler: [belge("b2", "Tapu.pdf", "TAPU"), belge("b4", "Ruhsat.pdf", "RUHSAT")] };
  const e = await ac(React.createElement(Fotograflar, { k }), c);
  if (!e.q("#belgeler")) await e.tikla(e.q("#sekme-dosya"));
  const silD = () => e.qa(".belge-eylem button").find((b) => /^(Sil|Emin)/.test(b.textContent ?? ""))!;
  await e.tikla(silD());
  assert.equal(silD().textContent, "Emin misiniz?");
  assert.equal(c.kaydedilen.length, 0, "ilk dokunuşta silinmez");
  await e.tikla(silD());
  assert.equal(c.kaydedilen.length, 1);
  assert.deepEqual(c.kaydedilen[0].belgeler!.map((b: BelgeMeta) => b.id), ["b4"]);
  await e.kapat();
});

test("arayüz: boş sekmede yol gösteren metin; demo deposuna ekle → oku", async () => {
  const e = await ac(React.createElement(Fotograflar, { k: { ...portfoy, belgeler: [] } }), ctx());
  if (!e.q("#belgeler")) await e.tikla(e.q("#sekme-dosya"));
  assert.match(e.metin(), /Henüz dosya yok\. Tapu, broşür/);
  await e.kapat();
  const m = await belgeEkle(portfoy.id, new File([new Uint8Array(4000)], "TAPU Kepez.pdf", { type: "application/pdf" }), 0);
  assert.equal(m.kategori, "TAPU"); assert.equal(m.tur, "application/pdf"); assert.equal(m.boyut, 4000);
  assert.equal((await belgeOku(portfoy.id, m.id))?.size, 4000);
  await assert.rejects(belgeEkle(portfoy.id, new File([new Uint8Array(100)], "kur.exe"), 0), /PDF, Word, Excel/);
});
