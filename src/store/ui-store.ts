import { create } from 'zustand';
import type { ShopifyCollection, ShopifyCustomer, ShopifyProduct } from '../lib/shopify/types';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'error';
}

interface UiState {
  isSearchOpen: boolean;
  isMobileMenuOpen: boolean;
  toasts: ToastMessage[];
  recentSearches: string[];
  recentlyViewed: ShopifyProduct[];
  customer: ShopifyCustomer | null;
  customerLoaded: boolean;
  collections: ShopifyCollection[];
  storeMode: 'shopify' | 'preview';
  collectionsLoaded: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  addRecentSearch: (term: string) => void;
  addRecentlyViewed: (product: ShopifyProduct) => void;
  setCustomer: (customer: ShopifyCustomer | null) => void;
  fetchCustomer: () => Promise<void>;
  fetchCollections: () => Promise<void>;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const useUiStore = create<UiState>((set, get) => ({
  isSearchOpen: false,
  isMobileMenuOpen: false,
  toasts: [],
  recentSearches: readStorage<string[]>('gg_recent_searches', ['Compression', 'Legging', 'Shorts']),
  recentlyViewed: readStorage<ShopifyProduct[]>('gg_recently_viewed', []),
  customer: null,
  customerLoaded: false,
  collections: [],
  storeMode: 'shopify',
  collectionsLoaded: false,

  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
  openMobileMenu: () => set({ isMobileMenuOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  pushToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3500);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  addRecentSearch: (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...get().recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    writeStorage('gg_recent_searches', next);
    set({ recentSearches: next });
  },

  addRecentlyViewed: (product) => {
    const next = [
      product,
      ...get().recentlyViewed.filter((p) => p.id !== product.id),
    ].slice(0, 4);
    writeStorage('gg_recently_viewed', next);
    set({ recentlyViewed: next });
  },

  setCustomer: (customer) => set({ customer, customerLoaded: true }),

  fetchCustomer: async () => {
    try {
      const res = await fetch('/api/account', { credentials: 'include' });
      if (!res.ok) {
        set({ customer: null, customerLoaded: true });
        return;
      }
      const data = (await res.json()) as { customer: ShopifyCustomer | null };
      set({ customer: data.customer, customerLoaded: true });
    } catch {
      set({ customer: null, customerLoaded: true });
    }
  },

  fetchCollections: async () => {
    if (get().collectionsLoaded) return;
    try {
      const res = await fetch('/api/storefront/collections');
      if (!res.ok) {
        set({ collectionsLoaded: true });
        return;
      }
      const data = (await res.json()) as {
        collections?: ShopifyCollection[];
        mode?: 'shopify' | 'preview';
      };
      set({
        collections: data.collections || [],
        storeMode: data.mode || 'shopify',
        collectionsLoaded: true,
      });
    } catch {
      set({ collectionsLoaded: true });
    }
  },
}));
