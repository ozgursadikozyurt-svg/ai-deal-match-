/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Kartta eşleşme sayısı · Ana Sayfa'da yetki belgesi uyarısı · İşlemler'de Google yorumu hatırlatması.
 * Kurallar: src/lib/domain/hatirlatma.ts. Hiçbiri görev açmaz; "Tamam / İstedim / Gerek yok" seçimi bu cihazda hatırlanır.
 */
import React, { useState } from "react";
import { useDepo, cx, baslikOf, telYaz } from "./ortak";
import { yetkiUyarilari, yetkiYazisi, yorumBekleyenler, YETKI_UYARI_GUN } from "../src/lib/domain/hatirlatma";

const YETKI_KAPALI = "anahtar-crm-yetki-tamam";
const YORUM_KAPALI = "anahtar-crm-yorum-hatirlatma";
function kumeOku(anahtar: string): Set<string> { try { return new Set(JSON.parse(localStorage.getItem(anahtar) ?? "[]")); } catch { return new Set(); } }
function kumeYaz(anahtar: string, s: Set<string>) { try { localStorage.setItem(anahtar, JSON.stringify([...s].slice(-500))); } catch { /* saklanamazsa yalnızca bu oturumda */ } }

/** Kartta: "🔗 3 uygun portföy" / "🔗 4 uygun talep" / "⚠ Eşleşme yok" */
export function EslesmeSayiPill({ tip, sayi }: { tip: string; sayi: number }) {
  if (!sayi) return <span className="pill es-sayi" title="Bu kayda uyan aktif karşı kayıt yok">⚠ Eşleşme yok</span>;
  return <span className="pill es-sayi p-iyi" title="Uygun (sunulabilir + koşullu) eşleşme sayısı — koparılanlar sayılmaz">🔗 {sayi} uygun {tip === "TALEP" ? "portföy" : "talep"}</span>;
}

/** Ana Sayfa: yetki belgesi bitmek üzere / bitmiş portföyler */
export function YetkiUyarilari() {
  const { d, git } = useDepo();
  const [kapali, setKapali] = useState(() => kumeOku(YETKI_KAPALI));
  const [hepsi, setHepsi] = useState(false);
  const liste = yetkiUyarilari(d.kayitlar as any, new Date(), kapali);
  if (!liste.length) return null;
  const tamam = (id: string, bitis: string) => { const s = new Set(kapali); s.add(`${id}@${bitis}`); kumeYaz(YETKI_KAPALI, s); setKapali(s); };
  const gorunen = hepsi ? liste : liste.slice(0, 3);
  return <section className={cx("kart yetki-uyari", liste.some((x) => x.kalan < 0) ? "kotu" : "uyari")} aria-label="Yetki belgesi uyarısı">
    <div className="satir-ara"><h3>▤ Yetki belgesi ({liste.length})</h3><small className="ipucu">{YETKI_UYARI_GUN} gün içinde bitenler</small></div>
    <ul className="yetki-liste">
      {gorunen.map((x) => { const k = d.kayitlar.find((y) => y.id === x.id)!; return <li key={x.id}>
        <button type="button" className="link-btn" onClick={() => git({ ad: "detay", id: x.id })}><b>{baslikOf(k.veri)}</b></button>
        <span className={cx("pill", x.kalan < 0 ? "p-kotu" : "p-uyari")}>{yetkiYazisi(x.kalan)}</span>
        <small className="ipucu">{new Date(x.bitis + "T12:00:00").toLocaleDateString("tr-TR")}</small>
        <button type="button" className="btn kucuk" title="Yeniledim / gerek yok — bu tarih için bir daha gösterme" onClick={() => tamam(x.id, x.bitis)}>Tamam</button>
      </li>; })}
    </ul>
    {liste.length > 3 && <button type="button" className="link-btn" onClick={() => setHepsi(!hepsi)}>{hepsi ? "Daralt" : `Tümü (${liste.length})`}</button>}
    <p className="ipucu">Yeni bitiş tarihini portföyün Düzenle › Yetki belgesi bölümüne yazınca uyarı kendiliğinden kalkar.</p>
  </section>;
}

export interface YorumIslemi { id: string; tarih: string; baslik: string; taraflar?: { rol: string; ad?: string; telefon?: string | null; kisiId?: string | null }[] }

/** İşlemler ekranı: son 30 günün işlemleri için "müşteriden Google yorumu istediniz mi?" hatırlatması */
export function YorumHatirlatma({ islemler, kisiTel }: { islemler: YorumIslemi[]; kisiTel?: (id: string) => { ad?: string; tel?: string | null } | undefined }) {
  const [kapali, setKapali] = useState(() => kumeOku(YORUM_KAPALI));
  const liste = yorumBekleyenler(islemler, new Date(), kapali);
  if (!liste.length) return null;
  const kapat = (id: string) => { const s = new Set(kapali); s.add(id); kumeYaz(YORUM_KAPALI, s); setKapali(s); };
  return <section className="kart yorum-hatirlatma" aria-label="Google yorumu hatırlatması">
    <div className="satir-ara"><h3>⭐ Google yorumu</h3><small className="ipucu">Hatırlatma · son 30 gün</small></div>
    <p className="ipucu">İşi kapanan müşteriden Google'da yorum istemeyi unutmayın.</p>
    <ul className="yorum-liste">
      {liste.slice(0, 5).map((x) => {
        const musteri = (x.taraflar ?? []).find((t) => t.rol === "ALICI_KIRACI") ?? (x.taraflar ?? [])[0];
        const r = musteri?.kisiId ? kisiTel?.(musteri.kisiId) : undefined;
        const ad = musteri?.ad ?? r?.ad; const tel = musteri?.telefon ?? r?.tel ?? null;
        return <li key={x.id}>
          <span><b>{x.baslik}</b><br /><small className="ipucu">{new Date(x.tarih + "T12:00:00").toLocaleDateString("tr-TR")}{ad ? ` · ${ad}` : ""}{tel ? ` · ${telYaz(tel)}` : ""}</small></span>
          <span className="satir sar">
            <button type="button" className="btn kucuk birincil" onClick={() => kapat(x.id)}>İstedim ✓</button>
            <button type="button" className="btn kucuk" onClick={() => kapat(x.id)}>Gerek yok</button>
          </span>
        </li>;
      })}
    </ul>
    {liste.length > 5 && <p className="ipucu">+{liste.length - 5} işlem daha</p>}
  </section>;
}
