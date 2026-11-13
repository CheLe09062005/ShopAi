import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';

import axiosClient from '@api/axiosClient';
import { useCartStore, CartItem } from '@store/useCartStore';
import { useCurrentLocation } from '@hooks/useCurrentLocation';
import { COLORS, SIZES } from '@constants/theme';
import crashlytics from '@services/crashlytics';
import { APP_ENV, API_BASE_URL } from '@constants/env';

type PaymentMethod = 'cod' | 'qr_code';

type CreateOrderResponse = {
  id: string;
  status: string;
  total: number;
  createdAt?: string;
};

// 🔑 FIX: Thêm shippingFee và ép kiểu Number cho cả total & shippingFee
const placeOrderAPI = async (
  items: CartItem[],
  total: number,
  shippingFee: number,
  paymentMethod: PaymentMethod,
): Promise<CreateOrderResponse> => {
  const response = await axiosClient.post<CreateOrderResponse>('/api/orders', {
    items: items.map((item: any) => ({
      productId: item.id || item.product?.id,
      quantity: item.quantity || 1,
    })),
    total: Number(total), // Tổng tiền cuối cùng đã bao gồm phí ship
    shippingFee: Number(shippingFee), // 🔑 Ép kiểu Number chuẩn gửi lên DTO
    paymentMethod,
  });

  return response.data;
};

const formatCurrency = (amount: number = 0) => {
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  } catch {
    return `${amount.toLocaleString()} đ`;
  }
};

const STORE_COORDS = { latitude: 10.8505, longitude: 106.7719 };

const calculateHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const CheckoutScreen = () => {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const cartItems = useCartStore(state => state.items) || [];
  const clearCart = useCartStore(state => state.clearCart);

  // Quản lý trạng thái
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  // Hook lấy vị trí GPS
  const { coords, loading: isLocLoading } = useCurrentLocation();

  const distance = coords
    ? calculateHaversineDistance(
        coords.latitude,
        coords.longitude,
        STORE_COORDS.latitude,
        STORE_COORDS.longitude,
      )
    : null;

  const actualShippingFee = distance ? Math.max(15000, Math.round(distance * 5000)) : 15000;

  const locationName = coords
    ? `Vị trí hiện tại (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`
    : 'TP. Hồ Chí Minh, Việt Nam';

  const subtotal = cartItems.reduce((sum, item: any) => {
    const price = item.price || item.product?.price || 0;
    const quantity = item.quantity || 1;
    return sum + price * quantity;
  }, 0);
  const grandTotal = subtotal + actualShippingFee;

  // Xử lý xác nhận đặt hàng
  const handleConfirm = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    crashlytics().log(
      `Checkout: bắt đầu đặt hàng, ${cartItems.length} loại sản phẩm, PT: ${paymentMethod}`,
    );

    crashlytics().setAttributes({
      screen: 'CheckoutScreen',
      cart_item_count: String(cartItems.length),
      cart_total: String(grandTotal),
      payment_method: paymentMethod,
      app_env: APP_ENV,
      api_base_url: API_BASE_URL,
    });

    try {
      // 🔑 FIX: Truyền grandTotal và actualShippingFee vào API
      const order = await placeOrderAPI(cartItems, grandTotal, actualShippingFee, paymentMethod);

      crashlytics().log(`Checkout: đặt hàng THÀNH CÔNG, orderId = ${order.id}`);
      setOrderId(order.id);
      setIsDone(true);

      // Cập nhật/làm mới cache danh sách đơn hàng trên tab OrdersScreen
      queryClient.invalidateQueries({ queryKey: ['orders'] });

      // CHỈ xóa giỏ SAU KHI Server xác nhận thành công
      clearCart();

      setTimeout(() => {
        navigation.navigate('OrderDetail', { orderId: order.id });
      }, 1500);
    } catch (error: any) {
      const serverMessage = error?.response?.data?.message;
      const message = Array.isArray(serverMessage)
        ? serverMessage.join(', ')
        : (serverMessage ?? 'Đặt hàng thất bại, vui lòng thử lại');

      crashlytics().log(`Checkout: đặt hàng THẤT BẠI - ${message}`);
      crashlytics().recordError(
        error instanceof Error ? error : new Error(message),
        'CheckoutOrderFailed',
      );

      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Màn hình thông báo thành công sau khi Server trả mã orderId
  if (isDone) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successText}>Đặt hàng thành công!</Text>
          <Text style={styles.orderIdText}>Mã đơn: {orderId}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 2. Màn hình Checkout chính
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Xác nhận thanh toán</Text>

        {/* 📍 Khối Địa chỉ giao hàng & GPS */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Địa chỉ giao hàng</Text>
          {isLocLoading ? (
            <View style={styles.locLoadingRow}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.locLoadingText}>Đang dò vị trí GPS của bạn...</Text>
            </View>
          ) : (
            <View>
              <Text style={styles.addressText}>{locationName}</Text>
              {distance ? (
                <Text style={styles.distanceText}>
                  Khoảng cách từ kho: <Text style={styles.boldText}>{distance.toFixed(1)} km</Text>
                </Text>
              ) : null}
            </View>
          )}
        </View>

        {/* 💳 Khối Lựa chọn Phương thức thanh toán */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💳 Phương thức thanh toán</Text>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentSelected]}
            onPress={() => setPaymentMethod('cod')}
            activeOpacity={0.8}
            disabled={isSubmitting}
          >
            <Text style={styles.paymentIcon}>💵</Text>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Thanh toán khi nhận hàng (COD)</Text>
              <Text style={styles.paymentSub}>Trả tiền mặt khi Shipper giao hàng</Text>
            </View>
            <View style={[styles.radioCircle, paymentMethod === 'cod' && styles.radioActive]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'qr_code' && styles.paymentSelected]}
            onPress={() => setPaymentMethod('qr_code')}
            activeOpacity={0.8}
            disabled={isSubmitting}
          >
            <Text style={styles.paymentIcon}>📲</Text>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Quét mã QR (VietQR / Banking)</Text>
              <Text style={styles.paymentSub}>Mở App Ngân hàng hoặc Ví MoMo để quét QR</Text>
            </View>
            <View style={[styles.radioCircle, paymentMethod === 'qr_code' && styles.radioActive]} />
          </TouchableOpacity>
        </View>

        {/* 🛍️ Khối Danh sách sản phẩm */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🛍️ Sản phẩm ({cartItems.length})</Text>
          {cartItems.map((item: any, index: number) => {
            const product = item.product || item;
            const name = item.name || product.name || product.title || 'Sản phẩm ShopAI';
            const price = item.price || product.price || 0;
            const quantity = item.quantity || 1;
            const imageUri = item.image || product.image;

            return (
              <View key={item.id || index} style={styles.itemRow}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.itemImage} resizeMode="contain" />
                ) : null}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatCurrency(price)} x {quantity}
                  </Text>
                </View>
                <Text style={styles.itemTotal}>{formatCurrency(price * quantity)}</Text>
              </View>
            );
          })}
        </View>

        {/* 🧾 Khối Hóa đơn Chi tiết */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧾 Chi tiết hóa đơn</Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Tạm tính (Sản phẩm):</Text>
            <Text style={styles.billValue}>{formatCurrency(subtotal)}</Text>
          </View>

          <View style={styles.billRow}>
            <View style={styles.shippingLabelRow}>
              <Text style={styles.billLabel}>Phí vận chuyển:</Text>
              {distance ? (
                <Text style={styles.shippingDistanceBadge}>({distance.toFixed(1)} km)</Text>
              ) : null}
            </View>
            <Text style={styles.shippingValue}>{formatCurrency(actualShippingFee)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.grandTotalLabel}>Tổng thanh toán:</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(grandTotal)}</Text>
          </View>
        </View>

        {/* ⚠️ Dòng thông báo lỗi từ NestJS Server */}
        {errorMessage && <Text style={styles.errorText}>⚠️ {errorMessage}</Text>}
      </ScrollView>

      {/* 💳 Thanh Đặt hàng ở đáy */}
      <View style={styles.footer}>
        <View style={styles.footerPriceContainer}>
          <Text style={styles.footerPriceLabel}>Tổng tiền:</Text>
          <Text style={styles.footerPriceValue}>{formatCurrency(grandTotal)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleConfirm}
          disabled={isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>Xác nhận đặt hàng</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successText: { fontSize: SIZES.h2, fontWeight: 'bold', color: COLORS.text },
  orderIdText: { marginTop: 8, fontSize: SIZES.body2, color: COLORS.textLight },
  errorText: {
    marginTop: 16,
    color: COLORS.error || '#FF3B30',
    fontSize: SIZES.body2,
    textAlign: 'center',
  },
  scrollContent: { padding: 16, paddingBottom: 110 },
  title: {
    fontSize: SIZES.h1 || 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: SIZES.radius || 10,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  locLoadingRow: { flexDirection: 'row', alignItems: 'center' },
  locLoadingText: { marginLeft: 8, fontSize: 13, color: COLORS.textLight },
  addressText: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  distanceText: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
  boldText: { fontWeight: 'bold', color: COLORS.primary },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#EEEEEE',
    marginBottom: 10,
    backgroundColor: '#FAFAFA',
  },
  paymentSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF8F3',
  },
  paymentIcon: { fontSize: 22, marginRight: 12 },
  paymentInfo: { flex: 1 },
  paymentTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  paymentSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#CCCCCC',
  },
  radioActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  itemImage: { width: 44, height: 44, borderRadius: 6, marginRight: 10 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  itemPrice: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  billLabel: { fontSize: 14, color: COLORS.textLight },
  billValue: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  shippingLabelRow: { flexDirection: 'row', alignItems: 'center' },
  shippingDistanceBadge: {
    fontSize: 12,
    color: COLORS.primary,
    marginLeft: 4,
  },
  shippingValue: { fontSize: 14, color: COLORS.primary, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#EEEEEE', marginVertical: 10 },
  grandTotalLabel: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  grandTotalValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  footerPriceContainer: { flex: 1 },
  footerPriceLabel: { fontSize: 12, color: COLORS.textLight },
  footerPriceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: SIZES.radius || 8,
    alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
});

export default CheckoutScreen;
