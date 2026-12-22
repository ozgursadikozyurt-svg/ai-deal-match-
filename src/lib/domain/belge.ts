/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026 (v3.51: bağlantılar — Drive, Dropbox, WeTransfer, YouTube…)
 * Portföy dosyaları (PDF, broşür, tapu, ruhsat, plan, sözleşme…) — demo ve sunucu aynı kuralları kullanır.
 * Fotoğraflardan farkı: dosya KÜÇÜLTÜLMEZ, olduğu gibi saklanır; ayrı özel kova ("belge"), ayrı tablo (kayit_belge).
 * Supabase ücretsiz katmanı toplam 1 GB depo verir (fotoğraflarla ortak). 20 MB sınırı tek dosya içindir.
 */
export const BELGE_SINIR = 20;
export const BELGE_EN_BUYUK_BAYT = 20 * 1024 * 1024;

export const BELGE_KATEGORILERI = ["TAPU", "BROSUR", "PLAN", "RUHSAT", "SOZLESME", "EKSPERTIZ", "DIGER"] as const;
export type BelgeKategori = (typeof BELGE_KATEGORILERI)[number];
export const BELGE_KATEGORI_ETIKET: Record<BelgeKategori, string> = {
  TAPU: "Tapu",
  BROSUR: "Broşür / sunum",
  PLAN: "Plan / proje",
  RUHSAT: "Ruhsat / iskân",
  SOZLESME: "Sözleşme / yetki",
  EKSPERTIZ: "Ekspertiz / rapor",
  DIGER: "Diğer evrak",
};

/** Kabul edilen uzantılar → içerik türü. Tarayıcı türü boş bildirirse (Android'de sık) uzantıdan çözülür. */
export const BELGE_UZANTI_TUR: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain",
  dwg: "application/acad",
  zip: "application/zip",
};
export const BELGE_TURLERI: readonly string[] = [...new Set(Object.values(BELGE_UZANTI_TUR))];
/** Dosya seçicinin "accept" değeri */
export const BELGE_ACCEPT = Object.keys(BELGE_UZANTI_TUR).map((u) => "." + u).join(",") + ",application/pdf,image/*";

export interface BelgeMeta { id: string; ad: string; tur: string; boyut: number; kategori: BelgeKategori; tarih: string; /** v3.51 — yalnızca bağlantıda: açılacak adres */ url?: string }

// ───────── v3.51 — Bağlantılar (Google Drive, Dropbox, OneDrive, WeTransfer, YouTube, sanal tur…) ─────────
// Dosya gibi listede durur, depoya bir şey yüklenmez. Veritabanında aynı tablo (kayit_belge): icerikTuru = BAGLANTI_TURU,
// depoYolu = adres, boyut = 0. Ek migration gerekmez.
export const BAGLANTI_TURU = "text/x-baglanti";
export const BAGLANTI_SINIR = 20;
export const baglantiMi = (b: { tur: string }) => b.tur === BAGLANTI_TURU;
/** Adresi denetler ve düzeltir ("drive.google.com/…" → "https://drive.google.com/…"). Geçersizse null. */
export function baglantiDuzelt(ham: string): string | null {
  let s = ham.trim();
  if (!s || /\s/.test(s) || s.length > 2000) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!/\./.test(u.hostname)) return null;
    return u.toString();
  } catch { return null; }
}
const SERVISLER: [RegExp, string, string][] = [
  [/(^|\.)(drive|docs)\.google\.com$/, "Google Drive", "🟢"],
  [/(^|\.)dropbox\.com$/, "Dropbox", "🔵"],
  [/(^|\.)(onedrive\.live\.com|1drv\.ms|sharepoint\.com)$/, "OneDrive", "☁️"],
  [/(^|\.)(wetransfer\.com|we\.tl)$/, "WeTransfer", "📦"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube", "▶️"],
  [/(^|\.)icloud\.com$/, "iCloud", "☁️"],
  [/(^|\.)disk\.yandex\.(com|com\.tr|ru)$/, "Yandex Disk", "☁️"],
  [/(^|\.)mega\.(nz|io)$/, "MEGA", "☁️"],
  [/(^|\.)(matterport\.com|my\.matterport\.com|kuula\.co)$/, "Sanal tur", "🧭"],
  [/(^|\.)(maps\.google\.com|maps\.app\.goo\.gl|goo\.gl)$/, "Harita", "📍"],
  [/(^|\.)canva\.com$/, "Canva", "🎨"],
];
/** Bağlantının servisi: { ad: "Google Drive", simge: "🟢" } — tanınmazsa alan adı */
export function baglantiServisi(url: string): { ad: string; simge: string } {
  let host = "";
  try { host = new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch { return { ad: "Bağlantı", simge: "🔗" }; }
  if (host === "google.com" && /\/maps/.test(url)) return { ad: "Harita", simge: "📍" };
  const s = SERVISLER.find(([r]) => r.test(host));
  return s ? { ad: s[1], simge: s[2] } : { ad: host, simge: "🔗" };
}
/** Ad verilmezse: "Google Drive bağlantısı" */
export const baglantiVarsayilanAdi = (url: string) => { const s = baglantiServisi(url); return /\./.test(s.ad) ? s.ad : `${s.ad} bağlantısı`; };
/** Bağlantı kategorisi: verilen addan, yoksa adresten tahmin (YouTube / sanal tur → Broşür / sunum) */
export function baglantiKategori(ad: string, url: string): BelgeKategori {
  const k = kategoriTahmin(ad);
  if (k !== "DIGER") return k;
  const sv = baglantiServisi(url).ad;
  return sv === "YouTube" || sv === "Sanal tur" || sv === "Canva" ? "BROSUR" : kategoriTahmin(decodeURIComponent(url).replace(/[/?=&#]+/g, " "));
}

export const uzantiAl = (ad: string) => (/\.([a-z0-9]{1,5})$/i.exec(ad)?.[1] ?? "").toLowerCase();
/** Dosyanın içerik türü: tarayıcının söylediği tanınıyorsa o, değilse uzantıdan */
export function belgeTuru(ad: string, tarayiciTuru?: string | null): string | null {
  if (tarayiciTuru && BELGE_TURLERI.includes(tarayiciTuru)) return tarayiciTuru;
  return BELGE_UZANTI_TUR[uzantiAl(ad)] ?? null;
}
const sade = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/̇/g, "").replace(/[_\-.]+/g, " ").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
/** Dosya adından kategori tahmini (kullanıcı sonradan değiştirebilir) */
export function kategoriTahmin(ad: string): BelgeKategori {
  const s = sade(ad);
  if (/tapu|takyidat|tkgm/.test(s)) return "TAPU";
  if (/brosur|katalog|sunum|tanitim|presentation|brochure/.test(s)) return "BROSUR";
  if (uzantiAl(ad) === "dwg" || /plan|proje|vaziyet|kroki|mimari|kesit|cizim/.test(s)) return "PLAN";
  if (/ruhsat|iskan|yapi kullanma|imar|isyeri acma/.test(s)) return "RUHSAT";
  if (/sozlesme|yetki|kira|protokol|kontrat/.test(s)) return "SOZLESME";
  if (/ekspertiz|degerleme|rapor|emsal/.test(s)) return "EKSPERTIZ";
  return "DIGER";
}
export const kategoriGecerli = (k: unknown): k is BelgeKategori => typeof k === "string" && (BELGE_KATEGORILERI as readonly string[]).includes(k);

/** Yükleme denetimi: tür, boyut, adet. Hata metni döner; sorun yoksa null. */
export function belgeDenetle(d: { ad: string; tur: string | null; boyut: number }, mevcutSayi: number): string | null {
  if (mevcutSayi >= BELGE_SINIR) return `Bir portföye en fazla ${BELGE_SINIR} dosya eklenebilir`;
  if (!d.tur || !BELGE_TURLERI.includes(d.tur)) return `"${d.ad}" eklenemedi: PDF, Word, Excel, PowerPoint, görsel, DWG ya da ZIP dosyası seçin`;
  if (d.boyut > BELGE_EN_BUYUK_BAYT) return `"${d.ad}" çok büyük (${(d.boyut / 1048576).toFixed(1)} MB). En fazla 20 MB — PDF'i sıkıştırıp yeniden deneyin`;
  if (d.boyut < 20) return `"${d.ad}" boş görünüyor`;
  return null;
}
/** Depodaki yol: <ofisId>/<kayitId>/<belgeId>.<uzantı> (dosyanın asıl adı veritabanında durur) */
export function belgeYolu(ofisId: string, kayitId: string, belgeId: string, ad: string, tur: string): string {
  const u = uzantiAl(ad) || Object.entries(BELGE_UZANTI_TUR).find(([, t]) => t === tur)?.[0] || "bin";
  return `${ofisId}/${kayitId}/${belgeId}.${u}`;
}
/** Görünen ad: yol karakterleri ve aşırı uzunluk temizlenir, uzantı korunur */
export function belgeAdi(ad: string): string {
  const temiz = ad.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
  if (temiz.length <= 120) return temiz || "dosya";
  const u = uzantiAl(temiz);
  return temiz.slice(0, 115 - u.length).trim() + (u ? "." + u : "");
}
/** Kısa boyut yazısı: 840 KB · 3,2 MB */
export const boyutYaz = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
/** Liste simgesi */
export function belgeSimge(tur: string, url?: string): string {
  if (tur === BAGLANTI_TURU) return url ? baglantiServisi(url).simge : "🔗";
  if (tur === "application/pdf") return "📕";
  if (tur.startsWith("image/")) return "🖼️";
  if (/word|msword/.test(tur)) return "📘";
  if (/sheet|excel/.test(tur)) return "📗";
  if (/presentation|powerpoint/.test(tur)) return "📙";
  if (tur === "application/zip") return "🗜️";
  return "📄";
}
