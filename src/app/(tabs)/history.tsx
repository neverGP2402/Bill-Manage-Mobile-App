import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useApp } from '../../store/AppContext';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';

export default function History() {
  const { paymentHistory, users, bills, loading, error, refresh } = useApp();
  const sorted = [...paymentHistory].sort((a, b) => b.paid_at.localeCompare(a.paid_at));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      contentContainerStyle={{ padding: spacing.lg, paddingTop: 54, paddingBottom: 120 }}
    >
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Lịch sử giao dịch</Text>
      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Các lần xác nhận thanh toán đã ghi nhận.</Text>
      {error ? <View style={{ backgroundColor: '#FFE4E1', padding: 12, borderRadius: radius.md, marginTop: 12 }}><Text style={{ color: colors.danger }}>{error}</Text></View> : null}
      {sorted.length === 0 ? (
        <View style={{ padding: 32, alignItems: 'center' }}>
          <Text style={{ color: colors.textSecondary }}>Chưa có giao dịch thanh toán.</Text>
        </View>
      ) : sorted.map((payment) => {
        const debtor = users.find((user) => user.id === payment.debtor_user_id)?.name ?? 'Không rõ';
        const creditor = users.find((user) => user.id === payment.creditor_user_id)?.name ?? 'Không rõ';
        const bill = bills.find((item) => item.id === payment.bill_id);
        const source = payment.action_source === 'BILL_MASTER' ? 'Thanh toán toàn bill' : 'Thanh toán từng người';
        return (
          <View key={payment.id} style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
              <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '800', fontSize: 16, flex: 1 }}>{bill?.name ?? 'Bill không rõ'}</Text>
              <Text style={{ color: '#397A59', fontWeight: '800', flexShrink: 0 }}>{formatVnd(payment.amount)}</Text>
            </View>
            <Text style={{ color: colors.textSecondary, marginTop: 6 }}>{debtor} → {creditor}</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{new Date(payment.paid_at).toLocaleString('vi-VN')} · {source}</Text>
            {payment.note ? <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{payment.note}</Text> : null}
          </View>
        );
      })}
    </ScrollView>
  );
}
