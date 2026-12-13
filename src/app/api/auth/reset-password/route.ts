import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { validateNewPassword } from "@/lib/auth-validation";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

function hashIp(request: Request): string | null {
  const rawIp = getClientIp(request);
  if (!rawIp || rawIp === 'unknown') return null;
  const salt = process.env.AUTH_SECRET;
  if (!salt) return null;
  return crypto.createHash('sha256').update(`${salt}:ip:${rawIp}`).digest('hex');
}

function hashUserAgent(request: Request): string | null {
  const ua = request.headers.get('user-agent');
  if (!ua) return null;
  const salt = process.env.AUTH_SECRET;
  if (!salt) return null;
  return crypto.createHash('sha256').update(`${salt}:ua:${ua}`).digest('hex');
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`reset-password:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  let body: { token?: string; password?: string } | null = null;
  try {
    body = (await request.json()) as { token?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const rawToken = typeof body?.token === "string" ? body.token.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!rawToken) {
    return NextResponse.json(
      { error: "El enlace de recuperación es inválido o está incompleto." },
      { status: 400 },
    );
  }

  const passwordError = validateNewPassword(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError, field: "password" }, { status: 400 });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expires: true, usedAt: true, ipHash: true, uaHash: true },
    });

    if (!resetToken || resetToken.usedAt || resetToken.expires < new Date()) {
      return NextResponse.json(
        { error: "El enlace de recuperación expiró o ya fue utilizado. Solicitá uno nuevo." },
        { status: 400 },
      );
    }

    // Validate IP and User-Agent binding
    const currentIpHash = hashIp(request);
    const currentUaHash = hashUserAgent(request);
    if (resetToken.ipHash && currentIpHash && resetToken.ipHash !== currentIpHash) {
      return NextResponse.json(
        { error: "El enlace de recuperación no es válido para esta sesión. Solicitá uno nuevo." },
        { status: 400 },
      );
    }
    if (resetToken.uaHash && currentUaHash && resetToken.uaHash !== currentUaHash) {
      return NextResponse.json(
        { error: "El enlace de recuperación no es válido para esta sesión. Solicitá uno nuevo." },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const consumed = await prisma.$transaction(async (tx) => {
      const updatedToken = await tx.passwordResetToken.updateMany({
        where: { id: resetToken.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (updatedToken.count !== 1) {
        return false;
      }
      await tx.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash, passwordChangedAt: new Date() },
      });
      return true;
    });

    if (!consumed) {
      return NextResponse.json(
        { error: "El enlace de recuperación expiró o ya fue utilizado. Solicitá uno nuevo." },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/auth/reset-password] Error:", err);
    return NextResponse.json(
      { error: "No pudimos restablecer la contraseña. Intentá nuevamente." },
      { status: 500 },
    );
  }
}
