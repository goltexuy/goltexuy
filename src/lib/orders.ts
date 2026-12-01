import { OrderStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type { OrderStatus };

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  INQUIRY: "Consulta",
  PENDING_PAYMENT: "Pendiente de pago",
  CONFIRMED: "Confirmada",
  NOT_COMPLETED: "Pedido no realizado",
};

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  INQUIRY: ["PENDING_PAYMENT", "NOT_COMPLETED"],
  PENDING_PAYMENT: ["CONFIRMED", "NOT_COMPLETED"],
  CONFIRMED: [],
  NOT_COMPLETED: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}

export class OrderError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "OrderError";
    this.statusCode = statusCode;
  }
}

export interface OrderItemInput {
  productId: string;
  name: string;
  size: string;
  quantity: number;
  unitPriceUyu: number;
  customization?: {
    dorsalEnabled?: boolean;
    playerName?: string;
    playerNumber?: string;
    copaPatch?: boolean;
  };
}

export interface CreateOrderInput {
  orderCode?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  department?: string;
  locality?: string;
  address?: string;
  docCi?: string;
  shippingMethod?: string;
  paymentMethod?: string;
  notes?: string;
  totalUyu: number;
  items: OrderItemInput[];
  zernioVisitorId?: string | null;
  zernioEventId?: string | null;
}

export interface OrderDTO {
  id: string;
  orderCode: string;
  status: OrderStatus;
  statusLabel: string;
  allowedNextStatuses: readonly OrderStatus[];
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  department: string;
  locality: string;
  address: string;
  docCi: string;
  shippingMethod: string;
  paymentMethod: string;
  notes: string;
  totalUyu: number;
  items: OrderItemInput[];
  zernioVisitorId: string | null;
  zernioEventId: string | null;
  pendingPaymentAt: string | null;
  confirmedAt: string | null;
  notCompletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function toOrderDTO(row: {
  id: string;
  orderCode: string;
  status: OrderStatus;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  department: string;
  locality: string;
  address: string;
  docCi: string;
  shippingMethod: string;
  paymentMethod: string;
  notes: string;
  totalUyu: number;
  items: Prisma.JsonValue;
  zernioVisitorId: string | null;
  zernioEventId: string | null;
  pendingPaymentAt: Date | null;
  confirmedAt: Date | null;
  notCompletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): OrderDTO {
  return {
    id: row.id,
    orderCode: row.orderCode,
    status: row.status,
    statusLabel: ORDER_STATUS_LABELS[row.status],
    allowedNextStatuses: ALLOWED_ORDER_TRANSITIONS[row.status],
    buyerName: row.buyerName,
    buyerEmail: row.buyerEmail,
    buyerPhone: row.buyerPhone,
    department: row.department,
    locality: row.locality,
    address: row.address,
    docCi: row.docCi,
    shippingMethod: row.shippingMethod,
    paymentMethod: row.paymentMethod,
    notes: row.notes,
    totalUyu: row.totalUyu,
    items: Array.isArray(row.items) ? (row.items as unknown as OrderItemInput[]) : [],
    zernioVisitorId: row.zernioVisitorId,
    zernioEventId: row.zernioEventId,
    pendingPaymentAt: row.pendingPaymentAt?.toISOString() ?? null,
    confirmedAt: row.confirmedAt?.toISOString() ?? null,
    notCompletedAt: row.notCompletedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `GLTX-${year}-${suffix}`;
}

export async function createOrderInquiry(input: CreateOrderInput): Promise<OrderDTO> {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new OrderError("La orden debe incluir al menos un producto.", 400);
  }
  if (!Number.isFinite(input.totalUyu) || input.totalUyu < 0) {
    throw new OrderError("El total en UYU no es válido.", 400);
  }

  const orderCode = input.orderCode?.trim() || generateOrderCode();

  const created = await prisma.order.create({
    data: {
      orderCode,
      status: "INQUIRY",
      buyerName: (input.buyerName ?? "").trim().slice(0, 160),
      buyerEmail: (input.buyerEmail ?? "").trim().slice(0, 200),
      buyerPhone: (input.buyerPhone ?? "").trim().slice(0, 60),
      department: (input.department ?? "").trim().slice(0, 80),
      locality: (input.locality ?? "").trim().slice(0, 120),
      address: (input.address ?? "").trim(),
      docCi: (input.docCi ?? "").trim().slice(0, 40),
      shippingMethod: (input.shippingMethod ?? "").trim().slice(0, 60),
      paymentMethod: (input.paymentMethod ?? "").trim().slice(0, 60),
      notes: (input.notes ?? "").trim(),
      totalUyu: Math.round(input.totalUyu),
      items: input.items as unknown as Prisma.InputJsonValue,
      zernioVisitorId: input.zernioVisitorId?.trim() || null,
      zernioEventId: input.zernioEventId?.trim() || null,
    },
  });

  return toOrderDTO(created);
}

export async function listOrders(status?: OrderStatus): Promise<OrderDTO[]> {
  const rows = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toOrderDTO);
}

export async function transitionOrderStatus(
  id: string,
  nextStatus: OrderStatus,
): Promise<OrderDTO> {
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    throw new OrderError("Orden no encontrada.", 404);
  }

  if (!canTransitionOrderStatus(existing.status, nextStatus)) {
    throw new OrderError(
      `Transición inválida: no se puede pasar de "${ORDER_STATUS_LABELS[existing.status]}" a "${ORDER_STATUS_LABELS[nextStatus]}".`,
      409,
    );
  }

  const now = new Date();
  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: nextStatus,
      ...(nextStatus === "PENDING_PAYMENT" ? { pendingPaymentAt: now } : {}),
      ...(nextStatus === "CONFIRMED" ? { confirmedAt: now } : {}),
      ...(nextStatus === "NOT_COMPLETED" ? { notCompletedAt: now } : {}),
    },
  });

  return toOrderDTO(updated);
}
