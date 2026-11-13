// src/navigation/MainTabNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import HomeStackNavigator from '@navigation/HomeStackNavigator';
import CartScreen from '@screens/CartScreen';
import OrdersScreen from '@screens/OrdersScreen';
import { COLORS } from '@constants/theme';

export type MainTabParamList = {
  HomeTab: undefined;
  Cart: undefined;
  Orders: undefined;
};

interface MainTabNavigatorProps {
  onLogout?: () => void;
}

const Tab = createBottomTabNavigator<MainTabParamList>();

const HomeTabIcon = ({ color, size }: { color: string; size: number }) => (
  <MaterialCommunityIcons name="home-variant-outline" size={size} color={color} />
);

const CartTabIcon = ({ color, size }: { color: string; size: number }) => (
  <MaterialCommunityIcons name="cart-outline" size={size} color={color} />
);

const OrdersTabIcon = ({ color, size }: { color: string; size: number }) => (
  <MaterialCommunityIcons name="receipt-text-outline" size={size} color={color} />
);

const MainTabNavigator = (_props: MainTabNavigatorProps) => {
  // Giữ prop onLogout để tương thích với RootDrawerNavigator.
  // Có thể sử dụng prop này tại màn hình hoặc nút đăng xuất sau.

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Trang chủ',
          tabBarIcon: HomeTabIcon,
        }}
      />

      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Giỏ hàng',
          tabBarIcon: CartTabIcon,
        }}
      />

      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: 'Đơn hàng',
          tabBarIcon: OrdersTabIcon,
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
