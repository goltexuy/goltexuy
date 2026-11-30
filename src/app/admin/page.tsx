import React from 'react';
import { getAdminProducts } from '@/lib/admin-products';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const products = await getAdminProducts();
  return <AdminDashboard initialProducts={products} />;
}
