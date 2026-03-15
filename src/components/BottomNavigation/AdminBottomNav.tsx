import { router, usePathname } from "expo-router";
import {
    BarChart3,
    HeartHandshake,
    Home,
    LucideIcon,
    Settings,
    Users,
} from "lucide-react-native";
import { useEffect, useRef } from "react";
import {
    Animated,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import { Theme, useTheme } from "../../../src/context/ThemeContext";

interface Tab {
  icon: LucideIcon;
  label: string;
  path: string;
}

const TABS = [
  { icon: Home, label: "Home", path: "/(app)/dashboard" },
  { icon: Users, label: "Members", path: "/(app)/members" },
  { icon: HeartHandshake, label: "Charity", path: "/(app)/charity" },
  { icon: BarChart3, label: "Reports", path: "/(app)/reports" },
  { icon: Settings, label: "Settings", path: "/settings" },
] satisfies Tab[];

interface TabItemProps {
  item: Tab;
  active: boolean;
  theme: Theme;
}

function TabItem({ item, active, theme }: TabItemProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: active ? 1.15 : 1,
        useNativeDriver: true,
        tension: 120,
        friction: 8,
      }),
      Animated.timing(glow, {
        toValue: active ? 1 : 0,
        useNativeDriver: true,
        duration: 220,
      }),
      Animated.spring(translateY, {
        toValue: active ? -5 : 0,
        useNativeDriver: true,
        tension: 120,
        friction: 9,
      }),
    ]).start();
  }, [active]);

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={() => router.navigate(item.path)}
      activeOpacity={0.7}
    >
      <Animated.View
        style={[styles.iconWrap, { transform: [{ scale }, { translateY }] }]}
      >
        <Animated.View
          style={[
            styles.glowPill,
            {
              opacity: glow,
              backgroundColor: theme.accent + "30",
              borderColor: theme.accent + "50",
            },
          ]}
        />
        <item.icon
          size={22}
          color={active ? theme.accent : theme.secondary}
          strokeWidth={active ? 2.2 : 1.8}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          {
            color: active ? theme.accent : theme.secondary,
            fontWeight: active ? "700" : "500",
            opacity: active ? 1 : 0.6,
          },
        ]}
      >
        {item.label}
      </Animated.Text>
      {active && (
        <View style={[styles.activeDot, { backgroundColor: theme.accent }]} />
      )}
    </TouchableOpacity>
  );
}

export default function AdminBottomNav() {
  const pathname = usePathname();
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderTopColor: theme.border },
      ]}
    >
      <View
        style={[styles.topBorder, { backgroundColor: theme.accent + "40" }]}
      />
      <View style={styles.navRow}>
        {TABS.map((item) => (
          <TabItem
            key={item.path}
            item={item}
            active={pathname.startsWith(item.path)}
            theme={theme}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: Platform.OS === "ios" ? 20 : 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 16,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  topBorder: { height: 1, marginHorizontal: 20 },
  navRow: {
    flexDirection: "row",
    paddingHorizontal: 6,
    paddingTop: 8,
    height: 64,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    position: "relative",
  },
  iconWrap: {
    width: 44,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  glowPill: {
    position: "absolute",
    width: 44,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
  },
  tabLabel: { fontSize: 9.5, letterSpacing: 0.3 },
  activeDot: {
    position: "absolute",
    bottom: -2,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
