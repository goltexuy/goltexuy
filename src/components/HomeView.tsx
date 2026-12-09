'use client';

import { useMemo } from 'react';
import { Product } from '@/lib/catalog';
import { isPlaceholderImage } from '@/lib/image-utils';
import { useStore } from '@/context/StoreContext';
import { NuevaHeroStage } from './nueva/NuevaHeroStage';
import { NuevaTrustStrip } from './nueva/NuevaTrustStrip';
import { NuevaTeamsTicker } from './nueva/NuevaTeamsTicker';
import { NuevaCategoryBento } from './nueva/NuevaCategoryBento';
import { NuevaFeaturedCatalog } from './nueva/NuevaFeaturedCatalog';
import { NuevaWhatsAppOrderSection } from './nueva/NuevaWhatsAppOrderSection';
import { NuevaRecentlyViewedSection } from './nueva/NuevaRecentlyViewedSection';
import { NuevaReviewsSection } from './nueva/NuevaReviewsSection';
import { NuevaSizeGuide } from './nueva/NuevaSizeGuide';
import { NuevaFaqSection } from './nueva/NuevaFaqSection';

export function HomeView({
  products: productsProp,
  sorteoCount = 0,
  sorteoClosed = false,
}: {
  products?: Product[];
  sorteoCount?: number;
  sorteoClosed?: boolean;
} = {}) {
  const { products: storeProducts, recentlyViewed } = useStore();
  const products = productsProp ?? storeProducts;

  const immediateCount = useMemo(
    () => products.filter((p) => p.inStockImmediate).length,
    [products]
  );

  const featuredProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => {
          const aHasImg = !isPlaceholderImage(a.image) ? 1 : 0;
          const bHasImg = !isPlaceholderImage(b.image) ? 1 : 0;
          return bHasImg - aHasImg;
        })
        .slice(0, 8),
    [products]
  );

  const heroShowcase = useMemo(
    () => featuredProducts.slice(0, 3),
    [featuredProducts]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  return (
    <div className="flex flex-col w-full">
      <NuevaHeroStage
        showcaseProducts={heroShowcase}
        totalCount={products.length}
        immediateCount={immediateCount}
        sorteoCount={sorteoCount}
        sorteoClosed={sorteoClosed}
      />
      <NuevaTrustStrip />
      <NuevaTeamsTicker products={products} />
      <div className="ds-alt-surface">
        <NuevaFeaturedCatalog
          products={products}
          featuredProducts={featuredProducts}
        />
      </div>
      <NuevaCategoryBento />
      <div className="ds-deferred-section ds-alt-surface">
        <NuevaWhatsAppOrderSection />
      </div>
      <div className="ds-deferred-section">
        <NuevaRecentlyViewedSection
          recentlyViewedProducts={recentlyViewedProducts}
        />
      </div>
      <div className="ds-deferred-section ds-alt-surface">
        <NuevaReviewsSection />
      </div>
      <div className="ds-deferred-section">
        <NuevaSizeGuide />
      </div>
      <div className="ds-deferred-section ds-alt-surface">
        <NuevaFaqSection />
      </div>
    </div>
  );
}
