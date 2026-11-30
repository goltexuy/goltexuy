import React, { Suspense } from 'react';
import { CatalogView } from '@/src/components/CatalogView';

export default function CatalogoPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-5 py-16 text-text-secondary">
          Cargando catálogo de camisetas...
        </div>
      }
    >
      <CatalogView />
    </Suspense>
  );
}
