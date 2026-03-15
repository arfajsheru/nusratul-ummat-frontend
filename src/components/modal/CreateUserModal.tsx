import { useTheme } from "@/src/context/ThemeContext";
import { useCreateUser, useUserTypes } from "@/src/hooks/authHooks"; // 🔁 adjust if useUserTypes is in different file
import { CreatedUser } from "@/src/types/authTypes";
import {
  X,
  User,
  Phone,
  Mail,
  UserPlus,
  CheckCircle2,
  Loader,
  MessageCircle,
} from "lucide-react-native";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Linking,
  Alert,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
  adminUserId: number;
  createdBy: number;
}

interface FormState {
  fullname: string;
  email: string;
  phone: string;
  userTypeId: number | null;
}

interface FormErrors {
  fullname?: string;
  email?: string;
  phone?: string;
  userTypeId?: string;
}

// ── WhatsApp message — built from form values, NOT from API response ──────────
const buildWhatsAppMessage = (
  fullname: string,
  email: string,
  phone: string,
  tempPassword?: string
) => {
  const appLink = "https://play.google.com/store/apps/details?id=com.yourapp"; // 🔁 replace
  const message =
    `Assalamu Alaikum *${fullname}* 🌙\n\n` +
    `Aapka account successfully create ho gaya hai! Neeche aapki login details hain:\n\n` +
    `📧 *Email:* ${email}\n` +
    `📱 *Phone:* ${phone}\n` +
    `🔐 *Temporary Password:* ${tempPassword ?? "Admin se prapt karein"}\n\n` +
    `📲 *App Download Link:*\n${appLink}\n\n` +
    `Pehli baar login karne ke baad apna password zaroor change karein.\n\n` +
    `Koi bhi problem ho toh hum se rabta karein. 🤝\n\n` +
    `_Jazak Allah Khair_`;
  return encodeURIComponent(message);
};

// ── Validation ────────────────────────────────────────────────────────────────
const validate = (form: FormState): FormErrors => {
  const errors: FormErrors = {};
  if (!form.fullname.trim() || form.fullname.trim().length < 3)
    errors.fullname = "Naam kam se kam 3 characters ka hona chahiye";
  if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = "Valid email daalo";
  if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, "")))
    errors.phone = "Valid 10-digit Indian mobile number daalo";
  if (!form.userTypeId)
    errors.userTypeId = "User type select karo";
  return errors;
};

export default function CreateUserModal({
  visible,
  onClose,
  adminUserId,
  createdBy,
}: Props) {
  const { theme } = useTheme();
  const { mutate: createUser, isPending } = useCreateUser();
  const { data: userTypesRes, isLoading: typesLoading } = useUserTypes();
  const userTypes = userTypesRes ?? [];

  const [form, setForm] = useState<FormState>({
    fullname: "",
    email: "",
    phone: "",
    userTypeId: null,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState<"form" | "success">("form");

  // ── We store form values separately for WhatsApp — never rely on API response shape ──
  const [submittedData, setSubmittedData] = useState<{
    fullname: string;
    email: string;
    phone: string;
    tempPassword?: string;
  } | null>(null);

  const reset = () => {
    setForm({ fullname: "", email: "", phone: "", userTypeId: null });
    setErrors({});
    setStep("form");
    setSubmittedData(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = () => {
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    // Save clean form values before API call
    const cleanPhone = form.phone.trim().replace(/\s/g, "");
    const cleanEmail = form.email.trim().toLowerCase();
    const cleanName = form.fullname.trim();

    createUser(
      {
        adminUserId,
        fullname: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        userTypeId: form.userTypeId!,
        createdBy,
      },
      {
        onSuccess: (data) => {
          setSubmittedData({
            fullname: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            // grab tempPassword if your API returns it
            tempPassword: (data as any)?.tempPassword ?? (data as any)?.user?.tempPassword,
          });
          setStep("success");
        },
        onError: (error: any) => {
          const msg =
            error?.response?.data?.message ?? "User create nahi hua, dobara try karo";
          Alert.alert("Error ❌", msg);
        },
      }
    );
  };

  const handleSendWhatsApp = () => {
    if (!submittedData) return;

    // Safely convert phone to string and strip all non-digits
    const rawPhone = String(submittedData.phone ?? "").replace(/\D/g, "");

    if (!rawPhone) {
      Alert.alert("Error", "Phone number nahi mila.");
      return;
    }

    const fullPhone = rawPhone.startsWith("91") ? rawPhone : `91${rawPhone}`;
    const msg = buildWhatsAppMessage(
      submittedData.fullname,
      submittedData.email,
      submittedData.phone,
      submittedData.tempPassword
    );
    const url = `whatsapp://send?phone=${fullPhone}&text=${msg}`;

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert("WhatsApp nahi mila", "Is device pe WhatsApp install nahi hai.");
        }
      })
      .catch(() => Alert.alert("Error", "WhatsApp open nahi ho saka."));
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof FormErrors])
      setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const s = createStyles(theme);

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
          <View style={s.sheet}>
            <View style={s.handle} />

            {/* ── SUCCESS STATE ── */}
            {step === "success" && submittedData ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={s.successBox}>
                  <View style={[s.successIcon, { backgroundColor: theme.success + "20" }]}>
                    <CheckCircle2 size={40} color={theme.success} />
                  </View>
                  <Text style={[s.successTitle, { color: theme.primary }]}>
                    User Create Ho Gaya! 🎉
                  </Text>
                  <Text style={[s.successSub, { color: theme.secondary }]}>
                    {submittedData.fullname} ka account successfully ban gaya hai.
                  </Text>

                  <View
                    style={[
                      s.detailCard,
                      { backgroundColor: theme.accent + "12", borderColor: theme.accent + "30" },
                    ]}
                  >
                    <DetailRow label="Naam" value={submittedData.fullname} theme={theme} />
                    <DetailRow label="Email" value={submittedData.email} theme={theme} />
                    <DetailRow label="Phone" value={submittedData.phone} theme={theme} />
                    {submittedData.tempPassword ? (
                      <DetailRow
                        label="Temp Password"
                        value={submittedData.tempPassword}
                        theme={theme}
                        highlight
                      />
                    ) : null}
                  </View>

                  <TouchableOpacity
                    style={[s.whatsappBtn, { backgroundColor: "#25D366" }]}
                    onPress={handleSendWhatsApp}
                  >
                    <MessageCircle size={18} color="#fff" />
                    <Text style={s.whatsappBtnText}>WhatsApp pe Details Bhejo</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[s.doneBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
                    onPress={handleClose}
                  >
                    <Text style={[s.doneBtnText, { color: theme.secondary }]}>Done</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : (
              /* ── FORM STATE ── */
              <>
                <View style={s.modalHeader}>
                  <View style={s.modalTitleRow}>
                    <View style={[s.modalIconBox, { backgroundColor: theme.accent + "20" }]}>
                      <UserPlus size={18} color={theme.accent} />
                    </View>
                    <Text style={[s.modalTitle, { color: theme.primary }]}>
                      Naya Member
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[s.closeBtn, { backgroundColor: theme.surface }]}
                    onPress={handleClose}
                  >
                    <X size={16} color={theme.secondary} />
                  </TouchableOpacity>
                </View>

                <Text style={[s.modalSub, { color: theme.secondary }]}>
                  Details bhar ke naya user create karo
                </Text>

                <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 8 }}>
                  <InputField
                    label="Poora Naam"
                    placeholder="Abdul Rahman"
                    value={form.fullname}
                    onChangeText={(v) => setField("fullname", v)}
                    error={errors.fullname}
                    icon={<User size={15} color={theme.secondary} />}
                    theme={theme}
                  />

                  <InputField
                    label="Mobile Number"
                    placeholder="9876543210"
                    value={form.phone}
                    onChangeText={(v) => setField("phone", v)}
                    error={errors.phone}
                    icon={<Phone size={15} color={theme.secondary} />}
                    keyboardType="phone-pad"
                    maxLength={10}
                    theme={theme}
                  />

                  <InputField
                    label="Email Address"
                    placeholder="user@example.com"
                    value={form.email}
                    onChangeText={(v) => setField("email", v)}
                    error={errors.email}
                    icon={<Mail size={15} color={theme.secondary} />}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    theme={theme}
                  />

                  {/* ── USER TYPE SELECTOR ── */}
                  <View style={{ marginBottom: 14 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: theme.secondary,
                        marginBottom: 8,
                      }}
                    >
                      User Type
                    </Text>

                    {typesLoading ? (
                      <View
                        style={[
                          s.typeLoadingBox,
                          { borderColor: theme.border, backgroundColor: theme.surface },
                        ]}
                      >
                        <Loader size={14} color={theme.secondary} />
                        <Text style={{ fontSize: 12, color: theme.secondary, marginLeft: 6 }}>
                          Loading types...
                        </Text>
                      </View>
                    ) : (
                      <View style={s.typeRow}>
                        {userTypes.map((ut) => {
                          const isSelected = form.userTypeId === ut.id;
                          return (
                            <TouchableOpacity
                              key={ut.id}
                              style={[
                                s.typeChip,
                                {
                                  backgroundColor: isSelected
                                    ? theme.accent
                                    : theme.surface,
                                  borderColor: isSelected
                                    ? theme.accent
                                    : theme.border,
                                },
                              ]}
                              onPress={() => setField("userTypeId", ut.id)}
                            >
                              <Text
                                style={[
                                  s.typeChipText,
                                  {
                                    color: isSelected
                                      ? theme.headerBg
                                      : theme.secondary,
                                  },
                                ]}
                              >
                                {ut.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}

                    {errors.userTypeId && (
                      <Text
                        style={{
                          fontSize: 11,
                          color: theme.error,
                          marginTop: 4,
                          marginLeft: 4,
                        }}
                      >
                        {errors.userTypeId}
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      s.submitBtn,
                      { backgroundColor: theme.accent },
                      isPending && { opacity: 0.7 },
                    ]}
                    onPress={handleSubmit}
                    disabled={isPending}
                  >
                    {isPending ? (
                      <Loader size={18} color={theme.headerBg} />
                    ) : (
                      <>
                        <UserPlus size={16} color={theme.headerBg} />
                        <Text style={[s.submitText, { color: theme.headerBg }]}>
                          User Create Karo
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <View style={{ height: 30 }} />
                </ScrollView>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  icon,
  keyboardType,
  autoCapitalize,
  maxLength,
  theme,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  icon: React.ReactNode;
  keyboardType?: any;
  autoCapitalize?: any;
  maxLength?: number;
  theme: any;
}) {
  const hasError = !!error;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{ fontSize: 12, fontWeight: "700", color: theme.secondary, marginBottom: 6 }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: theme.surface,
          borderWidth: 1.5,
          borderColor: hasError ? theme.error : theme.border,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 11,
          gap: 8,
        }}
      >
        {icon}
        <TextInput
          style={{ flex: 1, fontSize: 13, fontWeight: "600", color: theme.primary }}
          placeholder={placeholder}
          placeholderTextColor={theme.secondary + "80"}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize ?? "words"}
          maxLength={maxLength}
        />
      </View>
      {hasError && (
        <Text style={{ fontSize: 11, color: theme.error, marginTop: 4, marginLeft: 4 }}>
          {error}
        </Text>
      )}
    </View>
  );
}

function DetailRow({
  label,
  value,
  theme,
  highlight,
}: {
  label: string;
  value: string;
  theme: any;
  highlight?: boolean;
}) {
  return (
    <View
      style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 }}
    >
      <Text style={{ fontSize: 12, color: theme.secondary, fontWeight: "600" }}>{label}</Text>
      <Text
        style={{
          fontSize: 12,
          color: highlight ? theme.accent : theme.primary,
          fontWeight: highlight ? "800" : "700",
          maxWidth: "60%",
          textAlign: "right",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const createStyles = (theme: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "flex-end",
    },
    kavWrapper: { justifyContent: "flex-end" },
    sheet: {
      backgroundColor: theme.bg,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "ios" ? 34 : 20,
      paddingTop: 12,
      maxHeight: "92%",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.border,
      alignSelf: "center",
      marginBottom: 16,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    modalTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    modalIconBox: { padding: 8, borderRadius: 10 },
    modalTitle: { fontSize: 18, fontWeight: "800" },
    closeBtn: { padding: 8, borderRadius: 10 },
    modalSub: { fontSize: 12, marginBottom: 4 },
    // type selector
    typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    typeChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1.5,
    },
    typeChipText: { fontSize: 12, fontWeight: "700" },
    typeLoadingBox: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 11,
    },
    // submit
    submitBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 14,
      borderRadius: 14,
      marginTop: 8,
    },
    submitText: { fontSize: 14, fontWeight: "800" },
    // success
    successBox: { alignItems: "center", paddingVertical: 12, gap: 12 },
    successIcon: { padding: 16, borderRadius: 50 },
    successTitle: { fontSize: 18, fontWeight: "800" },
    successSub: { fontSize: 13, textAlign: "center", lineHeight: 20 },
    detailCard: {
      width: "100%",
      borderWidth: 1,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    whatsappBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      width: "100%",
      paddingVertical: 14,
      borderRadius: 14,
    },
    whatsappBtnText: { color: "#fff", fontSize: 14, fontWeight: "800" },
    doneBtn: {
      width: "100%",
      paddingVertical: 12,
      borderRadius: 14,
      borderWidth: 1,
      alignItems: "center",
    },
    doneBtnText: { fontSize: 13, fontWeight: "700" },
  });