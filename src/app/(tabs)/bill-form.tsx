import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import SharedBillForm, { BillImageInput } from '../../components/BillForm';
import { uploadBillImage } from '../../services/billImages';

export default function BillForm() {
  const { createBill } = useApp();
  const router = useRouter();
  const submit = async (input: Parameters<typeof createBill>[0], images: BillImageInput[]) => {
    try {
      const billId = await createBill(input);
      for (const image of images) {
        await uploadBillImage(billId, image);
      }
      Alert.alert('Thành công', 'Đã lưu bill.');
      router.replace('/');
    } catch (e) { throw e; }
  };
  return <SharedBillForm onSubmit={submit} submitLabel="Lưu bill" pendingKey="bill.create" />;
}

