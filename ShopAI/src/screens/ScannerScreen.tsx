// src/screens/ScannerScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as VisionCameraExports from 'react-native-vision-camera';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { COLORS } from '@constants/theme';

// Safe Hooks: Tự tạo fallback ngoài top-level nếu VisionCamera chưa sẵn sàng Native Module
const useSafeCameraPermission =
  typeof VisionCameraExports.useCameraPermission === 'function'
    ? VisionCameraExports.useCameraPermission
    : () => ({
        hasPermission: false,
        requestPermission: async () => false,
      });

const useSafeCameraDevice =
  typeof VisionCameraExports.useCameraDevice === 'function'
    ? VisionCameraExports.useCameraDevice
    : () => null;

const useSafeCodeScanner =
  typeof VisionCameraExports.useCodeScanner === 'function'
    ? VisionCameraExports.useCodeScanner
    : () => undefined;

const CameraComponent = VisionCameraExports.Camera;

const ScannerScreen = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const isScanningRef = useRef(false);
  const [manualCode, setManualCode] = useState('');

  // Gọi Safe Hooks đúng chuẩn React Rules of Hooks
  const { hasPermission, requestPermission } = useSafeCameraPermission();
  const device = useSafeCameraDevice('back');

  const codeScanner = useSafeCodeScanner({
    codeTypes: ['qr', 'ean-13', 'code-128', 'code-39'],
    onCodeScanned: (codes: any[]) => {
      if (isScanningRef.current) return;
      if (codes && codes.length > 0 && codes[0]?.value) {
        isScanningRef.current = true;
        handleCodeSuccess(codes[0].value);
      }
    },
  });

  // Tự động xin quyền Camera khi mount
  useEffect(() => {
    if (!hasPermission && typeof requestPermission === 'function') {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  // Reset trạng thái quét khi màn hình active
  useEffect(() => {
    if (isFocused) {
      isScanningRef.current = false;
    }
  }, [isFocused]);

  const handleCodeSuccess = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) {
      Alert.alert('Thông báo', 'Vui lòng nhập hoặc quét mã hợp lệ!');
      return;
    }

    // Trả kết quả mã quét về màn hình HomeTab
    navigation.navigate('MainTabs', {
      screen: 'HomeTab',
      params: { scannedCode: trimmed },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Thanh Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.closeBtnText}>✕ Đóng</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quét Mã Sản Phẩm</Text>
        <View style={styles.spacer} />
      </View>

      {/* Màn hình Camera */}
      {hasPermission && device && isFocused && CameraComponent ? (
        <View style={styles.cameraContainer}>
          <CameraComponent
            codeScanner={codeScanner as any}
            device={device as any}
            isActive={isFocused}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.overlay}>
            <View style={styles.scanBox} />
            <Text style={styles.hintText}>Di chuyển máy ảnh vào mã QR / Barcode</Text>
          </View>
        </View>
      ) : (
        <View style={styles.noCameraBox}>
          <Text style={styles.noCameraText}>
            {!hasPermission
              ? 'Chưa cấp quyền truy cập Camera'
              : 'Không tìm thấy Camera vật lý (Máy ảo Android Emulator)'}
          </Text>
          {!hasPermission && (
            <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
              <Text style={styles.permBtnText}>Cấp quyền Camera</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Khu vực Giả lập quét mã (Dành riêng cho máy ảo) */}
      <View style={styles.simulatorCard}>
        <Text style={styles.simulatorTitle}>🧪 Giả lập quét mã (Dành cho máy ảo):</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Nhập mã (VD: HP-100, BARCODE-99)"
            placeholderTextColor="#888888"
            value={manualCode}
            onChangeText={setManualCode}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={() => handleCodeSuccess(manualCode || 'MOCK-QR-8888')}
            activeOpacity={0.8}
          >
            <Text style={styles.sendBtnText}>Gửi Mã</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C0F14' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  closeBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  spacer: { width: 60 },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  scanBox: {
    width: 220,
    height: 220,
    borderWidth: 2,
    borderColor: '#34C759',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  hintText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  noCameraBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginHorizontal: 16,
    backgroundColor: '#1E232A',
    borderRadius: 16,
  },
  noCameraText: { color: '#A0AEC0', textAlign: 'center', fontSize: 14, marginBottom: 12 },
  permBtn: {
    backgroundColor: COLORS.primary || '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
  simulatorCard: {
    padding: 16,
    backgroundColor: '#161B22',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: '#21262D',
  },
  simulatorTitle: { color: '#38BDF8', fontWeight: 'bold', fontSize: 13, marginBottom: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: '#0D1117',
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#30363D',
    fontSize: 13,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 8,
  },
  sendBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
});

export default ScannerScreen;
