import { cookies } from "next/headers";
import { after, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createOrderInquiry, OrderError, type CreateOrderInput } from "@/lib/orders";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { sendZernioServerEvent } from "@/lib/zernio-server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`orders:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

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

    // If authenticated, verify buyer data matches user profile (prevent PII spoofing)
    let buyerName = body.buyerName;
    let buyerEmail = body.buyerEmail;
    let buyerPhone = body.buyerPhone;
    let department = body.department;
    let locality = body.locality;
    let address = body.address;
    let docCi = body.docCi;

    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, email: true, phone: true, department: true, locality: true, address: true, docCi: true },
      });
      if (user) {
        // Use authenticated user's data as source of truth; reject mismatched input
        if (body.buyerName && body.buyerName.trim() !== (user.name?.trim() ?? '')) {
          return NextResponse.json({ error: "El nombre no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.buyerEmail && body.buyerEmail.trim().toLowerCase() !== (user.email?.trim().toLowerCase() ?? '')) {
          return NextResponse.json({ error: "El email no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.buyerPhone && body.buyerPhone.trim() !== (user.phone?.trim() ?? '')) {
          return NextResponse.json({ error: "El teléfono no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.docCi && body.docCi.trim() !== (user.docCi?.trim() ?? '')) {
          return NextResponse.json({ error: "El documento no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.department && body.department.trim() !== (user.department?.trim() ?? '')) {
          return NextResponse.json({ error: "El departamento no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.locality && body.locality.trim() !== (user.locality?.trim() ?? '')) {
          return NextResponse.json({ error: "La localidad no coincide con tu cuenta." }, { status: 400 });
        }
        if (body.address && body.address.trim() !== (user.address?.trim() ?? '')) {
          return NextResponse.json({ error: "La dirección no coincide con tu cuenta." }, { status: 400 });
        }

        buyerName = user.name ?? body.buyerName;
        buyerEmail = user.email ?? body.buyerEmail;
        buyerPhone = user.phone ?? body.buyerPhone;
        department = user.department ?? body.department;
        locality = user.locality ?? body.locality;
        address = user.address ?? body.address;
        docCi = user.docCi ?? body.docCi;
      }
    }

    const order = await createOrderInquiry({
      userId: session?.user?.id ?? null,
      buyerName,
      buyerEmail,
      buyerPhone,
      department,
      locality,
      address,
      docCi,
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
