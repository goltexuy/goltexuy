'use client';

import React, { useRef, useState } from 'react';
import { Ruler } from 'lucide-react';
import {
  JERSEY_VERSIONS,
  SIZE_GUIDE_SPECS,
  getRecommendedSizeByHeight,
} from '@/lib/commerce';

type SizeTab = 'camisetas' | 'shorts' | 'basquet';

const SIZE_TABS: { id: SizeTab; label: string }[] = [
  { id: 'camisetas', label: 'Camisetas' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'basquet', label: 'Básquet' },
];

const HEIGHT_METERS_FORMATTER = new Intl.NumberFormat('es-UY', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function NuevaSizeGuide() {
  const [activeTab, setActiveTab] = useState<SizeTab>('camisetas');
  const [heightCm, setHeightCm] = useState(176);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { size, nextSize } = getRecommendedSizeByHeight(heightCm);
  const heightMetersLabel = HEIGHT_METERS_FORMATTER.format(heightCm / 100);

  return (
    <section
      className="w-full bg-background py-16 border-t border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
      id="guia-talles"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-10">
        {/* Versiones y personalización */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-text-primary leading-tight text-balance">
                Elegí tu versión y talle sin dudas
              </h2>
              <p className="text-sm text-text-secondary mt-1.5 text-pretty">
                Todas son calidad 1:1. Podés sumar nombre y número (+$ 450) o parche (+$ 250).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {JERSEY_VERSIONS.map((v) => (
              <div
                key={v.id}
                className="p-5 rounded-xl bg-pitch-card border border-border-subtle flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-primary-container font-semibold">
                      {v.subtitle}
                    </span>
                    <span className="font-mono text-xs font-semibold text-text-primary tabular-nums">
                      {v.priceHint}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-text-primary">
                    {v.title}
                  </h3>
                  <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                    {v.description}
                  </p>
                </div>
                {v.tip && (
                  <p className="text-xs text-primary font-medium pt-2 border-t border-border-subtle">
                    {v.tip}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start">
          {/* Interactive Height Slider */}
          <div className="p-6 rounded-xl bg-pitch-card border border-border-subtle space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center text-text-secondary shrink-0">
                <Ruler className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary leading-tight text-balance">
                  Guía de talles
                </h2>
                <p className="text-[13px] text-text-secondary mt-1">
                  Mové la barra hasta tu altura. Si estás entre dos, pedí el más grande
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Tipo de prenda para guía de talles"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar"
            >
              {SIZE_TABS.map((tab, idx) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`size-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`size-panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => {
                      let nextIdx: number | null = null;
                      if (e.key === 'ArrowRight') {
                        nextIdx = (idx + 1) % SIZE_TABS.length;
                      } else if (e.key === 'ArrowLeft') {
                        nextIdx = (idx - 1 + SIZE_TABS.length) % SIZE_TABS.length;
                      } else if (e.key === 'Home') {
                        nextIdx = 0;
                      } else if (e.key === 'End') {
                        nextIdx = SIZE_TABS.length - 1;
                      }
                      if (nextIdx !== null) {
                        e.preventDefault();
                        setActiveTab(SIZE_TABS[nextIdx].id);
                        tabRefs.current[nextIdx]?.focus();
                      }
                    }}
                    className={`min-h-10 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                      isActive
                        ? 'bg-surface-container-high text-text-primary border-primary-container'
                        : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'basquet' && (
              <p className="text-xs font-semibold text-primary-container bg-primary-container/10 border border-primary-container/30 px-3 py-2 rounded-lg">
                Calce más largo y holgado
              </p>
            )}

            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="nueva-height-slider"
                  className="text-[13px] font-semibold text-text-secondary"
                >
                  Tu altura:
                </label>
                <span className="font-mono text-xl font-medium text-primary-container tabular-nums">
                  {heightMetersLabel} m
                </span>
              </div>

              <input
                id="nueva-height-slider"
                type="range"
                min={155}
                max={200}
                step={1}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                aria-valuetext={`${heightMetersLabel} metros, talle recomendado ${size}`}
                className="w-full min-h-10 accent-primary-container cursor-pointer"
              />

              <div className="flex justify-between text-[12px] text-text-secondary tabular-nums">
                <span>1,55 m</span>
                <span>1,78 m</span>
                <span>2,00 m</span>
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className="p-4 rounded-lg bg-surface-container border border-primary-container/50 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-lg bg-primary-container text-pitch-deep font-mono text-xl font-medium flex items-center justify-center shrink-0">
                {size}
              </div>
              <div className="min-w-0">
                <p className="font-display text-lg font-medium text-text-primary leading-tight">
                  Te va el {size}
                </p>
                <p className="text-[13px] text-text-secondary mt-0.5 text-pretty">
                  Si preferís un calce más holgado o estás entre dos talles, pedí <strong className="text-text-primary font-medium">{nextSize}</strong>
                </p>
              </div>
            </div>

            <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
              Por encargo conseguimos todos los talles
            </p>
          </div>

          {/* Approximate Measurements Grid */}
          {activeTab === 'camisetas' && (
            <div
              id="size-panel-camisetas"
              role="tabpanel"
              aria-labelledby="size-tab-camisetas"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {SIZE_GUIDE_SPECS.map((row) => {
                const isMatched = row.size === size;
                return (
                  <div
                    key={row.size}
                    className={`p-5 rounded-xl border transition-colors ${
                      isMatched
                        ? 'bg-surface-container border-primary-container'
                        : 'bg-surface-container-low border-border-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-display text-xl font-medium tracking-tight text-text-primary leading-none">
                        Talle {row.size}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[11px] font-medium tabular-nums ${
                          isMatched
                            ? 'bg-primary-container text-pitch-deep'
                            : 'bg-surface-container text-text-secondary'
                        }`}
                      >
                        {row.heightLabel}
                      </span>
                    </div>
                    <dl className="space-y-1.5 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-text-secondary">Ancho (axila a axila)</dt>
                        <dd className="font-mono font-medium text-text-primary tabular-nums">
                          {row.widthCm}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-text-secondary">Largo</dt>
                        <dd className="font-mono font-medium text-text-primary tabular-nums">
                          {row.lengthCm}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'shorts' && (
            <div
              id="size-panel-shorts"
              role="tabpanel"
              aria-labelledby="size-tab-shorts"
              className="p-6 rounded-xl border bg-surface-container-low border-border-subtle space-y-2"
            >
              <h3 className="font-display text-xl font-medium text-text-primary">
                Medidas de shorts por modelo
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed text-pretty">
                La cintura y el largo varían según la versión (fútbol o básquet). Antes de pagar te pasamos las medidas exactas por WhatsApp del modelo que elijas.
              </p>
            </div>
          )}

          {activeTab === 'basquet' && (
            <div
              id="size-panel-basquet"
              role="tabpanel"
              aria-labelledby="size-tab-basquet"
              className="p-6 rounded-xl border bg-surface-container-low border-border-subtle space-y-2"
            >
              <h3 className="font-display text-xl font-medium text-text-primary">
                Calce de camisetas de básquet
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed text-pretty">
                Las musculosas y camisetas de básquet tienen un calce más largo y holgado que las de fútbol. Te pasamos ancho y largo reales por WhatsApp antes de confirmar.
              </p>
            </div>
          )}
      </div>
      </div>
    </section>
  );
}
