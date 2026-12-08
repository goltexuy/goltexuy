export const SORTEO_CONFIG = {
  campaignSlug: 'sorteo-reyes-2027',
  instagramHandle: '@goltex.uy',
  instagramUrl: 'https://www.instagram.com/goltex.uy',
  siteUrl: 'https://goltexuy.vercel.app',
  closeAtIso:
    process.env.NEXT_PUBLIC_SORTEO_CLOSE_AT || '2027-01-05T23:59:00-03:00',
  closeLabel: '5 de enero de 2027 a las 23:59',
  closeShortLabel: '5/01 a las 23:59',
  drawDateLabel: 'miércoles 6 de enero de 2027 (Reyes)',
  drawShortLabel: '6/01 (Reyes)',
  maxExtraChances: 10,
  baseParticipantsCount: 0,
  minVisibleParticipantsCount: 15,
  prizeValueLabel: 'más de $2.500 UYU',
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normalizes a Uruguayan mobile number to "+598 9X XXX XXX" or returns null if invalid.
 */
export function normalizeUyWhatsapp(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('598')) {
    digits = digits.slice(3);
  }
  if (digits.length === 8 && digits.startsWith('9')) {
    digits = `0${digits}`;
  }
  if (!/^09\d{7}$/.test(digits)) {
    return null;
  }
  const local = digits.slice(1); // 9XXXXXXX (8 digits)
  return `+598 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 8)}`;
}

const COMMON_EMAIL_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
  'live.com',
  'adinet.com.uy',
  'hotmail.es',
  'yahoo.com.ar',
  'outlook.es',
];

const KNOWN_VALID_DOMAINS = new Set([
  'yahoo.com.uy',
  'yahoo.com.mx',
  'yahoo.com.br',
  'yahoo.es',
  'ymail.com',
  'mail.com',
  'email.com',
  'live.cl',
  'hotmail.fr',
  'hotmail.it',
]);

function levenshtein(a: string, b: string): number {
  const m: number[][] = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j += 1) {
    m[0][j] = j;
  }
  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      m[i][j] = Math.min(
        m[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1),
        m[i][j - 1] + 1,
        m[i - 1][j] + 1
      );
    }
  }
  return m[b.length][a.length];
}

export function suggestEmailTypo(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex < 1) return null;
  const domain = normalized.slice(atIndex + 1);
  if (COMMON_EMAIL_DOMAINS.includes(domain) || KNOWN_VALID_DOMAINS.has(domain)) {
    return null;
  }
  for (const candidate of COMMON_EMAIL_DOMAINS) {
    if (levenshtein(domain, candidate) <= 2) {
      return `${normalized.slice(0, atIndex + 1)}${candidate}`;
    }
  }
  return null;
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateReferralCode(length = 8): string {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[idx];
  }
  return code;
}

export function isSorteoClosed(): boolean {
  const closeMs = new Date(SORTEO_CONFIG.closeAtIso).getTime();
  return Number.isFinite(closeMs) && Date.now() >= closeMs;
}

export function buildSorteoWhatsAppShareUrl(referralUrl: string): string {
  const text = [
    'Mirá este sorteo de Goltex.uy para Reyes (6/01): elegís la camiseta que quieras (Fútbol, Básquet o Retro) y te la mandan gratis a todo Uruguay.',
    'Te anotás en 30 seg sin etiquetar a nadie. Anotate con mi link y participamos los dos:',
    referralUrl,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
