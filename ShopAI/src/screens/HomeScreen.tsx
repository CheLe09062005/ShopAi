import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  Pressable,
} from 'react-native';
import crashlytics from '@services/crashlytics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteQuery } from '@tanstack/react-query';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

import ProductCard from '@components/ProductCard';
import LocationBadge from '@components/LocationBadge';
import { useCartStore } from '@store/useCartStore';
import { useAuthStore } from '@store/useAuthStore';
import { COLORS, SIZES } from '@constants/theme';
import { HomeStackParamList } from '@navigation/HomeStackNavigator';
import { API_BASE_URL } from '@constants/api';
import { Product, ProductListSchema } from '../types/product.schema';

type Props = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, 'Home'>,
  BottomTabScreenProps<any>
>;

const API_URL = `${API_BASE_URL}/api/products`;

const fetchProductsAPI = async (): Promise<Product[]> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error('Lỗi mạng từ Server NestJS');
    }
    const rawData = await response.json(); // Dữ liệu thô từ Server

    // TRẠM KIỂM SOÁT ZOD: Đảm bảo dữ liệu từ NestJS khớp 100% Schema
    const result = ProductListSchema.safeParse(rawData);
    if (!result.success) {
      console.error('❌ Zod chặn dữ liệu bẩn từ Server NestJS:', result.error.format());
      throw new Error('Dữ liệu sản phẩm từ Server không hợp lệ (Zod validation failed)!');
    }

    return result.data; // Đã được Zod đảm bảo an toàn tuyệt đối
  } catch (error) {
    // ➕ MỚI (Chương 10): Ghi lại lỗi Non-Fatal — App KHÔNG sập, nhưng Firebase vẫn nhận được báo cáo
    crashlytics().recordError(error as Error, 'ProductFetchFailed');
    throw error; // Ném lại để React Query biết Query lỗi (isError = true), UI vẫn hiển thị thông báo
  }
};

const HomeScreen = ({ navigation, route }: Props) => {
  // Lấy tổng số lượng giỏ hàng an toàn từ Zustand Store
  const totalCartQuantity = useCartStore(state => {
    const s = state as any;
    if (typeof s.totalQuantity === 'function') {
      return s.totalQuantity();
    }
    return (s.items || []).reduce((acc: number, item: any) => acc + (item.quantity || 1), 0);
  });

  const logout = useAuthStore(state => state.logout);

  // Lấy dữ liệu mã vạch trả về từ ScannerScreen (nếu có)
  const scannedCode = (route.params as any)?.scannedCode;

  // Query dữ liệu từ Server NestJS
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } =
    useInfiniteQuery({
      queryKey: ['productsFromNestJS'],
      queryFn: async () => {
        const productsList = await fetchProductsAPI();
        return {
          data: productsList,
          nextPage: undefined, // NestJS hiện tại trả về toàn bộ mảng sản phẩm
        };
      },
      initialPageParam: 1,
      getNextPageParam: lastPage => lastPage.nextPage,
    });

  const products = data ? data.pages.flatMap(page => page.data) : [];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải danh sách sản phẩm từ NestJS...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header thanh công cụ phía trên */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Khám phá</Text>
        <View style={styles.headerRight}>
          {/* Nút Hỏi AI */}
          <TouchableOpacity
            style={styles.aiBtn}
            onPress={() => navigation.navigate('AIChat')}
            activeOpacity={0.8}
          >
            <Text style={styles.aiBtnText}>🤖 Hỏi AI</Text>
          </TouchableOpacity>

          {/* Nút Giỏ hàng */}
          <TouchableOpacity
            style={styles.cartBadgeBtn}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' })}
            activeOpacity={0.8}
          >
            <Text style={styles.cartBadgeText}>Giỏ ({totalCartQuantity})</Text>
          </TouchableOpacity>

          {/* Nút Quét Mã Camera */}
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => navigation.navigate('Scanner')}
            activeOpacity={0.8}
          >
            <Text style={styles.scanBtnText}>📷 Quét Mã</Text>
          </TouchableOpacity>

          {/* Nút Đăng xuất */}
          <TouchableOpacity style={styles.logoutBtn} onPress={() => logout()} activeOpacity={0.8}>
            <Text style={styles.logoutBtnText}>Thoát</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Thẻ vị trí + phí ship */}
      <LocationBadge />

      {/* Banner thông báo kết quả quét mã */}
      {scannedCode ? (
        <View style={styles.scannedBanner}>
          <Text style={styles.scannedText}>Mã vừa quét: {scannedCode}</Text>
        </View>
      ) : null}

      {/* Danh sách sản phẩm 2 cột */}
      <FlatList
        data={products}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => <ProductCard product={item} />}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
          />
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : undefined
        }
      />
      {__DEV__ && (
        <Pressable
          onLongPress={() => {
            crashlytics().log('Dev nhấn giữ vào version text để test crash...');
            crashlytics().setUserId('dev_tester_999');
            crashlytics().crash(); // Chỉ chạy khi __DEV__ === true
          }}
          style={{ padding: 8, alignItems: 'center' }}
        >
          <Text style={{ textAlign: 'center', fontSize: 10, color: '#999999' }}>
            ShopAI v1.0.0 (Dev: nhấn giữ 2s để test Crashlytics)
          </Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: COLORS.text, fontSize: SIZES.body2 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  aiBtn: {
    backgroundColor: COLORS.primary || '#FF4D4F',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
  },
  aiBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  cartBadgeBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
  },
  cartBadgeText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  scanBtn: {
    backgroundColor: '#34C759',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
  },
  scanBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  logoutBtn: {
    backgroundColor: '#8E8E93',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  logoutBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  scannedBanner: {
    backgroundColor: '#FFF9C4',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF59D',
    alignItems: 'center',
  },
  scannedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F57F17',
  },
  listContainer: { padding: 8 },
  columnWrapper: { justifyContent: 'space-between' },
  footerLoader: { paddingVertical: 16, alignItems: 'center' },
});

export default HomeScreen;
