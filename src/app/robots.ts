import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/checkout',
          '/cuenta',
          '/login',
          '/registro',
          '/recuperar-contrasena',
          '/restablecer-contrasena',
          '/og-image',
        ],
      },
    ],
    sitemap: 'https://goltexuy.vercel.app/sitemap.xml',
  };
}
