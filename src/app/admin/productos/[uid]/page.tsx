import React from 'react';
import { notFound } from 'next/navigation';
import { getAdminProductByUid } from '@/lib/admin-products';
import { getPublicNuevasImages } from '@/lib/admin-nuevas';
import { AdminProductForm } from '@/components/admin/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ uid: string }>;
}) {
  const { uid } = await params;
  const product = await getAdminProductByUid(uid);

  if (!product) {
    notFound();
  }

  const nuevasImages = getPublicNuevasImages();

  return (
    <AdminProductForm
      mode="edit"
      initialProduct={product}
      availableNuevasImages={nuevasImages}
    />
  );
}
