// src/screens/CartScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCartStore } from '@store/useCartStore';
import ShopButton from '@components/ShopButton';
import { COLORS, SIZES } from '@constants/theme';

const formatCurrency = (value: number = 0) => {
  try {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  } catch {
    return `${value.toLocaleString()} đ`;
  }
};

const CartScreen = ({ navigation }: any) => {
  // 1. TẤT CẢ HOOKS BẮT BUỘC KHAI BÁO CÙNG NHAU Ở ĐẦU COMPONENT
  const items = useCartStore(state => state.items) || [];
  const removeItem = useCartStore(state => state.removeItem);
  const updateQuantity = useCartStore(state => (state as any).updateQuantity);

  // Selector tính tổng tiền an toàn ngay trong hook (Tránh gọi Hook conditionally)
  const totalPrice = useCartStore(state => {
    const s = state as any;
    if (typeof s.totalPrice === 'function') {
      return s.totalPrice();
    }
    if (typeof s.totalPrice === 'number') {
      return s.totalPrice;
    }
    return (s.items || []).reduce(
      (acc: number, item: any) => acc + (item.price || 0) * (item.quantity || 1),
      0,
    );
  });

  // 2. TRẠNG THÁI TRỐNG (Empty State)
  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống trơn!</Text>
          <Text style={styles.emptySubText}>
            Hãy khám phá các sản phẩm công nghệ hot nhất trên ShopAI ngay.
          </Text>
          <ShopButton
            title="Quay về mua sắm"
            onPress={() => navigation.navigate('MainTabs', { screen: 'HomeTab' })}
            style={styles.backBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Giỏ hàng của bạn</Text>
        <Text style={styles.itemCountBadge}>{items.length} món</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item, index) => item.id || String(index)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          // Ép kiểu an toàn tránh lỗi TS2339 'Property product does not exist on type CartItem'
          const cartItem = item as any;
          const product = cartItem.product || cartItem;
          const itemId = cartItem.id;
          const quantity = cartItem.quantity || 1;
          const price = cartItem.price || product.price || 0;
          const name = cartItem.name || product.name || product.title || 'Sản phẩm ShopAI';
          const imageUri = cartItem.image || product.image;

          return (
            <View style={styles.cartItem}>
              {/* Ảnh sản phẩm */}
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.itemImage} resizeMode="contain" />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderEmoji}>🛍️</Text>
                </View>
              )}

              {/* Thông tin sản phẩm */}
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {name}
                </Text>
                <Text style={styles.itemPrice}>{formatCurrency(price)}</Text>

                {/* Bộ nút tăng/giảm số lượng */}
                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => {
                      if (quantity > 1 && typeof updateQuantity === 'function') {
                        updateQuantity(itemId, quantity - 1);
                      } else {
                        removeItem(itemId);
                      }
                    }}
                  >
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>

                  <Text style={styles.qtyText}>{quantity}</Text>

                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => {
                      if (typeof updateQuantity === 'function') {
                        updateQuantity(itemId, quantity + 1);
                      }
                    }}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Nút xóa sản phẩm */}
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => removeItem(itemId)}
                activeOpacity={0.7}
              >
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Thanh tổng tiền & Nút Đặt hàng */}
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tổng tiền hàng:</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalPrice)}</Text>
        </View>

        {/* Nối sang Modal CheckoutScreen ở RootStackNavigator */}
        <ShopButton
          title="Tiến hành Thanh toán"
          onPress={() => navigation.navigate('Checkout')}
          style={styles.checkoutBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: {
    fontSize: SIZES.h2 || 18,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  backBtn: { width: 200 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerTitle: { fontSize: SIZES.h1 || 20, fontWeight: 'bold', color: COLORS.text },
  itemCountBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    backgroundColor: '#FFF0E6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  listContent: { padding: SIZES.padding },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius || 10,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  itemImage: { width: 64, height: 64, borderRadius: 8, marginRight: 12 },
  placeholderImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: { fontSize: 20 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, color: COLORS.text, fontWeight: '600', marginBottom: 4 },
  itemPrice: { fontSize: 14, color: COLORS.primary, fontWeight: 'bold', marginBottom: 8 },
  quantityRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  qtyText: { marginHorizontal: 12, fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  deleteBtn: { padding: 8, marginLeft: 8 },
  deleteIcon: { fontSize: 18 },
  footer: {
    padding: SIZES.padding,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  checkoutBtn: { width: '100%' },
});

export default CartScreen;
