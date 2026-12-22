/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * 🎤 Sesle doldur — tarayıcının kendi konuşma tanıması (Web Speech API, tr-TR). Ücretsiz; sunucuya ve yapay zekâya gitmez.
 *
 * Konuşulan metin, mevcut metnin SONUNA eklenir (silmez). Chrome / Edge / Android / iPhone Safari destekler;
 * desteklemeyen tarayıcıda (ör. Firefox) düğme hiç görünmez. Mikrofon izni ilk kullanımda tarayıcı tarafından sorulur.
 */
import React, { useEffect, useRef, useState } from "react";

type Tanima = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};

/** Tarayıcının konuşma tanıma sınıfı; yoksa null */
export function tanimaSinifi(): (new () => Tanima) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const sesDestekleniyor = () => tanimaSinifi() != null;

/** Var olan metnin sonuna konuşulanı ekler: araya tek boşluk (satır sonundaysa boşluk yok), baştaki/sondaki boşluk atılır. */
export function sesEkle(mevcut: string, soylenen: string): string {
  const s = soylenen.replace(/\s+/g, " ").trim();
  if (!s) return mevcut;
  if (!mevcut) return s;
  return /[\s\n]$/.test(mevcut) ? mevcut + s : mevcut + " " + s;
}

/** Hata kodunu kullanıcıya söylenecek Türkçe cümleye çevirir */
export function sesHataMesaji(kod: string, ua: string = typeof navigator === "undefined" ? "" : navigator.userAgent): string {
  const android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua);
  if (kod === "not-allowed") {
    if (android) return "Mikrofon izni yok — telefon Ayarlar › Uygulamalar › Chrome › İzinler › Mikrofon'u açın; sonra Chrome › Ayarlar › Site ayarları › Mikrofon'da anahtarcrm.com'a izin verin.";
    if (ios) return "Mikrofon izni yok — iPhone Ayarlar › Safari › Mikrofon › İzin Ver (ve Ayarlar › Gizlilik › Konuşma Tanıma'da Safari açık olsun).";
    return "Mikrofon izni verilmedi — adres çubuğunun solundaki simgeden mikrofona izin verin.";
  }
  if (kod === "service-not-allowed") return android
    ? "Telefonun konuşma tanıma hizmeti kapalı — Ayarlar › Uygulamalar › Google › İzinler › Mikrofon'u açın."
    : "Konuşma tanıma hizmeti bu cihazda kapalı.";
  if (kod === "no-speech") return "Ses duyulmadı — yeniden deneyin.";
  if (kod === "audio-capture") return "Mikrofon bulunamadı.";
  if (kod === "network") return "Konuşma tanıma için internet bağlantısı gerekiyor.";
  return "Sesle giriş durdu — yeniden deneyin.";
}

/**
 * Mikrofon düğmesi. `ekle(metin)` her kesinleşen cümlede çağrılır.
 * Dinlerken düğme "● Dinliyor" olur; yeniden basınca durur. Ekrandan çıkınca kendiliğinden durur.
 */
export function SesDugmesi({ ekle, bildir, kucuk = false, etiket = "Sesle doldur" }: { ekle: (metin: string) => void; bildir?: (m: string) => void; kucuk?: boolean; etiket?: string }) {
  const [dinliyor, setDinliyor] = useState(false);
  const [ara, setAra] = useState("");
  const tanima = useRef<Tanima | null>(null);
  const ekleRef = useRef(ekle);
  ekleRef.current = ekle;
  useEffect(() => () => { try { tanima.current?.abort(); } catch { /* yoksay */ } }, []);
  const Sinif = tanimaSinifi();
  if (!Sinif) return null;

  const durdur = () => { try { tanima.current?.stop(); } catch { /* yoksay */ } };
  const baslat = () => {
    let t: Tanima;
    try { t = new Sinif(); } catch { bildir?.("Bu tarayıcı sesle girişi desteklemiyor."); return; }
    t.lang = "tr-TR"; t.continuous = true; t.interimResults = true;
    t.onresult = (e: any) => {
      let gecici = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) ekleRef.current(String(r[0]?.transcript ?? ""));
        else gecici += r[0]?.transcript ?? "";
      }
      setAra(gecici);
    };
    t.onerror = (e: any) => { if (e?.error !== "aborted") bildir?.(sesHataMesaji(String(e?.error ?? ""))); };
    t.onend = () => { setDinliyor(false); setAra(""); tanima.current = null; };
    tanima.current = t;
    try { t.start(); setDinliyor(true); } catch { setDinliyor(false); bildir?.("Sesle giriş başlatılamadı."); }
  };

  return <span className="ses-sar">
    <button type="button" className={"ses-dugme" + (kucuk ? " kucuk" : "") + (dinliyor ? " dinliyor" : "")} aria-pressed={dinliyor}
      aria-label={dinliyor ? "Dinlemeyi durdur" : etiket} title={dinliyor ? "Durdurmak için dokunun" : etiket + " (Türkçe)"}
      onClick={() => (dinliyor ? durdur() : baslat())}>
      {dinliyor ? <><i className="ses-nokta" aria-hidden="true" />Dinliyor</> : <>🎤{kucuk ? "" : " " + etiket}</>}
    </button>
    {dinliyor && ara && <small className="ses-ara" aria-live="polite">{ara}</small>}
  </span>;
}
