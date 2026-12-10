import { NextResponse } from "next/server";
import { getPrivateBlobByPathname } from "@/lib/blob-storage";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/image-utils";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;
    const pathname = segments
      .map((s) => decodeURIComponent(s))
      .filter((s) => s && s !== "." && s !== "..")
      .join("/");

    if (!pathname || pathname.length > 500) {
      return NextResponse.redirect(
        new URL(PLACEHOLDER_IMAGE_SRC, request.url),
        307
      );
    }

    const ifNoneMatch = request.headers.get("if-none-match");
    const result = await getPrivateBlobByPathname(pathname, ifNoneMatch);

    if (!result) {
      return NextResponse.redirect(
        new URL(PLACEHOLDER_IMAGE_SRC, request.url),
        307
      );
    }

    const cacheControl = "public, max-age=31536000, immutable";

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          "Cache-Control": cacheControl,
        },
      });
    }

    const safeMime =
      result.blob.contentType &&
      !result.blob.contentType.toLowerCase().includes("svg")
        ? result.blob.contentType
        : "application/octet-stream";

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": safeMime,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": cacheControl,
        ETag: result.blob.etag,
      },
    });
  } catch (err) {
    console.error("[api/blob] Error obteniendo blob:", err);
    return NextResponse.redirect(
      new URL(PLACEHOLDER_IMAGE_SRC, request.url),
      307
    );
  }
}
