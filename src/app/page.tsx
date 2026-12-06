import React from 'react';
import { HomeView } from '@/components/HomeView';
import { getActiveProducts } from '@/lib/products';
import { prisma } from '@/lib/prisma';
import { SORTEO_CONFIG, isSorteoClosed } from '@/lib/sorteo';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [rawCount, products] = await Promise.all([
    prisma.giveawayEntry
      .count({ where: { campaignSlug: SORTEO_CONFIG.campaignSlug } })
      .catch(() => 0),
    getActiveProducts(),
  ]);
  const sorteoCount = SORTEO_CONFIG.baseParticipantsCount + rawCount;
  const sorteoClosed = isSorteoClosed();

  return (
    <HomeView
      products={products}
      sorteoCount={sorteoCount}
      sorteoClosed={sorteoClosed}
    />
  );
}
