import React from 'react';
import { HomeView } from '@/components/HomeView';
import { getActiveProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getActiveProducts();
  return <HomeView products={products} />;
}
