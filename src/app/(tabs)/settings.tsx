import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams } from 'expo-router';
import { apiRequest } from '../../services/api';
import { useApp } from '../../store/AppContext';
import { colors, radius, spacing } from '../../theme';

function formatTripDate(value?: string) {
  if (!value) return 'Chưa đặt';
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function Settings() {
  const { configure, refresh, config, trips, createTrip, updateTrip, isPending } = useApp();
  const params = useLocalSearchParams<{ webAppUrl?: string; spreadsheetId?: string }>();
  const handledSetupLink = useRef(false);
  const [url, setUrl] = useState(config?.webAppUrl ?? '');
  const [spreadsheetId, setSpreadsheetId] = useState(config?.spreadsheetId ?? '');
  const [testing, setTesting] = useState(false);
  const [tripName, setTripName] = useState('');
  const [tripDescription, setTripDescription] = useState('');
  const [tripStart, setTripStart] = useState('');
  const [tripEnd, setTripEnd] = useState('');
  const [tripCurrency, setTripCurrency] = useState('VND');
  useEffect(() => {
    const timer = setTimeout(() => {
      setUrl(config?.webAppUrl ?? '');
      setSpreadsheetId(config?.spreadsheetId ?? '');
    }, 0);
    return () => clearTimeout(timer);
  }, [config?.webAppUrl, config?.spreadsheetId]);
  useEffect(() => {
    if (handledSetupLink.current || !params.webAppUrl || !params.spreadsheetId) return;
    handledSetupLink.current = true;
    void configure({ webAppUrl: params.webAppUrl, spreadsheetId: params.spreadsheetId })
      .then(() => Alert.alert('Đã cấu hình', 'URL Apps Script và Spreadsheet ID đã được lưu.'))
      .catch((e) => Alert.alert('Không thể cấu hình', e instanceof Error ? e.message : 'Lỗi không xác định.'));
  }, [params.webAppUrl, params.spreadsheetId, configure]);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const save = async () => {
    if (!url.trim()) return Alert.alert('Thiếu URL', 'Nhập Apps Script Web App URL.');
    try { await configure({ webAppUrl: url.trim(), spreadsheetId: spreadsheetId.trim() }); Alert.alert('Đã lưu', 'Cấu hình đã được lưu.'); }
    catch (e) { Alert.alert('Không thể lưu', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
  };
  const test = async () => {
    setTesting(true);
    try { await apiRequest('app.health'); Alert.alert('Kết nối thành công', 'Apps Script phản hồi bình thường.'); }
    catch (e) { Alert.alert('Không kết nối được', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
    finally { setTesting(false); }
  };
  const saveTrip = async () => {
    if (!tripName.trim()) return Alert.alert('Thiếu tên', 'Nhập tên chuyến đi.');
    try {
      const input = { name: tripName.trim(), description: tripDescription.trim() || undefined, start_date: tripStart || undefined, end_date: tripEnd || undefined, currency: tripCurrency || 'VND' };
      if (editingTripId) await updateTrip(editingTripId, input);
      else await createTrip(input);
      setTripName(''); setTripDescription(''); setEditingTripId(null);
      Alert.alert('Thành công', 'Đã lưu chuyến đi.');
    } catch (e) { Alert.alert('Không thể lưu', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: 54 }}>
      <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Cài đặt</Text>
      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Dữ liệu chính từ Google Sheets.</Text>
      <View style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>Google Sheets Configuration</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Apps Script Web App URL</Text>
        <TextInput value={url} onChangeText={setUrl} autoCapitalize="none" placeholder="https://script.google.com/macros/s/.../exec" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 6, color: colors.text }} />
        <Text style={{ color: colors.textSecondary, marginTop: 12 }}>Spreadsheet ID</Text>
        <TextInput value={spreadsheetId} onChangeText={setSpreadsheetId} autoCapitalize="none" placeholder="Spreadsheet ID" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 6, color: colors.text }} />
        <Pressable disabled={isPending('config.save')} onPress={() => void save()} style={{ backgroundColor: '#9B83D9', padding: 14, borderRadius: radius.pill, alignItems: 'center', marginTop: 14, opacity: isPending('config.save') ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{isPending('config.save') ? 'Đang lưu...' : 'Lưu cấu hình'}</Text></Pressable>
        <Pressable onPress={() => void test()} style={{ backgroundColor: '#88D6BA', padding: 14, borderRadius: radius.pill, alignItems: 'center', marginTop: 10 }}><Text style={{ color: '#264B3D', fontWeight: '800' }}>{testing ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}</Text></Pressable>
        <Pressable onPress={() => void refresh()} style={{ padding: 14, alignItems: 'center', backgroundColor: '#E8DDF8', borderRadius: radius.pill, marginTop: 10 }}><Text style={{ color: '#4F367F', fontWeight: '800' }}>Làm mới dữ liệu</Text></Pressable>
        {spreadsheetId ? <Pressable onPress={() => void WebBrowser.openBrowserAsync(`https://docs.google.com/spreadsheets/d/${spreadsheetId}`)} style={{ padding: 14, alignItems: 'center', backgroundColor: '#E8DDF8', borderRadius: radius.pill, marginTop: 10 }}><Text style={{ color: '#4F367F', fontWeight: '800' }}>Mở Google Sheets</Text></Pressable> : null}
      </View>
      <View style={{ padding: spacing.md, marginTop: spacing.lg }}><Text style={{ color: colors.text, fontWeight: '800' }}>Travel Expense Manager</Text><Text style={{ color: colors.textSecondary, marginTop: 4 }}>Phiên bản MVP 1.0 · React Native + Google Sheets</Text></View>
      <View style={{ backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>{editingTripId ? 'Sửa chuyến đi' : 'Thêm chuyến đi'}</Text>
        <TextInput value={tripName} onChangeText={setTripName} placeholder="Tên chuyến đi" placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000' }} />
        <TextInput value={tripDescription} onChangeText={setTripDescription} placeholder="Mô tả" placeholderTextColor="#666666" multiline style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000', height: 70 }} />
        <TextInput value={tripStart} onChangeText={setTripStart} placeholder="Ngày bắt đầu YYYY-MM-DD" placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000' }} />
        <TextInput value={tripEnd} onChangeText={setTripEnd} placeholder="Ngày kết thúc YYYY-MM-DD" placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000' }} />
        <TextInput value={tripCurrency} onChangeText={setTripCurrency} placeholder="Tiền tệ VND" placeholderTextColor="#666666" style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: 13, marginTop: 10, color: '#000000' }} />
        <Pressable disabled={isPending('trip.create') || (editingTripId ? isPending(`trip.update:${editingTripId}`) : false)} onPress={() => void saveTrip()} style={{ backgroundColor: '#9B83D9', padding: 14, borderRadius: radius.pill, alignItems: 'center', marginTop: 12, opacity: isPending('trip.create') || (editingTripId ? isPending(`trip.update:${editingTripId}`) : false) ? .65 : 1 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{isPending('trip.create') || (editingTripId ? isPending(`trip.update:${editingTripId}`) : false) ? 'Đang lưu...' : editingTripId ? 'Cập nhật' : 'Thêm chuyến đi'}</Text></Pressable>
        {trips.filter((trip) => !trip.is_deleted).map((trip) => <Pressable
          key={trip.id}
          onPress={() => { setEditingTripId(trip.id); setTripName(trip.name); setTripDescription(trip.description ?? ''); setTripStart(trip.start_date ?? ''); setTripEnd(trip.end_date ?? ''); setTripCurrency(trip.currency); }}
          style={{ padding: spacing.md, backgroundColor: '#E8DDF8', borderRadius: radius.md, marginTop: 8 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Text style={{ color: colors.primary, fontWeight: '800', flex: 1 }}>{trip.name}</Text>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Sửa</Text>
          </View>
          <Text style={{ color: colors.text, marginTop: 6 }}>{trip.description?.trim() || 'Chưa có mô tả'}</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Thời gian: {formatTripDate(trip.start_date)} – {formatTripDate(trip.end_date)}</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>Tiền tệ: {trip.currency || 'VND'}</Text>
        </Pressable>)}
      </View>
    </ScrollView>
  );
}

