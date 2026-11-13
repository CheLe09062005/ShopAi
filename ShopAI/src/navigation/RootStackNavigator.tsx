// src/navigation/RootStackNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabNavigator from '@navigation/MainTabNavigator';
import CheckoutScreen from '@screens/CheckoutScreen';
import OrderDetailScreen from '@screens/OrderDetailScreen';
import ScannerScreen from '@screens/ScannerScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  Checkout: undefined;
  OrderDetail: { orderId: string };
  Scanner: undefined; // Bổ sung màn hình Quét mã QR / Barcode
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* 1. MainTabNavigator chứa các Tab: Trang chủ, Giỏ hàng, Đơn hàng/Tôi */}
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />

      {/* 2. Modal Thanh toán trượt từ dưới lên */}
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          presentation: 'modal',
          headerShown: true,
          title: 'Thanh toán',
        }}
      />

      {/* 3. Màn hình Chi tiết hóa đơn (headerShown: false vì đã có Header tùy chỉnh trong Screen) */}
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{
          headerShown: false,
        }}
      />

      {/* 4. Màn hình Quét mã QR / Mã vạch */}
      <Stack.Screen
        name="Scanner"
        component={ScannerScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default RootStackNavigator;
