import { apiRequest } from './api';
import { uuid } from '../utils/money';
import type { BillImageInput } from '../components/BillForm';
import type { BillImage } from '../types';

export async function uploadBillImage(billId: string, image: BillImageInput) {
  const uploadId = uuid();
  const chunkSize = 256 * 1024;
  const totalChunks = Math.ceil(image.base64.length / chunkSize);
  try {
    for (let index = 0; index < totalChunks; index += 1) {
      await apiRequest('billImage.uploadChunk', {
        uploadId,
        fileName: image.fileName,
        mimeType: image.mimeType,
        chunkIndex: index,
        totalChunks,
        chunk: image.base64.slice(index * chunkSize, (index + 1) * chunkSize),
      }, uuid());
    }
    return await apiRequest<BillImage>('billImage.uploadFinalize', {
      uploadId,
      billId,
      fileName: image.fileName,
      mimeType: image.mimeType,
    }, uuid());
  } catch (error) {
    try {
      await apiRequest('billImage.uploadAbort', { uploadId }, uuid());
    } catch (cleanupError) {
      const uploadMessage = error instanceof Error ? error.message : String(error);
      const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
      throw new Error(`${uploadMessage} Không thể dọn dữ liệu ảnh tạm: ${cleanupMessage}`);
    }
    throw error;
  }
}
