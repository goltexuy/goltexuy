import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { SORTEO_CONFIG } from '@/lib/sorteo';

function escapeCsvCell(value: string | null | undefined): string {
  const str = value ?? '';
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');

    const entries = await prisma.giveawayEntry.findMany({
      where: { campaignSlug: SORTEO_CONFIG.campaignSlug },
      orderBy: { createdAt: 'desc' },
    });

    // Count referrals per referralCode
    const referralCounts = new Map<string, number>();
    for (const entry of entries) {
      if (entry.referredByCode) {
        referralCounts.set(
          entry.referredByCode,
          (referralCounts.get(entry.referredByCode) ?? 0) + 1
        );
      }
    }

    const enriched = entries.map((entry) => {
      const rawReferrals = referralCounts.get(entry.referralCode) ?? 0;
      const extraChances = Math.min(rawReferrals, SORTEO_CONFIG.maxExtraChances);
      return {
        ...entry,
        referralsCount: rawReferrals,
        extraChances,
        totalChances: 1 + extraChances,
      };
    });

    if (format === 'csv') {
      const headers = [
        'id',
        'nombre',
        'email',
        'whatsapp',
        'favorito',
        'referralCode',
        'referredByCode',
        'referralsCount',
        'totalChances',
        'utmSource',
        'utmMedium',
        'utmCampaign',
        'createdAt',
      ];
      const rows = enriched.map((e) =>
        [
          escapeCsvCell(e.id),
          escapeCsvCell(e.nombre),
          escapeCsvCell(e.email),
          escapeCsvCell(e.whatsapp),
          escapeCsvCell(e.favorito),
          escapeCsvCell(e.referralCode),
          escapeCsvCell(e.referredByCode),
          String(e.referralsCount),
          String(e.totalChances),
          escapeCsvCell(e.utmSource),
          escapeCsvCell(e.utmMedium),
          escapeCsvCell(e.utmCampaign),
          escapeCsvCell(e.createdAt.toISOString()),
        ].join(',')
      );

      const csv = [headers.join(','), ...rows].join('\r\n');
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="participantes-sorteo-goltex.csv"',
        },
      });
    }

    return NextResponse.json({
      campaignSlug: SORTEO_CONFIG.campaignSlug,
      total: enriched.length,
      entries: enriched,
    });
  } catch (err) {
    console.error('[api/admin/sorteo] Error listando participantes:', err);
    return NextResponse.json(
      { error: 'Error interno del servidor.' },
      { status: 500 }
    );
  }
}
