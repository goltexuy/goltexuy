import { NextResponse } from "next/server";
import { getActiveProducts } from "@/lib/products";

export async function GET() {
  try {
    const products = await getActiveProducts();
    return NextResponse.json({ products });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudieron cargar los productos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
