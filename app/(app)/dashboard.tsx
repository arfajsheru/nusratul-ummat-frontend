import { useEffect } from "react";
import {
  SafeAreaView, ScrollView, StyleSheet, View, Text,
 Dimensions, Platform,
} from "react-native";
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withDelay,
   FadeInDown, FadeInUp,
  Easing,
} from "react-native-reanimated";
import { useTheme } from "../../src/context/ThemeContext";
import { useAuthStore } from "@/src/store/authStore";

const { width: W } = Dimensions.get("window");

// ── Icons (inline SVG-style using View shapes) ───────────────────────────────
// ── Dummy data (replace with real API calls) ─────────────────────────────────
const STATS = { total: 24600, paid: 18, pending: 4, totalMembers: 22, rate: 82 };

const CATEGORIES = [
  { label: "Zakat",   amount: 10800, pct: 44, color: "#1D9E75", bg: "#E1F5EE" },
  { label: "Sadaqah", amount: 6900,  pct: 28, color: "#534AB7", bg: "#EEEDFE" },
  { label: "Lillah",  amount: 4400,  pct: 18, color: "#D85A30", bg: "#FAECE7" },
  { label: "General", amount: 2500,  pct: 10, color: "#BA7517", bg: "#FAEEDA" },
];

const TREND = [
  { month: "Oct", collected: 7200,  distributed: 6100 },
  { month: "Nov", collected: 8800,  distributed: 7400 },
  { month: "Dec", collected: 11200, distributed: 9800 },
  { month: "Jan", collected: 9400,  distributed: 8200 },
  { month: "Feb", collected: 10600, distributed: 9100 },
  { month: "Mar", collected: 24600, distributed: 19200 },
];

const FEED = [
  { name: "Abdul Rahman",   type: "Zakat",   amount: 1200, status: "SUCCESS", minsAgo: 5,  color: "#E1F5EE", tc: "#0F6E56" },
  { name: "Mohammad Kaif",  type: "Sadaqah", amount: 500,  status: "SUCCESS", minsAgo: 12, color: "#EEEDFE", tc: "#534AB7" },
  { name: "Imran Ahmed",    type: "Lillah",  amount: 800,  status: "SUCCESS", minsAgo: 34, color: "#FAECE7", tc: "#993C1D" },
  { name: "Salman Hussain", type: "Zakat",   amount: 0,    status: "PENDING", minsAgo: 80, color: "#FCEBEB", tc: "#A32D2D" },
  { name: "Yusuf Mirza",    type: "Sadaqah", amount: 650,  status: "SUCCESS", minsAgo: 95, color: "#EEEDFE", tc: "#534AB7" },
];

const PENDING = [
  { name: "Salman Hussain", phone: "+91 98765 43210", type: "Zakat" },
  { name: "Rizwan Khan",    phone: "+91 99887 65432", type: "Sadaqah" },
  { name: "Farhan Siddiqui",phone: "+91 97654 32109", type: "Zakat" },
  { name: "Imran Qureshi",  phone: "+91 96543 21098", type: "Lillah" },
];

const LEADERS = [
  { name: "Abdul Rahman",  total: 14400, type: "Zakat"   },
  { name: "Yusuf Mirza",   total: 7800,  type: "Sadaqah" },
  { name: "Nasir Hussain", total: 6200,  type: "General" },
  { name: "Imran Ahmed",   total: 4800,  type: "Lillah"  },
  { name: "Asif Qureshi",  total: 3900,  type: "Zakat"   },
];

const DISTRIBUTION = [
  { purpose: "Food",      amount: 8400, pct: 62 },
  { purpose: "Medicine",  amount: 4200, pct: 31 },
  { purpose: "Education", amount: 3600, pct: 27 },
  { purpose: "Housing",   amount: 2200, pct: 16 },
  { purpose: "Other",     amount: 800,  pct: 6  },
];

const BALANCE = { collected: 148200, distributed: 128400, net: 19800 };

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}
function timeAgo(m: number) {
  return m < 60 ? `${m}m ago` : `${Math.round(m / 60)}h ago`;
}

// ── AnimatedBar ───────────────────────────────────────────────────────────────
function AnimatedBar({ pct, color, height = 6, delay = 0 }: {
  pct: number; color: string; height?: number; delay?: number;
}) {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withDelay(delay, withTiming(pct, {
      duration: 900, easing: Easing.out(Easing.cubic),
    }));
  }, [delay, pct, width]);
  const style = useAnimatedStyle(() => ({ width: `${width.value}%` as any }));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: color + "22", overflow: "hidden" }}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, style]} />
    </View>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color, bg, delay }: {
  label: string; value: string; sub: string; color: string; bg: string; delay: number;
}) {
  const { theme } = useTheme();
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(16)}
      style={[s.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
    >
      <View style={[s.statDot, { backgroundColor: bg }]}>
        <View style={[s.statDotInner, { backgroundColor: color }]} />
      </View>
      <Text style={[s.statVal, { color }]}>{value}</Text>
      <Text style={[s.statLabel, { color: theme.secondary }]}>{label}</Text>
      <Text style={[s.statSub, { color: theme.secondary }]}>{sub}</Text>
    </Animated.View>
  );
}

// ── SectionHeader ─────────────────────────────────────────────────────────────
function SH({ title, accent, theme }: { title: string; accent: string; theme: any }) {
  return (
    <View style={s.sectionHeader}>
      <View style={[s.sectionAccent, { backgroundColor: accent }]} />
      <Text style={[s.sectionTitle, { color: theme.primary }]}>{title}</Text>
    </View>
  );
}

// ── Card wrapper ──────────────────────────────────────────────────────────────
function Card({ children, delay = 0, theme }: { children: any; delay?: number; theme: any }) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(18)}
      style={[s.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
    >
      {children}
    </Animated.View>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { theme } = useTheme();
  const userData   = useAuthStore((state) => state.user);
  const vendorData = useAuthStore((state) => state.vendor);

  const maxTrend = Math.max(...TREND.map(t => t.collected));
  const maxDist  = Math.max(...DISTRIBUTION.map(d => d.amount));

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── HEADER ──────────────────────────────────────────────────── */}
        <Animated.View
          entering={FadeInUp.duration(400)}
          style={[s.header, { backgroundColor: theme.headerBg }]}
        >
          <View style={s.headerTop}>
            <View style={s.orgBlock}>
              <View style={[s.orgAvatar, { backgroundColor: theme.accent + "33" }]}>
                <Text style={[s.orgAvatarText, { color: theme.accent }]}>
                  {(vendorData?.organizationName ?? "N").charAt(0).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={[s.orgName, { color: "#FFFFFF" }]} numberOfLines={1}>
                  {vendorData?.organizationName ?? "Organization"}
                </Text>
                <Text style={[s.orgSub, { color: "rgba(255,255,255,0.5)" }]}>
                  {userData?.fullname ?? "Admin"}  ·  Vendor dashboard
                </Text>
              </View>
            </View>
            <View style={[s.badgeActive, { borderColor: theme.accent + "55" }]}>
              <View style={[s.badgeDot, { backgroundColor: "#16A34A" }]} />
              <Text style={[s.badgeText, { color: "rgba(255,255,255,0.7)" }]}>Live</Text>
            </View>
          </View>

          {/* Month strip */}
          <View style={[s.monthStrip, { backgroundColor: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.1)" }]}>
            <View>
              <Text style={s.monthMain}>March 2026</Text>
              <Text style={[s.monthSub, { color: theme.accent }]}>Current month</Text>
            </View>
            <View style={s.headerStats}>
              <View style={s.hStat}>
                <Text style={[s.hStatVal, { color: theme.accent }]}>{fmt(STATS.total)}</Text>
                <Text style={s.hStatLbl}>collected</Text>
              </View>
              <View style={[s.hDivider, { backgroundColor: "rgba(255,255,255,0.12)" }]} />
              <View style={s.hStat}>
                <Text style={[s.hStatVal, { color: "#16A34A" }]}>{STATS.paid}</Text>
                <Text style={s.hStatLbl}>paid</Text>
              </View>
              <View style={[s.hDivider, { backgroundColor: "rgba(255,255,255,0.12)" }]} />
              <View style={s.hStat}>
                <Text style={[s.hStatVal, { color: "#F59E0B" }]}>{STATS.pending}</Text>
                <Text style={s.hStatLbl}>pending</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <View style={s.body}>

          {/* ── ALERT BANNER ────────────────────────────────────────────── */}
          {STATS.pending > 0 && (
            <Animated.View
              entering={FadeInDown.delay(100).springify()}
              style={[s.alertBanner, { backgroundColor: "#FCEBEB", borderColor: "#F09595" }]}
            >
              <View style={s.alertLeft}>
                <View style={[s.alertIcon, { backgroundColor: "#F7C1C1" }]}>
                  <Text style={{ fontSize: 12, color: "#A32D2D" }}>!</Text>
                </View>
                <Text style={[s.alertText, { color: "#A32D2D" }]}>
                  {STATS.pending} members have not paid this month
                </Text>
              </View>
              <Text style={[s.alertChevron, { color: "#A32D2D" }]}>›</Text>
            </Animated.View>
          )}

          {/* ── STAT CARDS ──────────────────────────────────────────────── */}
          <View style={s.statsGrid}>
            <StatCard label="Total collected" value={fmt(STATS.total)}        sub="March 2026"      color="#1D9E75" bg="#E1F5EE" delay={120} />
            <StatCard label="Members paid"    value={String(STATS.paid)}      sub={`of ${STATS.totalMembers}`} color="#3B6D11" bg="#EAF3DE" delay={160} />
            <StatCard label="Pending"         value={String(STATS.pending)}   sub="this month"      color="#854F0B" bg="#FAEEDA" delay={200} />
            <StatCard label="Completion"      value={`${STATS.rate}%`}        sub="collection rate" color="#534AB7" bg="#EEEDFE" delay={240} />
          </View>

          {/* ── COLLECTION PROGRESS ─────────────────────────────────────── */}
          <Card delay={260} theme={theme}>
            <SH title="Collection progress" accent="#534AB7" theme={theme} />
            <View style={{ marginTop: 10 }}>
              <View style={s.progressTopRow}>
                <Text style={[s.progressLabel, { color: theme.secondary }]}>
                  {STATS.paid} paid · {STATS.pending} pending
                </Text>
                <Text style={[s.progressPct, { color: "#534AB7" }]}>{STATS.rate}%</Text>
              </View>
              <AnimatedBar pct={STATS.rate} color="#534AB7" height={10} delay={400} />
              <View style={s.progressLegend}>
                <View style={s.legendItem}>
                  <View style={[s.legendDot, { backgroundColor: "#16A34A" }]} />
                  <Text style={[s.legendText, { color: theme.secondary }]}>{STATS.paid} paid</Text>
                </View>
                <View style={s.legendItem}>
                  <View style={[s.legendDot, { backgroundColor: "#F59E0B" }]} />
                  <Text style={[s.legendText, { color: theme.secondary }]}>{STATS.pending} pending</Text>
                </View>
              </View>
            </View>
          </Card>

          {/* ── CATEGORY BREAKDOWN ──────────────────────────────────────── */}
          <Card delay={300} theme={theme}>
            <SH title="Category breakdown" accent="#1D9E75" theme={theme} />
            <View style={s.catGrid}>
              {CATEGORIES.map((c, i) => (
                <Animated.View
                  key={c.label}
                  entering={FadeInDown.delay(320 + i * 60).springify().damping(18)}
                  style={[s.catCard, { backgroundColor: c.bg, borderColor: c.color + "33" }]}
                >
                  <Text style={[s.catLabel, { color: c.color }]}>{c.label}</Text>
                  <Text style={[s.catAmt, { color: c.color }]}>{fmt(c.amount)}</Text>
                  <View style={{ marginTop: 8 }}>
                    <AnimatedBar pct={c.pct} color={c.color} height={4} delay={500 + i * 80} />
                  </View>
                  <Text style={[s.catPct, { color: c.color }]}>{c.pct}%</Text>
                </Animated.View>
              ))}
            </View>
          </Card>

          {/* ── 6-MONTH TREND ───────────────────────────────────────────── */}
          <Card delay={380} theme={theme}>
            <SH title="6-month trend" accent="#BA7517" theme={theme} />
            <View style={s.trendLegend}>
              <View style={s.legendItem}>
                <View style={[s.legendSq, { backgroundColor: "#534AB7" }]} />
                <Text style={[s.legendText, { color: theme.secondary }]}>Collected</Text>
              </View>
              <View style={s.legendItem}>
                <View style={[s.legendSq, { backgroundColor: "#AFA9EC" }]} />
                <Text style={[s.legendText, { color: theme.secondary }]}>Distributed</Text>
              </View>
            </View>
            {TREND.map((t, i) => {
              const isActive = t.month === "Mar";
              const collPct = (t.collected / maxTrend) * 100;
              const distPct = (t.distributed / maxTrend) * 100;
              return (
                <Animated.View
                  key={t.month}
                  entering={FadeInDown.delay(400 + i * 50).springify()}
                  style={[
                    s.trendRow,
                    { borderBottomColor: theme.border },
                    isActive && { backgroundColor: "#534AB7" + "08", borderRadius: 8 },
                  ]}
                >
                  <Text style={[
                    s.trendMonth,
                    { color: isActive ? "#534AB7" : theme.secondary },
                    isActive && { fontWeight: "700" },
                  ]}>
                    {t.month}
                  </Text>
                  <View style={s.trendBars}>
                    <AnimatedBar pct={collPct} color="#534AB7" height={7} delay={500 + i * 50} />
                    <View style={{ height: 3 }} />
                    <AnimatedBar pct={distPct} color="#AFA9EC" height={7} delay={560 + i * 50} />
                  </View>
                  <Text style={[
                    s.trendAmt,
                    { color: isActive ? "#534AB7" : theme.primary },
                    isActive && { fontWeight: "700" },
                  ]}>
                    {t.collected > 0 ? `₹${(t.collected / 1000).toFixed(1)}k` : "—"}
                  </Text>
                </Animated.View>
              );
            })}
          </Card>

          {/* ── DISTRIBUTION BY PURPOSE ──────────────────────────────────── */}
          <Card delay={440} theme={theme}>
            <SH title="Distribution by purpose" accent="#1D9E75" theme={theme} />
            {DISTRIBUTION.map((d, i) => (
              <Animated.View
                key={d.purpose}
                entering={FadeInDown.delay(460 + i * 50).springify()}
                style={s.distRow}
              >
                <Text style={[s.distLabel, { color: theme.secondary }]}>{d.purpose}</Text>
                <View style={s.distBarWrap}>
                  <AnimatedBar pct={(d.amount / maxDist) * 100} color="#1D9E75" height={6} delay={500 + i * 60} />
                </View>
                <Text style={[s.distAmt, { color: theme.primary }]}>{fmt(d.amount)}</Text>
              </Animated.View>
            ))}
          </Card>

          {/* ── RECENT DONATIONS ─────────────────────────────────────────── */}
          <Card delay={500} theme={theme}>
            <SH title="Recent donations" accent="#1D9E75" theme={theme} />
            {FEED.map((f, i) => (
              <Animated.View
                key={i}
                entering={FadeInDown.delay(520 + i * 50).springify().damping(18)}
                style={[
                  s.feedItem,
                  { borderBottomColor: theme.border },
                  i === FEED.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View style={[s.feedAvatar, { backgroundColor: f.color }]}>
                  <Text style={[s.feedAvatarText, { color: f.tc }]}>
                    {f.name.charAt(0)}
                  </Text>
                </View>
                <View style={s.feedInfo}>
                  <Text style={[s.feedName, { color: theme.primary }]} numberOfLines={1}>{f.name}</Text>
                  <Text style={[s.feedMeta, { color: theme.secondary }]}>
                    {f.type} · {timeAgo(f.minsAgo)}
                  </Text>
                </View>
                <View style={s.feedRight}>
                  <Text style={[
                    s.feedAmt,
                    { color: f.status === "SUCCESS" ? "#0F6E56" : "#854F0B" },
                  ]}>
                    {f.status === "SUCCESS" ? fmt(f.amount) : "—"}
                  </Text>
                  <View style={[
                    s.chip,
                    {
                      backgroundColor: f.status === "SUCCESS" ? "#EAF3DE" : "#FAEEDA",
                    },
                  ]}>
                    <Text style={[
                      s.chipText,
                      { color: f.status === "SUCCESS" ? "#3B6D11" : "#854F0B" },
                    ]}>
                      {f.status === "SUCCESS" ? "Paid" : "Pending"}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            ))}
          </Card>

          {/* ── TOP DONORS ───────────────────────────────────────────────── */}
          <Card delay={560} theme={theme}>
            <SH title="Top donors — 2026" accent="#BA7517" theme={theme} />
            {LEADERS.map((l, i) => {
              const rankColors = [
                { bg: "#FAEEDA", tc: "#854F0B" },
                { bg: "#F1EFE8", tc: "#5F5E5A" },
                { bg: "#FAECE7", tc: "#993C1D" },
                { bg: "#F1EFE8", tc: "#888780" },
                { bg: "#F1EFE8", tc: "#888780" },
              ];
              const rc = rankColors[i];
              return (
                <Animated.View
                  key={l.name}
                  entering={FadeInDown.delay(580 + i * 50).springify().damping(18)}
                  style={[
                    s.leaderItem,
                    { borderBottomColor: theme.border },
                    i === LEADERS.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={[s.rankBadge, { backgroundColor: rc.bg }]}>
                    <Text style={[s.rankText, { color: rc.tc }]}>{i + 1}</Text>
                  </View>
                  <View style={[s.feedAvatar, { backgroundColor: rc.bg }]}>
                    <Text style={[s.feedAvatarText, { color: rc.tc }]}>{l.name.charAt(0)}</Text>
                  </View>
                  <View style={s.feedInfo}>
                    <Text style={[s.feedName, { color: theme.primary }]}>{l.name}</Text>
                    <Text style={[s.feedMeta, { color: theme.secondary }]}>{l.type}</Text>
                  </View>
                  <Text style={[s.leaderAmt, { color: theme.primary }]}>{fmt(l.total)}</Text>
                </Animated.View>
              );
            })}
          </Card>

          {/* ── NET BALANCE ──────────────────────────────────────────────── */}
          <Card delay={620} theme={theme}>
            <SH title="Net balance — YTD" accent="#16A34A" theme={theme} />
            {[
              { label: "Total collected",   val: fmt(BALANCE.collected), color: "#0F6E56" },
              { label: "Total distributed", val: fmt(BALANCE.distributed), color: "#854F0B" },
            ].map((row) => (
              <View key={row.label} style={[s.balanceRow, { borderBottomColor: theme.border }]}>
                <Text style={[s.balanceLabel, { color: theme.secondary }]}>{row.label}</Text>
                <Text style={[s.balanceVal, { color: row.color }]}>{row.val}</Text>
              </View>
            ))}
            <View style={[s.balanceRow, { borderBottomWidth: 0, marginTop: 4 }]}>
              <Text style={[s.balanceLabel, { color: theme.primary, fontWeight: "700" }]}>Net balance</Text>
              <Text style={[s.balanceNet, { color: "#16A34A" }]}>+{fmt(BALANCE.net)}</Text>
            </View>
          </Card>

          {/* ── PENDING MEMBERS ──────────────────────────────────────────── */}
          <Card delay={680} theme={theme}>
            <SH title="Pending members — March 2026" accent="#F59E0B" theme={theme} />
            {PENDING.map((p, i) => (
              <Animated.View
                key={p.name}
                entering={FadeInDown.delay(700 + i * 50).springify().damping(18)}
                style={[
                  s.pendingItem,
                  { borderBottomColor: theme.border },
                  i === PENDING.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View style={[s.feedAvatar, { backgroundColor: "#FCEBEB" }]}>
                  <Text style={[s.feedAvatarText, { color: "#A32D2D" }]}>{p.name.charAt(0)}</Text>
                </View>
                <View style={s.feedInfo}>
                  <Text style={[s.feedName, { color: theme.primary }]}>{p.name}</Text>
                  <Text style={[s.feedMeta, { color: theme.secondary }]}>{p.phone}</Text>
                </View>
                <View style={[s.chip, { backgroundColor: "#FAEEDA" }]}>
                  <Text style={[s.chipText, { color: "#854F0B" }]}>{p.type}</Text>
                </View>
              </Animated.View>
            ))}
          </Card>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:   { flex: 1 },
  scroll: { flexGrow: 1 },

  // Header
  header: {
    paddingTop:        Platform.OS === "ios" ? 8 : 44,
    paddingHorizontal: 18,
    paddingBottom:     20,
    borderBottomLeftRadius:  28,
    borderBottomRightRadius: 28,
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  orgBlock:  { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  orgAvatar: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  orgAvatarText: { fontSize: 18, fontWeight: "700" },
  orgName:   { fontSize: 16, fontWeight: "800", color: "#fff", letterSpacing: -0.3 },
  orgSub:    { fontSize: 11, marginTop: 2 },
  badgeActive: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  badgeDot:  { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: "600" },

  monthStrip: { borderRadius: 16, borderWidth: 1, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  monthMain: { fontSize: 16, fontWeight: "800", color: "#fff", letterSpacing: -0.3 },
  monthSub:  { fontSize: 11, marginTop: 2, fontWeight: "600" },
  headerStats: { flexDirection: "row", alignItems: "center", gap: 12 },
  hStat:     { alignItems: "center" },
  hStatVal:  { fontSize: 16, fontWeight: "900" },
  hStatLbl:  { fontSize: 9, color: "rgba(255,255,255,0.45)", fontWeight: "600", marginTop: 1 },
  hDivider:  { width: 1, height: 28 },

  body: { padding: 14 },

  // Alert
  alertBanner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 14 },
  alertLeft:   { flexDirection: "row", alignItems: "center", gap: 9 },
  alertIcon:   { width: 22, height: 22, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  alertText:   { fontSize: 13, fontWeight: "600" },
  alertChevron:{ fontSize: 18, fontWeight: "600" },

  // Stats
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  statCard:  { width: (W - 38) / 2, borderRadius: 18, borderWidth: 1, padding: 14 },
  statDot:   { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  statDotInner: { width: 10, height: 10, borderRadius: 3 },
  statVal:   { fontSize: 22, fontWeight: "900", letterSpacing: -0.5, marginBottom: 3 },
  statLabel: { fontSize: 11, fontWeight: "700", marginBottom: 2 },
  statSub:   { fontSize: 10 },

  // Card
  card: { borderRadius: 20, borderWidth: 1, padding: 16, marginBottom: 12 },

  // Section header
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionAccent: { width: 3, height: 16, borderRadius: 2 },
  sectionTitle:  { fontSize: 13, fontWeight: "700" },

  // Progress
  progressTopRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressLabel:  { fontSize: 12 },
  progressPct:    { fontSize: 16, fontWeight: "900" },
  progressLegend: { flexDirection: "row", gap: 16, marginTop: 8 },
  legendItem:     { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot:      { width: 7, height: 7, borderRadius: 3.5 },
  legendSq:       { width: 8, height: 8, borderRadius: 2 },
  legendText:     { fontSize: 11, fontWeight: "600" },

  // Category
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { width: (W - 72) / 2, borderRadius: 14, borderWidth: 1, padding: 12 },
  catLabel:{ fontSize: 11, fontWeight: "700", marginBottom: 4 },
  catAmt:  { fontSize: 18, fontWeight: "900" },
  catPct:  { fontSize: 10, fontWeight: "700", marginTop: 5 },

  // Trend
  trendLegend: { flexDirection: "row", gap: 16, marginBottom: 12 },
  trendRow:    { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 0.5, paddingHorizontal: 4 },
  trendMonth:  { fontSize: 11, width: 28 },
  trendBars:   { flex: 1 },
  trendAmt:    { fontSize: 11, width: 46, textAlign: "right" },

  // Distribution
  distRow:    { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  distLabel:  { fontSize: 12, width: 72, flexShrink: 0 },
  distBarWrap:{ flex: 1 },
  distAmt:    { fontSize: 12, fontWeight: "700", width: 58, textAlign: "right" },

  // Feed
  feedItem:   { flexDirection: "row", alignItems: "center", paddingVertical: 11, borderBottomWidth: 0.5, gap: 10 },
  feedAvatar: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  feedAvatarText: { fontSize: 14, fontWeight: "800" },
  feedInfo:   { flex: 1 },
  feedName:   { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  feedMeta:   { fontSize: 11 },
  feedRight:  { alignItems: "flex-end", gap: 3 },
  feedAmt:    { fontSize: 13, fontWeight: "800" },
  chip:       { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  chipText:   { fontSize: 10, fontWeight: "700" },

  // Leaders
  leaderItem: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 0.5, gap: 8 },
  rankBadge:  { width: 24, height: 24, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  rankText:   { fontSize: 11, fontWeight: "800" },
  leaderAmt:  { fontSize: 13, fontWeight: "800" },

  // Balance
  balanceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 9, borderBottomWidth: 0.5 },
  balanceLabel:{ fontSize: 13 },
  balanceVal: { fontSize: 14, fontWeight: "700" },
  balanceNet: { fontSize: 16, fontWeight: "900" },

  // Pending
  pendingItem:{ flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 0.5, gap: 10 },
});