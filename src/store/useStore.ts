import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_CART_ITEMS } from '../data/storeData';
import {
  CartItem,
  Lang,
  LightingPreset,
  PageRoute,
  ProductCatalogItem,
  ThemeMode,
  ViewerMode,
} from '../types';

interface AppStoreState {
  lang: Lang;
  theme: ThemeMode;
  reducedMotion: boolean;
  viewerMode: ViewerMode;
  lightingPreset: LightingPreset;
  currentPage: PageRoute;
  activeAnchor: 'iphone' | 'mac' | 'watch';
  selectedProductId: ProductCatalogItem['id'];
  cart: CartItem[];

  toggleLang: () => void;
  toggleTheme: () => void;
  toggleReducedMotion: () => void;
  setViewerMode: (mode: ViewerMode) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  setRoute: (
    page: PageRoute,
    opts?: {
      anchor?: 'iphone' | 'mac' | 'watch';
      productId?: ProductCatalogItem['id'];
    }
  ) => void;
  addCartItem: (item: Omit<CartItem, 'id' | 'quantity'>) => void;
  updateCartQty: (itemId: string, delta: number) => void;
  removeCartItem: (itemId: string) => void;
  clearCart: () => void;
}

export const useStore = create<AppStoreState>()(
  persist(
    (set) => ({
      lang: 'fr',
      theme: 'dark',
      reducedMotion: false,
      viewerMode: '3d',
      lightingPreset: 'marrakech',
      currentPage: 'home',
      activeAnchor: 'iphone',
      selectedProductId: 'iphone-16-pro',
      cart: INITIAL_CART_ITEMS,

      toggleLang: () =>
        set((state) => ({ lang: state.lang === 'fr' ? 'ar' : 'fr' })),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      toggleReducedMotion: () =>
        set((state) => ({ reducedMotion: !state.reducedMotion })),
      setViewerMode: (viewerMode) => set({ viewerMode }),
      setLightingPreset: (lightingPreset) => set({ lightingPreset }),

      setRoute: (page, opts) =>
        set((state) => ({
          currentPage: page,
          activeAnchor: opts?.anchor ?? state.activeAnchor,
          selectedProductId: opts?.productId ?? state.selectedProductId,
        })),

      addCartItem: (item) =>
        set((state) => {
          const existing = state.cart.find(
            (c) => c.productId === item.productId && c.variantLabelFr === item.variantLabelFr
          );
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c
              ),
            };
          }
          return {
            cart: [
              ...state.cart,
              {
                ...item,
                id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                quantity: 1,
              },
            ],
          };
        }),

      updateCartQty: (itemId, delta) =>
        set((state) => ({
          cart: state.cart
            .map((item) => {
              if (item.id !== itemId) return item;
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return { ...item, quantity: Math.min(nextQty, 10) };
            })
            .filter((x): x is CartItem => x !== null),
        })),

      removeCartItem: (itemId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== itemId),
        })),

      clearCart: () => set({ cart: [] }),
    }),
    {
      name: 'apple-store-maroc-black-gold-v1',
      partialize: (state) => ({
        lang: state.lang,
        theme: state.theme,
        reducedMotion: state.reducedMotion,
        viewerMode: state.viewerMode,
        lightingPreset: state.lightingPreset,
        cart: state.cart,
      }),
    }
  )
);
