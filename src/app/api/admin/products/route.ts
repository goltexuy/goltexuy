import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminValidationError,
  createAdminProduct,
  getAdminProducts,
} from "@/lib/admin-products";

function mapPrismaError(err: unknown): NextResponse {
  if (err instanceof AdminValidationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Ya existe un producto con ese SKU (id) o slug." },
        { status: 409 }
      );
    }
    if (err.code === "P2025") {
      return NextResponse.json(
        { error: "Registro no encontrado." },
        { status: 404 }
      );
    }
  }
  console.error("Admin products API error:", err);
  return NextResponse.json(
    { error: "Error interno del servidor." },
    { status: 500 }
  );
}

export async function GET() {
  try {
    const products = await getAdminProducts();
    return NextResponse.json({ products });
  } catch (err) {
    return mapPrismaError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const product = await createAdminProduct(body);

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/catalogo");
    revalidatePath("/admin");
    if (product.slug) revalidatePath(`/producto/${product.slug}`);

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return mapPrismaError(err);
  }
}
