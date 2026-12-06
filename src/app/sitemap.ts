import type { MetadataRoute } from 'next';
import { getActiveProductSlugs } from '@/lib/products';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://goltexuy.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/catalogo`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/sorteo`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE_URL}/sorteo/bases`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE_URL}/contacto`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  try {
    const slugs = await getActiveProductSlugs();
    const productRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
      url: `${BASE_URL}/producto/${slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
