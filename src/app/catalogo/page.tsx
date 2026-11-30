import React, { Suspense } from 'react';
import { CatalogView } from '@/components/CatalogView';
import { getActiveProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function CatalogoPage() {
  const products = await getActiveProducts();

  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-5 py-16 text-text-secondary">
          Cargando catálogo de camisetas...
        </div>
      }
    >
      <CatalogView products={products} />
    </Suspense>
  );
}
