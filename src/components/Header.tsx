'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useTheme } from '@/context/ThemeContext';
import { GoltexLogo } from './GoltexLogo';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const NAV_ITEMS = [
  { label: 'INICIO', href: '/', matchKey: 'inicio' },
  { label: 'CATÁLOGO', href: '/catalogo', matchKey: 'catalogo' },
  { label: 'LA CELESTE', href: '/catalogo?comp=seleccion-uruguaya', matchKey: 'seleccion-uruguaya' },
  { label: 'CLUBES', href: '/catalogo?comp=auf-clausura', matchKey: 'auf-clausura' },
  { label: 'RETROS', href: '/catalogo?comp=retro-clasicas', matchKey: 'retro-clasicas' },
  { label: 'TALLES', href: '/#guia-talles', matchKey: 'guia-talles' },
  { label: 'CONTACTO', href: '/contacto', matchKey: 'contacto' },
];

export function Header() {
  const isClient = useIsClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const {
    isHydrated,
    totalItemCount,
    favorites,
    setIsCartOpen,
    setIsFavoritesOpen,
  } = useStore();
  const { theme, toggleTheme } = useTheme();
  const [searchValue, setSearchValue] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentComp = searchParams.get('comp');

  const isNavActive = (matchKey: string) => {
    if (matchKey === 'inicio') return pathname === '/';
    if (matchKey === 'contacto') return pathname === '/contacto';
    if (matchKey === 'destacada') return pathname.startsWith('/producto');
    if (matchKey === 'catalogo') return pathname === '/catalogo' && !currentComp;
    if (pathname === '/catalogo' && currentComp === matchKey) return true;
    return false;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (trimmed) {
      router.push(`/catalogo?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/catalogo');
    }
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-background/95 backdrop-blur-md border-b border-border-subtle px-4 sm:px-5 lg:px-14 py-3 sm:py-3.5 transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="GOLTEX.UY — Inicio"
          className="flex items-center gap-2.5 sm:gap-3 group shrink-0"
        >
          <GoltexLogo
            variant="circular"
            surface={theme}
            priority
            sizes="40px"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shadow-[0_0_12px_rgba(56,182,255,0.4)] transform group-hover:scale-110 transition-transform duration-300"
          />
          <span className="text-xl sm:text-2xl font-bold tracking-wider text-text-primary font-space group-hover:text-primary-container transition-colors">
            GOLTEX<span className="text-primary-container">.UY</span>
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center space-x-6 lg:space-x-7 text-xs font-bold tracking-[0.16em]"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.matchKey);
            return (
              <Link
                key={item.matchKey}
                href={item.href}
                className={`relative py-1 transition-colors whitespace-nowrap group ${
                  active
                    ? 'text-primary-container'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="ds-trim-both">{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[2.5px] bg-primary-container rounded-full shadow-[0_0_8px_#38b6ff]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[2px] origin-left scale-x-0 bg-primary-container rounded-full transition-transform duration-300 group-hover:scale-x-100"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Buscar camisetas"
            aria-expanded={searchOpen}
            className="min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:scale-110 active:scale-95 transition-transform duration-200 flex items-center justify-center"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsFavoritesOpen(true)}
            title="Favoritos"
            aria-label="Ver favoritos"
            className="hidden sm:flex group relative min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:scale-110 active:scale-95 transition-transform duration-200 items-center justify-center"
          >
            <Heart className="w-5 h-5" aria-hidden="true" />
            {isClient && isHydrated && favorites.length > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-surface-container-high text-primary font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            title="Carrito de compras"
            aria-label="Abrir carrito de compras"
            className="group relative min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:scale-110 active:scale-95 transition-transform duration-200 flex items-center justify-center"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span className="absolute top-0.5 right-0.5 bg-primary-container text-on-primary font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center tabular-nums shadow-[0_0_8px_rgba(56,182,255,0.7)] group-hover:scale-125 group-hover:rotate-12 transition-transform duration-200">
              {isClient && isHydrated ? totalItemCount : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={theme === 'light'}
            className="hidden sm:flex min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:scale-110 active:scale-95 transition-transform duration-200 items-center justify-center"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href={session?.user ? '/cuenta' : '/login'}
            aria-label={session?.user ? 'Mi Cuenta' : 'Iniciar sesión'}
            title={session?.user ? `Mi Cuenta (${session.user.name || session.user.email})` : 'Iniciar sesión'}
            className="hidden sm:flex relative min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:scale-110 active:scale-95 transition-transform duration-200 items-center justify-center"
          >
            <User className="w-5 h-5" aria-hidden="true" />
            {session?.user && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-container shadow-[0_0_6px_#38b6ff]"
              />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container transition-colors flex items-center justify-center"
            aria-label="Abrir menú"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Desktop Search Bar */}
      {searchOpen && (
        <div className="hidden md:block max-w-[1440px] mx-auto pt-3 pb-1 border-t border-border-subtle/50 mt-3">
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar por club, selección, jugador, talle..."
              aria-label="Buscar camisetas"
              autoFocus
              className="w-full bg-surface-container-low text-text-primary placeholder:text-text-muted text-[13px] px-4 py-2.5 rounded-lg pl-10 pr-20 border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-colors"
            />
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 rounded bg-primary-container text-on-primary text-[11px] font-bold uppercase tracking-wider hover:bg-surface-tint transition-colors"
            >
              Buscar
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden pt-3 pb-2 mt-3 space-y-3 border-t border-border-subtle">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar club, selección, jugador..."
              aria-label="Buscar camisetas"
              className="w-full bg-surface-container-low text-text-primary placeholder:text-text-muted text-[13px] px-4 py-2.5 rounded-lg pl-10 border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          </form>
          <div className="flex flex-wrap gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.matchKey);
              return (
                <Link
                  key={item.matchKey}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-10 inline-flex items-center text-[11px] tracking-[0.12em] uppercase px-3 py-2 rounded-md whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary font-extrabold'
                      : 'bg-surface-container text-text-secondary hover:text-text-primary font-bold'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={session?.user ? '/cuenta' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-11 inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-primary-container hover:text-text-primary font-bold"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              {session?.user ? 'MI CUENTA' : 'INGRESAR'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsFavoritesOpen(true);
              }}
              className="sm:hidden min-h-11 inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-text-secondary hover:text-text-primary font-bold"
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              FAVORITOS{isClient && isHydrated && favorites.length > 0 ? ` (${favorites.length})` : ''}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              className="sm:hidden min-h-11 inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-text-secondary hover:text-text-primary font-bold"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  MODO CLARO
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  MODO OSCURO
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
