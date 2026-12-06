'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Paintbrush, ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from '@/components/JerseyImage';

const CUSTOM_PRESETS = [
  { name: 'SUAREZ', number: '9' },
  { name: 'VALVERDE', number: '15' },
  { name: 'FORLAN', number: '10' },
  { name: 'UGARTE', number: '5' },
];

const BACK_PREVIEW_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB9IjDiHE8yqJ5VzvkNjlEqtOdyiKsZYM_W2rKJHv1dd8YxdVzOSUiYN33eq6Rbe0tqYuI4olQJA49EcsOUKPew3OX1LvnKK6iMLp0CwCEaDEm4UFOwQtr6sysgOjoiqaw3l0C2tK05BSVZReIs_9_Clcnfe5ViaDf7at8-KHNrzU22wsBuhQvrXFITb3w4uqV-M6brwhuT6dIzaYy0wX-YbgXTtkib4k0713ep1g';

interface NuevaCustomizerStudioProps {
  customizerProduct?: Product;
}

export function NuevaCustomizerStudio({
  customizerProduct,
}: NuevaCustomizerStudioProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addToCart, recordRecentlyViewed } = useStore();
  const [customName, setCustomName] = useState('VALVERDE');
  const [customNumber, setCustomNumber] = useState('15');

  const safeName = customName.trim().toUpperCase() || 'VALVERDE';
  const safeNumber = customNumber.trim() || '15';

  const handleNameChange = (value: string) => {
    const sanitized = value
      .toUpperCase()
      .replace(/[^A-ZÁÉÍÓÚÑ\s]/g, '')
      .slice(0, 12);
    setCustomName(sanitized);
  };

  const handleNumberChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 2);
    setCustomNumber(digitsOnly);
  };

  const handleAddCustomized = () => {
    if (!customizerProduct || !customizerProduct.supportsCustomization) return;
    recordRecentlyViewed(customizerProduct.id);
    addToCart({
      productId: customizerProduct.id,
      size: customizerProduct.defaultSize,
      unitBasePrice: customizerProduct.priceUYU,
      customization: {
        dorsalEnabled: true,
        playerName: safeName,
        playerNumber: safeNumber,
        copaPatch: false,
      },
      openDrawer: true,
    });
  };

  const targetHref = customizerProduct
    ? `/producto/${customizerProduct.slug}?name=${encodeURIComponent(safeName)}&number=${encodeURIComponent(safeNumber)}`
    : '/catalogo';

  return (
    <section
      className="w-full bg-surface-container-lowest py-16 relative overflow-x-clip scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="personalizacion"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="p-6 sm:p-10 lg:p-12 rounded-[28px] bg-pitch-card border border-border-subtle/70">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-center">
            <div className="flex flex-col items-start min-w-0">
              <span className="px-3.5 py-1.5 rounded-full bg-surface-container border border-border-subtle/60 text-primary-container text-[12px] font-semibold mb-3">
                Taller de estampado en Montevideo
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase text-text-primary leading-[0.98] tracking-tight mb-4 text-balance">
                Personalizá tu camiseta
              </h2>
              <p className="text-[16px] text-text-secondary mb-6 leading-relaxed text-pretty">
                Estampado en vinilo termo-transferible de alta densidad con la tipografía tipo competición del club o selección.
              </p>

              {/* Quick presets */}
              <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Jugadores destacados">
                {CUSTOM_PRESETS.map((preset) => {
                  const isActive =
                    customName === preset.name && customNumber === preset.number;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setCustomName(preset.name);
                        setCustomNumber(preset.number);
                      }}
                      className={`min-h-10 px-3.5 py-2 rounded-xl text-[12px] font-semibold border transition-colors ${
                        isActive
                          ? 'bg-primary-container text-pitch-deep border-primary-container'
                          : 'bg-surface-container-low text-text-secondary border-border-subtle hover:text-text-primary'
                      }`}
                    >
                      {preset.name} #{preset.number}
                    </button>
                  );
                })}
              </div>

              <p className="font-display text-lg text-primary-container font-bold mb-6 tabular-nums">
                Adicional estampado: $ 450 UYU
              </p>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                {customizerProduct?.supportsCustomization && (
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    onClick={handleAddCustomized}
                    className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-sm font-bold hover:bg-surface-tint transition-colors shadow-lg"
                  >
                    <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                    <span>Agregar personalizada</span>
                  </motion.button>
                )}
                <Link
                  href={targetHref}
                  className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-transparent border border-border-subtle text-text-primary font-display text-sm font-bold hover:bg-surface-container transition-colors"
                >
                  <Paintbrush className="w-4 h-4 text-primary-container" aria-hidden="true" />
                  <span>Ver detalles del modelo</span>
                </Link>
              </div>
            </div>

            {/* Live Animated Jersey Back Simulator */}
            <div className="flex justify-center min-w-0">
              <div className="w-full max-w-md p-5 rounded-[26px] bg-pitch-deep border border-border-subtle/60 shadow-2xl flex flex-col">
                <div className="relative w-full aspect-[4/4.6] rounded-xl bg-surface-container overflow-hidden flex flex-col items-center justify-center text-center p-4">
                  <JerseyImage
                    src={BACK_PREVIEW_IMAGE}
                    alt="Espalda camiseta Uruguay para personalizar"
                    fallbackTitle="Uruguay Espalda"
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-pitch-deep/35 pointer-events-none" />
                  <div className="relative z-10 flex flex-col items-center justify-center select-none">
                    <span className="font-display text-[36px] sm:text-[44px] uppercase text-text-primary tracking-[0.16em] font-extrabold [filter:drop-shadow(var(--drop-shadow-hero-cutout))]">
                      {safeName}
                    </span>
                    <span className="font-display text-[92px] sm:text-[108px] leading-none text-text-primary font-extrabold [filter:drop-shadow(var(--drop-shadow-hero-cutout))] -mt-2 tabular-nums">
                      {safeNumber}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="col-span-2">
                    <label
                      htmlFor="nueva-custom-name"
                      className="text-[12px] font-medium text-text-secondary block mb-1.5"
                    >
                      Nombre o apellido
                    </label>
                    <input
                      id="nueva-custom-name"
                      name="customName"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={12}
                      value={customName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="VALVERDE…"
                      className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/70 uppercase font-display text-[20px] px-3 py-2 rounded-xl border border-border-subtle/60"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nueva-custom-number"
                      className="text-[12px] font-medium text-text-secondary block mb-1.5"
                    >
                      Dorsal
                    </label>
                    <input
                      id="nueva-custom-number"
                      name="customNumber"
                      type="text"
                      autoComplete="off"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={2}
                      value={customNumber}
                      onChange={(e) => handleNumberChange(e.target.value)}
                      placeholder="15…"
                      className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/70 font-display text-[20px] text-center px-3 py-2 rounded-xl border border-border-subtle/60 tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
