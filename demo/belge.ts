/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Demo — portföy dosyaları (PDF, broşür, tapu, ruhsat…): dosya OLDUĞU GİBİ saklanır (küçültme yok).
 * Demoda bu cihazda (IndexedDB) durur; canlıda /api/kayit/:id/belgeler künyeyi yazar ve tek kullanımlık bağlantı verir,
 * dosya tarayıcıdan doğrudan Supabase Storage'daki özel "belge" kovasına gider (sunucudan geçmez).
 */
import { BAGLANTI_TURU, baglantiDuzelt, baglantiKategori, baglantiVarsayilanAdi, belgeAdi, belgeDenetle, belgeTuru, kategoriTahmin, type BelgeKategori, type BelgeMeta } from "../src/lib/domain/belge";
import { CANLI } from "./depo";

interface BelgeKaydi { id: string; kayitId: string; blob: Blob }
const bellek = new Map<string, BelgeKaydi>(); // IndexedDB yoksa (gizli pencere) oturum boyunca burada
let vt: Promise<IDBDatabase | null> | null = null;
function ac(): Promise<IDBDatabase | null> {
  if (vt) return vt;
  return (vt = new Promise((coz) => {
    try {
      const r = indexedDB.open("anahtar-crm-belge", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("belge", { keyPath: "id" }); };
      r.onsuccess = () => coz(r.result);
      r.onerror = () => coz(null);
      r.onblocked = () => coz(null);
    } catch { coz(null); }
  }));
}
async function islem<T>(mod: IDBTransactionMode, is: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await ac();
  if (!d) return undefined;
  return new Promise((coz) => {
    try { const r = is(d.transaction("belge", mod).objectStore("belge")); r.onsuccess = () => coz(r.result); r.onerror = () => coz(undefined); } catch { coz(undefined); }
  });
}
export const belgeKaliciMi = async () => CANLI.acik || !!(await ac());

/** Dosyayı ekler; künyeyi döndürür. mevcutSayi: kayıttaki dosya sayısı (sınır denetimi). */
export async function belgeEkle(kayitId: string, dosya: File, mevcutSayi: number, kategori?: BelgeKategori): Promise<BelgeMeta> {
  const ad = belgeAdi(dosya.name), tur = belgeTuru(ad, dosya.type);
  const sorun = belgeDenetle({ ad, tur, boyut: dosya.size }, mevcutSayi);
  if (sorun) throw new Error(sorun);
  if (CANLI.acik) return canliYukle(kayitId, dosya, ad, tur!, kategori);
  const id = "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const kayit: BelgeKaydi = { id, kayitId, blob: dosya };
  bellek.set(id, kayit);
  await islem("readwrite", (s) => s.put(kayit));
  return { id, ad, tur: tur!, boyut: dosya.size, kategori: kategori ?? kategoriTahmin(ad), tarih: new Date().toISOString() };
}
/** v3.51 — bağlantı ekler (Drive, Dropbox, WeTransfer, YouTube…). Depoya bir şey yüklenmez. */
export async function baglantiEkle(kayitId: string, adres: string, ad?: string, kategori?: BelgeKategori): Promise<BelgeMeta> {
  const url = baglantiDuzelt(adres);
  if (!url) throw new Error("Geçerli bir bağlantı yapıştırın (https://… ile başlayan)");
  const temizAd = ad?.trim() ? belgeAdi(ad.trim()) : "";
  if (CANLI.acik) {
    await CANLI.hemen?.();
    const iste = () => CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler`, { method: "POST", json: { baglanti: url, ...(temizAd ? { ad: temizAd } : {}), ...(kategori ? { kategori } : {}) } });
    let r = await iste();
    if (r.status === 404) { await new Promise((t) => setTimeout(t, 1200)); await CANLI.hemen?.(); r = await iste(); }
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j?.mesaj ?? `Bağlantı eklenemedi (${r.status})`);
    return { id: j.id, ad: j.ad, tur: j.tur, boyut: 0, kategori: j.kategori, tarih: j.tarih, url: j.url };
  }
  return { id: "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ad: temizAd || baglantiVarsayilanAdi(url), tur: BAGLANTI_TURU, boyut: 0, kategori: kategori ?? baglantiKategori(temizAd, url), tarih: new Date().toISOString(), url };
}
/** Dosyanın içeriği (indirme / paylaşma / açma için) */
export async function belgeOku(kayitId: string, id: string): Promise<Blob | null> {
  if (CANLI.acik) return canliOku(kayitId, id);
  return bellek.get(id)?.blob ?? (await islem<BelgeKaydi>("readonly", (s) => s.get(id)))?.blob ?? null;
}
export async function belgeSil(kayitId: string, id: string): Promise<void> {
  if (CANLI.acik) { await CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler?belgeId=${encodeURIComponent(id)}`, { method: "DELETE" }); onbellek.delete(id); return; }
  bellek.delete(id); await islem("readwrite", (s) => s.delete(id));
}
/** Kategori / ad değişikliği sunucuya (demoda yalnızca künye değişir, burada iş yok) */
export async function belgeGuncelle(kayitId: string, id: string, deg: { kategori?: BelgeKategori; ad?: string }): Promise<void> {
  if (!CANLI.acik) return;
  const r = await CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler`, { method: "PATCH", json: { belgeId: id, ...deg } });
  if (!r.ok) throw new Error(((await r.json().catch(() => ({}))) as any)?.mesaj ?? `Değiştirilemedi (${r.status})`);
}

// ───────── canlı ─────────
const onbellek = new Map<string, Blob>();
async function canliYukle(kayitId: string, dosya: File, ad: string, tur: string, kategori?: BelgeKategori): Promise<BelgeMeta> {
  await CANLI.hemen?.(); // kayıt sunucuda değilse önce o gitsin
  const iste = () => CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler`, { method: "POST", json: { ad, tur, boyut: dosya.size, ...(kategori ? { kategori } : {}) } });
  let r = await iste();
  if (r.status === 404) { await new Promise((t) => setTimeout(t, 1200)); await CANLI.hemen?.(); r = await iste(); }
  if (r.status === 503 || r.status === 502) { await new Promise((t) => setTimeout(t, 900)); r = await iste(); }
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 404) { const neden = CANLI.kayitHatasi?.(kayitId); throw new Error(`Portföy henüz sunucuya kaydedilmedi${neden ? `: ${neden}` : ""}. Üstteki kayıt uyarısına bakın, düzelince dosyayı yeniden ekleyin.`); }
    throw new Error(j?.mesaj ?? (j?.hata === "DEPO_KAPALI" ? "Dosya deposu kapalı (Supabase anahtarı tanımlı değil)" : `Dosya yüklenemedi (${r.status})`));
  }
  const put = await fetch(j.yukle, { method: "PUT", body: dosya, headers: { "content-type": tur, "x-upsert": "true", ...(j.apikey ? { apikey: j.apikey } : {}) } }).catch(() => null);
  if (!put?.ok) {
    // yarım künye kalmasın
    await CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler?belgeId=${encodeURIComponent(j.id)}`, { method: "DELETE" }).catch(() => {});
    throw new Error(`"${ad}" depoya gönderilemedi${put ? ` (${put.status})` : " (bağlantı koptu)"} — yeniden deneyin`);
  }
  onbellek.set(j.id, dosya);
  return { id: j.id, ad: j.ad, tur: j.tur, boyut: j.boyut, kategori: j.kategori, tarih: j.tarih };
}
async function canliOku(kayitId: string, id: string): Promise<Blob | null> {
  const b = onbellek.get(id); if (b) return b;
  const r = await CANLI.api!(`/api/kayit/${encodeURIComponent(kayitId)}/belgeler`);
  if (!r.ok) return null;
  const u = ((await r.json()) as { id: string; url: string | null }[]).find((x) => x.id === id)?.url;
  if (!u) return null;
  const f = await fetch(u).catch(() => null); if (!f?.ok) return null;
  const blob = await f.blob();
  if (blob.size < 8_000_000) onbellek.set(id, blob); // büyük dosyalar bellekte tutulmaz
  return blob;
}
