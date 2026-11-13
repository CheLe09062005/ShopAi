// src/components/ProductCard.tsx
import React, { memo, useEffect } from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { COLORS, SIZES } from '@constants/theme';
import ShopButton from '@components/ShopButton';
import { Product } from '../types/product.schema';
import { useCartStore } from '@store/useCartStore';
import { HomeStackParamList } from '@navigation/HomeStackNavigator';

const { width } = Dimensions.get('window');
const GAP = SIZES.padding;
const CARD_WIDTH = (width - GAP * 3) / 2;

interface Props {
  product: Product;
}

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

const ProductCard = ({ product }: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const addItem = useCartStore(state => state.addItem);

  // Hiệu ứng Fade-in Reanimated từ Chương 4
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 });
  }, [opacity]);

  const fadeInStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!product) return null;

  // Xử lý chuyển hướng khi chạm vào bất kỳ đâu trên thẻ sản phẩm
  const handlePressCard = () => {
    navigation.navigate('ProductDetail', { productId: product.id });
  };

  return (
    <Animated.View style={[styles.card, fadeInStyle]}>
      <TouchableOpacity activeOpacity={0.85} onPress={handlePressCard} style={styles.touchable}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <Text style={styles.price}>
            {new Intl.NumberFormat('vi-VN', {
              style: 'currency',
              currency: 'VND',
            }).format(product.price)}
          </Text>

          {/* Nút "Mua ngay" bấm riêng để thêm hàng vào Zustand Cart Store */}
          <ShopButton
            title="Mua ngay"
            onPress={() => addItem(product)}
            style={styles.button}
            textStyle={styles.smallText}
          />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    marginHorizontal: GAP / 2,
    marginBottom: GAP,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  touchable: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: CARD_WIDTH,
  },
  infoContainer: {
    padding: 10,
  },
  name: {
    fontSize: SIZES.body2,
    color: COLORS.text,
    fontWeight: '500',
    height: 40,
  },
  price: {
    fontSize: SIZES.body1,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  button: {
    height: 36,
  },
  smallText: {
    fontSize: 12,
  },
});

export default memo(ProductCard);
