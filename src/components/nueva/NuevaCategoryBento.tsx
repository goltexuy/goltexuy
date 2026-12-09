'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';

const QUICK_CHIPS = [
  { label: 'Retro', href: '/catalogo?coleccion=retro' },
  { label: 'Shorts y conjuntos', href: '/catalogo?tipo=short,conjunto' },
  { label: 'Básquetbol', href: '/catalogo?deporte=basquet' },
];

const CARD_ROTATIONS = [-2.2, 1.8, -1.5, 2.4] as const;

type CategoryItem = (typeof CATEGORY_BENTO)[number] & {
  rotOffset: number;
};

function createInitialStack(): CategoryItem[] {
  return [...CATEGORY_BENTO].reverse().map((item, idx) => ({
    ...item,
    rotOffset: CARD_ROTATIONS[idx % CARD_ROTATIONS.length],
  }));
}

export function NuevaCategoryBento() {
  const [stack, setStack] = useState<CategoryItem[]>(createInitialStack);
  const [isPaused, setIsPaused] = useState(false);
  const [drag, setDrag] = useState({ active: false, dx: 0, dy: 0 });
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const sendTopCardToBack = useCallback(() => {
    setStack((prev) => {
      if (prev.length <= 1) return prev;
      const next = [...prev];
      const top = next.pop();
      if (!top) return prev;
      next.unshift(top);
      return next;
    });
  }, []);

  const resetStack = useCallback(() => {
    setStack(createInitialStack());
  }, []);

  useEffect(() => {
    if (isPaused || drag.active) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      sendTopCardToBack();
    }, 3800);

    return () => window.clearInterval(timer);
  }, [isPaused, drag.active, sendTopCardToBack]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setDrag({ active: true, dx: 0, dy: 0 });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.active || !dragStartRef.current) return;
    setDrag({
      active: true,
      dx: e.clientX - dragStartRef.current.x,
      dy: e.clientY - dragStartRef.current.y,
    });
  };

  const handlePointerEnd = () => {
    if (!drag.active) return;
    const dist = Math.hypot(drag.dx, drag.dy);
    dragStartRef.current = null;
    setDrag({ active: false, dx: 0, dy: 0 });
    if (dist > 110 || dist < 6) {
      sendTopCardToBack();
    }
  };

  return (
    <section
      className="w-full bg-pitch-deep py-16 lg:py-20 border-b border-border-subtle scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="categorias"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-4 flex flex-col justify-between py-2 min-w-0">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-text-primary leading-[1.06] font-display text-balance">
                Selecciones, clubes
                <span className="block text-primary-container mt-1">
                  y ediciones retro
                </span>
              </h2>

              <p className="text-text-secondary text-sm sm:text-base mt-6 max-w-xs leading-relaxed text-pretty">
                Elegí entre camisetas actuales, clásicos de época y conjuntos listos para salir a la cancha
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <Link
                href="/catalogo"
                className="group min-h-10 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-container transition-colors pb-2 border-b border-border-subtle hover:border-primary-container"
              >
                <span>Ver todo el catálogo</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[1.5] transform hover-fine:group-hover:translate-x-1 transition-transform duration-150 ease-out motion-reduce:transition-none motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {QUICK_CHIPS.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="min-h-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container border border-border-subtle text-xs font-medium text-text-secondary hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span>{chip.label}</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 3D Card Stack */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center min-w-0">
            <div className="relative w-full max-w-[440px] flex flex-col items-center">
              <div
                className="relative w-full h-[430px] sm:h-[470px] select-none touch-none"
                style={{ perspective: '1100px' }}
                aria-label="Pila interactiva de categorías"
                role="region"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocusCapture={() => setIsPaused(true)}
                onBlurCapture={() => setIsPaused(false)}
              >
                {stack.map((card, index) => {
                  const isTop = index === stack.length - 1;
                  const depth = stack.length - 1 - index;
                  const baseRotateZ = depth * -2.5 + card.rotOffset;
                  const baseScale = 1 - depth * 0.045;
                  const baseY = depth * -10;
                  const baseOpacity = Math.max(0.45, 1 - depth * 0.16);

                  const isDraggingTop = isTop && drag.active;
                  const rotY = isDraggingTop
                    ? Math.max(-22, Math.min(22, drag.dx * 0.14))
                    : 0;
                  const rotX = isDraggingTop
                    ? Math.max(-22, Math.min(22, -drag.dy * 0.14))
                    : 0;
                  const transform = isDraggingTop
                    ? `translate3d(${drag.dx}px, ${baseY + drag.dy}px, 0) scale(${baseScale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${baseRotateZ + drag.dx * 0.04}deg)`
                    : `translate3d(0, ${baseY}px, 0) scale(${baseScale}) rotateZ(${baseRotateZ}deg)`;

                  return (
                    <div
                      key={card.id}
                      onPointerDown={isTop ? handlePointerDown : undefined}
                      onPointerMove={isTop ? handlePointerMove : undefined}
                      onPointerUp={isTop ? handlePointerEnd : undefined}
                      onPointerCancel={isTop ? handlePointerEnd : undefined}
                      style={{
                        zIndex: index + 1,
                        transformOrigin: 'center center',
                        transform,
                        opacity: baseOpacity,
                        transition: isDraggingTop
                          ? 'none'
                          : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease, border-color 200ms ease',
                      }}
                      className={`group absolute inset-0 rounded-2xl overflow-hidden bg-pitch-card border border-border-subtle shadow-[0_24px_48px_rgba(3,15,29,0.45)] flex flex-col justify-between motion-reduce:transition-none ${
                        isTop
                          ? 'cursor-grab active:cursor-grabbing hover:border-primary-container/50'
                          : 'pointer-events-none'
                      }`}
                    >
                      <div className="relative flex-1 w-full overflow-hidden bg-surface-container-low flex items-center justify-center p-6 pointer-events-none select-none">
                        <JerseyImage
                          src={card.image}
                          alt={card.title}
                          fallbackTitle={card.title}
                          className="w-full h-full object-contain rounded-lg transition-transform duration-500 hover-fine:group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none pointer-events-none"
                        />
                      </div>

                      <div className="bg-pitch-card border-t border-border-subtle p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-primary-container truncate">
                            {card.kicker}
                          </p>
                          <h3 className="font-display font-medium text-xl text-text-primary leading-tight truncate mt-0.5">
                            {card.title}
                          </h3>
                          <p className="text-[13px] text-text-secondary mt-0.5 truncate">
                            {card.subtitle}
                          </p>
                        </div>

                        <Link
                          href={card.href}
                          className="min-h-10 px-3.5 py-2 rounded-lg bg-surface-container border border-border-subtle hover:border-primary-container text-xs font-medium text-primary hover:text-primary-container transition-colors shrink-0 inline-flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                        >
                          <span>Ver</span>
                          <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stack Controls & Hint */}
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={sendTopCardToBack}
                  aria-label="Siguiente categoría"
                  className="min-h-10 px-4 py-2 rounded-full bg-surface-container border border-border-subtle hover:border-primary-container text-xs font-medium text-text-primary inline-flex items-center gap-2 transition-[transform,border-color,color] duration-150 ease-out hover-fine:hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={resetStack}
                  aria-label="Reiniciar pila de tarjetas"
                  className="group w-10 h-10 rounded-full bg-surface-container border border-border-subtle hover:border-primary-container text-primary flex items-center justify-center transition-[transform,border-color] duration-150 ease-out hover-fine:hover:scale-110 active:scale-95 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                >
                  <RotateCcw
                    className="w-4 h-4 stroke-[1.75] transition-transform duration-500 hover-fine:group-hover:rotate-180 motion-reduce:transition-none motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <p className="mt-3 text-xs text-text-secondary text-center">
                Arrastrá o hacé clic en la tarjeta superior para explorar las categorías
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
