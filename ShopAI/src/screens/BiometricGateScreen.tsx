// src/screens/BiometricGateScreen.tsx
import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

import { useAuthStore } from '@store/useAuthStore';
import { COLORS } from '@constants/theme';

interface Props {
  onUnlock: () => void;
}

const BiometricGateScreen = ({ onUnlock }: Props) => {
  const logout = useAuthStore(state => state.logout);

  // Chỉ phụ thuộc vào onUnlock vì biến logout không được dùng bên trong hàm này
  const handleBiometricAuth = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      // Nếu thiết bị không hỗ trợ hoặc chưa cài sinh trắc học -> Cho phép mở khoá
      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Thông báo',
          'Thiết bị chưa thiết lập Vân tay/FaceID. Tự động vượt qua cổng bảo mật!',
          [{ text: 'Đồng ý', onPress: onUnlock }],
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Xác thực sinh trắc học để truy cập ShopAI',
        fallbackLabel: 'Nhập mật khẩu',
      });

      if (result.success) {
        onUnlock();
      } else {
        Alert.alert('Xác thực thất bại', 'Vui lòng thử lại hoặc đăng xuất tài khoản!');
      }
    } catch (error) {
      console.error('Lỗi sinh trắc học:', error);
      onUnlock(); // Fallback an toàn
    }
  }, [onUnlock]);

  useEffect(() => {
    handleBiometricAuth();
  }, [handleBiometricAuth]);

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔒</Text>
      <Text style={styles.title}>Cổng Bảo Mật Sinh Trắc Học</Text>
      <Text style={styles.subtitle}>
        Vui lòng quét Vân tay hoặc FaceID để tiếp tục sử dụng ứng dụng ShopAI
      </Text>

      <TouchableOpacity style={styles.unlockBtn} onPress={handleBiometricAuth} activeOpacity={0.8}>
        <Text style={styles.unlockBtnText}>🔑 Xác thực ngay</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => logout()} activeOpacity={0.8}>
        <Text style={styles.logoutBtnText}>🚪 Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0C0F14',
    padding: 24,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  unlockBtn: {
    width: 220,
    marginBottom: 12,
    backgroundColor: COLORS.primary || '#FF4D4F',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  unlockBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  logoutBtn: {
    width: 220,
    backgroundColor: '#2A2E37',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutBtnText: {
    color: '#FF4D4F',
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default BiometricGateScreen;
