'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Product } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

interface NuevaRetroSectionProps {
  retroShowcase: Product[];
}

export function NuevaRetroSection({ retroShowcase }: NuevaRetroSectionProps) {
  if (retroShowcase.length === 0) return null;

  return (
    <section className="w-full bg-background py-14 border-t border-border-subtle/40">
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
              Reliquias retro
            </h2>
            <p className="text-[14px] text-text-secondary mt-2 text-pretty">
              Las que hicieron historia, para llevarlas puestas.
            </p>
          </div>
          <Link
            href="/catalogo?coleccion=retro"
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
  );
}
