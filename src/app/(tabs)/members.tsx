import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import { colors, radius, spacing } from '../../theme';
import { formatVnd } from '../../utils/money';
import { AVATAR_NAMES, AVATAR_SOURCES, DEFAULT_AVATAR } from '../../constants/avatars';

export default function Members() {
  const router = useRouter();
  const { users, bills, createUser, updateUser, softDeleteUser, restoreUser, isPending } = useApp();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#B8A5E8');
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#B8A5E8');
  const [editAvatar, setEditAvatar] = useState(DEFAULT_AVATAR);
  const add = async () => {
    if (!name.trim()) return Alert.alert('Thiếu tên', 'Nhập tên thành viên.');
    try { await createUser(name.trim(), color, avatar); setName(''); setAvatar(DEFAULT_AVATAR); Alert.alert('Thành công', 'Đã thêm thành viên.'); }
    catch (e) { Alert.alert('Không thể thêm', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54 }}>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Thành viên</Text>
      <View style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontWeight: '800' }}>Thêm thành viên</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Tên thành viên" placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>{['#B8A5E8','#A8DCC8','#FFB8A9','#E7B46B','#8FC5E8','#D8A6C9','#A8D8A8','#E6A88F'].map((item) => <Pressable key={item} onPress={() => setColor(item)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: item, borderWidth: color === item ? 3 : 0, borderColor: colors.text }} />)}</View>
        <Text style={{ color: colors.textSecondary, marginTop: 12 }}>Avatar mặc định</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{AVATAR_NAMES.map((name) => <Pressable key={name} onPress={() => setAvatar(name)} style={{ width: 48, height: 48, borderRadius: 24, borderWidth: avatar === name ? 3 : 1, borderColor: avatar === name ? colors.primary : colors.border, overflow: 'hidden' }}><Image source={AVATAR_SOURCES[name]} style={{ width: '100%', height: '100%' }} /></Pressable>)}</View>
        <Pressable disabled={isPending('user.create')} onPress={() => void add()} style={{ backgroundColor: '#9B83D9', padding: 14, borderRadius: radius.pill, alignItems: 'center', marginTop: 12, opacity: isPending('user.create') ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{isPending('user.create') ? 'Đang thêm...' : 'Thêm'}</Text></Pressable>
      </View>
      {users.map((user) => {
        const details = bills.flatMap((bill) => bill.details ?? []).filter((detail) => detail.debtor_user_id === user.id && !bills.find((bill) => bill.id === detail.bill_id)?.is_deleted);
        const due = details.reduce((sum, detail) => sum + detail.amount_due - detail.amount_paid, 0);
        const paid = details.reduce((sum, detail) => sum + detail.amount_paid, 0);
        const handleDelete = () => {
          const confirm = () => Alert.alert(user.is_deleted ? 'Khôi phục thành viên?' : 'Xóa mềm thành viên?', 'Thao tác có thể hoàn tác.', [
            { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: () => void (user.is_deleted ? restoreUser(user.id) : softDeleteUser(user.id)) },
          ]);
          if (!user.is_deleted && due > 0) Alert.alert('Thành viên còn công nợ', `Còn nợ ${formatVnd(due)}. Vẫn xóa mềm?`, [{ text: 'Hủy', style: 'cancel' }, { text: 'Vẫn xóa', onPress: () => void softDeleteUser(user.id) }]);
          else confirm();
        };
        return <View key={user.id} style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border, opacity: user.is_deleted ? .65 : 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: user.avatar_color ?? colors.primary, overflow: 'hidden' }}><Image source={AVATAR_SOURCES[user.avatar ?? DEFAULT_AVATAR] ?? AVATAR_SOURCES[DEFAULT_AVATAR]} style={{ width: '100%', height: '100%' }} /></View><Text style={{ color: user.avatar_color ?? colors.text, fontWeight: '800', fontSize: 16 }}>{user.name}</Text></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            <Text style={{ color: '#397A59', fontWeight: '700' }}>Đã trả {formatVnd(paid)}</Text>
            <Text style={{ color: due > 0 ? '#A34444' : colors.warning, fontWeight: '700' }}>Còn nợ {formatVnd(due)}</Text>
          </View>
          <Text style={{ color: user.is_deleted ? colors.danger : colors.success, marginTop: 6, fontWeight: '700' }}>{user.is_deleted ? 'Đã xóa mềm' : 'Đang hoạt động'}</Text>
          <Pressable onPress={() => router.push({ pathname: '/member/[id]', params: { id: user.id } })} style={{ marginTop: 8, padding: 10, alignItems: 'center', backgroundColor: '#E8DDF8', borderRadius: radius.pill }}><Text style={{ color: '#6F55A8', fontWeight: '800' }}>Xem công nợ</Text></Pressable>
          {editingId === user.id ? (
            <View style={{ marginTop: 10 }}>
              <TextInput value={editName} onChangeText={setEditName} placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 10, color: '#000000' }} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{['#B8A5E8','#A8DCC8','#FFB8A9','#E7B46B','#8FC5E8','#D8A6C9','#A8D8A8','#E6A88F'].map((item) => <Pressable key={item} onPress={() => setEditColor(item)} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: item }} />)}</View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{AVATAR_NAMES.map((name) => <Pressable key={name} onPress={() => setEditAvatar(name)} style={{ width: 42, height: 42, borderRadius: 21, borderWidth: editAvatar === name ? 3 : 1, borderColor: editAvatar === name ? colors.primary : colors.border, overflow: 'hidden' }}><Image source={AVATAR_SOURCES[name]} style={{ width: '100%', height: '100%' }} /></Pressable>)}</View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Pressable disabled={isPending(`user.update:${user.id}`)} onPress={async () => { try { await updateUser(user.id, editName.trim(), editColor, editAvatar); setEditingId(null); } catch(e) { Alert.alert('Không thể sửa', e instanceof Error ? e.message : 'Lỗi.'); } }} style={{ flex: 1, padding: 10, alignItems: 'center', backgroundColor: '#9B83D9', borderRadius: radius.pill, opacity: isPending(`user.update:${user.id}`) ? .65 : 1 }}><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{isPending(`user.update:${user.id}`) ? 'Đang lưu...' : 'Lưu sửa'}</Text></Pressable>
                <Pressable onPress={handleDelete} disabled={isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`)} style={{ flex: 1, padding: 10, alignItems: 'center', backgroundColor: user.is_deleted ? '#C9F1DE' : '#F5D0D0', borderRadius: radius.pill, opacity: isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? .65 : 1 }}><Text style={{ color: user.is_deleted ? '#397A59' : '#A34444', fontWeight: '700' }}>{isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? 'Đang xử lý...' : user.is_deleted ? 'Khôi phục' : 'Xóa'}</Text></Pressable>
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable onPress={() => { setEditingId(user.id); setEditName(user.name); setEditColor(user.avatar_color ?? '#B8A5E8'); setEditAvatar(user.avatar ?? DEFAULT_AVATAR); }} style={{ flex: 1, padding: 10, alignItems: 'center', backgroundColor: '#E8DDF8', borderRadius: radius.pill }}><Text style={{ color: '#6F55A8', fontWeight: '800' }}>Sửa</Text></Pressable>
              <Pressable onPress={handleDelete} disabled={isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`)} style={{ flex: 1, padding: 10, alignItems: 'center', backgroundColor: user.is_deleted ? '#C9F1DE' : '#F5D0D0', borderRadius: radius.pill, opacity: isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? .65 : 1 }}><Text style={{ color: user.is_deleted ? '#397A59' : '#A34444', fontWeight: '700' }}>{isPending(`user.delete:${user.id}`) || isPending(`user.restore:${user.id}`) ? 'Đang xử lý...' : user.is_deleted ? 'Khôi phục' : 'Xóa'}</Text></Pressable>
            </View>
          )}
        </View>;
      })}
    </ScrollView>
  );
}

