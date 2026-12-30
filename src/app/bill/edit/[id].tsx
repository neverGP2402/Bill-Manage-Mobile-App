import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import BillForm, { BillFormInput, BillImageInput } from '../../../components/BillForm';
import { useApp } from '../../../store/AppContext';
import { uploadBillImage } from '../../../services/billImages';
import { apiRequest } from '../../../services/api';
import { uuid } from '../../../utils/money';

export default function EditBill() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bills, updateBill } = useApp();
  const router = useRouter();
  const bill = bills.find((b) => b.id === id);
  if (!bill) return null;
  const submit = async (input: BillFormInput, images: BillImageInput[]) => {
    const uploadedIds: string[] = [];
    for (const image of images) {
      const uploaded = await uploadBillImage(bill.id, image);
      uploadedIds.push(uploaded.id);
    }
    try {
      await updateBill(bill.id, input);
    } catch (e) {
      for (const imageId of uploadedIds) await apiRequest('billImage.delete', { id: imageId }, uuid());
      throw e;
    }
    Alert.alert('Thành công', 'Đã cập nhật bill.');
    router.replace({ pathname: '/bill/[id]', params: { id: bill.id } });
  };
  return <BillForm initialBill={bill} onSubmit={submit} submitLabel="Cập nhật bill" pendingKey={`bill.update:${bill.id}`} />;
}
