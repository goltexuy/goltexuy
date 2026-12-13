import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getActiveProducts, getProductBySlugFromDB } from '@/lib/products';
import { ProductDetailView } from '@/components/ProductDetailView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromDB(slug);

  if (!product) {
    return {
      title: 'Producto no encontrado | Goltex.uy',
      robots: { index: false, follow: false },
    };
  }

  const title = `${product.name} | Goltex.uy`;
  const description =
    product.description?.trim() ||
    `${product.name} (${product.edition}). Consultá talles y disponibilidad por WhatsApp con envío a todo Uruguay.`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      canonical: `/producto/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://goltexuy.vercel.app/producto/${slug}`,
      siteName: 'Goltex.uy',
      locale: 'es_UY',
      type: 'website',
      images: product.image ? [{ url: product.image, alt: product.name }] : undefined,
    },
  };
}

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
          Cargando detalle de camiseta…
        </div>
      }
    >
      <ProductDetailView product={product} products={products} />
    </Suspense>
  );
}
