'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Truck, CreditCard, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import {
  LOGISTICS_AGENCIES,
  PAYMENT_TRUST_LABELS,
  WHATSAPP_DISPLAY,
  WHATSAPP_PHONE,
} from '@/lib/commerce';
import { GoltexLogo } from './GoltexLogo';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const WHATSAPP_DIRECT_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
  'Hola Goltex.uy! Quiero consultar por camisetas y talles disponibles.'
)}`;

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Catálogo',
    links: [
      { label: 'Camisetas', href: '/catalogo?tipo=camiseta' },
      { label: 'Shorts y conjuntos', href: '/catalogo?tipo=short,conjunto' },
      { label: 'Fútbol', href: '/catalogo?deporte=futbol' },
      { label: 'Básquetbol', href: '/catalogo?deporte=basquet' },
      { label: 'Retro', href: '/catalogo?coleccion=retro' },
    ],
  },
  {
    title: 'Cómo comprar',
    links: [
      { label: 'Sorteo Goltex', href: '/sorteo' },
      { label: 'Pedir por WhatsApp', href: '/#como-comprar' },
      { label: 'Guía de talles', href: '/#guia-talles' },
      { label: 'Finalizar pedido', href: '/checkout' },
      { label: 'Contacto directo', href: '/contacto' },
    ],
  },
  {
    title: 'Mi Cuenta',
    links: [
      { label: 'Mi perfil y envíos', href: '/cuenta' },
      { label: 'Mis pedidos', href: '/cuenta#account-orders-heading' },
      { label: 'Iniciar sesión', href: '/login' },
      { label: 'Crear cuenta', href: '/registro' },
    ],
  },
  {
    title: 'Atención',
    links: [
      {
        label: `WhatsApp ${WHATSAPP_DISPLAY}`,
        href: WHATSAPP_DIRECT_URL,
        external: true,
      },
      { label: 'Montevideo e Interior', href: '/checkout' },
      { label: 'Recuperar contraseña', href: '/recuperar-contrasena' },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    label: 'WhatsApp',
    href: WHATSAPP_DIRECT_URL,
    icon: '/iconos/whatsapp.svg',
    external: true,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/goltex.uy',
    icon: '/iconos/instagram.svg',
    external: true,
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/goltex.uy/',
    icon: '/iconos/facebook.svg',
    external: true,
  },
];

const LEGAL_LINKS = [
  { label: 'Política de Privacidad', href: '/privacidad' },
  { label: 'Condiciones del Servicio', href: '/condiciones' },
  { label: 'Contacto', href: '/contacto' },
];

const FOCUS_RING =
  'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container';

export function Footer() {
  const { theme } = useTheme();

  return (
    <footer className="w-full bg-pitch-deep mt-16 border-t border-border-subtle">
      {/* Pre-Footer Guarantees Strip */}
      <div className="w-full bg-surface-container-low py-6 px-6 border-b border-border-subtle">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center shrink-0">
              <Truck className="w-[18px] h-[18px] stroke-[1.5] text-text-secondary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-text-primary font-medium leading-snug">
                Montevideo e Interior
              </p>
              <p className="text-[13px] text-text-secondary leading-snug mt-1">
                Retiro o cadetería en Montevideo y envíos a los 19 departamentos por{' '}
                {LOGISTICS_AGENCIES.join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center shrink-0">
              <CreditCard className="w-[18px] h-[18px] stroke-[1.5] text-text-secondary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-text-primary font-medium leading-snug">
                Medios de pago flexibles
              </p>
              <p className="text-[13px] text-text-secondary leading-snug mt-1">
                {PAYMENT_TRUST_LABELS.join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center shrink-0">
              <ShieldCheck className="w-[18px] h-[18px] stroke-[1.5] text-text-secondary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-text-primary font-medium leading-snug">
                Confirmación por WhatsApp
              </p>
              <p className="text-[13px] text-text-secondary leading-snug mt-1">
                Confirmamos stock, talle y promociones antes de coordinar pago y envío
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FooterColumns Layout */}
      <h2 className="sr-only">Pie de página</h2>
      <div className="mx-auto max-w-[1360px] px-5 pt-14 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pt-16 sm:pb-24 lg:pb-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          {/* Left Column: Brand + Tagline + Social Icons */}
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="Goltex.uy — Inicio"
              className={`inline-flex items-center ${FOCUS_RING}`}
            >
              <GoltexLogo
                variant="horizontal"
                surface={theme}
                sizes="180px"
                className="h-10 w-auto"
              />
            </Link>

            <p className="mt-5 text-sm leading-relaxed text-pretty text-text-secondary">
              Goltex.uy · Indumentaria deportiva con envío a todo Uruguay.
            </p>

            <ul className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.label} de Goltex.uy`}
                      title={
                        item.label === 'WhatsApp'
                          ? `${item.label} (${WHATSAPP_DISPLAY})`
                          : item.label
                      }
                      className={`grid size-11 place-items-center rounded-full border border-border-subtle bg-surface-container-low hover:border-primary-container hover:bg-surface-container transition-colors ${FOCUS_RING}`}
                    >
                      <Image
                        src={item.icon}
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                        className="w-5 h-5"
                      />
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      aria-label={`${item.label} de Goltex.uy`}
                      title={item.label}
                      className={`grid size-11 place-items-center rounded-full border border-border-subtle bg-surface-container-low hover:border-primary-container hover:bg-surface-container transition-colors ${FOCUS_RING}`}
                    >
                      <Image
                        src={item.icon}
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                        className="w-5 h-5"
                      />
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <p className="mt-5 text-[13px] leading-relaxed text-text-secondary">
              {[...PAYMENT_TRUST_LABELS, ...LOGISTICS_AGENCIES].join(' · ')}
            </p>
          </div>

          {/* Right Columns */}
          <nav
            aria-label="Navegación del pie de página"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-medium text-text-primary">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`min-h-10 inline-flex items-center text-text-secondary transition-colors hover:text-primary-container ${FOCUS_RING}`}
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className={`min-h-10 inline-flex items-center text-text-secondary transition-colors hover:text-primary-container ${FOCUS_RING}`}
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Copyright + Legal Links */}
        <div className="mt-14 flex flex-col-reverse gap-4 border-t border-border-subtle pt-8 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GOLTEX.uy · Pasión por la camiseta</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`min-h-10 inline-flex items-center transition-colors hover:text-primary-container ${FOCUS_RING}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
