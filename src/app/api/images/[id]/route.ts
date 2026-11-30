import { NextResponse } from "next/server";
import { getPublicProductImage } from "@/lib/admin-products";
import { PLACEHOLDER_IMAGE_SRC } from "@/lib/image-utils";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const result = await getPublicProductImage(id);

  if (result.kind === "binary") {
    return new NextResponse(Buffer.from(result.data), {
      headers: {
        "Content-Type": result.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  if (result.kind === "redirect") {
    return NextResponse.redirect(result.url, 307);
  }

  return NextResponse.redirect(
    new URL(PLACEHOLDER_IMAGE_SRC, request.url),
    307
  );
}
