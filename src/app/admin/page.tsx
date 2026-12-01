import React from 'react';
import { getAdminProducts } from '@/lib/admin-products';
import { listOrders } from '@/lib/orders';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [products, orders] = await Promise.all([
    getAdminProducts(),
    listOrders(),
  ]);
  return <AdminDashboard initialProducts={products} initialOrders={orders} />;
}
