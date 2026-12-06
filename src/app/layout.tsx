import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import {
  Barlow_Condensed,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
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
    'theme-color': '#38b6ff',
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
      className={`dark ${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script
          async
          src="https://edge.zernio-edge.com/z.js?s=zs_fk1lYX8gPpgGjyoOCCK73Cc7"
        />
      </head>
      <body
        className="bg-background font-sans text-on-surface antialiased min-h-[100dvh] flex flex-col selection:bg-primary-container selection:text-on-primary"
        suppressHydrationWarning
      >
        <AuthProvider>
          <ThemeProvider>
            <StoreProvider>
              <Suspense fallback={null}>
                <ScrollToTop />
              </Suspense>
              <Suspense fallback={<div className="h-[68px] bg-background border-b border-border-subtle" />}>
                <Header />
              </Suspense>
              <div className="ds-scroll-progress" aria-hidden="true" />
              <main className="w-full pt-[68px] bg-background flex-1">{children}</main>
              <Footer />
              <StoreOverlays />
              <MobileBottomNav />
            </StoreProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
