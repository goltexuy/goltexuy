'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/lib/commerce';

export function NuevaFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="preguntas"
      className="w-full bg-pitch-deep py-14 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
    >
      <div className="max-w-[1360px] mx-auto px-5 space-y-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
            Preguntas frecuentes
          </h2>
          <p className="text-[14px] text-text-secondary mt-2 text-pretty">
            Respuestas claras sobre calidad, versiones, envíos y medios de pago.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `home-faq-panel-${idx}`;
            return (
              <div
                key={faq.question}
                className="rounded-2xl bg-pitch-card border border-border-subtle/60 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-14 p-5 text-left flex items-center justify-between gap-4 hover:bg-pitch-card-hover transition-colors"
                >
                  <span className="font-display text-[20px] font-bold text-text-primary leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-primary-container shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 pb-5 text-[14px] text-text-secondary leading-relaxed border-t border-border-subtle/40 pt-3 text-pretty"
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
