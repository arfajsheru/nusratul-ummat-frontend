import { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
} from "react-native";
import { router, usePathname, Href } from "expo-router";
import {
  Home,
  CreditCard,
  ScrollText,
  User,
  LucideIcon,
} from "lucide-react-native";
import { useTheme } from "../../../src/context/ThemeContext";
import { Theme } from "../../../src/context/ThemeContext";

interface Tab {
  icon: LucideIcon;
  label: string;
  path: string;
}

const TABS: Tab[] = [
  { icon: Home, label: "Home", path: "/(member)/dashboard" },
  { icon: CreditCard, label: "Payment", path: "/(member)/payment" },
  { icon: ScrollText, label: "History", path: "/(member)/history" },
  { icon: User, label: "Profile", path: "/(member)/profile" },
];

interface TabItemProps {
  item: Tab;
  active: boolean;
  theme: Theme;
}

function TabItem({ item, active, theme }: TabItemProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const bgScale = useRef(new Animated.Value(active ? 1 : 0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: active ? 1.1 : 1,
        useNativeDriver: true,
        tension: 140,
        friction: 8,
      }),
      Animated.spring(bgScale, {
        toValue: active ? 1 : 0,
        useNativeDriver: true,
        tension: 140,
        friction: 9,
      }),
      Animated.timing(glow, {
        toValue: active ? 1 : 0,
        useNativeDriver: true,
        duration: 220,
      }),
      Animated.spring(translateY, {
        toValue: active ? -4 : 0,
        useNativeDriver: true,
        tension: 130,
        friction: 9,
      }),
    ]).start();
  }, [active]);

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={() => router.navigate(item.path)}
      activeOpacity={0.75}
    >
      <Animated.View
        style={[
          styles.iconContainer,
          { transform: [{ scale }, { translateY }] },
        ]}
      >
        <Animated.View
          style={[
            styles.activeBg,
            {
              transform: [{ scale: bgScale }],
              opacity: glow,
              backgroundColor: theme.accent,
            },
          ]}
        />
        <item.icon
          size={21}
          color={active ? theme.headerBg : theme.secondary}
          strokeWidth={active ? 2.3 : 1.7}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          {
            color: active ? theme.accent : theme.secondary,
            fontWeight: active ? "700" : "400",
          },
        ]}
      >
        {item.label}
      </Animated.Text>
      <Animated.View
        style={[
          styles.activeLine,
          {
            backgroundColor: theme.accent,
            transform: [{ scaleX: bgScale }],
            opacity: glow,
          },
        ]}
      />
    </TouchableOpacity>
  );
}

export default function MemberBottomNav() {
  const pathname = usePathname();
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderTopColor: theme.border },
      ]}
    >
      <View style={styles.inner}>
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
    paddingBottom: Platform.OS === "ios" ? 22 : 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  inner: {
    flexDirection: "row",
    paddingTop: 10,
    paddingHorizontal: 8,
    height: 62,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 2,
    gap: 4,
    position: "relative",
  },
  iconContainer: {
    width: 46,
    height: 36,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  activeBg: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    borderRadius: 14,
  },
  tabLabel: { fontSize: 9.5, letterSpacing: 0.2 },
  activeLine: {
    position: "absolute",
    bottom: 0,
    height: 3,
    width: 20,
    borderRadius: 2,
  },
});
