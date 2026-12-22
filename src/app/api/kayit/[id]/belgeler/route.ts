// Anahtar CRM v3.54.1 · 22 Aralık 2026
// Portföy dosyaları (PDF, broşür, tapu, ruhsat, plan…; en fazla 20 dosya, dosya başına 20 MB).
// Dosya Supabase Storage'da özel "belge" kovasında durur; veritabanında yalnızca künye + yol (kayit_belge).
// Dosyanın baytları sunucudan GEÇMEZ: tarayıcı tek kullanımlık bağlantıyla doğrudan depoya yükler (ücretsiz plan işlemci sınırı).
// GET    /api/kayit/:id/belgeler                       → [{ id, ad, tur, boyut, kategori, tarih, url, indir }]  (1 saat geçerli bağlantılar)
// POST   /api/kayit/:id/belgeler  { ad, tur, boyut, kategori? } → künye + yükleme bağlantısı { yukle, apikey }
// POST   /api/kayit/:id/belgeler  { baglanti, ad?, kategori? }   → v3.51: bağlantı (Drive, Dropbox, WeTransfer…) — depoya yükleme yok
// PATCH  /api/kayit/:id/belgeler  { belgeId, kategori?, ad? }   → kategori / ad değiştir
// DELETE /api/kayit/:id/belgeler?belgeId=…              → dosyayı siler (depodan da)
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hata, ok } from "@/lib/http/yanit";
import { BAGLANTI_SINIR, BAGLANTI_TURU, BELGE_KATEGORILERI, BELGE_SINIR, baglantiDuzelt, baglantiKategori, baglantiVarsayilanAdi, belgeAdi, belgeDenetle, belgeTuru, belgeYolu, kategoriTahmin } from "@/lib/domain/belge";
import { ofisBaglami } from "@/lib/kiracilik";
import { belgePlanDenetle } from "@/lib/services/plan";
import { belgeBaglantilar, belgeSil, belgeYuklemeBaglantisi, DepoHatasi } from "@/lib/depolama/supabase";

type Ctx = { params: Promise<{ id: string }> };
const depoHatasi = (e: unknown) => (e instanceof DepoHatasi ? ok({ hata: e.kod === "AYAR_YOK" ? "DEPO_KAPALI" : "DEPO", mesaj: e.message }, e.kod === "AYAR_YOK" ? 503 : 502) : hata(e));
type Satir = { id: string; ad: string; icerikTuru: string; boyut: number; kategori: string; depoYolu: string; createdAt: Date };
const link = (b: Satir) => b.icerikTuru === BAGLANTI_TURU;
const kunye = (b: Satir) => ({ id: b.id, ad: b.ad, tur: b.icerikTuru, boyut: b.boyut, kategori: b.kategori, tarih: b.createdAt.toISOString(), ...(link(b) ? { url: b.depoYolu } : {}) });

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const belgeler = await prisma.kayitBelge.findMany({ where: { kayitId: (await params).id }, orderBy: { createdAt: "asc" } });
    const dosyalar = belgeler.filter((b) => !link(b));
    const url = dosyalar.length ? await belgeBaglantilar(dosyalar.map((b) => b.depoYolu)) : {};
    // "indir" bağlantısı tarayıcıya dosyayı asıl adıyla indirtir; "url" PDF'i tarayıcıda açar. Bağlantıda url = adresin kendisi.
    return ok(belgeler.map((b) => link(b) ? { ...kunye(b), url: b.depoYolu, indir: null } : ({ ...kunye(b), url: url[b.depoYolu] ?? null, indir: url[b.depoYolu] ? `${url[b.depoYolu]}&download=${encodeURIComponent(b.ad)}` : null })));
  } catch (e) { return depoHatasi(e); }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const kayitId = (await params).id;
    const kayit = await prisma.kayit.findUnique({ where: { id: kayitId }, select: { tip: true } });
    if (!kayit) return ok({ hata: "BULUNAMADI" }, 404);
    if (kayit.tip !== "PORTFOY") return ok({ hata: "DOGRULAMA", mesaj: "Dosya yalnızca portföye eklenir" }, 422);
    const govde = await req.json();
    // v3.51 — bağlantı: plan sınırı yok (depo kullanmaz), yalnızca adet sınırı
    if (govde && typeof govde === "object" && "baglanti" in govde) {
      const g = z.object({ baglanti: z.string().min(1).max(2000), ad: z.string().max(300).optional().nullable(), kategori: z.enum(BELGE_KATEGORILERI).optional() }).parse(govde);
      const adres = baglantiDuzelt(g.baglanti);
      if (!adres) return ok({ hata: "DOGRULAMA", mesaj: "Geçerli bir bağlantı yapıştırın (https://… ile başlayan)" }, 422);
      const n = await prisma.kayitBelge.count({ where: { kayitId, icerikTuru: BAGLANTI_TURU } });
      if (n >= BAGLANTI_SINIR) return ok({ hata: "DOGRULAMA", mesaj: `Bir portföye en fazla ${BAGLANTI_SINIR} bağlantı eklenebilir` }, 422);
      const ad = belgeAdi(g.ad?.trim() || baglantiVarsayilanAdi(adres));
      const b = await prisma.kayitBelge.create({ data: { id: "b" + crypto.randomUUID().replace(/-/g, "").slice(0, 24), kayitId, ad, kategori: g.kategori ?? baglantiKategori(g.ad ?? "", adres), depoYolu: adres, icerikTuru: BAGLANTI_TURU, boyut: 0 } });
      return ok(kunye(b), 201);
    }
    await belgePlanDenetle(prisma);
    const dosyaSayisi = await prisma.kayitBelge.count({ where: { kayitId, NOT: { icerikTuru: BAGLANTI_TURU } } });
    const k = z.object({ ad: z.string().min(1).max(300), tur: z.string().max(120).optional().nullable(), boyut: z.number().int().min(0), kategori: z.enum(BELGE_KATEGORILERI).optional() }).parse(govde);
    const ad = belgeAdi(k.ad), tur = belgeTuru(ad, k.tur);
    const sorun = belgeDenetle({ ad, tur, boyut: k.boyut }, dosyaSayisi);
    if (sorun) return ok({ hata: "DOGRULAMA", mesaj: sorun }, 422);
    const id = "b" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    const depoYolu = belgeYolu(ofisBaglami().ofisId, kayitId, id, ad, tur!);
    const yukle = await belgeYuklemeBaglantisi(depoYolu);
    const b = await prisma.kayitBelge.create({ data: { id, kayitId, ad, kategori: k.kategori ?? kategoriTahmin(ad), depoYolu, icerikTuru: tur!, boyut: k.boyut } });
    return ok({ ...kunye(b), yukle, apikey: process.env.SUPABASE_ANON_KEY ?? null, kalan: BELGE_SINIR - dosyaSayisi - 1 }, 201);
  } catch (e) { return depoHatasi(e); }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const kayitId = (await params).id;
    const g = z.object({ belgeId: z.string().min(1).max(40), kategori: z.enum(BELGE_KATEGORILERI).optional(), ad: z.string().min(1).max(300).optional() }).parse(await req.json());
    const b = await prisma.kayitBelge.findFirst({ where: { id: g.belgeId, kayitId } });
    if (!b) return ok({ hata: "BULUNAMADI" }, 404);
    const yeni = await prisma.kayitBelge.update({ where: { id: b.id }, data: { ...(g.kategori ? { kategori: g.kategori } : {}), ...(g.ad ? { ad: belgeAdi(g.ad) } : {}) } });
    return ok(kunye(yeni));
  } catch (e) { return hata(e); }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const kayitId = (await params).id, belgeId = new URL(req.url).searchParams.get("belgeId");
    if (!belgeId) return ok({ hata: "DOGRULAMA", mesaj: "belgeId gerekli" }, 422);
    const b = await prisma.kayitBelge.findFirst({ where: { id: belgeId, kayitId } });
    if (!b) return ok({ hata: "BULUNAMADI" }, 404);
    await prisma.kayitBelge.delete({ where: { id: b.id } });
    if (!link(b)) await belgeSil([b.depoYolu]).catch((e) => console.error("Depodan silinemedi (künye silindi):", e));
    return ok({ silindi: true });
  } catch (e) { return depoHatasi(e); }
}
