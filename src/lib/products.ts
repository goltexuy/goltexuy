import type { Prisma } from "@/generated/prisma/client";
import type {
  CompetitionId,
  EditionType,
  JerseySize,
  Product,
  ProductGalleryItem,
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

export type PrismaProductWithImages = Prisma.ProductGetPayload<{
  include: { images: true };
}>;

export interface ProductDTO extends Product {
  uid: string;
  dbCategory: string;
  brand: string;
  season: string;
  active: boolean;
  availability: string;
  hasPrice: boolean;
}

const productWithImagesInclude = {
  images: {
    orderBy: { position: "asc" as const },
  },
} satisfies Prisma.ProductInclude;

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

  const digits = priceStr.replace(/[^\d]/g, "");
  if (digits) {
    const parsed = Number.parseInt(digits, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return { priceUYU: parsed, hasPrice: true };
    }
  }

  return { priceUYU: DEFAULT_FALLBACK_PRICE_UYU, hasPrice: false };
}

/**
 * Maps DB `category` + `team` to frontend CompetitionId, categoryTab, and leagueLabel.
 */
function mapCategoryToUI(
  category: string,
  team: string,
  season: string
): {
  competition: CompetitionId;
  categoryTab: Product["categoryTab"];
  leagueLabel: string;
} {
  const normalizedCategory = category.trim().toLowerCase();
  const normalizedTeam = team.trim().toLowerCase();

  if (normalizedCategory === "retros") {
    return {
      competition: "retro-clasicas",
      categoryTab: "retro",
      leagueLabel: season ? `Retro ${season}` : "Edición Retro",
    };
  }

  if (normalizedCategory === "uruguay") {
    const isUruguayClub = URUGUAY_CLUB_KEYWORDS.some((kw) =>
      normalizedTeam.includes(kw)
    );
    if (isUruguayClub) {
      return {
        competition: "auf-clausura",
        categoryTab: "futbol-uruguayo",
        leagueLabel: "Fútbol Uruguayo • AUF",
      };
    }
    return {
      competition: "seleccion-uruguaya",
      categoryTab: "la-celeste",
      leagueLabel: "Selección Uruguaya • AUF",
    };
  }

  if (normalizedCategory === "clubes") {
    return {
      competition: "champions-league",
      categoryTab: "internacionales",
      leagueLabel: season ? `Clubes ${season}` : "Clubes Internacionales",
    };
  }

  // 'actuales' or any other category
  return {
    competition: "champions-league",
    categoryTab: "internacionales",
    leagueLabel: season ? `Temporada ${season}` : "Selecciones & Clubes",
  };
}

/**
 * Maps DB `kit_version`, `style`, and `category` to frontend EditionType.
 */
function mapEdition(
  kitVersion: string,
  style: string,
  category: string
): EditionType {
  const version = kitVersion.trim().toLowerCase();
  const normalizedStyle = style.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();

  if (normalizedCategory === "retros" || version === "retro" || normalizedStyle === "retro") {
    return "Retro Histórica";
  }
  if (version === "jugador" || normalizedStyle === "jugador") {
    return "Match Pro";
  }
  return "Fan Edition";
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
  if (row.brand) specs.push(`Marca: ${row.brand}`);
  if (row.material) specs.push(`Material: ${row.material}`);
  if (row.kit_version && row.kit_version !== "A confirmar") {
    specs.push(`Versión: ${row.kit_version}`);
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
  const { priceUYU, hasPrice } = parsePriceUYU(row.price_uyu, row.price);
  const { competition, categoryTab, leagueLabel } = mapCategoryToUI(
    row.category,
    row.team,
    row.season
  );
  const edition = mapEdition(row.kit_version, row.style, row.category);
  const { image, gallery } = resolveImages(row);

  const badgeVariant: NonNullable<Product["badge"]>["variant"] =
    edition === "Retro Histórica"
      ? "gold"
      : edition === "Match Pro"
        ? "celeste"
        : "dark";

  const badgeText =
    edition === "Retro Histórica"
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
    club: row.team || row.brand || "Goltex",
    leagueLabel,
    competition,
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
    dbCategory: row.category,
    brand: row.brand,
    season: row.season,
    active: row.active,
    availability: row.availability,
    hasPrice,
  };
}

/**
 * Fetches all active products from PostgreSQL ordered by most recently updated.
 */
export async function getActiveProducts(): Promise<ProductDTO[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    include: productWithImagesInclude,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
  });
  return rows.map(mapPrismaProductToDTO);
}

/**
 * Fetches all products (including inactive) from PostgreSQL.
 */
export async function getAllProducts(): Promise<ProductDTO[]> {
  const rows = await prisma.product.findMany({
    include: productWithImagesInclude,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
  });
  return rows.map(mapPrismaProductToDTO);
}

/**
 * Fetches a single product by its `slug` (or `null` if not found).
 */
export async function getProductBySlugFromDB(
  slug: string
): Promise<ProductDTO | null> {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: productWithImagesInclude,
  });
  return row ? mapPrismaProductToDTO(row) : null;
}

/**
 * Fetches active products filtered by DB `category` (`retros`, `actuales`, `clubes`, `uruguay`).
 */
export async function getProductsByCategoryFromDB(
  category: string
): Promise<ProductDTO[]> {
  const rows = await prisma.product.findMany({
    where: { active: true, category },
    include: productWithImagesInclude,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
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
      OR: [{ uid: identifier }, { id: identifier }, { slug: identifier }],
    },
    include: productWithImagesInclude,
  });
  return row ? mapPrismaProductToDTO(row) : null;
}
