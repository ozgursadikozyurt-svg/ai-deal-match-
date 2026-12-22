/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Anahtar AI kutusuna yazılan / yapıştırılan metnin ÖNEMLİ kısımlarını kısa bir özete çevirir.
 * v3.53 — özet kaydın AÇIKLAMA alanına yazılır (kartta kısaca, detayda tamamı); "Görüşmeler ve notlar"a girmez.
 *   Kişi adı / telefonu açıklamaya yazılmaz: kişi kartına girer ve kayda bağlanır (demo/ai-kutusu.tsx).
 * Kural tabanlıdır, yapay zekâ çağırmaz (ücretsiz, anında). Yapay zekâ özet / açıklama verdiyse o da eklenir.
 */

/** Önemli cümle sayılan ipuçları: fiyat / pazarlık, ödeme, belge, kullanım, aciliyet, randevu, sahip bilgisi… */
const ONEMLI = /(fiyat|pazarl|indirim|son (rakam|fiyat)|nakit|kredi|takas|taksit|peşin|depozito|aidat|kira|stopaj|kdv|komisyon|hizmet bedeli|yetki|münhasır|tapu|iskan|iskân|ruhsat|imar|kat irtifak|kat mülkiyet|hisse|ipotek|haciz|şerh|vergi|tahliye|kiracı|boş|dolu|acil|hemen|bu hafta|randevu|gösterim|görüş|ara(ya|yın|nacak)|sahib|malik|müsait|anahtar|tadilat|bakım|yatırım|getiri|amortisman|yüksekli|tavan|vinç|rampa|tır|kamyon|elektrik|kva|trafo|doğalgaz|asansör|otopark|cephe|köşe|ana cadde|metro|havaliman|tl|₺|\$|€|usd|eur|bin\b|milyon|m²|m2|metrekare|dönüm|ada|parsel)/i;
/** Sadece telefon / selam / boş sözlerden ibaret satırlar özet değildir */
const GURULTU = /^(merhaba|selam|iyi (günler|çalışmalar|akşamlar)|günaydın|teşekkür|tşk|saygılar|bilgilerinize|ok|tamam|👍|🙏)[\s.!,]*$/i;

export interface OzetGirdisi {
  /** Kutuya yazılan metnin bu kayda ait parçası */
  metin: string;
  /** Kayıt alanları (veri / taslak): fiyat, m², konum, kişi… */
  veri: Record<string, any>;
  /** Kural tabanlı okumanın notları (jargon: "krediye uygun", "takasa açık"…) */
  notlar?: string[];
  /** Kontrol uyarıları ("fiyat belirsiz" vb.) */
  uyarilar?: string[];
  /** Yapay zekânın özeti / açıklaması (varsa) */
  aiOzet?: string | null;
  /** Kısa kaynak etiketi: "WhatsApp · Emlak grubu", "Portal ilan sayfası"… */
  kaynak?: string | null;
  /** Konum etiketi (arayüz çözer) */
  konum?: string | null;
}

const tr = (n: number) => n.toLocaleString("tr-TR");
const para = (n: number, birim?: string) => `${tr(n)} ${birim && birim !== "TRY" ? birim : "TL"}`;
const kirp = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…");

/** Metindeki önemli cümleler (en fazla `en`), tekrarsız, sırasıyla */
export function onemliCumleler(metin: string, en = 5): string[] {
  const parcalar = metin
    .replace(/\r/g, "")
    .split(/\n+|(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9])/)
    // WhatsApp satır başı ("[12.12.2026 10:15] Ali: " / "12.12.2026 10:15 - Ali: ") atılır
    .map((s) => s.replace(/^\s*\[?\d{1,2}[./]\d{1,2}[./]\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\]?\s*(?:-\s*)?(?:[^:]{1,40}:\s)?/, "").replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 12 && !GURULTU.test(s) && !/^[\d\s()+\-.]{7,}$/.test(s) && !/^https?:\/\/\S+$/.test(s));
  const sec: string[] = [];
  const gorulen = new Set<string>();
  for (const p of parcalar) {
    if (!ONEMLI.test(p)) continue;
    const k = p.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]/g, "").slice(0, 60);
    if (gorulen.has(k)) continue;
    gorulen.add(k);
    sec.push(kirp(p, 180));
    if (sec.length >= en) break;
  }
  return sec;
}

/** Kayıt alanlarından tek satırlık künye: "8.500.000 TL · 450 m² · Kepez / Kuzeyyaka · 3+1" */
export function kunyeSatiri(v: Record<string, any>, konum?: string | null): string {
  const p: string[] = [];
  const birim = v.paraBirimi as string | undefined;
  if (v.tip === "TALEP") {
    if (v.minFiyat != null && v.maxFiyat != null) p.push(`${para(v.minFiyat, birim)} – ${para(v.maxFiyat, birim)}`);
    else if (v.maxFiyat != null) p.push(`en çok ${para(v.maxFiyat, birim)}`);
    if (v.minM2 != null && v.maxM2 != null) p.push(`${tr(v.minM2)}–${tr(v.maxM2)} m²`);
    else if (v.minM2 != null) p.push(`en az ${tr(v.minM2)} m²`);
  } else {
    if (v.fiyat != null) p.push(para(v.fiyat, birim) + (v.islemTipi === "KIRALIK" ? "/ay" : ""));
    if (v.m2 != null) p.push(`${tr(v.m2)} m²`);
  }
  if (konum) p.push(konum);
  if (v.odaSayisi) p.push(String(v.odaSayisi));
  const kisi = [v.gondeAdi, v.gondeSirket].filter(Boolean).join(" · ");
  if (kisi || v.gondeTelefon) p.push(`Kişi: ${[kisi, v.gondeTelefon].filter(Boolean).join(" ")}`);
  return p.join(" · ");
}

/**
 * Özet notu. Biçim:
 *   ✦ Anahtar AI · WhatsApp · Emlak grubu
 *   8.500.000 TL · 450 m² · Kepez · Kişi: Ali Y. 0532…
 *   • Fiyatta pazarlık payı var, son rakam 8 milyon.
 *   • Tapu kat irtifaklı, iskân bu ay çıkıyor.
 *   Not: krediye uygun · takasa açık
 *   Kontrol: fiyat belirsiz
 */
export function ozetNotuOlustur(g: OzetGirdisi): string {
  const satir: string[] = [`✦ Anahtar AI${g.kaynak ? ` · ${g.kaynak}` : ""}`];
  const kunye = kunyeSatiri(g.veri, g.konum);
  if (kunye) satir.push(kunye);
  if (g.aiOzet && g.aiOzet.trim()) satir.push(kirp(g.aiOzet.trim().replace(/\s+/g, " "), 300));
  const cumleler = onemliCumleler(g.metin);
  // metin kısa ve tek cümleyse (ör. "Ali bey fiyatı 80 bine düşürdü") olduğu gibi alınır
  if (!cumleler.length && g.metin.trim().length >= 8 && g.metin.trim().length <= 300) cumleler.push(kirp(g.metin.trim().replace(/\s+/g, " "), 300));
  for (const c of cumleler) satir.push(`• ${c}`);
  const notlar = (g.notlar ?? []).filter(Boolean);
  if (notlar.length) satir.push(`Not: ${kirp(notlar.join(" · "), 300)}`);
  const uyari = (g.uyarilar ?? []).filter(Boolean);
  if (uyari.length) satir.push(`Kontrol: ${kirp(uyari.join(" · "), 200)}`);
  return satir.join("\n").slice(0, 2000);
}

/**
 * v3.53 — Açıklama özeti: yalnızca ilanın kendi bilgileri (önemli cümleler, yapay zekâ özeti, jargon notları).
 * Başlık satırı, künye (fiyat / m² / konum zaten kendi alanlarında) ve kişi bilgisi yoktur. Önemli bir şey yoksa boş döner.
 */
export function aciklamaOzeti(g: Pick<OzetGirdisi, "metin" | "notlar" | "aiOzet">): string {
  const satir: string[] = [];
  const cumleler = onemliCumleler(g.metin);
  if (!cumleler.length && g.metin.trim().length >= 8 && g.metin.trim().length <= 300) cumleler.push(kirp(g.metin.trim().replace(/\s+/g, " "), 300));
  if (g.aiOzet && g.aiOzet.trim()) satir.push(kirp(g.aiOzet.trim().replace(/\s+/g, " "), 300));
  for (const c of cumleler) satir.push(`• ${c}`);
  const notlar = (g.notlar ?? []).filter(Boolean);
  if (notlar.length) satir.push(`Not: ${kirp(notlar.join(" · "), 300)}`);
  return satir.join("\n");
}
/** Eski açıklamayla birleştirir: aynı özet zaten varsa dokunmaz; sonuç en fazla `en` karakter (formdaki sınır 2.000) */
export function aciklamayaBirlestir(eski: string | null | undefined, ozet: string, en = 2000): string | null {
  const e = (eski ?? "").trim(), o = ozet.trim();
  if (!o) return e || null;
  if (e.includes(o)) return e;
  return (e ? `${e}\n${o}` : o).slice(0, en);
}

/** Aynı özet aynı kayda ikinci kez yazılmasın (aynı metin yeniden yapıştırılınca) */
export const ozetZatenVarMi = (notlar: { metin: string }[] | undefined, ozet: string) => (notlar ?? []).some((n) => n.metin.trim() === ozet.trim());
