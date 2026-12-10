'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Package,
  ImageOff,
  Tag,
  AlertTriangle,
  ShoppingBag,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import type { AdminProductDTO } from '@/lib/admin-products';
import type { OrderDTO } from '@/lib/order-types';
import { formatUYUShort } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';
import { GoltexLogo } from '@/components/GoltexLogo';
import { AdminOrdersPanel } from '@/components/admin/AdminOrdersPanel';
import { UserAccountMenu } from '@/components/auth/UserAccountMenu';

const COLLECTION_LABELS: Record<string, string> = {
  todas: 'Todas las colecciones',
  selecciones: 'Selecciones',
  'clubes-uy': 'Clubes uruguayos',
  'clubes-int': 'Clubes internacionales',
  retro: 'Retro',
  actual: 'Actual',
};

export function AdminDashboard({
  initialProducts,
  initialOrders = [],
}: {
  initialProducts: AdminProductDTO[];
  initialOrders?: OrderDTO[];
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'products' | 'orders'>(() =>
    searchParams.get('tab') === 'orders' ? 'orders' : 'products'
  );
  const [products, setProducts] = useState<AdminProductDTO[]>(initialProducts);
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [collectionFilter, setCollectionFilter] = useState(
    () => searchParams.get('collection') ?? 'todas'
  );
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(() => {
    const raw = searchParams.get('status');
    return raw === 'active' || raw === 'inactive' ? raw : 'all';
  });
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProductDTO | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const updateUrlParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (!deleteTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeleteTarget(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deleteTarget]);

  const stats = useMemo(() => {
    const active = products.filter((p) => p.active).length;
    const noPrice = products.filter((p) => !p.price_uyu || p.price_uyu <= 0).length;
    const noImage = products.filter(
      (p) => p.images.length === 0 && !p.image_link.trim()
    ).length;
    return {
      total: products.length,
      active,
      inactive: products.length - active,
      noPrice,
      noImage,
    };
  }, [products]);

  const orderStats = useMemo(() => {
    const total = initialOrders.length;
    const confirmed = initialOrders.filter((o) => o.status === 'CONFIRMED');
    const pending = initialOrders.filter(
      (o) => o.status === 'INQUIRY' || o.status === 'PENDING_PAYMENT'
    ).length;
    const confirmedRevenueUyu = confirmed.reduce((sum, o) => sum + o.totalUyu, 0);
    const confirmedPct = total > 0 ? Math.round((confirmed.length / total) * 100) : 0;
    return {
      total,
      confirmedCount: confirmed.length,
      pending,
      confirmedRevenueUyu,
      confirmedPct,
    };
  }, [initialOrders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (collectionFilter !== 'todas' && p.collection !== collectionFilter) return false;
      if (statusFilter === 'active' && !p.active) return false;
      if (statusFilter === 'inactive' && p.active) return false;
      if (q) {
        const hay = `${p.title} ${p.id} ${p.slug} ${p.team} ${p.brand} ${p.season}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, collectionFilter, statusFilter]);

  const handleToggleActive = async (product: AdminProductDTO) => {
    setBusyUid(product.uid);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${product.uid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !product.active }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'No se pudo actualizar el estado.');
      }
      setProducts((prev) =>
        prev.map((item) => (item.uid === product.uid ? json.product : item))
      );
      setFeedback({
        type: 'ok',
        text: `${product.title} ahora está ${json.product.active ? 'activo' : 'inactivo'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al actualizar.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyUid(deleteTarget.uid);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.uid}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'No se pudo eliminar el producto.');
      }
      setProducts((prev) => prev.filter((item) => item.uid !== deleteTarget.uid));
      setFeedback({
        type: 'ok',
        text: `Producto "${deleteTarget.title}" eliminado de PostgreSQL.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al eliminar.',
      });
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <GoltexLogo
            variant="circular"
            surface="dark"
            sizes="48px"
            className="w-12 h-12 ring-2 ring-primary-container/30"
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary-container font-bold">
              Panel de Administración • Prisma PostgreSQL
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary mt-1">
              {activeTab === 'products' ? 'Gestión de Productos' : 'Gestión de Órdenes'}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Secciones del panel"
            className="inline-flex rounded-lg bg-surface-container p-1 border border-border-subtle"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              onClick={() => {
                setActiveTab('products');
                updateUrlParams({ tab: null });
              }}
              className={`min-h-10 px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                activeTab === 'products'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Productos ({products.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => {
                setActiveTab('orders');
                updateUrlParams({ tab: 'orders' });
              }}
              className={`min-h-10 px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                activeTab === 'orders'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Órdenes ({initialOrders.length})
            </button>
          </div>
          <a
            href="/api/admin/subscribers?format=csv"
            download="suscriptores-club-goltex.csv"
            className="min-h-10 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-[13px] font-semibold transition-colors inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            Exportar suscriptores CSV
          </a>
          <Link
            href="/catalogo"
            className="min-h-10 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-[13px] font-semibold transition-colors inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            Ver Tienda
          </Link>
          <Link
            href="/admin/productos/nuevo"
            className="min-h-11 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-[13px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2 shadow focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Nuevo Producto
          </Link>
          <UserAccountMenu compact />
        </div>
      </div>

      {/* ArchitectUI-inspired Executive Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">Órdenes registradas</p>
            <p className="font-display text-3xl font-bold text-text-primary mt-1 tabular-nums">
              {orderStats.total}
            </p>
            <p className="text-xs text-text-secondary mt-0.5">
              {orderStats.pending} activas por coordinar
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">Ingresos confirmados</p>
            <p className="font-display text-3xl font-bold text-primary-container mt-1 tabular-nums">
              $ {formatUYUShort(orderStats.confirmedRevenueUyu)}
            </p>
            <p className="text-xs text-text-secondary mt-0.5">
              {orderStats.confirmedCount} pedidos confirmados
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-text-secondary">Tasa de confirmación</p>
            <span className="font-display text-xl font-bold text-text-primary tabular-nums">
              {orderStats.confirmedPct}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-primary-container to-emerald-400 transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                transform: `scaleX(${Math.max(0, Math.min(100, orderStats.confirmedPct)) / 100})`,
              }}
            />
          </div>
          <p className="text-xs text-text-secondary">
            Proporción de consultas convertidas en venta
          </p>
        </div>
      </div>

      {activeTab === 'orders' ? (
        <AdminOrdersPanel initialOrders={initialOrders} />
      ) : (
        <>
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-text-secondary text-[12px] font-medium">
            <span>Total en DB</span>
            <Package className="w-4 h-4 text-primary-container" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-text-primary mt-1 tabular-nums">
            {stats.total}
          </p>
          <p className="text-[12px] text-text-secondary mt-0.5">
            {stats.active} activos • {stats.inactive} inactivos
          </p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-text-secondary text-[12px] font-medium">
            <span>Activos en Tienda</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-emerald-400 mt-1 tabular-nums">
            {stats.active}
          </p>
          <p className="text-[12px] text-text-secondary mt-0.5">Visibles en catálogo</p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-text-secondary text-[12px] font-medium">
            <span>Sin Precio UYU</span>
            <Tag className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-amber-400 mt-1 tabular-nums">
            {stats.noPrice}
          </p>
          <p className="text-[12px] text-text-secondary mt-0.5">Usan fallback en tienda</p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-text-secondary text-[12px] font-medium">
            <span>Sin Imagen</span>
            <ImageOff className="w-4 h-4 text-rose-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-rose-400 mt-1 tabular-nums">
            {stats.noImage}
          </p>
          <p className="text-[12px] text-text-secondary mt-0.5">Usan placeholder SVG</p>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          aria-live="polite"
          className={`px-4 py-3 rounded-xl border text-[13px] font-medium flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline opacity-80 hover:opacity-100 rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-pitch-card border border-border-subtle rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <label htmlFor="admin-products-search" className="sr-only">
            Buscar productos
          </label>
          <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="admin-products-search"
            name="q"
            type="text"
            autoComplete="off"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              updateUrlParams({ q: val.trim() ? val : null });
            }}
            placeholder="Buscar por título, SKU, slug, equipo o marca…"
            className="w-full min-h-11 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[13px] pl-9 pr-4 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="admin-collection-filter" className="sr-only">
            Filtrar por colección
          </label>
          <select
            id="admin-collection-filter"
            name="collection"
            value={collectionFilter}
            onChange={(e) => {
              const val = e.target.value;
              setCollectionFilter(val);
              updateUrlParams({ collection: val === 'todas' ? null : val });
            }}
            className="min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            {Object.entries(COLLECTION_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor="admin-status-filter" className="sr-only">
            Filtrar por estado
          </label>
          <select
            id="admin-status-filter"
            name="status"
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value as 'all' | 'active' | 'inactive';
              setStatusFilter(val);
              updateUrlParams({ status: val === 'all' ? null : val });
            }}
            className="min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Solo activos</option>
            <option value="inactive">Solo inactivos</option>
          </select>
          <span className="text-[12px] text-text-secondary px-2 tabular-nums">
            {filtered.length} resultados
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-pitch-card border border-border-subtle rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-container-lowest/70 text-[11px] uppercase tracking-wider text-text-secondary">
                <th className="py-3 px-4">Producto</th>
                <th className="py-3 px-4">Categoría / Equipo</th>
                <th className="py-3 px-4">Precios</th>
                <th className="py-3 px-4">Talles</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60 text-[13px]">
              {filtered.map((product) => {
                const thumb =
                  product.images[0]?.url ||
                  product.image_link ||
                  '/images/jersey-placeholder.svg';
                const isBusy = busyUid === product.uid;

                return (
                  <tr
                    key={product.uid}
                    className="hover:bg-surface-container/40 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_72px]"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[260px]">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-surface-container-lowest border border-border-subtle shrink-0">
                          <JerseyImage
                            src={thumb}
                            alt={product.title}
                            compact
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/productos/${product.uid}`}
                            className="font-semibold text-text-primary hover:text-primary-container transition-colors block truncate max-w-[280px] rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                          >
                            {product.title}
                          </Link>
                          <p className="text-[11px] text-text-secondary font-mono truncate max-w-[280px]">
                            {product.id} • /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container text-[11px] font-semibold uppercase text-text-secondary">
                          {product.collection || 'actual'}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container-lowest text-[11px] font-medium text-text-secondary">
                          {product.product_type || 'camiseta'} • {product.sport || 'futbol'}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-primary mt-1">
                        {product.team || '—'}{' '}
                        {product.season ? (
                          <span className="text-text-secondary">({product.season})</span>
                        ) : null}
                      </p>
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {(() => {
                        const baseDigits = (product.price || '').replace(/[^\d]/g, '');
                        const basePrice =
                          product.price_uyu && product.price_uyu > 0
                            ? product.price_uyu
                            : baseDigits
                              ? Number.parseInt(baseDigits, 10)
                              : 0;
                        const saleDigits = (product.sale_price || '').replace(/[^\d]/g, '');
                        const salePriceNum = saleDigits
                          ? Number.parseInt(saleDigits, 10)
                          : 0;
                        const hasActiveSale =
                          basePrice > 0 && salePriceNum > 0 && salePriceNum < basePrice;
                        const discountPct = hasActiveSale
                          ? Math.round(((basePrice - salePriceNum) / basePrice) * 100)
                          : 0;

                        if (basePrice <= 0) {
                          return (
                            <span className="text-amber-400 text-[12px] font-medium">
                              Sin precio
                            </span>
                          );
                        }

                        if (hasActiveSale) {
                          return (
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-primary-container">
                                  {formatUYUShort(salePriceNum)}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-sale-badge/20 text-sale-badge text-[10px] font-bold">
                                  -{discountPct}%
                                </span>
                              </div>
                              <div className="text-[11px] text-text-secondary">
                                Publicado:{' '}
                                <span className="line-through">
                                  {formatUYUShort(basePrice)}
                                </span>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-0.5">
                            <span className="font-bold text-text-primary">
                              {formatUYUShort(basePrice)}
                            </span>
                            {salePriceNum > 0 && (
                              <div className="text-[11px] text-amber-300">
                                Oferta inválida ({formatUYUShort(salePriceNum)})
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4 text-[12px] text-text-secondary">
                      {product.size || <span className="text-text-secondary">—</span>}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(product)}
                        className={`min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                          product.active
                            ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'bg-zinc-700/50 text-zinc-200 hover:bg-zinc-700/70'
                        }`}
                      >
                        {product.active ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Activo
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> Inactivo
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/productos/${product.uid}`}
                          aria-label={`Editar ${product.title}`}
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-text-secondary transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                          title="Editar producto"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <Link
                          href={`/producto/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ver ${product.title} en tienda`}
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                          title="Ver en tienda"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Eliminar ${product.title}`}
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container hover:bg-rose-600 text-text-secondary hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-secondary">
                    No se encontraron productos con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-dialog-title"
        >
          <div className="bg-pitch-card border border-border-subtle rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="delete-product-dialog-title"
                  className="font-display text-xl font-bold text-text-primary uppercase"
                >
                  Eliminar producto
                </h2>
                <p className="text-[13px] text-text-secondary mt-1">
                  ¿Estás seguro de eliminar{' '}
                  <strong className="text-text-primary">{deleteTarget.title}</strong>?
                  Esta acción eliminará el registro y sus imágenes asociadas en PostgreSQL.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-10 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary text-[13px] font-semibold focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={busyUid === deleteTarget.uid}
                onClick={handleConfirmDelete}
                className="min-h-10 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[13px] font-bold disabled:opacity-50 inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                {busyUid === deleteTarget.uid && (
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                )}
                <span>{busyUid === deleteTarget.uid ? 'Eliminando…' : 'Sí, eliminar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
