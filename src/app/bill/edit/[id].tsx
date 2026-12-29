import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import BillForm, { BillFormInput } from '../../../components/BillForm';
import { useApp } from '../../../store/AppContext';

export default function EditBill() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bills, updateBill } = useApp();
  const router = useRouter();
  const bill = bills.find((b) => b.id === id);
  if (!bill) return null;
  const submit = async (input: BillFormInput) => {
    await updateBill(bill.id, input);
    Alert.alert('Thành công', 'Đã cập nhật bill.');
    router.replace({ pathname: '/bill/[id]', params: { id: bill.id } });
  };
  return <BillForm initialBill={bill} onSubmit={submit} submitLabel="Cập nhật bill" pendingKey={`bill.update:${bill.id}`} />;
}
