import { Stack } from 'expo-router';
import { ActivityIndicator, Modal, Text, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider, useApp } from '../store/AppContext';
import { colors } from '../theme';
import CustomAlertHost from '../components/CustomAlertHost';

const queryClient = new QueryClient();

function ProcessingOverlay() {
  const { isProcessing } = useApp();
  return (
    <Modal visible={isProcessing} transparent statusBarTranslucent presentationStyle="overFullScreen" onRequestClose={() => {}}>
      <View style={{ flex: 1, backgroundColor: 'rgba(57,53,66,.35)', justifyContent: 'center', alignItems: 'center', pointerEvents: 'auto' }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 24, paddingHorizontal: 28, paddingVertical: 24, alignItems: 'center', minWidth: 220 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.text, fontWeight: '800', marginTop: 12 }}>Đang xử lý dữ liệu...</Text>
          <Text style={{ color: colors.textSecondary, marginTop: 6, textAlign: 'center' }}>Vui lòng đợi thao tác hoàn tất.</Text>
        </View>
      </View>
    </Modal>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <CustomAlertHost />
        <ProcessingOverlay />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="bill/[id]" />
          <Stack.Screen name="bill/edit/[id]" />
          <Stack.Screen name="member/[id]" />
        </Stack>
      </AppProvider>
    </QueryClientProvider>
  );
}

