import React from 'react';
import { AdminProductForm } from '@/components/admin/AdminProductForm';

export const dynamic = 'force-dynamic';

export default function AdminNewProductPage() {
  return <AdminProductForm mode="create" />;
}
