import { Tabs } from 'expo-router';
import { CirclePlus, ListTodo, Settings, Users } from 'lucide-react-native';
import { colors } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 72, paddingBottom: 10 },
      tabBarLabelStyle: { fontSize: 12 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: ({ color }) => <ListTodo color={color} size={22} /> }} />
      <Tabs.Screen name="bill-form" options={{ title: 'Thêm bill', tabBarIcon: ({ color }) => <CirclePlus color={color} size={24} /> }} />
      <Tabs.Screen name="members" options={{ title: 'Thành viên', tabBarIcon: ({ color }) => <Users color={color} size={22} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Cài đặt', tabBarIcon: ({ color }) => <Settings color={color} size={22} /> }} />
    </Tabs>
  );
}

