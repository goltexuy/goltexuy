import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? "";
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format");

    const subscribers = await prisma.subscriber.findMany({
      orderBy: { createdAt: "desc" },
      take: 2000,
    });

    if (format === "csv") {
      const headers = [
        "id",
        "nombre",
        "email",
        "whatsapp",
        "favorito",
        "consentimiento",
        "consentAt",
        "origen",
        "unsubscribedAt",
        "createdAt",
      ];
      const rows = subscribers.map((s) =>
        [
          escapeCsvCell(s.id),
          escapeCsvCell(s.nombre),
          escapeCsvCell(s.email),
          escapeCsvCell(s.whatsapp),
          escapeCsvCell(s.favorito),
          s.consentimiento ? "true" : "false",
          escapeCsvCell(s.consentAt.toISOString()),
          escapeCsvCell(s.origen),
          escapeCsvCell(s.unsubscribedAt ? s.unsubscribedAt.toISOString() : ""),
          escapeCsvCell(s.createdAt.toISOString()),
        ].join(",")
      );

      const csv = [headers.join(","), ...rows].join("\r\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="suscriptores-club-goltex.csv"',
        },
      });
    }

    return NextResponse.json({ subscribers });
  } catch (err) {
    console.error("[api/admin/subscribers] Error listando suscriptores:", err);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 }
    );
  }
}
