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
import { useTheme } from "../../src/context/ThemeContext";
import {
  ArrowLeft,
  ScrollText,
  Share2,
  Leaf,
  Sparkles,
  CalendarDays,
  CheckCircle2,
  Clock3,
} from "lucide-react-native";

interface HistoryEntry {
  id: string;
  month: string;
  type: string;
  amount: number;
  status: "Paid" | "Pending";
  date: string;
}

const ALL_HISTORY: HistoryEntry[] = [
  {
    id: "1",
    month: "February 2025",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Feb 10 2025",
  },
  {
    id: "2",
    month: "January 2025",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Jan 8 2025",
  },
  {
    id: "3",
    month: "December 2024",
    type: "Sadaqah",
    amount: 800,
    status: "Paid",
    date: "Dec 12 2024",
  },
  {
    id: "4",
    month: "November 2024",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Nov 5 2024",
  },
  {
    id: "5",
    month: "October 2024",
    type: "Zakat",
    amount: 0,
    status: "Pending",
    date: "---",
  },
  {
    id: "6",
    month: "September 2024",
    type: "Sadaqah",
    amount: 800,
    status: "Paid",
    date: "Sep 3 2024",
  },
  {
    id: "7",
    month: "August 2024",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Aug 7 2024",
  },
  {
    id: "8",
    month: "July 2024",
    type: "Zakat",
    amount: 1200,
    status: "Paid",
    date: "Jul 11 2024",
  },
];

type FilterOption = "All" | "Paid" | "Pending" | "Zakat" | "Sadaqah";

export default function HistoryScreen() {
  const { theme } = useTheme();
  const [filter, setFilter] = useState<FilterOption>("All");

  const filtered = ALL_HISTORY.filter((h) => {
    if (filter === "All") return true;
    if (filter === "Paid") return h.status === "Paid";
    if (filter === "Pending") return h.status === "Pending";
    if (filter === "Zakat") return h.type === "Zakat";
    if (filter === "Sadaqah") return h.type === "Sadaqah";
    return true;
  });

  const totalPaid = ALL_HISTORY.filter((h) => h.status === "Paid").reduce(
    (s, h) => s + h.amount,
    0,
  );
  const zakatTotal = ALL_HISTORY.filter(
    (h) => h.status === "Paid" && h.type === "Zakat",
  ).reduce((s, h) => s + h.amount, 0);
  const sadaqahTotal = ALL_HISTORY.filter(
    (h) => h.status === "Paid" && h.type === "Sadaqah",
  ).reduce((s, h) => s + h.amount, 0);
  const paidCount = ALL_HISTORY.filter((h) => h.status === "Paid").length;

  const handleShare = async () => {
    const lines = [
      "ZAKATTRACK - MERI PAYMENT HISTORY",
      "Name: Abdul Rahman",
      "=".repeat(30),
      "",
      ...ALL_HISTORY.map(
        (h, i) =>
          `${i + 1}. ${h.month}\n   ${h.type} | ${h.status === "Paid" ? "Rs " + h.amount : "---"} | ${h.date}`,
      ),
      "",
      "=".repeat(30),
      `Total Paid   : Rs ${totalPaid}`,
      `Zakat        : Rs ${zakatTotal}`,
      `Sadaqah      : Rs ${sadaqahTotal}`,
      `Months Paid  : ${paidCount}/${ALL_HISTORY.length}`,
      "",
      "Alhamdulillah! 🤲",
    ];
    await Share.share({
      message: lines.join("\n"),
      title: "Meri Payment History",
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <ArrowLeft size={16} color={theme.secondary} />
              <Text style={[styles.backText, { color: theme.secondary }]}>
                Back
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.headerTop}>
            <View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <ScrollText size={18} color={theme.accent} />
                <Text style={[styles.headerTitle, { color: theme.accent }]}>
                  Payment History
                </Text>
              </View>
              <Text style={[styles.headerSub, { color: theme.secondary }]}>
                Teri saari payments ka record
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.shareBtn,
                { backgroundColor: theme.accent + "22" },
              ]}
              onPress={handleShare}
            >
              <Share2 size={18} color={theme.accent} />
            </TouchableOpacity>
          </View>
          <View
            style={[styles.statsRow, { backgroundColor: theme.accent + "12" }]}
          >
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.warning }]}>
                ₹{totalPaid.toLocaleString()}
              </Text>
              <Text style={[styles.statLbl, { color: theme.secondary }]}>
                Total Diya
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.success }]}>
                {paidCount}/{ALL_HISTORY.length}
              </Text>
              <Text style={[styles.statLbl, { color: theme.secondary }]}>
                Months Paid
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.accent }]}>
                {Math.round((paidCount / ALL_HISTORY.length) * 100)}%
              </Text>
              <Text style={[styles.statLbl, { color: theme.secondary }]}>
                On Time
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* TYPE PILLS */}
          <View style={styles.typePills}>
            {[
              {
                icon: Leaf,
                val: `₹${zakatTotal.toLocaleString()}`,
                lbl: "Zakat",
              },
              {
                icon: Sparkles,
                val: `₹${sadaqahTotal.toLocaleString()}`,
                lbl: "Sadaqah",
              },
              {
                icon: CalendarDays,
                val: String(ALL_HISTORY.length),
                lbl: "Total Months",
              },
            ].map((p) => (
              <View
                key={p.lbl}
                style={[
                  styles.typePill,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <p.icon size={18} color={theme.secondary} />
                <Text style={[styles.typePillVal, { color: theme.primary }]}>
                  {p.val}
                </Text>
                <Text style={[styles.typePillLbl, { color: theme.secondary }]}>
                  {p.lbl}
                </Text>
              </View>
            ))}
          </View>

          {/* FILTER TABS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 12 }}
          >
            {(
              ["All", "Paid", "Pending", "Zakat", "Sadaqah"] as FilterOption[]
            ).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.filterTab,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  filter === tab && {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                  },
                ]}
                onPress={() => setFilter(tab)}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                >
                  {tab === "Paid" && (
                    <CheckCircle2
                      size={12}
                      color={filter === tab ? theme.headerBg : theme.secondary}
                    />
                  )}
                  {tab === "Pending" && (
                    <Clock3
                      size={12}
                      color={filter === tab ? theme.headerBg : theme.secondary}
                    />
                  )}
                  {tab === "Zakat" && (
                    <Leaf
                      size={12}
                      color={filter === tab ? theme.headerBg : theme.secondary}
                    />
                  )}
                  {tab === "Sadaqah" && (
                    <Sparkles
                      size={12}
                      color={filter === tab ? theme.headerBg : theme.secondary}
                    />
                  )}
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color:
                          filter === tab ? theme.headerBg : theme.secondary,
                      },
                    ]}
                  >
                    {tab}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.listCount, { color: theme.secondary }]}>
            {filtered.length} records
          </Text>

          {filtered.map((h) => (
            <View
              key={h.id}
              style={[
                styles.historyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: theme.accent }]}>
                {h.status === "Paid" ? (
                  <CheckCircle2 size={16} color={theme.headerBg} />
                ) : (
                  <Clock3 size={16} color={theme.headerBg} />
                )}
              </View>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyMonth, { color: theme.primary }]}>
                  {h.month}
                </Text>
                <View style={styles.historyMeta}>
                  <View
                    style={[
                      styles.typeTag,
                      { backgroundColor: theme.accent + "20" },
                    ]}
                  >
                    <Text
                      style={[styles.typeTagText, { color: theme.accentDark }]}
                    >
                      {h.type}
                    </Text>
                  </View>
                  <Text
                    style={[styles.historyDate, { color: theme.secondary }]}
                  >
                    📅 {h.date}
                  </Text>
                </View>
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
                    styles.statusChip,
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
                      styles.statusText,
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

          {filtered.length === 0 && (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={[styles.emptyText, { color: theme.secondary }]}>
                Koi record nahi mila
              </Text>
            </View>
          )}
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
  },
  backText: { fontSize: 13, fontWeight: "600" },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: "800", marginBottom: 3 },
  headerSub: { fontSize: 12 },
  shareBtn: {
    borderRadius: 12,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },
  statBox: { flex: 1, alignItems: "center" },
  statVal: { fontSize: 16, fontWeight: "900" },
  statLbl: { fontSize: 9, marginTop: 3 },
  statDivider: { width: 1, height: 30 },
  body: { padding: 14 },
  typePills: { flexDirection: "row", gap: 8, marginBottom: 14 },
  typePill: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
  },
  typePillVal: { fontSize: 13, fontWeight: "900" },
  typePillLbl: { fontSize: 9, fontWeight: "600", marginTop: 1 },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterText: { fontSize: 11, fontWeight: "700" },
  listCount: { fontSize: 11, fontWeight: "600", marginBottom: 10 },
  historyCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    elevation: 2,
    gap: 12,
    borderWidth: 1,
  },
  dot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  historyInfo: { flex: 1 },
  historyMonth: { fontSize: 13, fontWeight: "700", marginBottom: 5 },
  historyMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  typeTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeTagText: { fontSize: 10, fontWeight: "700" },
  historyDate: { fontSize: 10 },
  historyRight: { alignItems: "flex-end", gap: 5 },
  historyAmt: { fontSize: 14, fontWeight: "900" },
  statusChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 9, fontWeight: "700" },
  emptyBox: { alignItems: "center", paddingTop: 40 },
  emptyIcon: { fontSize: 36, marginBottom: 10 },
  emptyText: { fontSize: 13, fontWeight: "600" },
});
