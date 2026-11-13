import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useCartStore } from '@store/useCartStore';
import { API_BASE_URL } from '@constants/api';
import { Product, ProductSchema } from '../types/product.schema';
import { COLORS, SIZES } from '@constants/theme';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

const fetchProductById = async (id: string): Promise<Product> => {
  const response = await fetch(`${API_BASE_URL}/api/products/${id}`);

  if (response.status === 404) {
    throw new Error('Sản phẩm này không còn tồn tại trên hệ thống');
  }
  if (!response.ok) {
    throw new Error('Lỗi mạng khi tải chi tiết sản phẩm');
  }

  const raw = await response.json();

  const result = ProductSchema.safeParse(raw);
  if (!result.success) {
    throw new Error('Dữ liệu chi tiết sản phẩm không hợp lệ (Zod validation failed)');
  }
  return result.data;
};

const ProductDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();
  const addItem = useCartStore(state => state.addItem);

  const { productId } = route.params || {};

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId),

    placeholderData: () => {
      const cachedData =
        queryClient.getQueryData<any>(['productsFromNestJS']) ||
        queryClient.getQueryData<any>(['productsHeadphones']);

      if (!cachedData) return undefined;

      const allProducts: Product[] = cachedData.pages
        ? cachedData.pages.flatMap((page: any) => page.data)
        : Array.isArray(cachedData)
          ? cachedData
          : [];

      return allProducts.find(p => p.id === productId);
    },
  });

  if (isLoading && !product) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang tải chi tiết sản phẩm...</Text>
      </SafeAreaView>
    );
  }

  if (isError || !product) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>
          {(error as Error)?.message ?? 'Không tìm thấy thông tin sản phẩm!'}
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Quay lại trang chủ</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        <View style={styles.detailsContainer}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>
          <Text style={styles.description}>
            {product.description ||
              'Sản phẩm chính hãng chất lượng cao. Đã được xác thực dữ liệu an toàn qua hệ thống kiểm duyệt NestJS & Zod Schema.'}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addCartBtn}
          onPress={() => {
            addItem(product);
            navigation.navigate('MainTabs', { screen: 'Cart' });
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.addCartText}>Thêm vào giỏ hàng</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 12, color: COLORS.text, fontSize: SIZES.body2 },
  errorText: {
    fontSize: 16,
    color: COLORS.error || '#FF3B30',
    marginBottom: 16,
    textAlign: 'center',
  }, // 👈 Đã sửa COLORS.danger -> COLORS.error
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
  scrollContent: { paddingBottom: 90 },
  image: { width: '100%', height: 320 },
  detailsContainer: { padding: 16 },
  name: { fontSize: SIZES.h2, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  price: { fontSize: SIZES.h2, fontWeight: 'bold', color: COLORS.primary, marginBottom: 16 },
  description: { fontSize: SIZES.body2, color: COLORS.textLight, lineHeight: 22 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  addCartBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  addCartText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});

export default ProductDetailScreen;
