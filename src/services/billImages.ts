import { apiRequest } from './api';
import { uuid } from '../utils/money';
import type { BillImageInput } from '../components/BillForm';
import type { BillImage } from '../types';

export async function uploadBillImage(billId: string, image: BillImageInput) {
  const uploadId = uuid();
  const chunkSize = 400;
  const chunks = Array.from({ length: Math.ceil(image.base64.length / chunkSize) }, (_, index) =>
    image.base64.slice(index * chunkSize, (index + 1) * chunkSize)
  );
  for (let index = 0; index < chunks.length; index += 1) {
    await apiRequest('billImage.uploadChunk', {
      uploadId,
      fileName: image.fileName,
      mimeType: image.mimeType,
      chunkIndex: index,
      totalChunks: chunks.length,
      chunk: chunks[index],
    }, uuid());
  }
  return apiRequest<BillImage>('billImage.uploadFinalize', {
    uploadId,
    billId,
    fileName: image.fileName,
    mimeType: image.mimeType,
  }, uuid());
}
