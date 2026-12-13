'use client';

import React from 'react';

const TRUST_ITEMS = [
  {
    title: 'Fotos y video reales',
    subtitle: 'Ves tela, escudo y talle antes de transferir.',
  },
  {
    title: 'Cualquier modelo',
    subtitle: 'Stock inmediato o pedido por encargo.',
  },
  {
    title: 'Los 19 departamentos',
    subtitle: 'DAC, Mirtrans y Correo Uruguayo con seguimiento.',
  },
  {
    title: 'Medios de pago locales',
    subtitle: 'Transferencia, Mercado Pago o efectivo.',
  },
] as const;

export function NuevaTrustStrip() {
  return (
    <section
      aria-label="Garantías de compra en Goltex.uy"
      className="w-full bg-surface-container-low border-b border-border-subtle"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-border-subtle">
          {TRUST_ITEMS.map((item, index) => (
            <div
              key={item.title}
              className={`py-5 lg:py-6 ${
                index === 0 ? 'lg:pr-6' : index === TRUST_ITEMS.length - 1 ? 'lg:pl-6' : 'lg:px-6'
              }`}
            >
              <dt className="font-display text-lg font-semibold text-text-primary leading-snug tracking-tight">
                {item.title}
              </dt>
              <dd className="text-sm text-text-secondary mt-1 leading-relaxed text-pretty">
                {item.subtitle}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
