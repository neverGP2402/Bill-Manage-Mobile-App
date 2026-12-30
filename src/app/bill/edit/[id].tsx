import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import BillForm, { BillFormInput, BillImageInput } from '../../../components/BillForm';
import { useApp } from '../../../store/AppContext';
import { uploadBillImage } from '../../../services/billImages';

export default function EditBill() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bills, updateBill } = useApp();
  const router = useRouter();
  const bill = bills.find((b) => b.id === id);
  if (!bill) return null;
  const submit = async (input: BillFormInput, images: BillImageInput[]) => {
    const billId = await updateBill(bill.id, input);
    for (const image of images) {
      await uploadBillImage(billId, image);
    }
    Alert.alert('Thành công', 'Đã cập nhật bill.');
    router.replace({ pathname: '/bill/[id]', params: { id: bill.id } });
  };
  return <BillForm initialBill={bill} onSubmit={submit} submitLabel="Cập nhật bill" pendingKey={`bill.update:${bill.id}`} />;
}
