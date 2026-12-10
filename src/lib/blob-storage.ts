import { del, put } from "@vercel/blob";

/** Resolves the configured Vercel Blob read-write token, supporting store-prefixed env vars. */
export function getBlobReadWriteToken(): string | undefined {
  const token =
    process.env.GOLTEX_CAMISETAS_READ_WRITE_TOKEN ??
    process.env.BLOB_READ_WRITE_TOKEN;
  const trimmed = token?.trim();
  return trimmed ? trimmed : undefined;
}

function sanitizeBlobFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? "image";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return cleaned || "image";
}

/** Uploads a product image buffer to Vercel Blob when a token is configured; returns null otherwise. */
export async function uploadProductImageToBlob(params: {
  productUid: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<string | null> {
  const token = getBlobReadWriteToken();
  if (!token) return null;

  const safeName = sanitizeBlobFileName(params.fileName);
  const pathname = `products/${params.productUid}/${safeName}`;

  const blob = await put(pathname, params.buffer, {
    access: "public",
    contentType: params.mimeType,
    addRandomSuffix: true,
    token,
  });

  return blob.url;
}

/** Checks whether a URL belongs to Vercel Blob public storage. */
export function isVercelBlobUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

/** Best-effort deletion of a Vercel Blob URL when a DB transaction rolls back or an image is removed. */
export async function deleteBlobByUrl(url: string): Promise<void> {
  if (!isVercelBlobUrl(url)) return;
  const token = getBlobReadWriteToken();
  if (!token) return;
  try {
    await del(url, { token });
  } catch (err) {
    console.error("[blob-storage] Error al eliminar blob:", err);
  }
}
