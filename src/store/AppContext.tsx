import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, getConfig, saveConfig } from '../services/api';
import { AppConfig, Bill, BillImage, PaymentHistory, Trip, User } from '../types';
import { equalSplit, customSplit } from '../utils/split';
import { uuid } from '../utils/money';

type CreateBillInput = {
  id?: string;
  trip_id: string;
  name: string;
  total_amount: number;
  paid_by_user_id: string;
  split_method: 'EQUAL' | 'CUSTOM';
  note?: string;
  bill_date?: string;
  payment_date?: string;
  participants: string[];
  allocations?: Record<string, number>;
};

type PendingTask = () => Promise<unknown>;

type ContextValue = {
  users: User[];
  trips: Trip[];
  bills: Bill[];
  paymentHistory: PaymentHistory[];
  billImages: BillImage[];
  loading: boolean;
  error: string | null;
  config: AppConfig | null;
  isPending: (key: string) => boolean;
  isProcessing: boolean;
  withProcessing: <T>(task: () => Promise<T>) => Promise<T>;
  refresh: () => Promise<void>;
  configure: (config: AppConfig) => Promise<void>;
  createUser: (name: string, avatar_color?: string, avatar?: string, note?: string) => Promise<void>;
  updateUser: (id: string, name: string, avatar_color?: string, avatar?: string, note?: string) => Promise<void>;
  softDeleteUser: (id: string) => Promise<void>;
  restoreUser: (id: string) => Promise<void>;
  createTrip: (input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => Promise<void>;
  updateTrip: (id: string, input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => Promise<void>;
  createBill: (input: CreateBillInput) => Promise<string>;
  updateBill: (id: string, input: CreateBillInput) => Promise<string>;
  deleteBillImage: (id: string) => Promise<void>;
  softDeleteBill: (id: string) => Promise<void>;
  restoreBill: (id: string) => Promise<void>;
  confirmDetail: (billDetailId: string) => Promise<void>;
  confirmBill: (billId: string) => Promise<void>;
};

const AppContext = createContext<ContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [billImages, setBillImages] = useState<BillImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const pendingRef = React.useRef(new Set<string>());
  const pendingPromiseRef = React.useRef(new Map<string, Promise<unknown>>());
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());
  const [processingCount, setProcessingCount] = useState(0);

  const runPending = useCallback(async (key: string, task: PendingTask) => {
    const existing = pendingPromiseRef.current.get(key);
    if (existing) return existing;
    if (pendingRef.current.size > 0) return Promise.reject(new Error('Đang xử lý dữ liệu khác.'));
    pendingRef.current.add(key);
    setPendingKeys(new Set(pendingRef.current));
    const promise = Promise.resolve().then(task).finally(() => {
      pendingRef.current.delete(key);
      pendingPromiseRef.current.delete(key);
      setPendingKeys(new Set(pendingRef.current));
    });
    pendingPromiseRef.current.set(key, promise);
    return promise;
  }, []);

  const withProcessing = useCallback(async <T,>(task: () => Promise<T>) => {
    setProcessingCount((count) => count + 1);
    try {
      return await task();
    } finally {
      setProcessingCount((count) => Math.max(0, count - 1));
    }
  }, []);

  const isPending = useCallback((key: string) => pendingKeys.has(key), [pendingKeys]);
  const isProcessing = pendingKeys.size > 0 || processingCount > 0;

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getConfig();
      setConfig(current);
      if (!current?.webAppUrl) {
        setError('Chưa cấu hình Apps Script Web App URL.');
        return;
      }
      const [apiUsers, apiTrips, apiBills, apiHistory, apiImages] = await Promise.all([
        apiRequest<User[]>('user.list'),
        apiRequest<Trip[]>('trip.list'),
        apiRequest<Bill[]>('bill.list'),
        apiRequest<PaymentHistory[]>('payment.history'),
        apiRequest<BillImage[]>('billImage.list'),
      ]);
      setUsers(apiUsers);
      setTrips(apiTrips);
      setBills(apiBills);
      setPaymentHistory(apiHistory);
      setBillImages(apiImages);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await runPending('data.refresh', loadData);
  }, [loadData, runPending]);

  useEffect(() => {
    const timer = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const configure = useCallback(async (next: AppConfig) => {
    await runPending('config.save', async () => {
    await saveConfig(next);
    setConfig(next);
    await loadData();
    });
  }, [loadData, runPending]);

  const createUser = useCallback(async (name: string, avatar_color?: string, avatar?: string, note?: string) => {
    await runPending('user.create', async () => {
    await apiRequest('user.create', { name, avatar_color, avatar, note }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const updateUser = useCallback(async (id: string, name: string, avatar_color?: string, avatar?: string, note?: string) => {
    await runPending(`user.update:${id}`, async () => {
    await apiRequest('user.update', { id, name, avatar_color, avatar, note }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const softDeleteUser = useCallback(async (id: string) => {
    await runPending(`user.delete:${id}`, async () => {
    await apiRequest('user.softDelete', { id }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const restoreUser = useCallback(async (id: string) => {
    await runPending(`user.restore:${id}`, async () => {
    await apiRequest('user.restore', { id }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const createTrip = useCallback(async (input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => {
    await runPending('trip.create', async () => {
    await apiRequest('trip.create', input, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const updateTrip = useCallback(async (id: string, input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => {
    await runPending(`trip.update:${id}`, async () => {
    await apiRequest('trip.update', { id, ...input }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const createBill = useCallback(async (input: CreateBillInput) => {
    const billId = await runPending('bill.create', async () => {
    const allocations = input.split_method === 'EQUAL'
      ? equalSplit(input.total_amount, input.participants)
      : input.participants.map((userId) => ({ userId, amount: input.allocations?.[userId] ?? 0 }));
    const split = customSplit(input.total_amount, allocations);
    if (input.split_method === 'CUSTOM' && !split.valid) throw new Error('Tổng phân bổ chưa bằng tổng bill.');
    const bill = await apiRequest<Bill>('bill.create', { ...input, allocations }, uuid());
    await loadData();
    return bill.id;
    });
    return billId as string;
  }, [loadData, runPending]);

  const updateBill = useCallback(async (id: string, input: CreateBillInput) => {
    await runPending(`bill.update:${id}`, async () => {
    const existing = bills.find((bill) => bill.id === id);
    if (!existing) throw new Error('Không tìm thấy bill.');
    const paid = (existing.details ?? []).some((detail) => detail.amount_paid > 0);
    const participants = input.participants.slice().sort().join('|');
    const existingParticipants = (existing.details ?? []).map((d) => d.debtor_user_id).concat(existing.paid_by_user_id).sort().join('|');
    const allocationsChanged = input.participants.some((userId) => {
      const current = existing.details?.find((d) => d.debtor_user_id === userId)?.allocated_amount ?? (userId === existing.paid_by_user_id ? existing.total_amount - (existing.details ?? []).reduce((s, d) => s + d.allocated_amount, 0) : 0);
      return current !== (input.allocations?.[userId] ?? (input.split_method === 'EQUAL' ? equalSplit(input.total_amount, input.participants).find((s) => s.userId === userId)?.amount ?? 0 : 0));
    });
    if (paid && (input.paid_by_user_id !== existing.paid_by_user_id || participants !== existingParticipants || input.total_amount !== existing.total_amount || input.split_method !== existing.split_method || allocationsChanged)) {
      throw new Error('Bill đã có thanh toán. Không thể thay đổi người ứng tiền, thành viên hoặc phân bổ. Hãy xử lý thủ công trên Sheets.');
    }
    const allocations = input.split_method === 'EQUAL'
      ? equalSplit(input.total_amount, input.participants)
      : input.participants.map((userId) => ({ userId, amount: input.allocations?.[userId] ?? 0 }));
    const split = customSplit(input.total_amount, allocations);
    if (input.split_method === 'CUSTOM' && !split.valid) throw new Error('Tổng phân bổ chưa bằng tổng bill.');
    await apiRequest('bill.update', { id, ...input, allocations }, uuid());
    await loadData();
    return id;
    });
    return id;
  }, [bills, loadData, runPending]);

  const deleteBillImage = useCallback(async (id: string) => {
    await runPending(`billImage.delete:${id}`, async () => {
      await apiRequest('billImage.delete', { id }, uuid());
      await loadData();
    });
  }, [loadData, runPending]);

  const softDeleteBill = useCallback(async (id: string) => {
    await runPending(`bill.delete:${id}`, async () => {
    await apiRequest('bill.softDelete', { id }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const restoreBill = useCallback(async (id: string) => {
    await runPending(`bill.restore:${id}`, async () => {
    await apiRequest('bill.restore', { id }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const confirmDetail = useCallback(async (billDetailId: string) => {
    await runPending(`payment.detail:${billDetailId}`, async () => {
    await apiRequest('payment.confirmDetail', { billDetailId }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const confirmBill = useCallback(async (billId: string) => {
    await runPending(`payment.bill:${billId}`, async () => {
    await apiRequest('payment.confirmBill', { billId }, uuid());
    await loadData();
    });
  }, [loadData, runPending]);

  const value = useMemo<ContextValue>(() => ({
    users, trips, bills, paymentHistory, billImages, loading, error, config,
    isPending, isProcessing, withProcessing, refresh, configure, createUser, updateUser, softDeleteUser, restoreUser, createTrip, updateTrip, createBill, updateBill, deleteBillImage, softDeleteBill, restoreBill, confirmDetail, confirmBill,
  }), [users, trips, bills, paymentHistory, billImages, loading, error, config, isPending, isProcessing, withProcessing, refresh, configure, createUser, updateUser, softDeleteUser, restoreUser, createTrip, updateTrip, createBill, updateBill, deleteBillImage, softDeleteBill, restoreBill, confirmDetail, confirmBill]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp phải nằm trong AppProvider.');
  return context;
}
