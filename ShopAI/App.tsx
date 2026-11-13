// App.tsx
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { reduxStore } from '@store/redux/store';
import { ThemeProvider } from '@contexts/ThemeContext';
import LoginScreen from '@screens/LoginScreen';
import RegisterScreen from '@screens/RegisterScreen';
import BiometricGateScreen from '@screens/BiometricGateScreen';
import RootStackNavigator from '@navigation/RootStackNavigator';
import { useAuthStore } from '@store/useAuthStore';
import { useAppLock } from '@hooks/useAppLock'; // ➕ Bổ sung Hook canh gác tự động khóa App
import crashlytics from '@services/crashlytics'; // ➕ MỚI (Chương 10)
import * as Updates from 'expo-updates'; // ➕ MỚI (Chương 10)

const AuthStack = createNativeStackNavigator();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 2,
    },
  },
});

// Giữ nguyên cấu hình Deep Linking
const linking: LinkingOptions<any> = {
  prefixes: ['shopai://'],
  config: {
    screens: {
      HomeTab: {
        screens: {
          ProductDetail: 'product/:productId',
        },
      },
    },
  },
};

function App(): React.JSX.Element {
  // Selector riêng lẻ từng thuộc tính để tối ưu re-render
  const token = useAuthStore(state => state.token);
  const isLoading = useAuthStore(state => state.isLoading);
  const checkLocalToken = useAuthStore(state => state.checkLocalToken);

  // Cổng sinh trắc học: false = đang khóa, true = đã mở
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    checkLocalToken(); // Kiểm tra Token mã hóa từ SecureStore khi khởi chạy App
  }, [checkLocalToken]);

  // Khi đăng xuất (token về null), tự động KHÓA LẠI cổng sinh trắc học
  useEffect(() => {
    if (token == null) {
      setIsUnlocked(false);
    }
  }, [token]);

  // ➕ Bổ sung: Canh gác App Lock — tự động khóa lại nếu App xuống nền quá 2 phút
  useAppLock({ isUnlocked, setIsUnlocked });

  // ➕ MỚI (Chương 10): Ghi log khởi động Crashlytics — không ảnh hưởng UI/Navigation
  useEffect(() => {
    try {
      crashlytics().log('App ShopAI đã khởi động.');
    } catch (e) {
      __DEV__ && console.warn('[Crashlytics] log() thất bại:', e);
    }
  }, []);

  // ➕ MỚI (Chương 10): Kiểm tra bản vá OTA mỗi khi App khởi động ở bản Release
  useEffect(() => {
    async function checkForUpdate() {
      if (__DEV__) return; // Không kiểm tra update khi đang chạy Dev — tránh nhiễu lúc code
      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync(); // Tải xong, khởi động lại App ngay với bản mới
        }
      } catch (error) {
        crashlytics().recordError(error as Error); // Ghi nhận lỗi Non-Fatal về Firebase
      }
    }
    checkForUpdate();
  }, []);

  // Màn hình chờ khi ứng dụng đang kiểm tra Keystore
  if (isLoading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF4D4F" />
        </View>
      </SafeAreaProvider>
    );
  }

  // Đã có Token nhưng chưa vượt qua cổng sinh trắc học -> Chặn ở màn hình BiometricGateScreen
  if (token != null && !isUnlocked) {
    return <BiometricGateScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Provider store={reduxStore}>
          <ThemeProvider>
            <NavigationContainer linking={linking}>
              {token == null ? (
                /* LUỒNG 1: CHƯA ĐĂNG NHẬP */
                <AuthStack.Navigator screenOptions={{ headerShown: false }}>
                  <AuthStack.Screen name="Login" component={LoginScreen} />
                  <AuthStack.Screen name="Register" component={RegisterScreen} />
                </AuthStack.Navigator>
              ) : (
                /* LUỒNG 2: ĐÃ ĐĂNG NHẬP & ĐÃ XÁC THỰC SINH TRẮC HỌC */
                <RootStackNavigator />
              )}
            </NavigationContainer>
          </ThemeProvider>
        </Provider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
