import React, { useState } from 'react';
import { Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import axiosClient from '@api/axiosClient'; // ➕ MỚI: Dùng axiosClient gọi API NestJS
import ShopButton from '@components/ShopButton';
import ShopInput from '@components/ui/ShopInput';
import { COLORS, SIZES } from '@constants/theme';
import { useAuthStore } from '@store/useAuthStore';

const RegisterScreen = () => {
  const navigation = useNavigation<any>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null); // ➕ MỚI: Quản lý lỗi từ Server
  const [loading, setLoading] = useState(false);

  // Lấy hàm login trực tiếp từ Zustand Store
  const login = useAuthStore(state => state.login);

  const validate = () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Họ tên tối thiểu 2 ký tự';
    if (!email.includes('@')) next.email = 'Email không hợp lệ (phải chứa @)';
    if (password.length < 6) next.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    if (confirm !== password) next.confirm = 'Xác nhận mật khẩu không khớp';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    setServerError(null);

    try {
      // 🚀 Gọi API thật POST /api/auth/register trên NestJS Server
      const response = await axiosClient.post<{ accessToken: string }>('/api/auth/register', {
        email,
        password,
        name: name.trim(),
      });

      // Lưu JWT Token thật vào Zustand Store (App.tsx tự phát hiện và chuyển sang MainTabs)
      login(response.data.accessToken);
    } catch (error: any) {
      const msg = error?.response?.data?.message;
      setServerError(
        Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Đăng ký thất bại, vui lòng thử lại'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Tạo tài khoản</Text>
      <Text style={styles.subtitle}>Đăng ký để mua sắm trên ShopAI</Text>

      <ShopInput
        label="Họ tên"
        placeholder="Nguyễn Văn A"
        value={name}
        onChangeText={setName}
        error={errors.name}
      />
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
      <ShopInput
        label="Xác nhận mật khẩu"
        placeholder="Nhập lại mật khẩu"
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        secureTextEntry
      />

      {/* ⚠️ Dòng hiển thị lỗi từ Server NestJS */}
      {serverError && <Text style={styles.errorText}>⚠️ {serverError}</Text>}

      <ShopButton
        title="Đăng ký ngay"
        onPress={handleRegister}
        isLoading={loading}
        style={styles.submitBtn}
      />

      <Pressable onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
        <Text style={styles.loginLinkText}>
          Đã có tài khoản? <Text style={styles.loginLinkBold}>Đăng nhập</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SIZES.padding,
  },
  title: {
    fontSize: 32,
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
  submitBtn: { marginTop: 8 },
  loginLink: { marginTop: 20, alignItems: 'center' },
  loginLinkText: { fontSize: SIZES.body2, color: COLORS.textLight },
  loginLinkBold: { color: COLORS.primary, fontWeight: '700' },
});

export default RegisterScreen;
