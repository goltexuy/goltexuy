import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { CatalogView } from '@/components/CatalogView';
import { getActiveProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo de camisetas e indumentaria deportiva | Goltex.uy',
  description:
    'Explorá el catálogo completo de camisetas de fútbol, básquet, selecciones, clubes y retro en Goltex.uy con envío a todo Uruguay.',
  alternates: {
    canonical: '/catalogo',
  },
};

export default async function CatalogoPage() {
  const products = await getActiveProducts();

  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-16 text-text-secondary">
          Cargando catálogo de camisetas…
        </div>
      }
    >
      <CatalogView products={products} />
    </Suspense>
  );
}
