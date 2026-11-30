import React, { Suspense } from 'react';
import { getProductBySlug } from '@/src/lib/catalog';
import { ProductDetailView } from '@/src/components/ProductDetailView';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-5 py-16 text-text-secondary">
          Cargando detalle de camiseta...
        </div>
      }
    >
      <ProductDetailView product={product} />
    </Suspense>
  );
}
