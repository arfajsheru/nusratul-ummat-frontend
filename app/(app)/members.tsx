import { router } from "expo-router";
import {
  ArrowLeft,
  Search,
  UserPlus,
  Users,
  X,
  CheckCircle,
  Clock,
  List,
  RefreshCw,
  WifiOff,
} from "lucide-react-native";
import  React ,{  useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/src/context/ThemeContext";
import { useVendorUsers } from "@/src/hooks/vendorHooks";
import { VendorUser } from "@/src/types/vendorTypes";
import { useAuthStore } from "@/src/store/authStore";
import CreateUserModal from "@/src/components/modal/CreateUserModal";

// ─── Constants ────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "#EEC1A0", "#A0C4EE", "#A0EEB4", "#C4A0EE", "#EEA0C4", "#A0EEEE",
];

type FilterType = "All" | "Paid" | "Pending";

const CURRENT_MONTH = new Date().getMonth() + 1;
const CURRENT_YEAR = new Date().getFullYear();

// ─── Helpers ──────────────────────────────────────────────────────────────────

// API returns "SUCCESS" for paid donations
function isPaid(status: string) {
  return status === "SUCCESS" || status === "PAID";
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MembersScreen() {
  const { theme } = useTheme();
  const dataUser = useAuthStore((s) => s);
  const vendorId = dataUser.vendor?.id!;
  const adminUserId = dataUser.user?.id!;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [modalVisible, setModalVisible] = useState(false);

  // ── ONE query fetches ALL members once — no refetch on tab switch ──────────
  const {
    data: allMembers = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useVendorUsers(vendorId, CURRENT_MONTH, CURRENT_YEAR, "all");

  // ── All filtering is done in memory — instant, no loading ─────────────────
  const filtered = useMemo(() => {
    return allMembers.filter((m: VendorUser) => {
      const matchSearch =
        !search ||
        m.fullname.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search) ||
        m.email.toLowerCase().includes(search.toLowerCase());

      const matchFilter =
        filter === "All"
          ? true
          : filter === "Paid"
          ? isPaid(m.paymentStatus)
          : !isPaid(m.paymentStatus);

      return matchSearch && matchFilter;
    });
  }, [allMembers, search, filter]);

  // Counts derived from full list — always accurate
  const paidCount = useMemo(
    () => allMembers.filter((m: VendorUser) => isPaid(m.paymentStatus)).length,
    [allMembers]
  );
  const pendingCount = allMembers.length - paidCount;

  const s = makeStyles(theme);

  // ── Loading — only on first fetch, never on tab/search switch ────────────
  if (isLoading) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>
        <View style={[s.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity
            onPress={() => router.replace("/(app)/dashboard")}
            style={s.backBtn}
          >
            <ArrowLeft size={18} color={theme.secondary} />
            <Text style={[s.backText, { color: theme.secondary }]}>Back</Text>
          </TouchableOpacity>
          <View style={s.headerTitleRow}>
            <Users size={20} color={theme.accent} />
            <Text style={[s.headerTitle, { color: theme.accent }]}>All Members</Text>
          </View>
        </View>
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[s.loadingText, { color: theme.secondary }]}>
            Loading members...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>
        <View style={[s.header, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity
            onPress={() => router.replace("/(app)/dashboard")}
            style={s.backBtn}
          >
            <ArrowLeft size={18} color={theme.secondary} />
            <Text style={[s.backText, { color: theme.secondary }]}>Back</Text>
          </TouchableOpacity>
          <View style={s.headerTitleRow}>
            <Users size={20} color={theme.accent} />
            <Text style={[s.headerTitle, { color: theme.accent }]}>All Members</Text>
          </View>
        </View>
        <View style={s.centerBox}>
          <WifiOff size={48} color={theme.secondary} />
          <Text style={[s.errorTitle, { color: theme.primary }]}>Failed to load</Text>
          <Text style={[s.errorSub, { color: theme.secondary }]}>
            Check your network and try again.
          </Text>
          <TouchableOpacity
            style={[s.retryBtn, { backgroundColor: theme.accent }]}
            onPress={() => refetch()}
          >
            <RefreshCw size={16} color={theme.headerBg} />
            <Text style={[s.retryText, { color: theme.headerBg }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Main UI ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: theme.bg }]}>

      {/* ── HEADER ── */}
      <View style={[s.header, { backgroundColor: theme.headerBg }]}>
        <TouchableOpacity
          onPress={() => router.replace("/(app)/dashboard")}
          style={s.backBtn}
        >
          <ArrowLeft size={18} color={theme.secondary} />
          <Text style={[s.backText, { color: theme.secondary }]}>Back</Text>
        </TouchableOpacity>

        <View style={s.headerTopRow}>
          <View style={s.headerTitleRow}>
            <Users size={20} color={theme.accent} />
            <Text style={[s.headerTitle, { color: theme.accent }]}>All Members</Text>
          </View>
          {/* Refresh — subtle spinner when background refetch happens */}
          <TouchableOpacity
            style={[s.refreshBtn, { backgroundColor: theme.accent + "18" }]}
            onPress={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <RefreshCw size={14} color={theme.accent} />
            )}
          </TouchableOpacity>
        </View>

        <Text style={[s.headerSub, { color: theme.secondary }]}>
          {allMembers.length} total · {paidCount} paid · {pendingCount} pending
        </Text>

        {/* Search */}
        <View
          style={[
            s.searchBar,
            { backgroundColor: theme.accent + "18", borderColor: theme.accent + "22" },
          ]}
        >
          <Search size={16} color={theme.secondary} />
          <TextInput
            style={[s.searchInput, { color: theme.primary }]}
            placeholder="Search by name, phone, email..."
            placeholderTextColor={theme.secondary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <X size={16} color={theme.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── FILTER TABS ── */}
      <View style={s.filterRow}>
        {(["All", "Paid", "Pending"] as FilterType[]).map((tab) => {
          const isActive = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[
                s.filterTab,
                { backgroundColor: theme.surface, borderColor: theme.border },
                isActive && { backgroundColor: theme.accent, borderColor: theme.accent },
              ]}
              onPress={() => setFilter(tab)} // ✅ no API call, just state change
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                {tab === "All" && (
                  <List size={12} color={isActive ? theme.headerBg : theme.secondary} />
                )}
                {tab === "Paid" && (
                  <CheckCircle size={12} color={isActive ? theme.headerBg : theme.secondary} />
                )}
                {tab === "Pending" && (
                  <Clock size={12} color={isActive ? theme.headerBg : theme.secondary} />
                )}
                <Text
                  style={[
                    s.filterText,
                    { color: isActive ? theme.headerBg : theme.secondary },
                  ]}
                >
                  {tab}
                  {tab === "All" ? ` (${allMembers.length})` : ""}
                  {tab === "Paid" ? ` (${paidCount})` : ""}
                  {tab === "Pending" ? ` (${pendingCount})` : ""}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── MEMBER LIST ── */}
      <ScrollView style={s.list} showsVerticalScrollIndicator={false}>

        {filtered.length === 0 && (
          <View style={s.emptyBox}>
            <Search size={40} color={theme.secondary} />
            <Text style={[s.emptyText, { color: theme.secondary }]}>
              No members found
            </Text>
          </View>
        )}

        {filtered.map((member: VendorUser, index: number) => {
          const paid = isPaid(member.paymentStatus);
          return (
            <View
              key={member.id}
              style={[
                s.memberCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              {/* Avatar */}
              <View
                style={[
                  s.avatar,
                  { backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] },
                ]}
              >
                <Text style={s.avatarText}>{getInitials(member.fullname)}</Text>
              </View>

              {/* Info */}
              <View style={s.memberInfo}>
                <Text style={[s.memberName, { color: theme.primary }]}>
                  {member.fullname}
                </Text>
                <Text style={[s.memberPhone, { color: theme.secondary }]}>
                  {member.phone}
                </Text>
                <Text style={[s.memberEmail, { color: theme.secondary }]}>
                  {member.email}
                </Text>
                <View style={s.metaRow}>
                  {member.userType ? (
                    <View style={[s.typeChip, { backgroundColor: theme.accent + "20" }]}>
                      <Text style={[s.typeText, { color: theme.accentDark }]}>
                        {member.userType}
                      </Text>
                    </View>
                  ) : null}
                  <View
                    style={[
                      s.activeChip,
                      {
                        backgroundColor: member.isActive
                          ? theme.success + "20"
                          : theme.secondary + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.activeText,
                        { color: member.isActive ? theme.success : theme.secondary },
                      ]}
                    >
                      {member.isActive ? "Active" : "Inactive"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Payment Status */}
              <View style={s.memberRight}>
                <View
                  style={[
                    s.statusChip,
                    {
                      backgroundColor: paid
                        ? theme.success + "20"
                        : theme.warning + "20",
                    },
                  ]}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    {paid ? (
                      <CheckCircle size={12} color={theme.success} />
                    ) : (
                      <Clock size={12} color={theme.warning} />
                    )}
                    <Text
                      style={[
                        s.statusText,
                        { color: paid ? theme.success : theme.warning },
                      ]}
                    >
                      {paid ? "Paid" : "Pending"}
                    </Text>
                  </View>
                </View>
                <Text style={[s.joinedDate, { color: theme.secondary }]}>
                  {new Date(member.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })}
                </Text>
              </View>
            </View>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── FAB ── */}
      <TouchableOpacity
        style={[s.fab, { backgroundColor: theme.accent }]}
        onPress={() => setModalVisible(true)}
      >
        <UserPlus size={24} color={theme.headerBg} />
      </TouchableOpacity>

      {/* ── CREATE USER MODAL ── */}
      <CreateUserModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        adminUserId={adminUserId}
        createdBy={adminUserId}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const makeStyles = (theme: any) =>
  StyleSheet.create({
    safe: { flex: 1 },
    header: {
      paddingTop: 50,
      paddingHorizontal: 18,
      paddingBottom: 16,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    backBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
    backText: { fontSize: 13, fontWeight: "600" },
    headerTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    headerTitle: { fontSize: 20, fontWeight: "800" },
    headerSub: { fontSize: 12, marginBottom: 14 },
    refreshBtn: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
    },
    searchInput: { flex: 1, fontSize: 13, fontWeight: "500" },
    filterRow: {
      flexDirection: "row",
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    filterTab: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1,
    },
    filterText: { fontSize: 11, fontWeight: "700" },
    list: { flex: 1, paddingHorizontal: 14 },
    emptyBox: { alignItems: "center", paddingTop: 60, gap: 10 },
    emptyText: { fontSize: 14, fontWeight: "600" },
    memberCard: {
      borderRadius: 16,
      padding: 12,
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
      elevation: 2,
      gap: 10,
      borderWidth: 1,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    avatarText: { fontSize: 14, fontWeight: "800", color: "#1A1A1A" },
    memberInfo: { flex: 1 },
    memberName: { fontSize: 13, fontWeight: "800" },
    memberPhone: { fontSize: 11, marginTop: 1, fontWeight: "500" },
    memberEmail: { fontSize: 10, marginTop: 1 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 5 },
    typeChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    typeText: { fontSize: 10, fontWeight: "700" },
    activeChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    activeText: { fontSize: 10, fontWeight: "600" },
    memberRight: { alignItems: "flex-end", flexShrink: 0, gap: 6 },
    statusChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
    statusText: { fontSize: 11, fontWeight: "700" },
    joinedDate: { fontSize: 10 },
    centerBox: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      paddingHorizontal: 32,
    },
    loadingText: { fontSize: 14, fontWeight: "600" },
    errorTitle: { fontSize: 16, fontWeight: "800", textAlign: "center" },
    errorSub: { fontSize: 13, textAlign: "center" },
    retryBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      marginTop: 8,
    },
    retryText: { fontSize: 14, fontWeight: "700" },
    fab: {
      position: "absolute",
      bottom: 24,
      right: 24,
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: "center",
      justifyContent: "center",
      elevation: 8,
    },
  });