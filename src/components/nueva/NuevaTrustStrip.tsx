'use client';

import React from 'react';
import { CreditCard, Search, ShieldCheck, Truck } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Fotos y video reales',
    subtitle: 'Ves tela, escudo y talle antes de transferir',
  },
  {
    icon: Search,
    title: 'Conseguimos cualquier modelo',
    subtitle: 'Stock inmediato o pedido por encargo',
  },
  {
    icon: Truck,
    title: 'Envíos a los 19 departamentos',
    subtitle: 'DAC, Mirtrans y Correo Uruguayo con seguimiento',
  },
  {
    icon: CreditCard,
    title: 'Pagás como te quede cómodo',
    subtitle: 'Transferencia, Mercado Pago o efectivo',
  },
] as const;

export function NuevaTrustStrip() {
  return (
    <section
      aria-label="Garantías de compra en Goltex.uy"
      className="w-full bg-surface-container-low border-b border-border-subtle py-6"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center text-primary-container shrink-0">
                  <Icon className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5 text-pretty">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
