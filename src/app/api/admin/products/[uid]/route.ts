import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  deleteAdminProduct,
  getAdminErrorResponse,
  getAdminProductByUid,
  revalidateCatalogPaths,
  updateAdminProduct,
} from "@/lib/admin-products";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ uid: string }> }
) {
  const denied = await requireAdminSession();
  if (denied) return denied;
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
  const denied = await requireAdminSession();
  if (denied) return denied;
  try {
    const { uid } = await params;
    const body = await request.json();
    const product = await updateAdminProduct(uid, body);
    revalidateCatalogPaths(product.slug);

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
  const denied = await requireAdminSession();
  if (denied) return denied;
  try {
    const { uid } = await params;
    const deleted = await deleteAdminProduct(uid);
    revalidateCatalogPaths(deleted.slug);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
  }
}
