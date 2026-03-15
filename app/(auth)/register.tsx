import { useState } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";

export default function RegisterScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [password, setPass] = useState<string>("");
  const [confirm, setConfirm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleRegister = () => {
    if (!name.trim()) {
      Alert.alert("Error", "Apna naam daalo!");
      return;
    }
    if (!phone.trim() || phone.length < 10) {
      Alert.alert("Error", "Sahi phone number daalo!");
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert("Error", "Password kam se kam 6 characters!");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Error", "Dono passwords match nahi!");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        "✅ Request Bhej Di!",
        `${name} bhai,\n\nTumhari request Admin ke paas pahunch gayi.\n\nInshallah! 🤲`,
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }],
      );
    }, 1500);
  };

  const strengthColor = (): string => {
    if (password.length >= 10) return "#16A34A";
    if (password.length >= 6) return "#F59E0B";
    return "#EF4444";
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.backText, { color: theme.secondary }]}>
                ← Back
              </Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.accent }]}>
              Naya Member? 👋
            </Text>
            <Text style={[styles.headerSub, { color: theme.secondary }]}>
              Register karo — Admin approve karega
            </Text>
          </View>

          <View style={styles.body}>
            <View
              style={[
                styles.infoBox,
                {
                  backgroundColor: theme.accent + "12",
                  borderColor: theme.accent + "30",
                },
              ]}
            >
              <Text style={styles.infoIcon}>ℹ️</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoTitle, { color: theme.accentDark }]}>
                  Approval Process
                </Text>
                <Text style={[styles.infoText, { color: theme.secondary }]}>
                  Register karne ke baad Admin ko request jayegi. Approve hone
                  ke baad hi login kar sakoge.
                </Text>
              </View>
            </View>

            <Text style={[styles.label, { color: theme.secondary }]}>
              👤 POORA NAAM *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.primary,
                },
              ]}
              placeholder="Jaise: Abdul Rahman"
              placeholderTextColor={theme.secondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <Text style={[styles.label, { color: theme.secondary }]}>
              📱 PHONE NUMBER *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.primary,
                },
              ]}
              placeholder="+91 98765 43210"
              placeholderTextColor={theme.secondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Text style={[styles.label, { color: theme.secondary }]}>
              🔒 PASSWORD BANAO *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.primary,
                },
              ]}
              placeholder="Kam se kam 6 characters"
              placeholderTextColor={theme.secondary}
              value={password}
              onChangeText={setPass}
              secureTextEntry
            />

            <Text style={[styles.label, { color: theme.secondary }]}>
              🔒 PASSWORD CONFIRM KARO *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  color: theme.primary,
                  borderColor:
                    confirm.length > 0
                      ? confirm === password
                        ? theme.success
                        : theme.error
                      : theme.border,
                },
              ]}
              placeholder="Dobara wahi password"
              placeholderTextColor={theme.secondary}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
            />
            {confirm.length > 0 && (
              <Text
                style={[
                  styles.matchText,
                  { color: confirm === password ? theme.success : theme.error },
                ]}
              >
                {confirm === password
                  ? "✅ Passwords match!"
                  : "❌ Match nahi!"}
              </Text>
            )}

            {password.length > 0 && (
              <View style={styles.strengthRow}>
                {([1, 2, 3, 4] as number[]).map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthBar,
                      {
                        backgroundColor:
                          password.length >= i * 3
                            ? strengthColor()
                            : theme.border,
                      },
                    ]}
                  />
                ))}
                <Text style={[styles.strengthText, { color: theme.secondary }]}>
                  {password.length >= 10
                    ? "Strong 💪"
                    : password.length >= 6
                      ? "OK 👍"
                      : "Weak ⚠️"}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.registerBtn,
                { backgroundColor: theme.accent },
                loading && { opacity: 0.7 },
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={[styles.registerBtnText, { color: theme.headerBg }]}>
                {loading ? "⏳ Bhej rahe hain..." : "📤 Request Bhejo"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={[styles.loginLink, { color: theme.secondary }]}>
                Pehle se account hai?{" "}
                <Text style={{ color: theme.accent, fontWeight: "800" }}>
                  Login karo
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  backText: { fontSize: 13, marginBottom: 10, fontWeight: "600" },
  headerTitle: { fontSize: 28, fontWeight: "900", marginBottom: 4 },
  headerSub: { fontSize: 13 },
  body: { padding: 20 },
  infoBox: {
    flexDirection: "row",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  infoIcon: { fontSize: 20 },
  infoTitle: { fontSize: 12, fontWeight: "800", marginBottom: 3 },
  infoText: { fontSize: 11, lineHeight: 17 },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    marginBottom: 14,
  },
  matchText: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: -10,
    marginBottom: 12,
  },
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 14,
    marginTop: -8,
  },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: 10, fontWeight: "600", marginLeft: 4 },
  registerBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
  },
  registerBtnText: { fontSize: 16, fontWeight: "800" },
  loginLink: { textAlign: "center", fontSize: 13, fontWeight: "500" },
});
