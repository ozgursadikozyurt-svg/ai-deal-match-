/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.52 — yapay zekâ 503 "high demand": sunucuda yeniden deneme + yedek model; içe aktarmada paket başına yeniden deneme
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { SURUM } from "../src/lib/surum";
import { aiJsonIsteDayanikli, AiHatasi, GEMINI_YEDEK_MODELLER } from "../src/lib/ai/saglayici";
import { geciciAiHatasi, yenidenDene } from "../demo/ice-aktarma";

const ayar = { saglayici: "GEMINI", model: "gemini-3.5-flash-lite", tabanUrl: "https://generativelanguage.googleapis.com/v1beta/openai", esik: 80, otomatik: true } as any;
const yanit = (status: number, govde: unknown) => ({ ok: status < 400, status, text: async () => (typeof govde === "string" ? govde : JSON.stringify(govde)) });
const basari = (icerik: object) => yanit(200, { choices: [{ message: { content: JSON.stringify(icerik) } }] });
const yogun = () => yanit(503, [{ error: { code: 503, message: "This model is currently experiencing high demand.", status: "UNAVAILABLE" } }]);
const hizli = async () => {};

test("sürüm 3.52+", () => assert.ok(parseFloat(SURUM) >= 3.52));

test("503'te aynı model bir kez daha denenir; ikincide gelirse yedeğe geçilmez", async () => {
  const modeller: string[] = [];
  let n = 0;
  const getir = (async (_u: string, i: any) => { modeller.push(JSON.parse(i.body).model); return ++n === 1 ? yogun() : basari({ ok: 1 }); }) as any;
  const r = await aiJsonIsteDayanikli(ayar, "k", "istem", { getir, bekle: hizli });
  assert.deepEqual(r.sonuc, { ok: 1 }); assert.equal(r.sonModel, "gemini-3.5-flash-lite"); assert.equal(r.deneme, 2);
  assert.deepEqual(modeller, ["gemini-3.5-flash-lite", "gemini-3.5-flash-lite"]);
});

test("asıl model yoğun kalırsa yedek modele geçer; hesapta olmayan yedek (404) atlanır", async () => {
  const modeller: string[] = [];
  const getir = (async (_u: string, i: any) => {
    const m = JSON.parse(i.body).model; modeller.push(m);
    if (m === "gemini-3.5-flash-lite") return yogun();
    if (m === "gemini-3.5-flash") return yanit(404, { error: { message: "models/gemini-3.5-flash is not found" } });
    return basari({ kayitlar: [] });
  }) as any;
  const r = await aiJsonIsteDayanikli(ayar, "k", "istem", { getir, bekle: hizli });
  assert.equal(r.sonModel, "gemini-2.5-flash-lite");
  assert.deepEqual(modeller, ["gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash-lite"]);
});

test("hepsi yoğunsa anlaşılır hata; yetki hatası (401) hiç yeniden denenmez", async () => {
  let n = 0;
  await assert.rejects(aiJsonIsteDayanikli(ayar, "k", "i", { getir: (async () => { n++; return yogun(); }) as any, bekle: hizli }),
    (e: any) => e instanceof AiHatasi && /şu an yoğun \(\d+ deneme, yedek modeller dahil\)/.test(e.message));
  assert.equal(n, 2 + GEMINI_YEDEK_MODELLER.length);
  let m = 0;
  await assert.rejects(aiJsonIsteDayanikli(ayar, "k", "i", { getir: (async () => { m++; return yanit(401, "bad key"); }) as any, bekle: hizli }), (e: any) => e.kod === "YETKI");
  assert.equal(m, 1);
});

test("Gemini dışı sağlayıcıda yedek model yok, yalnızca bir kez daha denenir", async () => {
  let n = 0;
  await assert.rejects(aiJsonIsteDayanikli({ ...ayar, saglayici: "GROQ", tabanUrl: "https://api.groq.com/openai/v1", model: "llama" }, "k", "i", { getir: (async () => { n++; return yogun(); }) as any, bekle: hizli }));
  assert.equal(n, 2);
});

test("içe aktarma: geçici hata ayırt edilir; paket bekleyip yeniden denenir, kalıcı hata hemen düşer", async () => {
  assert.ok(geciciAiHatasi({ code: "SAGLAYICI", message: "Sağlayıcı 503 döndürdü" }));
  assert.ok(geciciAiHatasi({ message: "This model is currently experiencing high demand" }));
  assert.ok(!geciciAiHatasi({ code: "YETKI", message: "Sağlayıcı 401 döndürdü" }));
  assert.ok(!geciciAiHatasi({ code: "not_granted" }));
  let n = 0; const haber: number[] = [];
  const s = await yenidenDene(async () => { if (++n < 3) throw { code: "SAGLAYICI", message: "503" }; return "tamam"; }, undefined, (sn) => haber.push(sn), [15, 40], hizli);
  assert.equal(s, "tamam"); assert.deepEqual(haber, [15, 40]);
  let k = 0;
  await assert.rejects(yenidenDene(async () => { k++; throw { code: "YETKI", message: "401" }; }, undefined, undefined, [15, 40], hizli));
  assert.equal(k, 1);
});
