import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { StoreOverlays } from '@/components/StoreOverlays';
import { getActiveProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-barlow-condensed',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'Goltex.uy — Tienda Oficial de Camisetas de Fútbol en Uruguay',
  description:
    'Camisetas oficiales de La Celeste, clubes uruguayos (Peñarol, Nacional), ediciones retro históricas y potencias de Europa con estampado oficial y envíos a los 19 departamentos.',
  icons: {
    icon: '/logos/01_Circular/circular_celeste_blanco.webp',
    apple: '/logos/01_Circular/circular_celeste_blanco.webp',
  },
  openGraph: {
    title: 'Goltex.uy — Tienda Oficial de Camisetas de Fútbol en Uruguay',
    description:
      'Camisetas oficiales de La Celeste, clubes uruguayos (Peñarol, Nacional), ediciones retro históricas y potencias de Europa con estampado oficial y envíos a los 19 departamentos.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Goltex.uy — Tienda Oficial de Camisetas de Fútbol en Uruguay',
    description:
      'Camisetas oficiales de La Celeste, clubes uruguayos (Peñarol, Nacional), ediciones retro históricas y potencias de Europa.',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getActiveProducts();

  return (
    <html
      lang="es"
      className={`dark ${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          async
          src="https://edge.zernio-edge.com/z.js?s=zs_fk1lYX8gPpgGjyoOCCK73Cc7"
        />
      </head>
      <body
        className="bg-background font-sans text-on-surface antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <StoreProvider initialProducts={products}>
          <Suspense fallback={<div className="h-32 bg-pitch-deep" />}>
            <Header />
          </Suspense>
          <main className="w-full pt-[108px] sm:pt-[144px] bg-background flex-1">{children}</main>
          <Footer />
          <StoreOverlays />
        </StoreProvider>
      </body>
    </html>
  );
}
