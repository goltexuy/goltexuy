'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/commerce';

export function NuevaFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="preguntas"
      className="w-full bg-background py-20 lg:py-28 border-t border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-bold tracking-tight text-text-primary leading-[1.04] text-balance break-words min-w-0">
              Preguntas frecuentes
            </h2>
            <p className="text-base text-text-secondary mt-3 max-w-[36ch] leading-relaxed text-pretty">
              Respuestas claras sobre calidad, versiones, envíos y medios de pago.
            </p>
          </div>

          <div className="lg:col-span-8 min-w-0 border-t border-border-subtle divide-y divide-border-subtle">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `home-faq-panel-${idx}`;
              return (
                <div key={faq.question} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full min-h-14 py-4 text-left flex items-center justify-between gap-4 hover:text-primary transition-colors cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-2xl font-medium text-text-primary leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 stroke-[1.5] text-text-secondary shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="pb-5 pr-8 text-base text-text-secondary max-w-[65ch] leading-relaxed text-pretty"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
