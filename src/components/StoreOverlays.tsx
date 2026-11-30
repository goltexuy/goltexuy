'use client';

import dynamic from 'next/dynamic';

const CartDrawer = dynamic(
  () => import('@/components/CartDrawer').then((mod) => mod.CartDrawer),
  { ssr: false }
);

const StoreModals = dynamic(
  () => import('@/components/StoreModals').then((mod) => mod.StoreModals),
  { ssr: false }
);

export function StoreOverlays() {
  return (
    <>
      <CartDrawer />
      <StoreModals />
    </>
  );
}
