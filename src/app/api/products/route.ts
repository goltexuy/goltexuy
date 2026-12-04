import { NextResponse } from "next/server";
import { getActiveProducts } from "@/lib/products";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = Number.parseInt(searchParams.get("limit") ?? "48", 10);
    const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const take = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 48;
    const page = Number.isFinite(rawPage) ? Math.max(rawPage, 1) : 1;
    const skip = (page - 1) * take;

    const collection = searchParams.get("coleccion") ?? undefined;
    const productType = searchParams.get("tipo") ?? undefined;
    const sport = searchParams.get("deporte") ?? undefined;

    const products = await getActiveProducts({
      take,
      skip,
      collection,
      productType,
      sport,
    });
    return NextResponse.json({ products, page, limit: take });
  } catch (err) {
    console.error("[api/products] Error cargando productos:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 },
    );
  }
}
