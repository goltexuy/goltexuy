'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildWhatsAppInquiryUrl } from '@/lib/commerce';
import { trackZernioEvent } from '@/lib/zernio-client';

const QUICK_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export function NuevaWhatsAppOrderSection() {
  const [modelQuery, setModelQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [zone, setZone] = useState<'Montevideo' | 'Interior'>('Montevideo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelQuery.trim()) {
      setErrorMsg('Escribí qué camiseta estás buscando para armar tu consulta.');
      modelInputRef.current?.focus();
      return;
    }
    setErrorMsg(null);
    trackZernioEvent('Lead', {
      value: 0,
      currency: 'UYU',
      channel: 'home_quick_whatsapp',
      model: modelQuery.trim(),
      size: selectedSize,
      zone,
    });
    const url = buildWhatsAppInquiryUrl({
      model: modelQuery,
      size: selectedSize,
      zone,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      className="w-full bg-surface-container-lowest py-14 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="como-comprar"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-start">
          {/* Left: 3-Step Flow */}
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
                Comprá en 3 pasos, sin vueltas
              </h2>
              <p className="text-[15px] text-text-secondary mt-2 max-w-xl text-pretty">
                Hablás directo con nosotros en Goltex.uy, confirmamos stock y talle, y recién ahí coordinás el pago.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              <div className="p-5 rounded-2xl bg-pitch-card border border-border-subtle/50 space-y-2">
                <span className="inline-flex w-8 h-8 rounded-lg bg-primary-container text-pitch-deep font-display text-sm font-bold items-center justify-center">
                  1
                </span>
                <h3 className="font-display text-base font-bold text-text-primary leading-tight">
                  Elegís producto y talle.
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                  Escribinos con este formulario, desde tu selección o directo por WhatsApp.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-pitch-card border border-border-subtle/50 space-y-2">
                <span className="inline-flex w-8 h-8 rounded-lg bg-primary-container text-pitch-deep font-display text-sm font-bold items-center justify-center">
                  2
                </span>
                <h3 className="font-display text-base font-bold text-text-primary leading-tight">
                  Confirmamos stock y te mandamos fotos reales antes de pagar.
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                  Te mandamos fotos reales y medidas. Pagás por transferencia bancaria, Mercado Pago o efectivo.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-pitch-card border border-border-subtle/50 space-y-2">
                <span className="inline-flex w-8 h-8 rounded-lg bg-primary-container text-pitch-deep font-display text-sm font-bold items-center justify-center">
                  3
                </span>
                <h3 className="font-display text-base font-bold text-text-primary leading-tight">
                  La recibís: retiro o entrega en Montevideo, o envío al Interior por DAC, Mirtrans o Correo Uruguayo con seguimiento.
                </h3>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle/50 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                Si la camiseta tiene una falla o nos equivocamos nosotros, el cambio no te cuesta el envío. La prenda tiene que estar sin uso y con la etiqueta.
              </p>
            </div>
          </div>

          {/* Right: Quick WhatsApp Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="p-6 sm:p-8 rounded-2xl bg-pitch-card border border-border-subtle/70 shadow-2xl space-y-5"
          >
            <div>
              <h3 className="font-display text-xl font-bold text-text-primary leading-tight">
                Consulta rápida por WhatsApp
              </h3>
              <p className="text-[13px] text-text-secondary mt-1">
                También podés consultar promociones vigentes al instante.
              </p>
            </div>

            <div>
              <label
                htmlFor="nueva-wa-model"
                className="block text-[12px] font-semibold text-text-secondary mb-1.5"
              >
                ¿Qué estás buscando?
              </label>
              <input
                ref={modelInputRef}
                id="nueva-wa-model"
                name="model"
                type="text"
                autoComplete="off"
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? 'nueva-wa-model-error' : undefined}
                value={modelQuery}
                onChange={(e) => {
                  setModelQuery(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Ej. Uruguay 2024 Valverde #15, Peñarol retro…"
                className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-3.5 py-2.5 rounded-xl border border-border-subtle/60"
              />
              {errorMsg && (
                <p
                  id="nueva-wa-model-error"
                  role="alert"
                  className="text-[12px] text-favorite-accent mt-1.5 font-medium"
                >
                  {errorMsg}
                </p>
              )}
            </div>

            <div>
              <span className="block text-[12px] font-semibold text-text-secondary mb-1.5">
                Talle
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Talle para consulta">
                {QUICK_SIZES.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(sz)}
                      className={`flex-1 min-w-[44px] min-h-10 px-2 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-primary-container text-pitch-deep'
                          : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[12px] font-semibold text-text-secondary mb-1.5">
                ¿Dónde la recibís?
              </span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Zona de entrega">
                {(['Montevideo', 'Interior'] as const).map((option) => {
                  const active = zone === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setZone(option)}
                      className={`min-h-10 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-primary-container text-pitch-deep'
                          : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-12 px-5 sm:px-6 py-3 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Enviar consulta por WhatsApp</span>
            </button>

            <div className="text-center pt-1">
              <Link
                href="/checkout"
                className="min-h-10 inline-flex items-center justify-center gap-1.5 px-2 text-[13px] font-semibold text-primary-container hover:text-surface-tint transition-colors"
              >
                <span>¿Querés varias camisetas? Armá un pedido completo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
