import { NextResponse } from "next/server";
import {
  createAdminProduct,
  getAdminErrorResponse,
  getAdminProducts,
  revalidateCatalogPaths,
} from "@/lib/admin-products";

export async function GET() {
  try {
    const products = await getAdminProducts();
    return NextResponse.json({ products });
  } catch (err) {
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const product = await createAdminProduct(body);
    revalidateCatalogPaths(product.slug);

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const { message, status } = getAdminErrorResponse(err);
    return NextResponse.json({ error: message }, { status });
  }
}
