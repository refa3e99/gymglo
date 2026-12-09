import { create } from 'zustand';
import type { ShopifyCart } from '../lib/shopify/types';

const MUTATION_HEADERS = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'GymGloStorefront',
};

interface CartState {
  cart: ShopifyCart | null;
  isDrawerOpen: boolean;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  fetchCart: () => Promise<void>;
  addItem: (merchandiseId: string, quantity?: number, openOnSuccess?: boolean) => Promise<boolean>;
  updateItemQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<boolean>;
  clearError: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isDrawerOpen: false,
  isLoading: false,
  isMutating: false,
  error: null,

  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),
  clearError: () => set({ error: null }),

  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/cart', { credentials: 'include' });
      if (!res.ok) throw new Error('Unable to load bag.');
      const data = (await res.json()) as { cart: ShopifyCart | null };
      set({ cart: data.cart, isLoading: false });
    } catch (err) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Unable to load bag.',
      });
    }
  },

  addItem: async (merchandiseId, quantity = 1, openOnSuccess = true) => {
    if (get().isMutating) return false;
    set({ isMutating: true, error: null });
    try {
      const res = await fetch('/api/cart/lines', {
        method: 'POST',
        credentials: 'include',
        headers: MUTATION_HEADERS,
        body: JSON.stringify({ merchandiseId, quantity }),
      });
      const data = (await res.json()) as { cart?: ShopifyCart; error?: string };
      if (!res.ok || !data.cart) {
        throw new Error(data.error || 'Unable to add item to bag.');
      }
      set({
        cart: data.cart,
        isMutating: false,
        isDrawerOpen: openOnSuccess ? true : get().isDrawerOpen,
      });
      return true;
    } catch (err) {
      set({
        isMutating: false,
        error: err instanceof Error ? err.message : 'Unable to add item to bag.',
      });
      return false;
    }
  },

  updateItemQuantity: async (lineId, quantity) => {
    if (get().isMutating) return;
    set({ isMutating: true, error: null });
    try {
      const res = await fetch('/api/cart/lines', {
        method: 'PATCH',
        credentials: 'include',
        headers: MUTATION_HEADERS,
        body: JSON.stringify({ lineId, quantity }),
      });
      const data = (await res.json()) as { cart?: ShopifyCart; error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to update quantity.');
      set({ cart: data.cart || null, isMutating: false });
    } catch (err) {
      set({
        isMutating: false,
        error: err instanceof Error ? err.message : 'Unable to update quantity.',
      });
    }
  },

  removeItem: async (lineId) => {
    if (get().isMutating) return;
    set({ isMutating: true, error: null });
    try {
      const res = await fetch('/api/cart/lines', {
        method: 'DELETE',
        credentials: 'include',
        headers: MUTATION_HEADERS,
        body: JSON.stringify({ lineIds: [lineId] }),
      });
      const data = (await res.json()) as { cart?: ShopifyCart; error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to remove item.');
      set({ cart: data.cart || null, isMutating: false });
    } catch (err) {
      set({
        isMutating: false,
        error: err instanceof Error ? err.message : 'Unable to remove item.',
      });
    }
  },

  applyDiscount: async (code) => {
    if (get().isMutating) return false;
    set({ isMutating: true, error: null });
    try {
      const res = await fetch('/api/cart/discount', {
        method: 'POST',
        credentials: 'include',
        headers: MUTATION_HEADERS,
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { cart?: ShopifyCart; error?: string };
      if (!res.ok || !data.cart) throw new Error(data.error || 'Invalid promo code.');
      set({ cart: data.cart, isMutating: false });
      return true;
    } catch (err) {
      set({
        isMutating: false,
        error: err instanceof Error ? err.message : 'Unable to apply promo code.',
      });
      return false;
    }
  },
}));
