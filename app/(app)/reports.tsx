// app/(tabs)/reports.tsx

import { router } from "expo-router";
import { useState, useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, SafeAreaView, Share,
  ActivityIndicator, Dimensions, Platform, Alert, Animated,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";
import { useMonthlySummary } from "@/src/hooks/vendorHooks";
import { useAuthStore } from "@/src/store/authStore";
import { CategoryTotals, MonthlyMember } from "@/src/types/vendorTypes";
import { downloadReportPDF } from "@/src/components/reports/generatereportpdf";
import {
  ArrowLeft, BarChart3, Share2, ChevronLeft, ChevronRight,
  Leaf, Sparkles, Heart, Star, Users, Clock, CheckCircle2,
  TrendingUp, Wallet, FileDown, AlertCircle, RefreshCw,
} from "lucide-react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_FULL  = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function prevMonth(m: number, y: number) {
  return m === 1 ? { month: 12, year: y - 1 } : { month: m - 1, year: y };
}
function nextMonth(m: number, y: number) {
  return m === 12 ? { month: 1, year: y + 1 } : { month: m + 1, year: y };
}
function isCurrentOrFuture(m: number, y: number) {
  const now = new Date();
  return y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth() + 1);
}

const CAT_ICONS: Record<string, any>    = { ZAKAAT: Leaf, SADAQAH: Sparkles, LILLAH: Heart, GENERAL: Star };
const CAT_LABELS: Record<string, string> = { ZAKAAT: "Zakat", SADAQAH: "Sadaqah", LILLAH: "Lillah", GENERAL: "General" };

const DUMMY_YEARLY = [
  { month: "Oct", collected: 7200, distributed: 6100 },
  { month: "Nov", collected: 8800, distributed: 7400 },
  { month: "Dec", collected: 11200, distributed: 9800 },
  { month: "Jan", collected: 9400, distributed: 8200 },
  { month: "Feb", collected: 10600, distributed: 9100 },
  { month: "Mar", collected: 0, distributed: 0 },
];

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATED PROGRESS BAR — simple RN Animated
// ─────────────────────────────────────────────────────────────────────────────
function AnimatedBar({ pct, color, height = 8 }: { pct: number; color: string; height?: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: pct,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [pct]);

  const width = anim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  return (
    <View style={{ height, borderRadius: height / 2, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.08)" }}>
      <Animated.View style={{ width, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAT BOX
// ─────────────────────────────────────────────────────────────────────────────
function StatBox({ val, lbl, color, bg }: { val: string; lbl: string; color: string; bg: string }) {
  return (
    <View style={[styles.statBox, { backgroundColor: bg }]}>
      <Text style={[styles.statVal, { color }]}>{val}</Text>
      <Text style={[styles.statLbl, { color: color + "99" }]}>{lbl}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORY CARD
// ─────────────────────────────────────────────────────────────────────────────
function CategoryCard({ label, amount, Icon, theme, total }: {
  label: string; amount: number; Icon: any; theme: any; total: number;
}) {
  const pct = total > 0 ? (amount / total) * 100 : 0;

  return (
    <View style={[styles.catCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <View style={[styles.catIconWrap, { backgroundColor: theme.accent + "18" }]}>
          <Icon size={14} color={theme.accent} strokeWidth={2.2} />
        </View>
        <Text style={[styles.catPct, { color: theme.secondary }]}>{pct > 0 ? `${pct.toFixed(0)}%` : "—"}</Text>
      </View>
      <Text style={[styles.catLbl, { color: theme.secondary }]}>{label}</Text>
      <Text style={[styles.catAmt, { color: theme.accent }]}>₹{amount.toLocaleString()}</Text>
      <View style={{ marginTop: 10 }}>
        <AnimatedBar pct={pct} color={theme.accent} height={4} />
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROGRESS CARD
// ─────────────────────────────────────────────────────────────────────────────
function ProgressCard({ paid, pending, theme }: { paid: number; pending: number; theme: any }) {
  const total = paid + pending;
  const pct   = total > 0 ? Math.round((paid / total) * 100) : 0;

  return (
    <View style={[styles.progressCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.progressHeader}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <TrendingUp size={14} color={theme.primary} strokeWidth={2} />
          <Text style={[styles.progressLabel, { color: theme.primary }]}>Collection Progress</Text>
        </View>
        <Text style={[styles.progressPct, { color: theme.accent }]}>{pct}%</Text>
      </View>
      <AnimatedBar pct={pct} color={theme.accent} height={8} />
      <View style={[styles.progressFooter, { marginTop: 8 }]}>
        <Text style={[styles.progressSub, { color: theme.secondary }]}>{paid} paid</Text>
        <Text style={[styles.progressSub, { color: theme.secondary }]}>{pending} pending</Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// YEARLY CHART
// ─────────────────────────────────────────────────────────────────────────────
function YearlyChart({ theme, currentMonth }: { theme: any; currentMonth: string }) {
  const maxVal = Math.max(...DUMMY_YEARLY.map(d => d.collected), 1);

  return (
    <View style={[styles.chartCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 }}>
        <BarChart3 size={14} color={theme.primary} strokeWidth={2} />
        <Text style={[styles.chartTitle, { color: theme.primary }]}>6-Month Overview</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 14, marginBottom: 14 }}>
        {[
          { color: theme.accent,        label: "Collected" },
          { color: theme.accent + "55", label: "Distributed" },
        ].map(l => (
          <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View style={[styles.legendDot, { backgroundColor: l.color }]} />
            <Text style={[styles.legendText, { color: theme.secondary }]}>{l.label}</Text>
          </View>
        ))}
      </View>

      {DUMMY_YEARLY.map((y) => {
        const isActive = y.month === currentMonth;
        const collPct  = (y.collected   / maxVal) * 100;
        const distPct  = (y.distributed / maxVal) * 100;

        return (
          <View
            key={y.month}
            style={[
              styles.yearlyRow,
              { borderBottomColor: theme.border },
              isActive && { backgroundColor: theme.accent + "0A", borderRadius: 8 },
            ]}
          >
            <Text style={[styles.yearlyMonth, { color: isActive ? theme.accent : theme.secondary, fontWeight: isActive ? "800" : "600" }]}>
              {y.month}
            </Text>
            <View style={{ flex: 1, gap: 4 }}>
              <AnimatedBar pct={collPct} color={theme.accent}        height={6} />
              <AnimatedBar pct={distPct} color={theme.accent + "55"} height={6} />
            </View>
            <Text style={[styles.yearlyAmt, { color: isActive ? theme.accent : theme.primary }]}>
              {y.collected > 0 ? `₹${(y.collected / 1000).toFixed(1)}k` : "—"}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MEMBER ROW
// ─────────────────────────────────────────────────────────────────────────────
function MemberRow({ member, theme, isLast }: { member: MonthlyMember; theme: any; isLast: boolean }) {
  const isPaid  = member.status === "PAID";
  const CatIcon = member.donationType ? CAT_ICONS[member.donationType] : Star;

  return (
    <View style={[styles.memberRow, !isLast && { borderBottomWidth: 0.5, borderBottomColor: theme.border }]}>
      <View style={[styles.avatar, { backgroundColor: theme.accent + "20" }]}>
        <Text style={[styles.avatarText, { color: theme.accent }]}>{member.fullname.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: theme.primary }]} numberOfLines={1}>{member.fullname}</Text>
        <View style={styles.memberTypePill}>
          <CatIcon size={9} color={theme.secondary} strokeWidth={2.5} />
          <Text style={[styles.memberType, { color: theme.secondary }]}>
            {member.donationType ? CAT_LABELS[member.donationType] : "—"}
          </Text>
        </View>
      </View>
      <Text style={[styles.memberAmt, { color: isPaid ? theme.primary : theme.warning }]}>
        {isPaid ? `₹${member.amount.toLocaleString()}` : "—"}
      </Text>
      <View style={[styles.statusChip, { backgroundColor: isPaid ? theme.success + "22" : theme.warning + "22" }]}>
        {isPaid
          ? <CheckCircle2 size={10} color={theme.success} strokeWidth={2.5} />
          : <Clock        size={10} color={theme.warning} strokeWidth={2.5} />
        }
        <Text style={[styles.statusText, { color: isPaid ? theme.success : theme.warning }]}>
          {isPaid ? "Paid" : "Pending"}
        </Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MEMBERS TABLE
// ─────────────────────────────────────────────────────────────────────────────
function MembersTable({ members, theme }: { members: MonthlyMember[]; theme: any }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? members : members.slice(0, 6);

  return (
    <View style={[styles.tableCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.tableHead, { backgroundColor: theme.accent + "12", borderBottomColor: theme.border }]}>
        <View style={{ width: 32 }} />
        <Text style={[styles.th, { color: theme.secondary, flex: 1 }]}>MEMBER</Text>
        <Text style={[styles.th, { color: theme.secondary, width: 70, textAlign: "right" }]}>AMOUNT</Text>
        <Text style={[styles.th, { color: theme.secondary, width: 68, textAlign: "right" }]}>STATUS</Text>
      </View>

      {members.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Users size={28} color={theme.border} strokeWidth={1.5} />
          <Text style={[styles.emptyText, { color: theme.secondary }]}>No members this month</Text>
        </View>
      ) : (
        <>
          {visible.map((m, i) => (
            <MemberRow key={m.id} member={m} theme={theme} isLast={i === visible.length - 1} />
          ))}
          {members.length > 6 && (
            <TouchableOpacity
              style={[styles.showMoreBtn, { borderTopColor: theme.border }]}
              onPress={() => setShowAll(v => !v)}
            >
              <Text style={[styles.showMoreText, { color: theme.accent }]}>
                {showAll ? "Show less" : `Show ${members.length - 6} more`}
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INSIGHT STRIP
// ─────────────────────────────────────────────────────────────────────────────
function InsightStrip({ total, paid, pending, theme }: { total: number; paid: number; pending: number; theme: any }) {
  return (
    <View style={[styles.insightCard, { backgroundColor: theme.accent + "10", borderColor: theme.accent + "30" }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 10 }}>
        <Wallet size={14} color={theme.accent} strokeWidth={2.2} />
        <Text style={[styles.insightTitle, { color: theme.accent }]}>Monthly Snapshot</Text>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <View style={styles.insightItem}>
          <Text style={[styles.insightVal, { color: theme.primary }]}>₹{total.toLocaleString()}</Text>
          <Text style={[styles.insightLbl, { color: theme.secondary }]}>Collected</Text>
        </View>
        <View style={[styles.insightDivider, { backgroundColor: theme.border }]} />
        <View style={styles.insightItem}>
          <Text style={[styles.insightVal, { color: theme.success }]}>{paid}</Text>
          <Text style={[styles.insightLbl, { color: theme.secondary }]}>Paid</Text>
        </View>
        <View style={[styles.insightDivider, { backgroundColor: theme.border }]} />
        <View style={styles.insightItem}>
          <Text style={[styles.insightVal, { color: theme.warning }]}>{pending}</Text>
          <Text style={[styles.insightLbl, { color: theme.secondary }]}>Pending</Text>
        </View>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN SCREEN
// ─────────────────────────────────────────────────────────────────────────────
export default function ReportsScreen() {
  const { theme } = useTheme();
  const vendor    = useAuthStore(s => s.vendor!);
  const user      = useAuthStore(s => s.user!);

  const now = new Date();
  const [month,      setMonth]      = useState(now.getMonth() + 1);
  const [year,       setYear]       = useState(now.getFullYear());
  const [pdfLoading, setPdfLoading] = useState(false);

  const { data, isLoading, isError, refetch } = useMonthlySummary(vendor?.id, month, year);

  const canGoNext = !isCurrentOrFuture(month, year);
  const goBack    = () => { const p = prevMonth(month, year); setMonth(p.month); setYear(p.year); };
  const goForward = () => { if (canGoNext) { const n = nextMonth(month, year); setMonth(n.month); setYear(n.year); } };

  const handleShare = async () => {
    if (!data) return;
    const lines = [
      `${vendor?.organizationName ?? "—"} — MONTHLY REPORT`,
      `${MONTH_FULL[month - 1]} ${year}`,
      "═".repeat(34),
      `Total Collected  : ₹${data.totalAmount.toLocaleString()}`,
      `Members Paid     : ${data.paidMembers}`,
      `Members Pending  : ${data.pendingMembers}`,
      "",
      "── Category Breakdown ──",
      ...Object.entries(data.categoryTotals).map(([k, v]) =>
        `  ${(CAT_LABELS[k] || k).padEnd(12)}: ₹${(v as number).toLocaleString()}`
      ),
      "",
      "── Member Details ──",
      ...data.members.map((m, i) =>
        `${(i + 1).toString().padStart(2)}. ${m.fullname}\n    ${m.donationType ? CAT_LABELS[m.donationType] : "—"} | ${m.status === "PAID" ? "₹" + m.amount.toLocaleString() : "Pending"}`
      ),
      "═".repeat(34),
      `Alhamdulillah! 🤲`,
    ];
    await Share.share({ message: lines.join("\n"), title: `Report — ${MONTH_NAMES[month - 1]} ${year}` });
  };

  const handleDownloadPDF = async () => {
    if (!data || !vendor || !user) return;
    try {
      setPdfLoading(true);
      await downloadReportPDF(data, month, year, vendor, user);
    } catch (err) {
      Alert.alert("Error", "Could not generate PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerWrap}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.loadingText, { color: theme.secondary }]}>Loading report...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (isError || !data) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerWrap}>
          <AlertCircle size={36} color={theme.warning} strokeWidth={1.5} />
          <Text style={[styles.errorText, { color: theme.primary }]}>Could not load report</Text>
          <TouchableOpacity style={[styles.retryBtn, { backgroundColor: theme.accent }]} onPress={() => refetch()}>
            <RefreshCw size={14} color={theme.headerBg} strokeWidth={2.5} />
            <Text style={[styles.retryText, { color: theme.headerBg }]}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cats     = Object.entries(data.categoryTotals) as [keyof CategoryTotals, number][];
  const catTotal = Object.values(data.categoryTotals).reduce((s, v) => s + (v as number), 0);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── HEADER ─────────────────────────────────────────────────────────── */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>

          {/* Back + buttons */}
          <View style={styles.headerTopRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <ArrowLeft size={16} color={theme.secondary} strokeWidth={2.5} />
              <Text style={[styles.backText, { color: theme.secondary }]}>Back</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: theme.accent + "1A", borderColor: theme.accent + "35" }]}
                onPress={handleShare}
              >
                <Share2 size={13} strokeWidth={2.5} color={theme.accent} />
                <Text style={[styles.actionBtnText, { color: theme.accent }]}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: theme.accent, borderColor: theme.accent }]}
                onPress={handleDownloadPDF}
                disabled={pdfLoading}
              >
                {pdfLoading
                  ? <ActivityIndicator size={13} color={theme.headerBg} />
                  : <FileDown size={13} strokeWidth={2.5} color={theme.headerBg} />
                }
                <Text style={[styles.actionBtnText, { color: theme.headerBg }]}>
                  {pdfLoading ? "Generating..." : "PDF"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Title */}
          <View style={styles.titleRow}>
            <View style={[styles.titleIcon, { backgroundColor: theme.accent + "20" }]}>
              <BarChart3 size={18} color={theme.accent} strokeWidth={2} />
            </View>
            <View>
              <Text style={[styles.headerTitle, { color: theme.accent }]}>Reports</Text>
              <Text style={[styles.headerSub, { color: theme.secondary }]}>
                {vendor?.organizationName ?? "Monthly collection overview"}
              </Text>
            </View>
          </View>

          {/* Month navigator */}
          <View style={[styles.monthNav, { backgroundColor: theme.accent + "14", borderColor: theme.accent + "30" }]}>
            <TouchableOpacity style={styles.navArrow} onPress={goBack}>
              <ChevronLeft size={20} color={theme.accent} strokeWidth={2.5} />
            </TouchableOpacity>
            <Text style={[styles.monthLabel, { color: theme.accent }]}>
              {MONTH_NAMES[month - 1]} {year}
            </Text>
            <TouchableOpacity
              style={[styles.navArrow, !canGoNext && { opacity: 0.3 }]}
              onPress={goForward}
              disabled={!canGoNext}
            >
              <ChevronRight size={20} color={theme.accent} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <StatBox val={`₹${data.totalAmount.toLocaleString()}`} lbl="Collected" color={theme.accent}  bg={theme.accent  + "18"} />
            <StatBox val={String(data.paidMembers)}                 lbl="Paid"      color={theme.success} bg={theme.success + "18"} />
            <StatBox val={String(data.pendingMembers)}              lbl="Pending"   color={theme.warning} bg={theme.warning + "18"} />
          </View>
        </View>

        {/* ── BODY ───────────────────────────────────────────────────────────── */}
        <View style={styles.body}>

          {/* Snapshot */}
          <InsightStrip total={data.totalAmount} paid={data.paidMembers} pending={data.pendingMembers} theme={theme} />

          {/* Category breakdown */}
          <Text style={[styles.sectionLabel, { color: theme.secondary }]}>CATEGORY BREAKDOWN</Text>
          <View style={styles.catGrid}>
            {cats.map(([key, amt]) => (
              <CategoryCard
                key={key}
                label={CAT_LABELS[key] ?? key}
                amount={amt}
                Icon={CAT_ICONS[key] ?? Star}
                theme={theme}
                total={catTotal}
              />
            ))}
          </View>

          {/* Progress */}
          {(data.paidMembers + data.pendingMembers) > 0 && (
            <ProgressCard paid={data.paidMembers} pending={data.pendingMembers} theme={theme} />
          )}

          {/* 6-month chart */}
          <Text style={[styles.sectionLabel, { color: theme.secondary }]}>6-MONTH TREND</Text>
          <YearlyChart theme={theme} currentMonth={MONTH_NAMES[month - 1]} />

          {/* Members */}
          <Text style={[styles.sectionLabel, { color: theme.secondary }]}>
            MEMBER-WISE — {MONTH_NAMES[month - 1].toUpperCase()} {year}
          </Text>
          <MembersTable members={data.members} theme={theme} />

        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:        { flex: 1 },
  centerWrap:  { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontWeight: "600", marginTop: 8 },
  errorText:   { fontSize: 16, fontWeight: "700", marginTop: 4 },
  retryBtn:    { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  retryText:   { fontSize: 14, fontWeight: "700" },

  header: {
    paddingTop: Platform.OS === "ios" ? 10 : 48,
    paddingHorizontal: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  backBtn:      { flexDirection: "row", alignItems: "center", gap: 5 },
  backText:     { fontSize: 13, fontWeight: "600" },

  actionBtn:     { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  actionBtnText: { fontSize: 12, fontWeight: "700" },

  titleRow:    { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  titleIcon:   { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontWeight: "900", letterSpacing: -0.5 },
  headerSub:   { fontSize: 12, marginTop: 2 },

  monthNav: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderRadius: 16, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 6,
    marginBottom: 16,
  },
  navArrow:   { padding: 4 },
  monthLabel: { fontSize: 17, fontWeight: "800", letterSpacing: 0.2 },

  statsRow: { flexDirection: "row", gap: 8 },
  statBox:  { flex: 1, borderRadius: 14, padding: 12, alignItems: "center" },
  statVal:  { fontSize: 17, fontWeight: "900" },
  statLbl:  { fontSize: 9, fontWeight: "700", letterSpacing: 0.4, marginTop: 3 },

  body:         { padding: 16 },
  sectionLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.8, marginBottom: 10, marginTop: 14 },

  insightCard:   { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 6 },
  insightTitle:  { fontSize: 13, fontWeight: "800" },
  insightItem:   { flex: 1, alignItems: "center", gap: 3 },
  insightVal:    { fontSize: 18, fontWeight: "900" },
  insightLbl:    { fontSize: 10, fontWeight: "600" },
  insightDivider:{ width: 1, height: 34, alignSelf: "center" },

  catGrid:    { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  catCard:    { width: (SCREEN_WIDTH - 52) / 2, borderRadius: 16, borderWidth: 1, padding: 14 },
  catIconWrap:{ width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  catPct:     { fontSize: 11, fontWeight: "700" },
  catLbl:     { fontSize: 11, fontWeight: "700", marginBottom: 4, marginTop: 8 },
  catAmt:     { fontSize: 22, fontWeight: "900" },

  progressCard:   { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  progressLabel:  { fontSize: 13, fontWeight: "700" },
  progressPct:    { fontSize: 16, fontWeight: "900" },
  progressFooter: { flexDirection: "row", justifyContent: "space-between" },
  progressSub:    { fontSize: 11, fontWeight: "600" },

  chartCard:  { borderRadius: 18, borderWidth: 1, padding: 16, marginBottom: 14 },
  chartTitle: { fontSize: 13, fontWeight: "800" },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: "600" },
  yearlyRow:  { flexDirection: "row", alignItems: "center", paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: 0.5, gap: 12 },
  yearlyMonth:{ fontSize: 11, width: 28 },
  yearlyAmt:  { fontSize: 11, fontWeight: "800", width: 44, textAlign: "right" },

  tableCard:  { borderRadius: 18, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  tableHead:  { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, gap: 8 },
  th:         { fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },

  memberRow:     { flexDirection: "row", alignItems: "center", paddingVertical: 11, paddingHorizontal: 14, gap: 10 },
  avatar:        { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  avatarText:    { fontSize: 14, fontWeight: "900" },
  memberInfo:    { flex: 1 },
  memberName:    { fontSize: 12, fontWeight: "700", marginBottom: 3 },
  memberTypePill:{ flexDirection: "row", alignItems: "center", gap: 3 },
  memberType:    { fontSize: 10, fontWeight: "600" },
  memberAmt:     { width: 70, fontSize: 13, fontWeight: "800", textAlign: "right" },
  statusChip:    { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4, width: 68, justifyContent: "center" },
  statusText:    { fontSize: 9, fontWeight: "800" },

  emptyWrap: { paddingVertical: 32, alignItems: "center", gap: 8 },
  emptyText: { fontSize: 13, fontWeight: "600" },

  showMoreBtn:  { padding: 14, alignItems: "center", borderTopWidth: 0.5 },
  showMoreText: { fontSize: 13, fontWeight: "700" },
});