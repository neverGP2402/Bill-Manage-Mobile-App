import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useApp } from '../../store/AppContext';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';

export default function Members() {
  const { users, bills, createUser, updateUser, softDeleteUser, restoreUser, isPending } = useApp();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#B8A5E8');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#B8A5E8');
  const add = async () => {
    if (!name.trim()) return Alert.alert('Thiếu tên', 'Nhập tên thành viên.');
    try { await createUser(name.trim(), color); setName(''); Alert.alert('Thành công', 'Đã thêm thành viên.'); }
    catch (e) { Alert.alert('Không thể thêm', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54 }}>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Thành viên</Text>
      <View style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontWeight: '800' }}>Thêm thành viên</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Tên thành viên" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: colors.text }} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>{['#B8A5E8','#A8DCC8','#FFB8A9','#E7B46B'].map((item) => <Pressable key={item} onPress={() => setColor(item)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: item, borderWidth: color === item ? 3 : 0, borderColor: colors.text }} />)}</View>
        <Pressable disabled={isPending('user.create')} onPress={() => void add()} style={{ backgroundColor: colors.primary, padding: 14, borderRadius: radius.pill, alignItems: 'center', marginTop: 12, opacity: isPending('user.create') ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{isPending('user.create') ? 'Đang thêm...' : 'Thêm'}</Text></Pressable>
      </View>
      {users.map((user) => {
        const details = bills.flatMap((bill) => bill.details ?? []).filter((detail) => detail.debtor_user_id === user.id && !bills.find((bill) => bill.id === detail.bill_id)?.is_deleted);
        const due = details.reduce((sum, detail) => sum + detail.amount_due - detail.amount_paid, 0);
        const paid = details.reduce((sum, detail) => sum + detail.amount_paid, 0);
        return <View key={user.id} style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border, opacity: user.is_deleted ? .65 : 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: user.avatar_color ?? colors.primary }} /><Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{user.name}</Text></View>
          <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Đã trả {formatVnd(paid)} · Còn nợ {formatVnd(due)}</Text>
          <Text style={{ color: user.is_deleted ? colors.danger : colors.success, marginTop: 6, fontWeight: '700' }}>{user.is_deleted ? 'Đã xóa mềm' : 'Đang hoạt động'}</Text>
          {editingId === user.id ? <View style={{ marginTop: 10 }}><TextInput value={editName} onChangeText={setEditName} style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 10, color: colors.text }} /><View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>{['#B8A5E8','#A8DCC8','#FFB8A9','#E7B46B'].map((item) => <Pressable key={item} onPress={() => setEditColor(item)} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: item }} />)}</View><Pressable disabled={isPending(`user.update:${user.id}`)} onPress={async () => { try { await updateUser(user.id, editName.trim(), editColor); setEditingId(null); } catch(e) { Alert.alert('Không thể sửa', e instanceof Error ? e.message : 'Lỗi.'); } }} style={{ padding: 10, alignItems: 'center', opacity: isPending(`user.update:${user.id}`) ? .65 : 1 }}><Text style={{ color: colors.primary, fontWeight: '700' }}>{isPending(`user.update:${user.id}`) ? 'Đang lưu...' : 'Lưu sửa'}</Text></Pressable></View> : <Pressable onPress={() => { setEditingId(user.id); setEditName(user.name); setEditColor(user.avatar_color ?? '#B8A5E8'); }} style={{ padding: 10, alignItems: 'center', marginTop: 8 }}><Text style={{ color: colors.primary, fontWeight: '700' }}>Sửa thành viên</Text></Pressable>}
          <Pressable onPress={() => {
            const confirm = () => Alert.alert(user.is_deleted ? 'Khôi phục thành viên?' : 'Xóa mềm thành viên?', 'Thao tác có thể hoàn tác.', [
              { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: () => void (user.is_deleted ? restoreUser(user.id) : softDeleteUser(user.id)) },
            ]);
            if (!user.is_deleted && due > 0) Alert.alert('Thành viên còn công nợ', `Còn nợ ${formatVnd(due)}. Vẫn xóa mềm?`, [{ text: 'Hủy', style: 'cancel' }, { text: 'Vẫn xóa', onPress: () => void softDeleteUser(user.id) }]);
            else confirm();
          }} disabled={isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`)} style={{ padding: 10, alignItems: 'center', marginTop: 8, opacity: isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? .65 : 1 }}><Text style={{ color: user.is_deleted ? colors.success : colors.danger, fontWeight: '700' }}>{isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? 'Đang xử lý...' : user.is_deleted ? 'Khôi phục' : 'Xóa mềm'}</Text></Pressable>
        </View>;
      })}
    </ScrollView>
  );
}

