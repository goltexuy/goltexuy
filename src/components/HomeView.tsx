'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Shield,
  Truck,
  Palette,
  BadgeCheck,
  ShoppingCart,
  ChevronRight,
  Paintbrush,
  FileText,
  Sparkles,
  Zap,
  MessageCircle,
  RefreshCw,
  Star,
  Gift,
  History,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_BENTO,
  HOME_REVIEWS,
  Product,
  formatUYU,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from './ProductCard';
import { JerseyImage } from './JerseyImage';

type HomeFilterTab = 'todos' | 'la-celeste' | 'futbol-uruguayo' | 'internacionales' | 'retro';

const FILTER_TABS: { id: HomeFilterTab; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'la-celeste', label: 'La Celeste' },
  { id: 'futbol-uruguayo', label: 'Fútbol Uruguayo' },
  { id: 'internacionales', label: 'Internacionales' },
  { id: 'retro', label: 'Retro Clásicos' },
];

const FEATURED_HOME_IDS = [
  'uruguay-titular-2024',
  'retro-uruguay-2010-forlan',
  'penarol-titular-2024',
  'nacional-titular-2024',
  'real-madrid-valverde-8',
  'inter-miami-messi-10',
  'liverpool-darwin-9',
  'retro-libertadores-87-88',
];

const RETRO_RELICS = [
  {
    slug: 'uruguay-maracana-1950',
    badge: 'MARACANAZO 1950',
    badgeVariant: 'gold' as const,
    kicker: 'EDICIÓN COLECCIONISTA • TELA PESADA',
    title: 'Uruguay 1950 Campeón del Mundo',
    desc: 'Confección idéntica con cuello blanco con cordón de ajuste, escudo bordado en hilo y tejido de algodón de época de 280g.',
    price: 3190,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCA_LVfFcGK5UZgPXaVZouj55_liaKuwyCbBZfz7Enje9H_pbO9c9OkxAaH6EkUjCcNh_Rmi7hp_htZ54MDWm74dAx76fIC-eb8eKRip-D5Uuo3uZRl6f99aZfE2-b4_lWygXcg6RDrpF8P_0TBfdbr8-SSh-dVy_oZtkpPLQW54oYqUJdEV-ErOjzPMyro4LzxcBVNWcIMDQxMepVrzP0UBf3sw6r_mZZpwTb9FQ',
  },
  {
    slug: 'uruguay-copa-america-1995',
    badge: 'CAMPEÓN AMÉRICA 1995',
    badgeVariant: 'celeste' as const,
    kicker: 'ESTADIO CENTENARIO • ENZO FRANCESCOLI',
    title: 'Uruguay Copa América 1995',
    desc: 'Diseño noventero con tramado sublimado en el tejido jacquard celeste, cuello polo blanco y detalles conmemorativos.',
    price: 2990,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDV0PBaJjhSSQUiGIEx9ylyxkSV9aSbga4HGUSQLd4kll2kNwV8jF9tu3v2Nb5DekFUAoZAu-N6pk8XkdQuauHHQXWZBf7-C7KlkifITuXaz9bZyM-E3tWCAtLuYVCgd1kPvFzV57ef5wNHr7_T-0cAYtVZR2ch5MufYdo83XRoNE1Fpktx3kIaOPk-UKbyIcAKGEs0yFw5647K4k-4IlpsEzJ8E_XijDgSBh4zXQ',
  },
  {
    slug: 'retro-uruguay-2010-forlan',
    badge: 'SUDÁFRICA 2010',
    badgeVariant: 'gold' as const,
    kicker: 'LA GARRA CELESTE • CUARTO PUESTO',
    title: 'Uruguay 2010 Suplente Blanca',
    desc: 'La mítica camiseta alternativa con el Sol de Mayo en relieve y detalles dorados que marcaron el regreso triunfal a la élite mundial.',
    price: 2990,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAYTejN8RBye7-InOqMA-xg3cc-FRcXTwsOezs3beZE-H4SH1OSN5ns5SfNUs_Fb-l_L50o3ZdQKltOzmzKEQHWcU3wMJxf6oH54rLilDKDjUvIRw7NPIgLP-8tW1xrMlhVOs56SoCBBeSOXXc2ZjGqrMwOevPW5LpLn8cz7NkZIi1o2t40ZBkxlplbKMfUXCxz2SfprCSUmsrVkvzIB5fmWUkrL9Kcd6lisnSnmg',
  },
];

export function HomeView({ products: productsProp }: { products?: Product[] } = {}) {
  const {
    products: storeProducts,
    addToCart,
    applyCoupon,
    recentlyViewed,
    recordRecentlyViewed,
    clearRecentlyViewed,
  } = useStore();
  const products = productsProp ?? storeProducts;
  const [activeTab, setActiveTab] = useState<HomeFilterTab>('todos');
  const [customName, setCustomName] = useState('SUAREZ');
  const [customNumber, setCustomNumber] = useState('9');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const featuredProducts = [...products]
    .sort((a, b) => {
      const aHasImg = a.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
      const bHasImg = b.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
      return bHasImg - aHasImg;
    })
    .slice(0, 8);
  const visibleProducts =
    activeTab === 'todos'
      ? featuredProducts
      : products.filter((p) => p.categoryTab === activeTab).slice(0, 8);

  const recentlyViewedProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
    applyCoupon('GOLTEX10');
  };

  return (
    <div className="flex flex-col w-full">
      {/* SECTION 1: HERO ATHLETIC SHOWCASE */}
      <section className="relative w-full overflow-hidden bg-pitch-deep">
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_rgba(56,182,255,0.22)_0%,_rgba(7,14,24,0)_70%)]" />
        <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />

        <div className="max-w-[1360px] mx-auto px-5 py-10 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Dynamic Copy & CTA */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-surface-container text-primary-container mb-4 shadow-sm">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  TEMPORADA 2024/2025 • STOCK DISPONIBLE EN MONTEVIDEO
                </span>
              </div>

              <h1 className="font-display text-[48px] sm:text-[64px] lg:text-[72px] font-extrabold uppercase text-text-primary tracking-tight leading-[0.98] mb-4 text-balance">
                SENTÍ LA PASIÓN <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-container via-surface-tint to-text-primary">
                  EN CADA CAMISETA
                </span>
              </h1>

              <p className="text-[16px] sm:text-[18px] leading-relaxed text-text-secondary max-w-xl mb-8">
                La mayor colección de Uruguay: mantos oficiales de{' '}
                <strong className="text-text-primary font-semibold">La Celeste</strong>, gigantes del
                fútbol uruguayo (
                <em className="text-text-primary not-italic font-medium">
                  Peñarol, Nacional, Defensor, Danubio
                </em>
                ), reliquias retro inolvidables y las potencias de Europa con estampado oficial al
                instante.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto mb-8">
                <a
                  href="#destacados"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-primary-container text-pitch-deep font-display text-[20px] uppercase tracking-wider rounded font-bold hover:bg-surface-tint transition-all shadow-lg hover:shadow-primary-container/30"
                >
                  <span>Ver Colección Celeste</span>
                  <ArrowRight className="w-5 h-5" />
                </a>
                <Link
                  href="/catalogo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-pitch-card text-text-primary font-display text-[20px] uppercase tracking-wider rounded font-bold hover:bg-pitch-card-hover hover:text-primary-container transition-all"
                >
                  <span>Explorar Clubes</span>
                  <Shield className="w-5 h-5" />
                </Link>
              </div>

              {/* Quick Trust Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full pt-2">
                <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container-low shadow-sm">
                  <Truck className="w-4 h-4 text-primary-container shrink-0" />
                  <span className="text-[11px] font-bold text-text-secondary">
                    Envíos DAC / Correo Uy
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container-low shadow-sm">
                  <Palette className="w-4 h-4 text-primary-container shrink-0" />
                  <span className="text-[11px] font-bold text-text-secondary">
                    Nombre &amp; Dorsal Oficial
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container-low shadow-sm">
                  <BadgeCheck className="w-4 h-4 text-primary-container shrink-0" />
                  <span className="text-[11px] font-bold text-text-secondary">
                    OCA, VISA &amp; Mercado Pago
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Staging */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-xl overflow-hidden bg-surface-container-low shadow-2xl group">
                <div className="absolute inset-0 bg-gradient-to-t from-pitch-deep via-transparent to-pitch-card/60 z-10 pointer-events-none" />
                <Link
                  href="/producto/uruguay-titular-2024"
                  onClick={() => recordRecentlyViewed('uruguay-titular-2024')}
                  className="block w-full h-full"
                >
                  <JerseyImage
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBewWoIKZi1rBbH1hvvrdIcFuJL8Ys4HBUReFic4TXCVZU6jMBqSo1t8_FWOCsvX0g6nScIGMV-sXPFNIcKS0h9XjniVUyYEIR5N4Q12a2EboKE8Lcah7TCSKdDM4dxgNAod6xekDVqiHSQ5nMl2qklm8neI81fkazVZ06uAYvDiVCBjbp1XPyrw8OIo14v2JFYEum8QPImpeGQ92uGbz7DQKqpXYu9uWf_3x4g2w"
                    alt="Camiseta Oficial Uruguay Titular 2024 Match Pro"
                    fallbackTitle="Uruguay Titular Match Pro"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </Link>

                {/* Hero Floating Tags */}
                <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 pointer-events-none">
                  <span className="px-2.5 py-1 rounded bg-primary-container text-pitch-deep text-[11px] font-bold uppercase shadow-md">
                    LANZAMIENTO EXCLUSIVO
                  </span>
                  <span className="px-2.5 py-1 rounded bg-pitch-deep/90 text-primary text-[11px] font-bold uppercase backdrop-blur-md">
                    EDICIÓN COPA AMÉRICA
                  </span>
                </div>

                {/* Hero Bottom Floating Spec Card */}
                <div className="absolute bottom-4 left-4 right-4 z-20 p-4 rounded-lg bg-surface-container/95 backdrop-blur-md shadow-xl flex items-center justify-between gap-3">
                  <Link
                    href="/producto/uruguay-titular-2024"
                    onClick={() => recordRecentlyViewed('uruguay-titular-2024')}
                    className="min-w-0"
                  >
                    <p className="text-[11px] font-bold uppercase text-text-muted">OFICIAL 2024/25</p>
                    <h2 className="font-display text-[20px] uppercase text-text-primary font-semibold truncate hover:text-primary-container transition-colors">
                      Uruguay Titular Match Pro
                    </h2>
                    <p className="font-display text-[22px] font-bold text-primary-container tabular-nums">
                      $ 3.490 UYU{' '}
                      <span className="font-sans text-[12px] text-text-secondary font-normal">
                        / 3 cuotas s/interés
                      </span>
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      recordRecentlyViewed('uruguay-titular-2024');
                      addToCart({
                        productId: 'uruguay-titular-2024',
                        size: 'L',
                        version: 'Match Pro',
                        unitBasePrice: 3490,
                        openDrawer: true,
                      });
                    }}
                    aria-label="Agregar Uruguay Titular Match Pro al carrito"
                    className="w-11 h-11 rounded bg-primary-container text-pitch-deep flex items-center justify-center hover:bg-surface-tint transition-colors shadow shrink-0"
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CATEGORÍAS RÁPIDAS VISUALES */}
      <section className="w-full bg-background py-10" id="categorias">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider">
                EXPLORÁ NUESTRAS COLECCIONES
              </span>
              <h2 className="font-display text-[40px] sm:text-[48px] font-bold uppercase text-text-primary leading-none mt-1">
                ELEGÍ TU CATEGORÍA DE JUEGO
              </h2>
            </div>
            <p className="text-[13px] text-text-secondary max-w-md">
              Desde las glorias de Maracaná y Sudáfrica hasta las últimas armaduras de Peñarol,
              Nacional y las ligas más competitivas del planeta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CATEGORY_BENTO.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalogo?comp=${cat.filterCompetition}`}
                className="group relative h-72 rounded-lg overflow-hidden bg-surface-container flex flex-col justify-end p-4 shadow-md transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="absolute inset-0 overflow-hidden">
                  <JerseyImage
                    src={cat.image}
                    alt={cat.title}
                    fallbackTitle={cat.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-pitch-deep via-pitch-deep/65 to-transparent" />
                <div className="relative z-10 flex flex-col">
                  <span
                    className={`text-[11px] uppercase mb-1 font-bold ${cat.goldKicker ? 'text-gold-edition' : 'text-primary-container'
                      }`}
                  >
                    {cat.kicker}
                  </span>
                  <h3 className="font-display text-[24px] font-semibold uppercase text-text-primary leading-tight">
                    {cat.title}
                  </h3>
                  <span className="text-[13px] text-text-secondary mt-1 flex items-center gap-1 group-hover:text-primary transition-colors">
                    {cat.subtitle} <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: PRODUCTOS DESTACADOS / LO MÁS VENDIDO */}
      <section className="w-full bg-pitch-deep py-14" id="destacados">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block mb-1">
                CATÁLOGO ACTIVO • STOCK EN TIEMPO REAL
              </span>
              <h2 className="font-display text-[40px] sm:text-[48px] font-bold uppercase text-text-primary leading-none">
                LO MÁS VENDIDO EN URUGUAY
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded text-[12px] uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors ${active
                        ? 'bg-primary-container text-pitch-deep font-bold shadow-sm'
                        : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high font-semibold'
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="home" />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary-container font-display text-[20px] uppercase tracking-wider font-bold transition-colors"
            >
              <span>Ver Catálogo Completo ({products.length} modelos)</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 3B: VISTOS RECIENTEMENTE (LOCALSTORAGE) */}
      <section className="w-full bg-background py-12 border-t border-border-subtle/40" id="vistos-recientemente">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <History className="w-4 h-4 text-primary-container" />
                <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider">
                  TU HISTORIAL EN GOLTEX.UY
                </span>
              </div>
              <h2 className="font-display text-[36px] sm:text-[44px] font-bold uppercase text-text-primary leading-none">
                VISTOS RECIENTEMENTE
              </h2>
              <p className="text-[13px] text-text-secondary mt-1.5">
                Retomá donde dejaste: las últimas camisetas en las que hiciste clic.
              </p>
            </div>

            {recentlyViewedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-sale-badge text-[11px] font-bold uppercase tracking-wider transition-colors self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar historial</span>
              </button>
            )}
          </div>

          {recentlyViewedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentlyViewedProducts.map((product) => (
                <ProductCard key={product.id} product={product} variant="home" />
              ))}
            </div>
          ) : (
            <div className="bg-pitch-card border border-border-subtle/50 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-[20px] uppercase text-text-primary font-semibold leading-tight">
                    Todavía no exploraste ninguna camiseta
                  </p>
                  <p className="text-[13px] text-text-secondary mt-0.5">
                    Hacé clic en cualquier manto sagrado de arriba para guardarlo automáticamente en tu historial reciente.
                  </p>
                </div>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[17px] uppercase font-bold tracking-wider transition-colors shrink-0"
              >
                <span>Explorar Catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: BANNER INTERACTIVO DE PERSONALIZACIÓN */}
      <section
        className="w-full bg-surface-container-lowest py-16 relative overflow-hidden"
        id="personalizacion"
      >
        <div className="absolute -left-40 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary-container/15 blur-3xl pointer-events-none" />
        <div className="max-w-[1360px] mx-auto px-5 relative z-10">
          <div className="p-6 sm:p-10 lg:p-14 rounded-xl bg-gradient-to-r from-pitch-card via-surface-container to-pitch-card shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left: Pitch Customizer Text */}
              <div className="lg:col-span-6 flex flex-col items-start">
                <span className="px-4 py-1 rounded bg-primary-container text-pitch-deep text-[11px] font-bold uppercase tracking-wider mb-3 shadow">
                  TALLER PROFESIONAL DE ESTAMPADO EN MONTEVIDEO
                </span>
                <h2 className="font-display text-[48px] sm:text-[64px] font-extrabold uppercase text-text-primary leading-[0.95] tracking-tight mb-4">
                  PERSONALIZÁ <br />
                  <span className="text-primary-container">TU CAMISETA</span>
                </h2>
                <p className="text-[16px] sm:text-[18px] text-text-secondary mb-6 leading-relaxed">
                  Estampado oficial con la tipografía auténtica del club o selección. Elegí el
                  nombre de tu ídolo o llevá tu propio apellido con el número que te representa en
                  la cancha.
                </p>

                <div className="flex items-center gap-4 p-4 rounded-lg bg-pitch-deep/80 backdrop-blur-md mb-8 w-full max-w-md">
                  <div className="w-12 h-12 rounded bg-primary-container/20 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-primary-container" />
                  </div>
                  <div>
                    <p className="font-display text-[20px] uppercase text-text-primary font-semibold">
                      Solo $ 450 UYU adicionales
                    </p>
                    <p className="text-[13px] text-text-secondary">
                      Vinilo termo-transferible de alta densidad. Resiste lavados y uso intensivo.
                    </p>
                  </div>
                </div>

                <Link
                  href={`/producto/uruguay-titular-2024?name=${encodeURIComponent(
                    customName.trim().toUpperCase() || 'SUAREZ'
                  )}&number=${encodeURIComponent(customNumber.trim() || '9')}`}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded bg-primary-container text-pitch-deep font-display text-[20px] uppercase tracking-wider font-bold hover:bg-surface-tint transition-all shadow-lg hover:shadow-primary-container/30"
                >
                  <Paintbrush className="w-5 h-5" />
                  <span>Personalizar Ahora</span>
                </Link>
              </div>

              {/* Right: Live Jersey Back Visual Simulator */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-md p-6 rounded-xl bg-pitch-deep shadow-2xl flex flex-col">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-border-subtle/40">
                    <span className="text-[11px] font-bold uppercase text-text-muted">
                      VISTA PREVIA EN VIVO
                    </span>
                    <span className="text-[11px] font-bold uppercase text-primary-container">
                      TIPO DE LETRA AUF 2024
                    </span>
                  </div>

                  {/* Jersey Back Simulator */}
                  <div className="relative w-full aspect-[4/5] rounded-lg bg-surface-container overflow-hidden flex flex-col items-center justify-center text-center p-4">
                    <JerseyImage
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9IjDiHE8yqJ5VzvkNjlEqtOdyiKsZYM_W2rKJHv1dd8YxdVzOSUiYN33eq6Rbe0tqYuI4olQJA49EcsOUKPew3OX1LvnKK6iMLp0CwCEaDEm4UFOwQtr6sysgOjoiqaw3l0C2tK05BSVZReIs_9_Clcnfe5ViaDf7at8-KHNrzU22wsBuhQvrXFITb3w4uqV-M6brwhuT6dIzaYy0wX-YbgXTtkib4k0713ep1g"
                      alt="Espalda camiseta Uruguay para personalizar"
                      fallbackTitle="Uruguay Espalda"
                      className="absolute inset-0 w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-pitch-deep/25 pointer-events-none" />
                    <div className="relative z-10 flex flex-col items-center justify-center select-none">
                      <span className="font-display text-[38px] sm:text-[46px] uppercase text-text-primary tracking-[0.18em] font-extrabold drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                        {customName.trim().toUpperCase() || 'SUAREZ'}
                      </span>
                      <span className="font-display text-[96px] sm:text-[112px] leading-none uppercase text-text-primary font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] -mt-2 tabular-nums">
                        {customNumber.trim() || '9'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Simulator Inputs */}
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="col-span-2">
                      <label
                        htmlFor="home-custom-name"
                        className="text-[11px] font-bold uppercase text-text-secondary block mb-1"
                      >
                        Nombre o Apellido
                      </label>
                      <input
                        id="home-custom-name"
                        type="text"
                        maxLength={12}
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value.toUpperCase())}
                        className="w-full bg-surface-container-low text-text-primary uppercase font-display text-[20px] px-3 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="home-custom-number"
                        className="text-[11px] font-bold uppercase text-text-secondary block mb-1"
                      >
                        Dorsal
                      </label>
                      <input
                        id="home-custom-number"
                        type="number"
                        min={0}
                        max={99}
                        value={customNumber}
                        onChange={(e) => setCustomNumber(e.target.value.slice(0, 2))}
                        className="w-full bg-surface-container-low text-text-primary font-display text-[20px] text-center px-3 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-primary-container tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: COLECCIÓN HISTÓRICA RETRO URUGUAY */}
      <section className="w-full bg-background py-14">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Star className="w-4 h-4 text-gold-edition fill-gold-edition" />
                <span className="text-[11px] font-bold text-gold-edition uppercase tracking-wider">
                  RELIQUIAS &amp; CAMPEONES DEL MUNDO
                </span>
              </div>
              <h2 className="font-display text-[40px] sm:text-[48px] font-bold uppercase text-text-primary leading-none">
                COLECCIÓN HISTÓRICA RETRO
              </h2>
            </div>
            <Link
              href="/catalogo?comp=retro-clasicas"
              className="font-display text-[20px] uppercase text-primary-container hover:text-surface-tint transition-colors flex items-center gap-1.5 font-semibold"
            >
              <span>Ver Todas las Ediciones Vintage</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RETRO_RELICS.map((relic) => (
              <div
                key={relic.slug}
                className="group relative rounded-xl bg-pitch-card overflow-hidden shadow-xl flex flex-col transition-all hover:bg-pitch-card-hover"
              >
                <Link
                  href={`/producto/${relic.slug}`}
                  onClick={() => recordRecentlyViewed(relic.slug)}
                  className="relative w-full aspect-[4/3] bg-surface-container-low overflow-hidden block"
                >
                  <span
                    className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded text-[10px] font-bold uppercase shadow ${relic.badgeVariant === 'gold'
                        ? 'bg-gold-edition text-pitch-deep'
                        : 'bg-primary-container text-pitch-deep'
                      }`}
                  >
                    {relic.badge}
                  </span>
                  <JerseyImage
                    src={relic.image}
                    alt={relic.title}
                    fallbackTitle={relic.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <span
                      className={`text-[11px] font-bold uppercase ${relic.badgeVariant === 'gold'
                          ? 'text-gold-edition'
                          : 'text-primary-container'
                        }`}
                    >
                      {relic.kicker}
                    </span>
                    <h3 className="font-display text-[24px] font-semibold uppercase text-text-primary mt-1">
                      {relic.title}
                    </h3>
                    <p className="text-[13px] text-text-secondary mt-2 leading-relaxed">
                      {relic.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-3 border-t border-border-subtle/40">
                    <span className="font-display text-[24px] font-bold text-primary-container tabular-nums">
                      {formatUYU(relic.price)}
                    </span>
                    <Link
                      href={`/producto/${relic.slug}`}
                      onClick={() => recordRecentlyViewed(relic.slug)}
                      className="px-4 py-2 rounded bg-surface-container text-text-primary hover:bg-primary-container hover:text-pitch-deep text-[12px] uppercase font-bold transition-all"
                    >
                      Ver Detalles
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: BENEFICIOS & CONFIANZA EN GOLTEX.UY */}
      <section className="w-full bg-pitch-deep py-12">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-surface-container-low shadow-md flex flex-col items-start">
              <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-1.5">
                Envíos Rápidos 24-48hs
              </h4>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Despachos diarios a Montevideo e interior por DAC y Correo Uruguayo con número de
                rastreo al instante.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-low shadow-md flex flex-col items-start">
              <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-4">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-1.5">
                Calidad Dry-Fit Premium
              </h4>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Tejidos respirables con micro-ventilación deportiva, escudos termosellados o bordados
                de alta definición.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-low shadow-md flex flex-col items-start">
              <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-4">
                <MessageCircle className="w-6 h-6" />
              </div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-1.5">
                WhatsApp Directo
              </h4>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Te asesoramos con fotos reales, medidas exactas en centímetros y stock disponible sin
                vueltas.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-low shadow-md flex flex-col items-start">
              <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-4">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h4 className="font-display text-[20px] uppercase text-text-primary font-semibold mb-1.5">
                Cambios Sin Costo
              </h4>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                ¿Te quedó chica o grande? Tenés hasta 30 días para cambiar de talle de forma simple
                y ágil en Uruguay.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: TESTIMONIOS REALES DE HINCHAS URUGUAYOS */}
      <section className="w-full bg-background py-16">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider">
              VOCES DE NUESTRA COMUNIDAD
            </span>
            <h2 className="font-display text-[40px] sm:text-[48px] font-bold uppercase text-text-primary mt-1 leading-none">
              MÁS DE 8.500 HINCHAS VISTEN GOLTEX
            </h2>
            <p className="text-[13px] text-text-secondary mt-2">
              Reseñas verificadas de clientes de Montevideo, Canelones, Maldonado, Salto, Paysandú y
              todo el país.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOME_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-xl bg-surface-container flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex items-center gap-1 text-gold-edition mb-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-gold-edition" />
                    ))}
                  </div>
                  <p className="text-[15px] text-text-primary italic mb-6 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-border-subtle/40">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden shrink-0">
                    <JerseyImage
                      src={rev.avatar || ''}
                      alt={rev.author}
                      fallbackTitle={rev.author}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-display text-[19px] uppercase text-text-primary font-semibold leading-none">
                      {rev.author}
                    </p>
                    <p className="text-[11px] font-bold text-text-muted mt-1">
                      {rev.location} • {rev.dateLabel}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: NEWSLETTER / CLUB GOLTEX */}
      <section className="w-full bg-pitch-deep py-16 relative overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-5">
          <div className="relative p-8 sm:p-12 lg:p-14 rounded-xl bg-surface-container shadow-2xl overflow-hidden">
            <div className="absolute right-0 top-0 w-80 h-80 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-surface-container-high text-primary-container flex items-center justify-center mb-4 shadow-md">
                <Gift className="w-7 h-7" />
              </div>
              <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider">
                BENEFICIO EXCLUSIVO PARA HINCHAS
              </span>
              <h2 className="font-display text-[48px] sm:text-[64px] font-extrabold uppercase text-text-primary leading-none mt-2 mb-3">
                SUMATE AL CLUB GOLTEX
              </h2>
              <p className="text-[16px] sm:text-[18px] text-text-secondary mb-8 leading-relaxed">
                Suscribite y recibí un <strong className="text-text-primary">10% OFF en tu primera compra</strong>, enterate antes que nadie de lanzamientos de camisetas retro exclusivas y sorteos mensuales de indumentaria deportiva.
              </p>

              <form
                onSubmit={handleNewsletter}
                className="flex flex-col sm:flex-row gap-3 w-full max-w-lg mb-3"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Ingresá tu correo electrónico..."
                  className="flex-1 bg-surface-container-lowest text-text-primary placeholder:text-text-muted text-[14px] px-4 py-3.5 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
                />
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-primary-container text-pitch-deep font-display text-[19px] uppercase tracking-wider font-bold rounded hover:bg-surface-tint transition-all shadow-md shrink-0"
                >
                  Quiero mi 10% OFF
                </button>
              </form>

              {newsletterSent && (
                <div className="text-primary text-[13px] font-semibold mt-2 bg-primary-container/10 px-4 py-2 rounded-lg">
                  ¡Golazo! Tu cupón <strong>GOLTEX10</strong> ya quedó activado en tu bolsa (-$500
                  UYU).
                </div>
              )}

              <p className="text-[11px] font-bold text-text-muted mt-3">
                Sin spam. Solo fútbol y camisetas de verdad. Podés cancelar tu suscripción en
                cualquier momento.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
