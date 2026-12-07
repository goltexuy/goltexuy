import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeEmail, validateEmail } from "@/lib/auth-validation";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`forgot-password:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  let body: { email?: string } | null = null;
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const rawEmail = typeof body?.email === "string" ? body.email : "";
  const emailError = validateEmail(rawEmail);
  if (emailError) {
    return NextResponse.json({ error: emailError, field: "email" }, { status: 400 });
  }

  try {
    const email = normalizeEmail(rawEmail);
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expires,
        },
      });

      const baseUrl = (
        process.env.APP_URL ||
        process.env.NEXTAUTH_URL ||
        "http://localhost:3000"
      ).replace(/\/+$/, "");
      const resetUrl = `${baseUrl}/restablecer-contrasena?token=${rawToken}`;

      if (process.env.NODE_ENV !== "production") {
        console.info(`[auth] Enlace de recuperación para ${user.email}: ${resetUrl}`);
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "Si existe una cuenta asociada a ese correo, te enviamos las instrucciones para restablecer tu contraseña.",
    });
  } catch (err) {
    console.error("[api/auth/forgot-password] Error:", err);
    return NextResponse.json(
      { error: "No pudimos procesar la solicitud. Intentá nuevamente." },
      { status: 500 },
    );
  }
}
