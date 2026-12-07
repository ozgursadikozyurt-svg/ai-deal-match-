-- Anahtar CRM v3.50 · 7 Aralık 2026 — portföy dosyaları (kayit_belge): PDF, broşür, tapu, ruhsat, plan…
-- Dosyalar Supabase Storage'da özel "belge" kovasında (ilk yüklemede kendiliğinden açılır); burada yalnızca künye + yol.
CREATE TABLE IF NOT EXISTS "kayit_belge" (
    "id" TEXT NOT NULL,
    "ofisId" TEXT NOT NULL DEFAULT '',
    "kayitId" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "kategori" TEXT NOT NULL DEFAULT 'DIGER',
    "depoYolu" TEXT NOT NULL,
    "icerikTuru" TEXT NOT NULL,
    "boyut" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kayit_belge_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "kayit_belge_kayitId_createdAt_idx" ON "kayit_belge"("kayitId", "createdAt");
CREATE INDEX IF NOT EXISTS "kayit_belge_ofisId_idx" ON "kayit_belge"("ofisId");
ALTER TABLE "kayit_belge" ADD CONSTRAINT "kayit_belge_kayitId_fkey" FOREIGN KEY ("kayitId") REFERENCES "kayit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "kayit_belge" ADD CONSTRAINT "kayit_belge_ofisId_fkey" FOREIGN KEY ("ofisId") REFERENCES "ofis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- v3.14 kuralı: RLS açık, politika yok (Supabase REST erişemez; yalnızca sunucu)
ALTER TABLE "kayit_belge" ENABLE ROW LEVEL SECURITY;
