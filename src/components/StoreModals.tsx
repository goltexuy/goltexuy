'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { X, Heart, ShoppingBag, CheckCircle2, Trash2, MapPin, Package } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatUYU } from '@/lib/catalog';
import { JerseyImage } from './JerseyImage';
import { GoltexLogo } from './GoltexLogo';

export function StoreModals() {
  const {
    products,
    favorites,
    toggleFavorite,
    addToCart,
    isFavoritesOpen,
    setIsFavoritesOpen,
    isAccountOpen,
    setIsAccountOpen,
    toastMessage,
    lastRemovedItem,
    undoRemoveCartItem,
  } = useStore();

  const shouldReduceMotion = useReducedMotion();
  const [accountName, setAccountName] = useState('Martín Silveira');
  const [accountEmail, setAccountEmail] = useState('goltexuy@gmail.com');
  const [accountDept, setAccountDept] = useState('Montevideo • Pocitos');

  useEffect(() => {
    if (!isFavoritesOpen && !isAccountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFavoritesOpen) setIsFavoritesOpen(false);
        if (isAccountOpen) setIsAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFavoritesOpen, isAccountOpen, setIsFavoritesOpen, setIsAccountOpen]);

  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <>
      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, 12px, 0)' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'translate3d(0, 0, 0)' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, 12px, 0)' }}
            transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
            className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-[60] sm:max-w-sm bg-pitch-card border border-primary-container/50 text-text-primary px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-5 h-5 text-primary-container shrink-0" aria-hidden="true" />
            <span className="text-[13px] font-medium flex-1">{toastMessage}</span>
            {lastRemovedItem && (
              <button
                type="button"
                onClick={undoRemoveCartItem}
                className="min-h-9 px-2.5 py-1 rounded-md bg-primary-container text-on-primary-container text-xs font-semibold hover:bg-primary transition-colors shrink-0"
              >
                Deshacer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Favorites Modal */}
      <AnimatePresence>
        {isFavoritesOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Tus Favoritos"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              onClick={() => setIsFavoritesOpen(false)}
              className="fixed inset-0 bg-pitch-deep/85 backdrop-blur-md"
            />
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
              transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.base, ease: MOTION_EASE }}
              className="relative z-10 w-full max-w-xl bg-pitch-card rounded-xl shadow-2xl border border-border-subtle p-4 sm:p-6 space-y-4 max-h-[90dvh] overscroll-contain flex flex-col"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Heart className="w-5 h-5 text-sale-badge fill-sale-badge shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-[24px] sm:text-[26px] uppercase text-text-primary font-bold truncate">
                    Tus Camisetas Favoritas ({favProducts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFavoritesOpen(false)}
                  aria-label="Cerrar favoritos"
                  className="w-10 h-10 shrink-0 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain space-y-3 no-scrollbar">
                {favProducts.length === 0 ? (
                  <p className="text-[14px] text-text-secondary py-8 text-center">
                    Todavía no guardaste camisetas en favoritos. Tocá el corazón en cualquier prenda
                    del catálogo.
                  </p>
                ) : (
                  favProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 bg-surface-container rounded-lg p-3"
                    >
                      <Link
                        href={`/producto/${p.slug}`}
                        onClick={() => setIsFavoritesOpen(false)}
                        className="w-16 h-20 rounded bg-surface-container-lowest shrink-0 overflow-hidden"
                      >
                        <JerseyImage
                          src={p.image}
                          alt={p.shortName}
                          fallbackTitle={p.shortName}
                          className="w-full h-full object-contain"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-text-secondary font-semibold truncate">
                          {p.leagueLabel}
                        </p>
                        <Link
                          href={`/producto/${p.slug}`}
                          onClick={() => setIsFavoritesOpen(false)}
                          className="font-display text-[19px] uppercase text-text-primary hover:text-primary-container transition-colors block truncate"
                        >
                          {p.shortName}
                        </Link>
                        <p className="font-display text-[18px] text-primary-container font-bold tabular-nums">
                          {formatUYU(p.priceUYU)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart({ productId: p.id, size: p.defaultSize, openDrawer: true });
                            setIsFavoritesOpen(false);
                          }}
                          className="min-h-10 px-3.5 py-2 rounded bg-primary-container text-pitch-deep text-xs font-semibold flex items-center gap-1.5 hover:bg-surface-tint transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Agregar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(p.id)}
                          aria-label="Quitar de favoritos"
                          className="min-w-10 min-h-10 p-2 rounded bg-surface-container-high text-text-secondary hover:text-sale-badge transition-colors flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Account Modal */}
      <AnimatePresence>
        {isAccountOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Mi Cuenta Goltex.uy"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              onClick={() => setIsAccountOpen(false)}
              className="fixed inset-0 bg-pitch-deep/85 backdrop-blur-md"
            />
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
              transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.base, ease: MOTION_EASE }}
              className="relative z-10 w-full max-w-md bg-pitch-card rounded-xl shadow-2xl border border-border-subtle p-5 sm:p-6 space-y-5 max-h-[90dvh] overflow-y-auto overscroll-contain"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <GoltexLogo
                    variant="circular"
                    surface="dark"
                    sizes="44px"
                    className="w-11 h-11 shrink-0 ring-2 ring-primary-container/30"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-[22px] sm:text-[24px] uppercase text-text-primary font-bold leading-none truncate">
                      Club Goltex • Mi Cuenta
                    </h2>
                    <p className="text-[12px] text-primary-container font-semibold mt-0.5">
                      Atención preferencial y promos por WhatsApp
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAccountOpen(false)}
                  aria-label="Cerrar mi cuenta"
                  className="w-10 h-10 shrink-0 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-3 text-[13px]">
                <div>
                  <label htmlFor="account-name" className="text-xs font-semibold text-text-secondary block mb-1">
                    Nombre completo
                  </label>
                  <input
                    id="account-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                  />
                </div>
                <div>
                  <label htmlFor="account-email" className="text-xs font-semibold text-text-secondary block mb-1">
                    Correo electrónico
                  </label>
                  <input
                    id="account-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={accountEmail}
                    onChange={(e) => setAccountEmail(e.target.value)}
                    className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                  />
                </div>
                <div>
                  <label htmlFor="account-address" className="text-xs font-semibold text-text-secondary block mb-1">
                    Dirección de envío habitual
                  </label>
                  <div className="relative">
                    <input
                      id="account-address"
                      name="street-address"
                      type="text"
                      autoComplete="street-address"
                      value={accountDept}
                      onChange={(e) => setAccountDept(e.target.value)}
                      className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] pl-9 pr-3 py-2 rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                    />
                    <MapPin className="w-4 h-4 text-primary-container absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-low rounded-lg p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Package className="w-5 h-5 text-gold-edition shrink-0" aria-hidden="true" />
                  <div className="text-[12px] min-w-0">
                    <p className="text-text-primary font-semibold">Tus pedidos y envíos</p>
                    <p className="text-text-secondary">Ingresá a tu cuenta para ver tu historial real</p>
                  </div>
                </div>
                <Link
                  href="/cuenta"
                  onClick={() => setIsAccountOpen(false)}
                  className="min-h-10 inline-flex items-center px-2 text-xs font-semibold text-primary-container hover:underline shrink-0"
                >
                  Mi Cuenta
                </Link>
              </div>

              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsAccountOpen(false)}
                  className="flex-1 py-2.5 rounded-lg bg-primary-container text-pitch-deep text-center font-display text-[18px] uppercase font-bold hover:bg-surface-tint transition-colors"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  onClick={() => setIsAccountOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container text-text-primary text-xs font-semibold hover:bg-surface-container-high transition-colors flex items-center"
                >
                  Registrarme
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
