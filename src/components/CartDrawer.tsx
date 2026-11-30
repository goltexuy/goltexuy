'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  ArrowRight,
  Truck,
  Trash2,
  Minus,
  Plus,
  PlusCircle,
  Ticket,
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
import { formatUYUShort, getInstallmentUYU } from '@/lib/catalog';
import { JerseyImage } from './JerseyImage';

export function CartDrawer() {
  const router = useRouter();
  const {
    products,
    cartItems,
    isCartOpen,
    setIsCartOpen,
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    discountAmount,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
    updateQuantity,
    removeCartItem,
    addToCart,
    couponCode,
    setCouponCode,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    isGiftWrap,
    setIsGiftWrap,
  } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const cartProductIds = new Set(cartItems.map((item) => item.productId));
  const crossSellProducts = products
    .filter((p) => !cartProductIds.has(p.id) && p.image !== '/images/jersey-placeholder.svg')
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
            transition={{ duration: 0.2 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-pitch-deep/80 backdrop-blur-md"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 h-full w-full max-w-[490px] bg-pitch-deep shadow-2xl flex flex-col justify-between overflow-hidden border-l border-border-subtle/60"
          >
            {/* Ambient radial glow */}
            <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-celeste-glow blur-3xl pointer-events-none" />

            {/* Drawer Header */}
            <div className="relative shrink-0 bg-surface-container-lowest/95 backdrop-blur px-6 pt-5 pb-4 border-b border-border-subtle/50">
              <div className="flex items-center justify-between pb-2">
                <h2 className="font-display text-[24px] uppercase text-text-primary font-semibold tracking-wide">
                  TU CARRITO{' '}
                  <span className="text-primary-container font-bold tabular-nums">
                    ({totalItemCount} {totalItemCount === 1 ? 'PRODUCTO' : 'PRODUCTOS'})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Cerrar carrito"
                  className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-highest text-on-surface hover:text-text-primary flex items-center justify-center transition-colors group"
                >
                  <X className="w-5 h-5 transition-transform group-hover:rotate-90" />
                </button>
              </div>

              <div className="flex items-center justify-between text-[13px] text-text-secondary pb-3">
                <span>Tu vestuario para la próxima fecha</span>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="text-[11px] font-bold uppercase tracking-wider text-primary hover:text-primary-container transition-colors inline-flex items-center gap-1 group"
                >
                  <span>Seguir comprando</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              {/* Free Shipping Progress Bar */}
              <div className="bg-surface-container-low rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <div className="flex items-center gap-1.5 text-text-primary">
                    <Truck className="w-4 h-4 text-primary-container shrink-0" />
                    {remainingForFreeShipping > 0 ? (
                      <span className="text-text-secondary font-medium">
                        ¡Estás a solo{' '}
                        <strong className="text-primary-container font-bold tabular-nums">
                          {formatUYUShort(remainingForFreeShipping)} UYU
                        </strong>{' '}
                        de ENVÍO GRATIS!
                      </span>
                    ) : (
                      <span className="text-primary-container font-bold">
                        ¡Alcanzaste el ENVÍO GRATIS DAC en todo Uruguay!
                      </span>
                    )}
                  </div>
                  <span className="text-text-muted tabular-nums shrink-0">
                    Meta: {formatUYUShort(FREE_SHIPPING_THRESHOLD)}
                  </span>
                </div>
                <div className="relative w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full shadow-[0_0_10px_#38b6ff] transition-all duration-500 ease-out"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold uppercase text-text-muted">
                  <span>Montevideo e Interior</span>
                  <span className="text-primary-container tabular-nums">
                    {freeShippingProgress}% completado
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5 no-scrollbar">
              {cartItems.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-surface-container mx-auto flex items-center justify-center text-primary-container">
                    <ShoppingBag className="w-8 h-8" />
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[18px] uppercase font-bold hover:bg-surface-tint transition-colors"
                  >
                    <span>Explorar Catálogo</span>
                    <ArrowRight className="w-4 h-4" />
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
                        className="relative bg-surface-container rounded-xl p-4 flex gap-4 group hover:bg-pitch-card-hover transition-colors"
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
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span
                            className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${item.badgeVariant === 'gold'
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
                                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary block truncate">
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
                                className="text-text-muted hover:text-sale-badge transition-colors p-1 shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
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
                                (item.customization.dorsalEnabled || item.customization.copaPatch) ? (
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
                              ) : (
                                <span className="text-text-muted text-[11px] block italic">
                                  Sin dorsal estampado
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-end justify-between pt-2 mt-2">
                            <div className="flex items-center bg-surface-container-lowest rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartItemId, -1)}
                                aria-label="Restar"
                                className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-high rounded transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-display text-[18px] text-text-primary font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartItemId, 1)}
                                aria-label="Sumar"
                                className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-primary-container hover:bg-surface-container-high rounded transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-right">
                              <div className="font-display text-[22px] leading-none text-primary-container font-bold tabular-nums">
                                {formatUYUShort(lineTotal)}{' '}
                                <span className="text-[11px] font-sans text-text-muted">UYU</span>
                              </div>
                              <div className="text-[11px] text-text-secondary tabular-nums mt-0.5">
                                3x {formatUYUShort(getInstallmentUYU(lineTotal))} s/interés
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
                    <PlusCircle className="w-4 h-4 text-primary-container" />
                    <span className="font-display text-[18px] uppercase text-text-primary font-semibold tracking-wide">
                      Completá tu conjunto
                    </span>
                  </div>
                  <span className="text-[11px] text-text-muted font-semibold">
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
                          <h4 className="text-[12px] font-semibold text-text-primary uppercase truncate">
                            {prod.shortName}
                          </h4>
                          <div className="font-display text-[18px] leading-tight text-primary-container font-bold tabular-nums">
                            {formatUYUShort(prod.priceUYU)}{' '}
                            <span className="text-[10px] font-sans text-text-muted">UYU</span>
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
                        className="mt-2.5 w-full py-1.5 rounded bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-[11px] uppercase font-bold text-text-primary transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coupon & Gift Option */}
              <div className="space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyCoupon();
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Código de descuento (ej. GOLTEX10)"
                      className="w-full bg-surface-container-low text-text-primary placeholder:text-text-muted text-[13px] px-3 py-2 rounded-lg pl-9 focus:outline-none focus:ring-1 focus:ring-primary-container uppercase"
                    />
                    <Ticket className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="px-3.5 py-2 rounded-lg bg-surface-container-highest hover:bg-sale-badge/20 hover:text-sale-badge text-text-primary text-[11px] font-bold uppercase tracking-wider transition-colors"
                    >
                      Quitar
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-text-primary text-[11px] font-bold uppercase tracking-wider transition-colors"
                    >
                      Aplicar
                    </button>
                  )}
                </form>

                <label className="flex items-start gap-2.5 cursor-pointer bg-surface-container/60 p-3 rounded-lg hover:bg-surface-container transition-colors">
                  <input
                    type="checkbox"
                    checked={isGiftWrap}
                    onChange={(e) => setIsGiftWrap(e.target.checked)}
                    className="mt-0.5 rounded accent-primary-container w-4 h-4 cursor-pointer"
                  />
                  <div className="text-[12px] text-text-secondary leading-snug">
                    <span className="text-text-primary font-semibold flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-gold-edition" />
                      <span>¿Es para regalo? (Sin costo extra)</span>
                    </span>
                    <span className="text-[11px] text-text-muted block mt-0.5">
                      Incluye caja premium Goltex negra, papel de seda celeste y dedicatoria
                      personalizada.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Footer Financial Summary */}
            <div className="shrink-0 bg-surface-container-lowest/95 backdrop-blur-md px-6 pt-4 pb-5 border-t border-border-subtle/50 space-y-3">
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
                      <Info className="w-3.5 h-3.5 text-primary-container" />
                    </span>
                    <span className="text-primary-container font-semibold tabular-nums">
                      +{formatUYUShort(customizationTotal)} UYU
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Envío estándar (DAC / Mirtrans)</span>
                  </span>
                  <span className="text-text-primary font-semibold tabular-nums">
                    {shippingCost === 0 && cartItems.length > 0
                      ? 'GRATIS'
                      : `${formatUYUShort(shippingCost)} UYU`}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-primary-container">
                    <span>Cupón ({appliedCoupon})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatUYUShort(discountAmount)} UYU
                    </span>
                  </div>
                )}

                <div className="pt-2 flex items-baseline justify-between border-t border-border-subtle/40">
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
                    <div className="text-[11px] text-text-secondary mt-0.5 tabular-nums">
                      o <strong>3 cuotas de {formatUYUShort(getInstallmentUYU(grandTotal))}</strong>{' '}
                      sin interés
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={cartItems.length === 0}
                  onClick={goToCheckout}
                  className="w-full py-3 px-4 bg-primary-container hover:bg-primary-fixed-dim disabled:opacity-40 text-on-primary-container font-display text-[22px] uppercase tracking-wider font-bold rounded-lg shadow-[0_0_20px_rgba(56,182,255,0.3)] hover:shadow-[0_0_28px_rgba(56,182,255,0.45)] transition-all flex items-center justify-center gap-2 group"
                >
                  <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>FINALIZAR COMPRA AHORA</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={goToCheckout}
                  className="w-full py-2 px-4 bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-[12px] font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Ver Carrito Detallado Completo</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-1 space-y-1.5 text-center">
                <div className="flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-primary-container" /> Compra 100% Cifrada
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 text-primary-container" /> 30 Días para Cambios
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1 opacity-85">
                  {['DAC', 'MIRTRANS', 'MERCADO PAGO', 'OCA', 'VISA', 'MASTERCARD', 'ABITAB', 'REDPAGOS'].map(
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
