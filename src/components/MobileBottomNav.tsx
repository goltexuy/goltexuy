'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const SUPPRESSED_PREFIXES = [
  '/admin',
  '/producto',
  '/checkout',
  '/login',
  '/registro',
  '/recuperar-contrasena',
  '/restablecer-contrasena',
];

export function isMobileBottomNavSuppressed(pathname: string): boolean {
  return SUPPRESSED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const { data: session } = useSession();
  const { isHydrated, totalItemCount, setIsCartOpen } = useStore();

  if (isMobileBottomNavSuppressed(pathname)) {
    return null;
  }

  const cartCount = isClient && isHydrated ? totalItemCount : 0;
  const accountHref = session?.user ? '/cuenta' : '/login';
  const isHome = pathname === '/';
  const isCatalog = pathname === '/catalogo';
  const isAccount = pathname === '/cuenta' || pathname === '/login' || pathname === '/registro';

  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-md border-t border-border-subtle pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16 px-2">
        <Link
          href="/"
          aria-current={isHome ? 'page' : undefined}
          className={`min-h-11 min-w-11 flex flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
            isHome ? 'text-primary-container' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-none">Inicio</span>
        </Link>

        <Link
          href="/catalogo"
          aria-current={isCatalog ? 'page' : undefined}
          className={`min-h-11 min-w-11 flex flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
            isCatalog ? 'text-primary-container' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <LayoutGrid className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-none">Catálogo</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Abrir carrito (${cartCount} productos)`}
          className="relative min-h-11 min-w-11 flex flex-col items-center justify-center gap-1 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <span className="relative inline-flex">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-primary-container text-on-primary font-black text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[11px] font-semibold leading-none">Carrito</span>
        </button>

        <Link
          href={accountHref}
          aria-current={isAccount ? 'page' : undefined}
          className={`relative min-h-11 min-w-11 flex flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
            isAccount ? 'text-primary-container' : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <span className="relative inline-flex">
            <User className="w-5 h-5" aria-hidden="true" />
            {session?.user && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-primary-container"
              />
            )}
          </span>
          <span className="text-[11px] font-semibold leading-none">
            {session?.user ? 'Cuenta' : 'Ingresar'}
          </span>
        </Link>
      </div>
    </nav>
  );
}
