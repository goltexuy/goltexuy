-- CreateTable
CREATE TABLE "products" (
    "uid" TEXT NOT NULL,
    "id" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(160),
    "title" VARCHAR(200) NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "availability" VARCHAR(32) NOT NULL DEFAULT '',
    "condition" VARCHAR(32) NOT NULL DEFAULT '',
    "price" VARCHAR(64) NOT NULL DEFAULT '',
    "price_uyu" INTEGER,
    "link" TEXT NOT NULL DEFAULT '',
    "image_link" TEXT NOT NULL DEFAULT '',
    "brand" VARCHAR(100) NOT NULL DEFAULT '',
    "team" VARCHAR(120) NOT NULL DEFAULT '',
    "season" VARCHAR(40) NOT NULL DEFAULT '',
    "player_number" VARCHAR(100) NOT NULL DEFAULT '',
    "category" VARCHAR(60) NOT NULL DEFAULT '',
    "sport" VARCHAR(60) NOT NULL DEFAULT 'futbol',
    "kit_version" VARCHAR(60) NOT NULL DEFAULT '',
    "delivery_mode" VARCHAR(60) NOT NULL DEFAULT '',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "source_ref" TEXT NOT NULL DEFAULT '',
    "google_product_category" VARCHAR(255) NOT NULL DEFAULT '',
    "fb_product_category" VARCHAR(255) NOT NULL DEFAULT '',
    "quantity_to_sell_on_facebook" VARCHAR(32) NOT NULL DEFAULT '',
    "sale_price" VARCHAR(64) NOT NULL DEFAULT '',
    "sale_price_effective_date" VARCHAR(120) NOT NULL DEFAULT '',
    "item_group_id" VARCHAR(100) NOT NULL DEFAULT '',
    "gender" VARCHAR(32) NOT NULL DEFAULT '',
    "color" VARCHAR(200) NOT NULL DEFAULT '',
    "size" VARCHAR(200) NOT NULL DEFAULT '',
    "age_group" VARCHAR(32) NOT NULL DEFAULT '',
    "material" VARCHAR(200) NOT NULL DEFAULT '',
    "pattern" VARCHAR(100) NOT NULL DEFAULT '',
    "shipping" TEXT NOT NULL DEFAULT '',
    "shipping_weight" VARCHAR(64) NOT NULL DEFAULT '',
    "offer_disclaimer" TEXT NOT NULL DEFAULT '',
    "offer_disclaimer_url" TEXT NOT NULL DEFAULT '',
    "video_url" TEXT NOT NULL DEFAULT '',
    "video_tag" VARCHAR(200) NOT NULL DEFAULT '',
    "gtin" VARCHAR(64) NOT NULL DEFAULT '',
    "product_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "style" VARCHAR(120) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE "product_images" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "fileName" VARCHAR(255) NOT NULL DEFAULT '',
    "mimeType" VARCHAR(64) NOT NULL DEFAULT '',
    "sizeBytes" INTEGER,
    "data" BYTEA,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isCover" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_id_key" ON "products"("id");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_active_updatedAt_idx" ON "products"("active", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "products_brand_availability_idx" ON "products"("brand", "availability");

-- CreateIndex
CREATE INDEX "products_category_active_idx" ON "products"("category", "active");

-- CreateIndex
CREATE INDEX "products_team_idx" ON "products"("team");

-- CreateIndex
CREATE INDEX "products_item_group_id_idx" ON "products"("item_group_id");

-- CreateIndex
CREATE INDEX "products_price_uyu_idx" ON "products"("price_uyu");

-- CreateIndex
CREATE INDEX "product_images_productId_position_idx" ON "product_images"("productId", "position");

-- CreateIndex
CREATE INDEX "product_images_fileName_idx" ON "product_images"("fileName");

-- CreateIndex
CREATE UNIQUE INDEX "product_images_productId_url_key" ON "product_images"("productId", "url");

-- AddForeignKey
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("uid") ON DELETE CASCADE ON UPDATE CASCADE;
