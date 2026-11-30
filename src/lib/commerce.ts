export type PaymentMethodId = 'transferencia' | 'mercadopago' | 'efectivo';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  shortLabel: string;
  badge?: string;
  description: string;
}

export const WHATSAPP_PHONE = '59899450202';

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
    'Camisetas:',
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
