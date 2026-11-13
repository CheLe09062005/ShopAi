import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import axiosClient from '@api/axiosClient';
import { COLORS, SIZES } from '@constants/theme';

type OrderItem = {
  id: string;
  total: number;
  status: 'PENDING' | 'PAID' | string;
  createdAt: string;
  paymentMethod?: 'cod' | 'qr_code' | string;
};

const formatCurrency = (amount: number = 0) => {
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  } catch {
    return `${amount.toLocaleString()} đ`;
  }
};

const OrdersScreen = () => {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();

  // 1. Lấy danh sách đơn hàng thật từ NestJS Server qua React Query
  const {
    data: orders = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<OrderItem[]>({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await axiosClient.get<OrderItem[]>('/api/orders');
      return res.data;
    },
  });

  // 2. Xử lý thanh toán đơn hàng thật qua NestJS API
  const handlePayOrder = async (orderId: string) => {
    try {
      await axiosClient.post(`/api/orders/${orderId}/pay`);
      Alert.alert('Thành công 🎉', 'Đơn hàng đã được thanh toán thành công!');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Không thể cập nhật trạng thái thanh toán.';
      Alert.alert('Lỗi thanh toán ❌', message);
    }
  };

  // Màn hình Loading
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải danh sách đơn hàng từ Server...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Màn hình Danh sách rỗng
  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
        </View>
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            colors={[COLORS.primary]}
          />
        }
        renderItem={({ item }) => {
          const isPaid = item.status === 'PAID';
          const formattedDate = item.createdAt
            ? new Date(item.createdAt).toLocaleString('vi-VN')
            : 'N/A';

          return (
            <TouchableOpacity
              style={styles.orderCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>{item.id}</Text>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.priceText}>
                  {formatCurrency(item.total)}{' '}
                  <Text style={[styles.statusText, isPaid ? styles.paidText : styles.pendingText]}>
                    · {isPaid ? 'PAID' : 'PENDING'}
                  </Text>
                </Text>
                <Text style={styles.dateText}>{formattedDate}</Text>
              </View>

              {!isPaid && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.payNowBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (item.paymentMethod === 'qr_code') {
                        navigation.navigate('OrderDetail', { orderId: item.id });
                      } else {
                        Alert.alert(
                          'Xác nhận thanh toán',
                          `Chuyển trạng thái đơn hàng #${item.id} sang ĐÃ THANH TOÁN (PAID)?`,
                          [
                            { text: 'Hủy', style: 'cancel' },
                            {
                              text: 'Thanh toán ngay',
                              onPress: () => handlePayOrder(item.id),
                            },
                          ],
                        );
                      }
                    }}
                  >
                    <Text style={styles.payNowBtnText}>
                      {item.paymentMethod === 'qr_code'
                        ? '📲 Quét mã VietQR'
                        : '💳 Thanh toán ngay'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary || '#FF4D4D' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 12, color: COLORS.text, fontSize: SIZES.body2 },
  emptyIcon: { fontSize: 50, marginBottom: 10 },
  emptyText: { fontSize: 16, color: COLORS.textLight },
  listContent: { padding: 16 },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  cardHeader: { marginBottom: 6 },
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  cardBody: { marginBottom: 4 },
  priceText: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary || '#FF4D4D' },
  statusText: { fontSize: 13, fontWeight: 'bold' },
  paidText: { color: '#64748B' },
  pendingText: { color: '#FF4D4D' },
  dateText: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  actionRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'flex-end',
  },
  payNowBtn: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  payNowBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
});

export default OrdersScreen;
