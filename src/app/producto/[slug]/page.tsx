import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getActiveProducts, getProductBySlugFromDB } from '@/lib/products';
import { ProductDetailView } from '@/components/ProductDetailView';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, products] = await Promise.all([
    getProductBySlugFromDB(slug),
    getActiveProducts(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-5 py-16 text-text-secondary">
          Cargando detalle de camiseta...
        </div>
      }
    >
      <ProductDetailView product={product} products={products} />
    </Suspense>
  );
}
