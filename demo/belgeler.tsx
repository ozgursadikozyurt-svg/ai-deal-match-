/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Demo — portföy detayındaki "Dosyalar" sekmesi (Fotoğraflar'ın yanında): PDF, broşür, tapu, ruhsat, plan, sözleşme…
 * Ekle (çoklu seçim / sürükle-bırak), kategori değiştir, aç, indir, paylaş, toplu indir (.zip), sil (iki dokunuşla).
 * v3.51 — "+ Bağlantı ekle": Google Drive, Dropbox, OneDrive, WeTransfer, YouTube, sanal tur… bağlantıları aynı listede.
 */
import { useEffect, useRef, useState } from "react";
import { zipSync } from "fflate";
import { useDepo, cx } from "./ortak";
import type { Kayit } from "./depo";
import { BAGLANTI_SINIR, BELGE_ACCEPT, BELGE_KATEGORILERI, BELGE_KATEGORI_ETIKET, BELGE_SINIR, baglantiDuzelt, baglantiMi, baglantiServisi, belgeSimge, boyutYaz, type BelgeKategori, type BelgeMeta } from "../src/lib/domain/belge";
import { baglantiEkle, belgeEkle, belgeGuncelle, belgeKaliciMi, belgeOku, belgeSil } from "./belge";
import { dosyaIndir, dosyaPaylas, sonucMesaji } from "./dosya";

const SIRA = Object.fromEntries(BELGE_KATEGORILERI.map((k, i) => [k, i])) as Record<BelgeKategori, number>;
const tarihYaz = (t: string) => { try { return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; } };
const tarayicidaAcilir = (tur: string) => tur === "application/pdf" || (tur.startsWith("image/") && !/hei[cf]/.test(tur)) || tur === "text/plain";

/** Fotoğraflar sekmesinin yanındaki "Dosyalar" paneli (yalnızca portföy) */
export function Belgeler({ k }: { k: Kayit }) {
  const { kayitKaydet, bildir } = useDepo();
  const belgeler = k.belgeler ?? [];
  const dosyaSayisi = belgeler.filter((b) => !baglantiMi(b)).length, linkSayisi = belgeler.length - dosyaSayisi;
  const [linkAcik, setLinkAcik] = useState(false);
  const [linkAdres, setLinkAdres] = useState("");
  const [linkAd, setLinkAd] = useState("");
  const linkDuzgun = baglantiDuzelt(linkAdres);
  const girdi = useRef<HTMLInputElement>(null);
  const [mesgul, setMesgul] = useState<string | null>(null);
  const [silOnay, setSilOnay] = useState<string | null>(null);
  const [surukle, setSurukle] = useState(false);
  const [kalici, setKalici] = useState(true);
  useEffect(() => { belgeKaliciMi().then(setKalici); }, []);
  useEffect(() => { if (!silOnay) return; const t = setTimeout(() => setSilOnay(null), 4000); return () => clearTimeout(t); }, [silOnay]);
  const yaz = (yeni: BelgeMeta[]) => kayitKaydet({ ...k, belgeler: yeni });
  const sirali = [...belgeler].sort((a, b) => (SIRA[a.kategori] ?? 99) - (SIRA[b.kategori] ?? 99) || a.tarih.localeCompare(b.tarih));

  const ekle = async (liste: FileList | File[] | null) => {
    const dosyalar = [...(liste ?? [])];
    if (!dosyalar.length) return;
    const bos = BELGE_SINIR - dosyaSayisi;
    if (bos <= 0) { bildir(`Bir portföye en fazla ${BELGE_SINIR} dosya eklenebilir`); return; }
    const secilen = dosyalar.slice(0, bos);
    const yeni = [...belgeler]; const hatalar: string[] = [];
    for (const [n, f] of secilen.entries()) {
      setMesgul(`Yükleniyor ${n + 1}/${secilen.length}…`);
      try { yeni.push(await belgeEkle(k.id, f, dosyaSayisi + n)); } catch (e: any) { hatalar.push(String(e?.message ?? e)); }
    }
    setMesgul(null);
    if (yeni.length !== belgeler.length) yaz(yeni);
    const eklenen = yeni.length - belgeler.length;
    bildir(!eklenen ? `Dosya eklenemedi: ${hatalar[0]}` : `${eklenen} dosya eklendi${hatalar.length ? ` · ${hatalar.length} eklenemedi: ${hatalar[0]}` : ""}${dosyalar.length > secilen.length ? ` (sınır ${BELGE_SINIR})` : ""}`);
    if (girdi.current) girdi.current.value = "";
  };
  const linkKaydet = async () => {
    if (!linkDuzgun) return bildir("Geçerli bir bağlantı yapıştırın (https://… ile başlayan)");
    if (linkSayisi >= BAGLANTI_SINIR) return bildir(`Bir portföye en fazla ${BAGLANTI_SINIR} bağlantı eklenebilir`);
    setMesgul("Ekleniyor…");
    try {
      const m = await baglantiEkle(k.id, linkAdres, linkAd);
      yaz([...belgeler, m]);
      setLinkAdres(""); setLinkAd(""); setLinkAcik(false);
      bildir(`"${m.ad}" eklendi`);
    } catch (e: any) { bildir(String(e?.message ?? e)); }
    setMesgul(null);
  };
  const linkKopyala = async (b: BelgeMeta) => {
    try { await navigator.clipboard.writeText(b.url ?? ""); bildir("Bağlantı kopyalandı"); } catch { bildir(b.url ?? ""); }
  };
  const dosyaAl = async (b: BelgeMeta): Promise<File | null> => {
    const blob = await belgeOku(k.id, b.id);
    return blob ? new File([blob], b.ad, { type: b.tur }) : null;
  };
  const ac = async (b: BelgeMeta) => {
    if (!tarayicidaAcilir(b.tur)) return indir(b);
    const pencere = typeof window !== "undefined" ? window.open("", "_blank") : null; // açılır pencere engeline takılmasın diye önce aç
    const f = await dosyaAl(b);
    if (!f) { pencere?.close(); return bildir("Dosya bulunamadı (bu cihazda değil ya da bağlantı yok)"); }
    const u = URL.createObjectURL(f);
    if (pencere) pencere.location.href = u; else window.location.assign(u);
    setTimeout(() => URL.revokeObjectURL(u), 120_000);
  };
  const indir = async (b: BelgeMeta) => {
    setMesgul("Hazırlanıyor…");
    const f = await dosyaAl(b); setMesgul(null);
    if (!f) return bildir("Dosya bulunamadı (bu cihazda değil ya da bağlantı yok)");
    const m = sonucMesaji(await dosyaIndir(b.ad, f), "Dosya indirildi"); if (m) bildir(m);
  };
  const hepsiniIndir = async () => {
    setMesgul("Hazırlanıyor…");
    const zip: Record<string, Uint8Array> = {}; const adlar = new Set<string>();
    const linkler = sirali.filter(baglantiMi);
    if (linkler.length) { const ad = "Bağlantılar.txt"; adlar.add(ad); zip[ad] = new TextEncoder().encode(linkler.map((b) => `${b.ad} (${BELGE_KATEGORI_ETIKET[b.kategori]})\r\n${b.url}\r\n`).join("\r\n")); }
    for (const b of sirali.filter((x) => !baglantiMi(x))) {
      const f = await dosyaAl(b); if (!f) continue;
      let ad = `${BELGE_KATEGORI_ETIKET[b.kategori].split(" ")[0]} - ${b.ad}`; for (let i = 2; adlar.has(ad); i++) ad = ad.replace(/(\.[^.]+)?$/, ` (${i})$1`);
      adlar.add(ad); zip[ad] = new Uint8Array(await f.arrayBuffer());
    }
    setMesgul(null);
    if (!adlar.size) return bildir("Dosyalar bulunamadı");
    const kok = (k.veri.baslik ?? "portfoy").toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "portfoy";
    const m = sonucMesaji(await dosyaIndir(`${kok}-dosyalar.zip`, new Blob([zipSync(zip, { level: 0 }) as BlobPart], { type: "application/zip" })), `${adlar.size} dosya tek .zip olarak indirildi`); if (m) bildir(m);
  };
  const paylas = async (b: BelgeMeta) => {
    if (baglantiMi(b)) { try { await navigator.share({ title: b.ad, url: b.url }); } catch { /* vazgeçildi */ } return; }
    const f = await dosyaAl(b); if (!f) return bildir("Dosya bulunamadı");
    const s = await dosyaPaylas([f], b.ad);
    if (s === "olmadi") bildir("Bu cihazda doğrudan paylaşım yok — indirip gönderebilirsiniz");
  };
  const kategoriDegis = async (b: BelgeMeta, kategori: BelgeKategori) => {
    yaz(belgeler.map((x) => (x.id === b.id ? { ...x, kategori } : x)));
    try { await belgeGuncelle(k.id, b.id, { kategori }); } catch (e: any) { bildir(String(e?.message ?? e)); }
  };
  const sil = async (b: BelgeMeta) => {
    if (silOnay !== b.id) { setSilOnay(b.id); return; }
    setSilOnay(null);
    yaz(belgeler.filter((x) => x.id !== b.id));
    try { await belgeSil(k.id, b.id); bildir(`"${b.ad}" silindi`); } catch { bildir("Silinemedi — bağlantıyı kontrol edin"); }
  };
  const paylasVar = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return <div className={cx("yigin kucuk-bosluk belge-alan", surukle && "surukle")} id="belgeler"
    onDragOver={(e) => { if (e.dataTransfer?.types?.includes("Files")) { e.preventDefault(); setSurukle(true); } }}
    onDragLeave={() => setSurukle(false)}
    onDrop={(e) => { e.preventDefault(); setSurukle(false); ekle(e.dataTransfer?.files ?? null); }}>
    <div className="satir-ara">
      <span className="ipucu">{belgeler.length ? [dosyaSayisi ? `${dosyaSayisi}/${BELGE_SINIR} dosya` : "", linkSayisi ? `${linkSayisi} bağlantı` : ""].filter(Boolean).join(" · ") : "PDF, broşür, tapu, ruhsat, plan, Drive bağlantısı…"}</span>
      <div className="satir sar">
        {belgeler.length > 1 && <button className="btn kucuk" disabled={!!mesgul} onClick={hepsiniIndir}>Tümünü indir</button>}
        <button className="btn kucuk" id="baglanti-ac" disabled={!!mesgul} aria-expanded={linkAcik} onClick={() => setLinkAcik(!linkAcik)}>+ Bağlantı ekle</button>
        <button className="btn kucuk birincil" disabled={!!mesgul || dosyaSayisi >= BELGE_SINIR} onClick={() => girdi.current?.click()}>{mesgul ?? "+ Dosya ekle"}</button>
      </div>
    </div>
    {linkAcik && <form className="baglanti-form yigin kucuk-bosluk" id="baglanti-form" onSubmit={(e) => { e.preventDefault(); linkKaydet(); }}>
      <label className="yigin"><span className="ipucu">Bağlantı (Google Drive, Dropbox, OneDrive, WeTransfer, YouTube, sanal tur…)</span>
        <input type="url" inputMode="url" autoFocus placeholder="https://drive.google.com/…" value={linkAdres} onChange={(e) => setLinkAdres(e.target.value)} onPaste={(e) => { const t = e.clipboardData?.getData("text")?.trim(); if (t) { e.preventDefault(); setLinkAdres(t); } }} aria-label="Bağlantı adresi" />
      </label>
      {linkDuzgun && <span className="ipucu">{baglantiServisi(linkDuzgun).simge} {baglantiServisi(linkDuzgun).ad}</span>}
      <label className="yigin"><span className="ipucu">Ad (isteğe bağlı) — örn. "Tapu ve imar evrakı klasörü"</span>
        <input type="text" maxLength={120} value={linkAd} onChange={(e) => setLinkAd(e.target.value)} aria-label="Bağlantı adı" />
      </label>
      <div className="satir sar">
        <button type="submit" className="btn kucuk birincil" disabled={!linkDuzgun || !!mesgul}>Ekle</button>
        <button type="button" className="btn kucuk" onClick={() => { setLinkAcik(false); setLinkAdres(""); setLinkAd(""); }}>Vazgeç</button>
      </div>
      <p className="ipucu">Drive / Dropbox klasörünüzün paylaşımı "bağlantıya sahip olan herkes" değilse yalnızca siz açabilirsiniz.</p>
    </form>}
    <input ref={girdi} id="belge-girdi" type="file" accept={BELGE_ACCEPT} multiple hidden onChange={(e) => ekle(e.target.files)} />
    {sirali.length ? <ul className="belge-liste">
      {sirali.map((b) => { const link = baglantiMi(b); return <li key={b.id} className={cx("belge-satir", link && "belge-link")}>
        <span className="belge-simge" aria-hidden="true">{belgeSimge(b.tur, b.url)}</span>
        <div className="belge-govde">
          {link ? <a className="belge-ad" href={b.url} target="_blank" rel="noopener noreferrer" title={b.url}>{b.ad}</a>
            : <button type="button" className="belge-ad" onClick={() => ac(b)} title={tarayicidaAcilir(b.tur) ? "Aç" : "İndir"}>{b.ad}</button>}
          <div className="belge-alt">
            <select aria-label="Belge türü" value={b.kategori} onChange={(e) => kategoriDegis(b, e.target.value as BelgeKategori)}>
              {BELGE_KATEGORILERI.map((x) => <option key={x} value={x}>{BELGE_KATEGORI_ETIKET[x]}</option>)}
            </select>
            <span>{link ? baglantiServisi(b.url ?? "").ad : boyutYaz(b.boyut)}</span>{b.tarih && <span>{tarihYaz(b.tarih)}</span>}
          </div>
        </div>
        <div className="belge-eylem">
          {link ? <button className="btn kucuk" onClick={() => linkKopyala(b)} aria-label={`${b.ad} bağlantısını kopyala`}>Kopyala</button>
            : <button className="btn kucuk" disabled={!!mesgul} onClick={() => indir(b)} aria-label={`${b.ad} indir`}>İndir</button>}
          {paylasVar && <button className="btn kucuk" onClick={() => paylas(b)} aria-label={`${b.ad} paylaş`}>Paylaş</button>}
          <button className={cx("btn kucuk", silOnay === b.id ? "tehlike" : "sil-hafif")} onClick={() => sil(b)} aria-label={`${b.ad} sil`}>{silOnay === b.id ? "Emin misiniz?" : "Sil"}</button>
        </div>
      </li>; })}
    </ul> : <p className="ipucu belge-bos">Henüz dosya yok. Tapu, broşür, ruhsat / iskân, kat planı, yetki sözleşmesi gibi evrakı buraya ekleyin (PDF, Word, Excel, görsel; dosya başına 20 MB, en fazla {BELGE_SINIR}). Bilgisayarda dosyayı buraya sürükleyip bırakabilirsiniz. Google Drive, Dropbox, WeTransfer gibi bir klasörünüz varsa "+ Bağlantı ekle" ile bağlantısını koyun.</p>}
    <p className="ipucu">Dosyalar müşteriye gönderilen föye eklenmez. Tapu gibi kişisel bilgi içeren evrakı paylaşırken dikkat edin.{!kalici ? " Bu görünümde dosyalar yalnızca sayfa açıkken saklanır." : ""}</p>
  </div>;
}
