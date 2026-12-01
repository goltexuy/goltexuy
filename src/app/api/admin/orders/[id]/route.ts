import { after, NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { requireAdminSession } from "@/lib/admin-auth";
import { OrderError, transitionOrderStatus } from "@/lib/orders";
import { sendZernioServerEvent } from "@/lib/zernio-server";

const VALID_STATUSES = new Set<string>(Object.values(OrderStatus));

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  let body: { status?: string } | null = null;
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  try {
    const { id } = await context.params;

    if (!body?.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json({ error: "Estado de destino inválido." }, { status: 400 });
    }

    const order = await transitionOrderStatus(id, body.status as OrderStatus);

    if (order.status === "CONFIRMED") {
      after(async () => {
        await sendZernioServerEvent({
          eventName: "Purchase",
          eventId: `purchase_${order.orderCode}`,
          value: order.totalUyu,
          currency: "UYU",
          orderId: order.orderCode,
          visitorId: order.zernioVisitorId,
          email: order.buyerEmail,
          phone: order.buyerPhone,
        });
      });
    }

    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[api/admin/orders/[id]] Error actualizando orden:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 },
    );
  }
}
