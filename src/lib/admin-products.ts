import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {
  deleteBlobByUrl,
  toBlobProxyUrl,
  uploadProductImageToBlob,
} from "@/lib/blob-storage";
import { prisma } from "@/lib/prisma";
import { slugifyText } from "@/lib/text-utils";

export { slugifyText };

export interface AdminProductImageDTO {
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

export interface AdminProductDTO {
  uid: string;
  id: string;
  slug: string;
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
  collection: string;
  product_type: string;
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
  images: AdminProductImageDTO[];
}

export interface AdminProductImageInput {
  id?: string;
  url: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number | null;
  position?: number;
  isCover?: boolean;
}

export interface AdminProductInput {
  id: string;
  slug: string;
  title: string;
  description?: string;
  availability?: string;
  condition?: string;
  price?: string;
  price_uyu?: number | null;
  link?: string;
  image_link?: string;
  brand?: string;
  team?: string;
  season?: string;
  player_number?: string;
  collection?: string;
  product_type?: string;
  sport?: string;
  kit_version?: string;
  delivery_mode?: string;
  active?: boolean;
  source_ref?: string;
  google_product_category?: string;
  fb_product_category?: string;
  quantity_to_sell_on_facebook?: string;
  sale_price?: string;
  sale_price_effective_date?: string;
  item_group_id?: string;
  gender?: string;
  color?: string;
  size?: string;
  age_group?: string;
  material?: string;
  pattern?: string;
  shipping?: string;
  shipping_weight?: string;
  offer_disclaimer?: string;
  offer_disclaimer_url?: string;
  video_url?: string;
  video_tag?: string;
  gtin?: string;
  product_tags?: string[];
  style?: string;
  images?: AdminProductImageInput[];
}

export class AdminValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const adminProductSelect = {
  uid: true,
  id: true,
  slug: true,
  title: true,
  description: true,
  availability: true,
  condition: true,
  price: true,
  price_uyu: true,
  link: true,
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
  source_ref: true,
  google_product_category: true,
  fb_product_category: true,
  quantity_to_sell_on_facebook: true,
  sale_price: true,
  sale_price_effective_date: true,
  item_group_id: true,
  gender: true,
  color: true,
  size: true,
  age_group: true,
  material: true,
  pattern: true,
  shipping: true,
  shipping_weight: true,
  offer_disclaimer: true,
  offer_disclaimer_url: true,
  video_url: true,
  video_tag: true,
  gtin: true,
  product_tags: true,
  style: true,
  createdAt: true,
  updatedAt: true,
  images: {
    select: {
      id: true,
      productId: true,
      url: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      position: true,
      isCover: true,
      createdAt: true,
    },
    orderBy: { position: "asc" as const },
  },
} satisfies Prisma.ProductSelect;

type SelectedAdminProduct = Prisma.ProductGetPayload<{
  select: typeof adminProductSelect;
}>;

function serializeAdminProduct(row: SelectedAdminProduct): AdminProductDTO {
  return {
    ...row,
    slug: row.slug ?? row.uid,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    images: row.images.map((img) => ({
      ...img,
      createdAt: img.createdAt.toISOString(),
    })),
  };
}

function normalizeProductInput(input: AdminProductInput) {
  const title = (input.title ?? "").trim();
  const id = (input.id ?? "").trim();
  const rawSlug = (input.slug ?? "").trim() || slugifyText(title || id);

  if (!title) {
    throw new AdminValidationError("El título del producto es obligatorio.", 400);
  }
  if (!id) {
    throw new AdminValidationError("El SKU / ID del producto es obligatorio.", 400);
  }
  if (!rawSlug) {
    throw new AdminValidationError("El slug del producto es obligatorio.", 400);
  }

  const parsedPriceUyu =
    input.price_uyu === null || input.price_uyu === undefined || Number.isNaN(Number(input.price_uyu))
      ? null
      : Math.max(0, Math.round(Number(input.price_uyu)));

  const priceText =
    (input.price ?? "").trim() ||
    (parsedPriceUyu && parsedPriceUyu > 0 ? `${parsedPriceUyu} UYU` : "");

  const tags = Array.isArray(input.product_tags)
    ? input.product_tags.map((t) => t.trim()).filter(Boolean)
    : [];

  return {
    id,
    slug: rawSlug,
    title,
    description: input.description?.trim() ?? "",
    availability: input.availability?.trim() || "in stock",
    condition: input.condition?.trim() || "new",
    price: priceText,
    price_uyu: parsedPriceUyu,
    link: input.link?.trim() ?? "",
    image_link: toBlobProxyUrl(input.image_link?.trim() ?? ""),
    brand: input.brand?.trim() ?? "",
    team: input.team?.trim() ?? "",
    season: input.season?.trim() ?? "",
    player_number: input.player_number?.trim() ?? "",
    collection: input.collection?.trim() || "actual",
    product_type: input.product_type?.trim() || "camiseta",
    sport: input.sport?.trim() || "futbol",
    kit_version: input.kit_version?.trim() || "A confirmar",
    delivery_mode: input.delivery_mode?.trim() || "entrega_inmediata",
    active: input.active ?? true,
    source_ref: input.source_ref?.trim() ?? "",
    google_product_category:
      input.google_product_category?.trim() ||
      "Apparel & Accessories > Clothing > Activewear",
    fb_product_category:
      input.fb_product_category?.trim() ||
      "Sports & Outdoors > Team Sports > Soccer",
    quantity_to_sell_on_facebook:
      input.quantity_to_sell_on_facebook?.trim() ?? "",
    sale_price: input.sale_price?.trim() ?? "",
    sale_price_effective_date: input.sale_price_effective_date?.trim() ?? "",
    item_group_id: input.item_group_id?.trim() ?? "",
    gender: input.gender?.trim() || "unisex",
    color: input.color?.trim() ?? "",
    size: input.size?.trim() ?? "",
    age_group: input.age_group?.trim() || "adult",
    material: input.material?.trim() || "Poliéster deportivo",
    pattern: input.pattern?.trim() ?? "",
    shipping: input.shipping?.trim() ?? "",
    shipping_weight: input.shipping_weight?.trim() || "250 g",
    offer_disclaimer: input.offer_disclaimer?.trim() ?? "",
    offer_disclaimer_url: input.offer_disclaimer_url?.trim() ?? "",
    video_url: input.video_url?.trim() ?? "",
    video_tag: input.video_tag?.trim() ?? "",
    gtin: input.gtin?.trim() ?? "",
    product_tags: tags,
    style: input.style?.trim() ?? "",
  };
}

function normalizeImages(images?: AdminProductImageInput[]): AdminProductImageInput[] {
  if (!Array.isArray(images)) return [];
  const cleaned = images
    .map((img, idx) => ({
      id: img.id?.trim() || undefined,
      url: toBlobProxyUrl((img.url ?? "").trim()),
      fileName: (img.fileName ?? "").trim(),
      mimeType: (img.mimeType ?? "").trim(),
      sizeBytes: typeof img.sizeBytes === "number" ? img.sizeBytes : null,
      position: typeof img.position === "number" ? img.position : idx,
      isCover: Boolean(img.isCover),
    }))
    .filter((img) => img.url.length > 0);

  if (cleaned.length > 0 && !cleaned.some((img) => img.isCover)) {
    cleaned[0].isCover = true;
  }

  let coverAssigned = false;
  return cleaned.map((img, idx) => {
    const isCover = img.isCover && !coverAssigned;
    if (isCover) coverAssigned = true;
    return { ...img, position: idx, isCover };
  });
}

export async function getAdminProducts(): Promise<AdminProductDTO[]> {
  const rows = await prisma.product.findMany({
    select: adminProductSelect,
    orderBy: [{ updatedAt: "desc" }, { uid: "asc" }],
  });
  return rows.map(serializeAdminProduct);
}

export async function getAdminProductByUid(
  uid: string
): Promise<AdminProductDTO | null> {
  const row = await prisma.product.findUnique({
    where: { uid },
    select: adminProductSelect,
  });
  return row ? serializeAdminProduct(row) : null;
}

export async function createAdminProduct(
  input: AdminProductInput
): Promise<AdminProductDTO> {
  const data = normalizeProductInput(input);
  const images = normalizeImages(input.images);

  const coverUrl = images.find((img) => img.isCover)?.url;
  const resolvedImageLink = data.image_link || coverUrl || "";

  const created = await prisma.product.create({
    data: {
      ...data,
      image_link: resolvedImageLink,
      images:
        images.length > 0
          ? {
              create: images.map((img) => ({
                url: img.url,
                fileName: img.fileName ?? "",
                mimeType: img.mimeType ?? "",
                sizeBytes: img.sizeBytes ?? null,
                position: img.position ?? 0,
                isCover: Boolean(img.isCover),
              })),
            }
          : undefined,
    },
    select: adminProductSelect,
  });

  return serializeAdminProduct(created);
}

export async function updateAdminProduct(
  uid: string,
  input: Partial<AdminProductInput>
): Promise<AdminProductDTO> {
  if (
    Object.keys(input).length === 1 &&
    typeof input.active === "boolean"
  ) {
    const updated = await prisma.product.update({
      where: { uid },
      data: { active: input.active },
      select: adminProductSelect,
    });
    return serializeAdminProduct(updated);
  }

  const existing = await prisma.product.findUnique({
    where: { uid },
    select: { uid: true },
  });
  if (!existing) {
    throw new AdminValidationError("Producto no encontrado.", 404);
  }

  const data = normalizeProductInput(input as AdminProductInput);
  const hasImagesPayload = Array.isArray(input.images);
  const images = normalizeImages(input.images);

  let removedBlobUrls: string[] = [];

  const updated = await prisma.$transaction(async (tx) => {
    if (hasImagesPayload) {
      const keepIds = images
        .map((img) => img.id)
        .filter((id): id is string => Boolean(id));

      const toDelete = await tx.productImage.findMany({
        where: {
          productId: uid,
          ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
        },
        select: { url: true },
      });
      removedBlobUrls = toDelete.map((img) => img.url);

      await tx.productImage.deleteMany({
        where: {
          productId: uid,
          ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
        },
      });

      for (const img of images) {
        if (img.id) {
          await tx.productImage.updateMany({
            where: { id: img.id, productId: uid },
            data: {
              url: img.url,
              fileName: img.fileName ?? "",
              mimeType: img.mimeType ?? "",
              sizeBytes: img.sizeBytes ?? null,
              position: img.position ?? 0,
              isCover: Boolean(img.isCover),
            },
          });
        } else {
          await tx.productImage.upsert({
            where: {
              productId_url: { productId: uid, url: img.url },
            },
            create: {
              productId: uid,
              url: img.url,
              fileName: img.fileName ?? "",
              mimeType: img.mimeType ?? "",
              sizeBytes: img.sizeBytes ?? null,
              position: img.position ?? 0,
              isCover: Boolean(img.isCover),
            },
            update: {
              fileName: img.fileName ?? "",
              mimeType: img.mimeType ?? "",
              sizeBytes: img.sizeBytes ?? null,
              position: img.position ?? 0,
              isCover: Boolean(img.isCover),
            },
          });
        }
      }
    }

    const coverUrl = images.find((img) => img.isCover)?.url;
    return tx.product.update({
      where: { uid },
      data: {
        ...data,
        image_link: data.image_link || coverUrl || "",
      },
      select: adminProductSelect,
    });
  }, { maxWait: 15_000, timeout: 30_000 });

  if (removedBlobUrls.length > 0) {
    await Promise.all(removedBlobUrls.map((url) => deleteBlobByUrl(url)));
  }

  return serializeAdminProduct(updated);
}

export async function deleteAdminProduct(uid: string): Promise<{ slug: string | null }> {
  const existingImages = await prisma.productImage.findMany({
    where: { productId: uid },
    select: { url: true },
  });
  const deleted = await prisma.product.delete({
    where: { uid },
    select: { slug: true },
  });
  if (existingImages.length > 0) {
    await Promise.all(existingImages.map((img) => deleteBlobByUrl(img.url)));
  }
  return deleted;
}

export function getAdminErrorResponse(err: unknown): {
  message: string;
  status: number;
} {
  if (err instanceof AdminValidationError) {
    return { message: err.message, status: err.status };
  }
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : null;

  if (code === "P2002") {
    return {
      message: "Ya existe un producto con ese SKU (id) o slug.",
      status: 409,
    };
  }
  if (code === "P2025") {
    return {
      message: "Producto no encontrado.",
      status: 404,
    };
  }
  console.error("Admin API error:", err);
  return { message: "Error interno del servidor.", status: 500 };
}

const MAX_IMAGE_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

/** Revalidates all storefront and admin routes affected by catalog mutations. */
export function revalidateCatalogPaths(slug?: string | null): void {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/producto/${slug}`);
}

/** Validates, persists, and sets cover invariants for an uploaded product image. */
const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function uploadAdminProductImage(params: {
  productUid: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  buffer: Buffer;
  isCover?: boolean;
}): Promise<AdminProductImageDTO> {
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(params.mimeType)) {
    throw new AdminValidationError(
      "Formato no permitido. Usá JPG, PNG, WebP o AVIF.",
      400
    );
  }
  if (params.sizeBytes > MAX_IMAGE_FILE_SIZE_BYTES || params.buffer.length > MAX_IMAGE_FILE_SIZE_BYTES) {
    throw new AdminValidationError("La imagen no puede superar los 4 MB.", 400);
  }
  if (!hasValidImageMagicBytes(params.buffer, params.mimeType)) {
    throw new AdminValidationError("El contenido del archivo no coincide con una imagen válida.", 400);
  }
  if (!params.productUid.trim()) {
    throw new AdminValidationError(
      "Se requiere productUid para asociar la imagen.",
      400
    );
  }

  const productExists = await prisma.product.findUnique({
    where: { uid: params.productUid },
    select: { uid: true },
  });
  if (!productExists) {
    throw new AdminValidationError("Producto no encontrado.", 404);
  }

  const blobUrl = await uploadProductImageToBlob({
    productUid: params.productUid,
    fileName: params.fileName,
    mimeType: params.mimeType,
    buffer: params.buffer,
  });

  let created: {
    id: string;
    productId: string;
    url: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number | null;
    position: number;
    isCover: boolean;
    createdAt: Date;
  };

  try {
    created = await prisma.$transaction(
      async (tx) => {
        const existingCount = await tx.productImage.count({
          where: { productId: params.productUid },
        });

        const shouldBeCover = Boolean(params.isCover) || existingCount === 0;
        if (shouldBeCover) {
          await tx.productImage.updateMany({
            where: { productId: params.productUid },
            data: { isCover: false },
          });
        }

        if (blobUrl) {
          const createdBlobImg = await tx.productImage.create({
            data: {
              productId: params.productUid,
              url: blobUrl,
              fileName: params.fileName,
              mimeType: params.mimeType,
              sizeBytes: params.sizeBytes,
              data: null,
              position: existingCount,
              isCover: shouldBeCover,
            },
            select: {
              id: true,
              productId: true,
              url: true,
              fileName: true,
              mimeType: true,
              sizeBytes: true,
              position: true,
              isCover: true,
              createdAt: true,
            },
          });

          if (shouldBeCover) {
            await tx.product.update({
              where: { uid: params.productUid },
              data: { image_link: blobUrl },
            });
          }

          return createdBlobImg;
        }

        const tempUrl = `/api/images/pending-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const img = await tx.productImage.create({
          data: {
            productId: params.productUid,
            url: tempUrl,
            fileName: params.fileName,
            mimeType: params.mimeType,
            sizeBytes: params.sizeBytes,
            data: new Uint8Array(params.buffer),
            position: existingCount,
            isCover: shouldBeCover,
          },
          select: { id: true },
        });

        const finalUrl = `/api/images/${img.id}?v=${params.sizeBytes}`;
        const updatedImg = await tx.productImage.update({
          where: { id: img.id },
          data: { url: finalUrl },
          select: {
            id: true,
            productId: true,
            url: true,
            fileName: true,
            mimeType: true,
            sizeBytes: true,
            position: true,
            isCover: true,
            createdAt: true,
          },
        });

        if (shouldBeCover) {
          await tx.product.update({
            where: { uid: params.productUid },
            data: { image_link: finalUrl },
          });
        }

        return updatedImg;
      },
      { maxWait: 15_000, timeout: 30_000 }
    );
  } catch (err) {
    if (blobUrl) {
      await deleteBlobByUrl(blobUrl);
    }
    throw err;
  }

  revalidateCatalogPaths();

  return {
    ...created,
    createdAt: created.createdAt.toISOString(),
  };
}

export type PublicProductImageResult =
  | { kind: "binary"; data: Uint8Array; mimeType: string }
  | { kind: "redirect"; url: string }
  | { kind: "placeholder" };

/** Resolves a stored product image by ID into binary data, external URL, or placeholder. */
export async function getPublicProductImage(
  id: string
): Promise<PublicProductImageResult> {
  const image = await prisma.productImage.findFirst({
    where: {
      id,
      product: { active: true },
    },
    select: {
      data: true,
      mimeType: true,
      url: true,
    },
  });

  if (image?.data) {
    return {
      kind: "binary",
      data: image.data,
      mimeType: image.mimeType || "image/webp",
    };
  }

  if (image?.url && /^https?:\/\//i.test(image.url)) {
    return { kind: "redirect", url: image.url };
  }

  return { kind: "placeholder" };
}
