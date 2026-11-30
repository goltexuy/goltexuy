import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { CartDrawer } from '@/src/components/CartDrawer';
import { StoreModals } from '@/src/components/StoreModals';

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`dark ${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="bg-background font-sans text-on-surface antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <StoreProvider>
          <Suspense fallback={<div className="h-32 bg-pitch-deep" />}>
            <Header />
          </Suspense>
          <main className="w-full pt-[108px] sm:pt-[144px] bg-background flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <StoreModals />
        </StoreProvider>
      </body>
    </html>
  );
}
