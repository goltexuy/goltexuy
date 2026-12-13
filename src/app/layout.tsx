import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { StoreOverlays } from '@/components/StoreOverlays';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { ScrollToTop } from '@/components/ScrollToTop';
import { MetaPixelTracker } from '@/components/MetaPixelTracker';
import { ZernioTracker } from '@/components/ZernioTracker';
import { validateEnv } from '@/lib/env-validation';

// Validate required environment variables at startup
validateEnv();

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-syne',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://goltexuy.vercel.app'),
  alternates: {
    canonical: '/',
  },
  title: 'Goltex.uy · Indumentaria deportiva con envío a todo Uruguay',
  description:
    'Camisetas, shorts y conjuntos de fútbol, básquet y más. Selecciones, clubes y retro. Fotos reales, atención por WhatsApp y envío a los 19 departamentos.',
  icons: {
    icon: '/logos/01_Circular/circular_celeste_blanco.webp',
    apple: '/logos/01_Circular/circular_celeste_blanco.webp',
  },
  openGraph: {
    title: 'Goltex.uy · Indumentaria deportiva con envío a todo Uruguay',
    description:
      'Camisetas, shorts y conjuntos de fútbol, básquet y más. Selecciones, clubes y retro. Fotos reales, atención por WhatsApp y envío a los 19 departamentos.',
    url: 'https://goltexuy.vercel.app',
    siteName: 'Goltex.uy',
    locale: 'es_UY',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Goltex.uy · Indumentaria deportiva con envío a todo Uruguay',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Goltex.uy · Indumentaria deportiva con envío a todo Uruguay',
    description:
      'Camisetas, shorts y conjuntos de fútbol, básquet y más. Selecciones, clubes y retro. Fotos reales, atención por WhatsApp y envío a los 19 departamentos.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Goltex.uy · Indumentaria deportiva con envío a todo Uruguay',
      },
    ],
  },
  other: {
    'theme-color': '#081423',
    'msapplication-TileColor': '#050a14',
  },
  appleWebApp: {
    title: 'Goltex.uy',
    statusBarStyle: 'black-translucent',
    capable: true,
  },
  verification: {
    google: [
      'GX3lOQyXUbdprZcKHUTxf8rM1bsfPDdYUQpZlrLXcBc',
      'Qd1cMUVFWzzCYfYaXlQm19Kzq0u2WPdB6pCb-EPyfZI',
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-theme="dark"
      suppressHydrationWarning
      className={`dark ${syne.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
      </head>
      <body
        className="bg-background font-sans text-on-surface antialiased min-h-[100dvh] flex flex-col selection:bg-primary-container selection:text-on-primary"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-primary-container focus:text-on-primary focus:font-bold focus:text-sm focus:shadow-lg"
        >
          Saltar al contenido principal
        </a>
        <AuthProvider>
          <ThemeProvider>
            <StoreProvider>
              <Suspense fallback={null}>
                <ScrollToTop />
              </Suspense>
              <Suspense fallback={<div className="h-16 bg-background border-b border-border-subtle" />}>
                <Header />
              </Suspense>
              <div className="ds-scroll-progress" aria-hidden="true" />
              <main id="main-content" className="w-full pt-16 bg-background flex-1">{children}</main>
              <Footer />
              <StoreOverlays />
              <MobileBottomNav />
            </StoreProvider>
          </ThemeProvider>
        </AuthProvider>
        <Suspense fallback={null}>
          <ZernioTracker />
          <MetaPixelTracker />
        </Suspense>
      </body>
    </html>
  );
}
