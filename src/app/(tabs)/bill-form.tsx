import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../store/AppContext';
import SharedBillForm, { BillImageInput } from '../../components/BillForm';
import { uploadBillImage } from '../../services/billImages';
import { apiRequest } from '../../services/api';
import { uuid } from '../../utils/money';

export default function BillForm() {
  const { createBill } = useApp();
  const router = useRouter();
  const submit = async (input: Parameters<typeof createBill>[0], images: BillImageInput[]) => {
    try {
      const draftBillId = uuid();
      const billInput = { ...input, id: draftBillId };
      for (const image of images) {
        await uploadBillImage(draftBillId, image);
      }
      let billId = '';
      try {
        billId = await createBill(billInput);
      } catch (e) {
        await apiRequest('billImage.deleteByBill', { billId: draftBillId }, uuid());
        throw e;
      }
      if (billId !== draftBillId) throw new Error('Bill ID không khớp.');
      Alert.alert('Thành công', 'Đã lưu bill.');
      router.replace('/');
    } catch (e) { throw e; }
  };
  return <SharedBillForm onSubmit={submit} submitLabel="Lưu bill" pendingKey="bill.create" />;
}

