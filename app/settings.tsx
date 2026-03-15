import { router } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  Alert,
} from "react-native";
import {
  Settings,
  Moon,
  Globe,
  Bell,
  LogOut,
  ArrowLeft,
} from "lucide-react-native";
import { useTheme } from "../src/context/ThemeContext";
import { useAuthStore } from "@/src/store/authStore";

export default function SettingsScreen() {
  const { theme, isDark, setIsDark } = useTheme();
  const [notifications, setNotifs] = useState<boolean>(true);
  const [reminderDay, setReminderDay] = useState<string>("1");
  const [language, setLanguage] = useState<string>("Hinglish");

  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();

    router.replace("/login");
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <ArrowLeft size={16} color={theme.secondary} />
            <Text style={[styles.backText, { color: theme.secondary }]}>
              Back
            </Text>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Settings size={20} color={theme.accent} />
            <Text style={[styles.headerTitle, { color: theme.accent }]}>
              Settings
            </Text>
          </View>
          <Text style={[styles.headerSub, { color: theme.secondary }]}>
            App customize karo apne hisaab se
          </Text>
        </View>

        <View style={styles.body}>
          {/* PROFILE CARD */}
          <View
            style={[
              styles.profileCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View
              style={[styles.profileAvatar, { backgroundColor: theme.accent }]}
            >
              <Text
                style={[styles.profileAvatarText, { color: theme.headerBg }]}
              >
                ZA
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.primary }]}>
                Bhai Zaid
              </Text>
              <Text style={[styles.profileRole, { color: theme.accent }]}>
                Admin · Nusratul Ummat
              </Text>
              <Text style={[styles.profilePhone, { color: theme.secondary }]}>
                +91 98765 43210
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.editBtn,
                { backgroundColor: theme.bg, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.editBtnText, { color: theme.accent }]}>
                Edit
              </Text>
            </TouchableOpacity>
          </View>

          {/* APPEARANCE */}
          <View
            style={[
              styles.section,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.primary, borderBottomColor: theme.border },
              ]}
            >
              Appearance
            </Text>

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
              style={[styles.settingRow, { borderBottomColor: theme.border }]}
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

          {/* NOTIFICATIONS */}
          <View
            style={[
              styles.section,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.primary, borderBottomColor: theme.border },
              ]}
            >
              Notifications
            </Text>
            <View
              style={[styles.settingRow, { borderBottomColor: theme.border }]}
            >
              <View style={styles.settingLeft}>
                <Bell size={20} color={theme.primary} />
                <View>
                  <Text style={[styles.settingName, { color: theme.primary }]}>
                    Monthly Reminder
                  </Text>
                  <Text style={[styles.settingSub, { color: theme.secondary }]}>
                    Pending members ko alert
                  </Text>
                </View>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifs}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor={notifications ? theme.headerBg : theme.surface}
              />
            </View>
            {notifications && (
              <View style={[styles.reminderBox, { backgroundColor: theme.bg }]}>
                <Text
                  style={[styles.reminderLabel, { color: theme.secondary }]}
                >
                  Reminder kis din bhejo?
                </Text>
                <View style={styles.daysRow}>
                  {["1", "5", "10", "15"].map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.dayBtn,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                        },
                        reminderDay === day && {
                          backgroundColor: theme.accent,
                          borderColor: theme.accent,
                        },
                      ]}
                      onPress={() => setReminderDay(day)}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          { color: theme.primary },
                          reminderDay === day && { color: theme.headerBg },
                        ]}
                      >
                        {day}
                      </Text>
                      <Text
                        style={[
                          styles.daySubText,
                          { color: theme.secondary },
                          reminderDay === day && {
                            color: theme.headerBg + "AA",
                          },
                        ]}
                      >
                        tarikh
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* LOGOUT */}
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: theme.primary }]}
            onPress={handleLogout}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <LogOut size={18} color={theme.bg} />
              <Text style={[styles.logoutText, { color: theme.bg }]}>
                Logout
              </Text>
            </View>
          </TouchableOpacity>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={[styles.footerArabic, { color: theme.accent }]}>
              بِسْمِ اللَّهِ
            </Text>
            <Text style={[styles.footerText, { color: theme.secondary }]}>
              Nusratul Ummat v1.0.0{"\n"}Made with ❤️ for our Community{"\n"}
              Inshallah Qabool Ho 🤲
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 18,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backText: { fontSize: 13, marginBottom: 8, fontWeight: "600" },
  headerTitle: { fontSize: 22, fontWeight: "800", marginBottom: 3 },
  headerSub: { fontSize: 12 },
  body: { padding: 14 },
  profileCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
    elevation: 2,
    borderWidth: 1,
  },
  profileAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  profileAvatarText: { fontSize: 18, fontWeight: "900" },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontWeight: "800" },
  profileRole: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  profilePhone: { fontSize: 11, marginTop: 2 },
  editBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  editBtnText: { fontSize: 12, fontWeight: "700" },
  section: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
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
  reminderBox: { borderRadius: 12, padding: 12, marginTop: 8 },
  reminderLabel: { fontSize: 11, fontWeight: "700", marginBottom: 10 },
  daysRow: { flexDirection: "row", gap: 8 },
  dayBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  dayText: { fontSize: 14, fontWeight: "900" },
  daySubText: { fontSize: 8, marginTop: 1 },
  logoutBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
    elevation: 3,
  },
  logoutText: { fontSize: 15, fontWeight: "800" },
  footer: { alignItems: "center", paddingVertical: 20 },
  footerArabic: { fontSize: 20, marginBottom: 8 },
  footerText: { fontSize: 11, textAlign: "center", lineHeight: 20 },
});
