'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { trackMetaViewContent } from '@/lib/meta-pixel';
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
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Paintbrush,
  Truck,
  Rocket,
  ChevronDown,
  X,
  Info,
  ArrowRight,
} from 'lucide-react';
import {
  Product,
  PRODUCT_REVIEWS,
  JerseySize,
  ReviewItem,
  URUGUAY_DEPARTMENTS,
  formatUYU,
} from '@/lib/catalog';
import { WHATSAPP_PHONE } from '@/lib/commerce';
import { useStore, DORSAL_PRICE, PATCH_PRICE } from '@/context/StoreContext';
import { JerseyImage } from './JerseyImage';

export function ProductDetailView({
  product,
  products: productsProp,
}: {
  product: Product;
  products?: Product[];
}) {
  const searchParams = useSearchParams();
  const {
    products: storeProducts,
    favorites,
    toggleFavorite,
    addToCart,
    recordRecentlyViewed,
    showToast,
  } = useStore();
  const products = productsProp ?? storeProducts;

  const urlName = searchParams.get('name');
  const urlNumber = searchParams.get('number');

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ url: product.image, label: 'Frente', caption: product.shortName }];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<'Versión Jugador' | 'Versión Hincha'>(
    product.edition === 'Versión Hincha' ? 'Versión Hincha' : 'Versión Jugador'
  );
  const [selectedSize, setSelectedSize] = useState<JerseySize>(product.defaultSize);
  const [quantity, setQuantity] = useState(1);
  const [dorsalEnabled, setDorsalEnabled] = useState(Boolean(urlName || urlNumber));
  const [playerName, setPlayerName] = useState((urlName ?? '').toUpperCase().slice(0, 14));
  const [playerNumber, setPlayerNumber] = useState((urlNumber ?? '').replace(/\D/g, '').slice(0, 2));
  const [copaPatch, setCopaPatch] = useState(false);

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
    setSelectedVersion(product.edition === 'Versión Hincha' ? 'Versión Hincha' : 'Versión Jugador');
    setDorsalEnabled(false);
    setPlayerName('');
    setPlayerNumber('');
    setCopaPatch(false);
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
      ? selectedVersion === 'Versión Jugador'
        ? proPrice
        : fanPrice
      : product.priceUYU;

  const customExtra = product.supportsCustomization
    ? (dorsalEnabled ? DORSAL_PRICE : 0) + (copaPatch ? PATCH_PRICE : 0)
    : 0;
  const totalPrice = (baseUnitPrice + customExtra) * quantity;
  const savings = product.originalPriceUYU
    ? Math.max(0, product.originalPriceUYU - baseUnitPrice)
    : 0;

  useEffect(() => {
    if (!sizeModalOpen && !reviewModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSizeModalOpen(false);
        setReviewModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sizeModalOpen, reviewModalOpen]);

  useEffect(() => {
    trackMetaViewContent({
      id: product.id,
      name: product.name,
      priceUyu: product.priceUYU,
    });
  }, [product.id, product.name, product.priceUYU]);

  const productSeason = (product as Product & { season?: string }).season?.trim() ?? '';
  const prendaLabel =
    product.productType === 'short'
      ? 'Short'
      : product.productType === 'conjunto'
        ? 'Conjunto'
        : product.productType === 'campera'
          ? 'Campera'
          : product.productType === 'accesorio'
            ? 'Accesorio'
            : 'Camiseta';
  const versionTitleLabel =
    product.edition === 'Retro Histórica'
      ? 'Retro'
      : product.fanPriceUYU
        ? selectedVersion
        : product.edition;
  const formattedProductTitle =
    product.club && product.club !== 'Goltex'
      ? [product.club, productSeason, prendaLabel, versionTitleLabel]
          .filter(Boolean)
          .join(' ')
      : product.name;

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore = (a.club === product.club ? 2 : 0) + (a.collection === product.collection ? 1 : 0);
      const bScore = (b.club === product.club ? 2 : 0) + (b.collection === product.collection ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 4);

  const resolvedVersion =
    product.edition === 'Retro Histórica' ? 'Retro Histórica' : selectedVersion;

  const handleAddToCart = () => {
    const cleanName = playerName.trim().toUpperCase();
    const cleanNumber = playerNumber.trim();
    const hasCustom =
      product.supportsCustomization &&
      ((dorsalEnabled && (cleanName.length > 0 || cleanNumber.length > 0)) || copaPatch);

    addToCart({
      productId: product.id,
      size: selectedSize,
      version: resolvedVersion,
      unitBasePrice: baseUnitPrice,
      customization: hasCustom
        ? {
            dorsalEnabled: dorsalEnabled && (cleanName.length > 0 || cleanNumber.length > 0),
            playerName: cleanName,
            playerNumber: cleanNumber,
            copaPatch,
          }
        : undefined,
      quantity,
      openDrawer: true,
    });
  };

  const whatsappInquiryText = [
    `Hola Goltex.uy! Quiero pedir fotos reales y confirmar stock de:`,
    `- ${formattedProductTitle} (${resolvedVersion})`,
    `- Talle: ${selectedSize}`,
    dorsalEnabled && (playerName.trim() || playerNumber.trim())
      ? `- Estampado: ${playerName.trim().toUpperCase()} #${playerNumber.trim()}`
      : null,
    copaPatch ? `- Con Parche Copa` : null,
  ]
    .filter(Boolean)
    .join('\n');
  const whatsappInquiryUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(whatsappInquiryText)}`;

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
    <div className="flex flex-col w-full pb-24 lg:pb-0">
      {/* Top Breadcrumb & Stock Indicator Bar */}
      <section className="w-full bg-pitch-deep/60 px-5 py-3">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 text-[12px] font-semibold">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-text-secondary flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link href="/catalogo" className="hover:text-primary transition-colors">
              Catálogo
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link
              href={`/catalogo?coleccion=${product.collection}`}
              className="hover:text-primary transition-colors"
            >
              {product.club}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-text-primary font-bold">{product.shortName}</span>
          </nav>

          <div className="flex items-center gap-2 text-primary-container bg-surface-container-low px-3 py-1 rounded">
            <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-xs text-primary font-semibold">
              Confirmamos stock real y fotos por WhatsApp
            </span>
          </div>
        </div>
      </section>

      {/* Main Product Detail Split */}
      <section className="max-w-[1360px] mx-auto w-full px-5 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT COLUMN: Product Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="relative w-full aspect-square sm:aspect-[4/5] rounded-xl overflow-hidden bg-surface-container-lowest flex items-center justify-center group">
              {/* Visual Badges */}
              <div className="absolute top-4 left-4 z-20 flex flex-col items-start gap-1.5 pointer-events-none">
                <span className="bg-primary-container text-on-primary-container text-xs font-bold px-2.5 py-1 rounded shadow-md flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  {product.badge?.text ?? product.edition}
                </span>
                {productSeason && (
                  <span className="bg-surface-container-highest/95 text-text-primary text-xs font-semibold px-2.5 py-1 rounded">
                    {productSeason}
                  </span>
                )}
                {product.secondaryBadge && (
                  <span className="bg-sale-badge text-text-primary text-xs font-bold px-2.5 py-1 rounded shadow-sm">
                    {product.secondaryBadge}
                  </span>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-label={isZoomed ? 'Alejar imagen' : 'Ampliar imagen de tela'}
                  aria-pressed={isZoomed}
                  title={isZoomed ? 'Alejar imagen' : 'Ampliar imagen de tela'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${isZoomed
                      ? 'bg-primary-container text-pitch-deep'
                      : 'bg-pitch-card/90 text-text-primary hover:text-primary-container hover:bg-surface-container-high'
                    }`}
                >
                  <ZoomIn className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  aria-pressed={isFav}
                  title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className={`w-10 h-10 rounded-full bg-pitch-card/90 hover:bg-surface-container-high transition-colors flex items-center justify-center shadow-lg ${isFav ? 'text-sale-badge' : 'text-text-primary hover:text-sale-badge'
                    }`}
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-sale-badge' : ''}`} aria-hidden="true" />
                </button>
              </div>

              {/* Main Stage Image */}
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={
                  isZoomed
                    ? 'Restaurar vista completa de la imagen'
                    : 'Ampliar imagen del producto'
                }
                className="relative w-full h-full flex items-center justify-center p-6 overflow-hidden cursor-zoom-in"
              >
                <JerseyImage
                  src={gallery[activeImageIdx]?.url ?? product.image}
                  alt={gallery[activeImageIdx]?.caption ?? product.name}
                  fallbackTitle={product.shortName}
                  className={`w-full h-full object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))] transition-transform duration-250 ease-out motion-reduce:transition-none motion-reduce:transform-none ${isZoomed ? 'scale-150 cursor-zoom-out' : 'hover-fine:group-hover:scale-[1.03]'
                    }`}
                />
              </button>

              {/* Micro-hint */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100%-1.5rem)] bg-pitch-deep/85 backdrop-blur-md px-3.5 py-1.5 rounded-full text-text-secondary text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm text-center leading-tight">
                <Hand className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  {isZoomed
                    ? 'Clic para restaurar vista completa'
                    : 'Clic o zoom para inspeccionar tejido microperforado'}
                </span>
              </div>
            </div>

            {/* Thumbnails Strip */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-2.5">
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
                      className={`group relative aspect-square rounded-lg bg-surface-container-low overflow-hidden p-2 transition-colors ${active
                          ? 'ring-2 ring-primary-container opacity-100'
                          : 'opacity-70 hover:opacity-100'
                        }`}
                    >
                      <JerseyImage
                        src={item.url}
                        alt={item.caption}
                        fallbackTitle={item.label}
                        className="w-full h-full object-contain"
                      />
                      <span
                        className={`absolute bottom-1 inset-x-1 text-center text-[10px] font-semibold bg-pitch-deep/85 py-0.5 rounded truncate ${active ? 'text-primary' : 'text-text-secondary'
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
                <ShieldCheck className="w-7 h-7 text-primary-container shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                    Fotos reales antes de pagar
                  </p>
                  <p className="text-[12px] text-text-secondary">Ves la tuya por WhatsApp</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
                <RefreshCw className="w-7 h-7 text-primary-container shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                    Cambio Seguro
                  </p>
                  <p className="text-[12px] text-text-secondary">30 días de cambio de talle</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-surface-container-low flex items-center gap-3">
                <Store className="w-7 h-7 text-primary-container shrink-0" aria-hidden="true" />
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
                <span className="text-xs text-primary font-semibold">
                  {product.leagueLabel}
                </span>
                <span className="text-xs text-text-secondary">SKU: <span className="font-mono">{product.sku}</span></span>
              </div>
              <h1 className="font-display text-[38px] sm:text-[46px] font-bold uppercase text-text-primary leading-[1.0] tracking-tight text-balance">
                {formattedProductTitle}
              </h1>
              {product.playerPreset && (
                <p className="text-xs font-semibold text-primary-container">
                  Dorsal: {product.playerPreset.name}
                  {product.playerPreset.number ? ` #${product.playerPreset.number}` : ''}
                </p>
              )}
              <p className="text-xs text-text-secondary leading-relaxed">
                Producto no oficial · Te mandamos fotos reales antes de pagar ·{' '}
                <Link href="/#preguntas" className="text-primary-container underline hover:text-surface-tint">
                  Ver preguntas frecuentes
                </Link>
              </p>
              {product.supportsCustomization && (
                <p className="text-xs font-semibold text-text-secondary">
                  Nombre y número +$ 450 · Parche +$ 250
                </p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <div
                  className="flex text-gold-edition"
                  role="img"
                  aria-label={`Calificación ${product.rating.toFixed(1)} de 5 estrellas`}
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-gold-edition" aria-hidden="true" />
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
                  <span className="font-display text-[22px] text-text-secondary line-through tabular-nums">
                    {formatUYU(product.originalPriceUYU * quantity)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="px-2 py-0.5 rounded bg-sale-badge/20 text-sale-badge text-xs font-semibold tabular-nums">
                    Ahorrás $ {savings.toLocaleString('es-UY')}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-2.5 text-text-secondary text-[13px] bg-surface-container-lowest/60 p-3 rounded-lg">
                <CreditCard className="w-5 h-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-text-primary font-medium">
                    Transferencia bancaria, Mercado Pago o Efectivo (a coordinar)
                  </p>
                  <p className="text-text-secondary text-[12px]">
                    Primero confirmamos stock, talle y promociones vigentes por WhatsApp; recién después coordinamos el pago.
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
                    <span className="text-xs font-semibold text-text-primary">
                      1. Selección de Versión
                    </span>
                    <span className="text-primary text-[11px] font-semibold">
                      Elegí tu calce preferido
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedVersion('Versión Jugador')}
                      className={`p-3 rounded-lg text-left transition-colors ${selectedVersion === 'Versión Jugador'
                          ? 'ring-1 ring-border-active bg-pitch-card-hover opacity-100'
                          : 'bg-surface-container opacity-75 hover:opacity-100'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                          Versión Jugador
                        </span>
                        <span className="text-[12px] font-bold text-primary-container tabular-nums">
                          {formatUYU(proPrice)}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-secondary leading-snug">
                        Calce ajustado y tela liviana, inspirada en la de cancha
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedVersion('Versión Hincha')}
                      className={`p-3 rounded-lg text-left transition-colors ${selectedVersion === 'Versión Hincha'
                          ? 'ring-1 ring-border-active bg-pitch-card-hover opacity-100'
                          : 'bg-surface-container opacity-75 hover:opacity-100'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                          Versión Hincha
                        </span>
                        <span className="text-[12px] font-bold text-primary-container tabular-nums">
                          {formatUYU(fanPrice)}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-secondary leading-snug">
                        Más suelta y resistente, ideal para el día a día
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* 2. Size Selector */}
              <div className="space-y-2 scroll-mt-[116px] sm:scroll-mt-[152px]" id="guia-talles">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-text-primary">
                      2. Talle Uruguayo
                    </span>
                    <span className="text-[12px] text-primary font-bold">
                      ({selectedSize} seleccionado)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSizeModalOpen(true)}
                    className="min-h-10 px-2 text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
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
                        className={`py-3 rounded font-display text-[19px] uppercase transition-colors relative overflow-hidden ${active
                            ? 'bg-primary-container text-on-primary-container font-bold shadow-md ring-1 ring-primary-container'
                            : available
                              ? 'bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold'
                              : 'bg-surface-container/40 text-text-secondary/50 cursor-not-allowed'
                          }`}
                      >
                        <span>{sz}</span>
                        {sz === 'XXL' && available && (
                          <span
                            className={`absolute bottom-0.5 text-[10px] font-sans font-semibold inset-x-0 text-center ${
                              active ? 'text-on-primary-container' : 'text-sale-badge'
                            }`}
                          >
                            Últimas
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {typeof product.stockRemaining === 'number' && product.stockRemaining > 0 ? (
                  <p className="text-xs text-text-secondary pt-1 font-medium">
                    Quedan <strong className="text-text-primary">{product.stockRemaining} unidades</strong> registradas en talle {selectedSize} (confirmamos antes de pagar).
                  </p>
                ) : (
                  <p className="text-xs text-text-secondary pt-1 font-medium">
                    Confirmamos disponibilidad real en talle {selectedSize} por WhatsApp antes de pagar.
                  </p>
                )}
              </div>

              {/* 3. Optional Dorsal & Patch Customization */}
              {product.supportsCustomization && (
                <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <Paintbrush className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" />
                      3. Personalización opcional
                    </span>
                    <span className="text-xs text-text-secondary">
                      Dorsal +{formatUYU(DORSAL_PRICE)} · Parche +{formatUYU(PATCH_PRICE)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDorsalEnabled((prev) => !prev)}
                      className={`min-h-10 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        dorsalEnabled
                          ? 'bg-primary-container/15 border-primary-container text-primary-container'
                          : 'bg-surface-container border-border-subtle text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {dorsalEnabled ? '✓ Dorsal personalizado' : '+ Agregar nombre y número'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCopaPatch((prev) => !prev)}
                      className={`min-h-10 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        copaPatch
                          ? 'bg-primary-container/15 border-primary-container text-primary-container'
                          : 'bg-surface-container border-border-subtle text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {copaPatch ? '✓ Parche Copa incluido' : `+ Parche Copa (+${formatUYU(PATCH_PRICE)})`}
                    </button>
                  </div>

                  {dorsalEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <div className="sm:col-span-2">
                        <label htmlFor="pdp-player-name" className="block text-xs text-text-secondary mb-1">
                          Nombre en espalda
                        </label>
                        <input
                          id="pdp-player-name"
                          type="text"
                          maxLength={14}
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                          placeholder="Ej: VALVERDE"
                          className="w-full min-h-10 bg-surface-container text-text-primary text-sm px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container uppercase"
                        />
                      </div>
                      <div>
                        <label htmlFor="pdp-player-number" className="block text-xs text-text-secondary mb-1">
                          Número
                        </label>
                        <input
                          id="pdp-player-number"
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={playerNumber}
                          onChange={(e) => setPlayerNumber(e.target.value.replace(/\D/g, ''))}
                          placeholder="Ej: 15"
                          className="w-full min-h-10 bg-surface-container text-text-primary text-sm px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 4. Quantity & Action Buttons */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex items-center justify-between sm:justify-start bg-surface-container rounded-lg p-1 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Disminuir cantidad"
                      className="w-11 h-11 flex items-center justify-center text-text-primary hover:text-primary transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center font-display text-[20px] font-bold text-text-primary tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      aria-label="Aumentar cantidad"
                      className="w-11 h-11 flex items-center justify-center text-text-primary hover:text-primary transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 min-h-12 bg-primary-container hover:bg-primary-fixed text-on-primary-container py-3 px-4 rounded-lg font-display text-[18px] sm:text-[20px] flex items-center justify-center gap-2 shadow-xl transition-colors font-bold tabular-nums ds-press"
                  >
                    <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>AGREGAR AL CARRITO • {formatUYU(totalPrice)}</span>
                  </button>
                </div>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-12 bg-surface-container hover:bg-surface-container-high border border-border-subtle text-primary py-3 px-4 rounded-lg font-display text-[17px] sm:text-[19px] font-bold flex items-center justify-center gap-2 transition-colors ds-press"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>PEDIR FOTO REAL O CONSULTAR TALLE POR WHATSAPP</span>
                </a>
              </div>
            </form>

            {/* Shipping Calculator */}
            <div className="p-4 rounded-xl bg-pitch-card space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-text-primary font-display text-[20px] uppercase font-semibold">
                <Truck className="w-5 h-5 text-primary-container" aria-hidden="true" />
                <span>Calculador de Envíos en Uruguay</span>
              </div>
              <div className="space-y-2">
                <label htmlFor="product-shipping-dept" className="block text-xs font-medium text-text-secondary">
                  Elegí tu departamento
                </label>
                <select
                  id="product-shipping-dept"
                  name="shippingDept"
                  value={shippingComputedDept ?? ''}
                  onChange={(e) => {
                    const deptName = e.target.value;
                    setShippingComputedDept(deptName || null);
                    if (deptName) {
                      showToast(`Envío DAC disponible a ${deptName} en 24-48 hs`);
                    }
                  }}
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                >
                  <option value="">Seleccioná tu departamento (19 en todo el país)…</option>
                  {URUGUAY_DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-1 text-[13px] text-text-secondary">
                {shippingComputedDept ? (
                  <div className="p-3 bg-surface-container-low rounded border border-primary-container/40 space-y-1">
                    <p className="font-display text-[19px] uppercase text-text-primary font-semibold">
                      Destino: {shippingComputedDept}
                    </p>
                    <p className="text-primary font-bold">
                      Envíos a {shippingComputedDept} por DAC, Mirtrans o Correo Uruguayo (o cadetería/retiro en Montevideo).
                    </p>
                    <p className="text-text-secondary text-[12px]">
                      Compartimos el número de seguimiento / comprobante por WhatsApp apenas sale el paquete.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-2.5 bg-surface-container-lowest/50 p-2.5 rounded">
                      <Rocket className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-text-primary font-medium">
                          Envío Express por DAC / Mirtrans a domicilio
                        </p>
                        <p className="text-text-secondary text-[12px]">
                          Entrega estimada en 24 a 48 hs hábiles en los 19 departamentos. Despacho
                          diario.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 bg-surface-container-lowest/50 p-2.5 rounded">
                      <Store className="w-4 h-4 text-gold-edition shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-text-primary font-medium">
                          Pick-Up Gratuito en Pocitos, Montevideo
                        </p>
                        <p className="text-text-secondary text-[12px]">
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
                  aria-expanded={openAccordion === 'tech'}
                  aria-controls="product-accordion-tech"
                  onClick={() => setOpenAccordion((o) => (o === 'tech' ? null : 'tech'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Tecnología y Detalles de Fabricación</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 motion-reduce:transition-none ${openAccordion === 'tech' ? 'rotate-180' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'tech' && (
                  <div id="product-accordion-tech" className="px-4 pb-4 text-[13px] text-text-secondary space-y-2">
                    {product.techSpecs.map((spec) => (
                      <p key={spec}>• {spec}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-pitch-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'care'}
                  aria-controls="product-accordion-care"
                  onClick={() => setOpenAccordion((o) => (o === 'care' ? null : 'care'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Guía de Cuidados de la Prenda</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 motion-reduce:transition-none ${openAccordion === 'care' ? 'rotate-180' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'care' && (
                  <div id="product-accordion-care" className="px-4 pb-4 text-[13px] text-text-secondary space-y-1.5">
                    <p>
                      • Lavar a máquina con agua fría del revés para proteger estampados y números.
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
                  aria-expanded={openAccordion === 'policy'}
                  aria-controls="product-accordion-policy"
                  onClick={() => setOpenAccordion((o) => (o === 'policy' ? null : 'policy'))}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-display text-[19px] uppercase text-text-primary hover:text-primary transition-colors font-semibold"
                >
                  <span>Garantía y Política de Cambios en Uruguay</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 motion-reduce:transition-none ${openAccordion === 'policy' ? 'rotate-180' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>
                {openAccordion === 'policy' && (
                  <div id="product-accordion-policy" className="px-4 pb-4 text-[13px] text-text-secondary space-y-1.5">
                    <p>
                      • 30 días corridos para solicitar cambio directo de talle sin costo adicional
                      presentando boleta digital.
                    </p>
                    <p>
                      • Cambios sujetos a disponibilidad de talle y estado original de la prenda
                      (sin uso y con etiquetas).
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
              <span className="text-xs text-primary font-semibold">
                Seguí explorando
              </span>
              <h2 className="font-display text-[32px] uppercase text-text-primary font-bold leading-none mt-1 text-balance">
                También te puede interesar
              </h2>
            </div>
            <Link
              href="/catalogo?coleccion=selecciones&equipo=uruguay"
              className="inline-flex items-center gap-1.5 text-xs text-primary-container hover:underline font-semibold"
            >
              <span>Ver colección completa</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                className="bg-pitch-card rounded-lg overflow-hidden group hover:bg-pitch-card-hover transition-colors flex flex-col shadow-sm"
              >
                <Link
                  href={`/producto/${rel.slug}`}
                  className="aspect-[4/5] bg-surface-container-low p-4 relative flex items-center justify-center"
                >
                  {rel.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-pitch-deep text-primary text-[11px] font-semibold px-2 py-0.5 rounded">
                      {rel.badge.text}
                    </span>
                  )}
                  <JerseyImage
                    src={rel.image}
                    alt={rel.shortName}
                    fallbackTitle={rel.shortName}
                    className="w-full h-full object-contain"
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between min-w-0">
                  <div className="min-w-0">
                    <p className="text-xs text-text-secondary font-medium">
                      {rel.leagueLabel}
                    </p>
                    <Link
                      href={`/producto/${rel.slug}`}
                      className="font-display text-[20px] uppercase text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 line-clamp-2"
                    >
                      {rel.name}
                    </Link>
                  </div>
                  <div className="pt-3 flex items-center justify-between gap-2">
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
                      className="min-h-10 px-3 py-1.5 rounded bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-text-primary text-xs font-semibold transition-colors shrink-0"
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
        className="max-w-[1360px] mx-auto w-full px-5 py-14 space-y-6 scroll-mt-[116px] sm:scroll-mt-[152px]"
        id="opiniones-seccion"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-gold-edition">
              <div className="flex items-center gap-1" role="img" aria-label="5 de 5 estrellas">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 fill-gold-edition" aria-hidden="true" />
                ))}
              </div>
              <span className="font-display text-[20px] text-text-primary ml-1 font-semibold">
                5.0 de 5 estrellas
              </span>
            </div>
            <h2 className="font-display text-[32px] uppercase text-text-primary font-bold mt-1 text-balance">
              Lo que dicen nuestros clientes
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[13px] text-text-secondary tabular-nums">
              {reviews.length + product.reviewCount - 3} compradores en Uruguay
            </span>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="min-h-10 bg-surface-container hover:bg-surface-container-high text-primary text-xs px-4 py-2 rounded font-semibold transition-colors"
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
                  <div
                    className="flex text-gold-edition"
                    role="img"
                    aria-label={`${rev.rating} de 5 estrellas`}
                  >
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-gold-edition" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-text-secondary">{rev.dateLabel}</span>
                </div>
                <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                  {rev.title}
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed">{rev.comment}</p>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-[12px] font-bold text-primary">
                <BadgeCheck className="w-4 h-4" aria-hidden="true" />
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
          className="fixed inset-0 z-50 bg-pitch-deep/90 backdrop-blur-md flex items-center justify-center p-5 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Guía de talles"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-pitch-card rounded-xl max-w-2xl w-full p-6 space-y-4 relative border border-border-subtle max-h-[90vh] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[30px] uppercase text-text-primary font-bold leading-none text-balance">
                  Guía de Talles
                </h3>
                <p className="text-[13px] text-text-secondary mt-1">
                  Medidas tomadas con la prenda extendida sobre una superficie plana.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeModalOpen(false)}
                aria-label="Cerrar guía de talles"
                className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] tabular-nums">
                <thead>
                  <tr className="bg-surface-container-low text-primary text-xs font-semibold">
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
                          className={`p-3 font-bold ${isSelected ? 'text-primary' : 'text-text-primary'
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
              <Info className="w-5 h-5 text-primary-container shrink-0" aria-hidden="true" />
              <span>
                Recomendación: Si preferís un corte más holgado para el día a día, te sugerimos
                solicitar un talle más en la Versión Jugador.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {reviewModalOpen && (
        <div
          onClick={() => setReviewModalOpen(false)}
          className="fixed inset-0 z-50 bg-pitch-deep/90 backdrop-blur-md flex items-center justify-center p-5 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Escribir reseña"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleReviewSubmit}
            className="bg-pitch-card rounded-xl max-w-md w-full p-6 space-y-4 border border-border-subtle max-h-[90vh] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[26px] uppercase text-text-primary font-bold text-balance">
                Contanos tu experiencia
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Cerrar formulario de reseña"
                className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3 text-base sm:text-[13px]">
              <div>
                <label htmlFor="review-author-name" className="sr-only">
                  Tu nombre
                </label>
                <input
                  id="review-author-name"
                  name="authorName"
                  type="text"
                  autoComplete="name"
                  required
                  value={newRevName}
                  onChange={(e) => setNewRevName(e.target.value)}
                  placeholder="Tu nombre (ej. Sebastián P.)"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
              <div>
                <label htmlFor="review-author-city" className="sr-only">
                  Departamento o ciudad
                </label>
                <input
                  id="review-author-city"
                  name="authorCity"
                  type="text"
                  autoComplete="address-level2"
                  value={newRevCity}
                  onChange={(e) => setNewRevCity(e.target.value)}
                  placeholder="Departamento / Ciudad"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
              <div>
                <label htmlFor="review-title" className="sr-only">
                  Título de tu reseña
                </label>
                <input
                  id="review-title"
                  name="reviewTitle"
                  type="text"
                  autoComplete="off"
                  value={newRevTitle}
                  onChange={(e) => setNewRevTitle(e.target.value)}
                  placeholder="Título de tu reseña"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
              <div>
                <label htmlFor="review-comment" className="sr-only">
                  Tu opinión
                </label>
                <textarea
                  id="review-comment"
                  name="reviewComment"
                  autoComplete="off"
                  required
                  rows={3}
                  value={newRevComment}
                  onChange={(e) => setNewRevComment(e.target.value)}
                  placeholder="¿Qué te pareció el calce, la tela y el envío?"
                  className="w-full min-h-24 bg-surface-container-lowest text-text-primary px-3 py-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-11 py-2.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[20px] uppercase font-bold hover:bg-surface-tint transition-colors"
            >
              Publicar Opinión
            </button>
          </form>
        </div>
      )}

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-t border-border-subtle/60 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-2xl">
        <div className="min-w-0">
          <span className="block text-[11px] font-semibold text-text-secondary truncate">
            Talle {selectedSize} • {quantity} u.
          </span>
          <span className="font-display text-[24px] font-extrabold text-primary-container leading-none tabular-nums">
            {formatUYU(totalPrice)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          className="min-h-11 px-5 py-2.5 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[18px] font-bold uppercase tracking-wide flex items-center gap-2 shrink-0 shadow-lg"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Agregar</span>
        </button>
      </div>
    </div>
  );
}
