'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING_DRAWER } from '@/lib/motion';
import {
  X,
  ArrowRight,
  Truck,
  Trash2,
  Minus,
  Plus,
  PlusCircle,
  Gift,
  Info,
  Lock,
  ChevronRight,
  ShoppingCart,
  Shield,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import {
  useStore,
  getCustomizationExtra,
  FREE_SHIPPING_THRESHOLD,
} from '@/context/StoreContext';
import { formatUYUShort } from '@/lib/catalog';
import { isPlaceholderImage } from '@/lib/image-utils';
import { JerseyImage } from './JerseyImage';

export function CartDrawer() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const {
    products,
    cartItems,
    isCartOpen,
    setIsCartOpen,
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
    updateQuantity,
    removeCartItem,
    addToCart,
    isGiftWrap,
    setIsGiftWrap,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  const cartProductIds = new Set(cartItems.map((item) => item.productId));
  const crossSellProducts = products
    .filter((p) => !cartProductIds.has(p.id) && !isPlaceholderImage(p.image))
    .slice(0, 2);

  const goToCheckout = () => {
    setIsCartOpen(false);
    router.push('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Tu carrito">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-pitch-deep/80 backdrop-blur-md"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { transform: 'translate3d(100%, 0, 0)' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { transform: 'translate3d(0, 0, 0)' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { transform: 'translate3d(100%, 0, 0)' }}
            transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : MOTION_SPRING_DRAWER}
            className="relative z-10 h-dvh w-full max-w-[490px] bg-pitch-deep shadow-2xl flex flex-col justify-between overflow-y-auto sm:overflow-hidden overscroll-contain border-l border-border-subtle/60"
          >
            {/* Ambient radial glow */}
            <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-celeste-glow blur-3xl pointer-events-none" />

            {/* Drawer Header */}
            <div className="relative shrink-0 bg-surface-container-lowest/95 backdrop-blur px-4 sm:px-6 pt-3.5 pb-3 sm:pt-5 sm:pb-4 border-b border-border-subtle/50">
              <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-2">
                <h2 className="font-display text-[20px] sm:text-[24px] uppercase text-text-primary font-semibold tracking-wide min-w-0 truncate">
                  TU CARRITO{' '}
                  <span className="text-primary-container font-bold tabular-nums">
                    ({totalItemCount} {totalItemCount === 1 ? 'PRODUCTO' : 'PRODUCTOS'})
                  </span>
                </h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Cerrar carrito"
                  className="w-11 h-11 rounded-full bg-surface-container hover:bg-surface-container-highest text-on-surface hover:text-text-primary flex items-center justify-center transition-colors group"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-[13px] text-text-secondary pb-2 sm:pb-3">
                <span className="truncate min-w-0">Tu vestuario para la próxima fecha</span>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="min-h-10 px-1 text-xs font-semibold text-primary hover:text-primary-container transition-colors inline-flex items-center gap-1 shrink-0 group"
                >
                  <span>Seguir comprando</span>
                  <ArrowRight className="w-3.5 h-3.5 hover-fine:group-hover:translate-x-0.5 transition-transform motion-reduce:transition-none motion-reduce:transform-none" aria-hidden="true" />
                </button>
              </div>

              {/* Free Shipping Progress Bar */}
              <div className="bg-surface-container-low rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <div className="flex items-center gap-1.5 text-text-primary min-w-0">
                    <Truck className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    {remainingForFreeShipping > 0 ? (
                      <span className="text-text-secondary font-medium">
                        Te faltan{' '}
                        <strong className="text-primary-container font-bold tabular-nums">
                          {formatUYUShort(remainingForFreeShipping)}
                        </strong>{' '}
                        para envío gratis
                      </span>
                    ) : (
                      <span className="text-primary-container font-bold">
                        ¡Alcanzaste el ENVÍO GRATIS DAC en todo Uruguay!
                      </span>
                    )}
                  </div>
                  <span className="text-text-secondary tabular-nums shrink-0">
                    Meta: {formatUYUShort(FREE_SHIPPING_THRESHOLD)}
                  </span>
                </div>
                <div className="relative w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full w-full origin-left bg-primary-container rounded-full transition-transform duration-250 ease-out motion-reduce:transition-none"
                    style={{ transform: `scaleX(${Math.max(0, Math.min(1, freeShippingProgress / 100))})` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] font-semibold text-text-secondary">
                  <span>Montevideo e Interior</span>
                  <span className="text-primary-container tabular-nums">
                    {freeShippingProgress}% completado
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-[180px] overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-5 no-scrollbar">
              {cartItems.length === 0 ? (
                <div className="my-4 py-10 px-6 bg-surface-container-low border border-border-subtle/50 rounded-2xl text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-surface-container mx-auto flex items-center justify-center text-primary-container">
                    <ShoppingBag className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-[24px] uppercase text-text-primary font-bold">
                      Tu bolsa está vacía
                    </h3>
                    <p className="text-[13px] text-text-secondary mt-1">
                      Explorá los mantos de La Celeste, Peñarol, Nacional y Europa.
                    </p>
                  </div>
                  <Link
                    href="/catalogo"
                    onClick={() => setIsCartOpen(false)}
                    className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[18px] uppercase font-bold hover:bg-surface-tint transition-colors"
                  >
                    <span>Explorar Catálogo</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const extra = getCustomizationExtra(item.customization);
                    const lineTotal = (item.unitBasePrice + extra) * item.quantity;
                    return (
                      <div
                        key={item.cartItemId}
                        className="relative bg-surface-container border border-border-subtle/40 hover:border-primary-container/35 rounded-xl p-4 flex gap-4 group hover:bg-pitch-card-hover transition-colors"
                      >
                        {/* Thumbnail */}
                        <Link
                          href={`/producto/${item.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="relative w-22 h-28 rounded-lg bg-surface-container-lowest shrink-0 overflow-hidden flex items-center justify-center"
                        >
                          <JerseyImage
                            src={item.image}
                            alt={item.name}
                            fallbackTitle={item.name}
                            className="w-full h-full object-cover hover-fine:group-hover:scale-[1.03] transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none"
                          />
                          <span
                            className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${item.badgeVariant === 'gold'
                                ? 'bg-gold-edition/90 text-pitch-deep'
                                : 'bg-surface-container-lowest/85 text-primary-container'
                              }`}
                          >
                            {item.badgeLabel}
                          </span>
                        </Link>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[11px] font-semibold text-text-secondary block truncate">
                                  {item.clubLabel}
                                </span>
                                <Link
                                  href={`/producto/${item.slug}`}
                                  onClick={() => setIsCartOpen(false)}
                                  className="font-display text-[19px] text-text-primary uppercase leading-tight truncate block hover:text-primary-container transition-colors"
                                >
                                  {item.name}
                                </Link>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeCartItem(item.cartItemId)}
                                title="Eliminar camiseta"
                                aria-label={`Eliminar ${item.name}`}
                                className="min-w-10 min-h-10 -mr-2 -mt-2 text-text-secondary hover:text-sale-badge transition-colors p-2 shrink-0 flex items-center justify-center"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-1.5 space-y-1 text-[12px]">
                              <div className="flex items-center gap-1.5 text-text-secondary">
                                <span className="bg-surface-container-high px-1.5 py-0.5 rounded text-[11px] font-semibold text-text-primary">
                                  Talle {item.size}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{item.version}</span>
                              </div>
                              {item.customization &&
                                (item.customization.dorsalEnabled || item.customization.copaPatch) && (
                                <div className="inline-flex items-center gap-1 bg-surface-container-low px-2 py-1 rounded text-primary-container text-[11px]">
                                  <span>
                                    Estampado:{' '}
                                    {item.customization.dorsalEnabled && (
                                      <strong>
                                        {item.customization.playerName} #{item.customization.playerNumber}
                                      </strong>
                                    )}
                                    {item.customization.copaPatch && ' + Parche Copa'}{' '}
                                    (+{formatUYUShort(extra)})
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-end justify-between pt-2 mt-2">
                            <div className="flex items-center bg-surface-container-lowest rounded-lg p-0.5">
                              <button
                                type="button"
                                disabled={item.quantity <= 1}
                                onClick={() => updateQuantity(item.cartItemId, -1)}
                                aria-label="Restar"
                                className="min-w-11 min-h-11 flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-high disabled:opacity-35 disabled:cursor-not-allowed rounded transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <span className="w-8 text-center font-display text-[18px] text-text-primary font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartItemId, 1)}
                                aria-label="Sumar"
                                className="min-w-11 min-h-11 flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-high rounded transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="text-right">
                              <div className="font-display text-[22px] leading-none text-primary-container font-bold tabular-nums">
                                {formatUYUShort(lineTotal)}{' '}
                                <span className="text-[11px] font-sans text-text-secondary">UYU</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Cross-sell Recommendations */}
              <div className="bg-surface-container-low rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4 text-primary-container" aria-hidden="true" />
                    <span className="font-display text-[18px] uppercase text-text-primary font-semibold tracking-wide">
                      Completá tu conjunto
                    </span>
                  </div>
                  <span className="text-[11px] text-text-secondary font-semibold">
                    Packs con descuento
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {crossSellProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-surface-container rounded-lg p-3 flex flex-col justify-between hover:bg-pitch-card-hover transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-12 h-12 rounded bg-surface-container-lowest shrink-0 overflow-hidden">
                          <JerseyImage
                            src={prod.image}
                            alt={prod.shortName}
                            fallbackTitle={prod.shortName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[12px] font-semibold text-text-primary truncate">
                            {prod.shortName}
                          </h3>
                          <div className="font-display text-[18px] leading-tight text-primary-container font-bold tabular-nums">
                            {formatUYUShort(prod.priceUYU)}{' '}
                            <span className="text-[10px] font-sans text-text-secondary">UYU</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: prod.id,
                            size: prod.defaultSize,
                            openDrawer: true,
                          })
                        }
                        className="mt-2.5 w-full min-h-10 py-2 rounded bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-xs font-semibold text-text-primary transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gift Option */}
              <div className="space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer bg-surface-container/60 p-3 rounded-lg hover:bg-surface-container transition-colors">
                  <input
                    type="checkbox"
                    checked={isGiftWrap}
                    onChange={(e) => setIsGiftWrap(e.target.checked)}
                    className="mt-0.5 rounded accent-primary-container w-4 h-4 cursor-pointer"
                  />
                  <div className="text-[12px] text-text-secondary leading-snug">
                    <span className="text-text-primary font-semibold flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-gold-edition" aria-hidden="true" />
                      <span>¿Es para regalo? (Sin costo extra)</span>
                    </span>
                    <span className="text-[11px] text-text-secondary block mt-0.5">
                      Incluye caja premium Goltex negra, papel de seda celeste y dedicatoria
                      personalizada.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Footer Financial Summary */}
            <div className="shrink-0 bg-surface-container-lowest/95 backdrop-blur-md px-4 sm:px-6 pt-2.5 sm:pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-[calc(1.25rem+env(safe-area-inset-bottom))] border-t border-border-subtle/50 space-y-2.5 sm:space-y-3">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-text-secondary">
                  <span>
                    Subtotal productos ({totalItemCount}{' '}
                    {totalItemCount === 1 ? 'prenda' : 'prendas'})
                  </span>
                  <span className="text-text-primary font-semibold tabular-nums">
                    {formatUYUShort(productsSubtotal)} UYU
                  </span>
                </div>
                {customizationTotal > 0 && (
                  <div className="flex justify-between text-text-secondary">
                    <span className="flex items-center gap-1">
                      <span>Personalización &amp; Parches</span>
                      <Info className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" />
                    </span>
                    <span className="text-primary-container font-semibold tabular-nums">
                      +{formatUYUShort(customizationTotal)} UYU
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Envío estándar (DAC / Mirtrans)</span>
                  </span>
                  <span className="text-text-primary font-semibold tabular-nums">
                    {shippingCost === 0 && cartItems.length > 0
                      ? 'GRATIS'
                      : `${formatUYUShort(shippingCost)} UYU`}
                  </span>
                </div>

                <div className="pt-2 flex flex-wrap items-baseline justify-between gap-2 border-t border-border-subtle/40">
                  <div>
                    <span className="font-display text-[22px] uppercase text-text-primary font-bold tracking-wide">
                      TOTAL A PAGAR
                    </span>
                    <div className="text-[11px] text-text-secondary">
                      Impuestos uruguayos incluidos
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-[34px] text-primary-container leading-none font-bold tabular-nums">
                      {formatUYUShort(grandTotal)}{' '}
                      <span className="text-[18px] text-text-primary">UYU</span>
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      Transferencia, Mercado Pago o Efectivo
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={cartItems.length === 0}
                  onClick={goToCheckout}
                  className="ds-press w-full py-3 px-4 bg-primary-container hover:bg-primary-fixed-dim disabled:opacity-40 text-on-primary-container font-display text-[22px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2 group"
                >
                  <Lock className="w-5 h-5" aria-hidden="true" />
                  <span>Finalizar compra ahora</span>
                  <ChevronRight className="w-5 h-5 hover-fine:group-hover:translate-x-1 transition-transform motion-reduce:transition-none motion-reduce:transform-none" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full min-h-10 py-2.5 px-4 bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Seguir viendo camisetas</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-1 space-y-1.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-primary-container" aria-hidden="true" /> Stock confirmado por WhatsApp
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 text-primary-container" aria-hidden="true" /> 30 Días para Cambios
                  </span>
                </div>
                <div className="hidden sm:flex flex-wrap items-center justify-center gap-1 opacity-90">
                  {['TRANSFERENCIA', 'MERCADO PAGO', 'EFECTIVO', 'DAC', 'MIRTRANS', 'CORREO URUGUAYO'].map(
                    (b) => (
                      <span
                        key={b}
                        className="px-1.5 py-0.5 bg-surface-container text-text-secondary rounded text-[9px] font-bold tracking-tight"
                      >
                        {b}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
