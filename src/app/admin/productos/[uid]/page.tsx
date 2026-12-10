import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getAdminProductByUid } from '@/lib/admin-products';
import { getPublicNuevasImages } from '@/lib/admin-nuevas';
import { AdminProductForm } from '@/components/admin/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ uid: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login?callbackUrl=%2Fadmin');
  }
  if (session.user.role !== 'ADMIN') {
    redirect('/cuenta');
  }

  const { uid } = await params;
  const product = await getAdminProductByUid(uid);

  if (!product) {
    notFound();
  }

  const nuevasImages = await getPublicNuevasImages();

  return (
    <AdminProductForm
      mode="edit"
      initialProduct={product}
      availableNuevasImages={nuevasImages}
    />
  );
}
