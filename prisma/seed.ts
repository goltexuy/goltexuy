import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

interface ExportImage {
  id: string;
  productId: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number | null;
  position: number;
  isCover: boolean;
  createdAt: string;
}

interface ExportProduct {
  uid: string;
  id: string;
  slug: string | null;
  title: string;
  description: string;
  availability: string;
  condition: string;
  price: string;
  price_uyu: number | null;
  link: string;
  image_link: string;
  brand: string;
  team: string;
  season: string;
  player_number: string;
  category?: string;
  collection?: string;
  product_type?: string;
  sport: string;
  kit_version: string;
  delivery_mode: string;
  active: boolean;
  source_ref: string;
  google_product_category: string;
  fb_product_category: string;
  quantity_to_sell_on_facebook: string;
  sale_price: string;
  sale_price_effective_date: string;
  item_group_id: string;
  gender: string;
  color: string;
  size: string;
  age_group: string;
  material: string;
  pattern: string;
  shipping: string;
  shipping_weight: string;
  offer_disclaimer: string;
  offer_disclaimer_url: string;
  video_url: string;
  video_tag: string;
  gtin: string;
  product_tags: string[];
  style: string;
  createdAt: string;
  updatedAt: string;
  images?: ExportImage[];
}

interface DbExport {
  exportedAt: string;
  counts: {
    products: number;
    images: number;
  };
  products: ExportProduct[];
}

function createSeedClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function toProductData(p: ExportProduct) {
  return {
    id: p.id,
    slug: p.slug ?? null,
    title: p.title ?? "",
    description: p.description ?? "",
    availability: p.availability ?? "",
    condition: p.condition ?? "",
    price: p.price ?? "",
    price_uyu: p.price_uyu ?? null,
    link: p.link ?? "",
    image_link: p.image_link ?? "",
    brand: p.brand ?? "",
    team: p.team ?? "",
    season: p.season ?? "",
    player_number: p.player_number ?? "",
    collection: p.collection ?? (p.category === "uruguay" ? "selecciones" : p.category === "retros" ? "retro" : p.category === "clubes" ? "clubes-uy" : "actual"),
    product_type: p.product_type ?? "camiseta",
    sport: p.sport ?? "futbol",
    kit_version: p.kit_version ?? "",
    delivery_mode: p.delivery_mode ?? "",
    active: p.active ?? true,
    source_ref: p.source_ref ?? "",
    google_product_category: p.google_product_category ?? "",
    fb_product_category: p.fb_product_category ?? "",
    quantity_to_sell_on_facebook: p.quantity_to_sell_on_facebook ?? "",
    sale_price: p.sale_price ?? "",
    sale_price_effective_date: p.sale_price_effective_date ?? "",
    item_group_id: p.item_group_id ?? "",
    gender: p.gender ?? "",
    color: p.color ?? "",
    size: p.size ?? "",
    age_group: p.age_group ?? "",
    material: p.material ?? "",
    pattern: p.pattern ?? "",
    shipping: p.shipping ?? "",
    shipping_weight: p.shipping_weight ?? "",
    offer_disclaimer: p.offer_disclaimer ?? "",
    offer_disclaimer_url: p.offer_disclaimer_url ?? "",
    video_url: p.video_url ?? "",
    video_tag: p.video_tag ?? "",
    gtin: p.gtin ?? "",
    product_tags: Array.isArray(p.product_tags) ? p.product_tags : [],
    style: p.style ?? "",
    createdAt: new Date(p.createdAt),
    updatedAt: new Date(p.updatedAt),
  };
}

async function main() {
  const exportPath = path.resolve(process.cwd(), "docs", "db-export.json");
  const raw = fs.readFileSync(exportPath, "utf8");
  const data = JSON.parse(raw) as DbExport;

  const prisma = createSeedClient();

  try {
    let productCount = 0;
    let imageCount = 0;

    for (const item of data.products) {
      const productFields = toProductData(item);

      await prisma.product.upsert({
        where: { uid: item.uid },
        create: {
          uid: item.uid,
          ...productFields,
        },
        update: productFields,
      });
      productCount += 1;

      for (const img of item.images ?? []) {
        await prisma.productImage.upsert({
          where: {
            productId_url: {
              productId: item.uid,
              url: img.url,
            },
          },
          create: {
            id: img.id,
            productId: item.uid,
            url: img.url,
            fileName: img.fileName ?? "",
            mimeType: img.mimeType ?? "",
            sizeBytes: img.sizeBytes ?? null,
            position: img.position ?? 0,
            isCover: img.isCover ?? false,
            createdAt: new Date(img.createdAt),
          },
          update: {
            fileName: img.fileName ?? "",
            mimeType: img.mimeType ?? "",
            sizeBytes: img.sizeBytes ?? null,
            position: img.position ?? 0,
            isCover: img.isCover ?? false,
          },
        });
        imageCount += 1;
      }
    }

    console.log(
      `Seed completed: ${productCount} products, ${imageCount} images processed.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
