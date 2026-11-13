import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import axiosClient from '@api/axiosClient'; // ➕ MỚI: Dùng axiosClient gọi API NestJS
import ShopButton from '@components/ShopButton';
import ShopInput from '@components/ui/ShopInput';
import { COLORS, SIZES } from '@constants/theme';
import { useAuthStore } from '@store/useAuthStore';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null); // ➕ MỚI: Quản lý lỗi từ Server
  const [loading, setLoading] = useState(false);

  // Lấy hàm login trực tiếp từ Zustand Store
  const login = useAuthStore(state => state.login);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.includes('@')) next.email = 'Email không hợp lệ (phải chứa @)';
    if (password.length < 6) next.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    setServerError(null);

    try {
      // 🚀 Gọi API thật POST /api/auth/login trên NestJS Server
      const response = await axiosClient.post<{ accessToken: string }>('/api/auth/login', {
        email,
        password,
      });

      // Lưu JWT Token thật vào Zustand Store (App.tsx sẽ tự động nhận diện và chuyển trang)
      login(response.data.accessToken);
    } catch (error: any) {
      const serverMsg = error?.response?.data?.message;
      const message = Array.isArray(serverMsg)
        ? serverMsg.join(', ') // ValidationPipe trả về mảng thông báo
        : (serverMsg ?? 'Đăng nhập thất bại, vui lòng thử lại');

      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ShopAI</Text>
      <Text style={styles.subtitle}>Vui lòng đăng nhập để tiếp tục</Text>

      <ShopInput
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <ShopInput
        label="Mật khẩu"
        placeholder="Ít nhất 6 ký tự"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
      />

      {/* ⚠️ Dòng hiển thị lỗi từ Server NestJS */}
      {serverError && <Text style={styles.errorText}>⚠️ {serverError}</Text>}

      <ShopButton
        title="Đăng nhập ngay"
        onPress={handleLogin}
        isLoading={loading}
        style={styles.loginBtn}
      />

      <Pressable onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
        <Text style={styles.registerLinkText}>
          Chưa có tài khoản? <Text style={styles.registerLinkBold}>Đăng ký</Text>
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SIZES.padding,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: SIZES.body1,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 32,
  },
  errorText: {
    color: COLORS.error || '#FF3B30',
    fontSize: SIZES.body2,
    textAlign: 'center',
    marginBottom: 12,
  },
  loginBtn: { marginTop: 8 },
  registerLink: { marginTop: 20, alignItems: 'center' },
  registerLinkText: { fontSize: SIZES.body2, color: COLORS.textLight },
  registerLinkBold: { color: COLORS.primary, fontWeight: '700' },
});

export default LoginScreen;
