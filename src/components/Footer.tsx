'use client';

import React from 'react';
import Link from 'next/link';
import { Truck, CreditCard, ShieldCheck, MessageCircle } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { GoltexLogo } from './GoltexLogo';

const PAYMENT_BADGES = [
  'Transferencia bancaria',
  'Mercado Pago',
  'Efectivo a coordinar',
  'DAC',
  'Mirtrans',
  'Correo Uruguayo',
];

export function Footer() {
  const { showToast } = useStore();

  return (
    <footer className="w-full bg-pitch-deep mt-16 border-t border-border-subtle/40">
      {/* Pre-Footer Guarantees Strip */}
      <div className="w-full bg-surface-container-low py-6 px-5">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-primary-container" />
            </div>
            <div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold leading-tight">
                Montevideo e Interior
              </h4>
              <p className="text-[13px] text-text-secondary leading-snug">
                Retiro o cadetería en Montevideo; envíos a los 19 departamentos por DAC, Mirtrans y Correo Uruguayo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center shrink-0">
              <CreditCard className="w-6 h-6 text-primary-container" />
            </div>
            <div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold leading-tight">
                Medios de Pago Flexibles
              </h4>
              <p className="text-[13px] text-text-secondary leading-snug">
                Transferencia bancaria, Mercado Pago o Efectivo (a coordinar según entrega).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-primary-container" />
            </div>
            <div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold leading-tight">
                Confirmación por WhatsApp
              </h4>
              <p className="text-[13px] text-text-secondary leading-snug">
                Primero confirmamos stock, talle y promociones vigentes; luego coordinamos el pago y envío.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1360px] mx-auto px-5 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center" aria-label="Goltex.uy — Inicio">
            <GoltexLogo
              variant="horizontal"
              surface="dark"
              sizes="180px"
              className="h-10 w-auto"
            />
          </Link>
          <p className="text-[13px] text-text-secondary leading-relaxed">
            La tienda online definitiva de camisetas de fútbol en Uruguay. Indumentaria oficial,
            reliquias clásicas y mantos celestes con envíos a los 19 departamentos.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                showToast('Atención por WhatsApp: +598 92 864 559 (Lunes a Sábado 10 a 19:30 hs)')
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container text-primary-container hover:bg-surface-container-high transition-colors text-[12px] font-bold uppercase tracking-wider"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Oficial</span>
            </button>
          </div>
        </div>

        <div>
          <h5 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-4">
            Categorías de Juego
          </h5>
          <ul className="space-y-2 text-[13px]">
            <li>
              <Link
                href="/catalogo?comp=auf-clausura"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Primera División Uruguaya
              </Link>
            </li>
            <li>
              <Link
                href="/catalogo?comp=seleccion-uruguaya"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Selección Uruguaya La Celeste
              </Link>
            </li>
            <li>
              <Link
                href="/catalogo?comp=retro-clasicas"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Ediciones Retro &amp; Clásicos 1950-2010
              </Link>
            </li>
            <li>
              <Link
                href="/catalogo?comp=libertadores"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Copa Libertadores &amp; Sudamérica
              </Link>
            </li>
            <li>
              <Link
                href="/catalogo?comp=champions-league"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Ligas Europeas (Premier, LaLiga, Serie A)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-4">
            Atención al Hincha
          </h5>
          <ul className="space-y-2 text-[13px]">
            <li>
              <Link
                href="/producto/uruguay-titular-2024#guia-talles"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Guía de Talles y Medidas
              </Link>
            </li>
            <li>
              <Link
                href="/checkout"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Estado del Envío DAC / Mirtrans
              </Link>
            </li>
            <li>
              <Link
                href="/#guia-talles"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Guía de Talles Interactiva
              </Link>
            </li>
            <li>
              <Link
                href="/#como-comprar"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Cómo Comprar por WhatsApp
              </Link>
            </li>
            <li>
              <Link
                href="/contacto"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Contacto y Atención Directa
              </Link>
            </li>
            <li>
              <Link
                href="/checkout"
                className="text-text-secondary hover:text-primary-container transition-colors"
              >
                Finalizar Pedido
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-4">
            Medios de Pago y Agencias
          </h5>
          <p className="text-[13px] text-text-secondary mb-3">
            Primero confirmamos stock y talle por WhatsApp; luego coordinamos el pago y el despacho con seguimiento.
          </p>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge}
                className="px-2.5 py-1 rounded bg-surface-container text-[11px] font-bold tracking-wide text-on-surface"
              >
                {badge}
              </span>
            ))}
          </div>
          <div className="text-[13px] text-text-muted">
            Montevideo, Uruguay • Envíos a los 19 departamentos
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="w-full bg-surface-container-lowest pt-4 pb-20 sm:pb-4 px-5">
        <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-[11px] font-bold tracking-[0.06em] text-text-secondary">
          <div>© 2026 GOLTEX.uy - Pasión por la Camiseta. Todos los derechos reservados.</div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/privacidad" className="hover:text-primary-container transition-colors">
              Política de Privacidad
            </Link>
            <span aria-hidden="true">•</span>
            <Link href="/condiciones" className="hover:text-primary-container transition-colors">
              Condiciones del Servicio
            </Link>
            <span aria-hidden="true" className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Montevideo &amp; Interior</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
