// src/services/crashlytics.ts
// Safe adapter cho Firebase Crashlytics v27+ (modular API)
// Tất cả calls đều được bọc try/catch để tránh crash khi Firebase chưa có credentials thật

import { getCrashlytics } from '@react-native-firebase/crashlytics';
import * as FirebaseCrashlytics from '@react-native-firebase/crashlytics';

// ─── Safe no-op fallback khi Firebase chưa khởi tạo được ───────────────────
const noop = (..._args: any[]) => {};
const noopAsync = async (..._args: any[]) => {};
const safeStub = {
  log: noop,
  recordError: noop,
  crash: noop,
  setAttribute: noop,
  setAttributes: noop,
  setUserId: noop,
  checkForUnsentReports: noopAsync,
  sendUnsentReports: noopAsync,
  deleteUnsentReports: noopAsync,
  didCrashOnPreviousExecution: async () => false,
  setCrashlyticsCollectionEnabled: noop,
  isCrashlyticsCollectionEnabled: false,
};

// ─── Safe wrapper — trả về instance thật nếu được, fallback stub nếu fail ──
function getSafeInstance(): typeof safeStub {
  try {
    const instance = getCrashlytics();
    if (!instance) return safeStub;
    return {
      log: (message: string) => {
        try { FirebaseCrashlytics.log(instance, message); } catch {}
      },
      recordError: (error: Error, jsErrorName?: string) => {
        try { FirebaseCrashlytics.recordError(instance, error, jsErrorName); } catch {}
      },
      crash: () => {
        try { FirebaseCrashlytics.crash(instance); } catch {}
      },
      setAttribute: (name: string, value: string) => {
        try { FirebaseCrashlytics.setAttribute(instance, name, value); } catch {}
      },
      setAttributes: (attributes: Record<string, string>) => {
        try { FirebaseCrashlytics.setAttributes(instance, attributes); } catch {}
      },
      setUserId: (userId: string) => {
        try { FirebaseCrashlytics.setUserId(instance, userId); } catch {}
      },
      checkForUnsentReports: () => {
        try { return FirebaseCrashlytics.checkForUnsentReports(instance); } catch { return Promise.resolve(false as any); }
      },
      sendUnsentReports: () => {
        try { return FirebaseCrashlytics.sendUnsentReports(instance); } catch { return Promise.resolve(); }
      },
      deleteUnsentReports: () => {
        try { return FirebaseCrashlytics.deleteUnsentReports(instance); } catch { return Promise.resolve(); }
      },
      didCrashOnPreviousExecution: () => {
        try { return FirebaseCrashlytics.didCrashOnPreviousExecution(instance); } catch { return Promise.resolve(false); }
      },
      setCrashlyticsCollectionEnabled: (enabled: boolean) => {
        try { FirebaseCrashlytics.setCrashlyticsCollectionEnabled(instance, enabled); } catch {}
      },
      isCrashlyticsCollectionEnabled: instance.isCrashlyticsCollectionEnabled ?? false,
    };
  } catch (e) {
    __DEV__ && console.warn('[Crashlytics] Firebase chưa khởi tạo, dùng stub no-op:', e);
    return safeStub;
  }
}

export const crashlytics = () => getSafeInstance();

export default crashlytics;
