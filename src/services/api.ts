import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppConfig } from '../types';
import { uuid } from '../utils/money';

const CONFIG_KEY = '@travel-expense/config';
const REQUEST_TIMEOUT_MS = 60_000;
const DEFAULT_CONFIG: AppConfig = {
  webAppUrl: 'https://script.google.com/macros/s/AKfycbwo2IJNHxm-ijeScvyTZSC7G2ej4txnZoJX1wUnp8jlEEA2mCNqDkrxU1n48gWs6Vq6Cw/exec',
  spreadsheetId: '1jyf5nyL_7WYyNbOod2vdBkxQcIIa0cYaj9o0Bf3a6eA',
};

function isValidConfig(config: AppConfig) {
  return config.webAppUrl.startsWith('https://script.google.com/macros/s/')
    && config.webAppUrl.endsWith('/exec')
    && config.spreadsheetId.length > 10;
}

export async function getConfig(): Promise<AppConfig | null> {
  const raw = await AsyncStorage.getItem(CONFIG_KEY);
  if (!raw) return DEFAULT_CONFIG;
  try {
    const parsed = JSON.parse(raw) as AppConfig;
    return isValidConfig(parsed) ? parsed : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function saveConfig(config: AppConfig) {
  await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export async function apiRequest<T>(action: string, payload: unknown = {}, requestId?: string): Promise<T> {
  const config = await getConfig();
  if (!config?.webAppUrl) throw new Error('Chưa cấu hình Apps Script Web App URL.');
  const getActions = new Set([
    'app.health','trip.list','trip.create','trip.update',
    'user.list','user.create','user.update','user.softDelete','user.restore',
    'bill.list','bill.get','bill.create','bill.update','bill.softDelete','bill.restore','billImage.list','billImage.uploadFinalize','billImage.delete','billImage.deleteByBill',
    'payment.confirmDetail','payment.confirmBill','payment.history',
    'report.summary','report.expenses',
  ]);
  const finalRequestId = requestId ?? uuid();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(getActions.has(action)
      ? `${config.webAppUrl}?action=${encodeURIComponent(action)}&requestId=${encodeURIComponent(finalRequestId)}&payload=${encodeURIComponent(JSON.stringify(payload))}`
      : config.webAppUrl, {
      method: getActions.has(action) ? 'GET' : 'POST',
      headers: getActions.has(action) ? undefined : { 'Content-Type': 'text/plain;charset=utf-8' },
      body: getActions.has(action) ? undefined : JSON.stringify({ action, requestId: finalRequestId, payload }),
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    if (!json.success) throw new Error(json.error?.message ?? 'Apps Script trả lỗi.');
    return json.data as T;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('Kết nối quá thời gian chờ. Vui lòng kiểm tra mạng và thử lại.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

