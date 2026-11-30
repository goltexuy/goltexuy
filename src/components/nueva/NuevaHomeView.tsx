'use client';

import React, { useMemo } from 'react';
import { MotionConfig } from 'motion/react';
import { Product } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { NuevaHeroStage } from './NuevaHeroStage';
import { NuevaCategoryBento } from './NuevaCategoryBento';
import { NuevaFeaturedCatalog } from './NuevaFeaturedCatalog';
import { NuevaVersionComparison } from './NuevaVersionComparison';
import { NuevaSizeGuide } from './NuevaSizeGuide';
import { NuevaCustomizerStudio } from './NuevaCustomizerStudio';
import { NuevaWhatsAppOrderSection } from './NuevaWhatsAppOrderSection';
import { NuevaSocialProof } from './NuevaSocialProof';

export function NuevaHomeView({
  products: productsProp,
}: {
  products?: Product[];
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
          const aHasImg = a.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
          const bHasImg = b.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
          return bHasImg - aHasImg;
        })
        .slice(0, 8),
    [products]
  );

  const heroShowcase = useMemo(
    () => featuredProducts.slice(0, 3),
    [featuredProducts]
  );

  const retroShowcase = useMemo(
    () =>
      products
        .filter((p) => p.edition === 'Retro Histórica' || p.categoryTab === 'retro')
        .slice(0, 3),
    [products]
  );

  const customizerProduct = useMemo(
    () =>
      products.find(
        (p) => p.categoryTab === 'la-celeste' && p.supportsCustomization
      ) ?? products.find((p) => p.supportsCustomization),
    [products]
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
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col w-full">
        <NuevaHeroStage
          showcaseProducts={heroShowcase}
          totalCount={products.length}
          immediateCount={immediateCount}
        />
        <NuevaCategoryBento />
        <NuevaFeaturedCatalog
          products={products}
          featuredProducts={featuredProducts}
        />
        <NuevaVersionComparison />
        <NuevaSizeGuide />
        <NuevaCustomizerStudio customizerProduct={customizerProduct} />
        <NuevaWhatsAppOrderSection />
        <NuevaSocialProof
          retroShowcase={retroShowcase}
          recentlyViewedProducts={recentlyViewedProducts}
        />
      </div>
    </MotionConfig>
  );
}
