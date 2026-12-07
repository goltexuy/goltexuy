import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import {
  EMAIL_REGEX,
  SORTEO_CONFIG,
  generateReferralCode,
  normalizeUyWhatsapp,
} from '@/lib/sorteo';

interface SorteoPayload {
  nombre?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  favorito?: unknown;
  consentimiento?: unknown;
  mayor18?: unknown;
  sitio_web?: unknown;
  ref?: unknown;
  utm_source?: unknown;
  utm_medium?: unknown;
  utm_campaign?: unknown;
  utm_content?: unknown;
}

function isCampaignClosed(): boolean {
  const closeMs = new Date(SORTEO_CONFIG.closeAtIso).getTime();
  return Number.isFinite(closeMs) && Date.now() >= closeMs;
}

function hashClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  const rawIp = forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip')?.trim();
  if (!rawIp) return null;
  const salt = process.env.AUTH_SECRET || 'goltex-sorteo-uy';
  return crypto.createHash('sha256').update(`${salt}:${rawIp}`).digest('hex');
}

function cleanTracking(val: unknown, maxLen = 80): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

export async function GET() {
  try {
    const count = await prisma.giveawayEntry.count({
      where: { campaignSlug: SORTEO_CONFIG.campaignSlug },
    });
    return NextResponse.json({
      count: SORTEO_CONFIG.baseParticipantsCount + count,
      closed: isCampaignClosed(),
    });
  } catch (err) {
    console.error('[api/sorteo] Error consultando conteo:', err);
    return NextResponse.json({
      count: SORTEO_CONFIG.baseParticipantsCount,
      closed: isCampaignClosed(),
    });
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`sorteo:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    if (isCampaignClosed()) {
      return NextResponse.json(
        {
          ok: false,
          closed: true,
          error: 'Las inscripciones para este sorteo ya cerraron.',
        },
        { status: 400 }
      );
    }

    let body: SorteoPayload | null = null;
    try {
      body = (await request.json()) as SorteoPayload;
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Solicitud JSON inválida.' },
        { status: 400 }
      );
    }
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Solicitud JSON inválida.' },
        { status: 400 }
      );
    }

    // Honeypot anti-bot
    if (typeof body.sitio_web === 'string' && body.sitio_web.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: 'No pudimos procesar la solicitud.' },
        { status: 400 }
      );
    }

    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawWhatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim() : '';
    const whatsapp = normalizeUyWhatsapp(rawWhatsapp);
    const favorito = cleanTracking(body.favorito, 160);
    const consentimiento = body.consentimiento === true;
    const mayor18 = body.mayor18 === true;

    const errors: Record<string, string> = {};
    if (!nombre || nombre.length < 2) {
      errors.nombre = '¿Cómo te llamás? Lo necesitamos para avisarte si ganás.';
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.email =
        'Revisá el email: parece que le falta algo (ejemplo: nombre@gmail.com).';
    }
    if (!whatsapp) {
      errors.whatsapp =
        'Ese número no parece un celular uruguayo. Escribilo así: 99 123 456.';
    }
    if (!consentimiento) {
      errors.consentimiento =
        'Marcá esta casilla para participar: así te avisamos si ganás y te mandamos novedades.';
    }
    if (!mayor18) {
      errors.mayor18 =
        'Marcá esta casilla para participar: el sorteo es solo para mayores de 18 años.';
    }

    if (Object.keys(errors).length > 0 || !whatsapp) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    // Check existing entry for this email + campaign
    const existing = await prisma.giveawayEntry.findUnique({
      where: {
        campaignSlug_email: {
          campaignSlug: SORTEO_CONFIG.campaignSlug,
          email: email.slice(0, 200),
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          ok: true,
          alreadyRegistered: true,
          message:
            'Ese email ya está anotado en el sorteo. Revisá tu WhatsApp o correo para ver tu link personal.',
        },
        { status: 200 }
      );
    }

    // Validate referral code (must exist in same campaign and not share same WhatsApp)
    const rawRef = cleanTracking(body.ref, 24)?.toUpperCase() || null;
    let validReferredByCode: string | null = null;
    if (rawRef) {
      const referrer = await prisma.giveawayEntry.findUnique({
        where: { referralCode: rawRef },
        select: { campaignSlug: true, whatsapp: true, referralCode: true },
      });
      if (
        referrer &&
        referrer.campaignSlug === SORTEO_CONFIG.campaignSlug &&
        referrer.whatsapp !== whatsapp
      ) {
        validReferredByCode = referrer.referralCode;
      }
    }

    // Generate unique referral code
    let referralCode = generateReferralCode();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const collision = await prisma.giveawayEntry.findUnique({
        where: { referralCode },
        select: { id: true },
      });
      if (!collision) break;
      referralCode = generateReferralCode();
    }

    const now = new Date();
    const ipHash = hashClientIp(request);
    const utmSource = cleanTracking(body.utm_source);
    const utmMedium = cleanTracking(body.utm_medium);
    const utmCampaign = cleanTracking(body.utm_campaign);
    const utmContent = cleanTracking(body.utm_content);

    const created = await prisma.$transaction(async (tx) => {
      const entry = await tx.giveawayEntry.create({
        data: {
          campaignSlug: SORTEO_CONFIG.campaignSlug,
          nombre: nombre.slice(0, 160),
          email: email.slice(0, 200),
          whatsapp,
          favorito,
          referralCode,
          referredByCode: validReferredByCode,
          ipHash,
          utmSource,
          utmMedium,
          utmCampaign,
          utmContent,
          mayor18: true,
          consentimiento: true,
          consentAt: now,
        },
        select: {
          nombre: true,
          referralCode: true,
        },
      });

      await tx.subscriber.upsert({
        where: { email: email.slice(0, 200) },
        update: {
          nombre: nombre.slice(0, 160),
          whatsapp,
          ...(favorito ? { favorito } : {}),
          consentimiento: true,
          consentAt: now,
          origen: SORTEO_CONFIG.campaignSlug,
          unsubscribedAt: null,
        },
        create: {
          nombre: nombre.slice(0, 160),
          email: email.slice(0, 200),
          whatsapp,
          favorito,
          consentimiento: true,
          consentAt: now,
          origen: SORTEO_CONFIG.campaignSlug,
        },
      });

      return entry;
    });

    return NextResponse.json(
      {
        ok: true,
        alreadyRegistered: false,
        entry: {
          nombre: created.nombre,
          referralCode: created.referralCode,
          extraChances: 0,
          totalChances: 1,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/sorteo] Error guardando inscripción:', err);
    return NextResponse.json(
      {
        ok: false,
        error:
          'Uy, algo falló al guardar tu inscripción. Intentá de nuevo en un momento.',
      },
      { status: 500 }
    );
  }
}
