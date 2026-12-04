'use client';

import React, { useState } from 'react';
import { Ruler } from 'lucide-react';
import {
  SIZE_GUIDE_SPECS,
  getRecommendedSizeByHeight,
} from '@/lib/commerce';

type SizeTab = 'camisetas' | 'shorts' | 'basquet';

const SIZE_TABS: { id: SizeTab; label: string }[] = [
  { id: 'camisetas', label: 'Camisetas' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'basquet', label: 'Básquet' },
];

// TODO: Mauri completar medidas reales de Shorts
const SHORTS_PLACEHOLDER_SPECS = [
  { size: 'S', waist: 'TODO cm', length: 'TODO cm' },
  { size: 'M', waist: 'TODO cm', length: 'TODO cm' },
  { size: 'L', waist: 'TODO cm', length: 'TODO cm' },
  { size: 'XL', waist: 'TODO cm', length: 'TODO cm' },
] as const;

// TODO: Mauri completar medidas reales de Básquet
const BASQUET_PLACEHOLDER_SPECS = [
  { size: 'S', width: 'TODO cm', length: 'TODO cm' },
  { size: 'M', width: 'TODO cm', length: 'TODO cm' },
  { size: 'L', width: 'TODO cm', length: 'TODO cm' },
  { size: 'XL', width: 'TODO cm', length: 'TODO cm' },
] as const;

export function NuevaSizeGuide() {
  const [activeTab, setActiveTab] = useState<SizeTab>('camisetas');
  const [heightCm, setHeightCm] = useState(176);
  const { size, nextSize } = getRecommendedSizeByHeight(heightCm);
  const heightMetersLabel = (heightCm / 100).toFixed(2).replace('.', ',');

  return (
    <section
      className="w-full bg-background py-14 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="guia-talles"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start">
          {/* Interactive Height Slider */}
          <div className="p-6 sm:p-8 rounded-2xl bg-pitch-card border border-border-subtle/70 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                <Ruler className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
                  ¿Qué talle te va?
                </h2>
                <p className="text-[13px] text-text-secondary mt-1">
                  Mové la barra hasta tu altura. Si estás entre dos, pedí el más grande.
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Tipo de prenda para guía de talles"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar"
            >
              {SIZE_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-10 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-primary-container text-pitch-deep'
                        : 'bg-surface-container text-text-secondary hover:text-text-primary'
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
                <span className="font-display text-2xl font-bold text-primary-container tabular-nums">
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
              className="p-4 rounded-xl bg-surface-container border border-primary-container/40 flex items-center gap-4"
            >
              <div className="w-14 h-14 rounded-xl bg-primary-container text-pitch-deep font-display text-2xl font-bold flex items-center justify-center shrink-0">
                {size}
              </div>
              <div className="min-w-0">
                <p className="font-display text-lg font-bold text-text-primary leading-tight">
                  Te va el {size}
                </p>
                <p className="text-[13px] text-text-secondary mt-0.5 text-pretty">
                  Si preferís un calce más holgado o estás entre dos talles, pedí <strong className="text-text-primary">{nextSize}</strong>.
                </p>
              </div>
            </div>

            <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
              Por encargo conseguimos todos los talles.
            </p>
          </div>

          {/* Approximate Measurements Grid */}
          {activeTab === 'camisetas' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SIZE_GUIDE_SPECS.map((row) => {
                const isMatched = row.size === size;
                return (
                  <div
                    key={row.size}
                    className={`p-5 rounded-2xl border transition-colors ${
                      isMatched
                        ? 'bg-surface-container border-primary-container shadow-lg'
                        : 'bg-surface-container-low border-border-subtle/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-display text-xl font-bold tracking-tight text-text-primary leading-none">
                        Talle {row.size}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold tabular-nums ${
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
                        <dd className="font-semibold text-text-primary tabular-nums">
                          {row.widthCm}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-text-secondary">Largo</dt>
                        <dd className="font-semibold text-text-primary tabular-nums">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SHORTS_PLACEHOLDER_SPECS.map((row) => (
                <div
                  key={row.size}
                  className="p-5 rounded-2xl border bg-surface-container-low border-border-subtle/50"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-display text-xl font-bold tracking-tight text-text-primary leading-none">
                      Talle {row.size}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-surface-container text-text-secondary">
                      Shorts
                    </span>
                  </div>
                  <dl className="space-y-1.5 text-[13px]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-text-secondary">Cintura</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{row.waist}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-text-secondary">Largo</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{row.length}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'basquet' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BASQUET_PLACEHOLDER_SPECS.map((row) => (
                <div
                  key={row.size}
                  className="p-5 rounded-2xl border bg-surface-container-low border-border-subtle/50"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-display text-xl font-bold tracking-tight text-text-primary leading-none">
                      Talle {row.size}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-surface-container text-text-secondary">
                      Calce más largo y holgado
                    </span>
                  </div>
                  <dl className="space-y-1.5 text-[13px]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-text-secondary">Ancho</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{row.width}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-text-secondary">Largo</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{row.length}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
