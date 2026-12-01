import { cookies } from "next/headers";
import { after, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createOrderInquiry, OrderError, type CreateOrderInput } from "@/lib/orders";
import { sendZernioServerEvent } from "@/lib/zernio-server";

export async function POST(request: Request) {
  let body: Partial<CreateOrderInput> | null = null;
  try {
    body = (await request.json()) as Partial<CreateOrderInput>;
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  try {
    const [cookieStore, session] = await Promise.all([cookies(), auth()]);
    const zidCookie = cookieStore.get("_zid")?.value ?? null;

    const order = await createOrderInquiry({
      orderCode: body.orderCode,
      userId: session?.user?.id ?? null,
      buyerName: body.buyerName,
      buyerEmail: body.buyerEmail,
      buyerPhone: body.buyerPhone,
      department: body.department,
      locality: body.locality,
      address: body.address,
      docCi: body.docCi,
      shippingMethod: body.shippingMethod,
      paymentMethod: body.paymentMethod,
      notes: body.notes,
      totalUyu: Number(body.totalUyu ?? 0),
      items: Array.isArray(body.items) ? body.items : [],
      zernioVisitorId: body.zernioVisitorId ?? zidCookie,
      zernioEventId: body.zernioEventId ?? null,
    });

    after(async () => {
      await sendZernioServerEvent({
        eventName: "Lead",
        eventId: order.zernioEventId ?? `lead_${order.orderCode}`,
        value: order.totalUyu,
        currency: "UYU",
        orderId: order.orderCode,
        visitorId: order.zernioVisitorId,
        email: order.buyerEmail,
        phone: order.buyerPhone,
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[api/orders] Error registrando orden:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 },
    );
  }
}
