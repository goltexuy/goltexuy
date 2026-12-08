'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { MotionConfig } from 'motion/react';
import { Product } from '@/lib/catalog';
import {
  AddToCartPayload,
  CartCustomization,
  CartItem,
  DORSAL_PRICE,
  FREE_SHIPPING_THRESHOLD,
  PATCH_PRICE,
  SHIPPING_METHODS,
  ShippingMethodId,
  addOrMergeCartItem,
  calculateCartSummary,
  getCustomizationExtra,
  updateCartItemQuantity,
} from '@/lib/cart';
import { trackMetaAddToCart } from '@/lib/meta-pixel';

export type { CartCustomization, CartItem, ShippingMethodId };
export {
  SHIPPING_METHODS,
  FREE_SHIPPING_THRESHOLD,
  DORSAL_PRICE,
  PATCH_PRICE,
  getCustomizationExtra,
};

interface StoreContextValue {
  products: Product[];
  cartItems: CartItem[];
  savedItems: CartItem[];
  favorites: string[];
  recentlyViewed: string[];
  isCartOpen: boolean;
  isFavoritesOpen: boolean;
  isAccountOpen: boolean;
  isGiftWrap: boolean;
  shippingMethod: ShippingMethodId;
  department: string;
  locality: string;
  toastMessage: string | null;
  isHydrated: boolean;
  totalItemCount: number;
  productsSubtotal: number;
  customizationTotal: number;
  shippingCost: number;
  grandTotal: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  setIsCartOpen: (open: boolean) => void;
  setIsFavoritesOpen: (open: boolean) => void;
  setIsAccountOpen: (open: boolean) => void;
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
  lastRemovedItem: CartItem | null;
  undoRemoveCartItem: () => void;
  toggleFavorite: (productId: string) => void;
  recordRecentlyViewed: (productId: string) => void;
  clearRecentlyViewed: () => void;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = 'goltex_uy_store_v1';
const RECENTLY_VIEWED_KEY = 'goltex_uy_recently_viewed_v1';

export function StoreProvider({
  children,
  initialProducts = [],
}: {
  children: React.ReactNode;
  initialProducts?: Product[];
}) {
  const [fetchedProducts, setFetchedProducts] = useState<Product[] | null>(null);
  const products = useMemo(
    () => (initialProducts.length > 0 ? initialProducts : (fetchedProducts ?? [])),
    [initialProducts, fetchedProducts]
  );
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [savedItems, setSavedItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isGiftWrap, setIsGiftWrap] = useState(true);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('dac');
  const [department, setDepartment] = useState('montevideo');
  const [locality, setLocality] = useState('Pocitos, Parque Batlle, Buceo');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastRemovedItem, setLastRemovedItem] = useState<CartItem | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (initialProducts.length > 0) return;
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (!controller.signal.aborted && Array.isArray(data?.products)) {
          setFetchedProducts(data.products);
        }
      })
      .catch(() => {
        // Silencioso: el catálogo por ruta sigue funcionando si falla la precarga global.
      });
    return () => {
      controller.abort();
    };
  }, [initialProducts.length]);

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
    const duration = lastRemovedItem ? 5000 : 2800;
    const t = window.setTimeout(() => {
      setToastMessage(null);
      setLastRemovedItem(null);
    }, duration);
    return () => window.clearTimeout(t);
  }, [toastMessage, lastRemovedItem]);

  const addToCart = useCallback(
    ({
      productId,
      product: productArg,
      size,
      version,
      unitBasePrice,
      customization,
      quantity = 1,
      openDrawer = true,
    }: AddToCartPayload) => {
      const product =
        products.find((p) => p.id === productId || p.slug === productId) ??
        productArg;
      if (!product) return;

      setCartItems((prev) =>
        addOrMergeCartItem(prev, product, {
          size,
          version,
          unitBasePrice,
          customization,
          quantity,
        })
      );

      trackMetaAddToCart({
        id: product.id,
        name: product.name,
        priceUyu: unitBasePrice ?? product.priceUYU,
        quantity,
      });

      showToast(`${product.shortName} (Talle ${size}) agregada al carrito`);
      if (openDrawer) setIsCartOpen(true);
    },
    [products, showToast]
  );

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) => updateCartItemQuantity(prev, cartItemId, delta));
  }, []);

  const removeCartItem = useCallback(
    (cartItemId: string) => {
      setCartItems((prev) => {
        const target = prev.find((item) => item.cartItemId === cartItemId) ?? null;
        if (target) setLastRemovedItem(target);
        return prev.filter((item) => item.cartItemId !== cartItemId);
      });
      showToast('Prenda eliminada del carrito');
    },
    [showToast]
  );

  const undoRemoveCartItem = useCallback(() => {
    if (!lastRemovedItem) return;
    const itemToRestore = lastRemovedItem;
    setLastRemovedItem(null);
    setCartItems((prev) =>
      prev.some((x) => x.cartItemId === itemToRestore.cartItemId)
        ? prev
        : [...prev, itemToRestore]
    );
    showToast(`${itemToRestore.name} restaurada al carrito`);
  }, [lastRemovedItem, showToast]);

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
    if (!products.some((p) => p.id === productId || p.slug === productId)) return;
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      try {
        window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [products]);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    try {
      window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch {
      // ignore storage errors
    }
    showToast('Historial de vistos recientemente borrado');
  }, [showToast]);

  const {
    totalItemCount,
    productsSubtotal,
    customizationTotal,
    shippingCost,
    grandTotal,
    remainingForFreeShipping,
    freeShippingProgress,
  } = useMemo(
    () => calculateCartSummary(cartItems, shippingMethod),
    [cartItems, shippingMethod]
  );

  return (
    <MotionConfig reducedMotion="user">
      <StoreContext.Provider
      value={{
        products,
        cartItems,
        savedItems,
        favorites,
        recentlyViewed,
        isCartOpen,
        isFavoritesOpen,
        isAccountOpen,
        isGiftWrap,
        shippingMethod,
        department,
        locality,
        toastMessage,
        isHydrated: hydrated,
        totalItemCount,
        productsSubtotal,
        customizationTotal,
        shippingCost,
        grandTotal,
        remainingForFreeShipping,
        freeShippingProgress,
        setIsCartOpen,
        setIsFavoritesOpen,
        setIsAccountOpen,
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
        lastRemovedItem,
        undoRemoveCartItem,
        toggleFavorite,
        recordRecentlyViewed,
        clearRecentlyViewed,
        showToast,
      }}
    >
      {children}
      </StoreContext.Provider>
    </MotionConfig>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
