'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatUYUShort } from '@/lib/catalog';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';

export interface ConfirmedOrderSnapshot {
  orderCode: string;
  total: number;
  itemsCount: number;
  paymentLabel: string;
  deptName: string;
  methodLabel: string;
  buyerName: string;
  buyerEmail: string;
  whatsappUrl: string;
}

export function CheckoutSuccessView({
  confirmedOrder,
  onWhatsAppHandoff,
  onEditOrder,
}: {
  confirmedOrder: ConfirmedOrderSnapshot;
  onWhatsAppHandoff?: () => void;
  onEditOrder?: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const firstName = confirmedOrder.buyerName.trim().split(' ')[0] || 'Crack';

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, transform: 'translate3d(0, 16px, 0)' }
      }
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.15, ease: MOTION_EASE }
          : { duration: MOTION_DURATION.base, ease: MOTION_EASE }
      }
      className="max-w-[780px] mx-auto bg-pitch-card border border-primary-container/30 rounded-xl p-6 sm:p-10 shadow-2xl space-y-6"
    >
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-primary-container/20 text-primary-container flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </div>
        <span className="px-3 py-1 rounded bg-gold-edition/15 text-gold-edition text-xs font-semibold">
          ¡Pedido recibido! • Goltex.uy
        </span>
        <h2 className="font-display text-[36px] uppercase text-text-primary leading-none font-bold">
          ¡Solicitud lista, {firstName}!
        </h2>
        <p className="text-[14px] text-text-secondary max-w-md text-pretty">
          Ahora confirmamos stock, talle y promociones vigentes por WhatsApp; recién después coordinamos el pago y compartimos el número de seguimiento apenas salga tu paquete.
        </p>
      </div>

      <div className="bg-surface-container-low rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
        <div>
          <span className="text-xs text-text-secondary font-semibold block">
            Número de Pedido
          </span>
          <span className="font-mono text-[16px] text-primary-container font-bold">
            #{confirmedOrder.orderCode}
          </span>
        </div>
        <div>
          <span className="text-xs text-text-secondary font-semibold block">
            Total Estimado
          </span>
          <span className="font-display text-[22px] text-text-primary font-bold tabular-nums">
            {formatUYUShort(confirmedOrder.total)} UYU
          </span>
        </div>
        <div>
          <span className="text-xs text-text-secondary font-semibold block">
            Método de Pago
          </span>
          <span className="text-text-primary font-medium">{confirmedOrder.paymentLabel}</span>
        </div>
        <div>
          <span className="text-xs text-text-secondary font-semibold block">
            Despacho a {confirmedOrder.deptName}
          </span>
          <span className="text-text-primary font-medium">{confirmedOrder.methodLabel}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          href={confirmedOrder.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onWhatsAppHandoff?.()}
          className="min-h-12 px-6 py-3 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[20px] font-bold transition-colors flex items-center justify-center text-center gap-2 shadow-lg"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          Confirmar Stock y Pagar por WhatsApp
        </a>
        {onEditOrder && (
          <button
            type="button"
            onClick={onEditOrder}
            className="min-h-12 px-6 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[20px] font-bold transition-colors"
          >
            Editar pedido
          </button>
        )}
        <Link
          href="/catalogo"
          className="min-h-12 px-6 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[20px] font-bold transition-colors flex items-center gap-2"
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          Seguir Explorando
        </Link>
        <Link
          href="/"
          className="min-h-12 px-6 py-3 rounded-xl bg-transparent border border-border-subtle hover:bg-surface-container text-text-primary font-display text-[20px] font-bold transition-colors"
        >
          Volver al Inicio
        </Link>
      </div>
    </motion.div>
  );
}
