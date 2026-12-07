import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  getAdminErrorResponse,
  uploadAdminProductImage,
} from "@/lib/admin-products";

export async function POST(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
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

    if (typeof productUid !== "string" || !productUid.trim()) {
      return NextResponse.json(
        { error: "Se requiere productUid para asociar la imagen." },
        { status: 400 }
      );
    }

    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: "La imagen no puede superar los 4 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const image = await uploadAdminProductImage({
      productUid,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      buffer,
      isCover: isCoverRaw === "true",
    });

    return NextResponse.json({ image }, { status: 201 });
  } catch (err) {
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
  }
}
