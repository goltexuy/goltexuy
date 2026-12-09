'use client';

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { trackMetaInitiateCheckout, trackMetaPurchase } from '@/lib/meta-pixel';
import {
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
  URUGUAY_DEPARTMENTS,
  formatUYUShort,
} from '@/lib/catalog';
import {
  PAYMENT_METHODS,
  PaymentMethodId,
  WHATSAPP_FLOW_NOTE,
  WHATSAPP_PHONE,
  buildWhatsAppOrderUrl,
} from '@/lib/commerce';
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
import { identifyZernioUser, trackZernioEvent } from '@/lib/zernio-client';
import {
  CheckoutSuccessView,
  type ConfirmedOrderSnapshot,
} from '@/components/checkout/CheckoutSuccessView';
import { CheckoutEditModal } from '@/components/checkout/CheckoutEditModal';

type CheckoutStep = 1 | 2 | 3 | 4;

const UPSELL_IDS = [
  'short-uruguay-2024',
  'medias-uruguay-2024',
  'gorro-lana-celeste',
] as const;

const subscribeCheckoutStep = (callback: () => void) => {
  window.addEventListener('popstate', callback);
  window.addEventListener('checkout-step-change', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('checkout-step-change', callback);
  };
};

const getCheckoutStepSnapshot = (): CheckoutStep => {
  const param = Number(new URLSearchParams(window.location.search).get('step'));
  return param === 2 || param === 3 ? param : 1;
};

const getServerCheckoutStepSnapshot = (): CheckoutStep => 1;

export function CheckoutView() {
  const {
    products,
    cartItems,
    savedItems,
    shippingMethod,
    department,
    locality,
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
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

  const urlStep = useSyncExternalStore(
    subscribeCheckoutStep,
    getCheckoutStepSnapshot,
    getServerCheckoutStepSnapshot
  );
  const [confirmClearCart, setConfirmClearCart] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Inline customization editor modal state
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [editDorsalEnabled, setEditDorsalEnabled] = useState(true);
  const [editPlayerName, setEditPlayerName] = useState('');
  const [editPlayerNumber, setEditPlayerNumber] = useState('');
  const [editCopaPatch, setEditCopaPatch] = useState(false);

  // Step 2: Shipping & Contact form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [docCi, setDocCi] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [step2Errors, setStep2Errors] = useState<
    Partial<Record<'fullName' | 'docCi' | 'email' | 'phone' | 'address', string>>
  >({});

  const fullNameRef = useRef<HTMLInputElement>(null);
  const docCiRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);

  // Step 3: Payment coordination state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('transferencia');

  // Step 4: Confirmed order snapshot
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSnapshot | null>(null);
  const checkoutTrackedRef = useRef(false);

  const step: CheckoutStep = confirmedOrder ? 4 : urlStep;

  const goToStep = (nextStep: CheckoutStep) => {
    if (typeof window === 'undefined') return;
    const nextUrl = nextStep === 4 ? '/checkout' : `/checkout?step=${nextStep}`;
    window.history.replaceState(null, '', nextUrl);
    window.dispatchEvent(new Event('checkout-step-change'));
  };

  useEffect(() => {
    if (checkoutTrackedRef.current || cartItems.length === 0) return;
    checkoutTrackedRef.current = true;
    trackMetaInitiateCheckout({
      contentIds: cartItems.map((i) => i.productId),
      numItems: totalItemCount,
      valueUyu: grandTotal,
    });
  }, [cartItems, totalItemCount, grandTotal]);

  const cartProductIds = new Set(cartItems.map((item) => item.productId));
  const upsellProducts = products
    .filter((p) => !cartProductIds.has(p.id) && p.image !== '/images/jersey-placeholder.svg')
    .slice(0, 3);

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
    const nextErrors: Partial<
      Record<'fullName' | 'docCi' | 'email' | 'phone' | 'address', string>
    > = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Ingresá tu nombre y apellido completo.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Ingresá un correo electrónico válido.';
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || phoneDigits.length < 8) {
      nextErrors.phone = 'Ingresá un celular o WhatsApp válido (mínimo 8 dígitos).';
    }
    if (shippingMethod !== 'pickup' && !address.trim()) {
      nextErrors.address = 'Ingresá la dirección de entrega o sucursal de retiro.';
    }

    setStep2Errors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const order: Array<
        [keyof typeof nextErrors, React.RefObject<HTMLInputElement | null>]
      > = [
        ['fullName', fullNameRef],
        ['docCi', docCiRef],
        ['email', emailRef],
        ['phone', phoneRef],
        ['address', addressRef],
      ];
      for (const [key, ref] of order) {
        if (nextErrors[key] && ref.current) {
          ref.current.focus();
          break;
        }
      }
      showToast('Revisá los campos marcados antes de continuar');
      return;
    }

    goToStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmOrder = async () => {
    if (isSubmittingOrder) return;
    if (cartItems.length === 0) {
      showToast('Tu carrito está vacío');
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      goToStep(2);
      showToast('Completá tu nombre, email y celular para continuar');
      return;
    }

    const paymentLabel = PAYMENT_METHODS[paymentMethod].label;
    const methodLabel = SHIPPING_METHODS[shippingMethod].label;

    setIsSubmittingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName: fullName,
          buyerEmail: email,
          buyerPhone: phone,
          department: selectedDeptObj.name,
          locality,
          address,
          docCi,
          shippingMethod: methodLabel,
          paymentMethod: paymentLabel,
          notes: orderNotes,
          totalUyu: grandTotal,
          items: cartItems.map((item) => ({
            productId: item.productId,
            name: item.name,
            size: item.size,
            quantity: item.quantity,
            unitPriceUyu: item.unitBasePrice,
            customization: item.customization,
          })),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        order?: { orderCode?: string; totalUyu?: number };
        error?: string;
      } | null;

      if (!res.ok || !data?.order?.orderCode) {
        showToast(
          data?.error ||
            'No pudimos registrar tu pedido en el servidor. Intentá nuevamente en unos segundos.'
        );
        return;
      }

      const authoritativeCode = data.order.orderCode;
      const authoritativeTotal =
        typeof data.order.totalUyu === 'number' ? data.order.totalUyu : grandTotal;

      const itemsSummary = cartItems.map((item) => {
        const parts: string[] = [];
        if (item.customization?.dorsalEnabled) {
          parts.push(`Dorsal: ${item.customization.playerName} #${item.customization.playerNumber}`);
        }
        if (item.customization?.copaPatch) {
          parts.push('Parche');
        }
        const customText = parts.length > 0 ? ` (${parts.join(' + ')})` : '';
        return `${item.quantity}x ${item.name} - Talle ${item.size}${customText}`;
      });

      const whatsappUrl = buildWhatsAppOrderUrl({
        orderCode: authoritativeCode,
        buyerName: fullName,
        departmentName: selectedDeptObj.name,
        locality,
        shippingLabel: methodLabel,
        paymentLabel,
        itemsSummary,
        totalUYU: authoritativeTotal,
      });

      setConfirmedOrder({
        orderCode: authoritativeCode,
        total: authoritativeTotal,
        itemsCount: totalItemCount,
        paymentLabel,
        deptName: selectedDeptObj.name,
        methodLabel,
        buyerName: fullName,
        buyerEmail: email,
        whatsappUrl,
      });

      // Identifica al comprador y registra el evento Lead en el navegador con el mismo eventId que el servidor.
      identifyZernioUser({
        email: email.trim(),
        phone: phone.trim(),
        name: fullName.trim(),
      });
      trackZernioEvent('Lead', {
        eventId: `lead_${authoritativeCode}`,
        value: authoritativeTotal,
        currency: 'UYU',
        orderId: authoritativeCode,
      });
      trackMetaPurchase({
        orderCode: authoritativeCode,
        contentIds: cartItems.map((i) => i.productId),
        numItems: totalItemCount,
        valueUyu: authoritativeTotal,
      });

      goToStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      showToast('Error de conexión al registrar tu pedido. Revisá tu red e intentá de nuevo.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleOneClickMercadoPago = () => {
    if (cartItems.length === 0) {
      showToast('Agregá al menos una camiseta para continuar');
      return;
    }
    setPaymentMethod('mercadopago');
    goToStep(2);
    showToast('Completá tus datos de envío para coordinar por WhatsApp');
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
    <div className="w-full min-h-[100dvh] bg-background">
      {/* Progress Stepper & Hero Header Bar */}
      <section className="w-full bg-pitch-deep py-6 px-5 border-b border-border-subtle/50">
        <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-text-secondary text-xs font-medium"
            >
              <Link href="/" className="hover:text-primary transition-colors">
                Inicio
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/catalogo" className="hover:text-primary transition-colors">
                Tienda Online
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-primary-container">Bolsa de Compras</span>
            </nav>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-primary pt-1">
              <span className="px-2 py-0.5 rounded bg-surface-container border border-border-subtle text-primary-container font-semibold">
                WhatsApp-first · Sin pago adelantado
              </span>
            </p>
            <h1 className="font-display text-[38px] sm:text-[50px] leading-[1.02] text-text-primary tracking-tight uppercase font-bold">
              <span className="ds-hero-line-wrap">
                <span className="ds-hero-line" style={{ '--line-delay': '60ms' } as React.CSSProperties}>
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
                </span>
              </span>
            </h1>
            <p className="text-[15px] text-text-secondary">
              {step === 4
                ? 'Tu pedido ya quedó registrado. Confirmamos stock y fotos reales por WhatsApp para coordinar el envío.'
                : 'Revisá tus camisetas antes de confirmar el despacho a cualquier punto del país.'}
            </p>
          </div>

          {/* Checkout Step Indicators */}
          <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2.5 rounded-xl border border-border-subtle/50">
            {stepsList.map((st, idx) => {
              const isActive = step === st.num;
              const isDone = step > st.num;
              const hasContactInfo = Boolean(
                fullName.trim() && email.trim() && phone.trim(),
              );
              const canClick =
                st.num < 4 &&
                step !== 4 &&
                (st.num === 1 ||
                  (st.num === 2 && cartItems.length > 0) ||
                  (st.num === 3 && cartItems.length > 0 && hasContactInfo));
              return (
                <React.Fragment key={st.num}>
                  <button
                    type="button"
                    disabled={!canClick}
                    onClick={() => canClick && goToStep(st.num)}
                    className={`min-h-10 min-w-10 px-1.5 flex items-center justify-center gap-1.5 transition-colors ${isActive || isDone ? 'text-primary-container' : 'text-text-secondary'
                      } ${canClick ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-display text-[17px] font-bold transition-colors ${isActive
                          ? 'bg-primary-container text-on-primary-container'
                          : isDone
                            ? 'bg-primary-container/25 text-primary-container'
                            : 'bg-surface-container text-text-secondary'
                        }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : st.num}
                    </div>
                    <span className="text-xs font-semibold hidden sm:inline">
                      {st.label}
                    </span>
                  </button>
                  {idx < stepsList.length - 1 && (
                    <span
                      className={`w-5 sm:w-6 h-[2px] ${step > st.num ? 'bg-primary-container/60' : 'bg-surface-container'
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
      <section className={`w-full py-8 sm:py-10 px-4 sm:px-5 ${step === 1 && cartItems.length > 0 ? 'pb-28 lg:pb-10' : ''}`}>
        {step === 4 && confirmedOrder ? (
          <CheckoutSuccessView
            confirmedOrder={confirmedOrder}
            onWhatsAppHandoff={clearCart}
            onEditOrder={() => {
              setConfirmedOrder(null);
              goToStep(1);
            }}
          />
        ) : (
          <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: 65% Cart / Shipping / Payment (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {step === 1 && (
                <>
                  {/* Honest WhatsApp-first Confirmation Banner */}
                  <div className="bg-surface-container-low p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4 border border-border-subtle/40">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-display text-[20px] uppercase text-text-primary tracking-wide font-semibold leading-tight">
                          Confirmación real antes de pagar
                        </p>
                        <p className="text-[13px] text-text-secondary">
                          Primero confirmamos stock y talle por WhatsApp con fotos reales; recién después coordinás el pago.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Free Shipping Target Progress Bar */}
                  <div className="bg-pitch-card p-4 rounded-xl space-y-2 shadow-md border border-border-subtle/40">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="text-text-primary flex items-center gap-1.5">
                        <BadgeCheck className="w-5 h-5 text-gold-edition shrink-0" aria-hidden="true" />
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
                      <span className="text-xs font-semibold text-text-secondary tabular-nums">
                        {freeShippingProgress}% Alcanzado
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-lowest rounded-full overflow-hidden">
                      <div
                        className="h-full w-full origin-left bg-gradient-to-r from-primary-container to-surface-tint rounded-full transition-transform duration-250 ease-out motion-reduce:transition-none"
                        style={{ transform: `scaleX(${Math.max(0, Math.min(1, freeShippingProgress / 100))})` }}
                      />
                    </div>
                  </div>

                  {/* Cart Items List Container */}
                  <div className="bg-pitch-card rounded-xl overflow-hidden shadow-xl border border-border-subtle/40">
                    <div className="bg-surface-container-low px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-[20px] uppercase text-text-primary tracking-wide font-semibold">
                        Artículos en tu Pedido ({totalItemCount})
                      </span>
                      <span className="text-xs font-medium text-text-secondary">
                        Precios en Pesos Uruguayos (UYU)
                      </span>
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="p-10 text-center space-y-4">
                        <ShoppingBag className="w-12 h-12 text-text-secondary/60 mx-auto" aria-hidden="true" />
                        <div>
                          <h2 className="font-display text-[26px] uppercase text-text-primary font-bold">
                            Tu bolsa de compras está vacía
                          </h2>
                          <p className="text-[14px] text-text-secondary mt-1">
                            Explorá nuestros productos de La Celeste, Peñarol, Nacional y reliquias retro.
                          </p>
                        </div>
                        <Link
                          href="/catalogo"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[19px] font-bold transition-colors"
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
                                  className={`absolute top-2 left-2 text-[11px] px-1.5 py-0.5 rounded font-semibold ${badgeBg}`}
                                >
                                  {item.badgeLabel}
                                </span>
                              </Link>

                              <div className="flex-1 flex flex-col justify-between space-y-4">
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <span
                                        className={`text-xs font-semibold block ${item.badgeVariant === 'gold'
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
                                      className="min-w-10 min-h-10 flex items-center justify-center rounded-lg text-text-secondary hover:text-sale-badge hover:bg-surface-container transition-colors"
                                      title="Eliminar artículo"
                                      aria-label={`Eliminar ${item.name}`}
                                    >
                                      <Trash2 className="w-5 h-5" aria-hidden="true" />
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
                                    {item.customization?.copaPatch && (
                                      <span className="px-2 py-1 rounded bg-primary-container/15 text-[11px] font-bold text-primary-container flex items-center gap-1">
                                        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                                        Parche
                                      </span>
                                    )}
                                  </div>

                                  {/* Customization Detail Tag */}
                                  {item.customization?.dorsalEnabled && (
                                    <div className="mt-2.5 bg-surface-container-lowest/80 p-2.5 rounded-lg flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <Paintbrush className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                                        <div className="text-[13px] text-on-surface">
                                          Estampado:{' '}
                                          <span className="font-display text-[19px] text-primary-container tracking-wider font-bold">
                                            {item.customization.playerName} #
                                            {item.customization.playerNumber}
                                          </span>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => openCustomEditor(item)}
                                        className="min-h-10 inline-flex items-center px-1.5 text-xs font-semibold text-primary hover:underline"
                                      >
                                        Editar
                                      </button>
                                    </div>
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
                                        className="w-11 h-11 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-text-primary transition-colors"
                                      >
                                        <Minus className="w-4 h-4" aria-hidden="true" />
                                      </button>
                                      <span className="w-10 text-center font-display text-[20px] font-bold text-text-primary tabular-nums">
                                        {item.quantity}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(item.cartItemId, 1)}
                                        aria-label="Sumar cantidad"
                                        className="w-11 h-11 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-text-primary transition-colors"
                                      >
                                        <Plus className="w-4 h-4" aria-hidden="true" />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => saveForLater(item.cartItemId)}
                                      className="min-h-10 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
                                    >
                                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                                      Guardar para después
                                    </button>
                                  </div>

                                  <div className="text-right">
                                    {lineOriginal && (
                                      <div className="text-[11px] text-text-secondary line-through tabular-nums">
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
                                        : 'Edición especial'}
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
                        className="min-h-10 inline-flex items-center gap-1.5 text-primary text-xs font-semibold hover:underline"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        Seguir Mirando Más Camisetas
                      </Link>
                      {cartItems.length > 0 &&
                        (confirmClearCart ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-text-secondary font-medium">
                              ¿Vaciar carrito?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                clearCart();
                                setConfirmClearCart(false);
                              }}
                              className="min-h-10 px-3.5 py-1.5 rounded bg-sale-badge-strong text-white text-xs font-bold hover:opacity-90 transition-opacity"
                            >
                              Sí, vaciar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearCart(false)}
                              className="min-h-10 px-3.5 py-1.5 rounded bg-surface-container text-text-secondary hover:text-text-primary text-xs font-semibold transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmClearCart(true)}
                            className="min-h-10 inline-flex items-center gap-1.5 text-text-secondary hover:text-sale-badge text-xs font-semibold transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            Vaciar Todo el Carrito
                          </button>
                        ))}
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
                              className="min-h-10 px-3.5 py-2 rounded bg-primary-container/15 hover:bg-primary-container hover:text-pitch-deep text-primary-container text-xs font-semibold transition-colors shrink-0"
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
                          <Truck className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                          Calculá tu Envío para los 19 Departamentos
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-primary-container bg-primary-container/10 px-2.5 py-1 rounded">
                        Logística Certificada DAC &amp; Mirtrans
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="checkout-calc-department"
                          className="block text-xs font-semibold text-text-secondary mb-1"
                        >
                          Departamento
                        </label>
                        <select
                          id="checkout-calc-department"
                          name="calcDepartment"
                          value={department}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            setDepartment(nextId);
                            const found = URUGUAY_DEPARTMENTS.find((d) => d.id === nextId);
                            if (found) setLocality(found.defaultLocality);
                            if (nextId !== 'montevideo' && shippingMethod === 'pickup') {
                              setShippingMethod('dac');
                              showToast('Pick-Up en Montevideo aplica solo en Montevideo; seleccionamos envío DAC');
                            }
                          }}
                          className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[13px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                        >
                          {URUGUAY_DEPARTMENTS.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-calc-locality"
                          className="block text-xs font-semibold text-text-secondary mb-1"
                        >
                          Localidad o Barrio
                        </label>
                        <input
                          id="checkout-calc-locality"
                          name="calcLocality"
                          type="text"
                          autoComplete="address-level2"
                          value={locality}
                          onChange={(e) => setLocality(e.target.value)}
                          placeholder="Ingresá tu barrio o código postal…"
                          className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[13px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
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
                        const pickupDisabled = mId === 'pickup' && department !== 'montevideo';
                        return (
                          <label
                            key={mId}
                            className={`flex items-center justify-between p-4 rounded-lg transition-colors border ${
                              pickupDisabled
                                ? 'bg-surface-container-low/50 border-transparent opacity-50 cursor-not-allowed'
                                : active
                                  ? 'bg-surface-container border-primary-container/60 cursor-pointer'
                                  : 'bg-surface-container-low hover:bg-surface-container border-transparent cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="shipping-method"
                                disabled={pickupDisabled}
                                checked={active}
                                onChange={() => {
                                  if (!pickupDisabled) setShippingMethod(mId);
                                }}
                                className="accent-primary-container w-4 h-4 cursor-pointer disabled:cursor-not-allowed"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display text-[19px] text-text-primary uppercase font-semibold">
                                    {method.label}
                                  </span>
                                  {method.badge && (
                                    <span
                                      className={`px-2 py-0.5 text-[11px] font-semibold rounded ${mId === 'pickup'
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
                        <span className="text-xs font-semibold text-primary-container block">
                          Accesorios y complementos
                        </span>
                        <h3 className="font-display text-[22px] uppercase text-text-primary font-semibold">
                          Completá tu pedido antes de confirmar
                        </h3>
                      </div>
                      <span className="text-xs text-text-secondary font-medium">
                        Agregado en 1 clic
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {upsellProducts.map((u) => (
                        <div
                          key={u.id}
                          className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between space-y-3 hover:bg-surface-container transition-colors"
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
                              <span className="absolute top-1.5 right-1.5 bg-surface-container text-[10px] font-semibold text-text-secondary px-1.5 py-0.5 rounded">
                                {u.badge.text}
                              </span>
                            )}
                          </Link>
                          <div>
                            <p className="text-[11px] font-medium text-text-secondary">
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
                            className="w-full min-h-10 bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary font-display text-[17px] uppercase font-bold py-2 rounded transition-colors flex items-center justify-center gap-1"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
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
                  noValidate
                  className="bg-pitch-card p-6 sm:p-8 rounded-xl shadow-xl border border-border-subtle/50 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/50 pb-4">
                    <div>
                      <span className="text-xs font-semibold text-primary-container block">
                        Paso 2 de 4 • Despacho Nacional
                      </span>
                      <h2 className="font-display text-[28px] uppercase text-text-primary font-bold">
                        ¿A dónde enviamos tu pedido?
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="min-h-10 text-xs font-semibold text-text-secondary hover:text-primary-container flex items-center gap-1 shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Volver al Carrito
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="checkout-full-name"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Nombre y Apellido Completo *
                      </label>
                      <input
                        ref={fullNameRef}
                        id="checkout-full-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (step2Errors.fullName) {
                            setStep2Errors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(step2Errors.fullName)}
                        aria-describedby={step2Errors.fullName ? 'checkout-full-name-error' : undefined}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                      />
                      {step2Errors.fullName && (
                        <p id="checkout-full-name-error" role="alert" className="text-xs text-sale-badge mt-1 font-medium">
                          {step2Errors.fullName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-doc-ci"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Cédula de Identidad (opcional, solo si pedís factura/DAC)
                      </label>
                      <input
                        ref={docCiRef}
                        id="checkout-doc-ci"
                        name="docCi"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        spellCheck={false}
                        value={docCi}
                        onChange={(e) => {
                          setDocCi(e.target.value);
                          if (step2Errors.docCi) {
                            setStep2Errors((prev) => ({ ...prev, docCi: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(step2Errors.docCi)}
                        aria-describedby={step2Errors.docCi ? 'checkout-doc-ci-error' : undefined}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container font-mono"
                      />
                      {step2Errors.docCi && (
                        <p id="checkout-doc-ci-error" role="alert" className="text-xs text-sale-badge mt-1 font-medium">
                          {step2Errors.docCi}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Correo Electrónico *
                      </label>
                      <input
                        ref={emailRef}
                        id="checkout-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        spellCheck={false}
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (step2Errors.email) {
                            setStep2Errors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(step2Errors.email)}
                        aria-describedby={step2Errors.email ? 'checkout-email-error' : undefined}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                      />
                      {step2Errors.email && (
                        <p id="checkout-email-error" role="alert" className="text-xs text-sale-badge mt-1 font-medium">
                          {step2Errors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Celular / WhatsApp de Contacto *
                      </label>
                      <input
                        ref={phoneRef}
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        spellCheck={false}
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (step2Errors.phone) {
                            setStep2Errors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(step2Errors.phone)}
                        aria-describedby={step2Errors.phone ? 'checkout-phone-error' : undefined}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container font-mono"
                      />
                      {step2Errors.phone && (
                        <p id="checkout-phone-error" role="alert" className="text-xs text-sale-badge mt-1 font-medium">
                          {step2Errors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-department"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Departamento
                      </label>
                      <select
                        id="checkout-department"
                        name="department"
                        autoComplete="address-level1"
                        value={department}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setDepartment(nextId);
                          if (nextId !== 'montevideo' && shippingMethod === 'pickup') {
                            setShippingMethod('dac');
                            showToast('Pick-Up en Montevideo aplica solo en Montevideo; seleccionamos envío DAC');
                          }
                        }}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                      >
                        {URUGUAY_DEPARTMENTS.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-locality"
                        className="block text-xs font-semibold text-text-secondary mb-1"
                      >
                        Localidad / Barrio
                      </label>
                      <input
                        id="checkout-locality"
                        name="locality"
                        type="text"
                        autoComplete="address-level2"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-text-secondary mb-1"
                    >
                      {shippingMethod === 'pickup'
                        ? 'Referencia para retiro en Montevideo (opcional)'
                        : 'Dirección de Entrega o Sucursal de Retiro *'}
                    </label>
                    <input
                      ref={addressRef}
                      id="checkout-address"
                      name="address"
                      type="text"
                      autoComplete="street-address"
                      required={shippingMethod !== 'pickup'}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (step2Errors.address) {
                          setStep2Errors((prev) => ({ ...prev, address: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(step2Errors.address)}
                      aria-describedby={step2Errors.address ? 'checkout-address-error' : undefined}
                      className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                    />
                    {step2Errors.address && (
                      <p id="checkout-address-error" role="alert" className="text-xs text-sale-badge mt-1 font-medium">
                        {step2Errors.address}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-order-notes"
                      className="block text-xs font-semibold text-text-secondary mb-1"
                    >
                      Aclaraciones para el repartidor (opcional)
                    </label>
                    <textarea
                      id="checkout-order-notes"
                      name="orderNotes"
                      autoComplete="off"
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Ej: Dejar en portería, timbre 402, horario de preferencia…"
                      className="w-full min-h-11 bg-surface-container-low text-text-primary text-base sm:text-[14px] px-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                    />
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="w-full sm:w-auto min-h-12 px-5 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[18px] uppercase font-bold transition-colors text-center"
                    >
                      Volver al Carrito
                    </button>
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-12 px-7 py-3 rounded-lg bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[20px] font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-primary-container/20"
                    >
                      <span>Continuar al Pago</span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                /* STEP 3: PAYMENT SELECTION */
                <div className="bg-pitch-card p-6 sm:p-8 rounded-xl shadow-xl border border-border-subtle/50 space-y-6">
                  <div className="flex items-center justify-between border-b border-border-subtle/50 pb-4">
                    <div>
                      <span className="text-xs font-semibold text-primary-container block">
                        Paso 3 de 4 • Coordinación de Pago
                      </span>
                      <h2 className="font-display text-[28px] uppercase text-text-primary font-bold">
                        Elegí tu Medio de Pago Preferido
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="min-h-10 text-xs font-semibold text-text-secondary hover:text-primary-container flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Editar Envío
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-primary-container/10 border border-primary-container/30 flex items-start gap-3">
                    <MessageCircle className="w-5 h-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-[13px] text-text-primary leading-relaxed text-pretty">
                      {WHATSAPP_FLOW_NOTE}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {(['transferencia', 'mercadopago', 'efectivo'] as PaymentMethodId[]).map(
                      (methodId) => {
                        const method = PAYMENT_METHODS[methodId];
                        const isSelected = paymentMethod === methodId;
                        const Icon =
                          methodId === 'transferencia'
                            ? CreditCard
                            : methodId === 'mercadopago'
                              ? Zap
                              : ShieldCheck;

                        return (
                          <label
                            key={methodId}
                            className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-surface-container border-primary-container'
                                : 'bg-surface-container-low border-border-subtle/50 hover:bg-surface-container'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <input
                                  type="radio"
                                  name="payment-method"
                                  checked={isSelected}
                                  onChange={() => setPaymentMethod(methodId)}
                                  className="accent-primary-container w-4 h-4"
                                />
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-display text-[20px] uppercase text-text-primary font-bold">
                                      {method.label}
                                    </span>
                                    {method.badge && (
                                      <span className="px-2 py-0.5 rounded bg-primary-container/20 text-primary-container text-[11px] font-semibold">
                                        {method.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[13px] text-text-secondary">
                                    {method.description}
                                  </p>
                                  {methodId === 'efectivo' && department !== 'montevideo' && (
                                    <p className="text-[12px] text-gold-edition mt-1 font-medium">
                                      Para Interior ({selectedDeptObj.name}), el pago en efectivo se coordina previamente según la modalidad de entrega.
                                    </p>
                                  )}
                                </div>
                              </div>
                              <Icon className="w-6 h-6 text-primary-container shrink-0" aria-hidden="true" />
                            </div>
                          </label>
                        );
                      }
                    )}
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="w-full sm:w-auto min-h-12 px-5 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[18px] uppercase font-bold transition-colors text-center"
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmOrder}
                      disabled={isSubmittingOrder}
                      className="w-full sm:w-auto min-h-12 px-6 sm:px-8 py-3.5 rounded-lg bg-primary-container hover:bg-surface-tint disabled:opacity-60 disabled:cursor-not-allowed text-pitch-deep font-display text-[19px] sm:text-[22px] font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-primary-container/25"
                    >
                      <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>
                        {isSubmittingOrder
                          ? 'Confirmando pedido...'
                          : `Confirmar Pedido (${formatUYUShort(grandTotal)} UYU)`}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: 35% Sticky Order Summary & Direct Actions (4 Cols) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto no-scrollbar space-y-4">
              <div className="bg-surface-container-low rounded-xl p-6 space-y-5 relative overflow-hidden border border-border-subtle/50">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary-container to-gold-edition" />

                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[24px] uppercase text-text-primary tracking-wide font-bold">
                    RESUMEN DE TU PEDIDO
                  </h2>
                  <Receipt className="w-6 h-6 text-primary-container" aria-hidden="true" />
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
                        Estampado y parches
                        <HelpCircle className="w-3.5 h-3.5 text-text-secondary" aria-hidden="true" />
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
                </div>

                {/* Total Calculation Display */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="font-display text-[20px] uppercase text-text-primary font-bold block">
                        TOTAL A PAGAR
                      </span>
                      <span className="text-[11px] text-text-secondary">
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

                  {/* WhatsApp & Payment Coordination Highlight */}
                  <div className="bg-surface-container-lowest p-3 rounded-lg flex items-start gap-3">
                    <MessageCircle className="w-5 h-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-[12px] text-on-surface leading-snug">
                      Confirmamos <strong className="text-primary-container">stock y talle por WhatsApp</strong> antes de coordinar el pago (Transferencia bancaria, Mercado Pago o Efectivo). También consultás promociones vigentes por ese medio.
                    </p>
                  </div>
                </div>

                {/* Primary CTAs */}
                {step === 1 && (
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      disabled={cartItems.length === 0}
                      onClick={() => {
                        goToStep(2);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full bg-primary-container hover:bg-primary disabled:opacity-40 text-pitch-deep font-display text-[22px] font-bold py-3.5 rounded shadow-lg shadow-primary-container/20 hover:shadow-primary-container/40 transition-colors flex items-center justify-center gap-2 group"
                    >
                      <span>INICIAR CHECKOUT SEGURO</span>
                      <ArrowRight
                        className="w-5 h-5 hover-fine:group-hover:translate-x-1 transition-transform motion-reduce:transition-none motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      disabled={cartItems.length === 0}
                      onClick={handleOneClickMercadoPago}
                      className="w-full bg-mercado-pago-surface hover:bg-mercado-pago/25 disabled:opacity-40 text-text-primary font-display text-[19px] uppercase font-semibold py-2.5 rounded transition-colors flex items-center justify-center gap-2"
                    >
                      <Zap className="w-5 h-5 text-mercado-pago" aria-hidden="true" />
                      Coordinar con Mercado Pago por WhatsApp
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
                    <Lock className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <p>
                      <strong className="text-text-primary">Pago Coordinado:</strong> Transferencia bancaria, Mercado Pago o Efectivo tras confirmar stock.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <p>
                      <strong className="text-text-primary">19 Departamentos:</strong> Montevideo (cadetería/retiro) e Interior por DAC, Mirtrans o Correo Uruguayo con seguimiento.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RefreshCw className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <p>
                      <strong className="text-text-primary">30 Días de Cambio:</strong> Gestión rápida de talle garantizada en Montevideo e interior.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 text-gold-edition shrink-0" aria-hidden="true" />
                    <p>
                      ¿Dudas con el talle?{' '}
                      <a
                        href={`https://wa.me/${WHATSAPP_PHONE}`}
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
                <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5 text-text-secondary">
                  {['Transferencia', 'Mercado Pago', 'Efectivo', 'DAC', 'Mirtrans', 'Correo Uy'].map((pm) => (
                    <span
                      key={pm}
                      className="px-2 py-0.5 rounded bg-surface-container text-[11px] font-semibold"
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
                  <Headphones className="w-5 h-5 text-primary-container shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-text-primary font-semibold">
                      ¿Tenés un pedido corporativo o para tu equipo?
                    </p>
                    <p className="text-text-secondary text-xs">
                      Descuentos por compras de más de 11 conjuntos.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-secondary shrink-0" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </section>

      {/* Mobile / Tablet Sticky Step 1 CTA Bar */}
      {step === 1 && cartItems.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-t border-border-subtle/60 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-2xl">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold text-text-secondary truncate">
              Total ({totalItemCount} {totalItemCount === 1 ? 'prenda' : 'prendas'})
            </span>
            <span className="font-display text-[22px] font-extrabold text-primary-container leading-none tabular-nums">
              {formatUYUShort(grandTotal)} UYU
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              goToStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-11 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-pitch-deep font-display text-[18px] font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Edit Customization Modal */}
      <CheckoutEditModal
        editingItem={editingItem}
        editDorsalEnabled={editDorsalEnabled}
        setEditDorsalEnabled={setEditDorsalEnabled}
        editPlayerName={editPlayerName}
        setEditPlayerName={setEditPlayerName}
        editPlayerNumber={editPlayerNumber}
        setEditPlayerNumber={setEditPlayerNumber}
        editCopaPatch={editCopaPatch}
        setEditCopaPatch={setEditCopaPatch}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveCustomEditor}
      />
    </div>
  );
}
