/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Hatırlatma kuralları (görev AÇMAZ — Özgür, 23 Eki 2026: sistem kendiliğinden görev oluşturmaz; yalnızca gösterir).
 *
 * 1. Yetki belgesi: portföyün yetki bitiş tarihi YETKI_UYARI_GUN gün içindeyse (ya da en fazla YETKI_GECMIS_GUN gün önce
 *    bittiyse) ana sayfada ve kartta uyarı çıkar.
 * 2. Google yorumu: işlem tarihinden sonraki YORUM_PENCERE_GUN gün boyunca İşlemler ekranında "müşteriden yorum istediniz mi?"
 *    hatırlatması durur; "İstedim" ya da "Gerek yok" denince o işlem için kapanır.
 */
export const YETKI_UYARI_GUN = 15;
export const YETKI_GECMIS_GUN = 30;
export const YORUM_PENCERE_GUN = 30;

const GUN = 86_400_000;
/** Yerel takvim günü farkı (saat dilimi kaymasından etkilenmez): hedef − bugün */
export function gunFarkiYerel(hedef: Date, bugun: Date): number {
  const a = Date.UTC(hedef.getFullYear(), hedef.getMonth(), hedef.getDate());
  const b = Date.UTC(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  return Math.round((a - b) / GUN);
}

/** Yetki belgesinin bitişine kalan gün (geçtiyse eksi); tarih yoksa / geçersizse null */
export function yetkiKalanGun(v: { yetkiBitis?: string | Date | null }, simdi: Date = new Date()): number | null {
  if (!v.yetkiBitis) return null;
  const t = new Date(v.yetkiBitis);
  return Number.isNaN(t.getTime()) ? null : gunFarkiYerel(t, simdi);
}
export const yetkiUyarisiGerekli = (kalan: number | null): kalan is number => kalan != null && kalan <= YETKI_UYARI_GUN && kalan >= -YETKI_GECMIS_GUN;

/** "Yetki 12 gün" · "Yetki bugün bitiyor" · "Yetki 3 gün önce bitti" */
export function yetkiYazisi(kalan: number): string {
  if (kalan < 0) return `Yetki ${-kalan} gün önce bitti`;
  if (kalan === 0) return "Yetki bugün bitiyor";
  if (kalan === 1) return "Yetki yarın bitiyor";
  return `Yetki ${kalan} gün`;
}

export interface YetkiUyarisi { id: string; kalan: number; bitis: string }
/** Uyarı gereken aktif portföyler, en acil önce. `kapali`: kullanıcının "Tamam" dediği "<id>@<bitiş günü>" anahtarları. */
export function yetkiUyarilari(kayitlar: { id: string; veri: { tip: string; durum?: string; yetkiBitis?: string | Date | null } }[], simdi: Date = new Date(), kapali: Set<string> = new Set()): YetkiUyarisi[] {
  const out: YetkiUyarisi[] = [];
  for (const k of kayitlar) {
    if (k.veri.tip !== "PORTFOY" || (k.veri.durum && k.veri.durum !== "ACTIVE")) continue;
    const kalan = yetkiKalanGun(k.veri, simdi);
    if (!yetkiUyarisiGerekli(kalan)) continue;
    const bitis = new Date(k.veri.yetkiBitis!).toISOString().slice(0, 10);
    if (kapali.has(`${k.id}@${bitis}`)) continue;
    out.push({ id: k.id, kalan, bitis });
  }
  return out.sort((a, b) => a.kalan - b.kalan);
}

/** Google yorumu hatırlatması gereken işlemler: son YORUM_PENCERE_GUN gün içinde yapılmış, kapatılmamış. En yeni önce. */
export function yorumBekleyenler<T extends { id: string; tarih: string }>(islemler: T[], simdi: Date = new Date(), kapali: Set<string> = new Set()): T[] {
  return islemler
    .filter((x) => { if (kapali.has(x.id)) return false; const g = -gunFarkiYerel(new Date(x.tarih + "T12:00:00"), simdi); return g >= 0 && g <= YORUM_PENCERE_GUN; })
    .sort((a, b) => b.tarih.localeCompare(a.tarih));
}
