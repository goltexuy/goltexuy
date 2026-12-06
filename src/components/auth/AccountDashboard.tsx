'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { LogOut, Package, ShieldCheck, ShoppingBag, CheckCircle2, User as UserIcon, Loader2 } from 'lucide-react';
import { formatUYU } from '@/lib/catalog';
import { useAccessibleFormValidation } from './useAccessibleFormValidation';

export interface AccountOrderSummary {
  id: string;
  orderCode: string;
  status: string;
  totalUyu: number;
  shippingMethod: string;
  paymentMethod: string;
  department: string;
  itemsCount: number;
  createdAt: string;
}

export interface AccountProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  phone: string;
  department: string;
  locality: string;
  address: string;
  docCi: string;
  orders: AccountOrderSummary[];
}

const ORDER_STATUS_BADGES: Record<string, { label: string; className: string }> = {
  INQUIRY: {
    label: 'Consulta iniciada',
    className: 'bg-primary-container/15 text-primary-container border-primary-container/30',
  },
  PENDING_PAYMENT: {
    label: 'Pendiente de pago',
    className: 'bg-gold-edition/15 text-gold-edition border-gold-edition/30',
  },
  CONFIRMED: {
    label: 'Confirmado',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  NOT_COMPLETED: {
    label: 'No completado',
    className: 'bg-surface-container text-text-secondary border-border-subtle',
  },
};

const emptySubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function AccountDashboard({ initialProfile }: { initialProfile: AccountProfileData }) {
  const isClient = useIsClient();
  const { update } = useSession();
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormValidation(formRef);

  const [name, setName] = useState(initialProfile.name);
  const [phone, setPhone] = useState(initialProfile.phone);
  const [department, setDepartment] = useState(initialProfile.department);
  const [locality, setLocality] = useState(initialProfile.locality);
  const [address, setAddress] = useState(initialProfile.address);
  const [docCi, setDocCi] = useState(initialProfile.docCi);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const confirmedOrdersCount = initialProfile.orders.filter(
    (o) => o.status === 'CONFIRMED'
  ).length;
  const totalSpentUyu = initialProfile.orders
    .filter((o) => o.status === 'CONFIRMED')
    .reduce((sum, o) => sum + o.totalUyu, 0);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      form.querySelector<HTMLElement>(':invalid')?.focus();
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          department: department.trim(),
          locality: locality.trim(),
          address: address.trim(),
          docCi: docCi.trim(),
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setSaveError(data.error || 'No pudimos guardar tus datos.');
        setIsSaving(false);
        return;
      }

      await update({ name: name.trim() });
      setSaveMessage('Tus datos de envío se guardaron correctamente.');
      setIsSaving(false);
    } catch {
      setSaveError('Ocurrió un error de conexión al guardar.');
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pt-28 pb-16 px-4 sm:px-6 space-y-8">
      {/* Header de cuenta */}
      <div className="bg-pitch-card border border-border-subtle rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {initialProfile.image ? (
            <Image
              src={initialProfile.image}
              alt={name || initialProfile.email}
              width={56}
              height={56}
              className="w-14 h-14 rounded-full object-cover ring-2 ring-primary-container/40"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center ring-2 ring-primary-container/30 text-primary-container">
              <UserIcon className="w-7 h-7" aria-hidden="true" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-3xl uppercase font-bold text-text-primary leading-none text-balance">
                {name || 'Mi Cuenta'}
              </h1>
              {initialProfile.role === 'ADMIN' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-primary-container/15 text-primary-container border border-primary-container/30">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Admin
                </span>
              )}
            </div>
            <p className="text-sm text-text-secondary mt-1">{initialProfile.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {initialProfile.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="min-h-11 px-4 py-2 rounded-xl bg-surface-container border border-border-subtle text-sm font-semibold text-text-primary hover:border-primary-container transition-colors inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <ShieldCheck className="w-4 h-4 text-primary-container" aria-hidden="true" />
              Panel Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="min-h-11 px-4 py-2 rounded-xl bg-surface-container border border-border-subtle text-sm font-semibold text-text-primary hover:border-sale-badge/60 hover:text-sale-badge transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">Pedidos registrados</p>
            <p className="font-display text-3xl font-bold text-text-primary mt-1 tabular-nums">
              {initialProfile.orders.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">Pedidos confirmados</p>
            <p className="font-display text-3xl font-bold text-emerald-400 mt-1 tabular-nums">
              {confirmedOrdersCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">Compras confirmadas</p>
            <p className="font-display text-3xl font-bold text-primary-container mt-1 tabular-nums">
              {formatUYU(totalSpentUyu)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-surface-container text-primary-container flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Datos personales y envío */}
        <section
          aria-labelledby="account-profile-heading"
          className="lg:col-span-6 bg-pitch-card border border-border-subtle rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2
              id="account-profile-heading"
              className="font-display text-2xl uppercase font-bold text-text-primary"
            >
              Datos para envíos
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Los usamos para precargar tu carrito cuando coordines por WhatsApp.
            </p>
          </div>

          {saveError && (
            <div
              role="alert"
              className="rounded-xl border border-sale-badge/40 bg-sale-badge/10 px-4 py-3 text-sm text-text-primary"
            >
              {saveError}
            </div>
          )}

          {saveMessage && (
            <div
              role="status"
              className="rounded-xl border border-primary-container/40 bg-primary-container/10 px-4 py-3 text-sm text-text-primary"
            >
              {saveMessage}
            </div>
          )}

          <form
            ref={formRef}
            method="POST"
            onSubmit={handleSave}
            className="space-y-4"
            aria-labelledby="account-profile-heading"
          >
            <div className="ds-field-group flex flex-col gap-1.5">
              <label
                htmlFor="account-name"
                className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary"
              >
                Nombre completo <span aria-hidden="true" className="text-primary-container">*</span>
              </label>
              <input
                id="account-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre completo…"
                autoComplete="name"
                minLength={2}
                maxLength={160}
                required
                data-error="account-name-error"
                className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
              <p id="account-name-error" className="ds-field-error text-xs text-sale-badge font-medium">
                Ingresá tu nombre completo (al menos 2 caracteres).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="account-phone"
                  className="text-xs font-bold uppercase tracking-wider text-text-secondary"
                >
                  Celular / WhatsApp
                </label>
                <input
                  id="account-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="099 123 456…"
                  autoComplete="tel"
                  className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="account-ci"
                  className="text-xs font-bold uppercase tracking-wider text-text-secondary"
                >
                  Cédula (para DAC / agencia)
                </label>
                <input
                  id="account-ci"
                  name="docCi"
                  type="text"
                  inputMode="numeric"
                  value={docCi}
                  onChange={(e) => setDocCi(e.target.value)}
                  placeholder="4.123.456-7…"
                  autoComplete="off"
                  className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="account-department"
                  className="text-xs font-bold uppercase tracking-wider text-text-secondary"
                >
                  Departamento
                </label>
                <input
                  id="account-department"
                  name="department"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Montevideo, Canelones…"
                  autoComplete="address-level1"
                  className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="account-locality"
                  className="text-xs font-bold uppercase tracking-wider text-text-secondary"
                >
                  Localidad / Barrio
                </label>
                <input
                  id="account-locality"
                  name="locality"
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Pocitos, Centro…"
                  autoComplete="address-level2"
                  className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="account-address"
                className="text-xs font-bold uppercase tracking-wider text-text-secondary"
              >
                Dirección habitual
              </label>
              <textarea
                id="account-address"
                name="address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle, número, esquina y apartamento…"
                autoComplete="street-address"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-12 px-5 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-xl uppercase font-bold tracking-wide hover:bg-surface-tint transition-colors disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              {isSaving && (
                <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              )}
              <span>{isSaving ? 'Guardando…' : 'Guardar cambios'}</span>
            </button>
          </form>
        </section>

        {/* Historial de pedidos */}
        <section
          aria-labelledby="account-orders-heading"
          className="lg:col-span-6 bg-pitch-card border border-border-subtle rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="account-orders-heading"
                className="font-display text-2xl uppercase font-bold text-text-primary scroll-mt-[116px] sm:scroll-mt-[152px]"
              >
                Mis pedidos
              </h2>
              <p className="text-sm text-text-secondary mt-1">
                Consultas y compras asociadas a tu cuenta.
              </p>
            </div>
            <Package className="w-6 h-6 text-primary-container shrink-0" aria-hidden="true" />
          </div>

          {initialProfile.orders.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low border border-border-subtle p-6 text-center space-y-3">
              <p className="text-sm text-text-secondary">
                Todavía no registraste pedidos con esta cuenta.
              </p>
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-xl bg-primary-container text-pitch-deep font-display text-lg uppercase font-bold hover:bg-surface-tint transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {initialProfile.orders.map((order) => {
                const badge = ORDER_STATUS_BADGES[order.status] ?? ORDER_STATUS_BADGES.INQUIRY;
                return (
                  <li
                    key={order.id}
                    className="rounded-xl bg-surface-container-low border border-border-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-bold text-text-primary">
                          #{order.orderCode}
                        </span>
                        <span
                          className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary">
                        {isClient
                          ? new Intl.DateTimeFormat('es-UY', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            }).format(new Date(order.createdAt))
                          : order.createdAt.slice(0, 10)}{' '}
                        • {order.itemsCount} {order.itemsCount === 1 ? 'camiseta' : 'camisetas'}
                        {order.department ? ` • ${order.department}` : ''}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-display text-xl font-bold text-text-primary tabular-nums">
                        {formatUYU(order.totalUyu)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
