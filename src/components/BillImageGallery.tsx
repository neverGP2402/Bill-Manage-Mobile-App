import { useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import { BillImage } from '../types';
import { colors, radius } from '../theme';
import { getBillImageSourceUrl } from '../utils/billImageUrl';

export default function BillImageGallery({ images, thumbnailSize = 96, previewable = true }: {
  images: BillImage[];
  thumbnailSize?: number;
  previewable?: boolean;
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
        const style = { width: thumbnailSize, height: thumbnailSize, borderRadius: radius.md, overflow: 'hidden' as const, backgroundColor: colors.border };
        return previewable ? (
          <Pressable
            key={image.id}
            accessibilityRole="button"
            accessibilityLabel={`Xem ảnh ${image.file_name}`}
            onPress={() => setSelectedImage(image)}
            style={style}
          >
            {thumbnail}
          </Pressable>
        ) : <View key={image.id} style={style}>{thumbnail}</View>;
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
