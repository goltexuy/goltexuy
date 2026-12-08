import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getPublicProductImage } from "@/lib/admin-products";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/image-utils";

const SAFE_ALLOWED_HOSTS = new Set(["picsum.photos", "lh3.googleusercontent.com"]);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || id.length > 120) {
      return NextResponse.redirect(new URL(PLACEHOLDER_IMAGE_SRC, request.url), 307);
    }

    const result = await getPublicProductImage(id);

    if (result.kind === "binary") {
      const safeMime =
        result.mimeType && !result.mimeType.toLowerCase().includes("svg")
          ? result.mimeType
          : "application/octet-stream";
      const buf = Buffer.from(result.data);
      const etag = `"${createHash("sha256").update(buf).digest("hex").slice(0, 16)}"`;
      const cacheControl = "public, max-age=31536000, immutable";
      if (request.headers.get("if-none-match") === etag) {
        return new NextResponse(null, {
          status: 304,
          headers: {
            ETag: etag,
            "Cache-Control": cacheControl,
          },
        });
      }
      return new NextResponse(buf, {
        headers: {
          "Content-Type": safeMime,
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Cache-Control": cacheControl,
          ETag: etag,
        },
      });
    }

    if (result.kind === "redirect") {
      try {
        const parsed = new URL(result.url);
        if (parsed.protocol === "https:" && SAFE_ALLOWED_HOSTS.has(parsed.hostname)) {
          return NextResponse.redirect(result.url, 307);
        }
      } catch {
        // Fall through to placeholder
      }
    }

    return NextResponse.redirect(
      new URL(PLACEHOLDER_IMAGE_SRC, request.url),
      307
    );
  } catch (err) {
    console.error("[api/images] Error obteniendo imagen:", err);
    return NextResponse.redirect(new URL(PLACEHOLDER_IMAGE_SRC, request.url), 307);
  }
}
