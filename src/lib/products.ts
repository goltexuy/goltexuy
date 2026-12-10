import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import type {
  CollectionId,
  EditionType,
  JerseySize,
  Product,
  ProductGalleryItem,
  ProductType,
  SportId,
} from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/image-utils";

const VALID_SIZES = new Set<JerseySize>([
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "Kids",
]);

const DEFAULT_SIZES: JerseySize[] = ["M", "L", "XL"];
const DEFAULT_FALLBACK_PRICE_UYU = 2200;
const DEFAULT_FALLBACK_IMAGE = PLACEHOLDER_IMAGE_SRC;

const URUGUAY_CLUB_KEYWORDS = [
  "peñarol",
  "penarol",
  "nacional",
  "defensor",
  "danubio",
  "liverpool uru",
  "wanderers",
  "river plate uy",
];

const productPublicSelect = {
  uid: true,
  id: true,
  slug: true,
  title: true,
  description: true,
  availability: true,
  price: true,
  price_uyu: true,
  sale_price: true,
  image_link: true,
  brand: true,
  team: true,
  season: true,
  player_number: true,
  collection: true,
  product_type: true,
  sport: true,
  kit_version: true,
  delivery_mode: true,
  active: true,
  size: true,
  material: true,
  style: true,
  images: {
    select: {
      url: true,
      fileName: true,
      position: true,
      isCover: true,
    },
    orderBy: { position: "asc" as const },
  },
} satisfies Prisma.ProductSelect;

export type PrismaProductWithImages = Prisma.ProductGetPayload<{
  select: typeof productPublicSelect;
}>;

export interface ProductDTO extends Product {
  uid: string;
  dbCollection: string;
  brand: string;
  season: string;
  active: boolean;
  availability: string;
  hasPrice: boolean;
}

/**
 * Parses a comma-separated size string (e.g. "M, L, XL") into validated JerseySize[].
 */
function parseSizes(raw: string): JerseySize[] {
  if (!raw.trim()) return [...DEFAULT_SIZES];

  const parsed = raw
    .split(",")
    .map((part) => part.trim())
    .filter((part): part is JerseySize => VALID_SIZES.has(part as JerseySize));

  return parsed.length > 0 ? parsed : [...DEFAULT_SIZES];
}

function parseOptionalPriceNumber(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Resolves numeric UYU price from `price_uyu`, falling back to `price` text or default.
 */
function parsePriceUYU(
  priceUyu: number | null,
  priceStr: string
): { priceUYU: number; hasPrice: boolean } {
  if (typeof priceUyu === "number" && priceUyu > 0) {
    return { priceUYU: priceUyu, hasPrice: true };
  }

  const parsed = parseOptionalPriceNumber(priceStr);
  if (parsed !== null) {
    return { priceUYU: parsed, hasPrice: true };
  }

  return { priceUYU: DEFAULT_FALLBACK_PRICE_UYU, hasPrice: false };
}

function normalizeProductType(raw: string): ProductType {
  const val = raw.trim().toLowerCase();
  if (val === "short") return "short";
  if (val === "conjunto") return "conjunto";
  if (val === "campera") return "campera";
  if (val === "accesorio") return "accesorio";
  return "camiseta";
}

function normalizeSport(raw: string): SportId {
  const val = raw.trim().toLowerCase();
  if (val === "basquet" || val === "básquet" || val === "basquetbol") return "basquet";
  if (val === "rugby") return "rugby";
  if (val === "voley" || val === "vóley") return "voley";
  if (val === "otro") return "otro";
  return "futbol";
}

function normalizeCollection(raw: string, team: string): CollectionId {
  const val = raw.trim().toLowerCase();
  if (val === "selecciones" || val === "uruguay") return "selecciones";
  if (val === "clubes-uy") return "clubes-uy";
  if (val === "clubes-int") return "clubes-int";
  if (val === "retro" || val === "retros") return "retro";
  if (val === "clubes") {
    const normalizedTeam = team.trim().toLowerCase();
    const isUy = URUGUAY_CLUB_KEYWORDS.some((kw) => normalizedTeam.includes(kw));
    return isUy ? "clubes-uy" : "clubes-int";
  }
  return "actual";
}

/**
 * Maps DB `collection` + `team` to frontend categoryTab and leagueLabel.
 */
function mapCollectionToUI(
  collection: CollectionId,
  team: string,
  season: string
): {
  categoryTab: Product["categoryTab"];
  leagueLabel: string;
} {
  const normalizedTeam = team.trim().toLowerCase();

  if (collection === "retro") {
    return {
      categoryTab: "retro",
      leagueLabel: season ? `Retro ${season}` : "Edición Retro",
    };
  }

  if (collection === "selecciones") {
    const isUruguayClub = URUGUAY_CLUB_KEYWORDS.some((kw) =>
      normalizedTeam.includes(kw)
    );
    if (isUruguayClub) {
      return {
        categoryTab: "clubes-uy",
        leagueLabel: "Clubes Uruguayos",
      };
    }
    if (normalizedTeam.includes("uruguay")) {
      return {
        categoryTab: "la-celeste",
        leagueLabel: season ? `Selección Uruguaya ${season}` : "Selección Uruguaya",
      };
    }
    return {
      categoryTab: "internacionales",
      leagueLabel: season ? `Selecciones ${season}` : "Selecciones",
    };
  }

  if (collection === "clubes-uy") {
    return {
      categoryTab: "clubes-uy",
      leagueLabel: "Clubes Uruguayos",
    };
  }

  if (collection === "clubes-int") {
    return {
      categoryTab: "internacionales",
      leagueLabel: season ? `Clubes ${season}` : "Clubes Internacionales",
    };
  }

  return {
    categoryTab: normalizedTeam.includes("uruguay") ? "la-celeste" : "internacionales",
    leagueLabel: season ? `Temporada ${season}` : "Selecciones y Clubes",
  };
}

/**
 * Maps DB `kit_version`, `style`, and `collection` to frontend EditionType.
 */
function mapEdition(
  kitVersion: string,
  style: string,
  collection: CollectionId
): EditionType {
  const version = kitVersion.trim().toLowerCase();
  const normalizedStyle = style.trim().toLowerCase();

  if (collection === "retro" || version === "retro" || normalizedStyle === "retro") {
    return "Retro Histórica";
  }
  if (version === "jugador" || normalizedStyle === "jugador" || version === "match pro") {
    return "Versión Jugador";
  }
  return "Versión Hincha";
}

/**
 * Extracts `{ name, number }` from DB `player_number` (e.g. "Cantona #7").
 */
function parsePlayerPreset(
  playerNumber: string
): { name: string; number: string } | undefined {
  const trimmed = playerNumber.trim();
  if (!trimmed) return undefined;

  const hashMatch = trimmed.match(/^(.*?)\s*#(\d+)$/);
  if (hashMatch) {
    const name = hashMatch[1].trim().toUpperCase();
    const number = hashMatch[2].trim();
    if (name && number) return { name, number };
    if (number) return { name: "JUGADOR", number };
  }

  return { name: trimmed.toUpperCase(), number: "" };
}

/**
 * Resolves cover image and gallery items from ProductImage rows and `image_link`.
 */
function resolveImages(row: PrismaProductWithImages): {
  image: string;
  gallery: ProductGalleryItem[];
} {
  const sortedImages = [...row.images].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.position - b.position;
  });

  const primaryImage =
    sortedImages[0]?.url || row.image_link.trim() || DEFAULT_FALLBACK_IMAGE;

  const gallery: ProductGalleryItem[] =
    sortedImages.length > 0
      ? sortedImages.map((img, idx) => ({
          url: img.url,
          label: idx === 0 ? "Frente" : `Vista ${idx + 1}`,
          caption: row.title || img.fileName || "Vista de producto",
        }))
      : row.image_link.trim()
        ? [
            {
              url: row.image_link.trim(),
              label: "Frente",
              caption: row.title || "Vista de producto",
            },
          ]
        : [];

  return { image: primaryImage, gallery };
}

/**
 * Builds concise technical specs from DB metadata fields.
 */
function buildTechSpecs(row: PrismaProductWithImages): string[] {
  const specs: string[] = [];
  if (row.material) specs.push(`Material: ${row.material}`);
  if (row.kit_version && row.kit_version !== "A confirmar") {
    const versionLabel =
      row.kit_version.toLowerCase() === "jugador"
        ? "Versión Jugador"
        : row.kit_version.toLowerCase() === "hincha" || row.kit_version.toLowerCase() === "fan"
          ? "Versión Hincha"
          : row.kit_version;
    specs.push(`Versión: ${versionLabel}`);
  }
  if (row.style) specs.push(`Diseño: ${row.style}`);
  if (row.delivery_mode === "entrega_inmediata") {
    specs.push("Entrega inmediata en Uruguay");
  }
  return specs;
}

/**
 * Converts a Prisma `Product` (with `images`) into the serializable `ProductDTO`
 * expected by frontend views and components.
 */
export function mapPrismaProductToDTO(
  row: PrismaProductWithImages
): ProductDTO {
  const sizes = parseSizes(row.size);
  const { priceUYU: basePriceUYU, hasPrice } = parsePriceUYU(
    row.price_uyu,
    row.price
  );
  const salePriceNum = parseOptionalPriceNumber(row.sale_price);
  const hasActiveSale =
    hasPrice &&
    salePriceNum !== null &&
    salePriceNum > 0 &&
    salePriceNum < basePriceUYU;
  const priceUYU = hasActiveSale ? salePriceNum : basePriceUYU;
  const originalPriceUYU = hasActiveSale ? basePriceUYU : undefined;
  const discountPercent = hasActiveSale
    ? Math.round(((basePriceUYU - salePriceNum) / basePriceUYU) * 100)
    : 0;

  const productType = normalizeProductType(row.product_type);
  const sport = normalizeSport(row.sport);
  const collection = normalizeCollection(row.collection, row.team);
  const { categoryTab, leagueLabel } = mapCollectionToUI(
    collection,
    row.team,
    row.season
  );
  const edition = mapEdition(row.kit_version, row.style, collection);
  const { image, gallery } = resolveImages(row);

  const badgeVariant: NonNullable<Product["badge"]>["variant"] = hasActiveSale
    ? "sale"
    : edition === "Retro Histórica"
      ? "gold"
      : edition === "Versión Jugador"
        ? "celeste"
        : "dark";

  const badgeText = hasActiveSale
    ? discountPercent > 0
      ? `OFERTA -${discountPercent}%`
      : "OFERTA"
    : edition === "Retro Histórica"
      ? row.season
        ? `Retro ${row.season}`
        : "Retro"
      : edition;

  return {
    uid: row.uid,
    id: row.slug ?? row.uid,
    slug: row.slug ?? row.uid,
    sku: row.id,
    name: row.title || row.team || row.id,
    shortName: row.title || row.team || row.id,
    club: row.team || "Goltex",
    leagueLabel,
    collection,
    productType,
    sport,
    categoryTab,
    edition,
    badge: {
      text: badgeText,
      variant: badgeVariant,
    },
    secondaryBadge:
      row.delivery_mode === "entrega_inmediata"
        ? "Entrega Inmediata"
        : undefined,
    priceUYU,
    originalPriceUYU,
    rating: 5,
    reviewCount: 0,
    sizes,
    defaultSize: sizes.includes("L") ? "L" : sizes[0],
    inStockImmediate:
      row.delivery_mode === "entrega_inmediata" &&
      row.availability === "in stock",
    image,
    gallery: gallery.length > 0 ? gallery : undefined,
    description: row.description,
    techSpecs: buildTechSpecs(row),
    playerPreset: parsePlayerPreset(row.player_number),
    supportsCustomization: edition !== "Retro Histórica",
    dbCollection: row.collection,
    brand: row.brand,
    season: row.season,
    active: row.active,
    availability: row.availability,
    hasPrice,
  };
}

export interface ActiveProductsQueryOptions {
  take?: number;
  skip?: number;
  collection?: string;
  productType?: string;
  sport?: string;
}

/**
 * Fetches active products from PostgreSQL ordered by most recently updated,
 * selecting only storefront-required fields (never `ProductImage.data` bytes).
 */
export async function getActiveProducts(
  options: ActiveProductsQueryOptions = {}
): Promise<ProductDTO[]> {
  const { take, skip, collection, productType, sport } = options;
  const rows = await prisma.product.findMany({
    where: {
      active: true,
      ...(collection ? { collection } : {}),
      ...(productType ? { product_type: productType } : {}),
      ...(sport ? { sport } : {}),
    },
    select: productPublicSelect,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
    ...(typeof take === "number" ? { take } : {}),
    ...(typeof skip === "number" ? { skip } : {}),
  });
  return rows.map(mapPrismaProductToDTO);
}

/**
 * Fetches only `slug` values for active products (lightweight query for sitemap).
 */
export async function getActiveProductSlugs(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { active: true, slug: { not: null } },
    select: { slug: true },
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
  });
  return rows.map((r) => r.slug).filter((s): s is string => Boolean(s));
}

export interface SitemapProductEntry {
  slug: string;
  updatedAt: Date;
}

/**
 * Fetches `slug` and `updatedAt` for active products so the XML sitemap
 * can emit accurate `lastModified` timestamps without loading full DTOs.
 */
export async function getActiveProductsForSitemap(): Promise<
  SitemapProductEntry[]
> {
  const rows = await prisma.product.findMany({
    where: { active: true, slug: { not: null } },
    select: { slug: true, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
  });
  return rows.filter(
    (r): r is SitemapProductEntry => typeof r.slug === "string" && r.slug.length > 0
  );
}

/**
 * Fetches all products (including inactive) from PostgreSQL with optional pagination.
 */
export async function getAllProducts(options: {
  take?: number;
  skip?: number;
} = {}): Promise<ProductDTO[]> {
  const rows = await prisma.product.findMany({
    select: productPublicSelect,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
    ...(typeof options.take === "number" ? { take: options.take } : {}),
    ...(typeof options.skip === "number" ? { skip: options.skip } : {}),
  });
  return rows.map(mapPrismaProductToDTO);
}

/**
 * Fetches a single product by its `slug` (or `null` if not found).
 */
export const getProductBySlugFromDB = cache(
  async (slug: string): Promise<ProductDTO | null> => {
    const row = await prisma.product.findFirst({
      where: { slug, active: true },
      select: productPublicSelect,
    });
    return row ? mapPrismaProductToDTO(row) : null;
  }
);

/**
 * Fetches active products filtered by DB `collection` (`selecciones`, `clubes-uy`, `clubes-int`, `retro`, `actual`).
 */
export async function getProductsByCollectionFromDB(
  collection: string,
  options: { take?: number; skip?: number } = {}
): Promise<ProductDTO[]> {
  const rows = await prisma.product.findMany({
    where: { active: true, collection },
    select: productPublicSelect,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
    ...(typeof options.take === "number" ? { take: options.take } : {}),
    ...(typeof options.skip === "number" ? { skip: options.skip } : {}),
  });
  return rows.map(mapPrismaProductToDTO);
}

/**
 * Fetches a single product matching `uid`, `id` (SKU), or `slug`.
 */
export async function getProductByIdentifierFromDB(
  identifier: string
): Promise<ProductDTO | null> {
  const row = await prisma.product.findFirst({
    where: {
      active: true,
      OR: [{ uid: identifier }, { id: identifier }, { slug: identifier }],
    },
    select: productPublicSelect,
  });
  return row ? mapPrismaProductToDTO(row) : null;
}
