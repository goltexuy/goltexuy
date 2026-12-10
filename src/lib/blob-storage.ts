import { del, get, list, put } from "@vercel/blob";

const BLOB_PROXY_PREFIX = "/api/blob/";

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

/** Checks whether a URL belongs to Vercel Blob storage (public or private). */
export function isVercelBlobUrl(url: string): boolean {
  if (url.startsWith(BLOB_PROXY_PREFIX)) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname.endsWith(".public.blob.vercel-storage.com") ||
        parsed.hostname.endsWith(".private.blob.vercel-storage.com"))
    );
  } catch {
    return false;
  }
}

/** Converts a Vercel Blob URL (or relative blob pathname) into the local proxy URL `/api/blob/<pathname>`, leaving other URLs/paths untouched. */
export function toBlobProxyUrl(urlOrPathname: string): string {
  const trimmed = urlOrPathname.trim();
  if (!trimmed || trimmed.startsWith(BLOB_PROXY_PREFIX) || trimmed.startsWith("/")) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.protocol === "https:" &&
        (parsed.hostname.endsWith(".private.blob.vercel-storage.com") ||
          parsed.hostname.endsWith(".public.blob.vercel-storage.com"))
      ) {
        const cleanPath = parsed.pathname.replace(/^\/+/, "");
        return `${BLOB_PROXY_PREFIX}${cleanPath}`;
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${BLOB_PROXY_PREFIX}${cleanPath}`;
}

/** Uploads a product image buffer to Vercel Blob (private store) when a token is configured; returns proxy URL or null. */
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
    access: "private",
    contentType: params.mimeType,
    addRandomSuffix: true,
    token,
  });

  return toBlobProxyUrl(blob.pathname || blob.url);
}

/** Fetches a private blob stream from Vercel Blob by pathname. */
export async function getPrivateBlobByPathname(
  pathname: string,
  ifNoneMatch?: string | null
) {
  const token = getBlobReadWriteToken();
  if (!token) return null;

  return get(pathname, {
    access: "private",
    token,
    ...(ifNoneMatch ? { ifNoneMatch } : {}),
  });
}

/** Lists all image assets under `nuevas/` in the configured Vercel Blob store. */
export async function listNuevasBlobsFromVercel(): Promise<
  Array<{ fileName: string; url: string }>
> {
  const token = getBlobReadWriteToken();
  if (!token) return [];

  const results: Array<{ fileName: string; url: string }> = [];
  let cursor: string | undefined;

  do {
    const page = await list({
      prefix: "nuevas/",
      limit: 1000,
      cursor,
      token,
    });

    for (const blob of page.blobs) {
      if (!blob.pathname || blob.pathname.endsWith("/")) continue;
      const relName = blob.pathname.replace(/^nuevas\//, "");
      results.push({
        fileName: relName,
        url: toBlobProxyUrl(blob.pathname),
      });
    }

    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return results.sort((a, b) => a.fileName.localeCompare(b.fileName, "es"));
}

/** Best-effort deletion of a Vercel Blob URL or proxy path when a DB transaction rolls back or an image is removed. */
export async function deleteBlobByUrl(url: string): Promise<void> {
  if (!isVercelBlobUrl(url)) return;
  const token = getBlobReadWriteToken();
  if (!token) return;
  const target = url.startsWith(BLOB_PROXY_PREFIX)
    ? url.slice(BLOB_PROXY_PREFIX.length)
    : url;
  try {
    await del(target, { token });
  } catch (err) {
    console.error("[blob-storage] Error al eliminar blob:", err);
  }
}
