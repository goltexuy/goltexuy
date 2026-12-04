import type { JerseySize, Product } from '@/lib/catalog';

export interface CartCustomization {
  dorsalEnabled: boolean;
  playerName: string;
  playerNumber: string;
  copaPatch: boolean;
}

export type CartProductVersion =
  | 'Versión Jugador'
  | 'Versión Hincha'
  | 'Retro Histórica'
  | 'Estándar';

export interface CartItem {
  cartItemId: string;
  productId: string;
  slug: string;
  name: string;
  clubLabel: string;
  badgeLabel: string;
  badgeVariant: 'celeste' | 'gold' | 'sale' | 'dark';
  image: string;
  version: CartProductVersion;
  size: JerseySize;
  unitBasePrice: number;
  originalPrice?: number;
  customization?: CartCustomization;
  quantity: number;
}

export type ShippingMethodId = 'dac' | 'pickup' | 'correo';

export const SHIPPING_METHODS: Record<
  ShippingMethodId,
  { id: ShippingMethodId; label: string; badge?: string; description: string; price: number }
> = {
  dac: {
    id: 'dac',
    label: 'Envío por Agencia (DAC / Mirtrans)',
    badge: '19 Deptos',
    description:
      'Despachos a Montevideo e Interior con número de seguimiento y comprobante apenas sale el paquete.',
    price: 220,
  },
  pickup: {
    id: 'pickup',
    label: 'Montevideo — Entrega / Retiro o Cadetería a coordinar',
    badge: 'Montevideo',
    description:
      'Coordinamos retiro o envío por cadetería/agencia en Montevideo tras confirmar stock por WhatsApp.',
    price: 0,
  },
  correo: {
    id: 'correo',
    label: 'Correo Uruguayo (Interior 19 departamentos)',
    description:
      'Despacho a todo el país con código de seguimiento y comprobante compartido por WhatsApp.',
    price: 190,
  },
};

export const FREE_SHIPPING_THRESHOLD = 8290;
export const DORSAL_PRICE = 450;
export const PATCH_PRICE = 250;
export const MAX_ITEM_QUANTITY = 10;

export interface AddToCartPayload {
  productId: string;
  product?: Product;
  size: JerseySize;
  version?: CartProductVersion;
  unitBasePrice?: number;
  customization?: CartCustomization;
  quantity?: number;
  openDrawer?: boolean;
}

export interface CartSummary {
  totalItemCount: number;
  productsSubtotal: number;
  customizationTotal: number;
  shippingCost: number;
  grandTotal: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
}

/** Calculates the extra cost in UYU for dorsal and copa patch customization. */
export function getCustomizationExtra(c?: CartCustomization): number {
  if (!c) return 0;
  return (c.dorsalEnabled ? DORSAL_PRICE : 0) + (c.copaPatch ? PATCH_PRICE : 0);
}

/** Resolves the canonical jersey version from an explicit override or product edition. */
export function resolveProductVersion(
  product: Product,
  override?: CartItem['version']
): CartItem['version'] {
  if (override) return override;
  if (product.edition === 'Retro Histórica') return 'Retro Histórica';
  if (product.edition === 'Versión Jugador') return 'Versión Jugador';
  if (product.edition === 'Versión Hincha') return 'Versión Hincha';
  return 'Estándar';
}

/** Builds a deterministic composite key for a cart line item. */
export function buildCartItemId(
  productId: string,
  size: JerseySize,
  version: CartItem['version'],
  customization?: CartCustomization
): string {
  const customKey = customization
    ? `${customization.dorsalEnabled ? `${customization.playerName}-${customization.playerNumber}` : 'nodorsal'}-${customization.copaPatch ? 'patch' : 'nopatch'}`
    : 'plain';
  return `${productId}__${size}__${version}__${customKey}`;
}

/** Returns a new cart array with the product added or merged up to MAX_ITEM_QUANTITY. */
export function addOrMergeCartItem(
  items: CartItem[],
  product: Product,
  input: Omit<AddToCartPayload, 'productId' | 'openDrawer'>
): CartItem[] {
  const resolvedVersion = resolveProductVersion(product, input.version);
  const resolvedPrice = input.unitBasePrice ?? product.priceUYU;
  const quantity = input.quantity ?? 1;
  const cartItemId = buildCartItemId(
    product.id,
    input.size,
    resolvedVersion,
    input.customization
  );

  const existing = items.find((item) => item.cartItemId === cartItemId);
  if (existing) {
    return items.map((item) =>
      item.cartItemId === cartItemId
        ? { ...item, quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + quantity) }
        : item
    );
  }

  return [
    ...items,
    {
      cartItemId,
      productId: product.id,
      slug: product.slug,
      name: product.shortName,
      clubLabel: `${product.club} • ${product.edition === 'Retro Histórica' ? 'Leyendas' : resolvedVersion}`,
      badgeLabel: product.badge?.text ?? resolvedVersion,
      badgeVariant: product.badge?.variant ?? 'celeste',
      image: product.image,
      version: resolvedVersion,
      size: input.size,
      unitBasePrice: resolvedPrice,
      originalPrice: product.originalPriceUYU,
      customization: input.customization,
      quantity,
    },
  ];
}

/** Updates a cart item's quantity and removes it if quantity drops to 0. */
export function updateCartItemQuantity(
  items: CartItem[],
  cartItemId: string,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.cartItemId === cartItemId
        ? {
            ...item,
            quantity: Math.max(0, Math.min(MAX_ITEM_QUANTITY, item.quantity + delta)),
          }
        : item
    )
    .filter((item) => item.quantity > 0);
}

/** Computes all cart totals, customization extras, and free-shipping progress. */
export function calculateCartSummary(
  items: CartItem[],
  shippingMethod: ShippingMethodId
): CartSummary {
  const totalItemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const productsSubtotal = items.reduce(
    (acc, item) => acc + item.unitBasePrice * item.quantity,
    0
  );
  const customizationTotal = items.reduce(
    (acc, item) => acc + getCustomizationExtra(item.customization) * item.quantity,
    0
  );
  const subtotalWithCustom = productsSubtotal + customizationTotal;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotalWithCustom
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalWithCustom / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const shippingCost =
    items.length === 0
      ? 0
      : remainingForFreeShipping === 0
        ? 0
        : SHIPPING_METHODS[shippingMethod].price;
  const grandTotal = Math.max(0, subtotalWithCustom + shippingCost);

  return {
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
  };
}
