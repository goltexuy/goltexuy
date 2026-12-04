-- AlterTable: rename category -> collection, add product_type, ensure sport default
ALTER TABLE "products" RENAME COLUMN "category" TO "collection";
ALTER TABLE "products" ALTER COLUMN "collection" SET DEFAULT 'actual';
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "product_type" VARCHAR(40) NOT NULL DEFAULT 'camiseta';

-- Normalize existing products
UPDATE "products" SET "product_type" = 'camiseta' WHERE "product_type" = '' OR "product_type" IS NULL;
UPDATE "products" SET "sport" = 'futbol' WHERE "sport" = '' OR "sport" IS NULL;

-- Map collection values:
-- uruguay -> selecciones
-- retros -> retro
-- actuales -> actual
-- clubes -> clubes-uy (for Uruguayan clubs) or clubes-int (for international clubs)
UPDATE "products"
SET "collection" = CASE
  WHEN LOWER(TRIM("collection")) = 'uruguay' THEN 'selecciones'
  WHEN LOWER(TRIM("collection")) = 'retros' THEN 'retro'
  WHEN LOWER(TRIM("collection")) = 'actuales' THEN 'actual'
  WHEN LOWER(TRIM("collection")) = 'clubes' THEN
    CASE
      WHEN LOWER("team") ~ '(peñarol|penarol|nacional|defensor|danubio|liverpool.*uru|wanderers|river plate uy|cerro|fénix|fenix|plaza colonia|torque|racing.*uru|uruguay)' THEN 'clubes-uy'
      ELSE 'clubes-int'
    END
  WHEN LOWER(TRIM("collection")) IN ('selecciones', 'clubes-uy', 'clubes-int', 'retro', 'actual') THEN LOWER(TRIM("collection"))
  ELSE 'actual'
END;

-- Unify duplicate Noruega 2026 Braut Haaland #9 products: keep CAM-NORUEGA-2026-BRAUT-HAALAND-9 ($2.300 UYU) active, deactivate v2 and v3
UPDATE "products"
SET "active" = false
WHERE "id" IN ('noruega-2026-braut-haaland-9-v2', 'noruega-2026-braut-haaland-9-v3')
   OR "slug" IN ('noruega-2026-braut-haaland-9-v2', 'noruega-2026-braut-haaland-9-v3');

-- Clean obvious brand mentions from customer-facing product descriptions
UPDATE "products"
SET "description" = TRIM(
  REGEXP_REPLACE(
    REGEXP_REPLACE("description", ',\s*marca\s+(Nike|Adidas|Puma|Umbro|Kappa|Joma|Macron|New Balance|Under Armour|Reebok|Le Coq Sportif)\b', '', 'gi'),
    '\bmarca\s+(Nike|Adidas|Puma|Umbro|Kappa|Joma|Macron|New Balance|Under Armour|Reebok|Le Coq Sportif)\s*,?\s*', '', 'gi'
  )
)
WHERE "description" ~* '\bmarca\s+(Nike|Adidas|Puma|Umbro|Kappa|Joma|Macron|New Balance|Under Armour|Reebok|Le Coq Sportif)\b';

-- Update indexes on products
DROP INDEX IF EXISTS "products_category_active_idx";
CREATE INDEX IF NOT EXISTS "products_collection_active_idx" ON "products"("collection", "active");
CREATE INDEX IF NOT EXISTS "products_product_type_active_idx" ON "products"("product_type", "active");
CREATE INDEX IF NOT EXISTS "products_sport_active_idx" ON "products"("sport", "active");

-- CreateTable: subscribers (Club Goltex)
CREATE TABLE IF NOT EXISTS "subscribers" (
    "id" TEXT NOT NULL,
    "nombre" VARCHAR(160) NOT NULL,
    "email" VARCHAR(200) NOT NULL,
    "whatsapp" VARCHAR(60),
    "favorito" VARCHAR(160),
    "consentimiento" BOOLEAN NOT NULL DEFAULT false,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "origen" VARCHAR(80) NOT NULL DEFAULT 'club-goltex-home',
    "unsubscribedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscribers_email_key" ON "subscribers"("email");
CREATE INDEX IF NOT EXISTS "subscribers_createdAt_idx" ON "subscribers"("createdAt" DESC);
