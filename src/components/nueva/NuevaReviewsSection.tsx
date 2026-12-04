'use client';

import React from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { HOME_REVIEWS } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';

// TODO: Mauri completar URL real de reseñas de Google
const GOOGLE_REVIEWS_URL = '#TODO-google-reviews';

export function NuevaReviewsSection() {
  return (
    <section className="w-full bg-background py-14 border-t border-border-subtle/30">
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
            Lo que dicen nuestros clientes
          </h2>
          {/* TODO: Mauri reemplazar GOOGLE_REVIEWS_URL por el enlace real de Google */}
          <a
            href={GOOGLE_REVIEWS_URL}
            target={GOOGLE_REVIEWS_URL.startsWith('http') ? '_blank' : undefined}
            rel={GOOGLE_REVIEWS_URL.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="min-h-10 font-display text-sm text-primary-container hover:text-surface-tint transition-colors inline-flex items-center gap-1.5 font-bold"
          >
            <span>Ver todas en Google</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* TODO: Mauri reemplazar estas 3 reseñas actuales por reseñas reales de Google */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HOME_REVIEWS.map((rev, idx) => (
            <div
              key={rev.id}
              className={`p-6 rounded-2xl bg-surface-container border border-border-subtle/50 flex flex-col justify-between ${idx === 0 ? 'md:col-span-2' : ''}`}
            >
              <div>
                <div
                  role="img"
                  className="flex items-center gap-1 text-gold-edition mb-3"
                  aria-label="Calificación 5 de 5 estrellas"
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-gold-edition"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-[15px] text-text-primary mb-5 leading-relaxed text-pretty">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-border-subtle/40">
                <div className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden shrink-0">
                  <JerseyImage
                    src={rev.avatar || ''}
                    alt={rev.author}
                    fallbackTitle={rev.author}
                    compact
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-sm text-text-primary font-bold leading-none">
                    {rev.author}
                  </p>
                  <p className="text-[12px] text-text-secondary mt-1">
                    {rev.location}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
