/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.51 — Dosyalar sekmesinde bağlantılar (Drive, Dropbox, WeTransfer…) ve kova açma düzeltmesi
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { SURUM } from "../src/lib/surum";
import { BAGLANTI_TURU, baglantiDuzelt, baglantiKategori, baglantiServisi, baglantiVarsayilanAdi, belgeSimge, type BelgeMeta } from "../src/lib/domain/belge";
import { belgeYuklemeBaglantisi } from "../src/lib/depolama/supabase";
import { Fotograflar } from "../demo/fotograflar";
import { baglantiEkle } from "../demo/belge";
import { ornekVeriyiKur, type Kayit } from "../demo/depo";
import { ac } from "./yardimci-arayuz";

const portfoy = ornekVeriyiKur().kayitlar.find((k) => k.veri.tip === "PORTFOY")!;
const ctx = () => { const c: any = { kaydedilen: [] as Kayit[], mesajlar: [] as string[] }; c.kayitKaydet = (k: Kayit) => c.kaydedilen.push(k); c.bildir = (m: string) => c.mesajlar.push(m); c.d = { kayitlar: [] }; return c; };

test("sürüm 3.51+", () => assert.ok(parseFloat(SURUM) >= 3.51));

test("bağlantı kuralları: düzeltme, servis tanıma, varsayılan ad, kategori", () => {
  assert.equal(baglantiDuzelt("drive.google.com/drive/folders/abc"), "https://drive.google.com/drive/folders/abc");
  assert.equal(baglantiDuzelt("javascript:alert(1)"), null);
  assert.equal(baglantiDuzelt("merhaba dünya"), null);
  assert.equal(baglantiDuzelt("localhost"), null);
  assert.equal(baglantiServisi("https://drive.google.com/x").ad, "Google Drive");
  assert.equal(baglantiServisi("https://www.dropbox.com/s/x").ad, "Dropbox");
  assert.equal(baglantiServisi("https://we.tl/t-abc").ad, "WeTransfer");
  assert.equal(baglantiServisi("https://youtu.be/abc").ad, "YouTube");
  assert.equal(baglantiServisi("https://my.matterport.com/show/?m=x").ad, "Sanal tur");
  assert.equal(baglantiServisi("https://ornek.com.tr/a").ad, "ornek.com.tr");
  assert.equal(baglantiVarsayilanAdi("https://drive.google.com/x"), "Google Drive bağlantısı");
  assert.equal(baglantiVarsayilanAdi("https://ornek.com.tr/a"), "ornek.com.tr");
  assert.equal(baglantiKategori("Tapu klasörü", "https://drive.google.com/x"), "TAPU");
  assert.equal(baglantiKategori("", "https://youtu.be/abc"), "BROSUR");
  assert.equal(baglantiKategori("", "https://ornek.com/ruhsat-belgesi.pdf"), "RUHSAT");
  assert.equal(belgeSimge(BAGLANTI_TURU, "https://drive.google.com/x"), "🟢");
});

test("kova düzeltmesi: imzalama 400 verince (metinde 'bucket' olmasa da) kova açılır ve yeniden denenir", async () => {
  const cagri: string[] = []; let kova = false;
  const getir = (async (url: string, init: any) => {
    const yol = String(url).split("/storage/v1/")[1]; cagri.push(`${init.method} ${yol.split("/")[0]}`);
    if (yol === "bucket") { kova = true; return new Response("{}", { status: 200 }); }
    if (!kova) return new Response(JSON.stringify({ statusCode: "404", error: "not_found", message: "The resource was not found" }), { status: 400 });
    return new Response(JSON.stringify({ url: "/object/upload/sign/belge/a.pdf?token=t" }), { status: 200 });
  }) as any;
  const u = await belgeYuklemeBaglantisi("o/k/a.pdf", getir, { url: "https://p.supabase.co", anahtar: "x", kova: "belge" });
  assert.match(u, /token=t/);
  assert.deepEqual(cagri, ["POST object", "POST bucket", "POST object"]);
});

test("arayüz: + Bağlantı ekle formu; bağlantı satırı yeni sekmede açılır, Kopyala var, İndir yok; sayaç ayrı", async () => {
  const link: BelgeMeta = { id: "l1", ad: "Tapu klasörü", tur: BAGLANTI_TURU, boyut: 0, kategori: "TAPU", tarih: "2026-12-08T07:00:00.000Z", url: "https://drive.google.com/drive/folders/abc" };
  const dosya: BelgeMeta = { id: "b1", ad: "Broşür.pdf", tur: "application/pdf", boyut: 300000, kategori: "BROSUR", tarih: "2026-12-08T07:00:00.000Z" };
  const c = ctx();
  const e = await ac(React.createElement(Fotograflar, { k: { ...portfoy, belgeler: [dosya, link] } }), c);
  if (!e.q("#belgeler")) await e.tikla(e.q("#sekme-dosya"));
  assert.match(e.metin(), /1\/20 dosya · 1 bağlantı/);
  const a = e.q("a.belge-ad") as HTMLAnchorElement;
  assert.equal(a.getAttribute("href"), link.url); assert.equal(a.getAttribute("target"), "_blank"); assert.match(a.getAttribute("rel")!, /noopener/);
  assert.ok(e.q('[aria-label="Tapu klasörü bağlantısını kopyala"]'));
  assert.equal(e.q('[aria-label="Tapu klasörü indir"]'), null);
  assert.match(e.q(".belge-link .belge-alt")!.textContent!, /Google Drive/);
  assert.equal(e.q("#baglanti-form"), null);
  await e.tikla(e.q("#baglanti-ac"));
  assert.ok(e.q("#baglanti-form"));
  await e.kapat();
  const m = await baglantiEkle(portfoy.id, "dropbox.com/sh/klasor", "");
  assert.equal(m.tur, BAGLANTI_TURU); assert.equal(m.url, "https://dropbox.com/sh/klasor"); assert.equal(m.ad, "Dropbox bağlantısı");
  await assert.rejects(baglantiEkle(portfoy.id, "ftp://x.com/a"), /Geçerli bir bağlantı/);
});
