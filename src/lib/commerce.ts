export type PaymentMethodId = 'transferencia' | 'mercadopago' | 'efectivo';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  shortLabel: string;
  badge?: string;
  description: string;
}

export const WHATSAPP_PHONE = '59892864559';
export const WHATSAPP_DISPLAY = '+598 92 864 559';
export const CONTACT_EMAIL = 'goltexuy@gmail.com';

export const CONTACT_SUBJECTS = [
  'Stock y talle',
  'Pedido por encargo',
  'Estampado / dorsal',
  'Cambio de talle',
  'Otro',
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodInfo> = {
  transferencia: {
    id: 'transferencia',
    label: 'Transferencia bancaria',
    shortLabel: 'Transferencia',
    badge: 'Sin recargo',
    description:
      'Te pasamos los datos de cuenta por WhatsApp una vez confirmado el stock y talle.',
  },
  mercadopago: {
    id: 'mercadopago',
    label: 'Mercado Pago',
    shortLabel: 'Mercado Pago',
    badge: 'Online',
    description:
      'Te enviamos el link de Mercado Pago por WhatsApp tras confirmar stock, talle y promociones vigentes.',
  },
  efectivo: {
    id: 'efectivo',
    label: 'Efectivo (a coordinar según entrega)',
    shortLabel: 'Efectivo',
    description:
      'Disponible al retirar o recibir por cadetería en Montevideo, o según coordinación previa por WhatsApp.',
  },
};

export const PAYMENT_TRUST_LABELS = [
  'Transferencia bancaria',
  'Mercado Pago',
  'Efectivo a coordinar',
] as const;

export const LOGISTICS_AGENCIES = [
  'DAC',
  'Mirtrans',
  'Correo Uruguayo',
] as const;

export const WHATSAPP_FLOW_NOTE =
  'Primero confirmamos stock y talle por WhatsApp; recién después coordinamos el pago y promociones vigentes.';

export function buildWhatsAppOrderUrl(params: {
  orderCode?: string;
  buyerName?: string;
  departmentName: string;
  locality?: string;
  shippingLabel: string;
  paymentLabel: string;
  itemsSummary: string[];
  totalUYU: number;
}): string {
  const lines = [
    'Hola Goltex.uy! Quiero confirmar stock, talle y coordinar el pago de mi pedido:',
    ...(params.orderCode ? [`Pedido: #${params.orderCode}`] : []),
    ...(params.buyerName ? [`Nombre: ${params.buyerName}`] : []),
    '',
    'Productos:',
    ...params.itemsSummary.map((line) => `- ${line}`),
    '',
    `Zona / Depto: ${params.departmentName}${params.locality ? ` (${params.locality})` : ''}`,
    `Entrega / Agencia: ${params.shippingLabel}`,
    `Medio de pago preferido: ${params.paymentLabel}`,
    `Total estimado: $ ${params.totalUYU.toLocaleString('es-UY')} UYU`,
    '',
    'Quedo atento/a para confirmar stock, promociones vigentes y coordinar el pago.',
  ];
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppInquiryUrl(params: {
  model: string;
  size: string;
  zone: 'Montevideo' | 'Interior';
}): string {
  const lines = [
    'Hola Goltex.uy! Quiero consultar disponibilidad:',
    `Producto: ${params.model.trim()}`,
    `Talle: ${params.size}`,
    `Entrega: ${params.zone}`,
    '',
    '¿Tienen stock disponible y promociones vigentes?',
  ];
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface JerseyVersionSpec {
  id: 'jugador' | 'fan' | 'retro';
  title: string;
  subtitle: string;
  description: string;
  tip?: string;
  priceHint: string;
  href: string;
}

export const JERSEY_VERSIONS: JerseyVersionSpec[] = [
  {
    id: 'jugador',
    title: 'Versión Jugador',
    subtitle: 'Corte Atlético',
    description:
      'Corte entallado en pecho y cintura, tela liviana y respirable, inspirada en la de cancha.',
    tip: 'Si dudás entre dos talles o la preferís holgada, pedí un talle más.',
    priceHint: 'Desde $ 2.690',
    href: '/catalogo',
  },
  {
    id: 'fan',
    title: 'Versión Hincha',
    subtitle: 'Calce Clásico',
    description:
      'Calce clásico, más suelto y resistente, ideal para el día a día, la calle o la tribuna.',
    priceHint: 'Desde $ 2.190',
    href: '/catalogo',
  },
  {
    id: 'retro',
    title: 'Edición Retro',
    subtitle: 'Clásicos Históricos',
    description:
      'Clásicos de época con etiquetas, cuellos y dorsales históricos que marcaron el fútbol uruguayo y mundial.',
    priceHint: 'Desde $ 2.490',
    href: '/catalogo?coleccion=retro',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Son camisetas oficiales?',
    answer:
      'No, y preferimos decírtelo de frente. No son productos oficiales ni licenciados por los clubes. Son camisetas de muy buena calidad, con escudo y número bien terminados, a una fracción del precio de una oficial. Antes de pagar te mandamos fotos y video reales de la tuya, así sabés exactamente qué recibís.',
  },
  {
    question: '¿Qué diferencia hay entre Versión Jugador y Versión Hincha?',
    answer:
      'El corte y la tela. La Versión Jugador tiene calce ajustado y tela liviana, inspirada en la de cancha. La Versión Hincha es más suelta y resistente, ideal para el día a día. Si dudás, escribinos y te asesoramos.',
  },
  {
    question: '¿Cómo sé que la calidad es buena?',
    answer:
      'No te pedimos que confíes a ciegas: ves la tuya en fotos reales antes de pagar, y si llega con falla o error nuestro, el cambio no tiene costo de envío. Mirá también las reseñas de nuestros clientes en Google.',
  },
  {
    question: '¿Por qué son más accesibles que en una tienda oficial?',
    answer:
      'Porque no pagás licencia ni marca. Pagás la camiseta, la pasión y una atención directa por WhatsApp.',
  },
  {
    question: '¿La puedo personalizar?',
    answer: 'Sí: nombre y número +$ 450, parche +$ 250.',
  },
  {
    question: '¿Hacen envíos al Interior?',
    answer:
      'A los 19 departamentos por DAC, Mirtrans o Correo Uruguayo, con seguimiento. El plazo depende de la agencia.',
  },
  {
    question: '¿Cómo pago?',
    answer: 'Transferencia, Mercado Pago o efectivo a coordinar.',
  },
  {
    question: '¿Tienen otros deportes?',
    answer:
      'Sí, además de fútbol trabajamos básquet y otros deportes según stock. Consultanos.',
  },
];

export interface SizeGuideRow {
  size: 'S' | 'M' | 'L' | 'XL';
  widthCm: string;
  lengthCm: string;
  heightLabel: string;
  minHeightCm: number;
  maxHeightCm: number;
}

export const SIZE_GUIDE_SPECS: SizeGuideRow[] = [
  {
    size: 'S',
    widthCm: '48–50 cm',
    lengthCm: '70–72 cm',
    heightLabel: '1,65–1,73 m',
    minHeightCm: 155,
    maxHeightCm: 172,
  },
  {
    size: 'M',
    widthCm: '51–53 cm',
    lengthCm: '72–74 cm',
    heightLabel: '1,73–1,80 m',
    minHeightCm: 173,
    maxHeightCm: 179,
  },
  {
    size: 'L',
    widthCm: '54–56 cm',
    lengthCm: '75–77 cm',
    heightLabel: '1,80–1,86 m',
    minHeightCm: 180,
    maxHeightCm: 185,
  },
  {
    size: 'XL',
    widthCm: '57–59 cm',
    lengthCm: '77–79 cm',
    heightLabel: '1,86 m o más',
    minHeightCm: 186,
    maxHeightCm: 205,
  },
];

export function buildWhatsAppContactMessage(params: {
  name: string;
  subject: ContactSubject;
  zone: 'Montevideo' | 'Interior';
  message: string;
}): string {
  const lines = [
    'Hola Goltex.uy! Te escribo desde la página de contacto:',
    `Nombre: ${params.name.trim()}`,
    `Motivo: ${params.subject}`,
    `Zona: ${params.zone}`,
    '',
    params.message.trim().slice(0, 800),
  ];
  return lines.join('\n');
}

export function buildWhatsAppContactUrl(params: {
  name: string;
  subject: ContactSubject;
  zone: 'Montevideo' | 'Interior';
  message: string;
}): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    buildWhatsAppContactMessage(params)
  )}`;
}

export function buildMailtoContactUrl(params: {
  name: string;
  subject: ContactSubject;
  zone: 'Montevideo' | 'Interior';
  message: string;
}): string {
  const subjectText = `[Goltex.uy] ${params.subject} - ${params.name.trim()}`;
  const bodyText = buildWhatsAppContactMessage(params);
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
}

export function getRecommendedSizeByHeight(heightCm: number): {
  size: 'S' | 'M' | 'L' | 'XL';
  nextSize: 'M' | 'L' | 'XL' | 'XXL';
} {
  if (heightCm <= 172) return { size: 'S', nextSize: 'M' };
  if (heightCm <= 179) return { size: 'M', nextSize: 'L' };
  if (heightCm <= 185) return { size: 'L', nextSize: 'XL' };
  return { size: 'XL', nextSize: 'XXL' };
}
