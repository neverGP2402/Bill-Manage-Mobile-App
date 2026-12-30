import { Tabs } from 'expo-router';
import { CirclePlus, History, ListTodo, Settings, Users } from 'lucide-react-native';
import { View } from 'react-native';
import { colors } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 84, paddingBottom: 12, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 12 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: ({ color }) => <ListTodo color={color} size={22} /> }} />
      <Tabs.Screen name="history" options={{ title: 'Lịch sử', tabBarIcon: ({ color }) => <History color={color} size={22} /> }} />
      <Tabs.Screen name="bill-form" options={{
        title: 'Thêm bill',
        tabBarIcon: () => (
          <View style={{
            width: 58,
            height: 58,
            borderRadius: 29,
            backgroundColor: '#9B83D9',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -24,
            shadowColor: '#393542',
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: .24,
            shadowRadius: 8,
            elevation: 8,
            borderWidth: 4,
            borderColor: colors.surface,
          }}>
            <CirclePlus color="#FFFFFF" size={30} strokeWidth={2.5} />
          </View>
        ),
      }} />
      <Tabs.Screen name="members" options={{ title: 'Thành viên', tabBarIcon: ({ color }) => <Users color={color} size={22} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Cài đặt', tabBarIcon: ({ color }) => <Settings color={color} size={22} /> }} />
    </Tabs>
  );
}

