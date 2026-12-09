import { create } from 'zustand';
import type { ShopifyCart } from '../lib/shopify/types';
import {
  addCartLine,
  applyDiscountCode,
  getCart,
  removeCartLines,
  updateCartLine,
} from '../lib/shopify/storefront';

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
      const cart = await getCart();
      set({ cart, isLoading: false });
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
      const cart = await addCartLine(merchandiseId, quantity);
      set({
        cart,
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
      const cart = await updateCartLine(lineId, quantity);
      set({ cart: cart || null, isMutating: false });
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
      const cart = await removeCartLines([lineId]);
      set({ cart: cart || null, isMutating: false });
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
      const cart = await applyDiscountCode(code);
      if (!cart) throw new Error('Unable to update promo code.');
      set({ cart, isMutating: false });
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
