import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import BillImageGallery from '../../components/BillImageGallery';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';
import { Bill } from '../../types';

function statusVi(status: 'UNPAID' | 'PAID') {
  return status === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán';
}

export default function MemberDebtDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { users, bills, billImages, confirmDetail, isPending } = useApp();
  const router = useRouter();
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [payingAll, setPayingAll] = useState(false);
  const user = users.find((item) => item.id === id);
  const selectedBillImages = selectedBill
    ? billImages.filter((image) => image.bill_id === selectedBill.id && !image.is_deleted)
    : [];
  const debtDetails = bills.flatMap((bill) =>
    (bill.details ?? [])
      .filter((detail) => detail.debtor_user_id === id && !bill.is_deleted)
      .map((detail) => ({ bill, detail }))
  ).sort((a, b) => (b.bill.bill_date ?? '').localeCompare(a.bill.bill_date ?? ''));

  if (!user) return <View style={{ flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 54 }}><Text style={{ color: colors.text }}>Không tìm thấy thành viên.</Text></View>;

  const totalDue = debtDetails.reduce((sum, item) => sum + item.detail.amount_due - item.detail.amount_paid, 0);
  const totalPaid = debtDetails.reduce((sum, item) => sum + item.detail.amount_paid, 0);
  const unpaidDebtDetails = debtDetails.filter(({ detail }) => detail.amount_due > detail.amount_paid);

  const payAll = async () => {
    if (payingAll) return;
    setPayingAll(true);
    let paidCount = 0;
    try {
      for (const { detail } of unpaidDebtDetails) {
        await confirmDetail(detail.id);
        paidCount += 1;
      }
      Alert.alert('Thành công', `Đã ghi nhận thanh toán ${formatVnd(totalDue)} cho ${user.name}.`);
    } catch (error) {
      const progress = paidCount > 0 ? `${paidCount} khoản đã được ghi nhận trước khi xảy ra lỗi.\n` : '';
      Alert.alert('Thanh toán chưa hoàn tất', `${progress}${error instanceof Error ? error.message : 'Lỗi không xác định.'}`);
    } finally {
      setPayingAll(false);
    }
  };

  const confirmPayAll = () => Alert.alert(
    'Thanh toán tất cả?',
    `Ghi nhận đã thanh toán tổng ${formatVnd(totalDue)} cho ${user.name}?`,
    [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xác nhận', onPress: () => { void payAll(); } },
    ],
  );

  const confirmOne = (detailId: string, remaining: number, billName: string) => Alert.alert(
    'Xác nhận thanh toán',
    `Ghi nhận ${formatVnd(remaining)} đã thanh toán cho bill "${billName}" của ${user.name}?`,
    [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xác nhận',
        onPress: () => {
          void confirmDetail(detailId).catch((error) => {
            Alert.alert('Không thể xác nhận', error instanceof Error ? error.message : 'Lỗi không xác định.');
          });
        },
      },
    ],
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54, paddingBottom: 120 }}>
      <Pressable onPress={() => router.back()}><Text style={{ color: colors.primary, fontWeight: '700' }}>← Quay lại</Text></Pressable>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 14 }}>{user.name}</Text>
      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Chi tiết công nợ theo bill</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.lg }}>
        <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.textSecondary }}>Đã trả</Text>
          <Text style={{ color: '#397A59', fontWeight: '800', fontSize: 18, marginTop: 6 }}>{formatVnd(totalPaid)}</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.textSecondary }}>Còn nợ</Text>
          <Text style={{ color: '#A34444', fontWeight: '800', fontSize: 18, marginTop: 6 }}>{formatVnd(totalDue)}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: spacing.lg }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, flex: 1 }}>Bill liên quan</Text>
        {unpaidDebtDetails.length > 0 ? <Pressable
          disabled={payingAll}
          onPress={confirmPayAll}
          style={{ backgroundColor: '#9B83D9', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, opacity: payingAll ? .65 : 1 }}
        ><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{payingAll ? 'Đang thanh toán...' : 'Thanh toán tất cả'}</Text></Pressable> : null}
      </View>
      {debtDetails.length === 0 ? <Text style={{ color: colors.textSecondary, marginTop: 10 }}>Chưa có bill công nợ.</Text> : debtDetails.map(({ bill, detail }) => {
        const paidAt = detail.paid_at ? new Date(detail.paid_at).toLocaleDateString('vi-VN') : new Date(bill.payment_date ?? bill.bill_date).toLocaleDateString('vi-VN');
        const remaining = detail.amount_due - detail.amount_paid;
        const paymentPending = isPending(`payment.detail:${detail.id}`);
        return (
          <View key={detail.id} style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
            <Pressable onPress={() => setSelectedBill(bill)} accessibilityRole="button">
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '800', fontSize: 16, flex: 1 }}>{bill.name}</Text>
                <Text style={{ color: colors.primary, fontWeight: '800', flexShrink: 0 }}>{formatVnd(detail.amount_due)}</Text>
              </View>
              <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Ngày thanh toán: {paidAt}</Text>
              <Text style={{ color: detail.status === 'PAID' ? '#397A59' : '#A34444', fontWeight: '700', marginTop: 6 }}>{statusVi(detail.status)}</Text>
            </Pressable>
            {remaining > 0 ? <Pressable
              disabled={payingAll || paymentPending}
              onPress={() => confirmOne(detail.id, remaining, bill.name)}
              style={{ backgroundColor: '#C9F1DE', padding: 11, borderRadius: radius.pill, alignItems: 'center', marginTop: 10, opacity: payingAll || paymentPending ? .65 : 1 }}
            ><Text style={{ color: colors.text, fontWeight: '800' }}>{paymentPending ? 'Đang ghi nhận...' : `Thanh toán khoản này · ${formatVnd(remaining)}`}</Text></Pressable> : null}
          </View>
        );
      })}
      <Modal visible={!!selectedBill} transparent animationType="fade" onRequestClose={() => setSelectedBill(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(57,53,66,.42)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 24, maxHeight: '85%' }}>
            <ScrollView contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{selectedBill?.name}</Text>
            {selectedBill ? <>
              <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Người ứng tiền: {users.find((item) => item.id === selectedBill.paid_by_user_id)?.name ?? 'Không rõ'}</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Ngày bill: {new Date(selectedBill.bill_date).toLocaleDateString('vi-VN')}</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Ngày thanh toán: {new Date(selectedBill.payment_date ?? selectedBill.bill_date).toLocaleDateString('vi-VN')}</Text>
              <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 20, marginTop: 10 }}>{formatVnd(selectedBill.total_amount)}</Text>
              {selectedBill.note ? <Text style={{ color: colors.textSecondary, marginTop: 8 }}>{selectedBill.note}</Text> : null}
              {selectedBillImages.length > 0 ? <>
                <Text style={{ color: colors.text, fontWeight: '800', marginTop: 14, marginBottom: 8 }}>Ảnh bill</Text>
                <BillImageGallery images={selectedBillImages} thumbnailSize={64} previewable={false} />
              </> : null}
              <Text style={{ color: colors.text, fontWeight: '800', marginTop: 14 }}>Thành viên</Text>
              {(selectedBill.details ?? []).map((detail) => {
                const debtor = users.find((item) => item.id === detail.debtor_user_id)?.name ?? 'Không rõ';
                return <View key={detail.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 8 }}>
                  <Text style={{ color: colors.text, flex: 1 }}>{debtor}</Text>
                  <Text style={{ color: detail.status === 'PAID' ? '#397A59' : '#A34444', fontWeight: '700' }}>{statusVi(detail.status)} · {formatVnd(detail.amount_due)}</Text>
                </View>;
              })}
            </> : null}
            <Pressable onPress={() => setSelectedBill(null)} style={{ backgroundColor: '#9B83D9', padding: 13, borderRadius: radius.pill, alignItems: 'center', marginTop: 18 }}><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Đóng</Text></Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
