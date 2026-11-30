'use client';

import React, { useMemo } from 'react';
import { MotionConfig } from 'motion/react';
import { Product } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { NuevaHeroStage } from './nueva/NuevaHeroStage';
import { NuevaCategoryBento } from './nueva/NuevaCategoryBento';
import { NuevaFeaturedCatalog } from './nueva/NuevaFeaturedCatalog';
import { NuevaCustomizerStudio } from './nueva/NuevaCustomizerStudio';
import { NuevaSocialProof } from './nueva/NuevaSocialProof';

export function HomeView({ products: productsProp }: { products?: Product[] } = {}) {
  const { products: storeProducts, recentlyViewed } = useStore();
  const products = productsProp ?? storeProducts;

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
        <NuevaHeroStage showcaseProducts={heroShowcase} />
        <NuevaCategoryBento />
        <NuevaFeaturedCatalog
          products={products}
          featuredProducts={featuredProducts}
        />
        <NuevaCustomizerStudio customizerProduct={customizerProduct} />
        <NuevaSocialProof
          retroShowcase={retroShowcase}
          recentlyViewedProducts={recentlyViewedProducts}
        />
      </div>
    </MotionConfig>
  );
}
