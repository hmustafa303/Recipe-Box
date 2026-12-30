import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import ScreenContainer from "../components/ScreenContainer";
import ScreenState from "../components/ScreenState";
import { useAuth } from "../components/AuthProvider";
import { COLORS, RADII, SPACING } from "../styles/colors";
import { useNotifications } from "../components/NotificationProvider";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, loading, signOut, resetPassword, openAuth } = useAuth();
  const { showToast, confirm } = useNotifications();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) openAuth("signin");
  }, [loading, openAuth, router, user]);

  if (loading) return <ScreenContainer><ScreenState kind="loading" title="Opening your profile" message="Checking your account details." /></ScreenContainer>;
  if (!user) {
    return (
      <ScreenContainer>
        <ScreenState
          kind="empty"
          title="Sign in to open your profile"
          message="Your account details will stay private to you."
          actionLabel="Sign in"
          onAction={() => openAuth("signin")}
        />
      </ScreenContainer>
    );
  }

  const guest = user.isAnonymous;
  const methods = user.providerData.map((provider) => provider.providerId === "google.com" ? "Google" : provider.providerId === "password" ? "Email and password" : provider.providerId).join(" / ");
  const canResetPassword = user.providerData.some((provider) => provider.providerId === "password") && Boolean(user.email);
  const displayName = user.displayName?.trim() || (guest ? "Guest cook" : user.email?.split("@")[0] || "Recipe Box cook");
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  const performSignOut = async () => {
    setBusy(true);
    setError("");
    try {
      await signOut();
      showToast("Signed out successfully.", "success", "Goodbye");
      router.replace("/welcome");
    } catch (signOutError) {
      console.error("Unable to sign out", signOutError);
      setError("Sign out did not finish. Check your connection and try again.");
      showToast("Sign out did not finish.", "error", "Sign-out failed");
    } finally {
      setBusy(false);
    }
  };

  const confirmSignOut = async () => {
    const title = guest ? "End this guest session?" : "Sign out of Recipe Box?";
    const message = guest
      ? "These recipes belong to this temporary guest account. Create an account first if you want to keep them."
      : "You can sign in again any time to open your recipes.";
    const accepted = await confirm({
      title,
      message,
      confirmLabel: guest ? "Yes, end session" : "Yes, sign out",
      cancelLabel: "Stay",
      danger: true,
    });
    if (accepted) await performSignOut();
  };

  const handlePasswordReset = async () => {
    if (!user.email) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await resetPassword(user.email);
      setNotice(`Password reset link requested for ${user.email}. Check your inbox and spam folder.`);
      showToast("Password reset instructions sent.", "success", "Reset email");
    } catch (resetError) {
      console.error("Unable to request password reset", resetError);
      setError("Could not request a password reset. Please try again.");
      showToast("Could not request a password reset.", "error", "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  return <ScreenContainer contentStyle={styles.screenContent}>
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Icon name="arrow-back" size={20} color={COLORS.berry} />
        </Pressable>
        <View style={styles.headerCopy}><Text style={styles.eyebrow}>YOUR LITTLE KITCHEN</Text><Text style={styles.title}>Profile</Text></View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileIdentity}>
          {user.photoURL ? <Image source={{ uri: user.photoURL }} style={styles.avatarImage} /> : <View style={[styles.avatar, guest && styles.guestAvatar]}><Text style={styles.avatarText}>{initials || "R"}</Text></View>}
          <View style={styles.identityCopy}>
            <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
            <View style={[styles.statusPill, guest ? styles.guestPill : styles.memberPill]}>
              <Icon name={guest ? "visibility" : "verified-user"} size={13} color={guest ? COLORS.secondary : COLORS.primary} />
              <Text style={[styles.statusText, guest ? styles.guestStatusText : styles.memberStatusText]}>{guest ? "Guest account" : "Your recipe box"}</Text>
            </View>
          </View>
        </View>
        <View style={styles.rule} />
        <InfoRow icon="alternate-email" label="Email" value={user.email || "Not added yet"} />
        <InfoRow icon="login" label="Sign-in method" value={guest ? "Temporary guest access" : methods || "Connected account"} />
        {!guest && user.email ? <InfoRow icon={user.emailVerified ? "mark-email-read" : "mail-outline"} label="Email status" value={user.emailVerified ? "Verified" : "Not verified"} /> : null}
      </View>

      {guest ? <Pressable onPress={() => openAuth("signup")} style={({ pressed }) => [styles.keepCard, pressed && styles.keepCardPressed]} accessibilityRole="button" accessibilityLabel="Create an account and keep guest recipes">
        <View style={styles.keepIcon}><Icon name="favorite" size={20} color={COLORS.primary} /></View>
        <View style={styles.keepCopy}><Text style={styles.keepTitle}>Keep your recipes</Text><Text style={styles.keepBody}>Create an account and link this guest collection to your sign-in.</Text></View>
        <Icon name="arrow-forward" size={18} color={COLORS.primary} />
      </Pressable> : null}

      <Text style={styles.sectionLabel}>ACCOUNT</Text>
      <View style={styles.actionsCard}>
        {canResetPassword ? <SettingsAction icon="lock-reset" title="Reset password" subtitle="Send a password reset link to your email" onPress={handlePasswordReset} disabled={busy} /> : null}
        {canResetPassword ? <View style={styles.actionDivider} /> : null}
        <SettingsAction icon="help-outline" title="About your account" subtitle={guest ? "Guest recipes may be lost if this session ends" : "Your recipes are private to your signed-in account"} onPress={() => {
          const message = guest ? "Guest recipes are tied to this temporary session. Use Keep your recipes above before signing out." : "Recipe access is protected by your Firebase account and owner-only Firestore rules.";
          setNotice(message);
          showToast(message, "info", "Account information");
        }} />
      </View>

      {notice ? <View style={styles.noticeBox} accessibilityRole="status"><Icon name="info-outline" size={17} color={COLORS.secondary} /><Text style={styles.noticeText}>{notice}</Text></View> : null}
      {error ? <View style={styles.errorBox} accessibilityRole="alert"><Icon name="error-outline" size={17} color={COLORS.error} /><Text style={styles.errorText}>{error}</Text></View> : null}

      <AppButton label={guest ? "End guest session" : "Sign out"} icon="logout" variant="outline" onPress={confirmSignOut} loading={busy} style={styles.signOutButton} />
      <Text style={styles.footer}>Made with care for the dishes you love.</Text>
    </ScrollView>
  </ScreenContainer>;
}

function InfoRow({ icon, label, value }) {
  return <View style={styles.infoRow}>
    <View style={styles.infoIcon}><Icon name={icon} size={17} color={COLORS.secondary} /></View>
    <View style={styles.infoCopy}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue} numberOfLines={2}>{value}</Text></View>
  </View>;
}

function SettingsAction({ icon, title, subtitle, onPress, disabled }) {
  return <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.actionRow, pressed && styles.actionPressed, disabled && styles.actionDisabled]} accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} accessibilityState={{ disabled: Boolean(disabled), busy: Boolean(disabled) }}>
    <View style={styles.actionIcon}><Icon name={icon} size={19} color={COLORS.primary} /></View>
    <View style={styles.actionCopy}><Text style={styles.actionTitle}>{title}</Text><Text style={styles.actionSubtitle}>{subtitle}</Text></View>
    <Icon name="chevron-right" size={21} color={COLORS.textSecondary} />
  </Pressable>;
}

const styles = StyleSheet.create({
  screenContent: { paddingTop: SPACING.md, paddingBottom: SPACING.xl },
  scrollContent: { width: "100%", maxWidth: 680, alignSelf: "center", paddingBottom: SPACING.xxl },
  header: { flexDirection: "row", alignItems: "center", gap: SPACING.md, marginBottom: SPACING.xl },
  backButton: { width: 43, height: 43, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  headerCopy: { flex: 1 }, headerSpacer: { width: 43 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: "800", letterSpacing: 1.1 },
  title: { color: COLORS.berry, fontSize: 27, fontWeight: "800", letterSpacing: -0.5, marginTop: 2 },
  profileCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, padding: SPACING.lg },
  profileIdentity: { flexDirection: "row", alignItems: "center", gap: SPACING.md, minWidth: 0 },
  avatar: { width: 58, height: 58, borderRadius: 22, backgroundColor: COLORS.blush, alignItems: "center", justifyContent: "center" },
  guestAvatar: { backgroundColor: COLORS.sage }, avatarImage: { width: 58, height: 58, borderRadius: 22, backgroundColor: COLORS.surfaceMuted },
  avatarText: { color: COLORS.primaryDark, fontSize: 21, fontWeight: "800" }, identityCopy: { flex: 1, minWidth: 0 },
  name: { color: COLORS.berry, fontSize: 19, fontWeight: "800", marginBottom: 7 },
  statusPill: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: RADII.pill },
  guestPill: { backgroundColor: "#EEF1E9" }, memberPill: { backgroundColor: "#F9E8EE" },
  statusText: { fontSize: 10, fontWeight: "700" }, guestStatusText: { color: COLORS.secondary }, memberStatusText: { color: COLORS.primaryDark },
  rule: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.lg },
  infoRow: { flexDirection: "row", alignItems: "center", gap: SPACING.md, marginTop: SPACING.md }, infoIcon: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surfaceMuted }, infoCopy: { flex: 1, minWidth: 0 },
  infoLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: "600" }, infoValue: { color: COLORS.textPrimary, fontSize: 13, fontWeight: "700", marginTop: 3 },
  keepCard: { overflow: "hidden", minHeight: 84, flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: "#F8E7EC", borderRadius: RADII.lg, paddingHorizontal: SPACING.lg, marginTop: SPACING.md }, keepCardPressed: { opacity: 0.75 },
  keepIcon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surface }, keepCopy: { flex: 1 }, keepTitle: { color: COLORS.berry, fontSize: 14, fontWeight: "800" }, keepBody: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 3 },
  sectionLabel: { color: COLORS.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  actionsCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, paddingHorizontal: SPACING.md },
  actionRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: SPACING.md, paddingVertical: SPACING.sm }, actionPressed: { opacity: 0.7 }, actionDisabled: { opacity: 0.5 }, actionIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.surfaceMuted, alignItems: "center", justifyContent: "center" }, actionCopy: { flex: 1 }, actionTitle: { color: COLORS.berry, fontSize: 13, fontWeight: "800" }, actionSubtitle: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 15, marginTop: 3 }, actionDivider: { height: 1, backgroundColor: COLORS.border, marginLeft: 50 },
  noticeBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, padding: SPACING.md, borderRadius: RADII.md, backgroundColor: "#EEF3EC", marginTop: SPACING.md }, noticeText: { flex: 1, color: COLORS.secondary, fontSize: 12, lineHeight: 18 },
  errorBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, padding: SPACING.md, borderRadius: RADII.md, backgroundColor: "#FFF0EF", marginTop: SPACING.md }, errorText: { flex: 1, color: COLORS.error, fontSize: 12, lineHeight: 18 },
  signOutButton: { minHeight: 50, borderColor: "#E9C7CD", marginTop: SPACING.xl }, footer: { color: COLORS.textSecondary, fontSize: 10, textAlign: "center", marginTop: SPACING.lg },
});
