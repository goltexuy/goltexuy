'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { useStore } from '@/context/StoreContext';
import { useTheme } from '@/context/ThemeContext';
import { GoltexLogo } from './GoltexLogo';
import { UserAccountMenu } from './auth/UserAccountMenu';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const SPORT_DROPDOWN_ITEMS = [
  { label: 'Fútbol', href: '/catalogo?deporte=futbol', key: 'futbol' },
  { label: 'Básquetbol', href: '/catalogo?deporte=basquet', key: 'basquet' },
  { label: 'Otros', href: '/catalogo?deporte=otro', key: 'otro' },
];

const NAV_ITEMS = [
  { label: 'Inicio', href: '/', matchKey: 'inicio' },
  { label: 'Camisetas', href: '/catalogo?tipo=camiseta', matchKey: 'camiseta' },
  { label: 'Shorts y conjuntos', href: '/catalogo?tipo=short,conjunto', matchKey: 'short,conjunto' },
  { label: 'Por deporte', href: '/catalogo', matchKey: 'deporte', dropdown: SPORT_DROPDOWN_ITEMS },
  { label: 'Retro', href: '/catalogo?coleccion=retro', matchKey: 'retro' },
  { label: 'Sorteo', href: '/sorteo', matchKey: 'sorteo' },
  { label: 'Talles', href: '/#guia-talles', matchKey: 'guia-talles' },
  { label: 'Contacto', href: '/contacto', matchKey: 'contacto' },
];

export function Header() {
  const isClient = useIsClient();
  const shouldReduceMotion = useReducedMotion();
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
  const [sportMenuOpen, setSportMenuOpen] = useState(false);
  const desktopSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      desktopSearchRef.current?.focus();
    }
  }, [searchOpen]);

  const currentTipo = searchParams.get('tipo');
  const currentDeporte = searchParams.get('deporte');
  const currentColeccion = searchParams.get('coleccion');

  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen && !sportMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setSportMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, mobileMenuOpen, sportMenuOpen]);

  const isNavActive = (matchKey: string) => {
    if (matchKey === 'inicio') return pathname === '/';
    if (matchKey === 'sorteo') return pathname === '/sorteo' || pathname.startsWith('/sorteo/');
    if (matchKey === 'contacto') return pathname === '/contacto';
    if (pathname !== '/catalogo') return false;
    if (matchKey === 'camiseta') return currentTipo === 'camiseta';
    if (matchKey === 'short,conjunto') return currentTipo === 'short,conjunto';
    if (matchKey === 'deporte') return Boolean(currentDeporte);
    if (matchKey === 'retro') return currentColeccion === 'retro';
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
    <header className="fixed top-0 left-0 w-full z-50 bg-background/95 backdrop-blur-md border-b border-border-subtle px-4 sm:px-6 lg:px-12 transition-colors duration-200 motion-reduce:transition-none">
      <div className="max-w-[1440px] mx-auto h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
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
            sizes="36px"
            className="w-9 h-9 rounded-full ring-1 ring-border-subtle transition-opacity duration-200"
          />
          <span className="text-xl sm:text-2xl font-semibold tracking-normal text-text-primary font-display group-hover:text-primary-container transition-colors">
            GOLTEX<span className="text-primary-container">.UY</span>
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center space-x-5 xl:space-x-7 text-sm font-medium min-w-0"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.matchKey);
            if (item.dropdown) {
              return (
                <div
                  key={item.matchKey}
                  className="relative"
                  onMouseEnter={() => setSportMenuOpen(true)}
                  onMouseLeave={() => setSportMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setSportMenuOpen((prev) => !prev)}
                    aria-expanded={sportMenuOpen}
                    aria-haspopup="menu"
                    className={`relative min-h-10 py-2 inline-flex items-center gap-1 transition-colors whitespace-nowrap group ${
                      active
                        ? 'text-primary-container'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span className="ds-trim-both">{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 stroke-[1.5] transition-transform duration-200 motion-reduce:transition-none ${
                        sportMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence>
                    {sportMenuOpen && (
                      <div
                        role="menu"
                        className="absolute left-0 top-full pt-2 z-50 min-w-[170px]"
                      >
                        <motion.div
                          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
                          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
                          transition={shouldReduceMotion ? { duration: 0.15, ease: MOTION_EASE } : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                          className="origin-top-left rounded-xl border border-border-subtle bg-surface-container-low shadow-xl py-1.5 backdrop-blur-md"
                        >
                          {item.dropdown.map((sub) => (
                            <Link
                              key={sub.key}
                              href={sub.href}
                              role="menuitem"
                              onClick={() => setSportMenuOpen(false)}
                              className={`min-h-10 flex items-center px-4 py-2 text-xs font-semibold transition-colors ${
                                pathname === '/catalogo' && currentDeporte === sub.key
                                  ? 'text-primary-container bg-primary-container/10'
                                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-container'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }
            return (
              <Link
                key={item.matchKey}
                href={item.href}
                className={`relative min-h-10 py-2 inline-flex items-center transition-colors whitespace-nowrap group ${
                  active
                    ? 'text-primary-container'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="ds-trim-both">{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-primary-container rounded-full"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[2px] origin-left scale-x-0 bg-primary-container rounded-full transition-transform duration-300 hover-fine:group-hover:scale-x-100 motion-reduce:transition-none motion-reduce:transform-none"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Buscar camisetas"
            aria-expanded={searchOpen}
            className="min-w-11 min-h-11 p-2 rounded-full text-text-secondary hover:text-primary-container hover:bg-surface-container transition-colors duration-200 flex items-center justify-center"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsFavoritesOpen(true)}
            title="Favoritos"
            aria-label="Ver favoritos"
            className="hidden sm:flex group relative min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container hover:bg-surface-container transition-colors duration-200 items-center justify-center"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
            {isClient && isHydrated && favorites.length > 0 && (
              <span className="absolute top-1 right-1 bg-surface-container-high text-primary font-mono font-medium text-[10px] w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            title="Carrito de compras"
            aria-label="Abrir carrito de compras"
            className="group relative min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container hover:bg-surface-container transition-colors duration-200 flex items-center justify-center"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
            <span className="absolute top-1 right-1 bg-primary-container text-on-primary font-mono font-medium text-[10px] w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
              {isClient && isHydrated ? totalItemCount : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={theme === 'light'}
            className="hidden sm:flex min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container hover:bg-surface-container transition-colors duration-200 items-center justify-center"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
            )}
          </button>

          <div className="hidden sm:flex items-center">
            {session?.user ? (
              <UserAccountMenu />
            ) : (
              <Link
                href="/login"
                aria-label="Iniciar sesión"
                title="Iniciar sesión"
                className="relative min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container hover:bg-surface-container transition-colors duration-200 flex items-center justify-center"
              >
                <User className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden min-w-11 min-h-11 p-2 rounded-lg text-text-secondary hover:text-primary-container transition-colors flex items-center justify-center"
            aria-label="Abrir menú"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="max-w-[1440px] mx-auto pt-3 pb-1 border-t border-border-subtle/50 mt-3">
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
            <input
              ref={desktopSearchRef}
              type="text"
              name="q"
              autoComplete="off"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar camisetas, clubes o talles"
              aria-label="Buscar productos"
              className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/80 text-base sm:text-[13px] px-4 py-2.5 rounded-lg pl-10 pr-24 border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container focus-visible:border-primary-container transition-colors"
            />
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-9 px-3.5 py-1.5 rounded bg-primary-container text-on-primary text-xs font-semibold hover:bg-surface-tint transition-colors"
            >
              Buscar
            </button>
          </form>
        </div>
      )}

      {/* Mobile / Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden pt-3 pb-3 mt-3 space-y-3 border-t border-border-subtle max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              name="q"
              autoComplete="off"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar camisetas, clubes o talles"
              aria-label="Buscar productos"
              className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/80 text-base sm:text-[13px] px-4 py-2.5 rounded-lg pl-10 border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
            />
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
          </form>
          <div className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => {
              if (item.dropdown) {
                return (
                  <React.Fragment key={item.matchKey}>
                    {item.dropdown.map((sub) => {
                      const subActive =
                        pathname === '/catalogo' && currentDeporte === sub.key;
                      return (
                        <Link
                          key={sub.key}
                          href={sub.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`min-h-11 inline-flex items-center text-xs px-3.5 py-2 rounded-lg whitespace-nowrap ${
                            subActive
                              ? 'bg-primary-container text-on-primary font-bold'
                              : 'bg-surface-container text-text-secondary hover:text-text-primary font-semibold'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </React.Fragment>
                );
              }
              const active = isNavActive(item.matchKey);
              return (
                <Link
                  key={item.matchKey}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-11 inline-flex items-center text-xs px-3.5 py-2 rounded-lg whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary font-bold'
                      : 'bg-surface-container text-text-secondary hover:text-text-primary font-semibold'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={session?.user ? '/cuenta' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-11 inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-primary-container hover:text-text-primary font-semibold"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              {session?.user ? 'Mi cuenta' : 'Ingresar'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsFavoritesOpen(true);
              }}
              className="sm:hidden min-h-11 inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-text-secondary hover:text-text-primary font-semibold"
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              Favoritos{isClient && isHydrated && favorites.length > 0 ? ` (${favorites.length})` : ''}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              className="sm:hidden min-h-11 inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-md whitespace-nowrap bg-surface-container text-text-secondary hover:text-text-primary font-semibold"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  Modo claro
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Modo oscuro
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
