import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AccountDashboard, type AccountProfileData } from '@/components/auth/AccountDashboard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mi Cuenta — Goltex.uy',
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/cuenta');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      phone: true,
      department: true,
      locality: true,
      address: true,
      docCi: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          orderCode: true,
          status: true,
          totalUyu: true,
          shippingMethod: true,
          paymentMethod: true,
          department: true,
          items: true,
          createdAt: true,
        },
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  const initialProfile: AccountProfileData = {
    id: user.id,
    name: user.name ?? '',
    email: user.email,
    image: user.image,
    role: user.role,
    phone: user.phone,
    department: user.department,
    locality: user.locality,
    address: user.address,
    docCi: user.docCi,
    orders: user.orders.map((o) => ({
      id: o.id,
      orderCode: o.orderCode,
      status: o.status,
      totalUyu: o.totalUyu,
      shippingMethod: o.shippingMethod,
      paymentMethod: o.paymentMethod,
      department: o.department,
      itemsCount: Array.isArray(o.items) ? o.items.length : 0,
      createdAt: o.createdAt.toISOString(),
    })),
  };

  return <AccountDashboard initialProfile={initialProfile} />;
}
