import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  deleteAdminProduct,
  getAdminErrorResponse,
  getAdminProductByUid,
  updateAdminProduct,
} from "@/lib/admin-products";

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
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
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
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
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
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
  }
}
