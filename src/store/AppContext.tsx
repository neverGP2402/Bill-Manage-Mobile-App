import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, getConfig, saveConfig } from '../services/api';
import { AppConfig, Bill, PaymentHistory, Trip, User } from '../types';
import { equalSplit, customSplit } from '../utils/split';
import { uuid } from '../utils/money';

type CreateBillInput = {
  trip_id: string;
  name: string;
  total_amount: number;
  paid_by_user_id: string;
  split_method: 'EQUAL' | 'CUSTOM';
  note?: string;
  bill_date: string;
  participants: string[];
  allocations?: Record<string, number>;
};

type PendingTask = () => Promise<void>;

type ContextValue = {
  users: User[];
  trips: Trip[];
  bills: Bill[];
  paymentHistory: PaymentHistory[];
  loading: boolean;
  error: string | null;
  demoMode: boolean;
  config: AppConfig | null;
  isPending: (key: string) => boolean;
  refresh: () => Promise<void>;
  configure: (config: AppConfig) => Promise<void>;
  createUser: (name: string, avatar_color?: string, note?: string) => Promise<void>;
  updateUser: (id: string, name: string, avatar_color?: string, note?: string) => Promise<void>;
  softDeleteUser: (id: string) => Promise<void>;
  restoreUser: (id: string) => Promise<void>;
  createTrip: (input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => Promise<void>;
  updateTrip: (id: string, input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => Promise<void>;
  createBill: (input: CreateBillInput) => Promise<void>;
  updateBill: (id: string, input: CreateBillInput) => Promise<void>;
  softDeleteBill: (id: string) => Promise<void>;
  restoreBill: (id: string) => Promise<void>;
  confirmDetail: (billDetailId: string) => Promise<void>;
  confirmBill: (billId: string) => Promise<void>;
};

const AppContext = createContext<ContextValue | null>(null);

const demoUsers: User[] = [
  { id: 'u1', name: 'An', avatar_color: '#B8A5E8', created_at: '2026-12-29T00:00:00Z', updated_at: '2026-12-29T00:00:00Z', is_deleted: false },
  { id: 'u2', name: 'Bình', avatar_color: '#A8DCC8', created_at: '2026-12-29T00:00:00Z', updated_at: '2026-12-29T00:00:00Z', is_deleted: false },
  { id: 'u3', name: 'Chi', avatar_color: '#FFB8A9', created_at: '2026-12-29T00:00:00Z', updated_at: '2026-12-29T00:00:00Z', is_deleted: false },
];
const demoTrips: Trip[] = [
  { id: 't1', name: 'Đà Lạt', currency: 'VND', created_at: '2026-12-29T00:00:00Z', updated_at: '2026-12-29T00:00:00Z', is_deleted: false },
];
const demoBills: Bill[] = [
  {
    id: 'b1', trip_id: 't1', name: 'Bữa tối', total_amount: 600000,
    paid_by_user_id: 'u1', split_method: 'EQUAL', bill_date: '2026-12-29T10:00:00Z',
    created_at: '2026-12-29T10:00:00Z', updated_at: '2026-12-29T10:00:00Z', is_deleted: false,
    details: [
      { id: 'd1', bill_id: 'b1', debtor_user_id: 'u2', creditor_user_id: 'u1', allocated_amount: 200000, amount_due: 200000, amount_paid: 0, status: 'UNPAID', created_at: '2026-12-29T10:00:00Z', updated_at: '2026-12-29T10:00:00Z' },
      { id: 'd2', bill_id: 'b1', debtor_user_id: 'u3', creditor_user_id: 'u1', allocated_amount: 200000, amount_due: 200000, amount_paid: 0, status: 'UNPAID', created_at: '2026-12-29T10:00:00Z', updated_at: '2026-12-29T10:00:00Z' },
    ],
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const pendingRef = React.useRef(new Set<string>());
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());

  const runPending = useCallback((key: string, task: PendingTask) => {
    if (pendingRef.current.has(key)) return Promise.resolve();
    pendingRef.current.add(key);
    setPendingKeys(new Set(pendingRef.current));
    return task().finally(() => {
      pendingRef.current.delete(key);
      setPendingKeys(new Set(pendingRef.current));
    });
  }, []);

  const isPending = useCallback((key: string) => pendingKeys.has(key), [pendingKeys]);

  const setDemo = useCallback(() => {
    setUsers(demoUsers);
    setTrips(demoTrips);
    setBills(demoBills);
    setDemoMode(true);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getConfig();
      setConfig(current);
      if (!current?.webAppUrl) {
        if (__DEV__) setDemo();
        else setError('Chưa cấu hình Apps Script Web App URL.');
        return;
      }
      setDemoMode(false);
      const [apiUsers, apiTrips, apiBills, apiHistory] = await Promise.all([
        apiRequest<User[]>('user.list'),
        apiRequest<Trip[]>('trip.list'),
        apiRequest<Bill[]>('bill.list'),
        apiRequest<PaymentHistory[]>('payment.history'),
      ]);
      setUsers(apiUsers);
      setTrips(apiTrips);
      setBills(apiBills);
      setPaymentHistory(apiHistory);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }, [setDemo]);

  useEffect(() => {
    const timer = setTimeout(() => { void refresh(); }, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const configure = useCallback(async (next: AppConfig) => {
    await runPending('config.save', async () => {
    await saveConfig(next);
    setConfig(next);
    setDemoMode(false);
    await refresh();
    });
  }, [refresh, runPending]);

  const createUser = useCallback(async (name: string, avatar_color?: string, note?: string) => {
    await runPending('user.create', async () => {
    const now = new Date().toISOString();
    if (demoMode) {
      setUsers((prev) => [...prev, { id: uuid(), name, avatar_color, note, created_at: now, updated_at: now, is_deleted: false }]);
      return;
    }
    await apiRequest('user.create', { name, avatar_color, note }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const updateUser = useCallback(async (id: string, name: string, avatar_color?: string, note?: string) => {
    await runPending(`user.update:${id}`, async () => {
    if (demoMode) {
      setUsers((prev) => prev.map((user) => user.id === id ? { ...user, name, avatar_color, note, updated_at: new Date().toISOString() } : user));
      return;
    }
    await apiRequest('user.update', { id, name, avatar_color, note }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const softDeleteUser = useCallback(async (id: string) => {
    await runPending(`user.delete:${id}`, async () => {
    if (demoMode) {
      setUsers((prev) => prev.map((user) => user.id === id ? { ...user, is_deleted: true, deleted_at: new Date().toISOString() } : user));
      return;
    }
    await apiRequest('user.softDelete', { id }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const restoreUser = useCallback(async (id: string) => {
    await runPending(`user.restore:${id}`, async () => {
    if (demoMode) {
      setUsers((prev) => prev.map((user) => user.id === id ? { ...user, is_deleted: false, deleted_at: undefined } : user));
      return;
    }
    await apiRequest('user.restore', { id }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const createTrip = useCallback(async (input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => {
    await runPending('trip.create', async () => {
    const now = new Date().toISOString();
    if (demoMode) {
      setTrips((prev) => [...prev, { id: uuid(), ...input, currency: input.currency ?? 'VND', created_at: now, updated_at: now, is_deleted: false }]);
      return;
    }
    await apiRequest('trip.create', input, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const updateTrip = useCallback(async (id: string, input: { name: string; description?: string; start_date?: string; end_date?: string; currency?: string }) => {
    await runPending(`trip.update:${id}`, async () => {
    if (demoMode) {
      setTrips((prev) => prev.map((trip) => trip.id === id ? { ...trip, ...input, updated_at: new Date().toISOString() } : trip));
      return;
    }
    await apiRequest('trip.update', { id, ...input }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const createBill = useCallback(async (input: CreateBillInput) => {
    await runPending('bill.create', async () => {
    const now = new Date().toISOString();
    const allocations = input.split_method === 'EQUAL'
      ? equalSplit(input.total_amount, input.participants)
      : input.participants.map((userId) => ({ userId, amount: input.allocations?.[userId] ?? 0 }));
    const split = customSplit(input.total_amount, allocations);
    if (input.split_method === 'CUSTOM' && !split.valid) throw new Error('Tổng phân bổ chưa bằng tổng bill.');
    if (demoMode) {
      const billId = uuid();
      const details = allocations
        .filter((item) => item.userId !== input.paid_by_user_id)
        .map((item) => ({
          id: uuid(), bill_id: billId, debtor_user_id: item.userId, creditor_user_id: input.paid_by_user_id,
          allocated_amount: item.amount, amount_due: item.amount, amount_paid: 0, status: 'UNPAID' as const,
          created_at: now, updated_at: now,
        }));
      const { participants: _participants, allocations: _allocations, ...billInput } = input;
      setBills((prev) => [...prev, {
        id: billId,
        ...billInput,
        created_at: now,
        updated_at: now,
        is_deleted: false,
        details,
      }]);
      return;
    }
    await apiRequest('bill.create', { ...input, allocations }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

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
    if (demoMode) {
      const details = allocations.filter((item) => item.userId !== input.paid_by_user_id).map((item) => ({
        id: existing.details?.find((d) => d.debtor_user_id === item.userId)?.id ?? uuid(),
        bill_id: id, debtor_user_id: item.userId, creditor_user_id: input.paid_by_user_id,
        allocated_amount: item.amount, amount_due: item.amount, amount_paid: 0, status: 'UNPAID' as const,
        created_at: existing.details?.find((d) => d.debtor_user_id === item.userId)?.created_at ?? new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));
      setBills((prev) => prev.map((bill) => bill.id === id ? { ...bill, ...input, allocations: undefined, participants: undefined, updated_at: new Date().toISOString(), details } : bill));
      return;
    }
    await apiRequest('bill.update', { id, ...input, allocations }, uuid());
    await refresh();
    });
  }, [bills, demoMode, refresh, runPending]);

  const softDeleteBill = useCallback(async (id: string) => {
    await runPending(`bill.delete:${id}`, async () => {
    if (demoMode) {
      setBills((prev) => prev.map((bill) => bill.id === id ? { ...bill, is_deleted: true, deleted_at: new Date().toISOString() } : bill));
      return;
    }
    await apiRequest('bill.softDelete', { id }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const restoreBill = useCallback(async (id: string) => {
    await runPending(`bill.restore:${id}`, async () => {
    if (demoMode) {
      setBills((prev) => prev.map((bill) => bill.id === id ? { ...bill, is_deleted: false, deleted_at: undefined } : bill));
      return;
    }
    await apiRequest('bill.restore', { id }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const confirmDetail = useCallback(async (billDetailId: string) => {
    await runPending(`payment.detail:${billDetailId}`, async () => {
    if (demoMode) {
      setBills((prev) => prev.map((bill) => ({
        ...bill,
        details: bill.details?.map((detail) => detail.id === billDetailId
          ? { ...detail, amount_paid: detail.amount_due, status: 'PAID' as const, paid_at: new Date().toISOString(), updated_at: new Date().toISOString() }
          : detail),
      })));
      return;
    }
    await apiRequest('payment.confirmDetail', { billDetailId }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const confirmBill = useCallback(async (billId: string) => {
    await runPending(`payment.bill:${billId}`, async () => {
    if (demoMode) {
      setBills((prev) => prev.map((bill) => bill.id === billId ? {
        ...bill,
        details: bill.details?.map((detail) => detail.status === 'UNPAID'
          ? { ...detail, amount_paid: detail.amount_due, status: 'PAID' as const, paid_at: new Date().toISOString(), updated_at: new Date().toISOString() }
          : detail),
      } : bill));
      return;
    }
    await apiRequest('payment.confirmBill', { billId }, uuid());
    await refresh();
    });
  }, [demoMode, refresh, runPending]);

  const value = useMemo<ContextValue>(() => ({
    users, trips, bills, paymentHistory, loading, error, demoMode, config,
    isPending, refresh, configure, createUser, updateUser, softDeleteUser, restoreUser, createTrip, updateTrip, createBill, updateBill, softDeleteBill, restoreBill, confirmDetail, confirmBill,
  }), [users, trips, bills, paymentHistory, loading, error, demoMode, config, isPending, refresh, configure, createUser, updateUser, softDeleteUser, restoreUser, createTrip, updateTrip, createBill, updateBill, softDeleteBill, restoreBill, confirmDetail, confirmBill]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp phải nằm trong AppProvider.');
  return context;
}
