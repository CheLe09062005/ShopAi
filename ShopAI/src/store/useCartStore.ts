// src/store/useCartStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Product } from '../types/product.schema';

// Khai báo tường minh thuộc tính cho CartItem để đảm bảo type-safety
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product | Omit<CartItem, 'quantity'> | any) => void;
  removeItem: (productId: string | number) => void;
  updateQuantity: (productId: string | number, quantity: number) => void;
  clearCart: () => void;
  totalQuantity: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: product => {
        if (!product) return;

        const currentItems = get().items || [];
        const targetId = String(product.id);

        // Chuẩn hóa tên và ảnh sản phẩm (chống lệch schema giữa Product và CartItem)
        const normalizedItem: CartItem = {
          id: targetId,
          name: product.name || (product as any).title || 'Sản phẩm ShopAI',
          price: Number(product.price) || 0,
          image: product.image || (product as any).imageUrl || '',
          quantity: 1,
        };

        const existingItem = currentItems.find(item => String(item.id) === targetId);

        if (existingItem) {
          set({
            items: currentItems.map(item =>
              String(item.id) === targetId ? { ...item, quantity: item.quantity + 1 } : item,
            ),
          });
        } else {
          set({
            items: [...currentItems, normalizedItem],
          });
        }
      },

      removeItem: (productId: string | number) => {
        const targetId = String(productId);
        set({
          items: (get().items || []).filter(item => String(item.id) !== targetId),
        });
      },

      updateQuantity: (productId: string | number, quantity: number) => {
        const targetId = String(productId);

        if (quantity <= 0) {
          get().removeItem(targetId);
          return;
        }

        set({
          items: (get().items || []).map(item =>
            String(item.id) === targetId ? { ...item, quantity } : item,
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      totalQuantity: () => {
        return (get().items || []).reduce((total, item) => total + (item.quantity || 0), 0);
      },

      totalPrice: () => {
        return (get().items || []).reduce(
          (total, item) => total + (item.price || 0) * (item.quantity || 0),
          0,
        );
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // CHỈ lưu mảng items vào AsyncStorage để không bị ghi đè các hàm action
      partialize: state => ({ items: state.items }),
    },
  ),
);
