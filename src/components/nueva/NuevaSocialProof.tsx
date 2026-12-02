'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, History, Star, Trash2 } from 'lucide-react';
import { HOME_REVIEWS, Product } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { GoltexLogo } from '@/components/GoltexLogo';
import { ProductCard } from '@/components/ProductCard';
import { JerseyImage } from '@/components/JerseyImage';

interface NuevaSocialProofProps {
  retroShowcase: Product[];
  recentlyViewedProducts: Product[];
}

export function NuevaSocialProof({
  retroShowcase,
  recentlyViewedProducts,
}: NuevaSocialProofProps) {
  const { clearRecentlyViewed } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
  };

  return (
    <>
      {/* COLECCIÓN HISTÓRICA RETRO */}
      {retroShowcase.length > 0 && (
        <section className="w-full bg-background py-14">
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
                Colección histórica retro
              </h2>
              <Link
                href="/catalogo?comp=retro-clasicas"
                className="min-h-10 font-display text-sm text-primary-container hover:text-surface-tint transition-colors inline-flex items-center gap-1.5 font-bold"
              >
                <span>Ver todas las retro</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {retroShowcase.map((relic, idx) => (
                <div key={relic.id} className={idx === 0 ? 'md:col-span-2' : ''}>
                  <ProductCard product={relic} variant="home" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* VISTOS RECIENTEMENTE */}
      <section
        className="w-full bg-pitch-deep py-12 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
        id="vistos-recientemente"
      >
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
                Vistos recientemente
              </h2>
              <p className="text-[14px] text-text-secondary mt-1.5 text-pretty">
                Retomá donde dejaste: las últimas camisetas que exploraste.
              </p>
            </div>

            {recentlyViewedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-favorite-accent text-[12px] font-semibold transition-colors self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limpiar historial</span>
              </button>
            )}
          </div>

          {recentlyViewedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentlyViewedProducts.map((product) => (
                <ProductCard key={product.id} product={product} variant="home" />
              ))}
            </div>
          ) : (
            <div className="bg-pitch-card border border-border-subtle/60 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                  <History className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-base text-text-primary font-bold leading-tight">
                    Todavía no exploraste ninguna camiseta
                  </p>
                  <p className="text-[13px] text-text-secondary mt-0.5 text-pretty">
                    Hacé clic en cualquier modelo para guardarlo automáticamente en tu historial.
                  </p>
                </div>
              </div>
              <Link
                href="/catalogo"
                className="min-h-11 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-sm font-bold transition-colors shrink-0"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIOS + CLUB GOLTEX */}
      <section className="w-full bg-background py-14 border-t border-border-subtle/30">
        <div className="max-w-[1360px] mx-auto px-5 space-y-14">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none mb-8 text-balance">
              Opiniones de hinchas
            </h2>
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

          <div className="p-8 sm:p-12 rounded-[28px] bg-surface-container border border-border-subtle/70 text-center flex flex-col items-center">
            <GoltexLogo
              variant="circular"
              surface="dark"
              sizes="56px"
              className="w-14 h-14 mb-4 ring-2 ring-primary-container/30 shadow-lg"
            />
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-text-primary leading-none mb-3 text-balance">
              Sumate al Club Goltex
            </h2>
            <p className="text-[16px] text-text-secondary max-w-xl mb-7 leading-relaxed text-pretty">
              Suscribite para enterarte antes de nuevos ingresos, lanzamientos retro y promociones vigentes.
            </p>

            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row gap-3 w-full max-w-lg"
            >
              <label htmlFor="nueva-newsletter-email" className="sr-only">
                Correo electrónico
              </label>
              <input
                id="nueva-newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Ingresá tu correo electrónico"
                className="flex-1 min-h-12 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/80 text-[14px] px-4 py-3 rounded-xl border border-border-subtle/60"
              />
              <button
                type="submit"
                className="min-h-12 px-7 py-3 bg-primary-container text-pitch-deep font-display text-sm font-bold rounded-xl hover:bg-surface-tint transition-colors shrink-0"
              >
                Sumarme al Club
              </button>
            </form>

            {newsletterSent && (
              <div
                role="status"
                aria-live="polite"
                className="text-primary text-[13px] font-semibold mt-4 bg-primary-container/10 border border-primary-container/30 px-4 py-2 rounded-xl"
              >
                ¡Listo! Ya sos parte del Club Goltex. Consultá promociones vigentes por WhatsApp.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
