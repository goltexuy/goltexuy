import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createOrderInquiry, OrderError, type CreateOrderInput } from "@/lib/orders";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateOrderInput>;
    const cookieStore = await cookies();
    const zidCookie = cookieStore.get("_zid")?.value ?? null;

    const order = await createOrderInquiry({
      orderCode: body.orderCode,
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

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Error al registrar la orden.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
