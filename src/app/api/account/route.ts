import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateName } from "@/lib/auth-validation";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        phone: true,
        department: true,
        locality: true,
        address: true,
        docCi: true,
        createdAt: true,
        orders: {
          orderBy: { createdAt: "desc" },
          take: 20,
          select: {
            id: true,
            orderCode: true,
            status: true,
            totalUyu: true,
            shippingMethod: true,
            paymentMethod: true,
            department: true,
            items: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (err) {
    console.error("[api/account] Error GET:", err);
    return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  type AccountUpdateBody = {
    name?: string;
    phone?: string;
    department?: string;
    locality?: string;
    address?: string;
    docCi?: string;
  };

  let body: AccountUpdateBody | null = null;

  try {
    body = (await request.json()) as AccountUpdateBody;
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const nameError = validateName(name);
  if (nameError) {
    return NextResponse.json({ error: nameError, field: "name" }, { status: 400 });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        ...(typeof body?.phone === "string" ? { phone: body.phone.trim().slice(0, 60) } : {}),
        ...(typeof body?.department === "string" ? { department: body.department.trim().slice(0, 80) } : {}),
        ...(typeof body?.locality === "string" ? { locality: body.locality.trim().slice(0, 120) } : {}),
        ...(typeof body?.address === "string" ? { address: body.address.trim().slice(0, 500) } : {}),
        ...(typeof body?.docCi === "string" ? { docCi: body.docCi.trim().slice(0, 40) } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        department: true,
        locality: true,
        address: true,
        docCi: true,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    console.error("[api/account] Error PATCH:", err);
    return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
  }
}
