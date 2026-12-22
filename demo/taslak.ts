/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Otomatik taslak — yarım kalan portföy / talep formu ve Anahtar AI kutusuna yazılan metin bu cihazda saklanır.
 *
 * - Yalnızca bu tarayıcıda (localStorage); sunucuya gitmez. Sayfa yenilense, telefon uygulamayı kapatsa, şarj bitse de kaybolmaz.
 * - Form taslağı yalnızca forma dokunulup değiştirilince yazılır; kaydedilince silinir. 7 günden eski taslak okunmaz.
 * - Düzenleme taslağı, kayıt o arada başka yerden değiştiyse önerilmez (taban izi tutmaz) — eski veri yenisinin üstüne yazılmasın.
 */
import { useEffect, useRef } from "react";

const ONEK = "anahtar-crm-taslak:";
export const TASLAK_OMUR_GUN = 7;

export interface Taslak<T = unknown> { veri: T; zaman: string; taban?: string | null }

const depo = (): Storage | null => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };

/** Form taslağının anahtarı: yeni kayıt "PORTFOY:yeni", düzenleme "PORTFOY:<id>" */
export const formTaslakAnahtari = (tip: string, id?: string | null) => `${ONEK}form:${tip}:${id ?? "yeni"}`;
export const metinTaslakAnahtari = (yer: string) => `${ONEK}metin:${yer}`;

/** Kısa, kararlı iz (taban karşılaştırması için): JSON'un 32 bit FNV-1a özeti */
export function iz(x: unknown): string {
  const s = JSON.stringify(x ?? null);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + ":" + s.length;
}

export function taslakOku<T = unknown>(anahtar: string, simdi: Date = new Date()): Taslak<T> | null {
  const d = depo(); if (!d) return null;
  try {
    const ham = d.getItem(anahtar); if (!ham) return null;
    const t = JSON.parse(ham) as Taslak<T>;
    if (!t || typeof t.zaman !== "string") return null;
    if (simdi.getTime() - new Date(t.zaman).getTime() > TASLAK_OMUR_GUN * 86_400_000) { d.removeItem(anahtar); return null; }
    return t;
  } catch { return null; }
}
export function taslakYaz(anahtar: string, veri: unknown, taban: string | null = null, simdi: Date = new Date()): void {
  const d = depo(); if (!d) return;
  try { d.setItem(anahtar, JSON.stringify({ veri, zaman: simdi.toISOString(), taban } satisfies Taslak)); } catch { /* dolu / gizli sekme: taslaksız devam */ }
}
export function taslakSil(anahtar: string): void { const d = depo(); if (!d) return; try { d.removeItem(anahtar); } catch { /* yoksay */ } }

/** "14:32" / "dün 18:05" / "12.12.2026 09:10" */
export function taslakZamani(iso: string, simdi: Date = new Date()): string {
  const t = new Date(iso);
  const saat = t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const gun = (x: Date) => x.toISOString().slice(0, 10);
  if (gun(t) === gun(simdi)) return "bugün " + saat;
  if (gun(t) === gun(new Date(simdi.getTime() - 86_400_000))) return "dün " + saat;
  return t.toLocaleDateString("tr-TR") + " " + saat;
}

/**
 * Değer değiştikçe (gecikmeli) taslağı yazar. `yaz` false iken yazmaz (ör. forma henüz dokunulmadı).
 * `bos` true ise taslağı siler (metin kutusu boşaltıldı).
 */
export function useOtoTaslak(anahtar: string | null, deger: unknown, yaz: boolean, opt: { taban?: string | null; bos?: boolean; gecikme?: number } = {}): { sil: () => void } {
  const zam = useRef<any>(null);
  const bekleyen = useRef<null | (() => void)>(null);
  const kapali = useRef(false);
  useEffect(() => {
    if (!anahtar || kapali.current) return;
    clearTimeout(zam.current); bekleyen.current = null;
    if (opt.bos) { taslakSil(anahtar); return; }
    if (!yaz) return;
    const taban = opt.taban ?? null;
    bekleyen.current = () => { bekleyen.current = null; taslakYaz(anahtar, deger, taban); };
    zam.current = setTimeout(() => bekleyen.current?.(), opt.gecikme ?? 500);
    zam.current?.unref?.();
  }, [anahtar, deger, yaz, opt.bos]); // eslint-disable-line react-hooks/exhaustive-deps
  // ekrandan hızlı çıkılırsa son yazılan kaybolmasın: bekleyen taslak hemen yazılır
  useEffect(() => () => { clearTimeout(zam.current); if (!kapali.current) bekleyen.current?.(); }, []);
  return {
    /** Kaydedildi ya da vazgeçildi: taslak silinir ve bu ekranda bir daha yazılmaz */
    sil: () => { kapali.current = true; clearTimeout(zam.current); bekleyen.current = null; if (anahtar) taslakSil(anahtar); },
  };
}
