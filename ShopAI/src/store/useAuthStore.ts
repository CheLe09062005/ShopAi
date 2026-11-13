// src/store/useAuthStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
  token: string | null;
  isLoading: boolean; // Trạng thái đang kiểm tra chip mã hóa
  login: (newToken: string) => Promise<void>;
  logout: () => Promise<void>;
  checkLocalToken: () => Promise<void>; // Hàm khôi phục phiên làm việc khi mở app
}

export const useAuthStore = create<AuthState>(set => ({
  token: null, // Khởi tạo chưa có token
  isLoading: true, // Vừa vào app mặc định bật trạng thái Loading

  // 1. Lưu token vào RAM (Zustand) VÀ chip bảo mật Keystore / Keychain
  login: async (newToken: string) => {
    try {
      await SecureStore.setItemAsync('SHOP_ACCESS_TOKEN', newToken);
    } catch (error) {
      console.error('Lỗi khi lưu Token vào SecureStore:', error);
    }
    set({ token: newToken });
  },

  // 2. Xóa Token ở cả 2 nơi khi đăng xuất
  logout: async () => {
    try {
      await SecureStore.deleteItemAsync('SHOP_ACCESS_TOKEN');
    } catch (error) {
      console.error('Lỗi khi xóa Token khỏi SecureStore:', error);
    }
    set({ token: null });
  },

  // 3. Móc Token từ chip mã hóa lên khi ứng dụng vừa khởi động
  checkLocalToken: async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('SHOP_ACCESS_TOKEN');
      if (storedToken) {
        set({ token: storedToken }); // Tự động đăng nhập nếu tìm thấy Token
      }
    } catch (error) {
      console.log('Lỗi đọc Token từ SecureStore:', error);
    } finally {
      set({ isLoading: false }); // Tắt trạng thái Loading
    }
  },
}));
