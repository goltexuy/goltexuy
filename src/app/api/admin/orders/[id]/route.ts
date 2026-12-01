import { after, NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { OrderError, transitionOrderStatus } from "@/lib/orders";
import { sendZernioServerEvent } from "@/lib/zernio-server";

const VALID_STATUSES = new Set<string>(Object.values(OrderStatus));

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: string };

    if (!body.status || !VALID_STATUSES.has(body.status)) {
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
    const message = err instanceof Error ? err.message : "Error al actualizar la orden.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
