import { NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { listOrders, OrderError } from "@/lib/orders";

const VALID_STATUSES = new Set<string>(Object.values(OrderStatus));

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");

    let status: OrderStatus | undefined;
    if (statusParam) {
      if (!VALID_STATUSES.has(statusParam)) {
        return NextResponse.json({ error: "Estado de orden inválido." }, { status: 400 });
      }
      status = statusParam as OrderStatus;
    }

    const orders = await listOrders(status);
    return NextResponse.json({ orders });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Error al listar órdenes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
