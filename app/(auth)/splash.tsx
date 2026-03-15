import { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/context/ThemeContext";
import { useAuthStore } from "@/src/store/authStore";

export default function SplashScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);

  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    if (isLoading) return; // hydrate ho raha hai — ruko

    if (accessToken) {
      const role = user?.role;

      if (role) router.replace("/(app)/dashboard");
    }
  }, [isLoading, accessToken]);

  // Hydration ke waqt full screen loader
  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.headerBg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (

    <View style={[styles.container, { backgroundColor: theme.headerBg }]}>
      {/* Glow circles */}
      <View
        style={[styles.glowCircle, { backgroundColor: theme.accent + "20" }]}
      />
      <View
        style={[
          styles.glowCircleBottom,
          { backgroundColor: theme.accent + "10" },
        ]}
      />

      {/* Icon */}
      <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
        <Text style={styles.iconText}>🕌</Text>
      </View>

      {/* Text */}
      <Text style={[styles.bismillah, { color: theme.accent + "88" }]}>﷽</Text>
      <Text style={[styles.title, { color: theme.accent }]}>
        Nusratul Ummat
      </Text>
      <Text style={[styles.subtitle, { color: theme.secondary }]}>
        Community Donation Platform
      </Text>
      <Text style={[styles.quote, { color: theme.secondary + "aa" }]}>
        "Give charity without delay,{"\n"}for it stands in the way of calamity"
      </Text>

      <View
        style={[styles.divider, { backgroundColor: theme.accent + "44" }]}
      />

      {/* Buttons */}
      <TouchableOpacity
        style={[styles.btnPrimary, { backgroundColor: theme.accent }]}
        onPress={() => router.push("/(auth)/login")}
      >
        <Text style={[styles.btnPrimaryText, { color: theme.headerBg }]}>
          🔐 Login to Account
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.btnOutline,
          {
            borderColor: theme.accent + "55",
            backgroundColor: theme.accent + "0f",
          },
        ]}
        onPress={() => router.push("/(auth)/register")}
      >
        <Text style={[styles.btnOutlineText, { color: theme.accent }]}>
          ✨ Create New Account
        </Text>
      </TouchableOpacity>

      <Text style={[styles.bottomNote, { color: theme.secondary + "66" }]}>
        New members need Admin approval after registration
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  glowCircle: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  glowCircleBottom: {
    position: "absolute",
    bottom: -80,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    elevation: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  iconText: { fontSize: 46 },
  bismillah: { fontSize: 28, marginBottom: 6 },
  title: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  quote: {
    fontSize: 12,
    textAlign: "center",
    fontStyle: "italic",
    lineHeight: 20,
    marginBottom: 18,
  },
  divider: { width: 50, height: 1.5, marginBottom: 32 },
  btnPrimary: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  btnPrimaryText: { fontSize: 15, fontWeight: "800" },
  btnOutline: {
    width: "100%",
    borderWidth: 1.5,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 28,
  },
  btnOutlineText: { fontSize: 15, fontWeight: "700" },
  bottomNote: { fontSize: 11, textAlign: "center", lineHeight: 17 },
});
