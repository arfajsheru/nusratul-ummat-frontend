import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useTheme } from "@/src/context/ThemeContext";
import { useLogin } from "@/src/hooks/authHooks";
import {
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Info,
} from "lucide-react-native";

export default function LoginScreen() {
  const [phone, setPhone] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const router = useRouter();
  const { theme } = useTheme();
  const { mutate: login, isPending } = useLogin();

  const handleLogin = () => {
    if (!phone.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter phone number and password");
      return;
    }

    console.log("🚀 Login attempt with:", { identifier: phone.trim() });

    login(
      { identifier: phone.trim(), password: password.trim() },
      {
        onSuccess: (data) => {
          const role = data.user.role;
          console.log("user with vendor data: ", data);
          if (role === "Admin") router.replace("/(app)/dashboard");
          else router.replace("/(member)/dashboard");
        },
        onError: (error: any) => {
          const message =
            error?.response?.data?.message || "Login failed. Please try again.";
          Alert.alert("Login Failed", message);
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.bg }]}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <View style={styles.moonDecor}>
            <Text style={[styles.moonText, { color: theme.accent + "15" }]}>
              ☽
            </Text>
          </View>
          <Text style={[styles.headerSmall, { color: theme.secondary }]}>
            🕌 Nusratul Ummat
          </Text>
          <Text style={[styles.headerTitle, { color: theme.accent }]}>
            Welcome Back!
          </Text>
          <Text style={[styles.headerSub, { color: theme.secondary }]}>
            Log in to continue
          </Text>
        </View>

        {/* Body */}
        <View style={styles.body}>
          {/* Phone Input */}
          <Text style={[styles.label, { color: theme.secondary }]}>
            PHONE / EMAIL
          </Text>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: theme.surface,
                borderColor: phone ? theme.accent : theme.border,
              },
            ]}
          >
            <Phone
              size={17}
              color={phone ? theme.accent : theme.secondary}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, { color: theme.primary }]}
              placeholder="+91 98765 43210 or email"
              placeholderTextColor={theme.secondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isPending}
            />
          </View>

          {/* Password Input */}
          <Text style={[styles.label, { color: theme.secondary }]}>
            PASSWORD
          </Text>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: theme.surface,
                borderColor: password ? theme.accent : theme.border,
              },
            ]}
          >
            <Lock
              size={17}
              color={password ? theme.accent : theme.secondary}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, { color: theme.primary }]}
              placeholder="Enter your password"
              placeholderTextColor={theme.secondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              editable={!isPending}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showPassword ? (
                <EyeOff size={17} color={theme.secondary} />
              ) : (
                <Eye size={17} color={theme.secondary} />
              )}
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <TouchableOpacity style={styles.forgotWrap}>
            <Text style={[styles.forgotText, { color: theme.accent }]}>
              Forgot password?
            </Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[
              styles.loginBtn,
              { backgroundColor: theme.accent },
              isPending && { opacity: 0.7 },
            ]}
            onPress={handleLogin}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color={theme.headerBg} />
            ) : (
              <View style={styles.btnContent}>
                <LogIn
                  size={18}
                  color={theme.headerBg}
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.loginBtnText, { color: theme.headerBg }]}>
                  Login
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <TouchableOpacity
            style={[
              styles.registerBtn,
              { borderColor: theme.border, backgroundColor: theme.surface },
            ]}
            onPress={() => router.replace("/(auth)/register")}
          >
            <UserPlus
              size={16}
              color={theme.accent}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.registerBtnText, { color: theme.primary }]}>
              New here?{" "}
              <Text style={{ color: theme.accent, fontWeight: "700" }}>
                Register
              </Text>
            </Text>
          </TouchableOpacity>

          {/* Info Box */}
          <View
            style={[
              styles.infoBox,
              {
                backgroundColor: theme.accent + "10",
                borderColor: theme.accent + "35",
              },
            ]}
          >
            <View style={styles.infoHeader}>
              <Info
                size={13}
                color={theme.accentDark}
                style={{ marginRight: 5 }}
              />
              <Text style={[styles.infoTitle, { color: theme.accentDark }]}>
                For New Members
              </Text>
            </View>
            <Text style={[styles.infoText, { color: theme.secondary }]}>
              After registering, wait for Admin approval before your account
              becomes active.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 64,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    position: "relative",
    overflow: "hidden",
  },
  moonDecor: { position: "absolute", right: 14, top: 28 },
  moonText: { fontSize: 80 },
  headerSmall: { fontSize: 12, marginBottom: 8, fontWeight: "500" },
  headerTitle: { fontSize: 30, fontWeight: "800", marginBottom: 4 },
  headerSub: { fontSize: 13 },
  body: { padding: 24, paddingTop: 28 },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 7,
    marginTop: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
  },
  eyeBtn: { padding: 4 },
  forgotWrap: { alignItems: "flex-end", marginTop: -8, marginBottom: 20 },
  forgotText: { fontSize: 12, fontWeight: "700" },
  loginBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 14,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  btnContent: { flexDirection: "row", alignItems: "center" },
  loginBtnText: { fontSize: 16, fontWeight: "800" },
  registerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 20,
  },
  registerBtnText: { fontSize: 14 },
  infoBox: { borderWidth: 1, borderRadius: 14, padding: 14 },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  infoTitle: { fontSize: 12, fontWeight: "700" },
  infoText: { fontSize: 11, lineHeight: 17 },
});
