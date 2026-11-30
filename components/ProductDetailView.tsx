'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronRight,
  BadgeCheck,
  ZoomIn,
  Heart,
  Hand,
  ShieldCheck,
  RefreshCw,
  Store,
  Star,
  CreditCard,
  Ruler,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  Zap,
  Truck,
  Rocket,
  ChevronDown,
  X,
  Info,
  ArrowRight,
} from 'lucide-react';
import {
  Product,
  PRODUCTS,
  PLAYER_PRESETS,
  PRODUCT_REVIEWS,
  JerseySize,
  ReviewItem,
  formatUYU,
  getInstallmentUYU,
} from '@/lib/catalog';
import { useStore, DORSAL_PRICE, PATCH_PRICE } from '@/context/StoreContext';
import { JerseyImage } from './JerseyImage';

const RELATED_IDS = [
  'short-uruguay-2024',
  'medias-oficiales-auf-2024',
  'uruguay-alternativa-2024',
  'campera-salida-auf-2024',
];

export function ProductDetailView({ product }: { product: Product }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { favorites, toggleFavorite, addToCart, recordRecentlyViewed, showToast } = useStore();

  const urlName = searchParams.get('name');
  const urlNumber = searchParams.get('number');

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ url: product.image, label: 'Frente', caption: product.shortName }];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<'Match Pro' | 'Fan Edition'>(
    product.edition === 'Fan Edition' ? 'Fan Edition' : 'Match Pro'
  );
  const [selectedSize, setSelectedSize] = useState<JerseySize>(product.defaultSize);
  const [dorsalEnabled, setDorsalEnabled] = useState(Boolean(urlName || product.playerPreset));
  const [customName, setCustomName] = useState(
    urlName?.toUpperCase() || product.playerPreset?.name || 'VALVERDE'
  );
  const [customNumber, setCustomNumber] = useState(
    urlNumber || product.playerPreset?.number || '15'
  );
  const [copaPatch, setCopaPatch] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [shippingInput, setShippingInput] = useState('');
  const [shippingComputedDept, setShippingComputedDept] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<'tech' | 'care' | 'policy' | null>('tech');
  const [sizeModalOpen, setSizeModalOpen] = useState(false);

  const [reviews, setReviews] = useState<ReviewItem[]>(PRODUCT_REVIEWS);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newRevName, setNewRevName] = useState('');
  const [newRevCity, setNewRevCity] = useState('Montevideo, UY');
  const [newRevTitle, setNewRevTitle] = useState('');
  const [newRevComment, setNewRevComment] = useState('');

  const [prevProductId, setPrevProductId] = useState(product.id);
  if (product.id !== prevProductId) {
    setPrevProductId(product.id);
    setActiveImageIdx(0);
    setSelectedSize(product.defaultSize);
    setSelectedVersion(product.edition === 'Fan Edition' ? 'Fan Edition' : 'Match Pro');
  }

  useEffect(() => {
    const t = window.setTimeout(() => recordRecentlyViewed(product.id), 0);
    return () => window.clearTimeout(t);
  }, [product.id, recordRecentlyViewed]);

  const isFav = favorites.includes(product.id);
  const proPrice = product.priceUYU;
  const fanPrice = product.fanPriceUYU ?? Math.max(1990, product.priceUYU - 600);
  const baseUnitPrice =
    product.supportsCustomization && product.fanPriceUYU
      ? selectedVersion === 'Match Pro'
        ? proPrice
        : fanPrice
      : product.priceUYU;

  const dorsalExtra = dorsalEnabled ? DORSAL_PRICE : 0;
  const patchExtra = copaPatch ? PATCH_PRICE : 0;
  const totalPrice = (baseUnitPrice + dorsalExtra + patchExtra) * quantity;
  const savings = product.originalPriceUYU
    ? Math.max(0, product.originalPriceUYU - baseUnitPrice)
    : 500;

  const relatedProducts = PRODUCTS.filter((p) => RELATED_IDS.includes(p.id));

  const handleAddToCart = (goToCheckout = false) => {
    addToCart({
      productId: product.id,
      size: selectedSize,
      version: product.edition === 'Retro Histórica' ? 'Retro Histórica' : selectedVersion,
      unitBasePrice: baseUnitPrice,
      customization:
        dorsalEnabled || copaPatch
          ? {
              dorsalEnabled,
              playerName: customName.trim().toUpperCase() || 'VALVERDE',
              playerNumber: customNumber.trim() || '15',
              copaPatch,
            }
          : undefined,
      quantity,
      openDrawer: !goToCheckout,
    });

    if (goToCheckout) {
      router.push('/checkout');
    }
  };

  const handleShippingCalc = (e: React.FormEvent) => {
    e.preventDefault();
    const val = shippingInput.trim();
    if (!val) return;
    setShippingComputedDept(val.toUpperCase());
    showToast(`Envío DAC disponible a ${val.toUpperCase()} en 24-48 hs`);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevName.trim() || !newRevComment.trim()) return;
    setReviews((prev) => [
      {
        id: `user-rev-${Date.now()}`,
        author: newRevName.trim(),
        location: newRevCity.trim() || 'Uruguay',
        rating: 5,
        dateLabel: 'Recién publicada',
        title: `"${newRevTitle.trim() || 'Excelente camiseta'}"`,
        comment: newRevComment.trim(),
      },
      ...prev,
    ]);
    setReviewModalOpen(false);
    setNewRevName('');
    setNewRevTitle('');
    setNewRevComment('');
    showToast('¡Gracias por tu reseña!');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Breadcrumb & Stock Indicator Bar */}
      <section className="w-full bg-pitch-deep/60 px-5 py-3">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 text-[12px] font-semibold">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-text-muted flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/catalogo" className="hover:text-primary transition-colors">
              Catálogo
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/catalogo?comp=${product.competition}`}
              className="hover:text-primary transition-colors"
            >
              {product.club}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-text-primary font-bold">{product.shortName}</span>
          </nav>

          <div className="flex items-center gap-2 text-primary-container bg-surface-container-low px-3 py-1 rounded">
            <BadgeCheck className="w-4 h-4 shrink-0" />
            <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
              Stock inmediato en depósito Pocitos, MVD
            </span>
          </div>
        </div>
      </section>

      {/* Main Product Detail Split */}
      <section className="max-w-[1360px] mx-auto w-full px-5 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT COLUMN: Product Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-surface-container-lowest flex items-center justify-center group">
              {/* Visual Badges */}
              <div className="absolute top-4 left-4 z-20 flex flex-col items-start gap-1.5 pointer-events-none">
                <span className="bg-primary-container text-on-primary-container text-[11px] font-extrabold px-2.5 py-1 rounded tracking-wider uppercase shadow-md flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  {product.badge?.text ?? 'OFICIAL LICENCIADO'}
                </span>
                <span className="bg-surface-container-highest/95 text-text-primary text-[11px] font-bold px-2.5 py-1 rounded uppercase tracking-wider">
                  TEMPORADA 2024 / 2025
                </span>
                {product.secondaryBadge && (
                  <span className="bg-sale-badge text-text-primary text-[11px] font-bold px-2.5 py-1 rounded uppercase tracking-wider shadow-sm">
                    {product.secondaryBadge}
                  </span>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  title={isZoomed ? 'Alejar imagen' : 'Ampliar imagen de tela'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                    isZoomed
                      ? 'bg-primary-container text-pitch-deep'
                      : 'bg-pitch-card/90 text-text-primary hover:text-primary-container hover:bg-surface-container-high'
                  }`}
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  title="Guardar en favoritos"
                  className={`w-10 h-10 rounded-full bg-pitch-card/90 hover:bg-surface-container-high transition-all flex items-center justify-center shadow-lg ${
                    isFav ? 'text-sale-badge' : 'text-text-primary hover:text-sale-badge'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-sale-badge' : ''}`} />
                </button>
              </div>

              {/* Main Stage Image */}
              <div
                onClick={() => setIsZoomed((z) => !z)}
                className="relative w-full h-full flex items-center justify-center p-6 overflow-hidden cursor-zoom-in"
              >
                <JerseyImage
                  src={gallery[activeImageIdx]?.url ?? product.image}
                  alt={gallery[activeImageIdx]?.caption ?? product.name}
                  fallbackTitle={product.shortName}
                  className={`w-full h-full object-contain drop-shadow-[0_20px_35px_rgba(56,182,255,0.18)] transition-transform duration-500 ease-out ${
                    isZoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-105'
                  }`}
                />
              </div>

              {/* Micro-hint */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-pitch-deep/85 backdrop-blur-md px-4 py-1.5 rounded-full text-text-secondary text-[11px] font-semibold flex items-center gap-1.5 shadow-sm whitespace-nowrap">
                <Hand className="w-4 h-4 text-primary" />
                <span>
                  {isZoomed
                    ? 'Clic para restaurar vista completa'
                    : 'Clic o zoom para inspeccionar tejido microperforado'}
                </span>
              </div>
            </div>

            {/* Thumbnails Strip */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-5 gap-2.5">
                {gallery.map((item, idx) => {
                  const active = activeImageIdx === idx;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveImageIdx(idx);
                        setIsZoomed(false);
                      }}
                      className={`group relative aspect-square rounded-lg bg-surface-container-low overflow-hidden p-2 transition-all ${
                        active
                          ? 'ring-2 ring-primary-container opacity-100'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <JerseyImage
                        src={item.url}
                        alt={item.caption}
                        fallbackTitle={item.label}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                      />
                      <span
                        className={`absolute bottom-1 inset-x-1 text-center text-[9px] font-bold uppercase bg-pitch-deep/85 py-0.5 rounded truncate ${
                          active ? 'text-primary' : 'text-text-secondary'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Trust Badges Grid Under Gallery */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
                <ShieldCheck className="w-7 h-7 text-primary-container shrink-0" />
                <div>
                  <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                    100% Auténtico
                  </p>
                  <p className="text-[12px] text-text-secondary">Con hologramas oficiales</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
                <RefreshCw className="w-7 h-7 text-primary-container shrink-0" />
                <div>
                  <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                    Cambio Seguro
                  </p>
                  <p className="text-[12px] text-text-secondary">30 días de cambio de talle</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
                <Store className="w-7 h-7 text-primary-container shrink-0" />
                <div>
                  <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                    Retiro Inmediato
                  </p>
                  <p className="text-[12px] text-text-secondary">Pick-up en Montevideo hoy</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Purchase & Customization Engine */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Header & Identity */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] uppercase tracking-wider text-primary font-bold">
                  {product.leagueLabel}
                </span>
                <span className="font-mono text-[12px] text-text-muted">SKU: {product.sku}</span>
              </div>
              <h1 className="font-display text-[38px] sm:text-[46px] font-bold uppercase text-text-primary leading-[1.0] tracking-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex text-gold-edition">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-gold-edition" />
                  ))}
                </div>
                <a
                  href="#opiniones-seccion"
                  className="text-[12px] font-semibold text-text-secondary hover:text-primary transition-colors underline"
                >
                  {product.rating.toFixed(1)} ({reviews.length + product.reviewCount - 3} opiniones
                  de hinchas en Uruguay)
                </a>
              </div>
            </div>

            {/* Pricing & Installments Box */}
            <div className="p-5 rounded-xl bg-pitch-card space-y-3 shadow-md">
              <div className="flex items-baseline gap-4 flex-wrap">
                <span className="font-display text-[38px] text-primary-container font-extrabold tracking-tight tabular-nums leading-none">
                  {formatUYU(totalPrice)}
                </span>
                {product.originalPriceUYU && (
                  <span className="font-display text-[22px] text-text-muted line-through tabular-nums">
                    {formatUYU(product.originalPriceUYU * quantity)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="px-2 py-0.5 rounded bg-sale-badge/20 text-sale-badge text-[11px] font-bold uppercase tabular-nums">
                    Ahorrás $ {savings.toLocaleString('es-UY')}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-2.5 text-text-secondary text-[13px] bg-surface-container-lowest/60 p-3 rounded-lg">
                <CreditCard className="w-5 h-5 text-primary-container shrink-0 mt-0.5" />
                <div>
                  <p className="text-text-primary font-medium tabular-nums">
                    Hasta{' '}
                    <span className="text-primary font-bold">
                      3 cuotas sin recargo de $ {getInstallmentUYU(totalPrice).toLocaleString('es-UY')}
                    </span>
                  </p>
                  <p className="text-text-muted text-[12px]">
                    Con OCA, VISA, Mastercard, Cabal o cuotas vía Mercado Pago.
                  </p>
                </div>
              </div>
            </div>

            {/* Order Configuration Form */}
            <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
              {/* 1. Version Selection */}
              {product.fanPriceUYU && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-text-primary">
                      1. Selección de Versión
                    </span>
                    <span className="text-primary text-[11px] font-semibold">
                      Elegí tu calce preferido
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedVersion('Match Pro')}
                      className={`p-3 rounded-lg text-left transition-all ${
                        selectedVersion === 'Match Pro'
                          ? 'ring-1 ring-border-active bg-pitch-card-hover opacity-100'
                          : 'bg-surface-container opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                          Match Pro
                        </span>
                        <span className="text-[12px] font-bold text-primary-container tabular-nums">
                          {formatUYU(proPrice)}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-secondary leading-snug">
                        Corte Jugador • Ajuste atlético slim con tejido Ultraweave
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedVersion('Fan Edition')}
                      className={`p-3 rounded-lg text-left transition-all ${
                        selectedVersion === 'Fan Edition'
                          ? 'ring-1 ring-border-active bg-pitch-card-hover opacity-100'
                          : 'bg-surface-container opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                          Fan Edition
                        </span>
                        <span className="text-[12px] font-bold text-primary-container tabular-nums">
                          {formatUYU(fanPrice)}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-secondary leading-snug">
                        Corte Hincha • Calce clásico estándar holgado
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* 2. Size Selector */}
              <div className="space-y-2" id="guia-talles">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-text-primary">
                      2. Talle Uruguayo
                    </span>
                    <span className="text-[12px] text-primary font-bold">
                      ({selectedSize} seleccionado)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSizeModalOpen(true)}
                    className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Guía de medidas (cm)</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {(['S', 'M', 'L', 'XL', 'XXL'] as JerseySize[]).map((sz) => {
                    const available = product.sizes.includes(sz);
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={!available}
                        onClick={() => setSelectedSize(sz)}
                        className={`py-3 rounded font-display text-[19px] uppercase transition-all relative overflow-hidden ${
                          active
                            ? 'bg-primary-container text-on-primary-container font-bold shadow-md ring-1 ring-primary-container'
                            : available
                              ? 'bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold'
                              : 'bg-surface-container/40 text-text-muted/40 cursor-not-allowed'
                        }`}
                      >
                        <span>{sz}</span>
                        {sz === 'XXL' && available && (
                          <span className="absolute bottom-0.5 text-[8px] font-sans text-sale-badge font-bold uppercase inset-x-0 text-center">
                            Últimas
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 text-sale-badge text-[13px] pt-1">
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>
                    ¡Atención! Quedan{' '}
                    <strong>{product.stockRemaining ?? 4} unidades</strong> disponibles en talle{' '}
                    {selectedSize} para envío inmediato.
                  </span>
                </div>
              </div>

              {/* 3. Customization Engine */}
              {product.supportsCustomization && (
                <div className="p-4 rounded-xl bg-pitch-card space-y-4 shadow-md">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="toggle-custom-dorsal"
                      className="flex items-center gap-2 cursor-pointer select-none"
                    >
                      <input
                        id="toggle-custom-dorsal"
                        type="checkbox"
                        checked={dorsalEnabled}
                        onChange={(e) => setDorsalEnabled(e.target.checked)}
                        className="w-4 h-4 rounded accent-primary-container cursor-pointer"
                      />
                      <span className="text-[12px] uppercase tracking-wider text-text-primary font-bold">
                        Estampado Oficial de Dorsal
                      </span>
                    </label>
                    <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary text-[11px] font-bold tabular-nums">
                      + $ {DORSAL_PRICE} UYU
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    <p className="text-[13px] text-text-secondary">
                      Elegí una figura histórica o personalizá con tu propio nombre y número:
                    </p>

                    {/* Quick Player Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {PLAYER_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setCustomName(preset.name);
                            setCustomNumber(preset.number);
                            setDorsalEnabled(true);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                            dorsalEnabled &&
                            customName === preset.name &&
                            customNumber === preset.number
                              ? 'bg-primary-container text-pitch-deep'
                              : 'bg-surface-container-low hover:bg-surface-container-high text-text-primary'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {/* Custom Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <div className="sm:col-span-2 space-y-1">
                        <label
                          htmlFor="pdp-custom-name"
                          className="text-[11px] font-bold text-text-secondary uppercase block"
                        >
                          Nombre en espalda (Máx 12 letras)
                        </label>
                        <input
                          id="pdp-custom-name"
                          type="text"
                          maxLength={12}
                          value={customName}
                          onChange={(e) => {
                            setCustomName(e.target.value.toUpperCase());
                            if (!dorsalEnabled) setDorsalEnabled(true);
                          }}
                          placeholder="EJ: FORLÁN"
                          className="w-full bg-surface-container-lowest text-text-primary font-display text-[19px] uppercase px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="pdp-custom-number"
                          className="text-[11px] font-bold text-text-secondary uppercase block"
                        >
                          Dorsal (0-99)
                        </label>
                        <input
                          id="pdp-custom-number"
                          type="number"
                          min={0}
                          max={99}
                          value={customNumber}
                          onChange={(e) => {
                            setCustomNumber(e.target.value.slice(0, 2));
                            if (!dorsalEnabled) setDorsalEnabled(true);
                          }}
                          placeholder="10"
                          className="w-full bg-surface-container-lowest text-text-primary font-display text-[19px] text-center px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container tabular-nums"
                        />
                      </div>
                    </div>

                    {/* Live Preview */}
                    <div className="p-3 rounded-lg bg-surface-container-lowest flex items-center justify-between">
                      <span className="text-[11px] font-bold text-text-muted">
                        Vista previa de dorsal tipografía oficial:
                      </span>
                      <div className="flex items-center gap-2 bg-pitch-card px-3 py-1 rounded">
                        <span className="font-display text-[18px] text-primary uppercase font-bold tracking-widest">
                          {dorsalEnabled ? customName || 'TU NOMBRE' : 'SIN ESTAMPADO'}
                        </span>
                        {dorsalEnabled && (
                          <span className="font-display text-[26px] text-primary font-extrabold tabular-nums">
                            {customNumber || '10'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tournament Patch Option */}
                  <div className="flex items-center justify-between pt-3 border-t border-surface-container">
                    <label
                      htmlFor="toggle-copa-patch"
                      className="flex items-center gap-2 cursor-pointer select-none text-[12px] font-semibold text-text-primary"
                    >
                      <input
                        id="toggle-copa-patch"
                        type="checkbox"
                        checked={copaPatch}
                        onChange={(e) => setCopaPatch(e.target.checked)}
                        className="w-4 h-4 rounded accent-primary-container cursor-pointer"
                      />
                      <span>Parche Oficial Manga Conmebol Copa América 2024</span>
                    </label>
                    <span className="text-primary text-[11px] font-bold shrink-0 tabular-nums">
                      + $ {PATCH_PRICE} UYU
                    </span>
                  </div>
                </div>
              )}

              {/* 4. Quantity & Action Buttons */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-surface-container rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Disminuir cantidad"
                      className="w-10 h-11 flex items-center justify-center text-text-primary hover:text-primary transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-display text-[20px] font-bold text-text-primary tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      aria-label="Aumentar cantidad"
                      className="w-10 h-11 flex items-center justify-center text-text-primary hover:text-primary transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToCart(false)}
                    className="flex-1 bg-primary-container hover:bg-primary-fixed text-on-primary-container py-3 px-4 rounded-lg font-display text-[20px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all font-extrabold tabular-nums"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>AGREGAR AL CARRITO • {formatUYU(totalPrice)}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  className="w-full bg-surface-container hover:bg-surface-container-high text-primary py-3 px-4 rounded-lg font-display text-[19px] uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Zap className="w-5 h-5" />
                  <span>COMPRAR AHORA CON MERCADO PAGO</span>
                </button>
              </div>
            </form>

            {/* Shipping Calculator */}
            <div className="p-4 rounded-xl bg-pitch-card space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-text-primary font-display text-[20px] uppercase font-semibold">
                <Truck className="w-5 h-5 text-primary-container" />
                <span>Calculador de Envíos en Uruguay</span>
              </div>
              <form onSubmit={handleShippingCalc} className="flex gap-2">
                <input
                  type="text"
                  value={shippingInput}
                  onChange={(e) => setShippingInput(e.target.value)}
                  placeholder="Ingresá tu departamento o ciudad (ej. Salto, Maldonado...)"
                  className="flex-1 bg-surface-container-lowest text-text-primary placeholder:text-text-muted text-[13px] px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
                />
                <button
                  type="submit"
                  className="bg-surface-container-high hover:bg-pitch-card-hover text-text-primary text-[12px] font-bold px-4 py-2 rounded uppercase transition-colors"
                >
                  Calcular
                </button>
              </form>

              <div className="space-y-2 pt-1 text-[13px] text-text-secondary">
                {shippingComputedDept ? (
                  <div className="p-3 bg-surface-container-low rounded border border-primary-container/40 space-y-1">
                    <p className="font-display text-[19px] uppercase text-text-primary font-semibold">
                      Destino: {shippingComputedDept}
                    </p>
                    <p className="text-primary font-bold">
                      ¡Envío Express DAC disponible ($220 UYU o gratis superando $8.290)!
                    </p>
                    <p className="text-text-muted text-[12px]">
                      Despacho en el día por DAC / Mirtrans con código de rastreo por WhatsApp.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-2.5 bg-surface-container-lowest/50 p-2.5 rounded">
                      <Rocket className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-text-primary font-medium">
                          Envío Express por DAC / Mirtrans a domicilio
                        </p>
                        <p className="text-text-muted text-[12px]">
                          Entrega estimada en 24 a 48 hs hábiles en los 19 departamentos. Despacho
                          diario.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 bg-surface-container-lowest/50 p-2.5 rounded">
                      <Store className="w-4 h-4 text-gold-edition shrink-0 mt-0.5" />
                      <div>
                        <p className="text-text-primary font-medium">
                          Pick-Up Gratuito en Pocitos, Montevideo
                        </p>
                        <p className="text-text-muted text-[12px]">
                          Disponible para retirar hoy mismo de 10:00 a 19:00 hs con tu número de
                          orden.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Technical Accordions */}
            <div className="space-y-2 pt-1">
              <div className="rounded-lg bg-pitch-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion((o) => (o === 'tech' ? null : 'tech'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Tecnología y Detalles de Fabricación</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 ${
                      openAccordion === 'tech' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'tech' && (
                  <div className="px-4 pb-4 text-[13px] text-text-secondary space-y-2">
                    {product.techSpecs.map((spec) => (
                      <p key={spec}>• {spec}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-pitch-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion((o) => (o === 'care' ? null : 'care'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Guía de Cuidados de la Prenda</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 ${
                      openAccordion === 'care' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'care' && (
                  <div className="px-4 pb-4 text-[13px] text-text-secondary space-y-1.5">
                    <p>
                      • Lavar a máquina con agua fría del revés para proteger estampados y números
                      oficiales.
                    </p>
                    <p>• No utilizar blanqueadores ni suavizantes agresivos.</p>
                    <p>• No secar en máquina secadora; secar a la sombra en percha.</p>
                    <p>
                      • Planchar únicamente a temperatura mínima del revés, nunca directamente sobre
                      parches o vinilos.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-pitch-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordion((o) => (o === 'policy' ? null : 'policy'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Garantía y Política de Cambios en Uruguay</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 ${
                      openAccordion === 'policy' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'policy' && (
                  <div className="px-4 pb-4 text-[13px] text-text-secondary space-y-1.5">
                    <p>
                      • 30 días corridos para solicitar cambio directo de talle sin costo adicional
                      presentando boleta digital.
                    </p>
                    <p>
                      • Las prendas con personalización de nombre y dorsal propio tienen garantía
                      sobre defectos de confección o estampado.
                    </p>
                    <p>
                      • Cambios disponibles en nuestro punto de Pocitos o mediante envío bonificado
                      por DAC.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products Section */}
      <section className="w-full bg-surface-container-lowest/70 py-14 px-5 mt-8">
        <div className="max-w-[1360px] mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[12px] uppercase text-primary tracking-widest font-bold">
                Pack de Juego Oficial AUF
              </span>
              <h2 className="font-display text-[32px] uppercase text-text-primary font-bold leading-none mt-1">
                Completá la Indumentaria Celeste
              </h2>
            </div>
            <Link
              href="/catalogo?comp=seleccion-uruguaya"
              className="inline-flex items-center gap-1.5 text-[12px] text-primary-container hover:underline uppercase font-bold"
            >
              <span>Ver colección Celeste 2024 completa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                className="bg-pitch-card rounded-lg overflow-hidden group hover:bg-pitch-card-hover transition-all flex flex-col shadow-sm"
              >
                <Link
                  href={`/producto/${rel.slug}`}
                  className="aspect-[4/5] bg-surface-container-low p-4 relative flex items-center justify-center"
                >
                  {rel.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-pitch-deep text-primary text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                      {rel.badge.text}
                    </span>
                  )}
                  <JerseyImage
                    src={rel.image}
                    alt={rel.shortName}
                    fallbackTitle={rel.shortName}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] uppercase text-text-secondary font-semibold">
                      {rel.leagueLabel}
                    </p>
                    <Link
                      href={`/producto/${rel.slug}`}
                      className="font-display text-[20px] uppercase text-text-primary leading-tight hover:text-primary-container transition-colors block mt-0.5"
                    >
                      {rel.name}
                    </Link>
                  </div>
                  <div className="pt-3 flex items-center justify-between">
                    <span className="font-display text-[22px] font-bold text-primary-container tabular-nums">
                      {formatUYU(rel.priceUYU)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          productId: rel.id,
                          size: rel.defaultSize,
                          openDrawer: true,
                        })
                      }
                      className="px-3 py-1.5 rounded bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-text-primary text-[11px] uppercase font-bold transition-all"
                    >
                      Agregar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section
        className="max-w-[1360px] mx-auto w-full px-5 py-14 space-y-6"
        id="opiniones-seccion"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-gold-edition">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-gold-edition" />
              ))}
              <span className="font-display text-[20px] text-text-primary ml-1 font-semibold">
                5.0 de 5 estrellas
              </span>
            </div>
            <h2 className="font-display text-[32px] uppercase text-text-primary font-bold mt-1">
              Opiniones Verificadas de Hinchas
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[13px] text-text-secondary tabular-nums">
              {reviews.length + product.reviewCount - 3} compradores en Uruguay
            </span>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="bg-surface-container hover:bg-surface-container-high text-primary text-[12px] uppercase px-4 py-2 rounded font-bold transition-colors"
            >
              Escribir Reseña
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-pitch-card p-6 rounded-xl space-y-3 shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex text-gold-edition">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-gold-edition" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-text-muted">{rev.dateLabel}</span>
                </div>
                <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                  {rev.title}
                </h4>
                <p className="text-[13px] text-text-secondary leading-relaxed">{rev.comment}</p>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-[12px] font-bold text-primary">
                <BadgeCheck className="w-4 h-4" />
                <span>
                  {rev.author} ({rev.location})
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Size Chart Modal */}
      {sizeModalOpen && (
        <div
          onClick={() => setSizeModalOpen(false)}
          className="fixed inset-0 z-50 bg-pitch-deep/90 backdrop-blur-md flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Guía oficial de talles"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-pitch-card rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative border border-border-subtle"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[30px] uppercase text-text-primary font-bold leading-none">
                  Guía Oficial de Talles Match Pro
                </h3>
                <p className="text-[13px] text-text-secondary mt-1">
                  Medidas tomadas con la prenda extendida sobre una superficie plana.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] tabular-nums">
                <thead>
                  <tr className="bg-surface-container-low text-primary text-[11px] font-bold uppercase">
                    <th className="p-3">Talle</th>
                    <th className="p-3">Pecho (A)</th>
                    <th className="p-3">Largo Total (B)</th>
                    <th className="p-3">Hombros (C)</th>
                    <th className="p-3">Ajuste Sugerido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low text-on-surface">
                  {[
                    { s: 'S', p: '49 - 51 cm', l: '70 cm', h: '43 cm', w: 'Hasta 70 kg' },
                    { s: 'M', p: '52 - 54 cm', l: '72 cm', h: '45 cm', w: '71 - 80 kg' },
                    { s: 'L', p: '55 - 57 cm', l: '74 cm', h: '47 cm', w: '81 - 89 kg' },
                    { s: 'XL', p: '58 - 60 cm', l: '76 cm', h: '49 cm', w: '90 - 98 kg' },
                    { s: 'XXL', p: '61 - 64 cm', l: '78 cm', h: '51 cm', w: 'Más de 99 kg' },
                  ].map((row) => {
                    const isSelected = selectedSize === row.s;
                    return (
                      <tr key={row.s} className={isSelected ? 'bg-primary/10' : ''}>
                        <td
                          className={`p-3 font-bold ${
                            isSelected ? 'text-primary' : 'text-text-primary'
                          }`}
                        >
                          {row.s} {isSelected ? '(Seleccionado)' : ''}
                        </td>
                        <td className="p-3">{row.p}</td>
                        <td className="p-3">{row.l}</td>
                        <td className="p-3">{row.h}</td>
                        <td className="p-3 text-text-secondary">{row.w}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-2.5 bg-surface-container-low p-3 rounded text-[13px] text-text-secondary">
              <Info className="w-5 h-5 text-primary-container shrink-0" />
              <span>
                Recomendación: Si preferís un corte más holgado para el día a día, te sugerimos
                solicitar un talle más en la edición Match Pro.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {reviewModalOpen && (
        <div
          onClick={() => setReviewModalOpen(false)}
          className="fixed inset-0 z-50 bg-pitch-deep/90 backdrop-blur-md flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Escribir reseña"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleReviewSubmit}
            className="bg-pitch-card rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-border-subtle"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[26px] uppercase text-text-primary font-bold">
                Contanos tu experiencia
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-[13px]">
              <input
                type="text"
                required
                value={newRevName}
                onChange={(e) => setNewRevName(e.target.value)}
                placeholder="Tu nombre (ej. Sebastián P.)"
                className="w-full bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
              <input
                type="text"
                value={newRevCity}
                onChange={(e) => setNewRevCity(e.target.value)}
                placeholder="Departamento / Ciudad"
                className="w-full bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
              <input
                type="text"
                value={newRevTitle}
                onChange={(e) => setNewRevTitle(e.target.value)}
                placeholder="Título de tu reseña"
                className="w-full bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
              <textarea
                required
                rows={3}
                value={newRevComment}
                onChange={(e) => setNewRevComment(e.target.value)}
                placeholder="¿Qué te pareció el calce, la tela y el envío?"
                className="w-full bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[20px] uppercase font-bold hover:bg-surface-tint transition-colors"
            >
              Publicar Opinión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
