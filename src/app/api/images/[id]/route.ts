import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const image = await prisma.productImage.findUnique({
    where: { id },
    select: {
      data: true,
      mimeType: true,
      url: true,
    },
  });

  if (image?.data) {
    return new NextResponse(Buffer.from(image.data), {
      headers: {
        "Content-Type": image.mimeType || "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  if (image?.url && /^https?:\/\//i.test(image.url)) {
    return NextResponse.redirect(image.url, 307);
  }

  return NextResponse.redirect(
    new URL("/images/jersey-placeholder.svg", request.url),
    307
  );
}
