/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.50 — veritabanlı: kayit_belge tablosu ve /api/kayit/:id/belgeler rotası (Supabase Storage taklit edilir)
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

test("belgeler: depo kapalıyken 503; açıkken künye + yükleme bağlantısı → listele → kategori değiştir → sil; durum köprüsü taşır", async () => {
  const { GET, POST, PATCH, DELETE } = await import("../src/app/api/kayit/[id]/belgeler/route");
  const portfoy = await prisma.kayit.findFirstOrThrow({ where: { tip: "PORTFOY" } });
  const talep = await prisma.kayit.findFirstOrThrow({ where: { tip: "TALEP" } });
  const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
  const ekle = (id: string, g: Record<string, unknown> = { ad: "Tapu Kepez.pdf", tur: "application/pdf", boyut: 400_000 }) =>
    POST(new Request("http://x", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(g) }), ctx(id)).then(json);

  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const kapali = await ekle(portfoy.id);
  assert.equal(kapali.durum, 503); assert.equal(kapali.veri.hata, "DEPO_KAPALI");
  assert.equal(await prisma.kayitBelge.count({ where: { kayitId: portfoy.id } }), 0, "bağlantı alınamazsa satır yazılmaz");

  process.env.SUPABASE_URL = "https://proje.supabase.co"; process.env.SUPABASE_SERVICE_ROLE_KEY = "gizli";
  const asil = globalThis.fetch; const depo: string[] = []; let kovaVar = false;
  globalThis.fetch = (async (url: any, init: any) => {
    const u = String(url);
    if (!u.startsWith("https://proje.supabase.co/storage/v1/")) throw new Error("beklenmeyen çağrı " + u);
    const yol = u.split("/storage/v1/")[1];
    depo.push(`${init.method} ${yol}`);
    if (yol === "bucket") { kovaVar = true; assert.equal(JSON.parse(init.body).public, false, "kova herkese kapalı"); return new Response("{}", { status: 200 }); }
    if (yol.startsWith("object/upload/sign/")) {
      if (!kovaVar) return new Response(JSON.stringify({ message: "Bucket not found" }), { status: 404 });
      return new Response(JSON.stringify({ url: `/object/upload/sign/${yol.slice("object/upload/sign/".length)}?token=y` }), { status: 200 });
    }
    if (yol.startsWith("object/sign/")) return new Response(JSON.stringify(JSON.parse(init.body).paths.map((p: string) => ({ path: p, signedURL: `/object/sign/belge/${p}?token=t` }))), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as any;
  try {
    assert.equal((await ekle(talep.id)).durum, 422, "talebe dosya eklenmez");
    assert.equal((await ekle(portfoy.id, { ad: "kur.exe", tur: "application/x-msdownload", boyut: 5000 })).durum, 422);
    assert.match((await ekle(portfoy.id, { ad: "buyuk.pdf", tur: "application/pdf", boyut: 30 * 1048576 })).veri.mesaj, /20 MB/);

    const a = await ekle(portfoy.id);
    assert.equal(a.durum, 201);
    assert.ok(depo.includes("POST bucket"), "ilk yüklemede 'belge' kovası kendiliğinden açılır");
    assert.equal(a.veri.kategori, "TAPU", "addan tahmin");
    assert.equal(a.veri.tur, "application/pdf");
    assert.match(a.veri.yukle, new RegExp(`^https://proje\\.supabase\\.co/storage/v1/object/upload/sign/belge/${VARSAYILAN_OFIS_ID}/${portfoy.id}/${a.veri.id}\\.pdf`));
    assert.equal(a.veri.depoYolu, undefined, "depo yolu istemciye verilmez");
    const b = await ekle(portfoy.id, { ad: "Broşür.docx", tur: "", boyut: 90_000, kategori: "BROSUR" });
    assert.equal(b.durum, 201); assert.equal(b.veri.tur, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "boş tür uzantıdan");

    const liste = await json(await GET(new Request("http://x"), ctx(portfoy.id)));
    assert.deepEqual(liste.veri.map((x: any) => x.ad), ["Tapu Kepez.pdf", "Broşür.docx"]);
    assert.match(liste.veri[0].url, /\/object\/sign\/belge\//);
    assert.match(liste.veri[0].indir, /&download=Tapu%20Kepez\.pdf$/);

    const deg = await json(await PATCH(new Request("http://x", { method: "PATCH", body: JSON.stringify({ belgeId: a.veri.id, kategori: "RUHSAT" }) }), ctx(portfoy.id)));
    assert.equal(deg.durum, 200); assert.equal(deg.veri.kategori, "RUHSAT");
    assert.equal((await json(await PATCH(new Request("http://x", { method: "PATCH", body: JSON.stringify({ belgeId: a.veri.id, kategori: "YOK" }) }), ctx(portfoy.id)))).durum, 422);

    // durum köprüsü künyeyi taşır (sayfa yenilenince sekmede görünür)
    const { GET: DURUM } = await import("../src/app/api/durum/route");
    const d = await json(await DURUM(new Request("http://x/api/durum")));
    const k = d.veri.kayitlar.find((x: any) => x.id === portfoy.id);
    assert.deepEqual(k.belgeler.map((x: any) => [x.ad, x.kategori]), [["Tapu Kepez.pdf", "RUHSAT"], ["Broşür.docx", "BROSUR"]]);

    const sil = await json(await DELETE(new Request(`http://x/?belgeId=${b.veri.id}`, { method: "DELETE" }), ctx(portfoy.id)));
    assert.equal(sil.veri.silindi, true);
    assert.ok(depo.includes("DELETE object/belge"));
    assert.equal(await prisma.kayitBelge.count({ where: { kayitId: portfoy.id } }), 1);
    assert.equal((await json(await DELETE(new Request(`http://x/?belgeId=${b.veri.id}`, { method: "DELETE" }), ctx(portfoy.id)))).durum, 404);
  } finally {
    globalThis.fetch = asil;
    await prisma.kayitBelge.deleteMany({ where: { kayitId: portfoy.id } });
  }
});
