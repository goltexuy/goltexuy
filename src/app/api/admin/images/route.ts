import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const productUid = formData.get("productUid");
    const isCoverRaw = formData.get("isCover");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ningún archivo." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "El archivo debe ser una imagen válida." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "La imagen no puede superar los 4 MB." },
        { status: 400 }
      );
    }

    if (typeof productUid !== "string" || !productUid.trim()) {
      return NextResponse.json(
        { error: "Se requiere productUid para asociar la imagen." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const isCover = isCoverRaw === "true";

    const created = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.productImage.count({
        where: { productId: productUid },
      });

      const shouldBeCover = isCover || existingCount === 0;
      if (shouldBeCover) {
        await tx.productImage.updateMany({
          where: { productId: productUid },
          data: { isCover: false },
        });
      }

      const tempUrl = `/api/images/pending-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const img = await tx.productImage.create({
        data: {
          productId: productUid,
          url: tempUrl,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          data: buffer,
          position: existingCount,
          isCover: shouldBeCover,
        },
        select: {
          id: true,
          productId: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          position: true,
          isCover: true,
          createdAt: true,
        },
      });

      const finalUrl = `/api/images/${img.id}?v=${file.size}`;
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
          where: { uid: productUid },
          data: { image_link: finalUrl },
        });
      }

      return updatedImg;
    }, { maxWait: 15_000, timeout: 30_000 });

    revalidatePath("/", "layout");
    revalidatePath("/admin");

    return NextResponse.json(
      {
        image: {
          ...created,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { error: "No se pudo guardar la imagen en la base de datos." },
      { status: 500 }
    );
  }
}
