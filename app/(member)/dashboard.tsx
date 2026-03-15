import { router } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share,
} from "react-native";
import {
  Phone,
  User,
  Calendar,
  CalendarDays,
  Wallet,
  Star,
  CreditCard,
  ScrollText,
  Share2,
} from "lucide-react-native";
import { useTheme } from "../../src/context/ThemeContext";

interface Member {
  name: string;
  phone: string;
  type: string;
  joined: string;
}

interface HistoryEntry {
  month: string;
  type: string;
  amount: number;
  status: "Paid" | "Pending";
  date: string;
}

const MEMBER: Member = {
  name: "Abdul Rahman",
  phone: "+91 98765 43210",
  type: "Zakat",
  joined: "January 2024",
};

const HISTORY: HistoryEntry[] = [
  {
    month: "February 2025",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Feb 10",
  },
  {
    month: "January 2025",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Jan 8",
  },
  {
    month: "December 2024",
    type: "Sadaqah",
    amount: 800,
    status: "Paid",
    date: "Dec 12",
  },
  {
    month: "November 2024",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Nov 5",
  },
  {
    month: "October 2024",
    type: "Zakat",
    amount: 0,
    status: "Pending",
    date: "---",
  },
];

export default function MemberDashboard() {
  const [currentMonth] = useState<string>("February 2025");
  const { theme } = useTheme();

  const thisMonth = HISTORY[0];
  const totalPaid = HISTORY.filter((h) => h.status === "Paid").reduce(
    (s, h) => s + h.amount,
    0,
  );
  const monthsPaid = HISTORY.filter((h) => h.status === "Paid").length;

  const handleShare = async () => {
    await Share.share({
      message: `Nusratul Ummat - Meri Payment History\nName: ${MEMBER.name}\nTotal Paid: Rs ${totalPaid}\nMonths Paid: ${monthsPaid}\nAlhamdulillah! `,
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <View
            style={[
              styles.glowCircle,
              { backgroundColor: theme.accent + "15" },
            ]}
          />
          <View style={styles.headerTop}>
            <View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <User size={14} color={theme.secondary} />
                <Text style={[styles.greetText, { color: theme.secondary }]}>
                  Wa Alaikum Assalam
                </Text>
              </View>
              <Text style={[styles.memberName, { color: theme.accent }]}>
                {MEMBER.name}
              </Text>
            </View>
            <View
              style={[
                styles.memberBadge,
                { backgroundColor: theme.accent + "18" },
              ]}
            >
              <Text style={[styles.memberBadgeText, { color: theme.accent }]}>
                MEMBER
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.statusCard,
              { backgroundColor: theme.accent + "12" },
            ]}
          >
            <View>
              <Text style={[styles.statusLabel, { color: theme.accent }]}>
                {currentMonth} Status
              </Text>
              <Text style={[styles.statusSub, { color: theme.secondary }]}>
                {thisMonth.type} · {thisMonth.date}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              {thisMonth.status === "Paid" ? (
                <CreditCard size={12} color={theme.success} />
              ) : (
                <CalendarDays size={12} color={theme.warning} />
              )}
              <Text
                style={[
                  styles.statusChipText,
                  {
                    color:
                      thisMonth.status === "Paid"
                        ? theme.success
                        : theme.warning,
                  },
                ]}
              >
                {thisMonth.status.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* STATS */}
          <View style={styles.statsRow}>
            {[
              {
                icon: CalendarDays,
                val: String(monthsPaid),
                lbl: "Months Paid",
              },
              {
                icon: Wallet,
                val: `₹${totalPaid.toLocaleString()}`,
                lbl: "Total Given",
              },
              {
                icon: Star,
                val: `${Math.round((monthsPaid / HISTORY.length) * 100)}%`,
                lbl: "On Time",
              },
            ].map((s) => (
              <View
                key={s.lbl}
                style={[
                  styles.statCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <s.icon size={20} color={theme.accent} />
                <Text style={[styles.statVal, { color: theme.primary }]}>
                  {s.val}
                </Text>
                <Text style={[styles.statLbl, { color: theme.secondary }]}>
                  {s.lbl}
                </Text>
              </View>
            ))}
          </View>

          {/* PAY NOW / PAID BANNER */}
          {thisMonth.status === "Pending" && (
            <TouchableOpacity
              style={[styles.payNowBtn, { backgroundColor: theme.accent }]}
              onPress={() => router.push("/(member)/payment")}
            >
              <CreditCard size={18} color={theme.headerBg} />
              <Text style={[styles.payNowText, { color: theme.headerBg }]}>
                {currentMonth} Payment Now
              </Text>
            </TouchableOpacity>
          )}
          {thisMonth.status === "Paid" && (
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
                This month's payment is completed! Jazak Allah Khair
              </Text>
            </View>
          )}

          {/* MEMBER INFO */}
          <View
            style={[
              styles.infoCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.infoTitle, { color: theme.primary }]}>
              Meri Profile
            </Text>
            {[
              { label: "Phone", val: MEMBER.phone, icon: Phone },
              { label: "Type", val: MEMBER.type, icon: User },
              { label: "Joined", val: MEMBER.joined, icon: Calendar },
            ].map((item) => (
              <View
                key={item.label}
                style={[styles.infoRow, { borderBottomColor: theme.border }]}
              >
                <View style={styles.infoRowLeft}>
                  <item.icon size={16} color={theme.accent} />
                  <Text style={[styles.infoLabel, { color: theme.secondary }]}>
                    {item.label}
                  </Text>
                </View>
                <Text style={[styles.infoVal, { color: theme.primary }]}>
                  {item.val}
                </Text>
              </View>
            ))}
          </View>

          {/* PAYMENT HISTORY */}
          <View style={styles.historyHead}>
            <View style={styles.historyHeadLeft}>
              <ScrollText size={18} color={theme.accent} />
              <Text style={[styles.historyTitle, { color: theme.primary }]}>
                Payment History
              </Text>
            </View>
            <TouchableOpacity onPress={handleShare} style={styles.shareRow}>
              <Share2 size={16} color={theme.accent} />
              <Text style={[styles.shareText, { color: theme.accent }]}>
                Share
              </Text>
            </TouchableOpacity>
          </View>

          {HISTORY.map((h, i) => (
            <View
              key={i}
              style={[
                styles.historyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.historyDot,
                  { backgroundColor: theme.accent + "30" },
                ]}
              >
                {h.status === "Paid" ? (
                  <CreditCard size={14} color={theme.accent} />
                ) : (
                  <CalendarDays size={14} color={theme.warning} />
                )}
              </View>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyMonth, { color: theme.primary }]}>
                  {h.month}
                </Text>
                <Text style={[styles.historySub, { color: theme.secondary }]}>
                  {h.type} · {h.date}
                </Text>
              </View>
              <View style={styles.historyRight}>
                <Text
                  style={[
                    styles.historyAmt,
                    {
                      color:
                        h.status === "Paid" ? theme.primary : theme.warning,
                    },
                  ]}
                >
                  {h.status === "Paid"
                    ? `₹${h.amount.toLocaleString()}`
                    : "---"}
                </Text>
                <View
                  style={[
                    styles.historyChip,
                    {
                      backgroundColor:
                        h.status === "Paid"
                          ? theme.success + "20"
                          : theme.warning + "20",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.historyChipText,
                      {
                        color:
                          h.status === "Paid" ? theme.success : theme.warning,
                      },
                    ]}
                  >
                    {h.status}
                  </Text>
                </View>
              </View>
            </View>
          ))}

          {/* DUA */}
          <View style={[styles.duaBox, { backgroundColor: theme.headerBg }]}>
            <Text style={[styles.duaArabic, { color: theme.accent }]}>
              اللَّهُمَّ تَقَبَّل
            </Text>
            <Text style={[styles.duaText, { color: theme.secondary }]}>
              "Allah hamari charity qabool kare{"\n"}aur gareebon ki madad kare.
              Ameen !"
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
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  glowCircle: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  greetText: { fontSize: 12, marginBottom: 3 },
  memberName: { fontSize: 22, fontWeight: "800" },
  memberBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  memberBadgeText: { fontSize: 10, fontWeight: "700" },
  statusCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
  },
  statusLabel: { fontSize: 13, fontWeight: "700" },
  statusSub: { fontSize: 11, marginTop: 3 },
  statusChipText: { fontSize: 12, fontWeight: "800" },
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
  statVal: { fontSize: 14, fontWeight: "900" },
  statLbl: { fontSize: 9, fontWeight: "600", textAlign: "center" },
  payNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 14,
    elevation: 4,
  },
  payNowText: { fontSize: 15, fontWeight: "800" },
  paidBanner: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
  },
  paidBannerText: { fontSize: 13, fontWeight: "700", textAlign: "center" },
  infoCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    borderWidth: 1,
  },
  infoTitle: { fontSize: 14, fontWeight: "800", marginBottom: 12 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
  },
  infoRowLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoLabel: { fontSize: 12, fontWeight: "600" },
  infoVal: { fontSize: 12, fontWeight: "700" },
  historyHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  historyHeadLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  historyTitle: { fontSize: 15, fontWeight: "800" },
  shareRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  shareText: { fontSize: 13, fontWeight: "700" },
  historyCard: {
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    elevation: 2,
    gap: 12,
    borderWidth: 1,
  },
  historyDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  historyInfo: { flex: 1 },
  historyMonth: { fontSize: 13, fontWeight: "700" },
  historySub: { fontSize: 10, marginTop: 2 },
  historyRight: { alignItems: "flex-end", gap: 5 },
  historyAmt: { fontSize: 14, fontWeight: "900" },
  historyChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  historyChipText: { fontSize: 9, fontWeight: "700" },
  duaBox: { borderRadius: 18, padding: 20, alignItems: "center", marginTop: 8 },
  duaArabic: { fontSize: 22, marginBottom: 8, fontWeight: "700" },
  duaText: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 20,
    fontStyle: "italic",
  },
});
