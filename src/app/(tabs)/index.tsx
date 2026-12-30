import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { CirclePlus, RefreshCw, Search } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';

function statusFor(details: Array<{ status: 'UNPAID' | 'PAID' }>) {
  if (details.length === 0) return 'NO_DEBT';
  const paid = details.filter((detail) => detail.status === 'PAID').length;
  if (paid === 0) return 'UNPAID';
  if (paid === details.length) return 'PAID';
  return 'PARTIAL';
}

function statusVi(status: string) {
  if (status === 'UNPAID') return 'Chưa thanh toán';
  if (status === 'PARTIAL') return 'Thanh toán một phần';
  if (status === 'PAID') return 'Đã thanh toán';
  if (status === 'NO_DEBT') return 'Không có công nợ';
  return status;
}

export default function Dashboard() {
  const { bills, users, loading, error, refresh } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const active = bills.filter((bill) => !bill.is_deleted);
  const filtered = active.filter((bill) => {
    const paidBy = users.find((user) => user.id === bill.paid_by_user_id)?.name ?? '';
    const matchesSearch = `${bill.name} ${bill.note ?? ''} ${paidBy}`.toLowerCase().includes(search.toLowerCase());
    const status = statusFor(bill.details ?? []);
    return matchesSearch && (statusFilter === 'ALL' || status === statusFilter);
  }).sort((a, b) => b.bill_date.localeCompare(a.bill_date));
  const total = active.reduce((sum, bill) => sum + bill.total_amount, 0);
  const collected = active.reduce((sum, bill) => sum + (bill.details?.reduce((a, d) => a + d.amount_paid, 0) ?? 0), 0);
  const outstanding = active.reduce((sum, bill) => sum + (bill.details?.reduce((a, d) => a + d.amount_due - d.amount_paid, 0) ?? 0), 0);
  const summaryCards = [
    { label: 'Tổng chi phí', value: total, backgroundColor: '#EEE7FF' },
    { label: 'Đã thu', value: collected, backgroundColor: '#DFF4EA' },
    { label: 'Còn nợ', value: outstanding, backgroundColor: '#FFE7D6' },
    { label: 'Số bill', value: active.length, backgroundColor: '#DCEEFF' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}>
      <View style={{ padding: spacing.lg, paddingTop: 54 }}>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Tổng quan</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Dữ liệu từ Google Sheets</Text>
        {error ? <Pressable onPress={() => void refresh()} style={{ backgroundColor: '#FFE4E1', padding: 12, borderRadius: radius.md, marginTop: 12 }}><Text style={{ color: colors.danger }}>{error}</Text></Pressable> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg }}>
          {summaryCards.map(({ label, value, backgroundColor }) => (
            <View key={label} style={{ width: '48%', backgroundColor, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{label}</Text>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginTop: 6 }}>{typeof value === 'number' && label !== 'Số bill' ? formatVnd(value) : value}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.md, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Tìm bill, ghi chú, người thanh toán" style={{ flex: 1, padding: 13, color: colors.text }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {[['ALL','Tất cả'],['UNPAID','Chưa trả'],['PARTIAL','Một phần'],['PAID','Đã trả']].map(([value,label]) => (
            <Pressable key={value} onPress={() => setStatusFilter(value)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: statusFilter === value ? colors.primary : colors.surface }}>
              <Text style={{ color: statusFilter === value ? '#fff' : colors.text }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>Bill gần đây</Text>
          <Pressable onPress={() => router.push('/bill-form')} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#E8DDF8', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill }}><CirclePlus size={20} color={colors.primary} /><Text style={{ color: colors.primary, fontWeight: '700' }}>Thêm bill</Text></Pressable>
        </View>
        {filtered.length === 0 ? (
          <View style={{ padding: 32, alignItems: 'center' }}>
            <Text style={{ color: colors.textSecondary }}>Chưa có bill phù hợp.</Text>
            <Pressable onPress={() => router.push('/bill-form')} style={{ marginTop: 12, backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.pill }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Thêm bill đầu tiên</Text>
            </Pressable>
          </View>
        ) : filtered.map((bill) => {
          const paidBy = users.find((user) => user.id === bill.paid_by_user_id)?.name ?? 'Không rõ';
          const status = statusFor(bill.details ?? []);
          const unpaidNames = (bill.details ?? [])
            .filter((detail) => detail.amount_due > detail.amount_paid)
            .map((detail) => users.find((user) => user.id === detail.debtor_user_id)?.name ?? 'Không rõ');
          return (
            <Pressable key={bill.id} onPress={() => router.push({ pathname: '/bill/[id]', params: { id: bill.id } })} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '800', fontSize: 16, flex: 1 }}>{bill.name}</Text>
                <Text style={{ color: colors.primary, fontWeight: '800', flexShrink: 0 }}>{formatVnd(bill.total_amount)}</Text>
              </View>
              <Text style={{ color: colors.textSecondary, marginTop: 6 }}>{paidBy} ứng tiền</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Ngày thanh toán: {new Date(bill.payment_date ?? bill.bill_date).toLocaleDateString('vi-VN')}</Text>
              {unpaidNames.length > 0 ? <Text style={{ color: colors.danger, marginTop: 4 }}>Chưa thanh toán: {unpaidNames.join(', ')}</Text> : null}
              <Text style={{ color: status === 'PAID' ? colors.success : status === 'NO_DEBT' ? colors.success : colors.warning, marginTop: 6, fontWeight: '700' }}>{statusVi(status)}</Text>
            </Pressable>
          );
        })}
        <Pressable onPress={() => void refresh()} style={{ alignItems: 'center', padding: 12, backgroundColor: '#E8DDF8', borderRadius: radius.pill, marginHorizontal: 70, marginTop: 18 }}><RefreshCw size={20} color="#4F367F" /><Text style={{ color: '#4F367F', marginTop: 4, fontWeight: '800' }}>Làm mới</Text></Pressable>
      </View>
    </ScrollView>
  );
}
