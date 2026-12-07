import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Shirt, Sparkles } from 'lucide-react';
import { JERSEY_VERSIONS } from '@/lib/commerce';

export function NuevaVersionComparison() {
  return (
    <section
      className="w-full bg-background py-14 border-t border-border-subtle/30 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="versiones"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
              ¿Jugador, Fan o Retro?
            </h2>
            <p className="text-[15px] text-text-secondary mt-2 max-w-2xl text-pretty">
              Cambian el corte, la tela y el escudo. El precio final lo confirmamos por WhatsApp antes de que pagues.
            </p>
          </div>
          <Link
            href="/catalogo"
            className="min-h-10 font-display text-sm text-primary-container hover:text-surface-tint transition-colors inline-flex items-center gap-1.5 font-bold shrink-0"
          >
            <span>Explorar versiones</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {JERSEY_VERSIONS.map((ver, idx) => {
            const Icon =
              ver.id === 'jugador'
                ? Sparkles
                : ver.id === 'fan'
                  ? Shirt
                  : Shield;

            return (
              <div
                key={ver.id}
                className={`p-6 rounded-2xl bg-pitch-card border border-border-subtle/60 flex flex-col justify-between gap-5 hover:border-primary-container/40 transition-colors ${idx === 0 ? 'md:col-span-2' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[12px] font-semibold text-primary-container tabular-nums">
                      {ver.priceHint}
                    </span>
                  </div>

                  <p className="text-[12px] font-medium text-text-secondary mb-1">
                    {ver.subtitle}
                  </p>
                  <h3 className="font-display text-xl font-bold tracking-tight text-text-primary leading-tight mb-2.5 text-balance">
                    {ver.title}
                  </h3>
                  <p className="text-[14px] text-text-secondary leading-relaxed text-pretty">
                    {ver.description}
                  </p>
                  {ver.tip && (
                    <p className="mt-3 text-[13px] text-primary-container font-medium bg-surface-container-low border border-border-subtle/50 rounded-xl px-3.5 py-2.5 text-pretty">
                      {ver.tip}
                    </p>
                  )}
                </div>

                <Link
                  href={ver.href}
                  className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-primary-container text-primary-container hover:text-pitch-deep font-display text-sm font-bold transition-colors"
                >
                  <span>Ver modelos</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
