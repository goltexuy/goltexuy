import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import {
  EMAIL_REGEX,
  SORTEO_CONFIG,
  generateReferralCode,
  normalizeUyWhatsapp,
} from '@/lib/sorteo';

function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? '';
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
    const format = searchParams.get('format');

    const entries = await prisma.giveawayEntry.findMany({
      where: { campaignSlug: SORTEO_CONFIG.campaignSlug },
      orderBy: { createdAt: 'desc' },
      take: 2000,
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

interface AdminSorteoEntryInput {
  nombre?: unknown;
  instagramHandle?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  favorito?: unknown;
  canal?: unknown;
}

function normalizeHandle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^@+/, '').toLowerCase().replace(/[^a-z0-9._]/g, '');
}

async function createUniqueReferralCode(): Promise<string> {
  let code = generateReferralCode();
  for (let i = 0; i < 5; i += 1) {
    const exists = await prisma.giveawayEntry.findUnique({
      where: { referralCode: code },
      select: { id: true },
    });
    if (!exists) return code;
    code = generateReferralCode();
  }
  return code;
}

export async function POST(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  try {
    const body = (await request.json()) as
      | AdminSorteoEntryInput
      | { entries?: AdminSorteoEntryInput[] };

    const rawItems: AdminSorteoEntryInput[] =
      'entries' in body && Array.isArray(body.entries)
        ? body.entries
        : [body as AdminSorteoEntryInput];

    if (rawItems.length === 0 || rawItems.length > 200) {
      return NextResponse.json(
        { ok: false, error: 'Enviá entre 1 y 200 participantes por lote.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const created: { nombre: string; email: string; referralCode: string }[] = [];
    const skipped: { input: string; reason: string }[] = [];
    const seenWhatsApp = new Set<string>();

    for (const item of rawItems) {
      const handle = normalizeHandle(item.instagramHandle);
      const rawNombre = typeof item.nombre === 'string' ? item.nombre.trim() : '';
      const nombre = (rawNombre || (handle ? `@${handle}` : '')).slice(0, 160);

      const rawEmail =
        typeof item.email === 'string' ? item.email.trim().toLowerCase() : '';
      const email = EMAIL_REGEX.test(rawEmail)
        ? rawEmail.slice(0, 200)
        : handle
          ? `ig.${handle}@instagram.goltex.local`.slice(0, 200)
          : '';

      if (!nombre || !email) {
        skipped.push({
          input: rawNombre || handle || '(vacío)',
          reason: 'Falta nombre/usuario de Instagram o email válido.',
        });
        continue;
      }

      const existing = await prisma.giveawayEntry.findUnique({
        where: {
          campaignSlug_email: {
            campaignSlug: SORTEO_CONFIG.campaignSlug,
            email,
          },
        },
        select: { id: true },
      });

      if (existing) {
        skipped.push({ input: nombre, reason: 'Ya estaba registrado.' });
        continue;
      }

      const rawWa = typeof item.whatsapp === 'string' ? item.whatsapp.trim() : '';
      const whatsapp = (rawWa ? normalizeUyWhatsapp(rawWa) ?? rawWa : 'Instagram').slice(
        0,
        60
      );

      // Deduplicate WhatsApp within the same batch
      if (seenWhatsApp.has(whatsapp)) {
        skipped.push({ input: nombre, reason: 'WhatsApp duplicado en el mismo lote.' });
        continue;
      }
      seenWhatsApp.add(whatsapp);

      const favorito =
        typeof item.favorito === 'string' && item.favorito.trim()
          ? item.favorito.trim().slice(0, 160)
          : null;
      const canal =
        typeof item.canal === 'string' && item.canal.trim()
          ? item.canal.trim().slice(0, 80)
          : handle
            ? 'instagram'
            : 'web-admin';

      const referralCode = await createUniqueReferralCode();

      const entry = await prisma.giveawayEntry.create({
        data: {
          campaignSlug: SORTEO_CONFIG.campaignSlug,
          nombre,
          email,
          whatsapp,
          favorito,
          referralCode,
          utmSource: handle ? 'instagram' : canal,
          utmMedium: handle ? 'manual-ig' : 'manual-admin',
          utmCampaign: SORTEO_CONFIG.campaignSlug,
          utmContent: handle ? `@${handle}` : null,
          mayor18: true,
          consentimiento: true,
          consentAt: now,
        },
        select: { nombre: true, email: true, referralCode: true },
      });

      created.push(entry);
    }

    return NextResponse.json(
      {
        ok: true,
        createdCount: created.length,
        skippedCount: skipped.length,
        created,
        skipped,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/admin/sorteo] Error registrando participantes:', err);
    return NextResponse.json(
      { ok: false, error: 'Error interno al registrar participantes.' },
      { status: 500 }
    );
  }
}
