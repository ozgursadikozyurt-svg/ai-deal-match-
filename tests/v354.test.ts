/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.54 — kartta eşleşme sayısı + "Eşleşme yok" süzgeci · sesle doldur · otomatik taslak · yetki belgesi uyarısı · Google yorumu hatırlatması
 */
import { test as nodeTest } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { SURUM } from "../src/lib/surum";
import { sesEkle, sesHataMesaji, tanimaSinifi, SesDugmesi } from "../demo/ses";
import { formTaslakAnahtari, metinTaslakAnahtari, taslakOku, taslakYaz, taslakSil, taslakZamani, iz, TASLAK_OMUR_GUN } from "../demo/taslak";
import { yetkiKalanGun, yetkiUyarilari, yetkiYazisi, yetkiUyarisiGerekli, yorumBekleyenler, gunFarkiYerel, YETKI_UYARI_GUN } from "../src/lib/domain/hatirlatma";
import { eslesmeSayilariHesapla } from "../demo/ortak";
import { EslesmeSayiPill, YetkiUyarilari, YorumHatirlatma } from "../demo/hatirlatma";
import { KayitFormu } from "../demo/form";
import { AkilliKutu } from "../demo/ai-kutusu";
import { ornekVeriyiKur, bosBaglanti, bosGoogleBaglanti, DEMO_SAHIPLIK, type DepoDurumu } from "../demo/depo";
import { sahiplikNormalize } from "../src/lib/domain/sahiplik";
import { TTL_VARSAYILAN } from "../src/lib/domain/gecerlilik";
import { kaliciHepsiniSil } from "../demo/kalici";
import type { Ctx } from "../demo/ortak";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID } from "../src/lib/kiracilik";
import { ac } from "./yardimci-arayuz";
SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });

// bellek-içi localStorage (her testte temiz)
const bellek = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (a: string) => bellek.get(a) ?? null, setItem: (a: string, v: string) => void bellek.set(a, String(v)), removeItem: (a: string) => void bellek.delete(a), clear: () => bellek.clear() };
const test = (ad: string, f: () => unknown | Promise<unknown>) => nodeTest(ad, async () => { kaliciHepsiniSil(); bellek.clear(); await f(); });

const ornek = ornekVeriyiKur();
const durum = (kayitlar = ornek.kayitlar): DepoDurumu => ({ veriSurumu: "t", kayitlar, eslesmeNotlari: {}, testler: {}, geriBildirim: "", ayarlar: { ttl: TTL_VARSAYILAN, sahiplik: sahiplikNormalize(DEMO_SAHIPLIK) }, ogrenilen: [], adaylar: [], aktifIceAktarma: null, iceAktarmaGecmisi: [], kisiler: ornek.kisiler, islenmisMesajlar: [], dosyaIzleri: {}, baglantilar: { google: bosGoogleBaglanti(), notion: bosBaglanti() }, senkronGecmisi: [], cakismalar: [] } as any);
const ctx = (d0: DepoDurumu) => { const c: any = { d: d0, kaydedilen: [] as any[], guncelle: (f: any) => { c.d = f(c.d); }, kayitKaydet: (k: any) => { c.kaydedilen.push(k); c.d = { ...c.d, kayitlar: [k, ...c.d.kayitlar.filter((x: any) => x.id !== k.id)] }; }, bildir: (m: string) => c.mesajlar.push(m), mesajlar: [] as string[], ornekHatalari: [], git: () => {}, geri: () => {}, degistir: () => {}, geriVar: false, sample: null }; return c as Ctx & { kaydedilen: any[]; mesajlar: string[] }; };
const gunSonra = (n: number) => { const t = new Date(); t.setDate(t.getDate() + n); t.setHours(12, 0, 0, 0); return t; };

test("sürüm 3.54+", () => assert.ok(SURUM.startsWith("3.54")));

// ───────── 1. Eşleşme sayısı ─────────
test("eşleşme sayısı: Uygun değil ve koparılanlar sayılmaz; aynı karşı kayıt bir kez; iki yön", () => {
  const e = (t: string, p: string, uygunluk: string) => ({ t: { id: t }, p: { id: p }, s: { uygunluk } }) as any;
  const m = eslesmeSayilariHesapla([e("t1", "p1", "SUNULABILIR"), e("t1", "p2", "KOSULLU"), e("t1", "p3", "UYGUN_DEGIL"), e("t2", "p1", "SUNULABILIR"), e("t1", "p1", "KOSULLU"), e("t3", "p4", "SUNULABILIR")], { "t3~p4": { durum: "REDDEDILDI" } });
  assert.equal(m.get("t1"), 2); assert.equal(m.get("p1"), 2); assert.equal(m.get("p2"), 1);
  assert.equal(m.get("p3"), undefined); assert.equal(m.get("t3"), undefined); assert.equal(m.get("p4"), undefined);
});
test("kart rozeti: sayı varsa '🔗 n uygun portföy/talep', yoksa 'Eşleşme yok'", async () => {
  const e = await ac(React.createElement("div", null, React.createElement(EslesmeSayiPill, { tip: "TALEP", sayi: 3 }), React.createElement(EslesmeSayiPill, { tip: "PORTFOY", sayi: 4 }), React.createElement(EslesmeSayiPill, { tip: "PORTFOY", sayi: 0 })));
  assert.match(e.metin(), /🔗 3 uygun portföy/); assert.match(e.metin(), /🔗 4 uygun talep/); assert.match(e.metin(), /⚠ Eşleşme yok/);
  await e.kapat();
});
test("liste: aktif kartlarda eşleşme rozeti ve 'Eşleşme yok' süzgeci kaynak kodda bağlı", async () => {
  const fs = await import("node:fs");
  const app = fs.readFileSync("demo/app.tsx", "utf8");
  assert.match(app, /<EslesmeSayiPill tip=\{v\.tip\} sayi=\{esSayi\} \/>/);
  assert.match(app, /⚠ Eşleşme yok \(\{yokSayisi\}\)/);
  assert.match(app, /🔗 Eşleşmesi olan/);
});

// ───────── 2. Sesle doldur ─────────
test("sesle doldur: metnin sonuna boşlukla eklenir, boş söz bir şey değiştirmez; hata mesajları Türkçe", () => {
  assert.equal(sesEkle("", "  Lara 3+1  "), "Lara 3+1");
  assert.equal(sesEkle("Satılık daire", "8 milyona kadar"), "Satılık daire 8 milyona kadar");
  assert.equal(sesEkle("Satılık daire\n", "acil"), "Satılık daire\nacil");
  assert.equal(sesEkle("x", "   "), "x");
  assert.match(sesHataMesaji("not-allowed", ""), /Mikrofon izni/);
  assert.match(sesHataMesaji("not-allowed", "Mozilla/5.0 (Linux; Android 14)"), /Uygulamalar › Chrome › İzinler › Mikrofon/);
  assert.match(sesHataMesaji("service-not-allowed", "Android"), /Google › İzinler › Mikrofon/);
  assert.match(sesHataMesaji("no-speech"), /Ses duyulmadı/);
});
test("sesle doldur: destek yoksa düğme hiç çizilmez; varsa basınca tr-TR dinler, kesinleşen cümle eklenir", async () => {
  const e0 = await ac(React.createElement(SesDugmesi, { ekle: () => {} }));
  assert.equal(e0.qa(".ses-dugme").length, 0, "JSDOM'da konuşma tanıma yok → düğme yok");
  await e0.kapat();
  let son: any = null; const eklenen: string[] = [];
  class Sahte { lang = ""; continuous = false; interimResults = false; onresult: any = null; onerror: any = null; onend: any = null; start() { son = this; } stop() { this.onend?.(); } abort() {} }
  const e = await ac(React.createElement("div", { id: "s" }));
  (e.dom.window as any).webkitSpeechRecognition = Sahte;
  assert.ok(tanimaSinifi());
  await e.act(async () => e.kok.render(React.createElement(SesDugmesi, { ekle: (m: string) => eklenen.push(m), etiket: "Sesle doldur" })));
  const d = e.q(".ses-dugme")!;
  assert.ok(d, "düğme göründü");
  await e.tikla(d);
  assert.equal(son.lang, "tr-TR"); assert.match(e.metin(), /Dinliyor/);
  await e.act(async () => son.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "lara üç artı bir" }], { isFinal: true })] }));
  assert.deepEqual(eklenen, ["lara üç artı bir"]);
  await e.tikla(e.q(".ses-dugme"));
  assert.ok(!/Dinliyor/.test(e.metin()), "ikinci basış durdurur");
  delete (e.dom.window as any).webkitSpeechRecognition;
  await e.kapat();
});
test("sesle doldur: Anahtar AI kutusunda ve formun Açıklama alanında bağlı", async () => {
  const fs = await import("node:fs");
  assert.match(fs.readFileSync("demo/ai-kutusu.tsx", "utf8"), /<SesDugmesi kucuk etiket="Sesle yaz"/);
  assert.match(fs.readFileSync("demo/form.tsx", "utf8"), /<SesDugmesi kucuk etiket="Açıklamayı sesle yaz"/);
});

// ───────── 3. Otomatik taslak ─────────
test("taslak: yaz / oku / sil; 7 günden eskisi okunmaz ve silinir; anahtarlar ayrık", () => {
  const a = formTaslakAnahtari("PORTFOY");
  assert.equal(a, "anahtar-crm-taslak:form:PORTFOY:yeni");
  assert.notEqual(formTaslakAnahtari("PORTFOY", "x1"), a); assert.notEqual(metinTaslakAnahtari("ana"), a);
  taslakYaz(a, { baslik: "Depo" }, "iz1");
  assert.deepEqual(taslakOku<any>(a)!.veri, { baslik: "Depo" }); assert.equal(taslakOku(a)!.taban, "iz1");
  const eski = new Date(Date.now() + (TASLAK_OMUR_GUN + 1) * 86_400_000);
  assert.equal(taslakOku(a, eski), null); assert.equal(bellek.has(a), false, "eski taslak silindi");
  taslakYaz(a, 1); taslakSil(a); assert.equal(taslakOku(a), null);
  assert.equal(iz({ a: 1 }), iz({ a: 1 })); assert.notEqual(iz({ a: 1 }), iz({ a: 2 }));
  assert.match(taslakZamani(new Date().toISOString()), /^bugün \d\d:\d\d$/);
});
test("form taslağı: yeni portföy formunda taslak varsa 'Geri yükle' ile alanlar gelir; kaydedince taslak silinir", async () => {
  const anahtar = formTaslakAnahtari("PORTFOY");
  taslakYaz(anahtar, { tip: "PORTFOY", mulkTipi: "DEPO_ANTREPO", islemTipi: "KIRALIK", baslik: "Taslaktaki depo", aciklama: "Tır girişi var", fiyat: 90000, lokasyonlar: [], ozellik: {} });
  const c = ctx(durum());
  const e = await ac(React.createElement(KayitFormu, { tip: "PORTFOY" }), c);
  assert.match(e.metin(), /Kaydedilmemiş taslağınız var/);
  await e.tikla(e.dugme("Geri yükle"));
  assert.ok(!/Kaydedilmemiş taslağınız var/.test(e.metin()));
  assert.equal((e.q("#f-aciklama") as HTMLTextAreaElement).value, "Tır girişi var");
  await e.tikla(e.dugme(/^Kaydet/));
  assert.equal(c.kaydedilen.length, 1, "kaydedildi");
  await e.kapat();
  assert.equal(taslakOku(anahtar), null, "kaydedilen formun taslağı silindi");
});
test("form taslağı: 'Sil' taslağı atar; içe aktarmadan gelen (taslak verili) formda taslak önerilmez", async () => {
  const anahtar = formTaslakAnahtari("TALEP");
  taslakYaz(anahtar, { tip: "TALEP", aciklama: "eski" });
  const e = await ac(React.createElement(KayitFormu, { tip: "TALEP" }), ctx(durum()));
  await e.tikla(e.dugme("Sil"));
  assert.equal(taslakOku(anahtar), null);
  await e.kapat();
  taslakYaz(anahtar, { tip: "TALEP", aciklama: "eski" });
  const e2 = await ac(React.createElement(KayitFormu, { tip: "TALEP", taslak: { tip: "TALEP" } as any }), ctx(durum()));
  assert.ok(!/Kaydedilmemiş taslağınız var/.test(e2.metin()));
  await e2.kapat();
});
test("form taslağı: düzenlenen kayıt o arada değiştiyse eski taslak önerilmez", async () => {
  const k = ornek.kayitlar.find((x) => x.veri.tip === "PORTFOY")!;
  const anahtar = formTaslakAnahtari("PORTFOY", k.id);
  taslakYaz(anahtar, { ...k.veri, aciklama: "taslak" }, "baska-iz");
  const e = await ac(React.createElement(KayitFormu, { tip: "PORTFOY", id: k.id }), ctx(durum()));
  assert.ok(!/Kaydedilmemiş taslağınız var/.test(e.metin()));
  assert.equal(taslakOku(anahtar), null);
  await e.kapat();
  taslakYaz(anahtar, { ...k.veri, aciklama: "taslak" }, iz(k.veri));
  const e2 = await ac(React.createElement(KayitFormu, { tip: "PORTFOY", id: k.id }), ctx(durum()));
  assert.match(e2.metin(), /Kaydedilmemiş taslağınız var/);
  await e2.kapat();
});
test("Anahtar AI kutusu: saklanan metin açılışta kutuya gelir", async () => {
  taslakYaz(metinTaslakAnahtari("ana"), "Kepez 500 m2 depo kiralık");
  const e = await ac(React.createElement(AkilliKutu, {}), ctx(durum()));
  assert.equal((e.q("#ai-metin") as HTMLTextAreaElement).value, "Kepez 500 m2 depo kiralık");
  await e.kapat();
});

// ───────── 16. Yetki belgesi uyarısı ─────────
test("yetki: kalan gün, yazı ve eşik (15 gün önce → 30 gün sonrasına kadar)", () => {
  assert.equal(yetkiKalanGun({ yetkiBitis: gunSonra(10).toISOString() }), 10);
  assert.equal(yetkiKalanGun({ yetkiBitis: null }), null);
  assert.equal(yetkiYazisi(12), "Yetki 12 gün"); assert.equal(yetkiYazisi(0), "Yetki bugün bitiyor"); assert.equal(yetkiYazisi(1), "Yetki yarın bitiyor"); assert.equal(yetkiYazisi(-3), "Yetki 3 gün önce bitti");
  assert.ok(yetkiUyarisiGerekli(YETKI_UYARI_GUN)); assert.ok(!yetkiUyarisiGerekli(YETKI_UYARI_GUN + 1)); assert.ok(yetkiUyarisiGerekli(-30)); assert.ok(!yetkiUyarisiGerekli(-31)); assert.ok(!yetkiUyarisiGerekli(null));
  assert.equal(gunFarkiYerel(new Date(2026, 11, 31, 23, 59), new Date(2026, 11, 31, 0, 1)), 0);
});
test("yetki: yalnızca aktif portföyler, en acil önce; 'Tamam' denen bitiş tarihi gizlenir, yeni tarih yeniden uyarır", () => {
  const p = (id: string, gun: number | null, durum = "ACTIVE", tip = "PORTFOY") => ({ id, veri: { tip, durum, yetkiBitis: gun == null ? null : gunSonra(gun).toISOString() } });
  const l = yetkiUyarilari([p("a", 12), p("b", -2), p("c", 40), p("d", 5, "PASSIVE"), p("e", 3, "ACTIVE", "TALEP"), p("f", null)]);
  assert.deepEqual(l.map((x) => x.id), ["b", "a"]);
  const kapali = new Set([`a@${l.find((x) => x.id === "a")!.bitis}`]);
  assert.deepEqual(yetkiUyarilari([p("a", 12)], new Date(), kapali), []);
  assert.equal(yetkiUyarilari([p("a", 11)], new Date(), kapali).length, 1, "bitiş tarihi değişince yeniden uyarır");
});
test("yetki: Ana Sayfa kartı listeler, Tamam'a basınca kalkar (bu cihazda hatırlanır)", async () => {
  const k = ornek.kayitlar.find((x) => x.veri.tip === "PORTFOY" && x.veri.durum === "ACTIVE")!;
  const y = { ...k, veri: { ...k.veri, yetkili: true, yetkiBitis: gunSonra(7) } } as any;
  const c = ctx(durum([y, ...ornek.kayitlar.filter((x) => x.id !== k.id)]));
  const e = await ac(React.createElement(YetkiUyarilari), c);
  assert.match(e.metin(), /Yetki belgesi \(1\)/); assert.match(e.metin(), /Yetki 7 gün/);
  await e.tikla(e.dugme("Tamam"));
  assert.equal(e.metin(), "");
  await e.kapat();
  const e2 = await ac(React.createElement(YetkiUyarilari), c);
  assert.equal(e2.metin(), "", "kapatılan uyarı yeniden açılışta da gizli");
  await e2.kapat();
});

// ───────── 18. Google yorumu hatırlatması ─────────
test("yorum: son 30 günün işlemleri, en yeni önce; geleceğe tarihli ve kapatılanlar yok", () => {
  const g = (n: number) => gunSonra(-n).toISOString().slice(0, 10);
  const l = yorumBekleyenler([{ id: "a", tarih: g(3) }, { id: "b", tarih: g(31) }, { id: "c", tarih: g(0) }, { id: "d", tarih: g(-2) }, { id: "e", tarih: g(10) }], new Date(), new Set(["e"]));
  assert.deepEqual(l.map((x) => x.id), ["c", "a"]);
});
test("yorum: kart müşteriyi gösterir; 'İstedim ✓' ile işlem listeden düşer; görev açılmaz", async () => {
  const bugun = new Date().toISOString().slice(0, 10);
  const islemler = [{ id: "i1", tarih: bugun, baslik: "Kepez depo kiralama", taraflar: [{ rol: "ALICI_KIRACI", ad: "Selim Kaya", telefon: "+905329876543" }] }, { id: "i2", tarih: bugun, baslik: "Lara dükkan satış", taraflar: [] }];
  const e = await ac(React.createElement(YorumHatirlatma, { islemler }));
  assert.match(e.metin(), /Google yorumu/); assert.match(e.metin(), /Selim Kaya/); assert.match(e.metin(), /Lara dükkan satış/);
  await e.tikla(e.dugme("İstedim"));
  assert.ok(!/Kepez depo kiralama/.test(e.metin()) || !/Lara dükkan satış/.test(e.metin()), "bir işlem düştü");
  await e.tikla(e.dugme("Gerek yok"));
  assert.equal(e.metin(), "", "hepsi kapanınca kart kalkar");
  await e.kapat();
  const fs = await import("node:fs");
  const src = fs.readFileSync("demo/hatirlatma.tsx", "utf8");
  assert.ok(!/gorevEkle|gorevler/.test(src), "hatırlatmalar görev oluşturmaz");
});
test("form taslağı: forma yazılınca (ekrandan hemen çıkılsa da) taslak bu cihaza yazılır", async () => {
  const anahtar = formTaslakAnahtari("PORTFOY");
  const e = await ac(React.createElement(KayitFormu, { tip: "PORTFOY" }), ctx(durum()));
  const alan = e.q("#f-ilan-no")!;
  await e.tus(alan, "1"); // forma dokunuldu (ilk hâl alınır)
  await e.yaz(alan, "1346793126");
  await e.kapat();
  assert.equal(taslakOku<any>(anahtar)?.veri?.portalIlanNo, "1346793126");
});

test("v3.54.1 — sunucu başlığı mikrofonu kendi sayfalarımıza açar (microphone=() sesle doldurmayı her yerde kapatıyordu)", async () => {
  const fs = await import("node:fs");
  const h = fs.readFileSync("public/_headers", "utf8");
  assert.match(h, /Permissions-Policy:[^\n]*microphone=\(self\)/);
  assert.ok(!/microphone=\(\)/.test(h));
});
