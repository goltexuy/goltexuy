'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Timer,
  BadgeCheck,
  Trash2,
  Paintbrush,
  Minus,
  Plus,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Truck,
  Tag,
  Receipt,
  HelpCircle,
  CheckCircle2,
  CreditCard,
  Zap,
  Lock,
  RefreshCw,
  MessageCircle,
  Headphones,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  X,
  Trophy,
  Sparkles,
} from 'lucide-react';
import {
  PRODUCTS,
  URUGUAY_DEPARTMENTS,
  formatUYUShort,
  getInstallmentUYU,
} from '@/lib/catalog';
import {
  useStore,
  SHIPPING_METHODS,
  ShippingMethodId,
  CartItem,
  CartCustomization,
  getCustomizationExtra,
  DORSAL_PRICE,
  PATCH_PRICE,
} from '@/context/StoreContext';
import { JerseyImage } from './JerseyImage';

type CheckoutStep = 1 | 2 | 3 | 4;
type PaymentMethodId = 'mercadopago' | 'tarjeta' | 'efectivo';

const UPSELL_IDS = [
  'short-uruguay-2024',
  'medias-oficiales-auf-2024',
  'gorro-lana-celeste',
] as const;

export function CheckoutView() {
  const {
    cartItems,
    savedItems,
    couponCode,
    appliedCoupon,
    shippingMethod,
    department,
    locality,
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    discountAmount,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
    setCouponCode,
    applyCoupon,
    removeCoupon,
    setShippingMethod,
    setDepartment,
    setLocality,
    addToCart,
    updateQuantity,
    removeCartItem,
    saveForLater,
    moveSavedToCart,
    updateCartItemCustomization,
    clearCart,
    showToast,
  } = useStore();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [secondsLeft, setSecondsLeft] = useState(9 * 60 + 39);

  // Inline customization editor modal state
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [editDorsalEnabled, setEditDorsalEnabled] = useState(true);
  const [editPlayerName, setEditPlayerName] = useState('');
  const [editPlayerNumber, setEditPlayerNumber] = useState('');
  const [editCopaPatch, setEditCopaPatch] = useState(false);

  // Step 2: Shipping & Contact form state
  const [fullName, setFullName] = useState('Martín Silveira');
  const [email, setEmail] = useState('martin.silveira@correo.uy');
  const [phone, setPhone] = useState('099 452 810');
  const [address, setAddress] = useState('Av. Brasil 2740, Apto 402');
  const [docCi, setDocCi] = useState('4.582.910-3');
  const [orderNotes, setOrderNotes] = useState('');

  // Step 3: Payment form state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('mercadopago');
  const [installments, setInstallments] = useState<1 | 3 | 6 | 12>(3);
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('312');

  // Step 4: Confirmed order snapshot
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderCode: string;
    total: number;
    itemsCount: number;
    paymentLabel: string;
    deptName: string;
    methodLabel: string;
    buyerName: string;
    buyerEmail: string;
  } | null>(null);

  // Stock countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTimer = `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;

  const upsellProducts = UPSELL_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  const selectedDeptObj =
    URUGUAY_DEPARTMENTS.find((d) => d.id === department) ?? URUGUAY_DEPARTMENTS[0];

  const openCustomEditor = (item: CartItem) => {
    setEditingItem(item);
    setEditDorsalEnabled(item.customization?.dorsalEnabled ?? true);
    setEditPlayerName(item.customization?.playerName ?? 'VALVERDE');
    setEditPlayerNumber(item.customization?.playerNumber ?? '15');
    setEditCopaPatch(item.customization?.copaPatch ?? false);
  };

  const handleSaveCustomEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const cleanName = editPlayerName.trim().toUpperCase().slice(0, 14);
    const cleanNumber = editPlayerNumber.replace(/\D/g, '').slice(0, 2);
    const nextCustom: CartCustomization = {
      dorsalEnabled: editDorsalEnabled && (cleanName.length > 0 || cleanNumber.length > 0),
      playerName: cleanName || 'CELESTE',
      playerNumber: cleanNumber || '10',
      copaPatch: editCopaPatch,
    };
    updateCartItemCustomization(editingItem.cartItemId, nextCustom);
    setEditingItem(null);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      showToast('Completá tu nombre, email y celular para continuar');
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmOrder = () => {
    if (cartItems.length === 0) {
      showToast('Tu carrito está vacío');
      return;
    }
    const randomCode = `GLTX-2025-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentLabel =
      paymentMethod === 'mercadopago'
        ? `Mercado Pago (${installments} cuota${installments > 1 ? 's' : ''})`
        : paymentMethod === 'tarjeta'
          ? `Tarjeta OCA / VISA / Master (${installments} cuota${installments > 1 ? 's' : ''})`
          : 'Abitab / RedPagos en Efectivo';

    setConfirmedOrder({
      orderCode: randomCode,
      total: grandTotal,
      itemsCount: totalItemCount,
      paymentLabel,
      deptName: selectedDeptObj.name,
      methodLabel: SHIPPING_METHODS[shippingMethod].label,
      buyerName: fullName,
      buyerEmail: email,
    });
    clearCart();
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOneClickMercadoPago = () => {
    if (cartItems.length === 0) {
      showToast('Agregá al menos una camiseta para continuar');
      return;
    }
    setPaymentMethod('mercadopago');
    setStep(3);
    showToast('Checkout Express Mercado Pago listo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subtotalPlusCustom = productsSubtotal + customizationTotal;

  const stepsList: { num: CheckoutStep; label: string }[] = [
    { num: 1, label: 'Carrito' },
    { num: 2, label: 'Envío' },
    { num: 3, label: 'Pago' },
    { num: 4, label: 'Confirmación' },
  ];

  return (
    <div className="w-full min-h-screen bg-background">
      {/* Progress Stepper & Hero Header Bar */}
      <section className="w-full bg-pitch-deep py-6 px-5 border-b border-border-subtle/50">
        <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-text-muted text-[11px] font-bold uppercase tracking-wider">
              <Link href="/" className="hover:text-primary transition-colors">
                Inicio
              </Link>
              <span>/</span>
              <Link href="/catalogo" className="hover:text-primary transition-colors">
                Tienda Online
              </Link>
              <span>/</span>
              <span className="text-primary-container">Bolsa de Compras</span>
            </div>
            <h1 className="font-display text-[38px] sm:text-[48px] leading-none text-text-primary tracking-wide uppercase font-bold">
              {step === 4 ? (
                <>
                  PEDIDO <span className="text-primary-container">CONFIRMADO</span>
                </>
              ) : step === 3 ? (
                <>
                  PAGO <span className="text-primary-container">SEGURO</span>
                </>
              ) : step === 2 ? (
                <>
                  DATOS DE <span className="text-primary-container">ENVÍO</span>
                </>
              ) : (
                <>
                  CARRITO DE <span className="text-primary-container">COMPRAS</span>
                </>
              )}
            </h1>
            <p className="text-[15px] text-text-secondary">
              {step === 4
                ? 'Tu manto sagrado ya está en preparación en nuestro centro logístico de Montevideo.'
                : 'Revisá tus mantos sagrados antes de confirmar el despacho a cualquier punto del país.'}
            </p>
          </div>

          {/* Checkout Step Indicators */}
          <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2.5 rounded-xl border border-border-subtle/50">
            {stepsList.map((st, idx) => {
              const isActive = step === st.num;
              const isDone = step > st.num;
              const canClick =
                st.num < 4 && step !== 4 && (st.num === 1 || cartItems.length > 0);
              return (
                <React.Fragment key={st.num}>
                  <button
                    type="button"
                    disabled={!canClick}
                    onClick={() => canClick && setStep(st.num)}
                    className={`flex items-center gap-1.5 transition-colors ${
                      isActive || isDone ? 'text-primary-container' : 'text-text-muted'
                    } ${canClick ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-display text-[17px] font-bold transition-colors ${
                        isActive
                          ? 'bg-primary-container text-on-primary-container'
                          : isDone
                            ? 'bg-primary-container/25 text-primary-container'
                            : 'bg-surface-container text-text-muted'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : st.num}
                    </div>
                    <span className="text-[12px] font-semibold uppercase tracking-wider hidden sm:inline">
                      {st.label}
                    </span>
                  </button>
                  {idx < stepsList.length - 1 && (
                    <span
                      className={`w-5 sm:w-6 h-[2px] ${
                        step > st.num ? 'bg-primary-container/60' : 'bg-surface-container'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Checkout Grid Section */}
      <section className="w-full py-10 px-5">
        {step === 4 && confirmedOrder ? (
          /* STEP 4: ORDER CONFIRMATION */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-[780px] mx-auto bg-pitch-card border border-primary-container/30 rounded-xl p-6 sm:p-10 shadow-2xl space-y-6"
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-primary-container/20 text-primary-container flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded bg-gold-edition/15 text-gold-edition text-[11px] font-bold uppercase tracking-wider">
                Orden Verificada • Goltex.uy
              </span>
              <h2 className="font-display text-[36px] uppercase text-text-primary leading-none font-bold">
                ¡Gracias por tu compra, {confirmedOrder.buyerName.split(' ')[0]}!
              </h2>
              <p className="text-[14px] text-text-secondary max-w-md">
                Enviamos el comprobante y el código de seguimiento DAC / Mirtrans a{' '}
                <strong className="text-text-primary">{confirmedOrder.buyerEmail}</strong>.
              </p>
            </div>

            <div className="bg-surface-container-low rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
              <div>
                <span className="text-[11px] uppercase text-text-muted font-bold block">
                  Número de Pedido
                </span>
                <span className="font-mono text-[16px] text-primary-container font-bold">
                  #{confirmedOrder.orderCode}
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase text-text-muted font-bold block">
                  Total Abonado
                </span>
                <span className="font-display text-[22px] text-text-primary font-bold tabular-nums">
                  {formatUYUShort(confirmedOrder.total)} UYU
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase text-text-muted font-bold block">
                  Método de Pago
                </span>
                <span className="text-text-primary font-medium">{confirmedOrder.paymentLabel}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase text-text-muted font-bold block">
                  Despacho a {confirmedOrder.deptName}
                </span>
                <span className="text-text-primary font-medium">{confirmedOrder.methodLabel}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/catalogo"
                className="px-6 py-3 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[20px] uppercase font-bold tracking-wider transition-colors flex items-center gap-2"
              >
                <ShoppingBag className="w-5 h-5" />
                Seguir Explorando el Catálogo
              </Link>
              <Link
                href="/"
                className="px-6 py-3 rounded bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[20px] uppercase font-bold tracking-wider transition-colors"
              >
                Volver al Inicio
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: 65% Cart / Shipping / Payment (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {step === 1 && (
                <>
                  {/* Stock Countdown Banner */}
                  <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-4 shadow-md border border-border-subtle/40">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-sale-badge/15 text-sale-badge flex items-center justify-center shrink-0">
                        <Flame className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-display text-[20px] uppercase text-text-primary tracking-wide font-semibold leading-tight">
                          ¡Alta Demanda Nacional!
                        </p>
                        <p className="text-[13px] text-text-secondary">
                          Tenés tus mantos sagrados reservados durante los próximos:
                        </p>
                      </div>
                    </div>
                    <div className="bg-surface-container-lowest px-4 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0">
                      <Timer className="w-4 h-4 text-primary-container" />
                      <span className="font-mono text-[22px] font-bold text-primary-container tracking-widest tabular-nums">
                        {formattedTimer}
                      </span>
                    </div>
                  </div>

                  {/* Free Shipping Target Progress Bar */}
                  <div className="bg-pitch-card p-4 rounded-xl space-y-2 shadow-md border border-border-subtle/40">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="text-text-primary flex items-center gap-1.5">
                        <BadgeCheck className="w-5 h-5 text-gold-edition shrink-0" />
                        {remainingForFreeShipping > 0 ? (
                          <span>
                            ¡Agregá{' '}
                            <strong className="text-primary-container font-semibold tabular-nums">
                              {formatUYUShort(remainingForFreeShipping)} UYU
                            </strong>{' '}
                            más y tu envío DAC es 100% GRATIS!
                          </span>
                        ) : (
                          <span className="text-primary-container font-semibold">
                            ¡Felicitaciones! Ya desbloqueaste tu envío DAC 100% GRATIS a todo el país.
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider tabular-nums">
                        {freeShippingProgress}% Alcanzado
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-lowest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-container to-surface-tint rounded-full transition-all duration-700"
                        style={{ width: `${freeShippingProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Cart Items List Container */}
                  <div className="bg-pitch-card rounded-xl overflow-hidden shadow-xl border border-border-subtle/40">
                    <div className="bg-surface-container-low px-6 py-3 flex items-center justify-between">
                      <span className="font-display text-[20px] uppercase text-text-primary tracking-wide font-semibold">
                        Artículos en tu Pedido ({totalItemCount})
                      </span>
                      <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
                        Precios en Pesos Uruguayos (UYU)
                      </span>
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="p-10 text-center space-y-4">
                        <ShoppingBag className="w-12 h-12 text-text-muted mx-auto opacity-50" />
                        <div>
                          <h2 className="font-display text-[26px] uppercase text-text-primary font-bold">
                            Tu bolsa de compras está vacía
                          </h2>
                          <p className="text-[14px] text-text-secondary mt-1">
                            Explorá nuestras camisetas oficiales de La Celeste, Peñarol, Nacional y reliquias retro.
                          </p>
                        </div>
                        <Link
                          href="/catalogo"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[19px] uppercase font-bold tracking-wider transition-colors"
                        >
                          Ver Catálogo Completo
                        </Link>
                      </div>
                    ) : (
                      <div className="divide-y divide-pitch-deep">
                        {cartItems.map((item) => {
                          const extraPerUnit = getCustomizationExtra(item.customization);
                          const unitTotal = item.unitBasePrice + extraPerUnit;
                          const lineTotal = unitTotal * item.quantity;
                          const lineOriginal = item.originalPrice
                            ? (item.originalPrice + extraPerUnit) * item.quantity
                            : null;
                          const badgeBg =
                            item.badgeVariant === 'gold'
                              ? 'bg-gold-edition text-pitch-deep font-bold'
                              : 'bg-primary-container text-on-primary-container font-bold';

                          return (
                            <article
                              key={item.cartItemId}
                              className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-pitch-card-hover/40 transition-colors"
                            >
                              <Link
                                href={`/producto/${item.slug}`}
                                className="relative w-full sm:w-36 h-44 rounded-lg bg-surface-container-lowest overflow-hidden shrink-0 flex items-center justify-center p-2"
                              >
                                <JerseyImage
                                  src={item.image}
                                  alt={item.name}
                                  fallbackTitle={item.name}
                                  className="w-full h-full object-contain"
                                />
                                <span
                                  className={`absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider ${badgeBg}`}
                                >
                                  {item.badgeLabel}
                                </span>
                              </Link>

                              <div className="flex-1 flex flex-col justify-between space-y-4">
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <span
                                        className={`text-[11px] font-bold uppercase tracking-wider block ${
                                          item.badgeVariant === 'gold'
                                            ? 'text-gold-edition'
                                            : 'text-primary-container'
                                        }`}
                                      >
                                        {item.clubLabel}
                                      </span>
                                      <Link
                                        href={`/producto/${item.slug}`}
                                        className="font-display text-[24px] text-text-primary uppercase leading-tight mt-0.5 block hover:text-primary-container transition-colors font-semibold"
                                      >
                                        {item.name}
                                      </Link>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeCartItem(item.cartItemId)}
                                      className="text-text-muted hover:text-sale-badge transition-colors p-1"
                                      title="Eliminar artículo"
                                      aria-label={`Eliminar ${item.name}`}
                                    >
                                      <Trash2 className="w-5 h-5" />
                                    </button>
                                  </div>

                                  {/* Item Specifications Chips */}
                                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="px-2 py-1 rounded bg-surface-container-low text-[11px] font-semibold text-text-secondary">
                                      Talle: <strong className="text-text-primary">{item.size}</strong>
                                    </span>
                                    <span className="px-2 py-1 rounded bg-surface-container-low text-[11px] font-semibold text-text-secondary">
                                      Versión:{' '}
                                      <strong className="text-text-primary">{item.version}</strong>
                                    </span>
                                    {item.customization?.copaPatch ? (
                                      <span className="px-2 py-1 rounded bg-primary-container/15 text-[11px] font-bold text-primary-container flex items-center gap-1">
                                        <Trophy className="w-3.5 h-3.5" />
                                        Parche Oficial CONMEBOL Copa América 2024
                                      </span>
                                    ) : (
                                      !item.customization?.dorsalEnabled && (
                                        <span className="px-2 py-1 rounded bg-surface-container-low text-[11px] font-semibold text-text-secondary">
                                          Sin Estampado Dorsal
                                        </span>
                                      )
                                    )}
                                  </div>

                                  {/* Customization Detail Tag */}
                                  {item.customization?.dorsalEnabled && (
                                    <div className="mt-2.5 bg-surface-container-lowest/80 p-2.5 rounded-lg flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <Paintbrush className="w-4 h-4 text-primary-container shrink-0" />
                                        <div className="text-[13px] text-on-surface">
                                          Estampado Oficial:{' '}
                                          <span className="font-display text-[19px] text-primary-container tracking-wider font-bold">
                                            {item.customization.playerName} #
                                            {item.customization.playerNumber}
                                          </span>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => openCustomEditor(item)}
                                        className="text-[11px] font-bold text-primary hover:underline uppercase tracking-wider"
                                      >
                                        Editar
                                      </button>
                                    </div>
                                  )}
                                  {!item.customization?.dorsalEnabled && (
                                    <button
                                      type="button"
                                      onClick={() => openCustomEditor(item)}
                                      className="mt-2 text-[11px] font-bold text-primary-container hover:underline uppercase tracking-wider inline-flex items-center gap-1"
                                    >
                                      <Paintbrush className="w-3.5 h-3.5" />
                                      Agregar Estampado Dorsal (+{formatUYUShort(DORSAL_PRICE)})
                                    </button>
                                  )}
                                </div>

                                {/* Price & Quantity Row */}
                                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                                  <div className="flex items-center gap-4">
                                    <div className="flex items-center bg-surface-container-low rounded-lg p-1">
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.cartItemId, -1)}
                                        aria-label="Restar cantidad"
                                        className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-text-primary transition-colors"
                                      >
                                        <Minus className="w-4 h-4" />
                                      </button>
                                      <span className="w-10 text-center font-display text-[20px] font-bold text-text-primary tabular-nums">
                                        {item.quantity}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.cartItemId, 1)}
                                        aria-label="Sumar cantidad"
                                        className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-text-primary transition-colors"
                                      >
                                        <Plus className="w-4 h-4" />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => saveForLater(item.cartItemId)}
                                      className="text-[11px] font-bold text-text-muted hover:text-text-primary transition-colors flex items-center gap-1 uppercase tracking-wider"
                                    >
                                      <Bookmark className="w-3.5 h-3.5" />
                                      Guardar para después
                                    </button>
                                  </div>

                                  <div className="text-right">
                                    {lineOriginal && (
                                      <div className="text-[11px] text-text-muted line-through tabular-nums">
                                        {formatUYUShort(lineOriginal)} UYU
                                      </div>
                                    )}
                                    <div className="font-display text-[24px] font-bold text-primary-container tabular-nums leading-tight">
                                      {formatUYUShort(lineTotal)}{' '}
                                      <span className="text-xs font-normal text-text-secondary">
                                        UYU
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-text-secondary block tabular-nums">
                                      {extraPerUnit > 0
                                        ? `(${formatUYUShort(item.unitBasePrice)} manto + ${formatUYUShort(extraPerUnit)} estampado)`
                                        : 'Edición Especial Oficial'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}

                    {/* Bottom Cart Table Controls */}
                    <div className="bg-surface-container-low px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-t border-pitch-deep">
                      <Link
                        href="/catalogo"
                        className="inline-flex items-center gap-1.5 text-primary text-[12px] font-bold uppercase tracking-wider hover:underline"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Seguir Mirando Más Camisetas
                      </Link>
                      {cartItems.length > 0 && (
                        <button
                          type="button"
                          onClick={clearCart}
                          className="inline-flex items-center gap-1.5 text-text-muted hover:text-sale-badge text-[12px] font-bold uppercase tracking-wider transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Vaciar Todo el Carrito
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Saved for Later Items */}
                  {savedItems.length > 0 && (
                    <div className="bg-pitch-card p-5 rounded-xl border border-border-subtle/40 space-y-3">
                      <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                        Guardados para después ({savedItems.length})
                      </h3>
                      <div className="divide-y divide-pitch-deep">
                        {savedItems.map((item) => (
                          <div
                            key={item.cartItemId}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-14 rounded bg-surface-container-lowest p-1 shrink-0">
                                <JerseyImage
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-display text-[18px] uppercase text-text-primary truncate">
                                  {item.name}
                                </p>
                                <p className="text-[12px] text-text-secondary">
                                  Talle {item.size} •{' '}
                                  <strong className="text-primary-container">
                                    {formatUYUShort(item.unitBasePrice)} UYU
                                  </strong>
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => moveSavedToCart(item.cartItemId)}
                              className="px-3 py-1.5 rounded bg-primary-container/15 hover:bg-primary-container hover:text-pitch-deep text-primary-container text-[11px] font-bold uppercase tracking-wider transition-colors shrink-0"
                            >
                              Mover al Carrito
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Uruguayan Shipping Calculator & Methods */}
                  <div className="bg-pitch-card p-6 rounded-xl shadow-lg space-y-4 border border-border-subtle/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-container/20 text-primary-container flex items-center justify-center">
                          <Truck className="w-4 h-4" />
                        </div>
                        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                          Calculá tu Envío para los 19 Departamentos
                        </h3>
                      </div>
                      <span className="text-[11px] font-bold text-primary-container uppercase bg-primary-container/10 px-2.5 py-1 rounded tracking-wider">
                        Logística Certificada DAC &amp; Mirtrans
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-text-secondary uppercase tracking-wider mb-1">
                          Departamento
                        </label>
                        <select
                          value={department}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            setDepartment(nextId);
                            const found = URUGUAY_DEPARTMENTS.find((d) => d.id === nextId);
                            if (found) setLocality(found.defaultLocality);
                          }}
                          className="w-full bg-surface-container-low text-text-primary text-[13px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                        >
                          {URUGUAY_DEPARTMENTS.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-secondary uppercase tracking-wider mb-1">
                          Localidad o Barrio
                        </label>
                        <input
                          type="text"
                          value={locality}
                          onChange={(e) => setLocality(e.target.value)}
                          placeholder="Ingresá tu barrio o código postal..."
                          className="w-full bg-surface-container-low text-text-primary text-[13px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                        />
                      </div>
                    </div>

                    {/* Radio Select Delivery Options */}
                    <div className="space-y-2 pt-1">
                      {(['dac', 'pickup', 'correo'] as ShippingMethodId[]).map((mId) => {
                        const method = SHIPPING_METHODS[mId];
                        const isFreeByThreshold =
                          remainingForFreeShipping === 0 && method.price > 0;
                        const active = shippingMethod === mId;
                        return (
                          <label
                            key={mId}
                            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-colors border ${
                              active
                                ? 'bg-surface-container border-primary-container/60'
                                : 'bg-surface-container-low hover:bg-surface-container border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="shipping-method"
                                checked={active}
                                onChange={() => setShippingMethod(mId)}
                                className="accent-[#38b6ff] w-4 h-4 cursor-pointer"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display text-[19px] text-text-primary uppercase font-semibold">
                                    {method.label}
                                  </span>
                                  {method.badge && (
                                    <span
                                      className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                                        mId === 'pickup'
                                          ? 'bg-gold-edition/20 text-gold-edition'
                                          : 'bg-primary-container/20 text-primary-container'
                                      }`}
                                    >
                                      {method.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[13px] text-text-secondary">
                                  {method.description}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 ml-3">
                              {method.price === 0 || isFreeByThreshold ? (
                                <span className="font-display text-[20px] font-bold text-primary-container">
                                  ¡GRATIS!
                                </span>
                              ) : (
                                <span className="font-display text-[20px] font-bold text-text-primary tabular-nums">
                                  {formatUYUShort(method.price)} UYU
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cross-Selling Section: Completá tu Conjunto */}
                  <div className="bg-pitch-card p-6 rounded-xl shadow-lg space-y-4 border border-border-subtle/40">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block">
                          Accesorios &amp; Complementos Oficiales
                        </span>
                        <h3 className="font-display text-[22px] uppercase text-text-primary font-semibold">
                          Completá tu Armadura Celeste antes de Pagar
                        </h3>
                      </div>
                      <span className="text-[11px] text-text-muted uppercase font-semibold">
                        Agregado en 1 clic
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {upsellProducts.map((u) => (
                        <div
                          key={u.id}
                          className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between space-y-3 hover:bg-surface-container transition-all"
                        >
                          <Link
                            href={`/producto/${u.slug}`}
                            className="h-32 rounded bg-surface-container-lowest flex items-center justify-center p-2 relative overflow-hidden"
                          >
                            <JerseyImage
                              src={u.image}
                              alt={u.shortName}
                              className="w-full h-full object-contain"
                            />
                            {u.badge && (
                              <span className="absolute top-1.5 right-1.5 bg-surface-container text-[9px] font-bold text-text-secondary px-1.5 py-0.5 rounded uppercase">
                                {u.badge.text}
                              </span>
                            )}
                          </Link>
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase">
                              {u.leagueLabel.split('•')[0].trim()}
                            </p>
                            <Link
                              href={`/producto/${u.slug}`}
                              className="font-display text-[19px] text-text-primary uppercase truncate block hover:text-primary-container transition-colors"
                            >
                              {u.shortName}
                            </Link>
                            <div className="font-display text-[20px] font-bold text-primary-container mt-0.5 tabular-nums">
                              {formatUYUShort(u.priceUYU)} UYU
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                productId: u.id,
                                size: u.defaultSize,
                                openDrawer: false,
                              })
                            }
                            className="w-full bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary font-display text-[17px] uppercase font-bold py-1.5 rounded transition-all flex items-center justify-center gap-1"
                          >
                            <Plus className="w-4 h-4" />
                            Agregar al Carrito
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                /* STEP 2: SHIPPING DETAILS FORM */
                <form
                  onSubmit={handleStep2Submit}
                  className="bg-pitch-card p-6 sm:p-8 rounded-xl shadow-xl border border-border-subtle/50 space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-border-subtle/50 pb-4">
                    <div>
                      <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block">
                        Paso 2 de 4 • Despacho Nacional
                      </span>
                      <h2 className="font-display text-[28px] uppercase text-text-primary font-bold">
                        ¿A dónde enviamos tu pedido?
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[12px] font-bold uppercase text-text-secondary hover:text-primary-container flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Volver al Carrito
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Nombre y Apellido Completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Cédula de Identidad (para factura/DAC) *
                      </label>
                      <input
                        type="text"
                        required
                        value={docCi}
                        onChange={(e) => setDocCi(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Correo Electrónico *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Celular / WhatsApp de Contacto *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Departamento
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      >
                        {URUGUAY_DEPARTMENTS.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                        Localidad / Barrio
                      </label>
                      <input
                        type="text"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                      Dirección de Entrega o Sucursal de Retiro *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                      Aclaraciones para el repartidor (opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Ej: Dejar en portería, timbre 402, horario de preferencia..."
                      className="w-full bg-surface-container-low text-text-primary text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-5 py-3 rounded bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[18px] uppercase font-bold transition-colors"
                    >
                      Volver al Carrito
                    </button>
                    <button
                      type="submit"
                      className="px-7 py-3 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[20px] uppercase font-bold tracking-wider flex items-center gap-2 transition-colors shadow-lg shadow-primary-container/20"
                    >
                      <span>Continuar al Pago</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                /* STEP 3: PAYMENT SELECTION */
                <div className="bg-pitch-card p-6 sm:p-8 rounded-xl shadow-xl border border-border-subtle/50 space-y-6">
                  <div className="flex items-center justify-between border-b border-border-subtle/50 pb-4">
                    <div>
                      <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block">
                        Paso 3 de 4 • Cifrado SSL Uruguay
                      </span>
                      <h2 className="font-display text-[28px] uppercase text-text-primary font-bold">
                        Elegí tu Medio de Pago
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-[12px] font-bold uppercase text-text-secondary hover:text-primary-container flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Editar Envío
                    </button>
                  </div>

                  <div className="space-y-3">
                    {/* Mercado Pago */}
                    <label
                      className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === 'mercadopago'
                          ? 'bg-surface-container border-[#009EE3]'
                          : 'bg-surface-container-low border-border-subtle/50 hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment-method"
                            checked={paymentMethod === 'mercadopago'}
                            onChange={() => setPaymentMethod('mercadopago')}
                            className="accent-[#009EE3] w-4 h-4"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-[20px] uppercase text-text-primary font-bold">
                                Mercado Pago Uruguay
                              </span>
                              <span className="px-2 py-0.5 rounded bg-[#009EE3]/20 text-[#009EE3] text-[10px] font-bold uppercase">
                                Hasta 12 Cuotas
                              </span>
                            </div>
                            <p className="text-[13px] text-text-secondary">
                              Pagá con dinero en cuenta o cualquier tarjeta con protección al comprador.
                            </p>
                          </div>
                        </div>
                        <Zap className="w-6 h-6 text-[#009EE3] shrink-0" />
                      </div>
                    </label>

                    {/* Tarjeta Directa OCA / VISA / Master */}
                    <label
                      className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === 'tarjeta'
                          ? 'bg-surface-container border-primary-container'
                          : 'bg-surface-container-low border-border-subtle/50 hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment-method"
                            checked={paymentMethod === 'tarjeta'}
                            onChange={() => setPaymentMethod('tarjeta')}
                            className="accent-[#38b6ff] w-4 h-4"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-[20px] uppercase text-text-primary font-bold">
                                Tarjeta de Crédito o Débito (OCA / VISA / Master)
                              </span>
                              <span className="px-2 py-0.5 rounded bg-gold-edition/20 text-gold-edition text-[10px] font-bold uppercase">
                                3 Cuotas Sin Recargo
                              </span>
                            </div>
                            <p className="text-[13px] text-text-secondary">
                              3 cuotas fijas de {formatUYUShort(getInstallmentUYU(grandTotal))} UYU sin interés.
                            </p>
                          </div>
                        </div>
                        <CreditCard className="w-6 h-6 text-primary-container shrink-0" />
                      </div>

                      {paymentMethod === 'tarjeta' && (
                        <div className="mt-4 pt-4 border-t border-border-subtle/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                              Número de Tarjeta
                            </label>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3 py-2 rounded border border-border-subtle"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                              Vencimiento
                            </label>
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3 py-2 rounded border border-border-subtle"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                              CVV
                            </label>
                            <input
                              type="text"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3 py-2 rounded border border-border-subtle"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-text-secondary uppercase mb-1">
                              Cuotas
                            </label>
                            <select
                              value={installments}
                              onChange={(e) =>
                                setInstallments(Number(e.target.value) as 1 | 3 | 6 | 12)
                              }
                              className="w-full bg-surface-container-lowest text-text-primary text-[13px] px-3 py-2 rounded border border-border-subtle"
                            >
                              <option value={1}>1 pago ({formatUYUShort(grandTotal)})</option>
                              <option value={3}>
                                3 cuotas sin interés ({formatUYUShort(getInstallmentUYU(grandTotal, 3))})
                              </option>
                              <option value={6}>
                                6 cuotas ({formatUYUShort(getInstallmentUYU(grandTotal, 6))})
                              </option>
                              <option value={12}>
                                12 cuotas ({formatUYUShort(getInstallmentUYU(grandTotal, 12))})
                              </option>
                            </select>
                          </div>
                        </div>
                      )}
                    </label>

                    {/* Abitab / RedPagos */}
                    <label
                      className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === 'efectivo'
                          ? 'bg-surface-container border-primary-container'
                          : 'bg-surface-container-low border-border-subtle/50 hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment-method"
                            checked={paymentMethod === 'efectivo'}
                            onChange={() => setPaymentMethod('efectivo')}
                            className="accent-[#38b6ff] w-4 h-4"
                          />
                          <div>
                            <span className="font-display text-[20px] uppercase text-text-primary font-bold block">
                              Abitab / RedPagos en Efectivo
                            </span>
                            <p className="text-[13px] text-text-secondary">
                              Generamos un talón de pago válido por 48 hs en cualquier sucursal del país.
                            </p>
                          </div>
                        </div>
                        <ShieldCheck className="w-6 h-6 text-gold-edition shrink-0" />
                      </div>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-5 py-3 rounded bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[18px] uppercase font-bold transition-colors"
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmOrder}
                      className="px-8 py-3.5 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[22px] uppercase font-bold tracking-wider flex items-center gap-2 transition-colors shadow-lg shadow-primary-container/25"
                    >
                      <Lock className="w-5 h-5" />
                      <span>Confirmar Pedido ({formatUYUShort(grandTotal)} UYU)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: 35% Sticky Order Summary & Direct Actions (4 Cols) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-36 space-y-4">
              <div className="bg-surface-container-low rounded-xl p-6 shadow-2xl space-y-5 relative overflow-hidden border border-border-subtle/50">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary-container to-gold-edition" />

                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[24px] uppercase text-text-primary tracking-wide font-bold">
                    RESUMEN DE TU PEDIDO
                  </h3>
                  <Receipt className="w-6 h-6 text-primary-container" />
                </div>

                {/* Price Ledger Breakdown */}
                <div className="space-y-2.5 pt-1 border-b border-surface-container-highest/60 pb-4 text-[13px]">
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>
                      Subtotal ({totalItemCount} {totalItemCount === 1 ? 'manto sagrado' : 'mantos sagrados'})
                    </span>
                    <span className="text-text-primary font-semibold tabular-nums">
                      {formatUYUShort(productsSubtotal)} UYU
                    </span>
                  </div>

                  {customizationTotal > 0 && (
                    <div className="flex items-center justify-between text-text-secondary">
                      <span className="flex items-center gap-1">
                        Estampado Oficial &amp; Parches
                        <HelpCircle className="w-3.5 h-3.5 text-text-muted" />
                      </span>
                      <span className="text-text-primary font-semibold tabular-nums">
                        {formatUYUShort(customizationTotal)} UYU
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-text-secondary">
                    <span>
                      Envío ({SHIPPING_METHODS[shippingMethod].id === 'pickup' ? 'Pick-Up Pocitos' : selectedDeptObj.name})
                    </span>
                    <span className="text-text-primary font-semibold tabular-nums">
                      {shippingCost === 0 ? '¡GRATIS!' : `${formatUYUShort(shippingCost)} UYU`}
                    </span>
                  </div>

                  {appliedCoupon && discountAmount > 0 && (
                    <div className="flex items-center justify-between text-primary-container">
                      <span className="flex items-center gap-1">
                        <Tag className="w-4 h-4" />
                        Cupón Promocional ({appliedCoupon})
                      </span>
                      <span className="font-bold tabular-nums">
                        -{formatUYUShort(discountAmount)} UYU
                      </span>
                    </div>
                  )}
                </div>

                {/* Total Calculation Display */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="font-display text-[20px] uppercase text-text-primary font-bold block">
                        TOTAL A PAGAR
                      </span>
                      <span className="text-[11px] text-text-muted">
                        Impuestos locales uruguayos (IVA) incluidos
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-display text-[36px] font-bold text-primary-container leading-none tabular-nums">
                        {formatUYUShort(grandTotal)}
                      </span>
                      <span className="font-display text-[18px] text-text-secondary block">
                        UYU
                      </span>
                    </div>
                  </div>

                  {/* Installment Highlighting */}
                  <div className="bg-surface-container-lowest p-3 rounded-lg flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-gold-edition shrink-0" />
                    <p className="text-[11px] text-on-surface leading-snug">
                      Hasta <strong className="text-gold-edition">12 cuotas</strong> con Mercado Pago o{' '}
                      <strong className="text-text-primary">
                        3 cuotas fijas de {formatUYUShort(getInstallmentUYU(grandTotal))} UYU sin recargo
                      </strong>{' '}
                      con OCA, VISA o Master.
                    </p>
                  </div>
                </div>

                {/* Coupon Input Form */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    Código de Descuento / Hincha VIP
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="GOLTEX10"
                      className="flex-1 bg-surface-container text-text-primary font-display text-[17px] uppercase px-3 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
                    />
                    <button
                      type="button"
                      onClick={() => applyCoupon(couponCode)}
                      className="bg-surface-container-high hover:bg-surface-container-highest text-primary-container text-[11px] font-bold uppercase px-4 rounded transition-colors"
                    >
                      Aplicar
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-[11px] text-primary-container pt-1">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Cupón {appliedCoupon} aplicado (-{formatUYUShort(discountAmount)} UYU)
                      </span>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-text-muted hover:text-sale-badge uppercase text-[10px] font-bold"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                </div>

                {/* Primary CTAs */}
                {step === 1 && (
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      disabled={cartItems.length === 0}
                      onClick={() => {
                        setStep(2);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full bg-primary-container hover:bg-primary disabled:opacity-40 text-pitch-deep font-display text-[22px] tracking-wider uppercase font-bold py-3.5 rounded shadow-lg shadow-primary-container/20 hover:shadow-primary-container/40 transition-all flex items-center justify-center gap-2 group"
                    >
                      <span>INICIAR CHECKOUT SEGURO</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      type="button"
                      disabled={cartItems.length === 0}
                      onClick={handleOneClickMercadoPago}
                      className="w-full bg-[#009EE3]/15 hover:bg-[#009EE3]/25 disabled:opacity-40 text-text-primary font-display text-[19px] uppercase font-semibold py-2.5 rounded transition-colors flex items-center justify-center gap-2"
                    >
                      <Zap className="w-5 h-5 text-[#009EE3]" />
                      Pagar con Mercado Pago en 1 Clic
                    </button>
                  </div>
                )}

                {step === 2 && (
                  <div className="bg-surface-container rounded-lg p-3 text-[12px] text-text-secondary">
                    Subiendo datos de despacho hacia{' '}
                    <strong className="text-text-primary">{selectedDeptObj.name}</strong> ({subtotalPlusCustom > 0 ? `${totalItemCount} artículos` : '—'}).
                  </div>
                )}

                {/* Trust Badges & Local Uruguayan Guarantees */}
                <div className="pt-4 space-y-2.5 border-t border-surface-container-highest/60 text-[12px] text-text-secondary">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-primary-container shrink-0" />
                    <p>
                      <strong className="text-text-primary">Pago 100% Cifrado:</strong> Protocolo SSL bancario seguro uruguayo.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-primary-container shrink-0" />
                    <p>
                      <strong className="text-text-primary">Despacho DAC / Mirtrans:</strong> Rastreo en tiempo real a los 19 departamentos.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RefreshCw className="w-4 h-4 text-primary-container shrink-0" />
                    <p>
                      <strong className="text-text-primary">30 Días de Cambio:</strong> Gestión rápida de talle garantizada en Montevideo e interior.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 text-gold-edition shrink-0" />
                    <p>
                      ¿Dudas con el talle?{' '}
                      <a
                        href="https://wa.me/59899000000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-container hover:underline font-semibold"
                      >
                        Chateá por WhatsApp
                      </a>{' '}
                      con nuestro equipo.
                    </p>
                  </div>
                </div>

                {/* Accepted Payment Methods */}
                <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5 text-text-muted">
                  {['VISA', 'Mastercard', 'OCA', 'MercadoPago', 'Abitab', 'RedPagos'].map((pm) => (
                    <span
                      key={pm}
                      className="px-2 py-0.5 rounded bg-surface-container text-[10px] font-bold uppercase tracking-wider"
                    >
                      {pm}
                    </span>
                  ))}
                </div>
              </div>

              {/* Help Drawer Card */}
              <Link
                href="/catalogo"
                className="bg-pitch-card hover:bg-pitch-card-hover p-4 rounded-xl flex items-center justify-between text-[13px] transition-colors border border-border-subtle/40"
              >
                <div className="flex items-center gap-3">
                  <Headphones className="w-5 h-5 text-primary-container shrink-0" />
                  <div>
                    <p className="text-text-primary font-semibold">
                      ¿Tenés un pedido corporativo o para tu equipo?
                    </p>
                    <p className="text-text-secondary text-xs">
                      Descuentos por compras de más de 11 conjuntos.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
              </Link>
            </aside>
          </div>
        )}
      </section>

      {/* Edit Customization Modal */}
      <AnimatePresence>
        {editingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-pitch-deep/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditingItem(null)}
          >
            <motion.form
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveCustomEditor}
              className="w-full max-w-md bg-pitch-card border border-border-subtle rounded-xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-container" />
                  <h3 className="font-display text-[22px] uppercase text-text-primary font-bold">
                    Editar Estampado Oficial
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="p-1 rounded-full hover:bg-surface-container text-text-secondary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
                  <span className="text-[13px] font-semibold text-text-primary">
                    Incluir Nombre y Dorsal (+{formatUYUShort(DORSAL_PRICE)} UYU)
                  </span>
                  <input
                    type="checkbox"
                    checked={editDorsalEnabled}
                    onChange={(e) => setEditDorsalEnabled(e.target.checked)}
                    className="accent-[#38b6ff] w-4 h-4"
                  />
                </label>

                {editDorsalEnabled && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-text-secondary mb-1">
                        Nombre en Espalda
                      </label>
                      <input
                        type="text"
                        maxLength={14}
                        value={editPlayerName}
                        onChange={(e) => setEditPlayerName(e.target.value.toUpperCase())}
                        placeholder="VALVERDE"
                        className="w-full bg-surface-container-low text-text-primary font-display text-[20px] uppercase px-3 py-2 rounded border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-text-secondary mb-1">
                        Número
                      </label>
                      <input
                        type="text"
                        maxLength={2}
                        value={editPlayerNumber}
                        onChange={(e) => setEditPlayerNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="15"
                        className="w-full bg-surface-container-low text-text-primary font-display text-[20px] text-center px-3 py-2 rounded border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                  </div>
                )}

                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
                  <span className="text-[13px] font-semibold text-text-primary">
                    Parche Oficial CONMEBOL (+{formatUYUShort(PATCH_PRICE)} UYU)
                  </span>
                  <input
                    type="checkbox"
                    checked={editCopaPatch}
                    onChange={(e) => setEditCopaPatch(e.target.checked)}
                    className="accent-[#38b6ff] w-4 h-4"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded bg-surface-container text-text-secondary hover:text-text-primary text-[12px] font-bold uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[18px] uppercase font-bold"
                >
                  Guardar Estampado
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
