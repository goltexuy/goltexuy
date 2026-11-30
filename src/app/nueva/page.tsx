import React from 'react';
import { NuevaHomeView } from '@/components/nueva/NuevaHomeView';
import { getActiveProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function NuevaPage() {
  const products = await getActiveProducts();
  return <NuevaHomeView products={products} />;
}
