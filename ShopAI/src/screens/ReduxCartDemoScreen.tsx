// src/screens/ReduxCartDemoScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { addItem, removeItem } from '@store/redux/cartSlice';
import type { RootState, AppDispatch } from '@store/redux/store';
import ShopButton from '@components/ShopButton';
import { COLORS, SIZES } from '@constants/theme';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

const ReduxCartDemoScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const items = useSelector((state: RootState) => state.cart.items);
  const totalAmount = items.reduce((sum, item) => sum + item.price * (item.quantity ?? 1), 0);

  const handleAddSampleItem = () => {
    dispatch(
      addItem({
        id: `demo_${Date.now()}`,
        name: 'Sản phẩm Redux Demo',
        price: 150000,
        image: 'https://picsum.photos/200',
      }),
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Demo Redux Toolkit Cart</Text>

        <ShopButton
          title="+ Thêm sản phẩm mẫu (Redux)"
          onPress={handleAddSampleItem}
          style={styles.addBtn}
        />

        <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemPrice}>
                  {formatCurrency(item.price)} x {item.quantity}
                </Text>
              </View>
              <ShopButton
                title="Xóa"
                onPress={() => dispatch(removeItem(item.id))}
                style={styles.deleteBtn}
                textStyle={styles.deleteBtnText}
              />
            </View>
          )}
        />

        <View style={styles.footer}>
          <Text style={styles.totalLabel}>
            Tổng tiền Redux: <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: COLORS.text,
  },
  addBtn: {
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: SIZES.radius,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: SIZES.body2,
    color: COLORS.text,
    fontWeight: '500',
  },
  itemPrice: {
    fontSize: SIZES.body2,
    color: COLORS.primary,
    marginTop: 2,
  },
  deleteBtn: {
    width: 70,
    height: 32,
    backgroundColor: COLORS.error,
  },
  deleteBtnText: {
    fontSize: 12,
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: SIZES.body1,
    color: COLORS.text,
  },
  totalValue: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});

export default ReduxCartDemoScreen;
