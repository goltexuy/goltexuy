export type OrderStatus =
  | "INQUIRY"
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "NOT_COMPLETED";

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
