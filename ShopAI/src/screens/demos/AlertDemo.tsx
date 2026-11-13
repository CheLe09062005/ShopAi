import React from 'react';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';

export default function AlertDemo() {
  const showAlert = () => {
    Alert.alert('ShopAI', 'Đã thêm vào giỏ', [
      { text: 'Ở lại', style: 'cancel' },
      { text: 'Xem giỏ', onPress: () => {} },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Alert Demo</Text>

      <Pressable style={styles.button} onPress={showAlert}>
        <Text style={styles.buttonText}>Thêm vào giỏ</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 20,
  },

  button: {
    backgroundColor: '#FF4D4F',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
