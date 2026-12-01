import { NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { requireAdminSession } from "@/lib/admin-auth";
import { listOrders, OrderError } from "@/lib/orders";

const VALID_STATUSES = new Set<string>(Object.values(OrderStatus));

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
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
    console.error("[api/admin/orders] Error listando órdenes:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 },
    );
  }
}
