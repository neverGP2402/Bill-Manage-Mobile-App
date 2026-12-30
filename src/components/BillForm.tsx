import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { Check } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../store/AppContext';
import BillImageGallery from './BillImageGallery';
import { Bill, BillImage } from '../types';
import { colors, radius, spacing } from '../theme';
import { customSplit, equalSplit } from '../utils/split';
import { AVATAR_SOURCES, DEFAULT_AVATAR } from '../constants/avatars';

export type BillFormInput = {
  id?: string;
  trip_id: string; name: string; total_amount: number;
  paid_by_user_id: string; split_method: 'EQUAL' | 'CUSTOM'; note?: string;
  bill_date?: string; payment_date?: string; participants: string[]; allocations?: Record<string, number>;
};

export type BillImageInput = {
  uri: string;
  fileName: string;
  mimeType: string;
  base64: string;
};

const formatNumberInput = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
};

const parseNumberInput = (value: string) => Number(value.replace(/\D/g, '')) || 0;
const todayLocalDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
};
const dateToIso = (date: string) => `${date}T12:00:00.000Z`;

export default function BillForm({ initialBill, onSubmit, submitLabel, pendingKey }: {
  initialBill?: Bill; onSubmit: (input: BillFormInput, images: BillImageInput[]) => Promise<void>; submitLabel: string; pendingKey: string;
}) {
  const { users, trips, billImages, isPending, withProcessing, deleteBillImage } = useApp();
  const activeUsers = users.filter((u) => !u.is_deleted);
  const initialParticipants = initialBill
    ? Array.from(new Set((initialBill.details ?? []).map((d) => d.debtor_user_id).concat(initialBill.paid_by_user_id)))
    : activeUsers.map((u) => u.id);
  const initialAllocations = initialBill ? {
    ...Object.fromEntries((initialBill.details ?? []).map((d) => [d.debtor_user_id, d.allocated_amount])),
    [initialBill.paid_by_user_id]: initialBill.total_amount - (initialBill.details ?? []).reduce((s, d) => s + d.allocated_amount, 0),
  } : {};
  const [name, setName] = useState(initialBill?.name ?? '');
  const [total, setTotal] = useState(initialBill ? formatNumberInput(initialBill.total_amount.toString()) : '');
  const [tripId, setTripId] = useState(initialBill?.trip_id ?? trips[0]?.id ?? '');
  const [paidBy, setPaidBy] = useState(initialBill?.paid_by_user_id ?? activeUsers[0]?.id ?? '');
  const [splitMethod, setSplitMethod] = useState<'EQUAL' | 'CUSTOM'>(initialBill?.split_method ?? 'EQUAL');
  const [participants, setParticipants] = useState<string[]>(initialParticipants);
  const [allocations, setAllocations] = useState<Record<string, number>>(initialAllocations);
  const [note, setNote] = useState(initialBill?.note ?? '');
  const [paymentDate, setPaymentDate] = useState(initialBill?.payment_date?.slice(0,10) ?? todayLocalDate());
  const [selectedImages, setSelectedImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const selectedImagesRef = useRef<ImagePicker.ImagePickerAsset[]>([]);
  const [saving, setSaving] = useState(false);
  const defaultsLoaded = useRef(false);
  const submitGuard = useRef(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const totalNumber = parseNumberInput(total);
  const customTotal = useMemo(() => participants.reduce((sum, id) => sum + (allocations[id] ?? 0), 0), [participants, allocations]);
  const existingImages = initialBill ? billImages.filter((image) => image.bill_id === initialBill.id && !image.is_deleted) : [];
  const confirmDeleteImage = (image: BillImage) => Alert.alert(
    'Xóa ảnh bill?',
    `Ảnh "${image.file_name}" sẽ bị ẩn khỏi bill.`,
    [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa ảnh',
        style: 'destructive',
        onPress: () => {
          void deleteBillImage(image.id).catch((error) => {
            Alert.alert('Không thể xóa ảnh', error instanceof Error ? error.message : 'Lỗi không xác định.');
          });
        },
      },
    ],
  );
  const toggleParticipant = (id: string) => setParticipants((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  const resetForm = () => {
    setName('');
    setTotal('');
    setTripId(trips[0]?.id ?? '');
    setPaidBy(activeUsers[0]?.id ?? '');
    setSplitMethod('EQUAL');
    setParticipants(activeUsers.map((user) => user.id));
    setAllocations({});
    setNote('');
    setPaymentDate(todayLocalDate());
    setSelectedImages([]);
    selectedImagesRef.current = [];
  };
  useEffect(() => {
    if (initialBill || defaultsLoaded.current || trips.length === 0 || activeUsers.length === 0) return;
    defaultsLoaded.current = true;
    setTripId((current) => current || trips[0].id);
    setPaidBy((current) => current || activeUsers[0].id);
    setParticipants((current) => current.length > 0 ? current : activeUsers.map((user) => user.id));
  }, [activeUsers, initialBill, trips]);
  const submit = async () => {
    if (submitGuard.current || saving || isPending(pendingKey)) return;
    const missing = [
      !name.trim() ? 'Tên bill' : '',
      totalNumber <= 0 ? 'Tổng tiền' : '',
      !tripId ? 'Chuyến đi' : '',
      !paidBy ? 'Người ứng tiền' : '',
      !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ? 'Ngày thanh toán' : '',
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
    submitGuard.current = true;
    setSaving(true);
    try {
      const finalAllocations = splitMethod === 'EQUAL'
        ? Object.fromEntries(equalSplit(totalNumber, participants).map((x) => [x.userId, x.amount]))
        : allocations;
      await withProcessing(() => onSubmit({ id: initialBill?.id ?? undefined, trip_id: tripId, name: name.trim(), total_amount: totalNumber,
        paid_by_user_id: paidBy, split_method: splitMethod, note: note.trim() || undefined,
        bill_date: dateToIso(todayLocalDate()), payment_date: dateToIso(paymentDate), participants, allocations: finalAllocations }, selectedImagesRef.current.map((asset) => ({
          uri: asset.uri,
          fileName: asset.fileName ?? `bill-${Date.now()}.jpg`,
          mimeType: asset.mimeType ?? 'image/jpeg',
          base64: asset.base64 ?? '',
        })).filter((image) => image.base64)));
      resetForm();
    } catch (e) {
      Alert.alert('Không thể lưu', e instanceof Error ? e.message : 'Lỗi không xác định.');
    } finally {
      submitGuard.current = false;
      setSaving(false);
    }
  };
  const pickGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Cần quyền truy cập', 'Cho phép truy cập thư viện ảnh.');
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 0,
      quality: .7,
      base64: true,
    });
    if (!result.canceled) {
      const prepared = result.assets.filter((asset) => asset.base64).map((asset, index) => ({
        ...asset,
        fileName: asset.fileName ?? `bill-${Date.now()}-${index}.jpg`,
        mimeType: asset.mimeType ?? 'image/jpeg',
        base64: asset.base64 ?? '',
      }));
      if (prepared.length === 0) throw new Error('Không thể đọc dữ liệu ảnh.');
      setSelectedImages((prev) => {
        const next = [...prev, ...prepared];
        selectedImagesRef.current = next;
        return next;
      });
    }
  };
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return Alert.alert('Cần quyền camera', 'Cho phép truy cập camera.');
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: .7,
      base64: true,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      if (!asset.base64) throw new Error('Không thể đọc dữ liệu ảnh.');
      setSelectedImages((prev) => {
        const next = [...prev, {
        ...asset,
        uri: asset.uri,
        base64: asset.base64,
        fileName: `bill-${Date.now()}.jpg`,
        mimeType: 'image/jpeg',
        }].slice(0, 5 - existingImages.length);
        selectedImagesRef.current = next;
        return next;
      });
    }
  };
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }} keyboardVerticalOffset={0}>
  <View style={{ flex: 1 }}>
  <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: colors.background }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, paddingTop: 54, paddingBottom: 120 }}>
    <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>{initialBill ? 'Sửa bill' : 'Thêm bill'}</Text>
    <Field label="Tên bill"><TextInput autoFocus value={name} onChangeText={setName} style={input} /></Field>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={{ flex: 1 }}><Field label="Tổng tiền VND"><TextInput value={total} onChangeText={(value) => setTotal(formatNumberInput(value))} keyboardType="number-pad" style={input} /></Field></View>
      <View style={{ flex: 1 }}><Field label="Ngày thanh toán"><TextInput value={paymentDate} onChangeText={setPaymentDate} placeholder="YYYY-MM-DD" style={input} /></Field></View>
    </View>
    <Field label="Chuyến đi"><View style={choices}>{trips.filter((t) => !t.is_deleted).map((t) => <Choice key={t.id} selected={tripId === t.id} label={t.name} onPress={() => setTripId(t.id)} />)}</View></Field>
    <Field label="Người ứng tiền"><View style={choices}>{activeUsers.map((u) => {
      const selected = paidBy === u.id;
      return <Pressable key={u.id} onPress={() => setPaidBy(u.id)} style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: radius.pill,
        backgroundColor: selected ? (u.avatar_color ?? colors.primary) : '#FFFFFF',
        opacity: 1,
        borderWidth: selected ? 0 : 1,
        borderColor: selected ? 'transparent' : '#DED9E4',
        shadowColor: '#393542',
        shadowOffset: { width: 0, height: selected ? 3 : 1 },
        shadowOpacity: selected ? .14 : .06,
        shadowRadius: selected ? 4 : 1,
        elevation: selected ? 3 : 1,
      }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Image source={AVATAR_SOURCES[u.avatar ?? DEFAULT_AVATAR] ?? AVATAR_SOURCES[DEFAULT_AVATAR]} style={{ width: 26, height: 26, borderRadius: 13 }} />
        {selected ? <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' }}><Check size={14} color="#FFFFFF" strokeWidth={3} /></View> : null}
        <Text style={{ color: selected ? colors.text : (u.avatar_color ?? colors.text), fontWeight: '800' }}>{u.name}</Text>
      </View></Pressable>;
    })}</View></Field>
    <Field label="Phương thức chia"><View style={{ flexDirection: 'row', gap: 8 }}><Choice selected={splitMethod === 'EQUAL'} label="Chia đều" onPress={() => setSplitMethod('EQUAL')} /><Choice selected={splitMethod === 'CUSTOM'} label="Tùy chỉnh" onPress={() => setSplitMethod('CUSTOM')} /></View></Field>
    <Field label="Thành viên tham gia"><View style={choices}>{activeUsers.map((u) => {
      const selected = participants.includes(u.id);
      return <Pressable key={u.id} onPress={() => toggleParticipant(u.id)} style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: radius.pill,
        backgroundColor: selected ? (u.avatar_color ?? colors.primary) : '#FFFFFF',
        opacity: 1,
        borderWidth: 0,
      }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Image source={AVATAR_SOURCES[u.avatar ?? DEFAULT_AVATAR] ?? AVATAR_SOURCES[DEFAULT_AVATAR]} style={{ width: 26, height: 26, borderRadius: 13 }} /><Text style={{ color: selected ? colors.text : (u.avatar_color ?? colors.text), fontWeight: '800' }}>{u.name}</Text></View></Pressable>;
    })}</View></Field>
    {splitMethod === 'CUSTOM' ? <Field label={`Tổng phân bổ: ${customTotal.toLocaleString('vi-VN')} VND`}>{participants.map((id) => {
      const user = activeUsers.find((u) => u.id === id);
      return <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}><Text style={{ width: 90, color: colors.text }}>{user?.name}</Text><TextInput keyboardType="number-pad" value={allocations[id]?.toString() ?? ''} onChangeText={(v) => setAllocations((p) => ({ ...p, [id]: Number(v) || 0 }))} style={[input, { flex: 1 }]} /></View>;
    })}</Field> : null}
    <Field label="Ghi chú"><TextInput value={note} onChangeText={setNote} onFocus={() => requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }))} multiline style={[input, { height: 90 }]} /></Field>
    <Field label="Ảnh bill">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={() => void takePhoto()} style={{ flex: 1, backgroundColor: '#C9F1DE', padding: 12, borderRadius: radius.pill, alignItems: 'center' }}><Text style={{ color: '#397A59', fontWeight: '800' }}>Chụp ảnh</Text></Pressable>
        <Pressable onPress={() => void pickGallery()} style={{ flex: 1, backgroundColor: '#E8DDF8', padding: 12, borderRadius: radius.pill, alignItems: 'center' }}><Text style={{ color: '#6F55A8', fontWeight: '800' }}>Chọn từ thư viện</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        <BillImageGallery
          images={existingImages}
          thumbnailSize={72}
          onDelete={initialBill ? confirmDeleteImage : undefined}
          isDeleting={(imageId) => isPending(`billImage.delete:${imageId}`)}
        />
        {selectedImages.map((asset, index) => <View key={`${asset.uri}-${index}`} style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden' }}><Image source={{ uri: asset.uri }} style={{ width: '100%', height: '100%' }} /><Pressable onPress={() => setSelectedImages((prev) => {
          const next = prev.filter((_, i) => i !== index);
          selectedImagesRef.current = next;
          return next;
        })} style={{ position: 'absolute', right: 3, top: 3, backgroundColor: '#A34444', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>×</Text></Pressable></View>)}
      </View>
    </Field>
  </ScrollView>
  <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
    <Pressable disabled={saving || isPending(pendingKey)} onPress={() => void submit()} style={{ backgroundColor: '#9B83D9', padding: 16, borderRadius: radius.pill, alignItems: 'center', opacity: saving || isPending(pendingKey) ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{saving || isPending(pendingKey) ? 'Đang lưu...' : submitLabel}</Text></Pressable>
  </View>
  </View>
  </KeyboardAvoidingView>;
}
const input = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 13, color: colors.text };
const choices = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <View style={{ marginTop: spacing.md }}><Text style={{ color: colors.text, fontWeight: '700', marginBottom: 8 }}>{label}</Text>{children}</View>; }
function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: selected ? colors.primary : colors.surface, borderWidth: 1, borderColor: selected ? colors.primary : colors.border }}><Text style={{ color: selected ? '#fff' : colors.text, fontWeight: '700' }}>{label}</Text></Pressable>; }
