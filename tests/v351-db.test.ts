/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.51 — veritabanlı: /api/kayit/:id/belgeler bağlantı ekleme / listeleme / silme (depoya dokunmaz), durum köprüsü url taşır
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID, istemciyiSarmala } from "../src/lib/kiracilik";
SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });
const prisma = istemciyiSarmala(new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 1 }) }));
(globalThis as any).prisma = prisma;
const json = async (r: Response) => ({ durum: r.status, veri: (await r.json()) as any });

test("bağlantı: depo kapalıyken de eklenir; listelenir; durumda url; silmede depoya istek gitmez", async () => {
  const { GET, POST, DELETE } = await import("../src/app/api/kayit/[id]/belgeler/route");
  const portfoy = await prisma.kayit.findFirstOrThrow({ where: { tip: "PORTFOY" } });
  const ctx = { params: Promise.resolve({ id: portfoy.id }) };
  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const asil = globalThis.fetch; let depoCagrisi = 0;
  globalThis.fetch = (async () => { depoCagrisi++; throw new Error("depoya gidilmemeli"); }) as any;
  try {
    const ekle = (g: object) => POST(new Request("http://x", { method: "POST", body: JSON.stringify(g) }), ctx).then(json);
    assert.equal((await ekle({ baglanti: "javascript:alert(1)" })).durum, 422);
    const a = await ekle({ baglanti: "drive.google.com/drive/folders/abc", ad: "Tapu klasörü" });
    assert.equal(a.durum, 201); assert.equal(a.veri.kategori, "TAPU"); assert.equal(a.veri.url, "https://drive.google.com/drive/folders/abc"); assert.equal(a.veri.tur, "text/x-baglanti");
    const b = await ekle({ baglanti: "https://we.tl/t-xyz" });
    assert.equal(b.veri.ad, "WeTransfer bağlantısı");
    const liste = await json(await GET(new Request("http://x"), ctx));
    assert.equal(liste.durum, 200, "yalnızca bağlantı varken depo imzası istenmez");
    assert.deepEqual(liste.veri.map((x: any) => x.url), ["https://drive.google.com/drive/folders/abc", "https://we.tl/t-xyz"]);
    const { GET: DURUM } = await import("../src/app/api/durum/route");
    const d = await json(await DURUM(new Request("http://x/api/durum")));
    assert.equal(d.veri.kayitlar.find((x: any) => x.id === portfoy.id).belgeler[0].url, "https://drive.google.com/drive/folders/abc");
    assert.equal((await json(await DELETE(new Request(`http://x/?belgeId=${a.veri.id}`, { method: "DELETE" }), ctx))).veri.silindi, true);
    assert.equal(depoCagrisi, 0);
  } finally {
    globalThis.fetch = asil;
    await prisma.kayitBelge.deleteMany({ where: { kayitId: portfoy.id } });
  }
});
