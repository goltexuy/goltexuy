import crypto from "node:crypto";
import { OrderStatus, Prisma } from "@/generated/prisma/client";
import {
  DORSAL_PRICE,
  FREE_SHIPPING_THRESHOLD,
  PATCH_PRICE,
  SHIPPING_METHODS,
} from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_ORDER_TRANSITIONS,
  canTransitionOrderStatus,
  ORDER_STATUS_LABELS,
  type OrderDTO,
  type OrderItemInput,
} from "@/lib/order-types";
import { encryptField, decryptField } from "@/lib/encryption";

export {
  ALLOWED_ORDER_TRANSITIONS,
  canTransitionOrderStatus,
  ORDER_STATUS_LABELS,
  type OrderDTO,
  type OrderItemInput,
  type OrderStatus,
};

export class OrderError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "OrderError";
    this.statusCode = statusCode;
  }
}

export interface CreateOrderInput {
  orderCode?: string;
  userId?: string | null;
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
    buyerPhone: decryptField(row.buyerPhone) ?? '',
    department: row.department,
    locality: row.locality,
    address: decryptField(row.address) ?? '',
    docCi: decryptField(row.docCi) ?? '',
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
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `GLTX-${year}-${suffix}`;
}

function validateOrderItems(rawItems: OrderItemInput[]): OrderItemInput[] {
  return rawItems.map((item, idx) => {
    if (!item || typeof item !== "object") {
      throw new OrderError(`El producto #${idx + 1} de la orden es inválido.`, 400);
    }
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const size = typeof item.size === "string" ? item.size.trim() : "";
    const productId =
      typeof item.productId === "string" ? item.productId.trim() : "";
    const quantity = Number(item.quantity);
    const unitPriceUyu = Number(item.unitPriceUyu);

    if (!name || !size || !productId) {
      throw new OrderError(
        `El producto #${idx + 1} debe incluir id, nombre y talle.`,
        400,
      );
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new OrderError(`Cantidad inválida en el producto "${name}".`, 400);
    }
    if (!Number.isFinite(unitPriceUyu) || unitPriceUyu < 0 || unitPriceUyu > 500_000) {
      throw new OrderError(`Precio inválido en el producto "${name}".`, 400);
    }

    return {
      productId: productId.slice(0, 100),
      name: name.slice(0, 200),
      size: size.slice(0, 20),
      quantity,
      unitPriceUyu: Math.round(unitPriceUyu),
      ...(item.customization && typeof item.customization === "object"
        ? {
            customization: {
              dorsalEnabled: Boolean(item.customization.dorsalEnabled),
              playerName:
                typeof item.customization.playerName === "string"
                  ? item.customization.playerName.trim().slice(0, 32)
                  : undefined,
              playerNumber:
                typeof item.customization.playerNumber === "string"
                  ? item.customization.playerNumber.trim().slice(0, 8)
                  : undefined,
              copaPatch: Boolean(item.customization.copaPatch),
            },
          }
        : {}),
    };
  });
}

export async function createOrderInquiry(input: CreateOrderInput): Promise<OrderDTO> {
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    throw new OrderError("La orden debe incluir entre 1 y 50 productos.", 400);
  }
  if (!Number.isFinite(input.totalUyu) || input.totalUyu < 0 || input.totalUyu > 2_147_483_647) {
    throw new OrderError("El total en UYU no es válido.", 400);
  }

  const sanitizedItems = validateOrderItems(input.items);

  // Verify unit prices against active DB catalog (matching id, slug, or uid)
  const productIds = Array.from(new Set(sanitizedItems.map((i) => i.productId)));
  const dbProducts = await prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { id: { in: productIds } },
        { slug: { in: productIds } },
        { uid: { in: productIds } },
      ],
    },
    select: { id: true, slug: true, uid: true, price_uyu: true },
  });
  const dbPriceByKey = new Map<string, number>();
  for (const p of dbProducts) {
    if (typeof p.price_uyu === "number" && p.price_uyu > 0) {
      dbPriceByKey.set(p.id, p.price_uyu);
      if (p.slug) dbPriceByKey.set(p.slug, p.price_uyu);
      dbPriceByKey.set(p.uid, p.price_uyu);
    }
  }

  const verifiedItems = sanitizedItems.map((item) => {
    const dbPrice = dbPriceByKey.get(item.productId);
    if (dbPrice === undefined) {
      throw new OrderError(
        "Alguno de los productos del pedido no está disponible o ya no se encuentra activo.",
        400
      );
    }
    const extra =
      (item.customization?.dorsalEnabled ? DORSAL_PRICE : 0) +
      (item.customization?.copaPatch ? PATCH_PRICE : 0);
    return {
      ...item,
      unitPriceUyu: dbPrice + extra,
    };
  });

  const computedItemsSubtotal = verifiedItems.reduce(
    (sum, item) => sum + item.unitPriceUyu * item.quantity,
    0
  );
  const rawShipping = (input.shippingMethod ?? "").trim();
  const matchedShipping = Object.values(SHIPPING_METHODS).find(
    (m) => m.id === rawShipping || m.label === rawShipping
  );
  const shippingFeeUyu =
    computedItemsSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : (matchedShipping?.price ?? 0);
  const safeTotalUyu = Math.min(
    2_147_483_647,
    Math.max(0, Math.round(computedItemsSubtotal + shippingFeeUyu))
  );
  const orderCode = generateOrderCode();

  try {
    const created = await prisma.order.create({
      data: {
        orderCode,
        status: "INQUIRY",
        userId: input.userId?.trim() || null,
        buyerName: (input.buyerName ?? "").trim().slice(0, 160),
        buyerEmail: (input.buyerEmail ?? "").trim().slice(0, 200),
        buyerPhone: encryptField((input.buyerPhone ?? "").trim().slice(0, 60)) ?? undefined,
        department: (input.department ?? "").trim().slice(0, 80),
        locality: (input.locality ?? "").trim().slice(0, 120),
        address: encryptField((input.address ?? "").trim().slice(0, 500)) ?? undefined,
        docCi: encryptField((input.docCi ?? "").trim().slice(0, 40)) ?? undefined,
        shippingMethod: (input.shippingMethod ?? "").trim().slice(0, 60),
        paymentMethod: (input.paymentMethod ?? "").trim().slice(0, 60),
        notes: (input.notes ?? "").trim().slice(0, 1000),
        totalUyu: safeTotalUyu,
        items: verifiedItems as unknown as Prisma.InputJsonValue,
        zernioVisitorId: input.zernioVisitorId?.trim().slice(0, 120) || null,
        zernioEventId: input.zernioEventId?.trim().slice(0, 120) || null,
      },
    });

    return toOrderDTO(created);
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? (err as { code?: unknown }).code
        : undefined;
    if (code === "P2002") {
      throw new OrderError("Ya existe una orden registrada con ese código.", 409);
    }
    if (code === "P2003") {
      throw new OrderError("La sesión de usuario ya no es válida.", 401);
    }
    throw err;
  }
}

export async function listOrders(
  status?: OrderStatus,
  options: { take?: number; skip?: number } = {},
): Promise<OrderDTO[]> {
  const take = typeof options.take === "number" ? Math.min(Math.max(options.take, 1), 200) : 100;
  const skip = typeof options.skip === "number" ? Math.max(options.skip, 0) : 0;

  const rows = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take,
    skip,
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
  try {
    const updated = await prisma.order.update({
      where: { id, status: existing.status },
      data: {
        status: nextStatus,
        ...(nextStatus === "PENDING_PAYMENT" ? { pendingPaymentAt: now } : {}),
        ...(nextStatus === "CONFIRMED" ? { confirmedAt: now } : {}),
        ...(nextStatus === "NOT_COMPLETED" ? { notCompletedAt: now } : {}),
      },
    });

    return toOrderDTO(updated);
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? (err as { code?: unknown }).code
        : undefined;
    if (code === "P2025") {
      throw new OrderError("La orden cambió de estado concurrentemente.", 409);
    }
    throw err;
  }
}
