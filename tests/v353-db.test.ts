/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026
 * v3.53 — /api/durum?parca=kayit: ilk sayfa toplamı verir; paralel sayfalar birleşince tüm kayıtlar tam ve tekrarsız
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { SADECE_TEST_baglamiSabitle, VARSAYILAN_OFIS_ID, VARSAYILAN_KULLANICI_ID, istemciyiSarmala } from "../src/lib/kiracilik";
import { durumParcasiGetir } from "../src/lib/services/durum";
SADECE_TEST_baglamiSabitle({ ofisId: VARSAYILAN_OFIS_ID, kullaniciId: VARSAYILAN_KULLANICI_ID, rol: "OFIS_YONETICISI", eposta: "test@anahtar.local" });
const prisma = istemciyiSarmala(new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 1 }) }));

test("ilk kayıt sayfası toplam sayıyı verir, diğerleri vermez; sayfalar birleşince toplam kadar ve tekrarsız", async () => {
  const toplam = await prisma.kayit.count();
  const al = 3;
  const ilk: any = await durumParcasiGetir(prisma as any, "kayit", 0, al);
  assert.equal(ilk.toplam, toplam);
  const ids = new Set<string>(ilk.kayitlar.map((k: any) => k.id));
  const atlamalar: number[] = []; for (let a = al; a < toplam; a += al) atlamalar.push(a);
  const sayfalar: any[] = await Promise.all(atlamalar.map((a) => durumParcasiGetir(prisma as any, "kayit", a, al)));
  for (const s of sayfalar) { assert.equal(s.toplam, undefined); for (const k of s.kayitlar) ids.add(k.id); }
  assert.equal(ids.size, toplam);
});
