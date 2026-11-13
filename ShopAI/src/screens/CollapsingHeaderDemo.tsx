// src/screens/CollapsingHeaderDemo.tsx

import React, { useState } from 'react';
import { StyleSheet, View, TextInput } from 'react-native';

import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

import { FlashList } from '@shopify/flash-list';

import ProductCard from '../components/ProductCard';

import { MOCK_PRODUCTS, Product } from '@data/mockProducts';
import { COLORS, SIZES } from '@constants/theme';

const HEADER_MAX_HEIGHT = 180;
const HEADER_MIN_HEIGHT = 64;
const SCROLL_RANGE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

export default function CollapsingHeaderDemo() {
  // =========================
  // SEARCH
  // =========================

  const [search, setSearch] = useState('');

  const filteredProducts = MOCK_PRODUCTS.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  // =========================
  // COLLAPSING HEADER
  // =========================

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Header co từ 180 -> 64
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const height = interpolate(
      scrollY.value,
      [0, SCROLL_RANGE],
      [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
      Extrapolation.CLAMP,
    );

    return {
      height,
    };
  });

  // Tiêu đề co chữ từ 28 -> 18
  const titleAnimatedStyle = useAnimatedStyle(() => {
    const fontSize = interpolate(scrollY.value, [0, SCROLL_RANGE], [28, 18], Extrapolation.CLAMP);

    const opacity = interpolate(
      scrollY.value,
      [0, SCROLL_RANGE * 0.8],
      [1, 0.5],
      Extrapolation.CLAMP,
    );

    return {
      fontSize,
      opacity,
    };
  });

  // =========================
  // UI
  // =========================

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Animated.View style={[styles.header, headerAnimatedStyle]}>
        <Animated.Text style={[styles.headerTitle, titleAnimatedStyle]}>Khám phá</Animated.Text>
      </Animated.View>

      {/* SEARCH */}
      <View style={styles.searchContainer}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm kiếm sản phẩm..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
      </View>

      {/* PRODUCT LIST */}
      <FlashList<Product>
        data={filteredProducts}
        keyExtractor={(item: Product) => item.id}
        renderItem={({ item }: { item: Product }) => <ProductCard product={item} />}
        numColumns={2}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

// =========================
// STYLES
// =========================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    justifyContent: 'flex-end',
    paddingHorizontal: SIZES.padding,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  headerTitle: {
    fontWeight: 'bold',
    color: COLORS.text,
  },

  searchContainer: {
    paddingHorizontal: SIZES.padding,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
  },

  searchInput: {
    height: 44,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.background,
    color: COLORS.text,
  },

  listContent: {
    padding: SIZES.padding / 2,
  },
});
