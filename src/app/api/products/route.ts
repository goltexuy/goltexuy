import { NextResponse } from "next/server";
import { getActiveProducts } from "@/lib/products";

export async function GET() {
  try {
    const products = await getActiveProducts();
    return NextResponse.json({ products });
  } catch (err) {
    console.error("[api/products] Error cargando productos:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 },
    );
  }
}
