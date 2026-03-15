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
  ActivityIndicator,
  Modal,
  Platform,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";
import {
  ArrowLeft,
  HandHeart,
  Send,
  ClipboardList,
  CalendarDays,
  RefreshCw,
  CheckCircle,
  XCircle,
  Wallet,
  Users,
  TrendingUp,
  BadgeDollarSign,
} from "lucide-react-native";
import {
  useVendorCharity,
  useCreateCharityDistribution,
  useVendorCharitySummary,
} from "@/src/hooks/charityHooks";
import { CharityPurpose, CharityType } from "@/src/types/charityTypes";
import { useAuthStore } from "@/src/store/authStore";

const QUICK_AMOUNTS = ["500", "1000", "1500", "2000", "2500", "5000"];
const CHARITY_TYPES: CharityType[] = ["ZAKAAT", "SADAQAH"];
const CHARITY_PURPOSES: CharityPurpose[] = [
  "MEDICINE",
  "FOOD",
  "EDUCATION",
  "GENERAL",
];

const CHARITY_TYPE_LABELS: Record<CharityType, string> = {
  ZAKAAT: "Zakaat",
  SADAQAH: "Sadaqah",
};

const PURPOSE_LABELS: Record<CharityPurpose, string> = {
  MEDICINE: "Medicine",
  FOOD: "Food",
  EDUCATION: "Education",
  GENERAL: "General",
};

// ─── Confirm Modal ────────────────────────────────────────────────────────────
interface ConfirmModalProps {
  visible: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  theme: any;
}

function ConfirmModal({
  visible,
  title,
  description,
  onConfirm,
  onCancel,
  loading,
  theme,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={[mStyles.overlay]}>
        <View
          style={[
            mStyles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View
            style={[mStyles.iconWrap, { backgroundColor: theme.accent + "22" }]}
          >
            <HandHeart size={26} color={theme.accent} />
          </View>
          <Text style={[mStyles.title, { color: theme.primary }]}>{title}</Text>
          <Text style={[mStyles.desc, { color: theme.secondary }]}>
            {description}
          </Text>
          <View style={mStyles.btnRow}>
            <TouchableOpacity
              style={[
                mStyles.btn,
                { borderColor: theme.border, backgroundColor: theme.bg },
              ]}
              onPress={onCancel}
              disabled={loading}
            >
              <XCircle size={15} color={theme.secondary} />
              <Text style={[mStyles.btnText, { color: theme.secondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                mStyles.btn,
                mStyles.confirmBtn,
                {
                  backgroundColor: loading ? theme.accent + "70" : theme.accent,
                },
              ]}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color={theme.headerBg} />
              ) : (
                <CheckCircle size={15} color={theme.headerBg} />
              )}
              <Text style={[mStyles.btnText, { color: theme.headerBg }]}>
                {loading ? "Sending..." : "Confirm"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CharityScreen() {
  const dataUser = useAuthStore((s) => s);
  const vendorId = dataUser.vendor?.id;
  const createdBy = dataUser.user?.id;
  const { theme, isDark } = useTheme();

  const { data, isLoading, isError, refetch, isFetching } = useVendorCharity(
    vendorId!,
  );
  const { data: summaryData, isLoading: summaryLoading } =
    useVendorCharitySummary(vendorId!);
  const { mutate: createCharity, isPending } = useCreateCharityDistribution();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [charityType, setCharityType] = useState<CharityType>("SADAQAH");
  const [purpose, setPurpose] = useState<CharityPurpose>("GENERAL");
  const [note, setNote] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const history = data ?? [];
  const summary = summaryData;
  const canSubmit =
    !!recipient.trim() && !!amount && Number(amount) > 0 && !isPending;

  const resetForm = () => {
    setRecipient("");
    setAmount("");
    setNote("");
    setCharityType("SADAQAH");
    setPurpose("GENERAL");
  };

  const handleDistribute = () => {
    if (!canSubmit || !vendorId || !createdBy) return;
    setModalVisible(true);
  };

  const handleConfirm = () => {
    createCharity(
      {
        vendorId: vendorId!,
        createdBy: createdBy!,
        name: recipient.trim(),
        amount: Number(amount),
        charityType,
        purpose,
        notes: note.trim(),
      },
      {
        onSuccess: () => {
          setModalVisible(false);
          resetForm();
        },
        onError: () => {
          setModalVisible(false);
        },
      },
    );
  };

  const summaryCards = [
    {
      label: "Donated",
      val: `₹${(summary?.totalDonations ?? 0).toLocaleString()}`,
      color: theme.accent,
      icon: <BadgeDollarSign size={14} color={theme.accent} />,
    },
    {
      label: "Distributed",
      val: `₹${(summary?.totalDistributed ?? 0).toLocaleString()}`,
      color: theme.warning,
      icon: <TrendingUp size={14} color={theme.warning} />,
    },
    {
      label: "Balance",
      val: `₹${(summary?.remainingBalance ?? 0).toLocaleString()}`,
      color: (summary?.remainingBalance ?? 0) < 0 ? theme.error : theme.success,
      icon: (
        <Wallet
          size={14}
          color={
            (summary?.remainingBalance ?? 0) < 0 ? theme.error : theme.success
          }
        />
      ),
    },
    {
      label: "Families",
      val: String(summary?.totalFamilies ?? 0),
      color: theme.accent,
      icon: <Users size={14} color={theme.accent} />,
    },
  ];

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>
      <ConfirmModal
        visible={modalVisible}
        title="Confirm Distribution"
        description={`Send ₹${Number(amount).toLocaleString()} to ${recipient} as ${CHARITY_TYPE_LABELS[charityType]} for ${PURPOSE_LABELS[purpose]}?`}
        onConfirm={handleConfirm}
        onCancel={() => setModalVisible(false)}
        loading={isPending}
        theme={theme}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── HEADER ── */}
        <View style={[s.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ArrowLeft size={16} color={isDark ? "#A1A1A1" : "#999"} />
            <Text style={[s.backText, { color: isDark ? "#A1A1A1" : "#999" }]}>
              Back
            </Text>
          </TouchableOpacity>

          <View style={s.headerInner}>
            <View
              style={[
                s.headerIconWrap,
                { backgroundColor: theme.accent + "18" },
              ]}
            >
              <HandHeart size={22} color={theme.accent} />
            </View>
            <View>
              <Text style={[s.headerTitle, { color: "#fff" }]}>Charity</Text>
              <Text style={[s.headerSub, { color: "#aaa" }]}>
                Zaroortmand logon ki madad
              </Text>
            </View>
          </View>

          {/* Summary Row */}
          <View style={s.summaryRow}>
            {summaryLoading ? (
              <ActivityIndicator
                color={theme.accent}
                style={{ marginTop: 8 }}
              />
            ) : (
              summaryCards.map((item) => (
                <View
                  key={item.label}
                  style={[
                    s.summaryCard,
                    { backgroundColor: isDark ? "#1C1C1C" : "#fff" + "12" },
                  ]}
                >
                  <View style={s.summaryIconRow}>
                    {item.icon}
                    <Text
                      style={[
                        s.summaryLabel,
                        { color: isDark ? "#888" : "#bbb" },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </View>
                  <Text
                    style={[s.summaryVal, { color: item.color }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {item.val}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={s.body}>
          {/* ── FORM ── */}
          <View
            style={[
              s.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={s.cardHeader}>
              <Send size={15} color={theme.accent} />
              <Text style={[s.cardTitle, { color: theme.primary }]}>
                New Distribution
              </Text>
            </View>

            {/* Recipient */}
            <Text style={[s.label, { color: theme.secondary }]}>
              RECIPIENT NAME
            </Text>
            <TextInput
              style={[
                s.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.primary,
                },
              ]}
              placeholder="e.g. Abdul Khan Family"
              placeholderTextColor={theme.secondary + "80"}
              value={recipient}
              onChangeText={setRecipient}
              autoCapitalize="words"
              editable={!isPending}
            />

            {/* Amount */}
            <Text style={[s.label, { color: theme.secondary }]}>
              AMOUNT (₹)
            </Text>
            <View
              style={[
                s.amountWrap,
                {
                  backgroundColor: theme.bg,
                  borderColor: amount ? theme.accent : theme.border,
                },
              ]}
            >
              <Text style={[s.rupeeSign, { color: theme.secondary }]}>₹</Text>
              <TextInput
                style={[
                  s.amountInput,
                  { color: amount ? theme.primary : theme.secondary + "80" },
                ]}
                placeholder="0"
                placeholderTextColor={theme.secondary + "60"}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                editable={!isPending}
              />
            </View>

            {/* Quick amounts */}
            <View style={s.quickRow}>
              {QUICK_AMOUNTS.map((qa) => {
                const active = amount === qa;
                return (
                  <TouchableOpacity
                    key={qa}
                    disabled={isPending}
                    onPress={() => setAmount(qa)}
                    style={[
                      s.quickBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.bg,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.quickText,
                        { color: active ? theme.headerBg : theme.secondary },
                      ]}
                    >
                      ₹{qa}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Charity Type */}
            <Text style={[s.label, { color: theme.secondary }]}>
              CHARITY TYPE
            </Text>
            <View style={s.segmentRow}>
              {CHARITY_TYPES.map((ct) => {
                const active = charityType === ct;
                return (
                  <TouchableOpacity
                    key={ct}
                    disabled={isPending}
                    onPress={() => setCharityType(ct)}
                    style={[
                      s.segmentBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.bg,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.segmentText,
                        { color: active ? theme.headerBg : theme.secondary },
                      ]}
                    >
                      {CHARITY_TYPE_LABELS[ct]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Purpose */}
            <Text style={[s.label, { color: theme.secondary }]}>PURPOSE</Text>
            <View style={s.purposeGrid}>
              {CHARITY_PURPOSES.map((p) => {
                const active = purpose === p;
                return (
                  <TouchableOpacity
                    key={p}
                    disabled={isPending}
                    onPress={() => setPurpose(p)}
                    style={[
                      s.purposeBtn,
                      {
                        backgroundColor: active ? theme.accent : theme.bg,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.purposeText,
                        { color: active ? theme.headerBg : theme.secondary },
                      ]}
                    >
                      {PURPOSE_LABELS[p]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Note */}
            <Text style={[s.label, { color: theme.secondary }]}>
              NOTE (Optional)
            </Text>
            <TextInput
              style={[
                s.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.primary,
                },
              ]}
              placeholder="Reason for distribution..."
              placeholderTextColor={theme.secondary + "80"}
              value={note}
              onChangeText={setNote}
              editable={!isPending}
            />

            {/* Submit */}
            <TouchableOpacity
              style={[
                s.submitBtn,
                {
                  backgroundColor: canSubmit
                    ? theme.accent
                    : theme.accent + "40",
                },
              ]}
              onPress={handleDistribute}
              disabled={!canSubmit}
              activeOpacity={0.8}
            >
              <Send
                size={15}
                color={canSubmit ? theme.headerBg : theme.headerBg + "80"}
              />
              <Text
                style={[
                  s.submitText,
                  { color: canSubmit ? theme.headerBg : theme.headerBg + "80" },
                ]}
              >
                Distribute
              </Text>
            </TouchableOpacity>
          </View>

          {/* ── HISTORY ── */}
          <View style={s.historyHeader}>
            <View style={s.cardHeader}>
              <ClipboardList size={15} color={theme.primary} />
              <Text style={[s.cardTitle, { color: theme.primary }]}>
                History
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => refetch()}
              disabled={isFetching}
              style={[
                s.refreshBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <RefreshCw
                size={14}
                color={isFetching ? theme.secondary : theme.accent}
              />
            </TouchableOpacity>
          </View>

          {isLoading && (
            <View style={s.stateBox}>
              <ActivityIndicator color={theme.accent} size="large" />
              <Text style={[s.stateText, { color: theme.secondary }]}>
                Loading...
              </Text>
            </View>
          )}

          {isError && !isLoading && (
            <View
              style={[
                s.errorBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[s.stateText, { color: theme.error }]}>
                Failed to load. Try again.
              </Text>
              <TouchableOpacity
                style={[s.retryBtn, { backgroundColor: theme.accent }]}
                onPress={() => refetch()}
              >
                <Text style={[s.retryText, { color: theme.headerBg }]}>
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!isLoading && !isError && history.length === 0 && (
            <View style={s.stateBox}>
              <View style={[s.emptyIcon, { backgroundColor: theme.surface }]}>
                <HandHeart size={28} color={theme.secondary} />
              </View>
              <Text style={[s.stateText, { color: theme.secondary }]}>
                No distributions yet
              </Text>
            </View>
          )}

          {!isLoading &&
            history.map((h) => (
              <View
                key={h.id}
                style={[
                  s.historyCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                {/* Left dot */}
                <View
                  style={[
                    s.historyAvatar,
                    { backgroundColor: theme.accent + "18" },
                  ]}
                >
                  <HandHeart size={16} strokeWidth={2} color={theme.accent} />
                </View>

                {/* Info */}
                <View style={s.historyInfo}>
                  <Text style={[s.historyName, { color: theme.primary }]}>
                    {h.name}
                  </Text>
                  <View style={s.badgeRow}>
                    <View
                      style={[
                        s.badge,
                        { backgroundColor: theme.warning + "20" },
                      ]}
                    >
                      <Text style={[s.badgeText, { color: theme.warning }]}>
                        {CHARITY_TYPE_LABELS[h.charityType]}
                      </Text>
                    </View>
                    <View
                      style={[
                        s.badge,
                        { backgroundColor: theme.accent + "18" },
                      ]}
                    >
                      <Text style={[s.badgeText, { color: theme.accentDark }]}>
                        {PURPOSE_LABELS[h.purpose]}
                      </Text>
                    </View>
                  </View>
                  <View style={s.dateRow}>
                    <CalendarDays size={11} color={theme.secondary} />
                    <Text style={[s.dateText, { color: theme.secondary }]}>
                      {h.distributionDate
                        ? new Date(h.distributionDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "—"}
                    </Text>
                  </View>
                  {h.notes ? (
                    <Text style={[s.noteText, { color: theme.secondary }]}>
                      {h.notes}
                    </Text>
                  ) : null}
                </View>

                {/* Amount */}
                <View
                  style={[s.amtBox, { backgroundColor: theme.warning + "15" }]}
                >
                  <Text style={[s.amtText, { color: theme.warning }]}>
                    ₹{h.amount.toLocaleString()}
                  </Text>
                </View>
              </View>
            ))}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Modal Styles ─────────────────────────────────────────────────────────────
const mStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  card: {
    width: "100%",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: { elevation: 12 },
    }),
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  title: { fontSize: 17, fontWeight: "800", textAlign: "center" },
  desc: {
    fontSize: 13,
    fontWeight: "400",
    textAlign: "center",
    lineHeight: 19,
    opacity: 0.8,
    marginBottom: 6,
  },
  btnRow: { flexDirection: "row", gap: 10, width: "100%" },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  confirmBtn: { borderWidth: 0, elevation: 2 },
  btnText: { fontSize: 13, fontWeight: "700" },
});

// ─── Screen Styles ────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1 },

  // Header
  header: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 22,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 16,
  },
  backText: { fontSize: 13, fontWeight: "500" },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  headerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "900", letterSpacing: -0.3 },
  headerSub: { fontSize: 12, marginTop: 1 },

  // Summary
  summaryRow: { flexDirection: "row", gap: 8 },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  summaryIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 5,
  },
  summaryLabel: { fontSize: 9, fontWeight: "600" },
  summaryVal: { fontSize: 14, fontWeight: "900" },

  // Body
  body: { padding: 14, gap: 8 },

  // Card
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 8,
    gap: 2,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: "800" },

  // Form
  label: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.9,
    marginTop: 8,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 4,
  },
  amountWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 3, // ✅ sirf bottom border
    borderWidth: 0,
    marginBottom: 10,
  },
  rupeeSign: { fontSize: 22, fontWeight: "800", marginRight: 6 },
  amountInput: { flex: 1, fontSize: 28, fontWeight: "900" },

  // Quick
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 4 },
  quickBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  quickText: { fontSize: 11, fontWeight: "700" },

  // Segment (Charity Type)
  segmentRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  segmentBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
  },
  segmentText: { fontSize: 13, fontWeight: "800" },

  // Purpose grid (2x2)
  purposeGrid: {
    flexDirection: "row",
    flexWrap: "nowrap", // ✅ wrap band
    gap: 6,
    marginBottom: 4,
  },
  purposeBtn: {
    flex: 1, // ✅ equal width, ek hi row mein 4
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
  },
  purposeText: { fontSize: 12, fontWeight: "700" },

  // Submit
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 6,
  },
  submitText: { fontSize: 14, fontWeight: "800" },

  // History
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 4,
  },
  refreshBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  historyAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  historyInfo: { flex: 1, gap: 4 },
  historyName: { fontSize: 13, fontWeight: "700" },
  badgeRow: { flexDirection: "row", gap: 6 },
  badge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: "700" },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  dateText: { fontSize: 10 },
  noteText: { fontSize: 10, fontStyle: "italic", opacity: 0.7 },
  amtBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: "center",
  },
  amtText: { fontSize: 14, fontWeight: "900" },

  // States
  stateBox: { alignItems: "center", paddingVertical: 36, gap: 10 },
  stateText: { fontSize: 13, fontWeight: "600" },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: {
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  retryBtn: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 9 },
  retryText: { fontSize: 12, fontWeight: "800" },
});
