import { Slot } from "expo-router";
import { View } from "react-native";
import MemberBottomNav from "../../src/components/BottomNavigation/MemberBottomNav";
import { useTheme } from "../../src/context/ThemeContext";

export default function MemberLayout() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <MemberBottomNav />
    </View>
  );
}
