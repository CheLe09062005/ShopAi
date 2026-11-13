import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import axiosClient from '@api/axiosClient';
import { COLORS, SIZES } from '@constants/theme';

type OrderDetailItem = {
  id?: string;
  quantity: number;
  price?: number;
  product?: {
    id: string;
    name: string;
    image: string;
    price: number;
  };
};

type OrderDetailResponse = {
  id: string;
  total: number;
  totalAmount?: number;
  status: 'PENDING' | 'PAID' | string;
  paymentMethod?: 'cod' | 'qr_code' | string;
  createdAt: string;
  items?: OrderDetailItem[];
};

const formatCurrency = (amount: number = 0) => {
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  } catch {
    return `${amount.toLocaleString()} đ`;
  }
};

const OrderDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { orderId } = route.params || {};
  const queryClient = useQueryClient();

  // 🚀 1. Lấy chi tiết đơn hàng từ NestJS Server qua React Query
  const {
    data: order,
    isLoading,
    isError,
  } = useQuery<OrderDetailResponse>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const response = await axiosClient.get<OrderDetailResponse>(`/api/orders/${orderId}`);
      return response.data;
    },
    enabled: !!orderId,
  });

  // 💳 2. Mutation thanh toán đơn hàng thật trên NestJS
  const payMutation = useMutation({
    mutationFn: async () => {
      const response = await axiosClient.post(`/api/orders/${orderId}/pay`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      Alert.alert('Thành công 🎉', 'Đơn hàng đã được chuyển sang trạng thái ĐÃ THANH TOÁN!');
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Thanh toán thất bại, vui lòng thử lại';
      Alert.alert('Lỗi thanh toán ❌', msg);
    },
  });

  // Hàm quay lại an toàn
  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'HomeTab' });
    }
  };

  // Màn hình Loading
  if (isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải chi tiết đơn hàng...</Text>
      </SafeAreaView>
    );
  }

  // Màn hình báo Lỗi / Không tìm thấy đơn hàng
  if (isError || !order) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy chi tiết đơn hàng #{orderId || 'N/A'}!</Text>
        <TouchableOpacity style={styles.backBtn} onPress={handleGoBack}>
          <Text style={styles.backBtnText}>Quay lại trang chủ</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isPaid = order.status === 'PAID';
  const isQRPayment = order.paymentMethod === 'qr_code';
  const totalMoney = order.total ?? order.totalAmount ?? 0;
  const itemsList = Array.isArray(order.items) ? order.items : [];
  const formattedDate = order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : 'N/A';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header tùy chỉnh */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBackBtn} onPress={handleGoBack}>
          <Text style={styles.headerBackIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi Tiết Đơn Hàng</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header thông tin đơn */}
        <View style={styles.card}>
          <Text style={styles.orderIdTitle}>Mã đơn: #{order.id}</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Trạng thái: </Text>
            <Text style={[styles.statusBadge, isPaid ? styles.paidText : styles.pendingText]}>
              {isPaid ? '✓ ĐÃ THANH TOÁN' : '⏳ CHỜ THANH TOÁN'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Hình thức: </Text>
            <Text style={styles.paymentMethodText}>
              {isQRPayment ? '📲 Quét mã QR (VietQR)' : '💵 Thanh toán khi nhận hàng (COD)'}
            </Text>
          </View>
          <Text style={styles.dateText}>Thời gian đặt: {formattedDate}</Text>
        </View>

        {/* Mã VietQR động nếu chọn phương thức QR và chưa thanh toán */}
        {!isPaid && isQRPayment && (
          <View style={[styles.card, styles.qrCard]}>
            <Text style={styles.qrHeaderTitle}>Mã QR Thanh Toán VietQR</Text>
            <Text style={styles.qrSubTitle}>
              Mở App Ngân hàng hoặc Ví điện tử bất kỳ để quét mã
            </Text>

            <Image
              source={{
                uri: `https://img.vietqr.io/image/MB-0333333333-compact2.png?amount=${totalMoney}&addInfo=${order.id}&accountName=SHOPAI%20STORE`,
              }}
              style={styles.qrImage}
            />

            <View style={styles.qrInfoBox}>
              <Text style={styles.qrInfoLabel}>Số tiền: </Text>
              <Text style={styles.qrInfoValue}>{formatCurrency(totalMoney)}</Text>
            </View>
            <View style={styles.qrInfoBox}>
              <Text style={styles.qrInfoLabel}>Nội dung CK: </Text>
              <Text style={styles.qrInfoHighlight}>{order.id}</Text>
            </View>
          </View>
        )}

        {/* Danh sách sản phẩm */}
        <Text style={styles.sectionTitle}>Sản phẩm đã chọn</Text>
        {itemsList.length === 0 ? (
          <Text style={styles.emptyItemsText}>Chưa có chi tiết sản phẩm cho đơn hàng này.</Text>
        ) : (
          itemsList.map((item: any, index: number) => {
            const product = item?.product || item || {};
            const name = product.name || product.title || 'Sản phẩm ShopAI';
            const price = product.price || item.price || 0;
            const quantity = item?.quantity || 1;
            const imageUri = product.image || item.image;

            return (
              <View key={product.id || item.id || index} style={styles.itemRow}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.itemImage} resizeMode="contain" />
                ) : null}
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatCurrency(price)} x {quantity}
                  </Text>
                </View>
              </View>
            );
          })
        )}

        {/* Tổng tiền */}
        <View style={[styles.card, styles.totalCard]}>
          <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalMoney)}</Text>
        </View>
      </ScrollView>

      {/* Footer nút thanh toán */}
      <View style={styles.footer}>
        {!isPaid ? (
          <TouchableOpacity
            style={[styles.payBtn, payMutation.isPending && styles.payBtnDisabled]}
            onPress={() => payMutation.mutate()}
            disabled={payMutation.isPending}
            activeOpacity={0.8}
          >
            {payMutation.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.payBtnText}>
                {isQRPayment
                  ? '✅ Tôi đã quét mã / Xác nhận đã thanh toán'
                  : 'Xác nhận thanh toán (Chuyển sang PAID)'}
              </Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.paidNotice}>
            <Text style={styles.paidNoticeText}>✓ Đơn hàng này đã thanh toán thành công</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 12, fontSize: SIZES.body2, color: COLORS.text },
  errorText: { fontSize: 16, color: COLORS.text, marginBottom: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    backgroundColor: COLORS.surface,
  },
  headerBackBtn: { padding: 4 },
  headerBackIcon: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  headerRightSpacer: { width: 32 },
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
  scrollContent: { padding: 16, paddingBottom: 110 },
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
  qrCard: {
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF9F5',
  },
  qrHeaderTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary, marginBottom: 4 },
  qrSubTitle: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', marginBottom: 12 },
  qrImage: { width: 220, height: 220, resizeMode: 'contain', marginBottom: 12 },
  qrInfoBox: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  qrInfoLabel: { fontSize: 14, color: COLORS.textLight },
  qrInfoValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary },
  qrInfoHighlight: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#D32F2F',
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  orderIdTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 14, color: COLORS.textLight },
  paymentMethodText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  statusBadge: { fontSize: 14, fontWeight: 'bold' },
  paidText: { color: '#34C759' },
  pendingText: { color: '#FF9500' },
  dateText: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
  emptyItemsText: { fontSize: 14, color: COLORS.textLight, fontStyle: 'italic', marginBottom: 16 },
  itemRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: SIZES.radius || 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  itemImage: { width: 50, height: 50, borderRadius: 6, marginRight: 12 },
  itemDetails: { flex: 1 },
  itemName: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  itemPrice: { fontSize: 13, color: COLORS.primary, marginTop: 4, fontWeight: 'bold' },
  totalCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  payBtn: {
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: SIZES.radius || 8,
    alignItems: 'center',
  },
  payBtnDisabled: { opacity: 0.6 },
  payBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  paidNotice: {
    backgroundColor: '#E8F8EE',
    paddingVertical: 12,
    borderRadius: SIZES.radius || 8,
    alignItems: 'center',
  },
  paidNoticeText: { color: '#34C759', fontWeight: 'bold', fontSize: 14 },
});

export default OrderDetailScreen;
