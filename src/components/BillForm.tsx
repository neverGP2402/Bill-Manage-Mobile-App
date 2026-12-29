import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { Bill } from '../types';
import { colors, radius, spacing } from '../theme';
import { customSplit, equalSplit } from '../utils/split';

export type BillFormInput = {
  trip_id: string; name: string; total_amount: number;
  paid_by_user_id: string; split_method: 'EQUAL' | 'CUSTOM'; note?: string;
  bill_date: string; participants: string[]; allocations?: Record<string, number>;
};

export default function BillForm({ initialBill, onSubmit, submitLabel, pendingKey }: {
  initialBill?: Bill; onSubmit: (input: BillFormInput) => Promise<void>; submitLabel: string; pendingKey: string;
}) {
  const { users, trips, isPending } = useApp();
  const activeUsers = users.filter((u) => !u.is_deleted);
  const initialParticipants = initialBill
    ? Array.from(new Set((initialBill.details ?? []).map((d) => d.debtor_user_id).concat(initialBill.paid_by_user_id)))
    : activeUsers.map((u) => u.id);
  const initialAllocations = initialBill ? {
    ...Object.fromEntries((initialBill.details ?? []).map((d) => [d.debtor_user_id, d.allocated_amount])),
    [initialBill.paid_by_user_id]: initialBill.total_amount - (initialBill.details ?? []).reduce((s, d) => s + d.allocated_amount, 0),
  } : {};
  const [name, setName] = useState(initialBill?.name ?? '');
  const [total, setTotal] = useState(initialBill?.total_amount.toString() ?? '');
  const [tripId, setTripId] = useState(initialBill?.trip_id ?? trips[0]?.id ?? '');
  const [paidBy, setPaidBy] = useState(initialBill?.paid_by_user_id ?? activeUsers[0]?.id ?? '');
  const [splitMethod, setSplitMethod] = useState<'EQUAL' | 'CUSTOM'>(initialBill?.split_method ?? 'EQUAL');
  const [participants, setParticipants] = useState<string[]>(initialParticipants);
  const [allocations, setAllocations] = useState<Record<string, number>>(initialAllocations);
  const [note, setNote] = useState(initialBill?.note ?? '');
  const [saving, setSaving] = useState(false);
  const defaultsLoaded = useRef(false);
  const totalNumber = Number(total) || 0;
  const customTotal = useMemo(() => participants.reduce((sum, id) => sum + (allocations[id] ?? 0), 0), [participants, allocations]);
  const toggleParticipant = (id: string) => setParticipants((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  useEffect(() => {
    if (initialBill || defaultsLoaded.current || trips.length === 0 || activeUsers.length === 0) return;
    defaultsLoaded.current = true;
    setTripId((current) => current || trips[0].id);
    setPaidBy((current) => current || activeUsers[0].id);
    setParticipants((current) => current.length > 0 ? current : activeUsers.map((user) => user.id));
  }, [activeUsers, initialBill, trips]);
  const submit = async () => {
    const missing = [
      !name.trim() ? 'Tên bill' : '',
      totalNumber <= 0 ? 'Tổng tiền' : '',
      !tripId ? 'Chuyến đi' : '',
      !paidBy ? 'Người ứng tiền' : '',
      participants.length === 0 ? 'Thành viên tham gia' : '',
    ].filter(Boolean);
    if (missing.length > 0) {
      Alert.alert('Thiếu dữ liệu', `Cần nhập/chọn: ${missing.join(', ')}.`);
      return;
    }
    const allocationInput = participants.map((userId) => ({ userId, amount: allocations[userId] ?? 0 }));
    if (splitMethod === 'CUSTOM' && !customSplit(totalNumber, allocationInput).valid) {
      Alert.alert('Phân bổ sai', 'Tổng phân bổ tùy chỉnh phải bằng tổng bill.');
      return;
    }
    setSaving(true);
    try {
      const finalAllocations = splitMethod === 'EQUAL'
        ? Object.fromEntries(equalSplit(totalNumber, participants).map((x) => [x.userId, x.amount]))
        : allocations;
      await onSubmit({ trip_id: tripId, name: name.trim(), total_amount: totalNumber,
        paid_by_user_id: paidBy, split_method: splitMethod, note: note.trim() || undefined,
        bill_date: initialBill?.bill_date ?? new Date().toISOString(), participants, allocations: finalAllocations });
    } catch (e) {
      Alert.alert('Không thể lưu', e instanceof Error ? e.message : 'Lỗi không xác định.');
    } finally {
      setSaving(false);
    }
  };
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54 }}>
    <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>{initialBill ? 'Sửa bill' : 'Thêm bill'}</Text>
    <Field label="Tên bill"><TextInput value={name} onChangeText={setName} style={input} /></Field>
    <Field label="Tổng tiền VND"><TextInput value={total} onChangeText={setTotal} keyboardType="number-pad" style={input} /></Field>
    <Field label="Chuyến đi"><View style={choices}>{trips.filter((t) => !t.is_deleted).map((t) => <Choice key={t.id} selected={tripId === t.id} label={t.name} onPress={() => setTripId(t.id)} />)}</View></Field>
    <Field label="Người ứng tiền"><View style={choices}>{activeUsers.map((u) => <Choice key={u.id} selected={paidBy === u.id} label={u.name} onPress={() => setPaidBy(u.id)} />)}</View></Field>
    <Field label="Phương thức chia"><View style={{ flexDirection: 'row', gap: 8 }}><Choice selected={splitMethod === 'EQUAL'} label="Chia đều" onPress={() => setSplitMethod('EQUAL')} /><Choice selected={splitMethod === 'CUSTOM'} label="Tùy chỉnh" onPress={() => setSplitMethod('CUSTOM')} /></View></Field>
    <Field label="Thành viên tham gia"><View style={choices}>{activeUsers.map((u) => <Choice key={u.id} selected={participants.includes(u.id)} label={u.name} onPress={() => toggleParticipant(u.id)} />)}</View></Field>
    {splitMethod === 'CUSTOM' ? <Field label={`Tổng phân bổ: ${customTotal.toLocaleString('vi-VN')} VND`}>{participants.map((id) => {
      const user = activeUsers.find((u) => u.id === id);
      return <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}><Text style={{ width: 90, color: colors.text }}>{user?.name}</Text><TextInput keyboardType="number-pad" value={allocations[id]?.toString() ?? ''} onChangeText={(v) => setAllocations((p) => ({ ...p, [id]: Number(v) || 0 }))} style={[input, { flex: 1 }]} /></View>;
    })}</Field> : null}
    <Field label="Ghi chú"><TextInput value={note} onChangeText={setNote} multiline style={[input, { height: 90 }]} /></Field>
    <Pressable disabled={saving || isPending(pendingKey)} onPress={() => void submit()} style={{ backgroundColor: colors.primary, padding: 16, borderRadius: radius.pill, alignItems: 'center', marginTop: spacing.lg, opacity: saving || isPending(pendingKey) ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{saving || isPending(pendingKey) ? 'Đang lưu...' : submitLabel}</Text></Pressable>
  </ScrollView>;
}
const input = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 13, color: colors.text };
const choices = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <View style={{ marginTop: spacing.md }}><Text style={{ color: colors.text, fontWeight: '700', marginBottom: 8 }}>{label}</Text>{children}</View>; }
function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: selected ? colors.primary : colors.surface, borderWidth: 1, borderColor: selected ? colors.primary : colors.border }}><Text style={{ color: selected ? '#fff' : colors.text, fontWeight: '700' }}>{label}</Text></Pressable>; }
