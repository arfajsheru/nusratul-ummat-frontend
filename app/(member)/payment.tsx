import { router } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";
import {
  ArrowLeft,
  CreditCard,
  IndianRupee,
  CheckCircle2,
  Clock,
} from "lucide-react-native";

interface PaymentEntry {
  id: string;
  name: string;
  type: string;
  paid: boolean;
  amount: number;
}

// Member payment screen — shows current month status + ability to pay
const CURRENT_MONTH = "February 2025";

const HISTORY: PaymentEntry[] = [
  { id: "1", name: "February 2025", type: "Zakat", paid: false, amount: 0 },
  { id: "2", name: "January 2025", type: "Zakat", paid: true, amount: 1200 },
  { id: "3", name: "December 2024", type: "Sadaqah", paid: true, amount: 800 },
];

const QUICK_AMOUNTS = ["500", "1000", "1500", "2000"];
const AVATAR_COLORS = ["#EEC1A0", "#A0C4EE", "#A0EEB4", "#C4A0EE", "#EEA0C4"];

export default function MemberPaymentScreen() {
  const { theme } = useTheme();
  const [payType, setPayType] = useState<string>("Zakat");
  const [amount, setAmount] = useState<string>("");
  const [paid, setPaid] = useState<boolean>(false);

  const handlePay = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Amount daalo!", "Sahi amount daalo");
      return;
    }
    Alert.alert(
      "✅ Payment Confirm Karo",
      `${payType} ₹${amount} — confirm karna chahte ho?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm ✅",
          onPress: () => {
            setPaid(true);
            Alert.alert(
              "✅ JazakAllah!",
              `₹${amount} (${payType}) record ho gaya!`,
            );
            setAmount("");
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 10,
            }}
          >
            <ArrowLeft size={16} color={theme.secondary} />
            <Text style={[styles.backText, { color: theme.secondary }]}>
              Back
            </Text>
          </TouchableOpacity>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <CreditCard size={20} color={theme.accent} />
            <Text style={[styles.headerTitle, { color: theme.accent }]}>
              My Payment
            </Text>
          </View>
          <Text style={[styles.headerSub, { color: theme.secondary }]}>
            {CURRENT_MONTH}
          </Text>

          {/* Status */}
          <View
            style={[
              styles.statusCard,
              { backgroundColor: theme.accent + "12" },
            ]}
          >
            <View>
              <Text style={[styles.statusLabel, { color: theme.accent }]}>
                This Month
              </Text>
              <Text style={[styles.statusType, { color: theme.secondary }]}>
                {payType}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              {paid ? (
                <CheckCircle2 size={14} color={theme.success} />
              ) : (
                <Clock size={14} color={theme.warning} />
              )}
              <Text
                style={[
                  styles.statusChipText,
                  { color: paid ? theme.success : theme.warning },
                ]}
              >
                {paid ? "PAID" : "PENDING"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {paid ? (
            <View
              style={[
                styles.paidBanner,
                {
                  backgroundColor: theme.success + "18",
                  borderColor: theme.success + "44",
                },
              ]}
            >
              <Text style={[styles.paidBannerText, { color: theme.success }]}>
                ✅ {CURRENT_MONTH} payment ho gayi! JazakAllah Khair 🤲
              </Text>
            </View>
          ) : (
            <View
              style={[
                styles.formCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <CreditCard size={18} color={theme.accent} />
                <Text style={[styles.formTitle, { color: theme.primary }]}>
                  Payment Karo
                </Text>
              </View>

              {/* Payment Type */}
              <Text style={[styles.fieldLabel, { color: theme.secondary }]}>
                PAYMENT TYPE
              </Text>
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
                    <Text style={styles.typeIcon}>
                      {type === "Zakat" ? "🌿" : "⭐"}
                    </Text>
                    <Text
                      style={[
                        styles.typeName,
                        { color: theme.primary },
                        payType === type && { color: theme.accentDark },
                      ]}
                    >
                      {type}
                    </Text>
                    <Text style={[styles.typeSub, { color: theme.secondary }]}>
                      {type === "Zakat" ? "Farz" : "Nafl"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Amount */}
              <Text style={[styles.fieldLabel, { color: theme.secondary }]}>
                AMOUNT DAALO
              </Text>
              <View
                style={[styles.amountRow, { borderBottomColor: theme.accent }]}
              >
                <IndianRupee
                  size={22}
                  color={theme.secondary}
                  style={{ marginRight: 6 }}
                />
                <TextInput
                  style={[
                    styles.amountInput,
                    { color: amount ? theme.primary : theme.secondary },
                  ]}
                  placeholder="0"
                  placeholderTextColor={theme.secondary}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                />
              </View>

              {/* Quick amounts */}
              <View style={styles.quickRow}>
                {QUICK_AMOUNTS.map((qa) => (
                  <TouchableOpacity
                    key={qa}
                    style={[
                      styles.quickBtn,
                      { backgroundColor: theme.bg, borderColor: theme.border },
                      amount === qa && {
                        backgroundColor: theme.accent,
                        borderColor: theme.accent,
                      },
                    ]}
                    onPress={() => setAmount(qa)}
                  >
                    <Text
                      style={[
                        styles.quickText,
                        { color: theme.secondary },
                        amount === qa && { color: theme.headerBg },
                      ]}
                    >
                      ₹{qa}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.confirmBtn,
                  { backgroundColor: theme.accent },
                  !amount && { opacity: 0.5 },
                ]}
                onPress={handlePay}
              >
                <Text
                  style={[styles.confirmBtnText, { color: theme.headerBg }]}
                >
                  ✅ Payment Karo
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* HISTORY */}
          <Text style={[styles.listTitle, { color: theme.primary }]}>
            📋 Recent History
          </Text>
          {HISTORY.map((entry, index) => (
            <View
              key={entry.id}
              style={[
                styles.memberCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: AVATAR_COLORS[index % 5] },
                ]}
              >
                <CreditCard size={16} color="#1A1A1A" />
              </View>
              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: theme.primary }]}>
                  {entry.name}
                </Text>
                <View
                  style={[
                    styles.typeTag,
                    { backgroundColor: theme.accent + "20" },
                  ]}
                >
                  <Text
                    style={[styles.typeTagText, { color: theme.accentDark }]}
                  >
                    {entry.type}
                  </Text>
                </View>
              </View>
              <View style={styles.memberRight}>
                <Text
                  style={[
                    styles.amountText,
                    { color: entry.paid ? theme.primary : theme.warning },
                  ]}
                >
                  {entry.paid ? `₹${entry.amount.toLocaleString()}` : "---"}
                </Text>
                <View
                  style={[
                    styles.statusChip,
                    {
                      backgroundColor: entry.paid
                        ? theme.success + "20"
                        : theme.warning + "20",
                    },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {entry.paid ? (
                      <CheckCircle2 size={11} color={theme.success} />
                    ) : (
                      <Clock size={11} color={theme.warning} />
                    )}
                    <Text
                      style={[
                        styles.statusText,
                        { color: entry.paid ? theme.success : theme.warning },
                      ]}
                    >
                      {entry.paid ? "Paid" : "Pending"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backText: { fontSize: 13, fontWeight: "600" },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  headerSub: { fontSize: 12, marginBottom: 16 },
  statusCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
  },
  statusLabel: { fontSize: 13, fontWeight: "700" },
  statusType: { fontSize: 11, marginTop: 2 },
  statusChipText: { fontSize: 12, fontWeight: "800" },
  body: { padding: 14 },
  paidBanner: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
  },
  paidBannerText: { fontSize: 14, fontWeight: "700", textAlign: "center" },
  formCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    borderWidth: 1,
  },
  formTitle: { fontSize: 15, fontWeight: "800" },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 4,
  },
  typeRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  typeBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
  },
  typeIcon: { fontSize: 22, marginBottom: 3 },
  typeName: { fontSize: 13, fontWeight: "800" },
  typeSub: { fontSize: 10 },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    paddingBottom: 4,
    marginBottom: 12,
  },
  amountInput: { flex: 1, fontSize: 32, fontWeight: "900" },
  quickRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  quickBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
  },
  quickText: { fontSize: 12, fontWeight: "700" },
  confirmBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    elevation: 3,
  },
  confirmBtnText: { fontSize: 15, fontWeight: "800" },
  listTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 10,
    marginTop: 4,
  },
  memberCard: {
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    elevation: 1,
    gap: 10,
    borderWidth: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
    alignSelf: "flex-start",
  },
  typeTagText: { fontSize: 10, fontWeight: "700" },
  memberRight: { alignItems: "flex-end", gap: 5 },
  amountText: { fontSize: 15, fontWeight: "900" },
  statusChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: "700" },
});
