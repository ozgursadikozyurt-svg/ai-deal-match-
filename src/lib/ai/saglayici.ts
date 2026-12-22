/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * Yapay zekâ sağlayıcı istemcisi — tek bir "OpenAI uyumlu" sohbet çağrısı. Gemini, Groq, Cerebras, Mistral, OpenRouter ve OpenAI
 * aynı biçimi kabul ettiği için sağlayıcı değiştirmek kod değişikliği gerektirmez (Ayarlar › Yapay zekâ + AI_API_KEY).
 * Yanıt her zaman JSON nesnesi olarak istenir; doğrulamayı çağıran yapar (AiParseCiktiSchema).
 */
import { AI_SAGLAYICILAR, type AiAyar } from "../domain/ayarlar";

export class AiHatasi extends Error {
  constructor(public kod: "ANAHTAR_YOK" | "AYAR_EKSIK" | "SINIR" | "YETKI" | "SAGLAYICI" | "ZAMAN_ASIMI" | "JSON", mesaj: string, public durum?: number) { super(mesaj); }
}
type Getir = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

/** Model yanıtındaki JSON'u çıkarır (```json çitleri ve baştaki/sondaki açıklamalar atılır). */
export function jsonCikar(metin: string): unknown {
  const t = metin.replace(/```(?:json)?/gi, "").trim();
  const a = t.search(/[\[{]/), b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (a < 0 || b < a) throw new AiHatasi("JSON", "Yanıtta JSON bulunamadı");
  try { return JSON.parse(t.slice(a, b + 1)); } catch { throw new AiHatasi("JSON", "Yanıttaki JSON okunamadı"); }
}

/**
 * v3.46 — GÜVENLİK: AI_API_KEY (platformun anahtarı) yalnızca bilinen sağlayıcıların adreslerine gönderilir.
 * Eskiden adres (tabanUrl) ayardan ya da /api/ai/dene gövdesinden olduğu gibi alınıyordu: giriş yapmış herhangi bir kullanıcı
 * kendi sunucusunun adresini yazıp anahtarı ele geçirebilirdi. Ek adres gerekirse Cloudflare değişkeni AI_IZINLI_ALANLAR
 * (virgülle ayrılmış alan adları, ör. "api.together.xyz") ile açılır.
 */
export function aiAdresiIzinli(tabanUrl: string, ek: string | undefined = (globalThis as any).process?.env?.AI_IZINLI_ALANLAR): boolean {
  let u: URL;
  try { u = new URL(tabanUrl); } catch { return false; }
  if (u.protocol !== "https:" || u.username || u.password) return false;
  const izinli = new Set(Object.values(AI_SAGLAYICILAR).map((s) => { try { return s.tabanUrl ? new URL(s.tabanUrl).hostname : ""; } catch { return ""; } }).filter(Boolean));
  for (const a of (ek ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean)) izinli.add(a);
  return izinli.has(u.hostname.toLowerCase());
}

/**
 * v3.52 — Geçici sağlayıcı hataları (503 "high demand", 500/502/504, zaman aşımı, 429 dakika sınırı) artık işi durdurmaz:
 *  1) aynı model kısa bekleyişle bir kez daha denenir,
 *  2) Gemini'de hâlâ olmuyorsa yedek modellere geçilir (Google'da yoğunluk ve kota MODEL BAŞINADIR; biri doluyken diğeri genelde boştur).
 * Yetki / ayar / JSON hataları denenmez (tekrar denemek düzeltmez). Toplam süre `toplamMs` ile sınırlı (Supabase fonksiyonu 150 sn).
 * Yanıtın hangi modelden geldiği `sonModel` ile döner (arayüzde bilgi için).
 */
export const GEMINI_YEDEK_MODELLER = ["gemini-3.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-flash"];
const geciciMi = (e: unknown) => e instanceof AiHatasi && (e.kod === "ZAMAN_ASIMI" || e.kod === "SINIR" || (e.kod === "SAGLAYICI" && (e.durum == null || e.durum >= 500)));
export async function aiJsonIsteDayanikli(
  ayar: AiAyar, anahtar: string | undefined, istem: string,
  s: { sistem?: string; getir?: Getir; zamanAsimiMs?: number; toplamMs?: number; bekle?: (ms: number) => Promise<void>; yedekler?: string[] } = {},
): Promise<{ sonuc: unknown; sonModel: string; deneme: number }> {
  const bekle = s.bekle ?? ((ms: number) => new Promise<void>((c) => setTimeout(c, ms)));
  const bitis = Date.now() + (s.toplamMs ?? 110_000);
  const gemini = /generativelanguage\.googleapis\.com/.test(ayar.tabanUrl ?? "");
  const yedek = (s.yedekler ?? (gemini ? GEMINI_YEDEK_MODELLER : [])).filter((m) => m !== ayar.model);
  const plan: { model: string; once: number }[] = [{ model: ayar.model, once: 0 }, { model: ayar.model, once: 2500 }, ...yedek.map((model) => ({ model, once: 0 }))];
  let son: unknown, deneme = 0;
  for (const adim of plan) {
    if (adim.once) { if (Date.now() + adim.once + 5000 > bitis) break; await bekle(adim.once); }
    const kalan = bitis - Date.now();
    if (kalan < 5000) break;
    deneme++;
    try {
      const sonuc = await aiJsonIste({ ...ayar, model: adim.model }, anahtar, istem, { sistem: s.sistem, getir: s.getir, zamanAsimiMs: Math.min(s.zamanAsimiMs ?? 45_000, kalan) });
      return { sonuc, sonModel: adim.model, deneme };
    } catch (e) {
      son = e;
      // yedek model bu hesapta yoksa (404 / 400 "model not found") sıradakine geç
      const modelYok = e instanceof AiHatasi && adim.model !== ayar.model && (e.durum === 404 || (e.durum === 400 && /model/i.test(e.message)));
      if (!geciciMi(e) && !modelYok) throw e;
    }
  }
  if (son instanceof AiHatasi && geciciMi(son)) throw new AiHatasi(son.kod, `Yapay zekâ sağlayıcısı şu an yoğun (${deneme} deneme, yedek modeller dahil). Birkaç dakika sonra yeniden deneyin. Son yanıt: ${son.message.slice(0, 160)}`, son.durum);
  throw son;
}

export async function aiJsonIste(ayar: AiAyar, anahtar: string | undefined, istem: string, s: { sistem?: string; getir?: Getir; zamanAsimiMs?: number } = {}): Promise<unknown> {
  if (!anahtar) throw new AiHatasi("ANAHTAR_YOK", "AI_API_KEY tanımlı değil");
  if (!ayar.tabanUrl || !ayar.model) throw new AiHatasi("AYAR_EKSIK", "Yapay zekâ adresi ya da model adı boş");
  if (!aiAdresiIzinli(ayar.tabanUrl)) throw new AiHatasi("AYAR_EKSIK", "Bu yapay zekâ adresi izinli değil: anahtar yalnızca bilinen sağlayıcılara (Gemini, Groq, Cerebras, Mistral, OpenRouter, OpenAI) gönderilir");
  const getir = s.getir ?? (fetch as unknown as Getir);
  const kontrol = new AbortController();
  const zaman = setTimeout(() => kontrol.abort(), s.zamanAsimiMs ?? 30_000);
  try {
    const r = await getir(ayar.tabanUrl.replace(/\/+$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${anahtar}` },
      body: JSON.stringify({ model: ayar.model, temperature: 0, response_format: { type: "json_object" }, messages: [...(s.sistem ? [{ role: "system", content: s.sistem }] : []), { role: "user", content: istem }] }),
      signal: kontrol.signal,
    });
    const govde = await r.text();
    if (!r.ok) throw new AiHatasi(r.status === 429 ? "SINIR" : r.status === 401 || r.status === 403 ? "YETKI" : "SAGLAYICI", `Sağlayıcı ${r.status} döndürdü: ${govde.slice(0, 200)}`, r.status);
    let icerik: unknown;
    try { icerik = JSON.parse(govde)?.choices?.[0]?.message?.content; } catch { throw new AiHatasi("JSON", "Sağlayıcı yanıtı okunamadı"); }
    if (typeof icerik !== "string" || !icerik.trim()) throw new AiHatasi("JSON", "Sağlayıcı boş yanıt döndürdü");
    return jsonCikar(icerik);
  } catch (e) {
    if (e instanceof AiHatasi) throw e;
    if ((e as { name?: string })?.name === "AbortError") throw new AiHatasi("ZAMAN_ASIMI", "Yapay zekâ zamanında yanıt vermedi");
    throw new AiHatasi("SAGLAYICI", String((e as Error)?.message ?? e));
  } finally { clearTimeout(zaman); }
}