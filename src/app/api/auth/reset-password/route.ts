import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { validateNewPassword } from "@/lib/auth-validation";

export async function POST(request: Request) {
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

  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expires: true, usedAt: true },
  });

  if (!resetToken || resetToken.usedAt || resetToken.expires < new Date()) {
    return NextResponse.json(
      { error: "El enlace de recuperación expiró o ya fue utilizado. Solicitá uno nuevo." },
      { status: 400 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
