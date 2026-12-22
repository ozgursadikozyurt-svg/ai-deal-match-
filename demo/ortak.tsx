/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Demo — ekranların ortak parçaları: depo bağlamı, küçük bileşenler, eşleşme hesabı, konum öneri kutusu.
 */
import React, { createContext, useContext, useMemo, useRef, useState } from "react";
import { eslesmeOnizle, temelUyum, butceSerbestle, seviyeOf, SEVIYE_ETIKET, SEVIYE_ACIKLAMA, type OnizlemeSonucu, type Uygunluk, type Seviye } from "../src/lib/eslestirme/onizleme";
import { mukerrerleriTopla } from "../src/lib/eslestirme/mukerrer";
import { firsatDegerlendir, type FirsatSonuc } from "../src/lib/eslestirme/firsat";
import { kimOf } from "../src/lib/domain/kim";
import { ilanBaglantisi } from "../src/lib/domain/ilan-no";
import { sureYaz } from "../src/lib/domain/sahipler";
import { etiket, tl } from "./etiketler";
import { BAGLAM, konumOner, lokEtiket, type KonumOnerisi } from "./lokasyon";
import { kalanGun, type DepoDurumu, type Kayit, type Veri, type OrnekHata } from "./depo";
import { sahiplikCozucu } from "./sahiplik";

// ───────── Bağlam ─────────
/** donus: bir formdan "Vazgeç / Kaydet" ile geri dönülüyor — içe aktarma / veri girişi ekranları yüklü dosya ve seçimlerini korur (demo/hafiza.ts) */
export type Ekran = (
  | { ad: "ana" } | { ad: "liste"; tip: "TALEP" | "PORTFOY"; filtre?: any } | { ad: "detay"; id: string }
  | { ad: "form"; tip: "TALEP" | "PORTFOY"; id?: string; taslak?: Partial<Veri>; adayId?: string; geri?: Ekran }
  | { ad: "eslesmeler" } | { ad: "eslesme"; tid: string; pid: string } | { ad: "izleme" }
  | { ad: "veri"; alt?: "metin" | "dosya" | "mesaj" | "wa" | "el" | "gelen"; metin?: string } | { ad: "konumlar" } | { ad: "kisiler" } | { ad: "kisi"; id: string } | { ad: "ayarlar" } | { ad: "baglantilar" } | { ad: "yonetim" } | { ad: "islemler" }
  | { ad: "gelen" } // v3.23 — gelen kutusu (onay bekleyenler)
  | { ad: "suresi" } | { ad: "gorevler" } // v3.26 — süresi yaklaşanlar · tüm görevler
) & { donus?: boolean };
export interface Ctx {
  d: DepoDurumu;
  guncelle: (f: (d: DepoDurumu) => DepoDurumu) => void;
  kayitKaydet: (k: Kayit) => void;
  bildir: (m: string) => void;
  ornekHatalari: OrnekHata[];
  git: (s: Ekran) => void;
  /**
   * v3.16 — bir önceki ekrana dön (geçmiş boşsa `yedek`, o da yoksa Ana Sayfa).
   * v3.36 — `donus`: dönülen ekran içe aktarma / veri girişi ise yüklü dosya ve seçimler korunur. Telefonun / tarayıcının geri
   * tuşu da bunu çağırır (history.pushState ile eşlenir).
   */
  geri: (o?: { donus?: boolean; yedek?: Ekran }) => void;
  /** v3.36 — bulunulan ekranı değiştir (geçmişe eklemeden): formdan Kaydet sonrası detay, Geri ile formun açıldığı yere döner */
  degistir?: (s: Ekran) => void;
  /** v3.16 — geçmişte dönülebilecek ekran var mı (Ana Sayfa'da gizlenir) */
  geriVar: boolean;
  sample: any | null | undefined; // yapay zekâ (undefined = henüz bilinmiyor, null = yok)
}
export const C = createContext<Ctx>(null as any);
export const useDepo = () => useContext(C);

// ───────── Küçük parçalar ─────────
export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");
export function Pill({ ton = "notr", children }: { ton?: string; children: React.ReactNode }) { return <span className={"pill p-" + ton}>{children}</span>; }
/** v3.4 — işlem tipine göre ayırt edilebilir renk: satılık turuncu, kiralık yeşil-mavi, devren mor */
export const islemTonu = (islem?: string | null) => !islem ? "notr" : islem === "SATILIK" ? "satilik" : /KIRALIK/.test(islem) && !/DEVREN/.test(islem) ? "kiralik" : /DEVREN/.test(islem) ? "devren" : "notr";
export function IslemPill({ islem }: { islem?: string | null }) { return <span className={"pill p-" + islemTonu(islem)}>{etiket(islem)}</span>; }

/**
 * v3.4 — Yapay zekâdan JSON al. Bazı görünümlerde `sample.json` yok ("n.json is not a function" hatası):
 * o durumda düz metin istenir ve yanıttaki JSON ayıklanır.
 */
export async function aiJson(sample: any, istem: string, secenek: Record<string, unknown> = {}): Promise<any> {
  if (!sample) throw { code: "yok", message: "Yapay zekâ bu görünümde yok" };
  if (typeof sample.json === "function") return sample.json(istem, secenek);
  const cagir = typeof sample === "function" ? sample : typeof sample.text === "function" ? sample.text : null;
  if (!cagir) throw { code: "yok", message: "Yapay zekâ arayüzü tanınmadı" };
  const r = await cagir(istem + "\n\nYanıtın yalnızca geçerli JSON olsun.", secenek);
  const metin: string = typeof r === "string" ? r : r?.text ?? "";
  const temiz = metin.replace(/```(?:json)?/gi, "").trim();
  const bas = temiz.search(/[\[{]/), son = Math.max(temiz.lastIndexOf("}"), temiz.lastIndexOf("]"));
  if (bas < 0 || son < bas) throw { code: "parse", message: "Yanıtta JSON bulunamadı", text: metin };
  try { return JSON.parse(temiz.slice(bas, son + 1)); } catch { throw { code: "parse", message: "Yanıttaki JSON okunamadı", text: metin }; }
}
export const UYGUNLUK: Record<Uygunluk, { e: string; ton: string }> = { SUNULABILIR: { e: "Sunulabilir", ton: "iyi" }, KOSULLU: { e: "Koşullu", ton: "uyari" }, UYGUN_DEGIL: { e: "Uygun değil", ton: "kotu" } };
/** v3.36 — uyum seviyesi 1–5 (yüzde yerine): ton 5 yeşil · 4 mavi · 3–2 sarı · 1 kırmızı */
export const SEVIYE_TON: Record<Seviye, string> = { 5: "iyi", 4: "orta", 3: "uyari", 2: "uyari", 1: "kotu" };
export const seviyeBaslik = (sv: Seviye) => `${sv}/5 · ${SEVIYE_ETIKET[sv]} — ${SEVIYE_ACIKLAMA[sv]}`;
export function Skor({ s, u }: { s: number; u: Uygunluk }) {
  const sv = seviyeOf(s, u);
  return <div className={"skor s-" + SEVIYE_TON[sv]} title={seviyeBaslik(sv)} aria-label={`Uyum ${sv} / 5, ${SEVIYE_ETIKET[sv]}`}><b>{sv}</b><small>/5</small></div>;
}
/** v3.36 — "Neden 3/5?": seviyeyi düşüren nedenler (motorun gerekçe listesi) */
export function Gerekceler({ s, kisa }: { s: OnizlemeSonucu; kisa?: boolean }) {
  const g = s.gerekceler ?? [];
  if (!g.length) return s.seviye === 5 ? <div className="gerekce-yok">Temel kriterlerin hepsi tuttu.</div> : null;
  return <ul className={"gerekce-liste" + (kisa ? " kisa" : "")}>{(kisa ? g.slice(0, 2) : g).map((x) => <li key={x}>{x}</li>)}{kisa && g.length > 2 ? <li className="soluk">+{g.length - 2} neden daha</li> : null}</ul>;
}
export function TTL({ v }: { v: Veri }) {
  const g = kalanGun(v); if (g == null) return null;
  if (g <= 0) return <Pill ton="kotu">Süresi doldu</Pill>;
  return <Pill ton={g <= 7 ? "kotu" : g <= 14 ? "uyari" : "notr"}>{g} gün</Pill>;
}
export const telYaz = (t?: string | null) => (t ?? "").replace(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/, "+90 $1 $2 $3 $4");
export const tarihYaz = (t?: string | Date | null, saat = false) => t ? new Date(t).toLocaleString("tr-TR", saat ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }) : "—";
/** v3.10 — mülk tipi etiketi; talepte birden çok tip varsa "Dükkan / Mağaza +1" */
export const tipYaz = (v: Partial<Veri>) => `${etiket(v.mulkTipi)}${(v.alternatifMulkTipleri ?? []).length ? ` +${v.alternatifMulkTipleri!.length}` : ""}`;
export const baslikOf = (v: Partial<Veri>) => v.baslik || `${etiket(v.mulkTipi)}${v.odaSayisi ? " " + v.odaSayisi : ""} · ${etiket(v.islemTipi)}`;
const para = (n: number, pb?: string, per?: string) => (pb && pb !== "TRY" ? n.toLocaleString("tr-TR") + " " + etiket(pb) + (per === "AYLIK" ? " / ay" : "") : tl(n, per));
export const fiyatOf = (v: Partial<Veri>) => v.tip === "TALEP"
  ? (v.maxFiyat != null ? "≤ " + para(v.maxFiyat, v.paraBirimi, v.fiyatPeriyodu) : (v as any).butceSerbest ? "Bütçe m²'ye göre" : "Bütçe yok")
  : (v.fiyat != null ? para(v.fiyat, v.paraBirimi, v.fiyatPeriyodu) : "Fiyat yok");
export const m2Of = (v: Partial<Veri>) => v.tip === "TALEP" ? (v.minM2 || v.maxM2 ? `${v.minM2?.toLocaleString("tr-TR") ?? "…"}–${v.maxM2?.toLocaleString("tr-TR") ?? "…"} m²` : "") : v.m2 ? v.m2.toLocaleString("tr-TR") + " m²" : "";
export function oneCikanlar(v: Partial<Veri>): string[] {
  const o = (v.ozellik ?? {}) as any, r: string[] = [];
  if (v.odaSayisi) r.push(v.odaSayisi);
  if (o.elektrikGucuKw) r.push(`${o.elektrikGucuKw} kW`);
  if (o.aracErisimi) r.push(etiket(o.aracErisimi) + (v.tip === "TALEP" ? "+" : ""));
  if (o.rampaSayisi) r.push(`Rampa ×${o.rampaSayisi}`); else if (o.rampa) r.push("Rampa");
  if (o.makasAltiYukseklikM) r.push(`Makas ${o.makasAltiYukseklikM} m`); else if (o.netYukseklikM) r.push(`Yükseklik ${o.netYukseklikM} m`);
  if (o.vincKapasitesiTon) r.push(`Vinç ${o.vincKapasitesiTon} t`);
  if (o.sogukHavaM2) r.push(`Soğuk ${o.sogukHavaM2} m²`); else if (o.sogukHava) r.push("Soğuk hava");
  if (o.vitrin) r.push("Vitrin"); if (o.anaCaddeUzeri) r.push("Ana cadde");
  if (o.siteIcinde) r.push("Site"); if (o.havuz) r.push("Havuz"); if (o.esyaDurumu) r.push(etiket(o.esyaDurumu));
  if (v.krediyeUygun) r.push("Krediye uygun");
  if (o.otelOdaSayisi) r.push(`${o.otelOdaSayisi} oda`);
  if (o.imarDurumu) r.push("İmar: " + etiket(o.imarDurumu));
  if (o.ruhsatDurumu) r.push(etiket(o.ruhsatDurumu));
  return r.slice(0, 6);
}
export const enumYaz = (s: string) => s.replace(/\b[A-Z][A-Z_]{2,}\b/g, (x) => (x === "TIR" ? x : etiket(x)));
/**
 * v3.37 — ilan numarası çipi (portföy kartı, eşleşme kartı, detay): "İlan 1346793126". `baglanti` verilirse sahibinden'de açılır
 * (kart düğmelerinin içinde bağlantı olmaz — iç içe tıklanabilir öğe olmasın diye yalnızca metin).
 */
export function IlanNoCip({ v, baglanti = false }: { v: { portalIlanNo?: string | null; portalUrl?: string | null; veriKanali?: string | null }; baglanti?: boolean }) {
  const no = String(v.portalIlanNo ?? "").trim();
  if (!no) return null;
  const url = baglanti ? ilanBaglantisi(v) : null;
  return url ? <a className="ilan-no" href={url} target="_blank" rel="noopener noreferrer" title="İlanı portalda aç" onClick={(e) => e.stopPropagation()}>İlan {no} ↗</a>
    : <span className="ilan-no" title="İlan numarası">İlan {no}</span>;
}

/** v3.38 — durum çipi: "Pasif · 3 aydır" (durum tarihi biliniyorsa) */
export function DurumPill({ v }: { v: { durum: string; durumTarihi?: unknown } }) {
  if (v.durum === "ACTIVE") return null;
  const t = v.durumTarihi ? new Date(v.durumTarihi as any).getTime() : NaN;
  return <Pill>{etiket(v.durum)}{Number.isFinite(t) ? ` · ${sureYaz(t)}` : ""}</Pill>;
}

export function Kopyala({ metin, etiketi = "Kopyala" }: { metin: string; etiketi?: string }) {
  const [ok, setOk] = useState(false);
  return <button className="btn kucuk" onClick={() => { navigator.clipboard?.writeText(metin).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); }).catch(() => {}); }}>{ok ? "Kopyalandı" : etiketi}</button>;
}
/** Açılır-kapanır bölüm (varsayılan kapalı; özet satırı kapalıyken de bilgi verir) */
export function Bolum({ baslik, ozet, acik = false, children, id }: { baslik: string; ozet?: React.ReactNode; acik?: boolean; children: React.ReactNode; id?: string }) {
  return <details className="kart bolum" open={acik} id={id}><summary><span className="bolum-baslik">{baslik}</span>{ozet ? <span className="bolum-ozet">{ozet}</span> : null}</summary><div className="bolum-ic">{children}</div></details>;
}

// ───────── Eşleşme hesabı ─────────
/** f: v3.19 fırsat önceliği — kim ↔ kim (mülk sahibi/müşteri öncelikli, emlakçı↔emlakçı ikinci planda) */
export interface Eslesme { t: Kayit; p: Kayit; s: OnizlemeSonucu; f: FirsatSonuc; /** v3.27 — aynı ilanın diğer kayıtları (tek satırda gösterilir) */ kopyalar?: Kayit[] }
/**
 * v3.40 — HIZ: eşleşme hesabı (her talep × her portföy) eskiden her ekranda, ekran her açıldığında yeniden yapılıyordu
 * (Talepler, Portföyler, Eşleşmeler, Ana Sayfa ayrı ayrı); bir notu kaydetmek de hepsini baştan hesaplatıyordu.
 * Şimdi (1) sonuç ekranlar arasında ORTAK önbellekte tutulur, girdiler aynı kaldıkça yeniden hesaplanmaz;
 * (2) bir kayıt değişince yalnızca o kaydın çiftleri yeniden hesaplanır (çift önbelleği kayıtların `veri` nesnesine bağlıdır).
 * v3.40 — "az verili" eşleşmeler (güven DÜŞÜK: talepte ya da portföyde ölçülebilen kriter çok az) hiç oluşturulmaz.
 */
interface CiftSonucu { s: OnizlemeSonucu; f: FirsatSonuc }
interface CiftKaydi { tok: object; ts: unknown; ps: unknown; kt: unknown; kp: unknown; r: CiftSonucu | null }
const CIFT_ONBELLEK = new WeakMap<object, WeakMap<object, CiftKaydi>>();
let BAGLAM_TOK: object = {};
let ESLESME_ORTAK: { girdi: unknown[]; sonuc: Eslesme[] } | null = null;
const ayniGirdi = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((x, i) => x === b[i]);

function eslesmeleriHesapla(d: DepoDurumu): Eslesme[] {
  const gun = new Date().toDateString();
  const girdi: unknown[] = [d.kayitlar, d.kisiler, d.ogrenilen, d.ayarlar.sahiplik, d.ayarlar.paylasim, gun];
  if (ESLESME_ORTAK && ayniGirdi(ESLESME_ORTAK.girdi, girdi)) return ESLESME_ORTAK.sonuc;
  // bağlam (öğrenilen konumlar, sahiplik, paylaşım, gün) değiştiyse tüm çift sonuçları geçersizdir
  const g = ESLESME_ORTAK?.girdi;
  if (!g || g[2] !== girdi[2] || g[3] !== girdi[3] || g[4] !== girdi[4] || g[5] !== girdi[5]) BAGLAM_TOK = {};
  const tok = BAGLAM_TOK;
  const aktif = d.kayitlar.filter((k) => k.veri.durum === "ACTIVE");
  const T = aktif.filter((k) => k.veri.tip === "TALEP"), P = aktif.filter((k) => k.veri.tip === "PORTFOY");
  const r: Eslesme[] = [];
  const kimler = new Map<string, ReturnType<typeof kimOf>>();
  const kim = (k: Kayit) => { let x = kimler.get(k.id); if (!x) { x = kimOf(k.veri as any, d.kisiler); kimler.set(k.id, x); } return x; };
  // v3.22.1 — ★ Benim / ◆ Ofisim olan taraf fırsat önceliğine girer (src/lib/eslestirme/firsat.ts)
  const sc = sahiplikCozucu(d), sahipler = new Map<string, "BENIM" | "OFIS" | null>();
  const sahip = (k: Kayit) => { if (!sahipler.has(k.id)) sahipler.set(k.id, sc(k.veri).tur); return sahipler.get(k.id)!; };
  for (const t of T) {
    let satir = CIFT_ONBELLEK.get(t.veri as object);
    if (!satir) { satir = new WeakMap(); CIFT_ONBELLEK.set(t.veri as object, satir); }
    const kt = kim(t).tur, ts = sahip(t);
    for (const p of P) {
      const kp = kim(p).tur, ps = sahip(p);
      let c = satir.get(p.veri as object);
      if (!c || c.tok !== tok || c.ts !== ts || c.ps !== ps || c.kt !== kt || c.kp !== kp) {
        let sonuc: CiftSonucu | null = null;
        if (temelUyum(t.veri as any, p.veri as any)) {
          const f = firsatDegerlendir(kt, kp, { islemTipi: String(p.veri.islemTipi), fiyat: p.veri.fiyat ?? null, butce: t.veri.maxFiyat ?? null, talepSahip: ts, portfoySahip: ps });
          sonuc = { s: eslesmeOnizle(butceSerbestle(t.veri as any, ts === "BENIM"), p.veri as any, BAGLAM), f }; // v3.38
        }
        c = { tok, ts, ps, kt, kp, r: sonuc }; satir.set(p.veri as object, c);
      }
      // v3.40 — az verili (güven DÜŞÜK) eşleşme listeye hiç girmez
      if (c.r && c.r.s.guven?.seviye !== "DUSUK") r.push({ t, p, s: c.r.s, f: c.r.f });
    }
  }
  const sira: Record<Uygunluk, number> = { SUNULABILIR: 0, KOSULLU: 1, UYGUN_DEGIL: 2 };
  // v3.38 — önce uygunluk, sonra uyum (seviye → skor): kriterleri dolu ve iyi tutan eşleşmeler en üstte; fırsat kademesi yalnızca eşitlikte
  // (Özgür, 21 Eki 2026: "iyi değerleri oluşanları puanları önce yukarıdan sıralamalısın"). v3.27 — mükerrer portföyler tek satır.
  const sonuc = mukerrerleriTopla(r.sort((a, b) => sira[a.s.uygunluk] - sira[b.s.uygunluk] || b.s.seviye - a.s.seviye || b.s.skor - a.s.skor || b.f.sira - a.f.sira));
  ESLESME_ORTAK = { girdi, sonuc };
  return sonuc;
}

/** v3.8: koparılan eşleşmeler (durum REDDEDILDI) varsayılan olarak hariç; Eşleşmeler ekranı ve eşleşme detayı dahil eder */
export function useEslesmeler(koparilanDahil = false): Eslesme[] {
  const { d } = useDepo();
  const tum = useMemo(() => eslesmeleriHesapla(d), [d.kayitlar, d.kisiler, d.ogrenilen, d.ayarlar.sahiplik, d.ayarlar.paylasim]);
  return useMemo(() => (koparilanDahil ? tum : tum.filter((e) => d.eslesmeNotlari[`${e.t.id}~${e.p.id}`]?.durum !== "REDDEDILDI")), [tum, d.eslesmeNotlari, koparilanDahil]);
}
export const eKey = (tid: string, pid: string) => `${tid}~${pid}`;

/**
 * v3.54 — kayıt başına uygun karşı taraf sayısı (talep → kaç portföy, portföy → kaç talep / alıcı).
 * Sayılan: koparılmamış ve "Uygun değil" olmayan (Sunulabilir + Koşullu) eşleşmeler; aynı karşı kayıt bir kez sayılır.
 * Eşleşme listesi değişmedikçe bir kez hesaplanır (yüzlerce kart aynı haritayı paylaşır).
 */
export function eslesmeSayilariHesapla(es: Eslesme[], notlar: Record<string, { durum?: string } | undefined> = {}): Map<string, number> {
  const kume = new Map<string, Set<string>>();
  const ekle = (a: string, b: string) => { let s = kume.get(a); if (!s) kume.set(a, (s = new Set())); s.add(b); };
  for (const e of es) {
    if (e.s.uygunluk === "UYGUN_DEGIL" || notlar[eKey(e.t.id, e.p.id)]?.durum === "REDDEDILDI") continue;
    ekle(e.t.id, e.p.id); ekle(e.p.id, e.t.id);
  }
  return new Map([...kume].map(([k, s]) => [k, s.size]));
}
let SAYAC_ORTAK: { es: Eslesme[]; notlar: unknown; sonuc: Map<string, number> } | null = null;
export function useEslesmeSayilari(): Map<string, number> {
  const { d } = useDepo();
  const tum = useMemo(() => eslesmeleriHesapla(d), [d.kayitlar, d.kisiler, d.ogrenilen, d.ayarlar.sahiplik, d.ayarlar.paylasim]);
  return useMemo(() => {
    if (SAYAC_ORTAK && SAYAC_ORTAK.es === tum && SAYAC_ORTAK.notlar === d.eslesmeNotlari) return SAYAC_ORTAK.sonuc;
    const sonuc = eslesmeSayilariHesapla(tum, d.eslesmeNotlari as any);
    SAYAC_ORTAK = { es: tum, notlar: d.eslesmeNotlari, sonuc };
    return sonuc;
  }, [tum, d.eslesmeNotlari]);
}

// ───────── Konum öneri kutusu (yazdıkça öneri) ─────────
const TUR_ETIKET: Record<KonumOnerisi["tur"], string> = { IL: "İl", ILCE: "İlçe", MAHALLE: "Mahalle", ALTBOLGE: "Alt bölge", REFERANS: "Referans", YAZIM: "Yazım" };
export function KonumSecici({ onSec, placeholder = "Konum yazın: Hurma, Işıklar, Kundu…", id, otoOdak = false, onEnterMetin }: { onSec: (o: KonumOnerisi) => void; placeholder?: string; id?: string; otoOdak?: boolean; onEnterMetin?: (metin: string) => void }) {
  const [q, setQ] = useState("");
  const [aktif, setAktif] = useState(0);
  const [acik, setAcik] = useState(false);
  const liste = useMemo(() => konumOner(q, 8), [q]);
  const kutu = useRef<HTMLInputElement>(null);
  const sec = (o: KonumOnerisi) => { onSec(o); setQ(""); setAcik(false); setAktif(0); kutu.current?.focus(); };
  return <div className="konum-secici">
    <input ref={kutu} id={id} autoFocus={otoOdak} role="combobox" aria-expanded={acik && liste.length > 0} aria-autocomplete="list" placeholder={placeholder} value={q} autoComplete="off"
      onChange={(e) => { setQ(e.target.value); setAcik(true); setAktif(0); }} onFocus={() => setAcik(true)} onBlur={() => setTimeout(() => setAcik(false), 150)}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setAktif((a) => Math.min(a + 1, liste.length - 1)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setAktif((a) => Math.max(a - 1, 0)); }
        else if (e.key === "Enter") { e.preventDefault(); if (liste[aktif] && acik) sec(liste[aktif]); else if (onEnterMetin && q.trim()) { onEnterMetin(q); setQ(""); } }
        else if (e.key === "Escape") setAcik(false);
      }} />
    {acik && liste.length > 0 && <ul className="oneri-liste" role="listbox">
      {liste.map((o, i) => <li key={o.anahtar} role="option" aria-selected={i === aktif} className={cx(i === aktif && "on")} onMouseDown={(e) => { e.preventDefault(); sec(o); }} onMouseEnter={() => setAktif(i)}>
        <b>{o.etiket}</b><span>{o.alt}</span><small className={"tur t-" + o.tur}>{TUR_ETIKET[o.tur]}</small></li>)}
    </ul>}
    {acik && q.trim().length >= 2 && !liste.length && <div className="oneri-bos">Eşleşen yer yok{onEnterMetin ? " — Enter'a basarsanız ifade 'Konum öğrenme' listesine eklenir" : ""}.</div>}
  </div>;
}
export { lokEtiket };