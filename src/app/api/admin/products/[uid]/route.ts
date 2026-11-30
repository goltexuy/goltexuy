import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminValidationError,
  deleteAdminProduct,
  getAdminProductByUid,
  updateAdminProduct,
} from "@/lib/admin-products";

function mapPrismaError(err: unknown): NextResponse {
  if (err instanceof AdminValidationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Ya existe otro producto con ese SKU (id) o slug." },
        { status: 409 }
      );
    }
    if (err.code === "P2025") {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }
  }
  console.error("Admin product [uid] API error:", err);
  return NextResponse.json(
    { error: "Error interno del servidor." },
    { status: 500 }
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    const product = await getAdminProductByUid(uid);
    if (!product) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch (err) {
    return mapPrismaError(err);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    const body = await request.json();
    const product = await updateAdminProduct(uid, body);

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/catalogo");
    revalidatePath("/admin");
    if (product.slug) revalidatePath(`/producto/${product.slug}`);

    return NextResponse.json({ product });
  } catch (err) {
    return mapPrismaError(err);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    const deleted = await deleteAdminProduct(uid);

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/catalogo");
    revalidatePath("/admin");
    if (deleted.slug) revalidatePath(`/producto/${deleted.slug}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return mapPrismaError(err);
  }
}
