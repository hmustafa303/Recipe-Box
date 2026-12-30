import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons, MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "./AppButton";
import AppTextField from "./AppTextField";
import { useNotifications } from "./NotificationProvider";
import { COLORS, RADII, SPACING } from "../styles/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AuthModal({ visible, mode = "signin", user, onClose, signIn, signUp, signInGoogle, upgradeGuest, resetPassword }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { showToast } = useNotifications();
  const [creatingAccount, setCreatingAccount] = useState(mode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (visible) {
      setCreatingAccount(mode === "signup" || Boolean(user?.isAnonymous));
      setError("");
      setNotice("");
    }
  }, [mode, user?.isAnonymous, visible]);

  const submit = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email address.");
      showToast("Enter your email address.", "warning", "Missing email");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      showToast("Enter your password.", "warning", "Missing password");
      return;
    }
    if (creatingAccount && password.length < 6) {
      setError("Use at least 6 characters for your password.");
      showToast("Use at least 6 characters for your password.", "warning", "Password too short");
      return;
    }

    setBusy(true);
    try {
      if (creatingAccount && user?.isAnonymous) await upgradeGuest(email, password);
      else if (creatingAccount) await signUp(email, password);
      else await signIn(email, password);
      showToast(user?.isAnonymous ? "Guest account upgraded successfully." : creatingAccount ? "Account created successfully." : "Welcome back!", "success", user?.isAnonymous ? "Account saved" : "Signed in");
      onClose();
      router.replace("/dashboard");
    } catch (authError) {
      const message = getAuthMessage(authError.code);
      setError(message);
      showToast(message, "error", "Account request failed");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email first.");
      showToast("Enter your email first.", "warning", "Email required");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setNotice("If an account uses that email, Firebase will send a reset link.");
      showToast("Password reset instructions requested.", "success", "Reset email");
    } catch (authError) {
      const message = getAuthMessage(authError.code);
      setError(message);
      showToast(message, "error", "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await signInGoogle();
      showToast("Signed in with Google.", "success", "Welcome");
      onClose();
      router.replace("/dashboard");
    } catch (authError) {
      const message = getAuthMessage(authError.code);
      setError(message);
      showToast(message, "error", "Google sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={() => !busy && onClose()}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={insets.top}
      >
        <View style={[styles.modalCard, { marginTop: insets.top / 2, marginBottom: insets.bottom / 2 }, width < 360 && styles.modalCardNarrow]}>
          <View style={styles.topRow}>
            <View style={styles.brandRow}>
              <View style={styles.brandIcon}><Icon name="restaurant-menu" size={19} color={COLORS.primary} /></View>
              <Text style={styles.brand}>recipe box</Text>
            </View>
            <Pressable onPress={onClose} disabled={busy} style={({ pressed }) => [styles.closeButton, pressed && styles.closePressed, busy && styles.closeDisabled]} accessibilityRole="button" accessibilityLabel="Close account form">
              <Icon name="close" size={21} color={COLORS.textPrimary} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.scrollContent}>
            <View style={styles.heroIcon}><Icon name={creatingAccount ? "favorite" : "lock-outline"} size={24} color={COLORS.primary} /></View>
            <Text style={styles.eyebrow}>{creatingAccount ? "YOUR RECIPES, JUST FOR YOU" : "WELCOME BACK"}</Text>
            <Text style={styles.title}>{creatingAccount ? "Make it yours." : "Come on in."}</Text>
            <Text style={styles.subtitle}>{user?.isAnonymous ? "Create an account to keep these guest recipes." : creatingAccount ? "Create an account to keep your recipe collection in sync." : "Sign in to open your personal recipe collection."}</Text>

            <View style={styles.fields}>
              <AppTextField label="Email address" icon="mail-outline" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
              <AppTextField label="Password" icon="lock-outline" placeholder="At least 6 characters" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={creatingAccount ? "new-password" : "current-password"} textContentType={creatingAccount ? "newPassword" : "password"} onSubmitEditing={submit} returnKeyType="go" />
            </View>

            {error ? <View style={styles.errorBox}><Icon name="error-outline" size={18} color={COLORS.error} /><Text style={styles.errorText}>{error}</Text></View> : null}
            {notice ? <View style={styles.noticeBox}><Icon name="mark-email-read" size={18} color={COLORS.secondary} /><Text style={styles.noticeText}>{notice}</Text></View> : null}

            <AppButton label={creatingAccount ? "Create account" : "Sign in"} icon={creatingAccount ? "arrow-forward" : "login"} onPress={submit} loading={busy} style={styles.submit} />
            {Platform.OS === "web" ? (
              <>
                <View style={styles.providerDivider}><View style={styles.dividerLine} /><Text style={styles.dividerLabel}>OR</Text><View style={styles.dividerLine} /></View>
                <Pressable onPress={handleGoogle} disabled={busy} style={({ pressed }) => [styles.googleButton, pressed && styles.googlePressed, busy && styles.googleDisabled]} accessibilityRole="button" accessibilityLabel="Continue with Google">
                  <MaterialCommunityIcons name="google" size={19} color="#4285F4" />
                  <Text style={styles.googleText}>Continue with Google</Text>
                </Pressable>
              </>
            ) : null}

            {!creatingAccount && !user?.isAnonymous ? (
              <Pressable onPress={handleReset} disabled={busy} style={styles.resetButton} accessibilityRole="button" accessibilityLabel="Forgot your password? Send a reset email">
                <Text style={styles.resetText}>Forgot your password?</Text>
              </Pressable>
            ) : null}

            {!user?.isAnonymous ? (
              <View style={styles.switchRow}>
                <Text style={styles.switchText}>{creatingAccount ? "Already have an account?" : "New to Recipe Box?"}</Text>
                <Pressable onPress={() => { setCreatingAccount((value) => !value); setError(""); setNotice(""); }} disabled={busy} style={styles.switchTouch} accessibilityRole="button">
                  <Text style={styles.switchAction}>{creatingAccount ? "Sign in" : "Create account"}</Text>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function getAuthMessage(code) {
  const messages = {
    "auth/invalid-email": "That email address does not look right.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found for that email.",
    "auth/wrong-password": "That password did not match.",
    "auth/email-already-in-use": "An account already uses that email.",
    "auth/weak-password": "Choose a stronger password.",
    "auth/too-many-requests": "Too many attempts. Wait a little, then try again.",
    "auth/network-request-failed": "Could not reach Firebase. Check your connection.",
    "auth/operation-not-allowed": "This sign-in method is not enabled for this Firebase project.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window.",
  };
  return messages[code] || "Your account request could not be completed.";
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(51,39,49,0.46)", padding: SPACING.md },
  modalCard: { width: "100%", maxWidth: 500, maxHeight: "92%", backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, overflow: "hidden", boxShadow: "0 18px 50px rgba(51,39,49,0.24)", elevation: 12 },
  modalCardNarrow: { borderRadius: RADII.md },
  topRow: { minHeight: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: COLORS.blush },
  brand: { color: COLORS.berry, fontSize: 17, fontWeight: "800" },
  closeButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surfaceMuted, borderWidth: 1, borderColor: COLORS.border },
  closePressed: { opacity: 0.72 },
  closeDisabled: { opacity: 0.45 },
  scrollContent: { padding: SPACING.xl },
  heroIcon: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 17, backgroundColor: COLORS.surfaceMuted, marginBottom: SPACING.md },
  eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { color: COLORS.berry, fontSize: 31, lineHeight: 38, fontWeight: "800", marginTop: SPACING.sm },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, marginTop: SPACING.sm, marginBottom: SPACING.xl },
  fields: { gap: SPACING.lg },
  errorBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, backgroundColor: "#FFF0EF", borderRadius: RADII.md, padding: SPACING.md, marginTop: SPACING.lg },
  errorText: { flex: 1, color: COLORS.error, fontSize: 13, lineHeight: 19 },
  noticeBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, backgroundColor: "#EEF4EE", borderRadius: RADII.md, padding: SPACING.md, marginTop: SPACING.lg },
  noticeText: { flex: 1, color: COLORS.secondary, fontSize: 13, lineHeight: 19 },
  submit: { minHeight: 54, marginTop: SPACING.xl },
  providerDivider: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: SPACING.md },
  dividerLine: { height: 1, flex: 1, backgroundColor: COLORS.border },
  dividerLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: "700" },
  googleButton: { minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, marginTop: SPACING.md },
  googlePressed: { backgroundColor: COLORS.surfaceMuted },
  googleDisabled: { opacity: 0.55 },
  googleText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700" },
  resetButton: { alignSelf: "center", minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: SPACING.md },
  resetText: { color: COLORS.primary, fontSize: 13, fontWeight: "700" },
  switchRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 5, marginTop: SPACING.lg },
  switchText: { color: COLORS.textSecondary, fontSize: 13 },
  switchTouch: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  switchAction: { color: COLORS.primary, fontSize: 13, fontWeight: "800" },
});
