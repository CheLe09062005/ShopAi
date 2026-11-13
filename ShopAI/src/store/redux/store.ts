// src/store/redux/store.ts
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

export const reduxStore = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

// Bổ sung 2 dòng này để export type cho toàn ứng dụng
export type RootState = ReturnType<typeof reduxStore.getState>;
export type AppDispatch = typeof reduxStore.dispatch;
