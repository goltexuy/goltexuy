'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { JerseySize, PRODUCTS } from '@/src/lib/catalog';

export interface CartCustomization {
  dorsalEnabled: boolean;
  playerName: string;
  playerNumber: string;
  copaPatch: boolean;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  slug: string;
  name: string;
  clubLabel: string;
  badgeLabel: string;
  badgeVariant: 'celeste' | 'gold' | 'sale' | 'dark';
  image: string;
  version: 'Match Pro' | 'Fan Edition' | 'Retro Histórica' | 'Oficial';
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
    label: 'Envío Express DAC a Domicilio',
    badge: 'Más Rápido',
    description: 'Despacho en 24 a 48 hs hábiles con seguimiento online en vivo.',
    price: 220,
  },
  pickup: {
    id: 'pickup',
    label: 'Retiro Gratis en Pick-Up Pocitos (Montevideo)',
    badge: '¡Hoy Mismo!',
    description: 'Av. Brasil y 26 de Marzo • Lunes a Sábados de 14:00 a 19:30 hs.',
    price: 0,
  },
  correo: {
    id: 'correo',
    label: 'Agencia Central / Correo Uruguayo Interior',
    description: 'Retiro en la sucursal de tu ciudad o departamento (48-72 hs hábiles).',
    price: 190,
  },
};

export const FREE_SHIPPING_THRESHOLD = 8290;
export const DORSAL_PRICE = 450;
export const PATCH_PRICE = 250;

const INITIAL_CART: CartItem[] = [
  {
    cartItemId: 'uruguay-titular-2024__L__Match Pro__VALVERDE-15-patch',
    productId: 'uruguay-titular-2024',
    slug: 'uruguay-titular-2024',
    name: 'Titular 2024/25 Match Pro',
    clubLabel: 'Selección Uruguaya • AUF',
    badgeLabel: 'Match Pro',
    badgeVariant: 'celeste',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBSfuGE94kQce2Lq4uAkByTGYzxwK0HhbLEKj0j9KxVBQ3RUe68vk3Vy6xtsXOlYgZifnZtHShdJP3cIOK77uOAXrFAa7573qZrS32LlVVHppxsU39R-d6XphxBmR_70gR-No2LkdChIXx0t2U0jOpQNsvNTT6wSSVMUtctgrxNglCCAtu4dFNqevewz8yZf4i6uostj1yS8mS69ZuPpUcjRPOtTSAXfs8YzUlIUw',
    version: 'Match Pro',
    size: 'L',
    unitBasePrice: 3490,
    originalPrice: 3990,
    customization: {
      dorsalEnabled: true,
      playerName: 'VALVERDE',
      playerNumber: '15',
      copaPatch: true,
    },
    quantity: 1,
  },
  {
    cartItemId: 'penarol-aniversario-1891__M__Retro Histórica__plain',
    productId: 'penarol-aniversario-1891',
    slug: 'penarol-aniversario-1891',
    name: 'Retro Aniversario 1891',
    clubLabel: 'C.A. Peñarol • Leyendas',
    badgeLabel: 'Retro 1891',
    badgeVariant: 'gold',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCVunpeXfAdo-0H3yj5pFK-Lwt-c9Fh7m0OkyIYL9rzHQI9ojxDRljvLbK-s7DXzXnNJXhHYI0LS35dnRiP0qJpG_xEhfBrrUrle_xHflzvXLIccMH8bhVRVpUocKZbGESa9D68RaLEiib1yY34CsoMpEB8K3GarxXKkdjveoT6kLcYYKu-QKhTgEpoAAs8fRNbbCXg6ldmp-Yz3Eeg-nbChRdRak3J7Lp07e9aMA',
    version: 'Retro Histórica',
    size: 'M',
    unitBasePrice: 3590,
    quantity: 1,
  },
];

const INITIAL_FAVORITES = ['uruguay-titular-2024', 'retro-uruguay-2010-forlan'];

export function getCustomizationExtra(c?: CartCustomization): number {
  if (!c) return 0;
  return (c.dorsalEnabled ? DORSAL_PRICE : 0) + (c.copaPatch ? PATCH_PRICE : 0);
}

interface AddToCartPayload {
  productId: string;
  size: JerseySize;
  version?: 'Match Pro' | 'Fan Edition' | 'Retro Histórica' | 'Oficial';
  unitBasePrice?: number;
  customization?: CartCustomization;
  quantity?: number;
  openDrawer?: boolean;
}

interface StoreContextValue {
  cartItems: CartItem[];
  savedItems: CartItem[];
  favorites: string[];
  recentlyViewed: string[];
  isCartOpen: boolean;
  isFavoritesOpen: boolean;
  isAccountOpen: boolean;
  couponCode: string;
  appliedCoupon: string | null;
  isGiftWrap: boolean;
  shippingMethod: ShippingMethodId;
  department: string;
  locality: string;
  toastMessage: string | null;
  totalItemCount: number;
  productsSubtotal: number;
  customizationTotal: number;
  shippingCost: number;
  discountAmount: number;
  grandTotal: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  setIsCartOpen: (open: boolean) => void;
  setIsFavoritesOpen: (open: boolean) => void;
  setIsAccountOpen: (open: boolean) => void;
  setCouponCode: (code: string) => void;
  applyCoupon: (code?: string) => boolean;
  removeCoupon: () => void;
  setIsGiftWrap: (val: boolean) => void;
  setShippingMethod: (method: ShippingMethodId) => void;
  setDepartment: (dept: string) => void;
  setLocality: (loc: string) => void;
  addToCart: (payload: AddToCartPayload) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeCartItem: (cartItemId: string) => void;
  saveForLater: (cartItemId: string) => void;
  moveSavedToCart: (cartItemId: string) => void;
  updateCartItemCustomization: (cartItemId: string, customization: CartCustomization) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  recordRecentlyViewed: (productId: string) => void;
  clearRecentlyViewed: () => void;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = 'goltex_uy_store_v1';
const RECENTLY_VIEWED_KEY = 'goltex_uy_recently_viewed_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART);
  const [savedItems, setSavedItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>(INITIAL_FAVORITES);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('GOLTEX10');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>('GOLTEX10');
  const [isGiftWrap, setIsGiftWrap] = useState(true);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('dac');
  const [department, setDepartment] = useState('montevideo');
  const [locality, setLocality] = useState('Pocitos, Parque Batlle, Buceo');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.cartItems)) setCartItems(parsed.cartItems);
          if (Array.isArray(parsed.savedItems)) setSavedItems(parsed.savedItems);
          if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
          if (Array.isArray(parsed.recentlyViewed)) {
            setRecentlyViewed(parsed.recentlyViewed.filter((id: unknown) => typeof id === 'string'));
          }
          if (typeof parsed.appliedCoupon === 'string' || parsed.appliedCoupon === null) {
            setAppliedCoupon(parsed.appliedCoupon);
          }
          if (typeof parsed.isGiftWrap === 'boolean') setIsGiftWrap(parsed.isGiftWrap);
          if (parsed.shippingMethod && SHIPPING_METHODS[parsed.shippingMethod as ShippingMethodId]) {
            setShippingMethod(parsed.shippingMethod);
          }
          if (typeof parsed.department === 'string') setDepartment(parsed.department);
          if (typeof parsed.locality === 'string') setLocality(parsed.locality);
        } else {
          const recentRaw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
          if (recentRaw) {
            const recentParsed = JSON.parse(recentRaw);
            if (Array.isArray(recentParsed)) {
              setRecentlyViewed(recentParsed.filter((id: unknown) => typeof id === 'string'));
            }
          }
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cartItems,
          savedItems,
          favorites,
          recentlyViewed,
          appliedCoupon,
          isGiftWrap,
          shippingMethod,
          department,
          locality,
        })
      );
      window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(recentlyViewed));
    } catch {
      // ignore storage errors
    }
  }, [
    hydrated,
    cartItems,
    savedItems,
    favorites,
    recentlyViewed,
    appliedCoupon,
    isGiftWrap,
    shippingMethod,
    department,
    locality,
  ]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    ({
      productId,
      size,
      version,
      unitBasePrice,
      customization,
      quantity = 1,
      openDrawer = true,
    }: AddToCartPayload) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      const resolvedVersion =
        version ??
        (product.edition === 'Retro Histórica'
          ? 'Retro Histórica'
          : product.edition === 'Match Pro'
            ? 'Match Pro'
            : product.edition === 'Fan Edition'
              ? 'Fan Edition'
              : 'Oficial');

      const resolvedPrice = unitBasePrice ?? product.priceUYU;
      const customKey = customization
        ? `${customization.dorsalEnabled ? `${customization.playerName}-${customization.playerNumber}` : 'nodorsal'}-${customization.copaPatch ? 'patch' : 'nopatch'}`
        : 'plain';
      const cartItemId = `${product.id}__${size}__${resolvedVersion}__${customKey}`;

      setCartItems((prev) => {
        const existing = prev.find((item) => item.cartItemId === cartItemId);
        if (existing) {
          return prev.map((item) =>
            item.cartItemId === cartItemId
              ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            cartItemId,
            productId: product.id,
            slug: product.slug,
            name: product.shortName,
            clubLabel: `${product.club} • ${product.edition === 'Retro Histórica' ? 'Leyendas' : 'Oficial'}`,
            badgeLabel: product.badge?.text ?? resolvedVersion,
            badgeVariant: product.badge?.variant ?? 'celeste',
            image: product.image,
            version: resolvedVersion,
            size,
            unitBasePrice: resolvedPrice,
            originalPrice: product.originalPriceUYU,
            customization,
            quantity,
          },
        ];
      });

      showToast(`${product.shortName} (Talle ${size}) agregada al carrito`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: Math.max(0, Math.min(10, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback(
    (cartItemId: string) => {
      setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      showToast('Prenda eliminada del carrito');
    },
    [showToast]
  );

  const saveForLater = useCallback(
    (cartItemId: string) => {
      setCartItems((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        if (target) {
          setSavedItems((s) =>
            s.some((x) => x.cartItemId === cartItemId) ? s : [...s, target]
          );
        }
        return prev.filter((i) => i.cartItemId !== cartItemId);
      });
      showToast('Guardado para después');
    },
    [showToast]
  );

  const moveSavedToCart = useCallback(
    (cartItemId: string) => {
      setSavedItems((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        if (target) {
          setCartItems((c) =>
            c.some((x) => x.cartItemId === cartItemId) ? c : [...c, target]
          );
        }
        return prev.filter((i) => i.cartItemId !== cartItemId);
      });
      showToast('Movido de nuevo al carrito');
    },
    [showToast]
  );

  const updateCartItemCustomization = useCallback(
    (cartItemId: string, customization: CartCustomization) => {
      setCartItems((prev) =>
        prev.map((item) => (item.cartItemId === cartItemId ? { ...item, customization } : item))
      );
      showToast('Estampado actualizado');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    showToast('Carrito vaciado');
  }, [showToast]);

  const toggleFavorite = useCallback(
    (productId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? 'Quitado de favoritos' : 'Guardado en tus favoritos');
        return next;
      });
    },
    [showToast]
  );

  const recordRecentlyViewed = useCallback((productId: string) => {
    if (!PRODUCTS.some((p) => p.id === productId)) return;
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      try {
        window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    try {
      window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch {
      // ignore storage errors
    }
    showToast('Historial de vistos recientemente borrado');
  }, [showToast]);

  const applyCoupon = useCallback(
    (code?: string) => {
      const normalized = (code ?? couponCode).trim().toUpperCase();
      if (!normalized) return false;
      if (normalized === 'GOLTEX10' || normalized === 'CELESTE10' || normalized === 'HINCHA') {
        setAppliedCoupon(normalized);
        setCouponCode(normalized);
        showToast(`Cupón ${normalized} aplicado (-$500 UYU)`);
        return true;
      }
      showToast('Cupón no válido. Probá con GOLTEX10');
      return false;
    },
    [couponCode, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponCode('');
    showToast('Cupón quitado');
  }, [showToast]);

  const totalItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const productsSubtotal = cartItems.reduce(
    (acc, item) => acc + item.unitBasePrice * item.quantity,
    0
  );
  const customizationTotal = cartItems.reduce(
    (acc, item) => acc + getCustomizationExtra(item.customization) * item.quantity,
    0
  );
  const subtotalWithCustom = productsSubtotal + customizationTotal;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalWithCustom);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalWithCustom / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const rawShipping =
    cartItems.length === 0 ? 0 : remainingForFreeShipping === 0 ? 0 : SHIPPING_METHODS[shippingMethod].price;
  const discountAmount =
    cartItems.length > 0 && appliedCoupon ? Math.min(500, subtotalWithCustom) : 0;
  const grandTotal = Math.max(0, subtotalWithCustom + rawShipping - discountAmount);

  return (
    <StoreContext.Provider
      value={{
        cartItems,
        savedItems,
        favorites,
        recentlyViewed,
        isCartOpen,
        isFavoritesOpen,
        isAccountOpen,
        couponCode,
        appliedCoupon,
        isGiftWrap,
        shippingMethod,
        department,
        locality,
        toastMessage,
        totalItemCount,
        productsSubtotal,
        customizationTotal,
        shippingCost: rawShipping,
        discountAmount,
        grandTotal,
        remainingForFreeShipping,
        freeShippingProgress,
        setIsCartOpen,
        setIsFavoritesOpen,
        setIsAccountOpen,
        setCouponCode,
        applyCoupon,
        removeCoupon,
        setIsGiftWrap,
        setShippingMethod,
        setDepartment,
        setLocality,
        addToCart,
        updateQuantity,
        removeCartItem,
        saveForLater,
        moveSavedToCart,
        updateCartItemCustomization,
        clearCart,
        toggleFavorite,
        recordRecentlyViewed,
        clearRecentlyViewed,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
