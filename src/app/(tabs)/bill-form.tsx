import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import SharedBillForm from '../../components/BillForm';

export default function BillForm() {
  const { createBill } = useApp();
  const router = useRouter();
  const submit = async (input: Parameters<typeof createBill>[0]) => {
    try {
      await createBill(input);
      Alert.alert('Thành công', 'Đã lưu bill.');
      router.replace('/');
    } catch (e) { Alert.alert('Không thể lưu', e instanceof Error ? e.message : 'Lỗi không xác định.'); }
  };
  return <SharedBillForm onSubmit={submit} submitLabel="Lưu bill" pendingKey="bill.create" />;
}

