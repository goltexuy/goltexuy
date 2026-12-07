import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

interface SubscriberPayload {
  nombre?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  favorito?: unknown;
  consentimiento?: unknown;
  origen?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`subscribers:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  let body: SubscriberPayload | null = null;
  try {
    body = (await request.json()) as SubscriberPayload;
  } catch {
    return NextResponse.json({ error: "Solicitud JSON inválida." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Solicitud JSON inválida." }, { status: 400 });
  }

  try {

    const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const whatsapp =
      typeof body.whatsapp === "string" && body.whatsapp.trim()
        ? body.whatsapp.trim().slice(0, 60)
        : null;
    const favorito =
      typeof body.favorito === "string" && body.favorito.trim()
        ? body.favorito.trim().slice(0, 160)
        : null;
    const consentimiento = body.consentimiento === true;
    const origen =
      typeof body.origen === "string" && body.origen.trim()
        ? body.origen.trim().slice(0, 80)
        : "club-goltex-home";

    if (!nombre || nombre.length < 2) {
      return NextResponse.json(
        { error: "Ingresá tu nombre para sumarte al Club Goltex." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Ingresá un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (!consentimiento) {
      return NextResponse.json(
        {
          error:
            "Tenés que aceptar recibir novedades y la Política de Privacidad para sumarte.",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.slice(0, 200);
    const existing = await prisma.subscriber.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json({ ok: true, alreadySubscribed: true }, { status: 200 });
    }

    const now = new Date();
    const subscriber = await prisma.subscriber.create({
      data: {
        nombre: nombre.slice(0, 160),
        email: normalizedEmail,
        whatsapp,
        favorito,
        consentimiento: true,
        consentAt: now,
        origen,
      },
      select: {
        id: true,
        nombre: true,
        email: true,
      },
    });

    return NextResponse.json({ ok: true, subscriber }, { status: 201 });
  } catch (err) {
    console.error("[api/subscribers] Error guardando suscriptor:", err);
    return NextResponse.json(
      { error: "No pudimos guardar tu suscripción. Intentá nuevamente." },
      { status: 500 }
    );
  }
}
