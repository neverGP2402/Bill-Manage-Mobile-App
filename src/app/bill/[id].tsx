import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import BillImageGallery from '../../components/BillImageGallery';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';
import { billStatus } from '../../utils/split';

function statusVi(status: string) {
  if (status === 'UNPAID') return 'Chưa thanh toán';
  if (status === 'PARTIAL') return 'Thanh toán một phần';
  if (status === 'PAID') return 'Đã thanh toán';
  if (status === 'NO_DEBT') return 'Không có công nợ';
  return status;
}

export default function BillDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bills, users, billImages, paymentHistory, confirmDetail, confirmBill, softDeleteBill, restoreBill, isPending } = useApp();
  const router = useRouter();
  const bill = bills.find((item) => item.id === id);
  if (!bill) return <View style={{ flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 54 }}><Text style={{ color: colors.text }}>Không tìm thấy bill.</Text></View>;
  const paidBy = users.find((user) => user.id === bill.paid_by_user_id)?.name ?? 'Không rõ';
  const status = billStatus(bill.details ?? []);
  const outstanding = bill.details?.reduce((sum, detail) => sum + detail.amount_due - detail.amount_paid, 0) ?? 0;
  const collected = bill.details?.reduce((sum, detail) => sum + detail.amount_paid, 0) ?? 0;
  const images = billImages.filter((image) => image.bill_id === bill.id && !image.is_deleted);
  const confirmOne = (detailId: string) => Alert.alert('Xác nhận thanh toán', 'Ghi nhận đã thanh toán đủ phần còn nợ?', [
    { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: () => void confirmDetail(detailId) },
  ]);
  const confirmWhole = () => Alert.alert('Xác nhận toàn bộ bill', `Ghi nhận ${formatVnd(outstanding)} cho tất cả khoản còn nợ?`, [
    { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: () => void confirmBill(bill.id) },
  ]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54 }}>
      <Pressable onPress={() => router.back()}><Text style={{ color: colors.primary, fontWeight: '700' }}>← Quay lại</Text></Pressable>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 14 }}>{bill.name}</Text>
      <Pressable onPress={() => router.push({ pathname: '/bill/edit/[id]', params: { id: bill.id } })} style={{ marginTop: 10, alignSelf: 'flex-start', backgroundColor: '#E8DDF8', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill }}><Text style={{ color: colors.primary, fontWeight: '700' }}>Sửa bill</Text></Pressable>
      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{paidBy} ứng tiền</Text>
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.textSecondary }}>Tổng tiền</Text><Text style={{ color: colors.primary, fontSize: 24, fontWeight: '800' }}>{formatVnd(bill.total_amount)}</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 12 }}>Đã thu / Còn nợ</Text><Text style={{ color: colors.text, fontWeight: '700' }}>{formatVnd(collected)} / {formatVnd(outstanding)}</Text>
        <Text style={{ color: status === 'PAID' || status === 'NO_DEBT' ? colors.success : colors.warning, marginTop: 12, fontWeight: '800' }}>{statusVi(status)}</Text>
        {bill.note ? <Text style={{ color: colors.textSecondary, marginTop: 12 }}>{bill.note}</Text> : null}
      </View>
      {images.length > 0 ? <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.md, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontWeight: '800', marginBottom: 10 }}>Ảnh bill ({images.length})</Text>
        <BillImageGallery images={images} />
      </View> : null}
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginTop: spacing.lg }}>Phân bổ và công nợ</Text>
      {(bill.details ?? []).map((detail) => {
        const debtor = users.find((user) => user.id === detail.debtor_user_id)?.name ?? 'Không rõ';
        const remaining = detail.amount_due - detail.amount_paid;
        return <View key={detail.id} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.text, fontWeight: '800' }}>{debtor}</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Phân bổ {formatVnd(detail.allocated_amount)} · Còn nợ {formatVnd(remaining)}</Text>
          <Text style={{ color: detail.status === 'PAID' ? colors.success : colors.warning, marginTop: 4, fontWeight: '700' }}>{detail.status === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}</Text>
          {detail.status === 'UNPAID' ? <Pressable disabled={isPending(`payment.detail:${detail.id}`)} onPress={() => confirmOne(detail.id)} style={{ backgroundColor: '#C9F1DE', padding: 12, borderRadius: radius.pill, alignItems: 'center', marginTop: 10, opacity: isPending(`payment.detail:${detail.id}`) ? .65 : 1 }}><Text style={{ color: colors.text, fontWeight: '800' }}>{isPending(`payment.detail:${detail.id}`) ? 'Đang xác nhận...' : 'Xác nhận đã thanh toán'}</Text></Pressable> : null}
        </View>;
      })}
      {outstanding > 0 ? <Pressable disabled={isPending(`payment.bill:${bill.id}`)} onPress={confirmWhole} style={{ backgroundColor: '#9B83D9', padding: 15, borderRadius: radius.pill, alignItems: 'center', marginTop: spacing.lg, opacity: isPending(`payment.bill:${bill.id}`) ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{isPending(`payment.bill:${bill.id}`) ? 'Đang xác nhận...' : 'Xác nhận toàn bộ đã thanh toán'}</Text></Pressable> : null}
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginTop: spacing.lg }}>Lịch sử thanh toán</Text>
      {paymentHistory.filter((p) => p.bill_id === bill.id).map((payment) => {
        const debtor = users.find((u) => u.id === payment.debtor_user_id)?.name ?? 'Không rõ';
        return <View key={payment.id} style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{debtor} · {formatVnd(payment.amount)}</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{new Date(payment.paid_at).toLocaleString('vi-VN')} · {payment.action_source}</Text>
          {payment.note ? <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{payment.note}</Text> : null}
        </View>;
      })}
      {paymentHistory.every((p) => p.bill_id !== bill.id) ? <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Chưa có lịch sử thanh toán.</Text> : null}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Pressable onPress={() => router.back()} style={{ flex: 1, padding: 15, alignItems: 'center', backgroundColor: '#E8DDF8', borderRadius: radius.pill }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>← Quay lại</Text>
        </Pressable>
        <Pressable onPress={() => Alert.alert(bill.is_deleted ? 'Khôi phục bill?' : 'Xóa bill?', 'Thao tác này có thể hoàn tác.', [
          { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: () => void (bill.is_deleted ? restoreBill(bill.id) : softDeleteBill(bill.id)) },
        ])} disabled={isPending(`bill.delete:${bill.id}`) || isPending(`bill.restore:${bill.id}`)} style={{ flex: 1, padding: 15, alignItems: 'center', backgroundColor: bill.is_deleted ? '#C9F1DE' : '#F5D0D0', borderRadius: radius.pill, opacity: isPending(`bill.delete:${bill.id}`) || isPending(`bill.restore:${bill.id}`) ? .65 : 1 }}>
          <Text style={{ color: bill.is_deleted ? '#397A59' : '#A34444', fontWeight: '700' }}>{isPending(`bill.delete:${bill.id}`) || isPending(`bill.restore:${bill.id}`) ? 'Đang xử lý...' : bill.is_deleted ? 'Khôi phục bill' : 'Xóa bill'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
