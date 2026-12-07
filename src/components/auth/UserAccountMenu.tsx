'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import {
  ChevronDown,
  KeyRound,
  LogOut,
  Package,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';

interface UserAccountMenuProps {
  compact?: boolean;
}

export function UserAccountMenu({ compact = false }: UserAccountMenuProps) {
  const { data: session } = useSession();
  const shouldReduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      return;
    }

    const items = menuRef.current
      ? Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'))
      : [];
    if (items.length === 0) return;

    e.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex = 0;

    if (e.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = items.length - 1;
    }

    items[nextIndex]?.focus();
  };

  if (!session?.user) {
    return null;
  }

  const displayName = session.user.name || session.user.email || 'Mi Cuenta';
  const isAdmin = session.user.role === 'ADMIN';

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Menú de cuenta"
        className="min-h-11 min-w-11 px-2 sm:px-2.5 py-1.5 rounded-full bg-surface-container/80 border border-border-subtle hover:border-primary-container/60 text-text-primary flex items-center gap-2 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
      >
        {session.user.image ? (
          <Image
            src={session.user.image}
            alt={displayName}
            width={28}
            height={28}
            className="w-7 h-7 rounded-full object-cover ring-1 ring-primary-container/50 shrink-0"
          />
        ) : (
          <span className="w-7 h-7 rounded-full bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
            <UserIcon className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
        {!compact && (
          <span className="hidden lg:inline text-xs font-semibold max-w-[120px] truncate">
            {displayName.split(' ')[0]}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-secondary transition-transform duration-150 motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label="Opciones de cuenta"
            onKeyDown={handleMenuKeyDown}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.96)' }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15, ease: MOTION_EASE }
                : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }
            }
            className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl bg-pitch-card border border-border-subtle shadow-2xl overflow-hidden z-50"
          >
          {/* ArchitectUI UserBox-inspired Header */}
          <div className="p-4 bg-gradient-to-br from-surface-container to-pitch-deep border-b border-border-subtle flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={displayName}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-container/40 shrink-0"
                />
              ) : (
                <span className="w-10 h-10 rounded-full bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-text-primary truncate">{displayName}</p>
                <p className="text-xs text-text-secondary truncate">{session.user.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-container/15 text-primary-container">
                  {isAdmin ? (
                    'Administrador'
                  ) : (
                    <>
                      Cliente <span translate="no">Goltex</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="p-2 space-y-1">
            <Link
              href="/cuenta"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="min-h-11 px-3 py-2 rounded-xl text-sm font-medium text-text-primary hover:bg-surface-container flex items-center gap-2.5 transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <UserIcon className="w-4 h-4 text-primary-container" aria-hidden="true" />
              <span>Mi Cuenta y Envíos</span>
            </Link>

            <Link
              href="/cuenta#account-orders-heading"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="min-h-11 px-3 py-2 rounded-xl text-sm font-medium text-text-primary hover:bg-surface-container flex items-center gap-2.5 transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <Package className="w-4 h-4 text-primary-container" aria-hidden="true" />
              <span>Mis Pedidos</span>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="min-h-11 px-3 py-2 rounded-xl text-sm font-semibold text-primary-container hover:bg-surface-container flex items-center gap-2.5 transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Panel de Administración</span>
              </Link>
            )}

            <Link
              href="/recuperar-contrasena"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="min-h-11 px-3 py-2 rounded-xl text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-container flex items-center gap-2.5 transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>Cambiar contraseña</span>
            </Link>
          </div>

          <div className="p-2 border-t border-border-subtle">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                signOut({ callbackUrl: '/' });
              }}
              className="w-full min-h-11 px-3 py-2 rounded-xl text-sm font-semibold text-sale-badge hover:bg-sale-badge/10 flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
