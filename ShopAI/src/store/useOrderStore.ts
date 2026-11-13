// src/store/useOrderStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem } from './useCartStore';

export type PaymentMethod = 'cod' | 'qr_code';

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  status: 'PENDING' | 'PAID';
  createdAt: string;
}

interface OrderState {
  orders: Order[];
  addOrder: (items: CartItem[], totalAmount: number, paymentMethod?: PaymentMethod) => string;
  payOrder: (orderId: string) => void;
  clearOrders: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    set => ({
      orders: [],
      addOrder: (items, totalAmount, paymentMethod = 'cod') => {
        const newOrder: Order = {
          id: `ORD-${Date.now()}`,
          items: items || [],
          totalAmount: totalAmount || 0,
          paymentMethod,
          // Nếu chọn VietQR -> trạng thái ban đầu là PENDING (Chờ quét mã)
          // Nếu chọn COD -> trạng thái mặc định là PAID (hoặc tùy chọn)
          status: paymentMethod === 'qr_code' ? 'PENDING' : 'PAID',
          createdAt: new Date().toISOString(),
        };
        set(state => ({ orders: [newOrder, ...(state.orders || [])] }));
        return newOrder.id;
      },
      payOrder: orderId =>
        set(state => ({
          orders: (state.orders || []).map(order =>
            order.id === orderId ? { ...order, status: 'PAID' } : order,
          ),
        })),
      clearOrders: () => set({ orders: [] }),
    }),
    {
      name: 'order-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // CHỈ lưu trường orders vào AsyncStorage để tránh đè các hàm action
      partialize: state => ({ orders: state.orders }),
    },
  ),
);
