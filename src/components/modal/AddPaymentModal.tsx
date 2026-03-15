import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { useState } from "react";
import {
  X,
  CreditCard,
  Search,
  CheckCircle2,
  IndianRupee,
  Leaf,
  Star,
  Heart,
  Wallet,
} from "lucide-react-native";
import { DonationType } from "@/src/types/donationTypes";
import { VendorUser } from "@/src/types/vendorTypes";

// ─── Constants ────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "#EEC1A0", "#A0C4EE", "#A0EEB4", "#C4A0EE", "#EEA0C4", "#A0EEEE",
];

const QUICK_AMOUNTS = ["500", "1000", "1500", "2000"];

const DONATION_TYPES: {
  value: DonationType;
  label: string;
  sublabel: string;
  Icon: any;
}[] = [
  { value: "ZAKAAT",  label: "Zakaat",  sublabel: "Farz",           Icon: Leaf   },
  { value: "SADAQAH", label: "Sadaqah", sublabel: "Nafl",           Icon: Star   },
  { value: "LILLAH",  label: "Lillah",  sublabel: "Fee Sabilillah", Icon: Heart  },
  { value: "GENERAL", label: "General", sublabel: "General",        Icon: Wallet },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  onClose: () => void;
  theme: any;
  pendingMembers: VendorUser[];
  isPendingLoading: boolean;
  onConfirm: (params: {
    memberId: number;
    memberName: string;
    donationType: DonationType;
    amount: number;
  }) => void;
  isDonating: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AddPaymentModal({
  visible,
  onClose,
  theme,
  pendingMembers,
  isPendingLoading,
  onConfirm,
  isDonating,
}: Props) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState("");
  const [donationType, setDonationType] = useState<DonationType>("ZAKAAT");
  const [amount, setAmount] = useState("");

  const filteredMembers = pendingMembers.filter(
    (m) =>
      m.fullname.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search)
  );

  const handleClose = () => {
    setSearch("");
    setSelectedId(null);
    setSelectedName("");
    setDonationType("ZAKAAT");
    setAmount("");
    onClose();
  };

  const handleConfirm = () => {
    if (!selectedId) {
      Alert.alert("Select Member", "Please select a member first.");
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Enter Amount", "Please enter a valid amount.");
      return;
    }
    onConfirm({
      memberId: selectedId,
      memberName: selectedName,
      donationType,
      amount: Number(amount),
    });
  };

  const s = makeStyles(theme);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={s.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={s.kavWrapper}
        >
          <View style={[s.sheet, { backgroundColor: theme.bg }]}>
            <View style={[s.handle, { backgroundColor: theme.border }]} />

            {/* ── Header ── */}
            <View style={s.modalHeader}>
              <View style={s.titleRow}>
                <View style={[s.iconBox, { backgroundColor: theme.accent + "20" }]}>
                  <CreditCard size={18} color={theme.accent} />
                </View>
                <Text style={[s.modalTitle, { color: theme.primary }]}>
                  Record Payment
                </Text>
              </View>
              <TouchableOpacity
                style={[s.closeBtn, { backgroundColor: theme.surface }]}
                onPress={handleClose}
              >
                <X size={16} color={theme.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ marginTop: 14 }}
            >
              {/* ── Select Member ── */}
              <Text style={[s.fieldLabel, { color: theme.secondary }]}>
                SELECT MEMBER
              </Text>

              <View
                style={[
                  s.searchBar,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Search size={14} color={theme.secondary} />
                <TextInput
                  style={[s.searchInput, { color: theme.primary }]}
                  placeholder="Search by name or phone..."
                  placeholderTextColor={theme.secondary + "80"}
                  value={search}
                  onChangeText={setSearch}
                />
                {search.length > 0 && (
                  <TouchableOpacity onPress={() => setSearch("")}>
                    <X size={13} color={theme.secondary} />
                  </TouchableOpacity>
                )}
              </View>

              {isPendingLoading ? (
                <ActivityIndicator
                  size="small"
                  color={theme.accent}
                  style={{ marginVertical: 14 }}
                />
              ) : filteredMembers.length === 0 ? (
                <View
                  style={[s.emptyBox, { backgroundColor: theme.surface }]}
                >
                  <CheckCircle2 size={16} color={theme.success} />
                  <Text style={[s.emptyText, { color: theme.secondary }]}>
                    No pending members found.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingRight: 8 }}
                  style={{ marginBottom: 10 }}
                >
                  {filteredMembers.map((m, i) => {
                    const isSelected = selectedId === m.id;
                    return (
                      <TouchableOpacity
                        key={m.id}
                        style={[
                          s.memberChip,
                          {
                            backgroundColor: isSelected
                              ? theme.accent + "15"
                              : theme.surface,
                            borderColor: isSelected
                              ? theme.accent
                              : theme.border,
                          },
                        ]}
                        onPress={() => {
                          setSelectedId(m.id);
                          setSelectedName(m.fullname);
                        }}
                      >
                        <View
                          style={[
                            s.chipAvatar,
                            {
                              backgroundColor:
                                AVATAR_COLORS[i % AVATAR_COLORS.length],
                            },
                          ]}
                        >
                          <Text style={s.chipAvatarText}>
                            {getInitials(m.fullname)}
                          </Text>
                        </View>
                        <Text
                          style={[
                            s.chipName,
                            {
                              color: isSelected
                                ? theme.accentDark
                                : theme.secondary,
                            },
                          ]}
                          numberOfLines={1}
                        >
                          {m.fullname.split(" ")[0]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              {selectedId && (
                <View
                  style={[
                    s.selectedBadge,
                    {
                      backgroundColor: theme.accent + "12",
                      borderColor: theme.accent + "30",
                    },
                  ]}
                >
                  <CheckCircle2 size={13} color={theme.accent} />
                  <Text
                    style={[s.selectedBadgeText, { color: theme.accentDark }]}
                  >
                    Selected: {selectedName}
                  </Text>
                </View>
              )}

              {/* ── Donation Type ── */}
              <Text
                style={[s.fieldLabel, { color: theme.secondary, marginTop: 18 }]}
              >
                DONATION TYPE
              </Text>
              <View style={s.typeGrid}>
                {DONATION_TYPES.map(({ value, label, sublabel, Icon }) => {
                  const isSelected = donationType === value;
                  return (
                    <TouchableOpacity
                      key={value}
                      style={[
                        s.typeBtn,
                        {
                          backgroundColor: isSelected
                            ? theme.accent + "15"
                            : theme.surface,
                          borderColor: isSelected
                            ? theme.accent
                            : theme.border,
                        },
                      ]}
                      onPress={() => setDonationType(value)}
                    >
                      <Icon
                        size={20}
                        color={isSelected ? theme.accent : theme.secondary}
                        style={{ marginBottom: 4 }}
                      />
                      <Text
                        style={[
                          s.typeName,
                          {
                            color: isSelected
                              ? theme.accentDark
                              : theme.primary,
                          },
                        ]}
                      >
                        {label}
                      </Text>
                      <Text style={[s.typeSub, { color: theme.secondary }]}>
                        {sublabel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* ── Amount ── */}
              <Text
                style={[s.fieldLabel, { color: theme.secondary, marginTop: 18 }]}
              >
                AMOUNT
              </Text>
              <View style={[s.amountRow, { borderBottomColor: theme.accent }]}>
                <IndianRupee size={22} color={theme.secondary} />
                <TextInput
                  style={[s.amountInput, { color: theme.primary }]}
                  placeholder="0"
                  placeholderTextColor={theme.secondary}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                />
              </View>

              <View style={s.quickRow}>
                {QUICK_AMOUNTS.map((qa) => {
                  const isSelected = amount === qa;
                  return (
                    <TouchableOpacity
                      key={qa}
                      style={[
                        s.quickBtn,
                        {
                          backgroundColor: isSelected
                            ? theme.accent
                            : theme.surface,
                          borderColor: isSelected
                            ? theme.accent
                            : theme.border,
                        },
                      ]}
                      onPress={() => setAmount(qa)}
                    >
                      <IndianRupee
                        size={10}
                        color={
                          isSelected ? theme.headerBg : theme.secondary
                        }
                      />
                      <Text
                        style={[
                          s.quickText,
                          {
                            color: isSelected
                              ? theme.headerBg
                              : theme.secondary,
                          },
                        ]}
                      >
                        {qa}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Summary */}
              {selectedId && amount ? (
                <View
                  style={[
                    s.summaryPill,
                    {
                      backgroundColor: theme.accent + "12",
                      borderColor: theme.accent + "25",
                    },
                  ]}
                >
                  <Text style={[s.summaryText, { color: theme.accentDark }]}>
                    {selectedName} ·{" "}
                    {
                      DONATION_TYPES.find((d) => d.value === donationType)
                        ?.label
                    }{" "}
                    · ₹{amount}
                  </Text>
                </View>
              ) : null}

              {/* Confirm Button */}
              <TouchableOpacity
                style={[
                  s.confirmBtn,
                  { backgroundColor: theme.accent },
                  (!selectedId || !amount || isDonating) && { opacity: 0.55 },
                ]}
                onPress={handleConfirm}
                disabled={!selectedId || !amount || isDonating}
              >
                {isDonating ? (
                  <ActivityIndicator size="small" color={theme.headerBg} />
                ) : (
                  <>
                    <CheckCircle2 size={16} color={theme.headerBg} />
                    <Text style={[s.confirmText, { color: theme.headerBg }]}>
                      Record Payment
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <View style={{ height: 30 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const makeStyles = (theme: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "flex-end",
    },
    kavWrapper: { justifyContent: "flex-end" },
    sheet: {
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "ios" ? 34 : 20,
      paddingTop: 12,
      maxHeight: "94%",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      alignSelf: "center",
      marginBottom: 16,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    iconBox: { padding: 8, borderRadius: 10 },
    modalTitle: { fontSize: 16, fontWeight: "800" },
    closeBtn: { padding: 8, borderRadius: 10 },
    fieldLabel: {
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 1,
      marginBottom: 8,
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
      marginBottom: 10,
    },
    searchInput: { flex: 1, fontSize: 13, fontWeight: "500" },
    emptyBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      borderRadius: 12,
      marginBottom: 10,
    },
    emptyText: { fontSize: 12, fontWeight: "600" },
    memberChip: {
      alignItems: "center",
      padding: 8,
      borderRadius: 12,
      borderWidth: 1.5,
      width: 76,
    },
    chipAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    chipAvatarText: { fontSize: 11, fontWeight: "800", color: "#1A1A1A" },
    chipName: { fontSize: 10, fontWeight: "700", textAlign: "center" },
    selectedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      alignSelf: "flex-start",
      marginBottom: 4,
    },
    selectedBadgeText: { fontSize: 12, fontWeight: "700" },
    typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    typeBtn: {
      width: "47.5%",
      padding: 12,
      borderRadius: 14,
      alignItems: "center",
      borderWidth: 1.5,
    },
    typeName: { fontSize: 13, fontWeight: "800" },
    typeSub: { fontSize: 10, marginTop: 2 },
    amountRow: {
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 2,
      paddingBottom: 4,
      marginBottom: 12,
      gap: 6,
    },
    amountInput: { flex: 1, fontSize: 32, fontWeight: "900" },
    quickRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
    quickBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      flexDirection: "row",
      gap: 2,
    },
    quickText: { fontSize: 12, fontWeight: "700" },
    summaryPill: {
      alignSelf: "center",
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      marginBottom: 12,
    },
    summaryText: { fontSize: 12, fontWeight: "700" },
    confirmBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 15,
      borderRadius: 14,
      elevation: 3,
    },
    confirmText: { fontSize: 15, fontWeight: "800" },
  });