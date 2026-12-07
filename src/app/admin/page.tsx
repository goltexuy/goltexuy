import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getAdminProducts } from '@/lib/admin-products';
import { listOrders } from '@/lib/orders';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login?callbackUrl=%2Fadmin');
  }
  if (session.user.role !== 'ADMIN') {
    redirect('/cuenta');
  }

  const [products, orders] = await Promise.all([
    getAdminProducts(),
    listOrders(),
  ]);
  return <AdminDashboard initialProducts={products} initialOrders={orders} />;
}
