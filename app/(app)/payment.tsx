import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  CreditCard,
  CheckCircle2,
  Clock,
  Users,
  Banknote,
  AlertCircle,
  RefreshCw,
  Leaf,
  Star,
  Heart,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react-native";
import { useTheme } from "@/src/context/ThemeContext";
import { useAuthStore } from "@/src/store/authStore";
import { useVendorUsers } from "@/src/hooks/vendorHooks";
// eslint-disable-next-line import/no-duplicates
import { useVendorMonthlyStats } from "@/src/hooks/donationHooks"; // 🔁 adjust path
// eslint-disable-next-line import/no-duplicates
import { useCreateDonation } from "@/src/hooks/donationHooks";
import { DonationType } from "@/src/types/donationTypes";
import { VendorUser } from "@/src/types/vendorTypes";
import AddPaymentModal from "@/src/components/modal/AddPaymentModal";


// ─── Constants ────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "#EEC1A0", "#A0C4EE", "#A0EEB4", "#C4A0EE", "#EEA0C4", "#A0EEEE",
];

const CURRENT_MONTH = new Date().getMonth() + 1;
const CURRENT_YEAR = new Date().getFullYear();
const MONTH_LABEL = new Date().toLocaleString("en-IN", {
  month: "long",
  year: "numeric",
});

// Donation type metadata
const DONATION_META: Record<string, { label: string; Icon: any; color: string }> = {
  ZAKAAT:  { label: "Zakaat",  Icon: Leaf,         color: "#4CAF50" },
  SADAQAH: { label: "Sadaqah", Icon: Star,         color: "#FF9800" },
  LILLAH:  { label: "Lillah",  Icon: Heart,        color: "#E91E63" },
  GENERAL: { label: "General", Icon: Wallet,       color: "#2196F3" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function formatAmount(amount: number) {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function PaymentScreen() {
  const { theme } = useTheme();
  const dataUser = useAuthStore((s) => s);
  const vendorId = dataUser.vendor?.id!;
  const createdBy = dataUser.user?.id!;

  const [modalVisible, setModalVisible] = useState(false);

  // ── Monthly stats ──────────────────────────────────────────────────────────
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useVendorMonthlyStats(vendorId, CURRENT_MONTH, CURRENT_YEAR);

  // ── Pending members (single query, no refetch on UI changes) ──────────────
  const {
    data: allPending = [] as VendorUser[],
    isLoading: pendingLoading,
    isError: pendingError,
    refetch: refetchPending,
    isFetching: pendingFetching,
  } = useVendorUsers(vendorId, CURRENT_MONTH, CURRENT_YEAR, "pending");

  // ── Donation mutation ──────────────────────────────────────────────────────
  const { mutate: createDonation, isPending: donating } = useCreateDonation();

  const handleRefresh = () => {
    refetchStats();
    refetchPending();
  };

  const handleConfirm = ({
    memberId,
    memberName,
    donationType,
    amount,
  }: {
    memberId: number;
    memberName: string;
    donationType: DonationType;
    amount: number;
  }) => {
    createDonation(
      { userId: memberId, vendorId, amount, donationType, createdBy },
      {
        onSuccess: () => {
          setModalVisible(false);
          refetchStats();
          refetchPending();
          Alert.alert(
            "Payment Recorded!",
            `${memberName}'s ₹${amount} (${donationType}) recorded successfully.`
          );
        },
        onError: (error: any) => {
          const msg =
            error?.response?.data?.message ??
            "Failed to record payment. Please try again.";
          Alert.alert("Error", msg);
        },
      }
    );
  };

  // Paid percentage for progress bar
  const paidPct = useMemo(() => {
    if (!stats || stats.totalUsers === 0) return 0;
    return Math.round((stats.totalPaidUsers / stats.totalUsers) * 100);
  }, [stats]);

  const s = makeStyles(theme);

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ══════════════════════════════ HEADER ══════════════════════════════ */}
        <View style={[s.header, { backgroundColor: theme.headerBg }]}>
          {/* Nav row */}
          <View style={s.navRow}>
            <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
              <ArrowLeft size={16} color={theme.secondary} />
              <Text style={[s.backText, { color: theme.secondary }]}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.refreshBtn, { backgroundColor: theme.accent + "18" }]}
              onPress={handleRefresh}
              disabled={statsLoading || pendingFetching}
            >
              {statsLoading || pendingFetching ? (
                <ActivityIndicator size="small" color={theme.accent} />
              ) : (
                <RefreshCw size={14} color={theme.accent} />
              )}
            </TouchableOpacity>
          </View>

          {/* Title */}
          <View style={s.titleRow}>
            <CreditCard size={22} color={theme.accent} />
            <Text style={[s.title, { color: theme.accent }]}>Payment Record</Text>
          </View>
          <Text style={[s.sub, { color: theme.secondary }]}>{MONTH_LABEL}</Text>

          {/* ── TOTAL COLLECTION HERO CARD ── */}
          <View style={[s.heroCard, { backgroundColor: theme.accent + "16", borderColor: theme.accent + "30" }]}>
            <View style={s.heroLeft}>
              <Text style={[s.heroLabel, { color: theme.secondary }]}>
                Total Collection
              </Text>
              {statsLoading ? (
                <ActivityIndicator color={theme.accent} style={{ marginTop: 4 }} />
              ) : (
                <Text style={[s.heroAmount, { color: theme.accent }]}>
                  {stats ? formatAmount(stats.monthTotal) : "₹0"}
                </Text>
              )}
              {/* Progress bar */}
              <View style={[s.progressTrack, { backgroundColor: theme.border }]}>
                <View
                  style={[
                    s.progressFill,
                    {
                      backgroundColor: theme.accent,
                      width: `${paidPct}%` as any,
                    },
                  ]}
                />
              </View>
              <Text style={[s.progressLabel, { color: theme.secondary }]}>
                {paidPct}% members paid
              </Text>
            </View>

            <View style={s.heroRight}>
              <View style={[s.heroStat, { backgroundColor: theme.success + "20" }]}>
                <TrendingUp size={13} color={theme.success} />
                <Text style={[s.heroStatVal, { color: theme.success }]}>
                  {statsLoading ? "—" : stats?.totalPaidUsers ?? 0}
                </Text>
                <Text style={[s.heroStatLbl, { color: theme.secondary }]}>Paid</Text>
              </View>
              <View style={[s.heroStat, { backgroundColor: theme.warning + "20" }]}>
                <TrendingDown size={13} color={theme.warning} />
                <Text style={[s.heroStatVal, { color: theme.warning }]}>
                  {statsLoading ? "—" : stats?.totalPendingUsers ?? 0}
                </Text>
                <Text style={[s.heroStatLbl, { color: theme.secondary }]}>Pending</Text>
              </View>
              <View style={[s.heroStat, { backgroundColor: theme.accent + "15" }]}>
                <Users size={13} color={theme.accent} />
                <Text style={[s.heroStatVal, { color: theme.accent }]}>
                  {statsLoading ? "—" : stats?.totalUsers ?? 0}
                </Text>
                <Text style={[s.heroStatLbl, { color: theme.secondary }]}>Total</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={s.body}>

          {/* ── DONATION BREAKDOWN GRID ── */}
          {!statsLoading && stats && (
            <>
              <Text style={[s.sectionTitle, { color: theme.primary }]}>
                Breakdown
              </Text>
              <View style={s.breakdownGrid}>
                {(
                  [
                    { key: "ZAKAAT",  amount: stats.monthZakaat  },
                    { key: "SADAQAH", amount: stats.monthSadaqah },
                    { key: "LILLAH",  amount: stats.monthLillah  },
                    { key: "GENERAL", amount: stats.monthGeneral },
                  ] as { key: string; amount: number }[]
                ).map(({ key, amount }) => {
                  const meta = DONATION_META[key];
                  const Icon = meta.Icon;
                  return (
                    <View
                      key={key}
                      style={[
                        s.breakdownCard,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          s.breakdownIconBox,
                          { backgroundColor: meta.color + "20" },
                        ]}
                      >
                        <Icon size={16} color={meta.color} />
                      </View>
                      <Text style={[s.breakdownAmount, { color: theme.primary }]}>
                        {formatAmount(amount)}
                      </Text>
                      <Text style={[s.breakdownLabel, { color: theme.secondary }]}>
                        {meta.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </>
          )}

          {/* Loading skeleton for breakdown */}
          {statsLoading && (
            <View style={s.breakdownGrid}>
              {[1, 2, 3, 4].map((i) => (
                <View
                  key={i}
                  style={[
                    s.breakdownCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <ActivityIndicator size="small" color={theme.accent} />
                </View>
              ))}
            </View>
          )}

          {/* ── CTA BUTTON ── */}
          <TouchableOpacity
            style={[s.addBtn, { backgroundColor: theme.accent }]}
            onPress={() => setModalVisible(true)}
          >
            <Banknote size={18} color={theme.headerBg} />
            <Text style={[s.addBtnText, { color: theme.headerBg }]}>
              Record New Payment
            </Text>
          </TouchableOpacity>

          {/* ── PENDING MEMBERS LIST ── */}
          <View style={s.sectionRow}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Clock size={14} color={theme.warning} />
              <Text style={[s.sectionTitle, { color: theme.primary }]}>
                Pending Members
              </Text>
            </View>
            {pendingFetching && !pendingLoading && (
              <ActivityIndicator size="small" color={theme.accent} />
            )}
          </View>

          {/* Error */}
          {pendingError && (
            <View
              style={[
                s.errorBox,
                { backgroundColor: theme.error + "15", borderColor: theme.error + "30" },
              ]}
            >
              <AlertCircle size={16} color={theme.error} />
              <Text style={[s.errorText, { color: theme.error }]}>
                Failed to load members.
              </Text>
              <TouchableOpacity onPress={() => refetchPending()}>
                <Text style={[s.retryText, { color: theme.accent }]}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Loading */}
          {pendingLoading && (
            <ActivityIndicator
              color={theme.accent}
              style={{ marginVertical: 20 }}
            />
          )}

          {/* Empty */}
          {!pendingLoading && !pendingError && allPending.length === 0 && (
            <View
              style={[
                s.emptyBox,
                { backgroundColor: theme.success + "12", borderColor: theme.success + "30" },
              ]}
            >
              <CheckCircle2 size={32} color={theme.success} />
              <Text style={[s.emptyTitle, { color: theme.success }]}>
                All Clear!
              </Text>
              <Text style={[s.emptySub, { color: theme.secondary }]}>
                All members have paid for this month.
              </Text>
            </View>
          )}

          {/* Pending list */}
          {allPending.map((member, index) => (
            <View
              key={member.id}
              style={[
                s.memberCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  s.avatar,
                  { backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] },
                ]}
              >
                <Text style={s.avatarText}>{getInitials(member.fullname)}</Text>
              </View>

              <View style={s.memberInfo}>
                <Text style={[s.memberName, { color: theme.primary }]}>
                  {member.fullname}
                </Text>
                <Text style={[s.memberPhone, { color: theme.secondary }]}>
                  {member.phone}
                </Text>
                {member.userType ? (
                  <View style={[s.typeChip, { backgroundColor: theme.accent + "20" }]}>
                    <Text style={[s.typeText, { color: theme.accentDark }]}>
                      {member.userType}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={[s.pendingChip, { backgroundColor: theme.warning + "18" }]}>
                <Clock size={11} color={theme.warning} />
                <Text style={[s.pendingText, { color: theme.warning }]}>Pending</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* ── MODAL ── */}
      <AddPaymentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        theme={theme}
        pendingMembers={allPending}
        isPendingLoading={pendingLoading}
        onConfirm={handleConfirm}
        isDonating={donating}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const makeStyles = (theme: any) =>
  StyleSheet.create({
    safe: { flex: 1 },

    // ── header
    header: {
      paddingTop: 50,
      paddingHorizontal: 18,
      paddingBottom: 22,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    navRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    backBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
    backText: { fontSize: 13, fontWeight: "600" },
    refreshBtn: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
    title: { fontSize: 22, fontWeight: "800" },
    sub: { fontSize: 12, marginBottom: 16 },

    // ── hero card
    heroCard: {
      borderRadius: 18,
      borderWidth: 1,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    heroLeft: { flex: 1 },
    heroLabel: { fontSize: 11, fontWeight: "600", marginBottom: 4 },
    heroAmount: { fontSize: 32, fontWeight: "900", letterSpacing: -1 },
    progressTrack: {
      height: 5,
      borderRadius: 3,
      marginTop: 10,
      marginBottom: 4,
      overflow: "hidden",
    },
    progressFill: { height: 5, borderRadius: 3 },
    progressLabel: { fontSize: 10, fontWeight: "600" },
    heroRight: { gap: 6 },
    heroStat: {
      alignItems: "center",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      minWidth: 58,
      gap: 2,
    },
    heroStatVal: { fontSize: 15, fontWeight: "900" },
    heroStatLbl: { fontSize: 9, fontWeight: "600" },

    // ── body
    body: { paddingHorizontal: 14, paddingTop: 18 },

    // ── breakdown
    sectionTitle: { fontSize: 14, fontWeight: "800", marginBottom: 10 },
    sectionRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    breakdownGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 18,
    },
    breakdownCard: {
      width: "47.5%",
      borderRadius: 14,
      borderWidth: 1,
      padding: 14,
      alignItems: "flex-start",
      gap: 6,
    },
    breakdownIconBox: {
      padding: 8,
      borderRadius: 10,
      marginBottom: 2,
    },
    breakdownAmount: { fontSize: 18, fontWeight: "900" },
    breakdownLabel: { fontSize: 11, fontWeight: "600" },

    // ── CTA
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 15,
      borderRadius: 14,
      marginBottom: 22,
      elevation: 4,
    },
    addBtnText: { fontSize: 14, fontWeight: "800" },

    // ── error / empty
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 10,
    },
    errorText: { flex: 1, fontSize: 12, fontWeight: "600" },
    retryText: { fontSize: 12, fontWeight: "700" },
    emptyBox: {
      alignItems: "center",
      padding: 28,
      borderRadius: 16,
      borderWidth: 1,
      gap: 8,
      marginBottom: 10,
    },
    emptyTitle: { fontSize: 16, fontWeight: "800" },
    emptySub: { fontSize: 12, textAlign: "center" },

    // ── member card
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
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    avatarText: { fontSize: 13, fontWeight: "800", color: "#1A1A1A" },
    memberInfo: { flex: 1 },
    memberName: { fontSize: 13, fontWeight: "700" },
    memberPhone: { fontSize: 11, marginTop: 2 },
    typeChip: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      alignSelf: "flex-start",
      marginTop: 4,
    },
    typeText: { fontSize: 10, fontWeight: "700" },
    pendingChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
    },
    pendingText: { fontSize: 10, fontWeight: "700" },
  });