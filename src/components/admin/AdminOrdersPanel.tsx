'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, MessageCircle, XCircle } from 'lucide-react';
import type { OrderDTO, OrderStatus } from '@/lib/order-types';
import { ORDER_STATUS_LABELS } from '@/lib/order-types';
import { formatUYUShort } from '@/lib/catalog';

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  INQUIRY: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  PENDING_PAYMENT: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  NOT_COMPLETED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const TRANSITION_BUTTON_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  INQUIRY: {
    label: 'Consulta',
    className: 'bg-surface-container text-text-secondary',
  },
  PENDING_PAYMENT: {
    label: 'Pasar a Pendiente de pago',
    className:
      'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40',
  },
  CONFIRMED: {
    label: 'Confirmar pago',
    className:
      'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/40',
  },
  NOT_COMPLETED: {
    label: 'Pedido no realizado',
    className:
      'bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/35',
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

const VALID_ORDER_STATUSES = new Set<string>([
  'ALL',
  'INQUIRY',
  'PENDING_PAYMENT',
  'CONFIRMED',
  'NOT_COMPLETED',
]);

export function AdminOrdersPanel({
  initialOrders,
}: {
  initialOrders: OrderDTO[];
}) {
  const isClient = useIsClient();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>(() => {
    const raw = searchParams.get('orderStatus');
    return raw && VALID_ORDER_STATUSES.has(raw) ? (raw as 'ALL' | OrderStatus) : 'ALL';
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const handleSelectStatusFilter = (nextFilter: 'ALL' | OrderStatus) => {
    setStatusFilter(nextFilter);
    const params = new URLSearchParams(searchParams.toString());
    if (nextFilter === 'ALL') params.delete('orderStatus');
    else params.set('orderStatus', nextFilter);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const counts = useMemo(() => {
    const map: Record<OrderStatus, number> = {
      INQUIRY: 0,
      PENDING_PAYMENT: 0,
      CONFIRMED: 0,
      NOT_COMPLETED: 0,
    };
    for (const order of orders) {
      map[order.status] += 1;
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleTransition = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { order?: OrderDTO; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'No se pudo actualizar el estado de la orden.');
      }
      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? data.order! : item)),
      );
      setFeedback({
        type: 'ok',
        text: `Orden ${data.order.orderCode} actualizada a "${data.order.statusLabel}".`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al actualizar la orden.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary uppercase tracking-wider font-semibold">
            <span>Consultas</span>
            <MessageCircle className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-text-primary mt-2 tabular-nums">
            {counts.INQUIRY}
          </p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary uppercase tracking-wider font-semibold">
            <span>Pendiente de pago</span>
            <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-text-primary mt-2 tabular-nums">
            {counts.PENDING_PAYMENT}
          </p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary uppercase tracking-wider font-semibold">
            <span>Confirmadas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-text-primary mt-2 tabular-nums">
            {counts.CONFIRMED}
          </p>
        </div>
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary uppercase tracking-wider font-semibold">
            <span>No realizadas</span>
            <XCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-text-primary mt-2 tabular-nums">
            {counts.NOT_COMPLETED}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'ALL', label: `Todas (${orders.length})` },
            { key: 'INQUIRY', label: `Consulta (${counts.INQUIRY})` },
            { key: 'PENDING_PAYMENT', label: `Pendiente de pago (${counts.PENDING_PAYMENT})` },
            { key: 'CONFIRMED', label: `Confirmada (${counts.CONFIRMED})` },
            { key: 'NOT_COMPLETED', label: `No realizado (${counts.NOT_COMPLETED})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={statusFilter === tab.key}
            onClick={() => handleSelectStatusFilter(tab.key)}
            className={`min-h-10 px-4 py-2 rounded-lg text-[13px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
              statusFilter === tab.key
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          aria-live="polite"
          className={`rounded-xl px-4 py-3 text-sm border ${
            feedback.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Lista de órdenes */}
      {filteredOrders.length === 0 ? (
        <div className="bg-pitch-card border border-border-subtle rounded-xl p-8 text-center text-text-secondary text-sm">
          No hay órdenes en este estado todavía.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-pitch-card border border-border-subtle rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 [content-visibility:auto] [contain-intrinsic-size:auto_120px]"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-text-primary">
                    {order.orderCode}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGE_CLASSES[order.status]}`}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {isClient
                      ? new Intl.DateTimeFormat('es-UY', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        }).format(new Date(order.createdAt))
                      : order.createdAt.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>

                <p className="text-sm text-text-primary font-medium">
                  {order.buyerName || 'Cliente sin nombre'}
                  {order.buyerPhone ? ` • ${order.buyerPhone}` : ''}
                  {order.buyerEmail ? ` • ${order.buyerEmail}` : ''}
                </p>

                <p className="text-xs text-text-secondary">
                  {order.department || 'Sin departamento'}
                  {order.locality ? ` (${order.locality})` : ''} •{' '}
                  {order.shippingMethod || 'Envío a coordinar'} •{' '}
                  {order.paymentMethod || 'Pago a coordinar'}
                </p>

                <p className="text-xs text-text-secondary">
                  {order.items
                    .map((item) => `${item.quantity}x ${item.name} (${item.size})`)
                    .join(', ')}{' '}
                  — <strong className="text-text-primary tabular-nums">{formatUYUShort(order.totalUyu)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {order.allowedNextStatuses.length === 0 ? (
                  <span className="text-xs text-text-secondary italic">
                    Estado final
                  </span>
                ) : (
                  order.allowedNextStatuses.map((nextStatus) => {
                    const meta = TRANSITION_BUTTON_META[nextStatus];
                    return (
                      <button
                        key={nextStatus}
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleTransition(order.id, nextStatus)}
                        className={`min-h-10 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${meta.className}`}
                      >
                        {meta.label}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
