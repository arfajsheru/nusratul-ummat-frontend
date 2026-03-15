import { Slot } from "expo-router";
import { View } from "react-native";
import AdminBottomNav from "../../src/components/BottomNavigation/AdminBottomNav";
import { useTheme } from "../../src/context/ThemeContext";

export default function AdminLayout() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <AdminBottomNav />
    </View>
  );
}
