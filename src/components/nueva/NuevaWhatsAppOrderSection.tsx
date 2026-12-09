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
      className="w-full bg-background py-16 border-t border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
      id="como-comprar"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-start">
          {/* Left: 3-Step Flow */}
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-text-primary leading-tight text-balance">
                Cómo comprar o encargar un modelo
              </h2>
              <p className="text-sm sm:text-base text-text-secondary mt-2 max-w-xl text-pretty">
                Conseguimos prácticamente cualquier camiseta actual o retro de clubes y selecciones. Hablás directo con nosotros, ves fotos reales y recién ahí coordinás el pago.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="p-5 rounded-xl bg-pitch-card border border-border-subtle space-y-2">
                <span className="inline-flex w-7 h-7 rounded bg-surface-container border border-border-subtle text-primary-container font-mono text-xs font-medium items-center justify-center">
                  01
                </span>
                <h3 className="font-display text-lg font-medium text-text-primary leading-tight">
                  Elegís producto y talle
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                  Escribinos desde este formulario, desde tu selección o directo por WhatsApp.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-pitch-card border border-border-subtle space-y-2">
                <span className="inline-flex w-7 h-7 rounded bg-surface-container border border-border-subtle text-primary-container font-mono text-xs font-medium items-center justify-center">
                  02
                </span>
                <h3 className="font-display text-lg font-medium text-text-primary leading-tight">
                  Confirmamos stock con fotos reales
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                  Te mandamos fotos reales y medidas antes de pagar. Aceptamos transferencia bancaria, Mercado Pago o efectivo.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-pitch-card border border-border-subtle space-y-2">
                <span className="inline-flex w-7 h-7 rounded bg-surface-container border border-border-subtle text-primary-container font-mono text-xs font-medium items-center justify-center">
                  03
                </span>
                <h3 className="font-display text-lg font-medium text-text-primary leading-tight">
                  Recibís en Montevideo o el Interior
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                  Retiro o cadetería en Montevideo, o envío al Interior por DAC, Mirtrans o Correo Uruguayo con seguimiento.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle flex items-start gap-3">
              <ShieldCheck className="w-[18px] h-[18px] stroke-[1.5] text-text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                Si la camiseta tiene una falla o nos equivocamos nosotros, el cambio no te cuesta el envío. La prenda tiene que estar sin uso y con la etiqueta.
              </p>
            </div>
          </div>

          {/* Right: Quick WhatsApp Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="p-6 rounded-xl bg-pitch-card border border-border-subtle space-y-5"
          >
            <div>
              <h3 className="font-display text-xl font-medium text-text-primary leading-tight">
                Consulta rápida por WhatsApp
              </h3>
              <p className="text-[13px] text-text-secondary mt-1">
                También podés consultar promociones vigentes al instante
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
                placeholder="Uruguay 2024 Valverde #15"
                className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-muted text-base sm:text-sm px-3.5 py-2.5 rounded-lg border border-border-subtle"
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
              className="w-full min-h-11 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-pitch-deep text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[1.5] shrink-0" aria-hidden="true" />
              <span>Enviar consulta por WhatsApp</span>
            </button>

            <div className="text-center pt-1">
              <Link
                href="/checkout"
                className="min-h-10 inline-flex items-center justify-center gap-1.5 px-2 text-[13px] font-medium text-text-secondary hover:text-primary-container transition-colors"
              >
                <span>¿Querés varias camisetas? Armá un pedido completo</span>
                <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
