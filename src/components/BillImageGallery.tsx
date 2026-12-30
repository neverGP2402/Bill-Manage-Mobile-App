import { useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import { BillImage } from '../types';
import { colors, radius } from '../theme';
import { getBillImageSourceUrl } from '../utils/billImageUrl';

export default function BillImageGallery({ images, thumbnailSize = 96, previewable = true, onDelete, isDeleting }: {
  images: BillImage[];
  thumbnailSize?: number;
  previewable?: boolean;
  onDelete?: (image: BillImage) => void;
  isDeleting?: (imageId: string) => boolean;
}) {
  const [selectedImage, setSelectedImage] = useState<BillImage | null>(null);
  if (images.length === 0) return null;

  return <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {images.map((image) => {
        const thumbnail = (
          <Image
            source={{ uri: getBillImageSourceUrl(image.image_url) }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        );
        const deleting = isDeleting?.(image.id) ?? false;
        return <View
          key={image.id}
          style={{ width: thumbnailSize, height: thumbnailSize, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.border }}
        >
          {previewable ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Xem ảnh ${image.file_name}`}
              onPress={() => setSelectedImage(image)}
              style={{ width: '100%', height: '100%' }}
            >
              {thumbnail}
            </Pressable>
          ) : thumbnail}
          {onDelete ? <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Xóa ảnh ${image.file_name}`}
            disabled={deleting}
            onPress={() => onDelete(image)}
            style={{ position: 'absolute', right: 4, top: 4, width: 26, height: 26, borderRadius: 13, backgroundColor: '#A34444', alignItems: 'center', justifyContent: 'center', opacity: deleting ? .65 : 1 }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 18, lineHeight: 20 }}>{deleting ? '…' : '×'}</Text>
          </Pressable> : null}
        </View>;
      })}
    </View>
    {previewable ? <Modal
        visible={selectedImage !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', padding: 16 }}>
          <Pressable onPress={() => setSelectedImage(null)} style={{ alignSelf: 'flex-end', padding: 12 }}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16 }}>Đóng ×</Text>
          </Pressable>
          {selectedImage ? (
            <>
              <Image
                source={{ uri: getBillImageSourceUrl(selectedImage.image_url) }}
                style={{ width: '100%', height: '78%' }}
                resizeMode="contain"
              />
              <Text style={{ color: '#FFFFFF', textAlign: 'center', marginTop: 12 }}>{selectedImage.file_name}</Text>
            </>
          ) : null}
        </View>
      </Modal> : null}
  </>;
}
