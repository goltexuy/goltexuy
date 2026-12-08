'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/commerce';

export function NuevaFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="preguntas"
      className="w-full bg-pitch-deep py-16 border-t border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-text-primary leading-tight text-balance">
            Preguntas frecuentes
          </h2>
          <p className="text-sm text-text-secondary mt-2 text-pretty">
            Respuestas claras sobre calidad, versiones, envíos y medios de pago
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `home-faq-panel-${idx}`;
            return (
              <div
                key={faq.question}
                className="rounded-xl bg-pitch-card border border-border-subtle overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-14 p-5 text-left flex items-center justify-between gap-4 hover:bg-pitch-card-hover transition-colors"
                >
                  <span className="font-display text-lg sm:text-xl font-medium text-text-primary leading-snug">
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
                    className="px-5 pb-5 text-sm text-text-secondary leading-relaxed border-t border-border-subtle pt-3 text-pretty"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
