import React from 'react';
import { getPublicNuevasImages } from '@/lib/admin-nuevas';
import { AdminProductForm } from '@/components/admin/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function AdminNewProductPage() {
  const nuevasImages = await getPublicNuevasImages();
  return <AdminProductForm mode="create" availableNuevasImages={nuevasImages} />;
}
