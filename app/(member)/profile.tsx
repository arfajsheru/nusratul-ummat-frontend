import { router } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  Switch,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";
import {
  ArrowLeft,
  User,
  CalendarDays,
  Wallet,
  Leaf,
  Sparkles,
  Camera,
  Info,
  LogOut,
  CheckCircle2,
  Pencil,
  Moon,
  Globe,
  Settings,
} from "lucide-react-native";
import { useAuthStore } from "../../src/store/authStore";

export default function ProfileScreen() {
  const { theme, isDark, setIsDark } = useTheme();
  const [editing, setEditing] = useState<boolean>(false);
  const [name, setName] = useState<string>("Abdul Rahman");
  const [phone, setPhone] = useState<string>("+91 98765 43210");
  const [payType, setPayType] = useState<string>("Zakat");
  const [language, setLanguage] = useState<string>("Hinglish");

  const logout = useAuthStore((state) => state.logout);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Error", "Naam khali nahi chhod sakte!");
      return;
    }
    setEditing(false);
    Alert.alert("✅ Saved!", "Profile update ho gayi!");
  };

  const handleLogout = async () => {
    await logout();

    router.replace("/(auth)/splash");
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── HEADER ── */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 18,
              }}
            >
              <ArrowLeft size={16} color={theme.secondary} />
              <Text style={[styles.backText, { color: theme.secondary }]}>
                Back
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.avatarWrap}>
              <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                <Text style={[styles.avatarText, { color: theme.headerBg }]}>
                  {name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.editAvatarBtn,
                  { backgroundColor: theme.surface },
                ]}
              >
                <Camera size={14} color={theme.primary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.headerName, { color: theme.accent }]}>
              {name}
            </Text>
            <View
              style={[
                styles.memberBadge,
                { backgroundColor: theme.accent + "22" },
              ]}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
              >
                <User size={12} color={theme.accent} />
                <Text style={[styles.memberBadgeText, { color: theme.accent }]}>
                  MEMBER
                </Text>
              </View>
            </View>
            <Text style={[styles.joinedText, { color: theme.secondary }]}>
              Joined January 2024
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* ── STATS ── */}
          <View style={styles.statsRow}>
            {[
              { val: "8", lbl: "Months Paid", Icon: CalendarDays },
              { val: "₹7,200", lbl: "Total Given", Icon: Wallet },
              { val: "Zakat", lbl: "Pay Type", Icon: Leaf },
            ].map((item) => (
              <View
                key={item.lbl}
                style={[
                  styles.statCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <item.Icon size={18} color={theme.secondary} />
                <Text style={[styles.statVal, { color: theme.primary }]}>
                  {item.val}
                </Text>
                <Text style={[styles.statLbl, { color: theme.secondary }]}>
                  {item.lbl}
                </Text>
              </View>
            ))}
          </View>

          {/* ── PROFILE INFO ── */}
          <View
            style={[
              styles.section,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.sectionHead}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <User size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                  Profile Info
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.editBtn,
                  { backgroundColor: theme.bg, borderColor: theme.border },
                  editing && {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                  },
                ]}
                onPress={() => (editing ? handleSave() : setEditing(true))}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                >
                  {editing ? (
                    <CheckCircle2 size={14} color={theme.headerBg} />
                  ) : (
                    <Pencil size={14} color={theme.secondary} />
                  )}
                  <Text
                    style={[
                      styles.editBtnText,
                      { color: theme.secondary },
                      editing && { color: theme.headerBg },
                    ]}
                  >
                    {editing ? "Save" : "Edit"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.secondary }]}>
              NAME
            </Text>
            {editing ? (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.primary,
                  },
                ]}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            ) : (
              <View
                style={[styles.fieldRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.fieldVal, { color: theme.primary }]}>
                  {name}
                </Text>
              </View>
            )}

            <Text style={[styles.fieldLabel, { color: theme.secondary }]}>
              PHONE
            </Text>
            {editing ? (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.bg,
                    borderColor: theme.border,
                    color: theme.primary,
                  },
                ]}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            ) : (
              <View
                style={[styles.fieldRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.fieldVal, { color: theme.primary }]}>
                  {phone}
                </Text>
              </View>
            )}

            <Text style={[styles.fieldLabel, { color: theme.secondary }]}>
              PAYMENT TYPE
            </Text>
            {editing ? (
              <View style={styles.typeRow}>
                {["Zakat", "Sadaqah"].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeBtn,
                      { backgroundColor: theme.bg, borderColor: theme.border },
                      payType === type && {
                        borderColor: theme.accent,
                        backgroundColor: theme.accent + "12",
                      },
                    ]}
                    onPress={() => setPayType(type)}
                  >
                    {type === "Zakat" ? (
                      <Leaf
                        size={18}
                        color={
                          payType === type ? theme.accent : theme.secondary
                        }
                        style={{ marginBottom: 3 }}
                      />
                    ) : (
                      <Sparkles
                        size={18}
                        color={
                          payType === type ? theme.accent : theme.secondary
                        }
                        style={{ marginBottom: 3 }}
                      />
                    )}
                    <Text
                      style={[
                        styles.typeName,
                        {
                          color:
                            payType === type ? theme.accentDark : theme.primary,
                        },
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View
                style={[styles.fieldRow, { borderBottomColor: theme.border }]}
              >
                <View
                  style={[
                    styles.typeTag,
                    { backgroundColor: theme.accent + "20" },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {payType === "Zakat" ? (
                      <Leaf size={14} color={theme.accentDark} />
                    ) : (
                      <Sparkles size={14} color={theme.accentDark} />
                    )}
                    <Text
                      style={[styles.typeTagText, { color: theme.accentDark }]}
                    >
                      {payType}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {editing && (
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: theme.border }]}
                onPress={() => setEditing(false)}
              >
                <Text
                  style={[styles.cancelBtnText, { color: theme.secondary }]}
                >
                  ✕ Cancel
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── PREFERENCES ── */}
          <View
            style={[
              styles.section,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View
              style={[
                styles.sectionHead,
                {
                  marginBottom: 0,
                  paddingBottom: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                },
              ]}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Settings size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                  Preferences
                </Text>
              </View>
            </View>

            {/* Dark Mode */}
            <View
              style={[styles.settingRow, { borderBottomColor: theme.border }]}
            >
              <View style={styles.settingLeft}>
                <Moon size={20} color={theme.primary} />
                <View>
                  <Text style={[styles.settingName, { color: theme.primary }]}>
                    Dark Mode
                  </Text>
                  <Text style={[styles.settingSub, { color: theme.secondary }]}>
                    {isDark ? "Dark theme on hai" : "Light theme on hai"}
                  </Text>
                </View>
              </View>
              <Switch
                value={isDark}
                onValueChange={setIsDark}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor={isDark ? theme.headerBg : theme.surface}
              />
            </View>

            {/* Language */}
            <View
              style={[styles.settingRow, { borderBottomColor: "transparent" }]}
            >
              <View style={styles.settingLeft}>
                <Globe size={20} color={theme.primary} />
                <View>
                  <Text style={[styles.settingName, { color: theme.primary }]}>
                    Language
                  </Text>
                  <Text style={[styles.settingSub, { color: theme.secondary }]}>
                    {language}
                  </Text>
                </View>
              </View>
              <View style={styles.langRow}>
                {["Hinglish", "English"].map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.langBtn,
                      { backgroundColor: theme.bg, borderColor: theme.border },
                      language === lang && {
                        backgroundColor: theme.accent,
                        borderColor: theme.accent,
                      },
                    ]}
                    onPress={() => setLanguage(lang)}
                  >
                    <Text
                      style={[
                        styles.langText,
                        { color: theme.secondary },
                        language === lang && { color: theme.headerBg },
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* ── ACCOUNT INFO ── */}
          <View
            style={[
              styles.section,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 12,
              }}
            >
              <Info size={16} color={theme.accent} />
              <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                Account Info
              </Text>
            </View>
            {[
              {
                label: "Status",
                val: "Active",
                color: "#16A34A",
                Icon: CheckCircle2,
              },
              { label: "Role", val: "Member", color: "#000000", Icon: User },
              {
                label: "Joined",
                val: "January 2024",
                color: "#000000",
                Icon: CalendarDays,
              },
              {
                label: "App",
                val: "ZakatTrack v1.0",
                color: "#000000",
                Icon: Info,
              },
            ].map((item) => (
              <View
                key={item.label}
                style={[styles.infoRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.infoLabel, { color: theme.secondary }]}>
                  {item.label}
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <item.Icon size={14} color={item.color} />
                  <Text style={[styles.infoVal, { color: item.color }]}>
                    {item.val}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* ── LOGOUT ── */}
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: theme.primary }]}
            onPress={handleLogout}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <LogOut size={16} color={theme.bg} />
              <Text style={[styles.logoutText, { color: theme.bg }]}>
                Logout
              </Text>
            </View>
          </TouchableOpacity>

          {/* ── DUA ── */}
          <View style={[styles.duaBox, { backgroundColor: theme.headerBg }]}>
            <Text style={[styles.duaArabic, { color: theme.accent }]}>
              جَزَاكَ اللَّهُ خَيْرًا
            </Text>
            <Text style={[styles.duaText, { color: theme.secondary }]}>
              Allah tumhari charity qabool kare{"\n"}Ameen 🤲
            </Text>
          </View>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 18,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backText: { fontSize: 13, fontWeight: "600" },
  headerCenter: { alignItems: "center" },
  avatarWrap: { position: "relative", marginBottom: 12 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 28, fontWeight: "900" },
  editAvatarBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    borderRadius: 12,
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  headerName: { fontSize: 22, fontWeight: "900", marginBottom: 6 },
  memberBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 6,
  },
  memberBadgeText: { fontSize: 11, fontWeight: "700" },
  joinedText: { fontSize: 11 },
  body: { padding: 14 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
    gap: 4,
  },
  statVal: { fontSize: 13, fontWeight: "900" },
  statLbl: { fontSize: 9, fontWeight: "600", textAlign: "center" },
  section: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    borderWidth: 1,
  },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 14, fontWeight: "800" },
  editBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  editBtnText: { fontSize: 12, fontWeight: "700" },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 10,
  },
  fieldRow: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    marginBottom: 8,
  },
  fieldVal: { fontSize: 14, fontWeight: "600" },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  typeRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  typeBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
  },
  typeName: { fontSize: 12, fontWeight: "800" },
  typeTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  typeTagText: { fontSize: 13, fontWeight: "700" },
  cancelBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 4,
  },
  cancelBtnText: { fontSize: 13, fontWeight: "600" },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  settingName: { fontSize: 13, fontWeight: "700" },
  settingSub: { fontSize: 10, marginTop: 2 },
  langRow: { flexDirection: "row", gap: 6 },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  langText: { fontSize: 11, fontWeight: "700" },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  infoLabel: { fontSize: 12, fontWeight: "600" },
  infoVal: { fontSize: 12, fontWeight: "700" },
  logoutBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 14,
    elevation: 3,
  },
  logoutText: { fontSize: 15, fontWeight: "800" },
  duaBox: { borderRadius: 18, padding: 20, alignItems: "center" },
  duaArabic: { fontSize: 20, marginBottom: 6, fontWeight: "700" },
  duaText: { fontSize: 12, textAlign: "center", lineHeight: 20 },
});
