'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Truck,
  BadgeCheck,
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const NAV_ITEMS = [
  { label: 'Inicio', href: '/', matchKey: 'inicio' },
  { label: 'Catálogo', href: '/catalogo', matchKey: 'catalogo' },
  { label: 'Camisetas de Clubes', href: '/catalogo?comp=auf-clausura', matchKey: 'auf-clausura' },
  { label: 'Selección Uruguaya', href: '/catalogo?comp=seleccion-uruguaya', matchKey: 'seleccion-uruguaya' },
  { label: 'Ediciones Retro', href: '/catalogo?comp=retro-clasicas', matchKey: 'retro-clasicas' },
  { label: 'Conjuntos & Shorts', href: '/catalogo?comp=conjuntos', matchKey: 'conjuntos' },
  { label: 'Personalizadas', href: '/#personalizacion', matchKey: 'personalizadas' },
  { label: 'Destacada Oficial', href: '/producto/uruguay-titular-2024', matchKey: 'destacada' },
];

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { totalItemCount, favorites, setIsCartOpen, setIsFavoritesOpen, setIsAccountOpen } =
    useStore();
  const [searchValue, setSearchValue] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentComp = searchParams.get('comp');

  const isNavActive = (matchKey: string) => {
    if (matchKey === 'inicio') return pathname === '/';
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
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-pitch-deep/95 backdrop-blur-md border-b border-border-subtle/50">
      {/* Slim Top Announcement Bar */}
      <div className="w-full bg-surface-container-lowest px-5 py-1.5 text-center">
        <div className="max-w-[1360px] mx-auto flex items-center justify-center gap-2 font-sans text-[11px] font-bold tracking-[0.08em] text-primary uppercase">
          <Truck className="w-3.5 h-3.5 text-primary-container shrink-0" />
          <span className="truncate">
            Envíos a todo Uruguay • 3 cuotas sin interés • Camisetas oficiales y retro
          </span>
          <BadgeCheck className="w-3.5 h-3.5 text-primary-container shrink-0" />
        </div>
      </div>

      {/* Main Header Row */}
      <div className="h-18 sm:h-20 max-w-[1360px] mx-auto px-5 flex items-center justify-between gap-4 sm:gap-8">
        {/* Brand Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.02] whitespace-nowrap shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-goltex.png"
              alt="Goltex.uy"
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-contain shrink-0 ring-2 ring-primary-container/30 shadow-[0_0_12px_rgba(56,182,255,0.3)] group-hover:shadow-[0_0_20px_rgba(56,182,255,0.5)] transition-all"
            />
            <span className="font-display text-[28px] sm:text-[32px] leading-none font-bold tracking-wider text-text-primary uppercase transition-colors group-hover:text-primary-container">
              GOLTEX<span className="text-primary-container">.UY</span>
            </span>
          </Link>
        </div>

        {/* Center Search Bar */}
        <div className="hidden md:flex flex-1 max-w-xl mx-2">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Buscar por club, selección, jugador, talle..."
              aria-label="Buscar camisetas"
              className="w-full bg-surface-container-low text-text-primary placeholder:text-text-muted text-[13px] px-4 py-2.5 rounded-lg pl-10 border border-border-subtle/50 focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-all"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-container transition-colors"
            >
              <Search className="w-[17px] h-[17px]" />
            </button>
          </form>
        </div>

        {/* Right Actions Zone */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsFavoritesOpen(true)}
            title="Favoritos"
            aria-label="Ver favoritos"
            className="group relative p-2 rounded-full text-on-surface-variant hover:text-primary-container hover:bg-primary-container/10 hover:ring-1 hover:ring-primary-container/30 transition-all flex items-center justify-center"
          >
            <Heart className="w-[22px] h-[22px] transition-transform group-hover:scale-110" />
            <span className="absolute -top-0.5 -right-0.5 bg-surface-container text-primary-container text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums shadow-sm">
              {favorites.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            title="Carrito de compras"
            aria-label="Abrir carrito de compras"
            className="group relative p-2 rounded-full text-on-surface-variant hover:text-primary-container hover:bg-primary-container/10 hover:ring-1 hover:ring-primary-container/30 transition-all flex items-center justify-center"
          >
            <ShoppingBag className="w-[22px] h-[22px] transition-transform group-hover:scale-110" />
            <span className="absolute -top-0.5 -right-0.5 bg-primary-container text-on-primary-container text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums shadow-md">
              {totalItemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsAccountOpen(true)}
            className="group hidden sm:flex items-center gap-2 text-on-surface-variant hover:text-text-primary p-1.5 pr-2.5 rounded-full hover:bg-primary-container/10 hover:ring-1 hover:ring-primary-container/30 transition-all whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow">
              <User className="w-[17px] h-[17px] text-on-primary" />
            </span>
            <span className="text-[12px] font-semibold tracking-[0.05em] hidden lg:inline group-hover:text-primary-container transition-colors">
              Mi Cuenta
            </span>
          </button>
        </div>
      </div>

      {/* Category Navigation Strip */}
      <div className="w-full bg-pitch-card px-5 border-t border-border-subtle/40">
        <div className="max-w-[1360px] mx-auto">
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-2 overflow-x-auto py-1.5 no-scrollbar"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.matchKey);
              return (
                <Link
                  key={item.matchKey}
                  href={item.href}
                  className={`group relative text-[12px] tracking-[0.06em] uppercase px-3.5 py-1.5 rounded whitespace-nowrap shrink-0 transition-all duration-200 flex items-center ${
                    active
                      ? 'bg-primary-container text-pitch-deep font-bold shadow-sm'
                      : 'text-text-secondary hover:text-text-primary font-semibold hover:-translate-y-0.5'
                  }`}
                >
                  <span className="relative z-10">{item.label}</span>
                  {!active && (
                    <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-primary-container transition-all duration-300 ease-out group-hover:w-full rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-3 space-y-3 border-t border-border-subtle/40">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Buscar club, selección, jugador..."
                  className="w-full bg-surface-container-low text-text-primary placeholder:text-text-muted text-[13px] px-4 py-2.5 rounded-lg pl-10 focus:outline-none focus:ring-1 focus:ring-primary-container"
                />
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              </form>
              <div className="flex flex-wrap gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(item.matchKey);
                  return (
                    <Link
                      key={item.matchKey}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-[12px] uppercase px-3 py-2 rounded whitespace-nowrap ${
                        active
                          ? 'bg-primary-container text-pitch-deep font-bold'
                          : 'bg-surface-container text-text-secondary hover:text-text-primary font-semibold'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
