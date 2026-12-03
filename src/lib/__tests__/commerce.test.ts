import { describe, expect, it } from 'vitest';
import {
  PAYMENT_METHODS,
  WHATSAPP_PHONE,
  buildWhatsAppContactMessage,
  buildWhatsAppContactUrl,
  buildWhatsAppInquiryUrl,
  buildWhatsAppOrderUrl,
  getRecommendedSizeByHeight,
} from '@/lib/commerce';
import { formatUYU, formatUYUShort, getInstallmentUYU } from '@/lib/catalog';

describe('commerce.ts — lógica WhatsApp-first y medios de pago', () => {
  it('mantiene únicamente los medios de pago habilitados', () => {
    expect(Object.keys(PAYMENT_METHODS)).toEqual([
      'transferencia',
      'mercadopago',
      'efectivo',
    ]);
  });

  it('genera la URL de pedido por WhatsApp con todos los datos codificados', () => {
    const url = buildWhatsAppOrderUrl({
      orderCode: 'GT-1042',
      buyerName: 'Matías',
      departmentName: 'Montevideo',
      locality: 'Pocitos',
      shippingLabel: 'DAC',
      paymentLabel: PAYMENT_METHODS.transferencia.label,
      itemsSummary: ['Uruguay Titular 2026 (Talle M) x1 - $ 2.690 UYU'],
      totalUYU: 2690,
    });

    expect(url.startsWith(`https://wa.me/${WHATSAPP_PHONE}?text=`)).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Pedido: #GT-1042');
    expect(decoded).toContain('Nombre: Matías');
    expect(decoded).toContain('- Uruguay Titular 2026 (Talle M) x1 - $ 2.690 UYU');
    expect(decoded).toContain('Zona / Depto: Montevideo (Pocitos)');
    expect(decoded).toContain('Entrega / Agencia: DAC');
    expect(decoded).toContain('Medio de pago preferido: Transferencia bancaria');
    expect(decoded).toContain(`Total estimado: $ ${(2690).toLocaleString('es-UY')} UYU`);
  });

  it('genera la URL de consulta rápida recortando espacios del modelo', () => {
    const url = buildWhatsAppInquiryUrl({
      model: '  Peñarol 2026 Titular  ',
      size: 'L',
      zone: 'Interior',
    });

    expect(url.startsWith(`https://wa.me/${WHATSAPP_PHONE}?text=`)).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Camiseta: Peñarol 2026 Titular');
    expect(decoded).toContain('Talle: L');
    expect(decoded).toContain('Entrega: Interior');
  });

  it('trunca el mensaje de contacto a 800 caracteres y arma la URL de WhatsApp', () => {
    const longMessage = 'a'.repeat(950);
    const text = buildWhatsAppContactMessage({
      name: '  Lucía ',
      subject: 'Stock y talle',
      zone: 'Montevideo',
      message: longMessage,
    });

    expect(text).toContain('Nombre: Lucía');
    expect(text).toContain('a'.repeat(800));
    expect(text).not.toContain('a'.repeat(801));

    const url = buildWhatsAppContactUrl({
      name: 'Lucía',
      subject: 'Stock y talle',
      zone: 'Montevideo',
      message: 'Consulta de prueba',
    });
    expect(url.startsWith(`https://wa.me/${WHATSAPP_PHONE}?text=`)).toBe(true);
  });

  it('recomienda el talle correcto según la altura en cm', () => {
    expect(getRecommendedSizeByHeight(172)).toEqual({ size: 'S', nextSize: 'M' });
    expect(getRecommendedSizeByHeight(175)).toEqual({ size: 'M', nextSize: 'L' });
    expect(getRecommendedSizeByHeight(182)).toEqual({ size: 'L', nextSize: 'XL' });
    expect(getRecommendedSizeByHeight(190)).toEqual({ size: 'XL', nextSize: 'XXL' });
  });
});

describe('catalog.ts — cálculo y formato de precios UYU', () => {
  it('formatea precios en pesos uruguayos', () => {
    expect(formatUYU(2690)).toBe(`$ ${(2690).toLocaleString('es-UY')} UYU`);
    expect(formatUYUShort(2690)).toBe(`$${(2690).toLocaleString('es-UY')}`);
  });

  it('calcula cuotas truncando hacia abajo', () => {
    expect(getInstallmentUYU(2690, 3)).toBe(896);
    expect(getInstallmentUYU(3000, 3)).toBe(1000);
  });
});
